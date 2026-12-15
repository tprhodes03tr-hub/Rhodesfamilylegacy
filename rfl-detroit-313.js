/**
 * rfl-detroit-313.js (v2.4.5 - Non-Intrusive Detroit '313 Grid Assist Module:
 * Preserves Host Runner Layout & Playability, Syncs Overlay to Canvas Bounds,
 * Avoids Destructive Canvas/Hull Overrides)
 */
(function initMarcusPrime313Grid() {
  "use strict";

  if (window.RFLDetroit313Loaded && window.RFLDetroit313Version === "2.4.5") return;
  window.RFLDetroit313Loaded = true;
  window.RFLDetroit313Version = "2.4.5";

  const MODULE_VERSION = "2.4.5";
  const REPO_PAGES_BASE = "https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/";

  const RIG_OPTIONS = [
    { id: "car", label: "'313 Helix Car", shortLabel: "313 CAR", topMph: 265, turboMph: 305 },
    { id: "cycle", label: "'313 Motorcycle", shortLabel: "313 CYCLE", topMph: 275, turboMph: 315 },
    { id: "semi", label: "Heavy Semi Rig", shortLabel: "SEMI RIG", topMph: 235, turboMph: 280 }
  ];

  const gridState = {
    active: false,
    lap: 1,
    freewayForced: false,
    preferredRig: "car",
    turboUntil: 0,
    domeUntil: 0,
    popups: [],
    sprites: {},
    overlayCanvas: null,
    rafId: null
  };

  function getRootPrefix() {
    if (window.RFLBridge && typeof window.RFLBridge.getRootPrefix === "function") {
      return window.RFLBridge.getRootPrefix();
    }
    const p = window.location.pathname.toLowerCase();
    return p.indexOf("/vanguard/") !== -1 || p.endsWith("/vanguard") ? "../" : "./";
  }

  function getSpriteCandidates(fileName) {
    const prefix = getRootPrefix();
    return Array.from(new Set([prefix + fileName, "./" + fileName, "../" + fileName, REPO_PAGES_BASE + fileName]));
  }

  function loadSprite(key, fileName, fallbackFile) {
    if (gridState.sprites[key]) return gridState.sprites[key];
    const candidates = getSpriteCandidates(fileName);
    if (fallbackFile) candidates.push.apply(candidates, getSpriteCandidates(fallbackFile));

    const img = new Image();
    img.crossOrigin = "anonymous";
    let idx = 0;
    img.onerror = function () {
      idx += 1;
      if (idx < candidates.length) {
        img.src = candidates[idx];
      } else {
        img._rflFailed = true;
      }
    };
    img.src = candidates[0];
    gridState.sprites[key] = img;
    return img;
  }

  function preload313Sprites() {
    loadSprite("helixCar", "marcus-prime-313-helix.png", "1796960817572.png");
    loadSprite("cycleHelix", "marcus-prime-313-cycle-helix.png");
    loadSprite("zokitoStar", "zokito-star-interceptor-helix.png");
  }

  function isBrawlerScreen() {
    const brawlerCanvas = document.getElementById("brawlerCanvas");
    if (brawlerCanvas && brawlerCanvas.offsetParent !== null) return true;
    const txt = (document.body && document.body.innerText ? document.body.innerText : "").toLowerCase();
    return (
      txt.indexOf("unified combat portal") !== -1 ||
      txt.indexOf("side brawler") !== -1 ||
      txt.indexOf("hero vs. villain") !== -1
    );
  }

  function isDetroitContextActive() {
    if (isBrawlerScreen()) return false;
    const globePortal = document.getElementById("portal-globe3d");
    if (globePortal && !globePortal.classList.contains("hidden")) return false;
    const runnerCanvas = document.getElementById("runnerCanvas");
    return Boolean(runnerCanvas && runnerCanvas.offsetParent !== null);
  }

  function isRunBreached() {
    const txt = (document.body && document.body.innerText ? document.body.innerText : "").toUpperCase();
    return txt.indexOf("INTERCEPTOR DESTROYED") !== -1 || txt.indexOf("RESTART PURSUIT") !== -1;
  }

  function findPrimaryCanvas() {
    const runnerCanvas = document.getElementById("runnerCanvas");
    if (runnerCanvas && runnerCanvas.offsetParent !== null && runnerCanvas.width >= 120 && runnerCanvas.height >= 120) {
      return runnerCanvas;
    }
    return null;
  }

  function syncOverlayToCanvas(primaryCanvas) {
    if (!primaryCanvas || !primaryCanvas.parentElement) return null;
    const parent = primaryCanvas.parentElement;
    if (window.getComputedStyle(parent).position === "static") {
      parent.style.position = "relative";
    }
    let ov = document.getElementById("rfl-detroit-313-overlay");
    if (!ov) {
      ov = document.createElement("canvas");
      ov.id = "rfl-detroit-313-overlay";
    }
    if (ov.parentElement !== parent) {
      parent.appendChild(ov);
    }
    ov.style.cssText =
      "position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:2;";
    if (ov.width !== primaryCanvas.width) ov.width = primaryCanvas.width;
    if (ov.height !== primaryCanvas.height) ov.height = primaryCanvas.height;
    gridState.overlayCanvas = ov;
    return ov;
  }

  function addPopup(x, y, text, color) {
    gridState.popups.push({
      x: x,
      y: y,
      vy: -1.0,
      text: text,
      color: color || "#fde047",
      alpha: 1
    });
  }

  function triggerTurboSurge(durationMs) {
    const now = Date.now();
    gridState.turboUntil = Math.max(gridState.turboUntil, now + (durationMs || 2800));
    const c = findPrimaryCanvas();
    const w = (c && c.width) || 320;
    const h = (c && c.height) || 400;
    addPopup(w * 0.5, h * 0.68, "🔥 TURBO SURGE", "#fde047");
  }

  function activateKineticDome(durationMs) {
    const now = Date.now();
    gridState.domeUntil = Math.max(gridState.domeUntil, now + (durationMs || 4500));
    if (window.RFLBridge && typeof window.RFLBridge.triggerShield === "function") {
      window.RFLBridge.triggerShield(durationMs || 4500);
    }
    const c = findPrimaryCanvas();
    const w = (c && c.width) || 320;
    const h = (c && c.height) || 400;
    addPopup(w * 0.5, h * 0.62, "🛡 KINETIC DOME ACTIVE", "#7dd3fc");
  }

  function cycleRig() {
    const order = ["car", "cycle", "semi"];
    const idx = order.indexOf(gridState.preferredRig);
    gridState.preferredRig = order[(idx + 1) % order.length];
    const opt = RIG_OPTIONS.find(function (r) { return r.id === gridState.preferredRig; }) || RIG_OPTIONS[0];
    const c = findPrimaryCanvas();
    const w = (c && c.width) || 320;
    const h = (c && c.height) || 400;
    addPopup(w * 0.5, h * 0.2, "RIDE: " + opt.shortLabel, "#38bdf8");
  }

  function renderLightOverlay(ctx, primaryCanvas, now) {
    if (!ctx || !primaryCanvas) return;
    const w = primaryCanvas.width || 320;
    const h = primaryCanvas.height || 400;
    ctx.clearRect(0, 0, w, h);

    if (isRunBreached()) return;

    const rigSpec = RIG_OPTIONS.find(function (r) { return r.id === gridState.preferredRig; }) || RIG_OPTIONS[0];

    ctx.save();
    if (now < gridState.domeUntil) {
      ctx.strokeStyle = "rgba(125, 211, 252, 0.7)";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(4, 4, w - 8, h - 8);
    }

    ctx.fillStyle = "rgba(9, 13, 22, 0.78)";
    ctx.fillRect(w - 108, 8, 100, 20);
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1;
    ctx.strokeRect(w - 108, 8, 100, 20);
    ctx.font = "900 8.5px system-ui, sans-serif";
    ctx.textAlign = "right";
    ctx.fillStyle = "#fde047";
    ctx.fillText("RIDE: " + rigSpec.shortLabel, w - 12, 21);

    ctx.font = "900 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    for (let p = gridState.popups.length - 1; p >= 0; p--) {
      const pop = gridState.popups[p];
      pop.y += pop.vy;
      pop.alpha -= 0.025;
      if (pop.alpha <= 0) {
        gridState.popups.splice(p, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, pop.alpha);
      ctx.fillStyle = "#090d16";
      ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.restore();
  }

  function loopFrame() {
    try {
      const active = isDetroitContextActive();
      gridState.active = active;
      const ov = document.getElementById("rfl-detroit-313-overlay");

      if (active) {
        const primary = findPrimaryCanvas();
        const overlay = syncOverlayToCanvas(primary);
        if (primary && overlay) {
          const octx = overlay.getContext("2d");
          if (octx) renderLightOverlay(octx, primary, Date.now());
        }
      } else if (ov) {
        const octx = ov.getContext("2d");
        if (octx) octx.clearRect(0, 0, ov.width, ov.height);
      }
    } catch (_) {}

    gridState.rafId = window.requestAnimationFrame(loopFrame);
  }

  function bindInputHandlers() {
    if (window._rflDetroit313InputBound) return;
    window._rflDetroit313InputBound = true;

    document.addEventListener("click", function (ev) {
      if (!isDetroitContextActive()) return;
      const btn = ev.target && ev.target.closest ? ev.target.closest("button, [role='button'], .btn") : null;
      if (!btn) return;
      const lbl = ((btn.textContent || "") + " " + (btn.id || "")).toLowerCase();
      if (lbl.indexOf("turbo") !== -1) triggerTurboSurge(2800);
      else if (lbl.indexOf("shield") !== -1 || lbl.indexOf("dome") !== -1 || lbl.indexOf("shockwave") !== -1) {
        activateKineticDome(4500);
      } else if (lbl.indexOf("cycle") !== -1 || lbl.indexOf("bike") !== -1 || lbl.indexOf("semi") !== -1 || lbl.indexOf("rig") !== -1) {
        cycleRig();
      }
    }, true);
  }

  function startModule() {
    preload313Sprites();
    bindInputHandlers();
    if (!gridState.rafId) {
      gridState.rafId = window.requestAnimationFrame(loopFrame);
    }
  }

  window.RFLDetroit313 = {
    version: MODULE_VERSION,
    state: gridState,
    triggerTurboSurge: triggerTurboSurge,
    cycleRig: cycleRig,
    activateKineticDome: activateKineticDome,
    preloadSprites: preload313Sprites
  };

  if (window.RFLBridge) {
    window.RFLBridge.detroit313 = window.RFLDetroit313;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", startModule);
  } else {
    startModule();
  }
})();
