(function initRFLGameTweaks() {
  "use strict";

  const TWEAKS_VERSION = "1.3.0";
  const state = {
    hooked: false,
    rafHooked: false,
    atmosphereIntensity: 1.15,
    launchStartedAt: 0,
    launchDurationMs: 600,
    boostUntil: 0,
    boltStartedAt: 0,
    boltDurationMs: 280,
    boltTargetLaneShift: 0,
    shockwaveUntil: 0,
    laneShiftRatio: -0.14, // tracks left/right steering across lanes
    skidMarks: [],
    lastSkidAt: 0
  };

  function steerCar(dirSign) {
    state.laneShiftRatio = Math.max(-0.26, Math.min(0.26, state.laneShiftRatio + dirSign * 0.09));
  }

  function triggerLaunchFishtail(fullLaunch) {
    const now = Date.now();
    if (fullLaunch) {
      state.launchStartedAt = now;
    }
    state.boostUntil = Math.max(state.boostUntil, now + 1400);
  }

  function triggerVoltStrike() {
    const now = Date.now();
    state.boltStartedAt = now;
    // Slight forward target offset so the bolt snaps onto an enemy ahead without lingering
    state.boltTargetLaneShift = state.laneShiftRatio + (Math.random() - 0.5) * 0.06;
  }

  function triggerGridShockwave() {
    state.shockwaveUntil = Math.max(state.shockwaveUntil, Date.now() + 700);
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

  function drawJaggedBolt(ctx, x1, y1, x2, y2, jags, jitter) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let s = 1; s < jags; s++) {
      const t = s / jags;
      const bx = x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter;
      const by = y1 + (y2 - y1) * t;
      ctx.lineTo(bx, by);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function renderDetroit313VisualLayer(ctx, canvas) {
    if (!ctx || !canvas || !isDetroitCanvas(canvas)) return;
    const now = Date.now();
    const w = canvas.width || 360;
    const h = canvas.height || 420;

    const launchElapsed = now - state.launchStartedAt;
    const isLaunching = launchElapsed >= 0 && launchElapsed <= state.launchDurationMs;
    const isBoosting =
      now < state.boostUntil ||
      (window.RFLBridge &&
        window.RFLBridge.isTurboActive &&
        window.RFLBridge.isTurboActive());

    const boltElapsed = now - state.boltStartedAt;
    const isBolting = boltElapsed >= 0 && boltElapsed <= state.boltDurationMs;

    const isShocking =
      now < state.shockwaveUntil ||
      (window.RFLBridge &&
        window.RFLBridge.isShieldActive &&
        window.RFLBridge.isShieldActive());

    // Car X follows current steering lane (no static center lock)
    const carX = w * (0.5 + state.laneShiftRatio);
    const carY = h * 0.72;

    const launchT = isLaunching ? launchElapsed / state.launchDurationMs : 1;
    const fishtailAngle = isLaunching
      ? Math.sin(launchT * Math.PI * 3) * (1 - launchT) * 0.16
      : 0;
    const fishtailOffsetX = isLaunching
      ? Math.sin(launchT * Math.PI * 3) * (1 - launchT) * 11
      : 0;

    if ((isLaunching || isBoosting) && now - state.lastSkidAt > 38) {
      state.lastSkidAt = now;
      state.skidMarks.push({
        x: carX + fishtailOffsetX,
        y: carY + 22,
        alpha: 0.48,
        boosting: isBoosting
      });
      if (state.skidMarks.length > 28) {
        state.skidMarks.shift();
      }
    }

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // 1. Twin Tire Skid Marks (only during launch fishtail or boost)
    const scrollSpeed = isBoosting ? 7.5 : 3.6;
    for (let i = state.skidMarks.length - 1; i >= 0; i--) {
      const m = state.skidMarks[i];
      m.y += scrollSpeed;
      m.alpha -= 0.018;
      if (m.alpha <= 0 || m.y > h) {
        state.skidMarks.splice(i, 1);
        continue;
      }
      ctx.fillStyle = "rgba(9, 13, 22, " + m.alpha.toFixed(3) + ")";
      ctx.fillRect(m.x - 12, m.y, 4.5, 9);
      ctx.fillRect(m.x + 7.5, m.y, 4.5, 9);

      if (m.boosting) {
        ctx.fillStyle = "rgba(125, 211, 252, " + (m.alpha * 0.7).toFixed(3) + ")";
        ctx.fillRect(m.x - 11, m.y + 2, 2.5, 4);
        ctx.fillRect(m.x + 8.5, m.y + 2, 2.5, 4);
      }
    }

    // 2. Twin Cyan Thruster Plumes (attached to car's actual position & angle)
    if (isBoosting || isLaunching) {
      const plumeLen = (isBoosting ? 32 : 20) + Math.sin(now * 0.04) * 5;
      ctx.save();
      ctx.translate(carX + fishtailOffsetX, carY);
      ctx.rotate(fishtailAngle);

      [-10, 10].forEach(function (ox) {
        const grad = ctx.createLinearGradient(ox, 16, ox, 16 + plumeLen);
        grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
        grad.addColorStop(0.35, "rgba(56, 189, 248, 0.88)");
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(ox - 5, 16);
        ctx.quadraticCurveTo(ox, 16 + plumeLen * 1.15, ox + 5, 16);
        ctx.closePath();
        ctx.fill();
      });

      ctx.restore();
    }

    // 3. Crisp Jagged Lightning Bolt Shooting Ahead From the Car & Hitting Target (No Trail)
    if (isBolting) {
      const p = boltElapsed / state.boltDurationMs;
      const fade = Math.max(0, 1 - p);
      const startX = carX + fishtailOffsetX;
      const startY = carY - 22;
      const targetX = w * (0.5 + state.boltTargetLaneShift);
      const targetY = Math.max(44, carY - 145);
      const reachX = startX + (targetX - startX) * Math.min(1, p * 1.6);
      const reachY = startY + (targetY - startY) * Math.min(1, p * 1.6);

      // Outer electric glow
      ctx.strokeStyle = "rgba(56, 189, 248, " + (0.9 * fade).toFixed(3) + ")";
      ctx.lineWidth = 4.2;
      drawJaggedBolt(ctx, startX, startY, reachX, reachY, 7, 16);

      // Bright white-cyan core bolt
      ctx.strokeStyle = "rgba(255, 255, 255, " + (0.98 * fade).toFixed(3) + ")";
      ctx.lineWidth = 1.6;
      drawJaggedBolt(ctx, startX, startY, reachX, reachY, 7, 16);

      // Small side branch crackle
      const midX = (startX + reachX) * 0.5;
      const midY = (startY + reachY) * 0.5;
      ctx.strokeStyle = "rgba(125, 211, 252, " + (0.75 * fade).toFixed(3) + ")";
      ctx.lineWidth = 1.5;
      drawJaggedBolt(ctx, midX, midY, midX + 14, midY - 18, 3, 8);

      // Impact flash burst at strike point
      if (p > 0.35) {
        const flashR = (10 + p * 14) * fade;
        const flashGrad = ctx.createRadialGradient(reachX, reachY, 1, reachX, reachY, flashR);
        flashGrad.addColorStop(0, "rgba(255, 255, 255, " + (0.95 * fade).toFixed(3) + ")");
        flashGrad.addColorStop(0.5, "rgba(56, 189, 248, " + (0.65 * fade).toFixed(3) + ")");
        flashGrad.addColorStop(1, "transparent");
        ctx.fillStyle = flashGrad;
        ctx.beginPath();
        ctx.arc(reachX, reachY, flashR, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Electric Barrier / Shockwave Dome Around the Car
    if (isShocking) {
      const wavePulse = 0.8 + 0.2 * Math.sin(now * 0.025);
      const rx = 52 * wavePulse;
      const ry = 42 * wavePulse;
      ctx.strokeStyle = "rgba(125, 211, 252, 0.85)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(carX + fishtailOffsetX, carY, rx, ry, fishtailAngle, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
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
    bindDetroitActionTriggers();
    installTweaksHook();

    const iv = setInterval(function () {
      installTweaksHook();
      if (state.hooked && state.rafHooked) clearInterval(iv);
    }, 200);
    setTimeout(function () {
      clearInterval(iv);
    }, 8000);

    window.RFLGameTweaks = {
      version: TWEAKS_VERSION,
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
