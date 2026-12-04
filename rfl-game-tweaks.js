(function initRFLGameTweaks() {
  "use strict";

  const TWEAKS_VERSION = "1.1.0";
  const state = {
    hooked: false,
    atmosphereIntensity: 1.15
  };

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
    if (state.hooked) return true;
    if (typeof window.updateAndDrawFloatingLabels !== "function") return false;
    if (window.updateAndDrawFloatingLabels._rflTweaksHooked) {
      state.hooked = true;
      return true;
    }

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
              modernBtn && modernBtn.textContent && modernBtn.textContent.indexOf("Modern") !== -1
            );
            renderUnifiedStorybookAtmosphere(window.ctx, portal, window.game.state, isModern);
          }
        }
      } catch (e) {}
      return res;
    };

    window.updateAndDrawFloatingLabels._rflTweaksHooked = true;
    state.hooked = true;
    return true;
  }

  function bootTweaks() {
    if (!installTweaksHook()) {
      const iv = setInterval(function () {
        if (installTweaksHook()) clearInterval(iv);
      }, 200);
      setTimeout(function () {
        clearInterval(iv);
      }, 8000);
    }

    window.RFLGameTweaks = {
      version: TWEAKS_VERSION,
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
