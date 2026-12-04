(function initRFLGameTweaks() {
  "use strict";

  const TWEAKS_VERSION = "1.6.0";
  const CYCLE_SPRITE_FILE = "marcus-prime-313-cycle-helix.png";
  const XOCHITL_SPRITE_FILE = "xochitl-solar-striker-helix.png";

  const WINGMAN_ROSTER = [
    {
      id: "xochitl",
      label: "Xochitl (Solar Strike)",
      accent: "#fb7185",
      glow: "#fde047",
      radio: "Xochitl: 'Solar Flame online—clearing Syndicate heat across Woodward, Marcus!'"
    },
    {
      id: "nenambi",
      label: "Nénambi Prime (Bell Pulse)",
      accent: "#f59e0b",
      glow: "#fef08a",
      radio: "Nénambi Prime: 'Resonance bell ringing—Syndicate relays disrupted across the 313 grid!'"
    }
  ];

  const state = {
    hooked: false,
    rafHooked: false,
    atmosphereIntensity: 1.15,
    launchStartedAt: 0,
    launchDurationMs: 550,
    boostUntil: 0,
    boltStartedAt: 0,
    boltDurationMs: 190,
    shockwaveUntil: 0,
    laneShiftRatio: 0.14,
    skidMarks: [],
    lastSkidAt: 0,
    distanceMeters: 0,
    lastTickAt: 0,
    rideMode: "auto",
    wingmanIdx: 0,
    morphFlashUntil: 0,
    cycleImg: null,
    xochitlImg: null
  };

  function getRootPrefix() {
    const p = window.location.pathname.toLowerCase();
    return p.indexOf("/vanguard/") !== -1 || p.endsWith("/vanguard") ? "../" : "./";
  }

  function loadSpriteWithFallback(filename) {
    const img = new Image();
    const prefix = getRootPrefix();
    const candidates = [prefix + filename, "./" + filename, "../" + filename];
    let idx = 0;
    img.onerror = function () {
      idx++;
      if (idx < candidates.length) img.src = candidates[idx];
    };
    img.src = candidates[0];
    return img;
  }

  function ensureSpritesLoaded() {
    if (!state.cycleImg) state.cycleImg = loadSpriteWithFallback(CYCLE_SPRITE_FILE);
    if (!state.xochitlImg) state.xochitlImg = loadSpriteWithFallback(XOCHITL_SPRITE_FILE);
  }

  function getCurrentStage(now) {
    if (state.rideMode === "interceptor") return "interceptor";
    if (state.rideMode === "cycle") return "cycle";
    if (state.rideMode === "wingman") return "wingman";

    if (now < state.boostUntil && state.distanceMeters >= 2000) return "wingman";
    if (state.distanceMeters >= 2000) return "wingman";
    if (state.distanceMeters >= 1000) return "cycle";
    return "interceptor";
  }

  function setRideMode(mode) {
    state.rideMode = mode;
    state.morphFlashUntil = Date.now() + 650;
    ensureSpritesLoaded();
    if (mode === "cycle") {
      state.distanceMeters = Math.max(state.distanceMeters, 1000);
    } else if (mode === "wingman") {
      state.distanceMeters = Math.max(state.distanceMeters, 2000);
    } else if (mode === "interceptor") {
      state.distanceMeters = 0;
    }
    syncRideHudBar();
  }

  function cycleWingmanAlly() {
    state.wingmanIdx = (state.wingmanIdx + 1) % WINGMAN_ROSTER.length;
    state.rideMode = "wingman";
    state.morphFlashUntil = Date.now() + 650;
    ensureSpritesLoaded();
    const ally = WINGMAN_ROSTER[state.wingmanIdx];
    const nodes = document.querySelectorAll("div,p,span");
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (
        el.children.length === 0 &&
        el.textContent &&
        (el.textContent.indexOf("Marcus Prime (313):") !== -1 ||
          el.textContent.indexOf("Wakan (Trench):") !== -1 ||
          el.textContent.indexOf("Xochitl:") !== -1 ||
          el.textContent.indexOf("Nénambi Prime:") !== -1)
      ) {
        el.textContent = ally.radio;
        break;
      }
    }
    syncRideHudBar();
  }

  function steerCar(dirSign) {
    const step = getCurrentStage(Date.now()) === "cycle" ? 0.1 : 0.09;
    state.laneShiftRatio = Math.max(-0.24, Math.min(0.24, state.laneShiftRatio + dirSign * step));
  }

  function triggerLaunchFishtail(fullLaunch) {
    const now = Date.now();
    if (fullLaunch) {
      state.launchStartedAt = now;
      state.distanceMeters = 0;
    }
    state.boostUntil = Math.max(state.boostUntil, now + 1300);
  }

  function triggerVoltStrike() {
    state.boltStartedAt = Date.now();
  }

  function triggerGridShockwave() {
    state.shockwaveUntil = Math.max(state.shockwaveUntil, Date.now() + 650);
  }

  function isGlobeOrDeckCanvas(canvas) {
    if (!canvas) return true;
    const cid = (canvas.id || "").toLowerCase();
    const cls = (canvas.className || "").toLowerCase();
    if (
      cid.indexOf("globe") !== -1 ||
      cid.indexOf("sky") !== -1 ||
      cid.indexOf("nexus") !== -1 ||
      cid.indexOf("orbit") !== -1 ||
      cls.indexOf("globe") !== -1
    ) {
      return true;
    }

    let p = canvas.parentElement;
    for (let i = 0; i < 4 && p; i++) {
      const txt = (p.innerText || "").toUpperCase();
      if (
        txt.indexOf("VANGUARD DOSSIER") !== -1 ||
        txt.indexOf("START CAMPAIGN") !== -1 ||
        txt.indexOf("MOTHER LUETTA ORDERS") !== -1 ||
        txt.indexOf("MARROW GLOBE") !== -1 ||
        txt.indexOf("GLOBAL COMMAND DECK") !== -1
      ) {
        return true;
      }
      p = p.parentElement;
    }
    return false;
  }

  function isDetroitCanvas(canvas) {
    if (!canvas || canvas.offsetParent === null || isGlobeOrDeckCanvas(canvas)) {
      return false;
    }
    const cid = (canvas.id || "").toLowerCase();
    if (cid.indexOf("detroit") !== -1 || cid.indexOf("313") !== -1 || cid.indexOf("race") !== -1) {
      return true;
    }
    let parent = canvas.parentElement;
    for (let i = 0; i < 5 && parent; i++) {
      const txt = (parent.innerText || "").toUpperCase();
      if (
        txt.indexOf("WOODWARD AVENUE") !== -1 ||
        txt.indexOf("313 GRID") !== -1 ||
        txt.indexOf("VOLT BEAMS") !== -1
      ) {
        return true;
      }
      parent = parent.parentElement;
    }
    return false;
  }

  function drawCrispBolt(ctx, x1, y1, x2, y2, steps, spread, strokeHex) {
    ctx.strokeStyle = strokeHex || "rgba(56, 189, 248, 0.9)";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const jx = x1 + (x2 - x1) * t + ((i % 2 === 0 ? 1 : -1) * spread * (1 - t * 0.4));
      const jy = y1 + (y2 - y1) * t;
      ctx.lineTo(jx, jy);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.96)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  function drawWingmanCraft(ctx, ally, x, y, w, h) {
    if (ally.id === "xochitl" && state.xochitlImg && state.xochitlImg.complete && state.xochitlImg.naturalWidth > 0) {
      ctx.save();
      const aura = ctx.createRadialGradient(x, y, 4, x, y, w * 0.78);
      aura.addColorStop(0, "rgba(251, 146, 60, 0.45)");
      aura.addColorStop(1, "transparent");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(x, y, w * 0.78, 0, Math.PI * 2);
      ctx.fill();

      ctx.drawImage(state.xochitlImg, x - w * 0.52, y - h * 0.56, w * 1.04, h * 1.12);
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    const aura = ctx.createRadialGradient(x, y, 4, x, y, w * 0.85);
    aura.addColorStop(0, ally.glow + "55");
    aura.addColorStop(1, "transparent");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y, w * 0.85, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = ally.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y - h * 0.52);
    ctx.lineTo(x + w * 0.44, y + h * 0.16);
    ctx.lineTo(x + w * 0.3, y + h * 0.48);
    ctx.lineTo(x - w * 0.3, y + h * 0.48);
    ctx.lineTo(x - w * 0.44, y + h * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = ally.glow;
    ctx.beginPath();
    ctx.arc(x, y - h * 0.05, w * 0.16, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function renderDetroit313VisualLayer(ctx, canvas) {
    if (!ctx || !canvas || !isDetroitCanvas(canvas)) return;
    const now = Date.now();
    if (!state.lastTickAt) state.lastTickAt = now;
    const dtSec = Math.min(0.2, (now - state.lastTickAt) * 0.001);
    state.lastTickAt = now;

    const launchElapsed = now - state.launchStartedAt;
    const isLaunching = launchElapsed >= 0 && launchElapsed <= state.launchDurationMs;
    const isBoosting =
      now < state.boostUntil ||
      (window.RFLBridge &&
        window.RFLBridge.isTurboActive &&
        window.RFLBridge.isTurboActive());

    const prevStage = getCurrentStage(now);
    state.distanceMeters += dtSec * (isBoosting ? 185 : 95);
    const stage = getCurrentStage(now);
    if (stage !== prevStage) {
      state.morphFlashUntil = now + 650;
      syncRideHudBar();
    }

    const w = canvas.width || 360;
    const h = canvas.height || 420;
    const boltElapsed = now - state.boltStartedAt;
    const isBolting = boltElapsed >= 0 && boltElapsed <= state.boltDurationMs;
    const isShocking =
      now < state.shockwaveUntil ||
      (window.RFLBridge &&
        window.RFLBridge.isShieldActive &&
        window.RFLBridge.isShieldActive());

    const carX = w * (0.5 + state.laneShiftRatio);
    const carY = h * 0.72;

    const launchT = isLaunching ? launchElapsed / state.launchDurationMs : 1;
    const fishtailAngle = isLaunching
      ? Math.sin(launchT * Math.PI * 3) * (1 - launchT) * 0.14
      : 0;
    const fishtailOffsetX = isLaunching
      ? Math.sin(launchT * Math.PI * 3) * (1 - launchT) * 10
      : 0;

    if ((isLaunching || isBoosting) && now - state.lastSkidAt > 40) {
      state.lastSkidAt = now;
      const spread = stage === "cycle" ? 5 : 10;
      state.skidMarks.push({
        x: carX + fishtailOffsetX,
        y: carY + 22,
        alpha: 0.45,
        spread: spread,
        cycleWake: stage === "cycle"
      });
      if (state.skidMarks.length > 24) {
        state.skidMarks.shift();
      }
    }

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const scrollSpeed = isBoosting ? 7.5 : 3.6;
    for (let i = state.skidMarks.length - 1; i >= 0; i--) {
      const m = state.skidMarks[i];
      m.y += scrollSpeed;
      m.alpha -= 0.02;
      if (m.alpha <= 0 || m.y > h) {
        state.skidMarks.splice(i, 1);
        continue;
      }
      ctx.fillStyle = m.cycleWake
        ? "rgba(168, 85, 247, " + (m.alpha * 0.75).toFixed(3) + ")"
        : "rgba(9, 13, 22, " + m.alpha.toFixed(3) + ")";
      ctx.fillRect(m.x - m.spread, m.y, 4, 8);
      if (!m.cycleWake) {
        ctx.fillRect(m.x + m.spread - 2, m.y, 4, 8);
      }
    }

    const activeX = carX + fishtailOffsetX;
    if (stage === "cycle") {
      if (state.cycleImg && state.cycleImg.complete && state.cycleImg.naturalWidth > 0) {
        ctx.save();
        ctx.translate(activeX, carY);
        ctx.rotate(fishtailAngle);
        ctx.drawImage(state.cycleImg, -22, -34, 44, 68);
        ctx.restore();
      }
    } else if (stage === "wingman") {
      const ally = WINGMAN_ROSTER[state.wingmanIdx % WINGMAN_ROSTER.length];
      drawWingmanCraft(ctx, ally, activeX, carY, 46, 62);
    }

    if (isBoosting || isLaunching || stage === "cycle") {
      const plumeLen = (isBoosting ? 30 : 18) + Math.sin(now * 0.04) * 5;
      ctx.save();
      ctx.translate(activeX, carY);
      ctx.rotate(fishtailAngle);

      [-9, 9].forEach(function (ox) {
        const grad = ctx.createLinearGradient(ox, 16, ox, 16 + plumeLen);
        grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
        grad.addColorStop(0.35, "rgba(56, 189, 248, 0.88)");
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(ox - 4.5, 16);
        ctx.quadraticCurveTo(ox, 16 + plumeLen * 1.15, ox + 4.5, 16);
        ctx.closePath();
        ctx.fill();
      });

      ctx.restore();
    }

    if (isBolting) {
      const p = boltElapsed / state.boltDurationMs;
      const alpha = Math.max(0, 1 - p);
      const bx = activeX;
      const startY = carY - 26;
      const hitY = Math.max(52, carY - 92);
      const boltCol =
        stage === "wingman" && WINGMAN_ROSTER[state.wingmanIdx].id === "xochitl"
          ? "rgba(251, 113, 133, " + (0.92 * alpha).toFixed(3) + ")"
          : "rgba(56, 189, 248, " + (0.9 * alpha).toFixed(3) + ")";

      drawCrispBolt(ctx, bx, startY, bx, hitY, 5, 8, boltCol);
    }

    if (isShocking || now < state.morphFlashUntil) {
      const wavePulse = 0.8 + 0.2 * Math.sin(now * 0.025);
      const rx = 50 * wavePulse;
      const ry = 40 * wavePulse;
      ctx.strokeStyle =
        now < state.morphFlashUntil
          ? "rgba(251, 191, 36, 0.9)"
          : "rgba(125, 211, 252, 0.85)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(activeX, carY, rx, ry, fishtailAngle, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function syncRideHudBar() {
    try {
      const canvases = document.querySelectorAll("canvas");
      let targetCanvas = null;
      for (let i = 0; i < canvases.length; i++) {
        if (isDetroitCanvas(canvases[i])) {
          targetCanvas = canvases[i];
          break;
        }
      }
      if (!targetCanvas || !targetCanvas.parentElement) return;

      let bar = document.getElementById("rfl-313-ride-bar");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "rfl-313-ride-bar";
        bar.style.cssText =
          "margin:6px auto;max-width:440px;background:#0b1120;border:1px solid #38bdf8;border-radius:9px;padding:6px 8px;color:#f8fafc;font:700 10px/1.2 system-ui,-apple-system,sans-serif;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px";
        targetCanvas.parentElement.insertBefore(bar, targetCanvas.nextSibling);
      }

      const stage = getCurrentStage(Date.now());
      const ally = WINGMAN_ROSTER[state.wingmanIdx % WINGMAN_ROSTER.length];
      const badge =
        stage === "cycle"
          ? "🏍️ '313 VOLT CYCLE"
          : stage === "wingman"
          ? "⚡ TAG-IN: " + ally.label
          : "🚗 '313 INTERCEPTOR";

      bar.innerHTML =
        '<span style="color:#fde047">' +
        badge +
        " • " +
        Math.floor(state.distanceMeters) +
        "m</span>" +
        '<div style="display:flex;gap:4px;flex-wrap:wrap">' +
        '<button type="button" data-ride="interceptor" style="background:#1e293b;color:#e2e8f0;border:1px solid #475569;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">Car</button>' +
        '<button type="button" data-ride="cycle" style="background:#311042;color:#e879f9;border:1px solid #a855f7;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">Volt Cycle</button>' +
        '<button type="button" data-ride="wingman" style="background:#451a03;color:#fde047;border:1px solid #f59e0b;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">Tag-In</button>' +
        '<button type="button" data-ride="ally" style="background:#082f49;color:#7dd3fc;border:1px solid #38bdf8;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">Next Ally</button>' +
        "</div>";

      bar.querySelectorAll("button[data-ride]").forEach(function (btn) {
        btn.onclick = function () {
          const act = btn.getAttribute("data-ride");
          if (act === "ally") cycleWingmanAlly();
          else setRideMode(act);
        };
      });
    } catch (e) {}
  }

  function renderUnifiedStorybookAtmosphere(c, portal, subState, isModernYazoo) {
    if (!c || !c.canvas) return;
    const w = c.canvas.width || 480;
    const h = c.canvas.height || 280;
    const now = Date.now() * 0.001;
    const k = state.atmosphereIntensity;

    c.save();

    if (portal === "HOMESTEAD") {
      if (isModernYazoo) {
        const modSky = c.createLinearGradient(0, 0, 0, h * 0.62);
        modSky.addColorStop(0, "rgba(30, 27, 75, " + Math.min(0.45, 0.25 * k).toFixed(3) + ")");
        modSky.addColorStop(0.6, "rgba(14, 165, 233, " + Math.min(0.35, 0.15 * k).toFixed(3) + ")");
        modSky.addColorStop(1, "rgba(251, 191, 36, " + Math.min(0.35, 0.17 * k).toFixed(3) + ")");
        c.fillStyle = modSky;
        c.fillRect(0, 0, w, h * 0.62);
      } else {
        const isTimber = subState === "TIMBER";
        const isFarm = subState === "FARM";

        const yazooSky = c.createLinearGradient(0, 0, 0, h * 0.64);
        if (isTimber) {
          yazooSky.addColorStop(0, "rgba(217, 119, 6, " + Math.min(0.42, 0.24 * k).toFixed(3) + ")");
          yazooSky.addColorStop(0.55, "rgba(16, 185, 129, " + Math.min(0.26, 0.12 * k).toFixed(3) + ")");
          yazooSky.addColorStop(1, "rgba(253, 224, 71, " + Math.min(0.36, 0.18 * k).toFixed(3) + ")");
        } else {
          yazooSky.addColorStop(0, "rgba(245, 158, 11, " + Math.min(0.44, 0.25 * k).toFixed(3) + ")");
          yazooSky.addColorStop(0.5, "rgba(251, 113, 133, " + Math.min(0.28, 0.12 * k).toFixed(3) + ")");
          yazooSky.addColorStop(1, "rgba(253, 224, 71, " + Math.min(0.4, 0.21 * k).toFixed(3) + ")");
        }
        c.fillStyle = yazooSky;
        c.fillRect(0, 0, w, h * 0.64);

        const sunX = isFarm ? w * 0.84 : isTimber ? w * 0.85 : w * 0.82;
        const sunY = h * 0.16;
        const halo = c.createRadialGradient(sunX, sunY, 8, sunX, sunY, w * 0.54);
        halo.addColorStop(0, "rgba(254, 240, 138, " + Math.min(0.52, 0.36 * k).toFixed(3) + ")");
        halo.addColorStop(0.55, "rgba(245, 158, 11, " + Math.min(0.28, 0.14 * k).toFixed(3) + ")");
        halo.addColorStop(1, "transparent");
        c.fillStyle = halo;
        c.beginPath();
        c.arc(sunX, sunY, w * 0.54, 0, Math.PI * 2);
        c.fill();
      }

      const groundY = h * 0.56;
      const groundGrad = c.createLinearGradient(0, groundY, 0, h);
      groundGrad.addColorStop(0, "rgba(253, 224, 71, 0.12)");
      groundGrad.addColorStop(1, "rgba(6, 78, 59, 0.24)");
      c.fillStyle = groundGrad;
      c.fillRect(0, groundY, w, h - groundY);
    } else if (portal === "FANNIE" || portal === "CLOCK") {
      const skyGrad = c.createLinearGradient(0, 0, 0, h * 0.66);
      skyGrad.addColorStop(0, "rgba(245, 158, 11, " + Math.min(0.45, 0.24 * k).toFixed(3) + ")");
      skyGrad.addColorStop(0.52, "rgba(244, 114, 182, " + Math.min(0.28, 0.12 * k).toFixed(3) + ")");
      skyGrad.addColorStop(1, "rgba(253, 224, 71, " + Math.min(0.4, 0.2 * k).toFixed(3) + ")");
      c.fillStyle = skyGrad;
      c.fillRect(0, 0, w, h * 0.66);

      const treeGlow = c.createRadialGradient(w * 0.5, h * 0.48, 8, w * 0.5, h * 0.48, w * 0.34);
      treeGlow.addColorStop(0, "rgba(254, 240, 138, " + Math.min(0.42, 0.26 * k).toFixed(3) + ")");
      treeGlow.addColorStop(1, "transparent");
      c.fillStyle = treeGlow;
      c.beginPath();
      c.arc(w * 0.5, h * 0.48, w * 0.34, 0, Math.PI * 2);
      c.fill();
    }

    const moteCount = portal === "HOMESTEAD" ? 18 : 14;
    for (let i = 0; i < moteCount; i++) {
      const fx = w * (0.06 + ((i * 0.19) % 0.88)) + Math.sin(now * 0.85 + i * 1.6) * 14;
      const fy = h * (0.24 + ((i * 0.14) % 0.66)) + Math.cos(now * 1.15 + i * 2.0) * 8;
      const pulse = 0.45 + 0.55 * Math.sin(now * 2.5 + i * 1.8);
      const r = 1.7 + (i % 3) * 0.65;

      const glow = c.createRadialGradient(fx, fy, 0.4, fx, fy, r * 3.8);
      glow.addColorStop(
        0,
        (isModernYazoo && i % 2 === 0 ? "rgba(125, 211, 252, " : "rgba(254, 240, 138, ") +
          (0.88 * pulse).toFixed(3) +
          ")"
      );
      glow.addColorStop(1, "transparent");
      c.fillStyle = glow;
      c.beginPath();
      c.arc(fx, fy, r * 3.8, 0, Math.PI * 2);
      c.fill();
    }

    const vig = c.createRadialGradient(w * 0.5, h * 0.5, w * 0.34, w * 0.5, h * 0.5, w * 0.68);
    vig.addColorStop(0, "transparent");
    vig.addColorStop(1, "rgba(9, 13, 22, 0.22)");
    c.fillStyle = vig;
    c.fillRect(0, 0, w, h);

    c.restore();
  }

  function installTweaksHook() {
    if (
      !state.hooked &&
      typeof window.updateAndDrawFloatingLabels === "function" &&
      !window.updateAndDrawFloatingLabels._rflTweaksHooked
    ) {
      const prevFn = window.updateAndDrawFloatingLabels;
      window.updateAndDrawFloatingLabels = function () {
        const res = prevFn.apply(this, arguments);
        try {
          if (
            typeof window.game === "object" &&
            window.game &&
            typeof window.ctx === "object" &&
            window.ctx
          ) {
            const portal = window.game.portal;
            if (portal === "HOMESTEAD" || portal === "FANNIE" || portal === "CLOCK") {
              const modernBtn = document.getElementById("rfl-toggle-modern-btn");
              const isModern = Boolean(
                modernBtn &&
                  modernBtn.textContent &&
                  modernBtn.textContent.indexOf("Modern") !== -1
              );
              renderUnifiedStorybookAtmosphere(
                window.ctx,
                portal,
                window.game.state,
                isModern
              );
            }
          }
        } catch (e) {}
        return res;
      };
      window.updateAndDrawFloatingLabels._rflTweaksHooked = true;
      state.hooked = true;
    }

    if (!state.rafHooked && typeof window.requestAnimationFrame === "function") {
      state.rafHooked = true;
      const origRAF = window.requestAnimationFrame;
      window.requestAnimationFrame = function (cb) {
        return origRAF.call(window, function (ts) {
          const out = cb(ts);
          try {
            const canvases = document.querySelectorAll("canvas");
            for (let i = 0; i < canvases.length; i++) {
              const c = canvases[i];
              if (isDetroitCanvas(c)) {
                const ctx = c.getContext("2d");
                if (ctx) renderDetroit313VisualLayer(ctx, c);
              }
            }
          } catch (e) {}
          return out;
        });
      };
    }
  }

  function bindDetroitActionTriggers() {
    document.addEventListener(
      "click",
      function (ev) {
        const el =
          ev.target && ev.target.closest
            ? ev.target.closest("button,[role='button'],.btn")
            : ev.target;
        if (!el) return;
        const txt = ((el.textContent || "") + " " + (el.id || "")).toLowerCase();

        if (txt.indexOf("steer left") !== -1) {
          steerCar(-1);
        } else if (txt.indexOf("steer right") !== -1) {
          steerCar(1);
        }

        if (
          txt.indexOf("turbo") !== -1 ||
          txt.indexOf("boost") !== -1 ||
          txt.indexOf("1. detroit") !== -1 ||
          txt.indexOf("start") !== -1
        ) {
          triggerLaunchFishtail(
            txt.indexOf("1. detroit") !== -1 || txt.indexOf("start") !== -1
          );
        }
        if (
          txt.indexOf("volt") !== -1 ||
          txt.indexOf("lightning") !== -1 ||
          txt.indexOf("beam") !== -1 ||
          txt.indexOf("seeker") !== -1
        ) {
          triggerVoltStrike();
        }
        if (txt.indexOf("shockwave") !== -1 || txt.indexOf("shield") !== -1) {
          triggerGridShockwave();
        }
      },
      true
    );

    window.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") {
        steerCar(-1);
      } else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") {
        steerCar(1);
      } else if (ev.key === "ArrowUp" || ev.key === "w" || ev.key === "W") {
        triggerLaunchFishtail(false);
      } else if (ev.key === "f" || ev.key === "F" || ev.code === "Space") {
        triggerVoltStrike();
      } else if (ev.key === "e" || ev.key === "E" || ev.key === "Shift") {
        triggerGridShockwave();
      }
    });
  }

  function bootTweaks() {
    ensureSpritesLoaded();
    bindDetroitActionTriggers();
    installTweaksHook();
    setTimeout(syncRideHudBar, 400);

    const iv = setInterval(function () {
      installTweaksHook();
      syncRideHudBar();
      if (state.hooked && state.rafHooked) clearInterval(iv);
    }, 300);
    setTimeout(function () {
      clearInterval(iv);
    }, 8000);

    window.RFLGameTweaks = {
      version: TWEAKS_VERSION,
      setRideMode: setRideMode,
      cycleWingmanAlly: cycleWingmanAlly,
      triggerLaunchFishtail: triggerLaunchFishtail,
      triggerVoltStrike: triggerVoltStrike,
      triggerGridShockwave: triggerGridShockwave,
      setIntensity: function (val) {
        const num = Number(val);
        if (!isNaN(num) && num >= 0 && num <= 2) {
          state.atmosphereIntensity = num;
        }
        return state.atmosphereIntensity;
      },
      getIntensity: function () {
        return state.atmosphereIntensity;
      }
    };

    if (window.RFLBridge) {
      window.RFLBridge.tweaks = window.RFLGameTweaks;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootTweaks);
  } else {
    bootTweaks();
  }
})();
