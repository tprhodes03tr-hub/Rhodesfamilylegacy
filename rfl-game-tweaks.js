(function initRFLGameTweaks() {
  "use strict";

  const TWEAKS_VERSION = "1.8.1";
  const CYCLE_SPRITE_FILE = "marcus-prime-313-cycle-helix.png";
  const XOCHITL_SPRITE_FILE = "xochitl-solar-striker-helix.png";

  const WINGMAN_ROSTER = [
    {
      id: "xochitl",
      label: "Xochitl (Solar Striker)",
      accent: "#fb7185",
      glow: "#fde047",
      boltOuter: "rgba(251, 146, 60, 0.92)",
      boltCore: "rgba(254, 240, 138, 0.98)",
      radio: "Xochitl: 'Solar Striker flanking on your wing—launching solar lances ahead!'"
    },
    {
      id: "zokito",
      label: "Zokito (Vanguard Wing)",
      accent: "#38bdf8",
      glow: "#bae6fd",
      boltOuter: "rgba(56, 189, 248, 0.92)",
      boltCore: "rgba(255, 255, 255, 0.98)",
      radio: "Zokito: 'Vanguard craft locked in on your flank—covering your lane push!'"
    },
    {
      id: "nenambi",
      label: "Nénambi Prime (Resonance Wing)",
      accent: "#f59e0b",
      glow: "#fef08a",
      boltOuter: "rgba(250, 204, 21, 0.9)",
      boltCore: "rgba(255, 255, 255, 0.96)",
      radio: "Nénambi Prime: 'Resonance escort live alongside you, Marcus—disrupting Syndicate relays!'"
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
    boltDurationMs: 130,
    shockwaveUntil: 0,
    laneShiftRatio: 0.05,
    skidMarks: [],
    lastSkidAt: 0,
    distanceMeters: 0,
    lastTickAt: 0,
    cycleEscortActive: false,
    wingmanEscortActive: false,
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

  function injectWalkieLine(text) {
    const nodes = document.querySelectorAll("div,p,span");
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (
        el.children.length === 0 &&
        el.textContent &&
        (el.textContent.indexOf("Marcus Prime (313):") !== -1 ||
          el.textContent.indexOf("Wakan (Trench):") !== -1 ||
          el.textContent.indexOf("Xochitl:") !== -1 ||
          el.textContent.indexOf("Zokito:") !== -1 ||
          el.textContent.indexOf("Nénambi Prime:") !== -1)
      ) {
        el.textContent = text;
        break;
      }
    }
  }

  function summonCycleAlongsideCar() {
    ensureSpritesLoaded();
    state.cycleEscortActive = true;
    state.morphFlashUntil = Date.now() + 650;
    injectWalkieLine("Marcus Prime (313): '313 Volt Cycle flanking left—arc-bolts and twin thrusters hot!'");
    syncRideHudBar();
  }

  function summonWingmanAlongsideSquad() {
    ensureSpritesLoaded();
    state.wingmanEscortActive = true;
    state.morphFlashUntil = Date.now() + 650;
    const ally = WINGMAN_ROSTER[state.wingmanIdx % WINGMAN_ROSTER.length];
    injectWalkieLine(ally.radio);
    syncRideHudBar();
  }

  function cycleWingmanAlly() {
    ensureSpritesLoaded();
    state.wingmanEscortActive = true;
    state.wingmanIdx = (state.wingmanIdx + 1) % WINGMAN_ROSTER.length;
    state.morphFlashUntil = Date.now() + 650;
    const ally = WINGMAN_ROSTER[state.wingmanIdx];
    injectWalkieLine(ally.radio);
    syncRideHudBar();
  }

  function steerCar(dirSign) {
    state.laneShiftRatio = Math.max(-0.18, Math.min(0.18, state.laneShiftRatio + dirSign * 0.075));
  }

  function triggerLaunchFishtail(fullLaunch) {
    const now = Date.now();
    if (fullLaunch) {
      state.launchStartedAt = now;
      state.distanceMeters = 0;
      state.cycleEscortActive = false;
      state.wingmanEscortActive = false;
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

  function drawCrispBolt(ctx, x1, y1, x2, y2, steps, spread, outerCol, coreCol) {
    ctx.strokeStyle = outerCol || "rgba(56, 189, 248, 0.9)";
    ctx.lineWidth = 3.2;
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

    ctx.strokeStyle = coreCol || "rgba(255, 255, 255, 0.96)";
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }

  function drawTwinThrusters(ctx, x, y, angle, now, isBoosting, scale) {
    const s = scale || 1;
    const plumeLen = ((isBoosting ? 28 : 16) + Math.sin(now * 0.04) * 4) * s;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    [-7 * s, 7 * s].forEach(function (ox) {
      const grad = ctx.createLinearGradient(ox, 16 * s, ox, 16 * s + plumeLen);
      grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      grad.addColorStop(0.35, "rgba(56, 189, 248, 0.88)");
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(ox - 4 * s, 16 * s);
      ctx.quadraticCurveTo(ox, 16 * s + plumeLen * 1.15, ox + 4 * s, 16 * s);
      ctx.closePath();
      ctx.fill();
    });

    ctx.restore();
  }

  function drawWingmanEscort(ctx, ally, x, y, w, h) {
    if (ally.id === "xochitl" && state.xochitlImg && state.xochitlImg.complete && state.xochitlImg.naturalWidth > 0) {
      ctx.save();
      const aura = ctx.createRadialGradient(x, y, 4, x, y, Math.max(w, h) * 0.65);
      aura.addColorStop(0, "rgba(251, 146, 60, 0.42)");
      aura.addColorStop(1, "transparent");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(w, h) * 0.65, 0, Math.PI * 2);
      ctx.fill();

      const isWide = state.xochitlImg.naturalWidth > state.xochitlImg.naturalHeight * 1.15;
      ctx.translate(x, y);
      if (isWide) {
        ctx.rotate(-Math.PI / 2);
        ctx.drawImage(state.xochitlImg, -h * 0.5, -w * 0.5, h, w);
      } else {
        ctx.drawImage(state.xochitlImg, -w * 0.5, -h * 0.5, w, h);
      }
      ctx.restore();
      return;
    }

    // Upright wingman craft for Zokito / Nénambi Prime (bigger than motorcycle, slightly larger than car)
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    const aura = ctx.createRadialGradient(x, y, 4, x, y, Math.max(w, h) * 0.68);
    aura.addColorStop(0, ally.glow + "48");
    aura.addColorStop(1, "transparent");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(w, h) * 0.68, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = ally.accent;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x, y - h * 0.5);
    ctx.lineTo(x + w * 0.44, y + h * 0.14);
    ctx.lineTo(x + w * 0.32, y + h * 0.46);
    ctx.lineTo(x - w * 0.32, y + h * 0.46);
    ctx.lineTo(x - w * 0.44, y + h * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = ally.glow;
    ctx.beginPath();
    ctx.arc(x, y - h * 0.04, w * 0.15, 0, Math.PI * 2);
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

    const prevDist = state.distanceMeters;
    state.distanceMeters += dtSec * (isBoosting ? 185 : 95);
    if (prevDist < 1000 && state.distanceMeters >= 1000 && !state.cycleEscortActive) {
      summonCycleAlongsideCar();
    }
    if (prevDist < 2000 && state.distanceMeters >= 2000 && !state.wingmanEscortActive) {
      summonWingmanAlongsideSquad();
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

    // Keep all three craft cleanly inside the road bounds so none clip out of mode
    const carX = w * (0.5 + state.laneShiftRatio);
    const carY = h * 0.66;

    const cycleW = 58;
    const cycleH = 92;
    const cycleX = Math.max(w * 0.24, carX - 56);
    const cycleY = carY + 28;

    const wingmanW = 66;
    const wingmanH = 88;
    const wingmanX = Math.min(w * 0.76, carX + 60);
    const wingmanY = carY + 24;

    const launchT = isLaunching ? launchElapsed / state.launchDurationMs : 1;
    const fishtailAngle = isLaunching
      ? Math.sin(launchT * Math.PI * 3) * (1 - launchT) * 0.14
      : 0;
    const fishtailOffsetX = isLaunching
      ? Math.sin(launchT * Math.PI * 3) * (1 - launchT) * 10
      : 0;

    if ((isLaunching || isBoosting || state.cycleEscortActive) && now - state.lastSkidAt > 42) {
      state.lastSkidAt = now;
      state.skidMarks.push({
        x: carX + fishtailOffsetX,
        y: carY + 22,
        cycleX: cycleX,
        cycleY: cycleY + cycleH * 0.34,
        alpha: 0.45,
        hasCycle: state.cycleEscortActive
      });
      if (state.skidMarks.length > 22) {
        state.skidMarks.shift();
      }
    }

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // 1. Tire Marks & Co-Op Volt Cycle Wake
    const scrollSpeed = isBoosting ? 7.5 : 3.6;
    for (let i = state.skidMarks.length - 1; i >= 0; i--) {
      const m = state.skidMarks[i];
      m.y += scrollSpeed;
      m.cycleY += scrollSpeed;
      m.alpha -= 0.022;
      if (m.alpha <= 0 || m.y > h) {
        state.skidMarks.splice(i, 1);
        continue;
      }
      ctx.fillStyle = "rgba(9, 13, 22, " + m.alpha.toFixed(3) + ")";
      ctx.fillRect(m.x - 11, m.y, 4, 8);
      ctx.fillRect(m.x + 7, m.y, 4, 8);

      if (m.hasCycle) {
        ctx.fillStyle = "rgba(168, 85, 247, " + (m.alpha * 0.85).toFixed(3) + ")";
        ctx.fillRect(m.cycleX - 3, m.cycleY, 6, 11);
      }
    }

    // 2. Trailing Left Flank: Scaled-Up '313 Volt Cycle (58x92)
    if (state.cycleEscortActive) {
      const weave = Math.sin(now * 0.007) * 3.5;
      if (state.cycleImg && state.cycleImg.complete && state.cycleImg.naturalWidth > 0) {
        ctx.save();
        ctx.translate(cycleX + weave, cycleY);
        ctx.rotate(fishtailAngle * 0.7);
        ctx.drawImage(state.cycleImg, -cycleW * 0.5, -cycleH * 0.5, cycleW, cycleH);
        ctx.restore();
      }
      drawTwinThrusters(ctx, cycleX + weave, cycleY + 14, fishtailAngle * 0.7, now, isBoosting, 1.25);
    }

    // 3. Trailing Right Flank: Scaled-Up Wingman Craft (66x88, larger than cycle & slightly bigger than car)
    if (state.wingmanEscortActive) {
      const ally = WINGMAN_ROSTER[state.wingmanIdx % WINGMAN_ROSTER.length];
      drawWingmanEscort(ctx, ally, wingmanX, wingmanY, wingmanW, wingmanH);
    }

    // 4. Car Thrusters
    if (isBoosting || isLaunching) {
      drawTwinThrusters(ctx, carX + fishtailOffsetX, carY, fishtailAngle, now, isBoosting, 1);
    }

    // 5. Crisp Brief Strikes (No Lingering Beam)
    if (isBolting) {
      const p = boltElapsed / state.boltDurationMs;
      const alpha = Math.max(0, 1 - p);
      const bx = carX + fishtailOffsetX;

      drawCrispBolt(
        ctx,
        bx,
        carY - 26,
        bx,
        Math.max(54, carY - 82),
        4,
        7,
        "rgba(56, 189, 248, " + (0.85 * alpha).toFixed(3) + ")",
        "rgba(255, 255, 255, " + (0.95 * alpha).toFixed(3) + ")"
      );

      if (state.cycleEscortActive) {
        drawCrispBolt(
          ctx,
          cycleX,
          cycleY - cycleH * 0.42,
          cycleX,
          Math.max(64, cycleY - 82),
          4,
          6,
          "rgba(192, 132, 252, " + (0.85 * alpha).toFixed(3) + ")",
          "rgba(232, 121, 249, " + (0.95 * alpha).toFixed(3) + ")"
        );
      }

      if (state.wingmanEscortActive) {
        const ally = WINGMAN_ROSTER[state.wingmanIdx % WINGMAN_ROSTER.length];
        drawCrispBolt(
          ctx,
          wingmanX,
          wingmanY - wingmanH * 0.44,
          wingmanX,
          Math.max(60, wingmanY - 86),
          4,
          5,
          ally.boltOuter,
          ally.boltCore
        );
      }
    }

    // 6. Shockwave / Morph Ring Around Car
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
      ctx.ellipse(carX + fishtailOffsetX, carY, rx, ry, fishtailAngle, 0, Math.PI * 2);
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

      const ally = WINGMAN_ROSTER[state.wingmanIdx % WINGMAN_ROSTER.length];
      const squadLabel =
        state.cycleEscortActive && state.wingmanEscortActive
          ? "🚗+🏍️+🚀 SQUAD + " + ally.label
          : state.cycleEscortActive
          ? "🚗+🏍️ CAR + '313 VOLT CYCLE"
          : "🚗 '313 INTERCEPTOR";

      bar.innerHTML =
        '<span style="color:#fde047">' +
        squadLabel +
        " • " +
        Math.floor(state.distanceMeters) +
        "m</span>" +
        '<div style="display:flex;gap:4px;flex-wrap:wrap">' +
        '<button type="button" data-squad="cycle" style="background:#311042;color:#e879f9;border:1px solid #a855f7;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">+ Volt Cycle</button>' +
        '<button type="button" data-squad="wingman" style="background:#451a03;color:#fde047;border:1px solid #f59e0b;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">+ Wingman</button>' +
        '<button type="button" data-squad="ally" style="background:#082f49;color:#7dd3fc;border:1px solid #38bdf8;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">Next Ally</button>' +
        '<button type="button" data-squad="reset" style="background:#1e293b;color:#cbd5e1;border:1px solid #475569;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">Car Only</button>' +
        "</div>";

      bar.querySelectorAll("button[data-squad]").forEach(function (btn) {
        btn.onclick = function () {
          const act = btn.getAttribute("data-squad");
          if (act === "cycle") {
            state.cycleEscortActive = !state.cycleEscortActive;
            if (state.cycleEscortActive) summonCycleAlongsideCar();
            else syncRideHudBar();
          } else if (act === "wingman") {
            state.wingmanEscortActive = !state.wingmanEscortActive;
            if (state.wingmanEscortActive) summonWingmanAlongsideSquad();
            else syncRideHudBar();
          } else if (act === "ally") {
            cycleWingmanAlly();
          } else if (act === "reset") {
            state.cycleEscortActive = false;
            state.wingmanEscortActive = false;
            state.distanceMeters = 0;
            syncRideHudBar();
          }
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
      summonCycleAlongsideCar: summonCycleAlongsideCar,
      summonWingmanAlongsideSquad: summonWingmanAlongsideSquad,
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
