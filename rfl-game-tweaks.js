(function initRFLGameTweaks() {
  "use strict";

  const TWEAKS_VERSION = "4.9.72-SOLO-BEAM";
  const REPO_PAGES_BASE = "https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/";
  const SPRITE_RETRY_TAG = "?v=20261213b";
  const GAUNTLET_STORAGE_KEY = "rfl_weekend_gauntlet_v1";
  const LEGACY_WALLET_KEY = "rhodes_legacy_wallet";
  const SHARED_SAVE_KEY = "rfl_legacy_save_v1";
  const USE_VANGUARD_CAMPAIGNS = true;
  const SURGE_DURATION_MS = 4500;
  const SURGE_BONUS_COOLDOWN_MS = 2500;
  const ASSIST_DURATION_MS = 4500;
  const MAX_WAKAN_ASSIST_SUBS = 1;

  const SPRITE_FILES = {
    cycle: ["1796960817572.png", "marcus-prime-313-helix.png", "marcus-prime-313-cycle-helix.png", "25749.png"],
    zokitoStar: ["25776.jpg", "25777.png", "zokito-star-interceptor-helix.png"],
    aminaFlagship: ["1796360523044.png", "vanguard-starship-top-helix.png", "amina-zazzau-star-flagship-helix.png"],
    symbioteRig: ["wakan-sub-side-helix.png", "25771.png", "symbiote-trench-rig-helix.png", "sundiata-prime.png"],
    wakanEnemyChronolock: ["Screenshot_20261209_145128_Google(2)(1).png", "wakan-chronolock-sub.png", "chronolock-sub.png"],
    wakanEnemyDread: ["Screenshot_20261209_145128_Google(3)(1).png", "wakan-dread-harmonic-sub.png", "dread-harmonic-sub.png"],
    ouroborosCar: ["Screenshot_20261210_125859_Chrome.png", "ouroboros-car-rear.png"],
    ouroborosTruck: ["Screenshot_20261209_224635_Chrome.png", "ouroboros-truck-front.png"],
    ouroborosTank: ["1796936787369.png", "ouroboros-tank-front.png"],
    chronolockShip: ["chronolock-ship-down.png", "Screenshot_20261209_145148_Google(3)(1).png"],
    dreadHarmonicShip: ["Screenshot_20261209_145148_Google(2)(1).png", "chronolock-ship-down.png"]
  };

  function getRootPrefix() {
    if (window.RFLBridge && typeof window.RFLBridge.getRootPrefix === "function") {
      return window.RFLBridge.getRootPrefix();
    }
    const p = window.location.pathname.toLowerCase();
    return p.indexOf("/vanguard/") !== -1 || p.endsWith("/vanguard") ? "../" : "./";
  }

  function isElementVisible(el) {
    if (!el) return false;
    if (el.offsetParent !== null) return true;
    try {
      const st = window.getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity || "1") === 0) return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    } catch (_) {
      return false;
    }
  }

  function isCommandDeckScreen() {
    const txt = ((document.body && document.body.innerText) || "").toUpperCase();
    const hasChapter =
      txt.indexOf("WOODWARD AVENUE") !== -1 ||
      txt.indexOf("DETROIT '313") !== -1 ||
      txt.indexOf("WAKAN TRENCH") !== -1 ||
      txt.indexOf("ABYSSAL DRILL") !== -1 ||
      txt.indexOf("ORBITAL RELAY STATION") !== -1 ||
      txt.indexOf("VANGUARD FLEET") !== -1;
    if (hasChapter) return false;
    if (txt.indexOf("VANGUARD DOSSIER") !== -1 || txt.indexOf("LAUNCH SECTOR") !== -1) return true;
    return txt.indexOf("MARROW GLOBE NEXUS") !== -1 || txt.indexOf("GLOBAL COMMAND DECK") !== -1;
  }

  function loadGauntletState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(GAUNTLET_STORAGE_KEY) || "{}");
      return {
        enabled: Boolean(parsed.enabled),
        bestStreak: Number(parsed.bestStreak || 0),
        currentStreak: Number(parsed.currentStreak || 0)
      };
    } catch (_) {
      return { enabled: false, bestStreak: 0, currentStreak: 0 };
    }
  }

  const state = {
    activeSector: null,
    gauntlet: loadGauntletState(),
    sprites: {},
    detroitLaneIdx: 1,
    lastSteerAt: 0,
    fleetBankOffsetPx: 0,
    lastBankStepAt: 0,
    wakanAssistUntil: 0,
    trinitySolarUntil: 0,
    lastSurgeBonusAt: 0,
    domBound: false,
    rafId: null
  };

  function cleanupStaleOverlays() {
    ["rfl-tweaks-fx-overlay", "rfl-sector-squad-bar"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el && el.parentElement) el.parentElement.removeChild(el);
    });
  }

  function loadSpriteChain(filenames, forceBust) {
    const prefix = getRootPrefix();
    const list = Array.isArray(filenames) ? filenames : [filenames];
    const bust = forceBust ? SPRITE_RETRY_TAG : "";
    const candidates = [];
    list.forEach(function (fn) {
      candidates.push(prefix + fn + bust);
      candidates.push(prefix + "assets/" + fn + bust);
      if (prefix !== "./") candidates.push("./" + fn + bust);
      if (prefix !== "../") candidates.push("../" + fn + bust);
      candidates.push(REPO_PAGES_BASE + fn + bust);
    });
    const uniqueCandidates = Array.from(new Set(candidates));
    const img = new Image();
    let idx = 0;
    img.onerror = function () {
      idx += 1;
      if (idx < uniqueCandidates.length) img.src = uniqueCandidates[idx];
    };
    if (uniqueCandidates.length > 0) img.src = uniqueCandidates[0];
    return img;
  }

  function ensureSpritesLoaded(forceBust) {
    Object.keys(SPRITE_FILES).forEach(function (key) {
      if (forceBust || !state.sprites[key]) {
        state.sprites[key] = loadSpriteChain(SPRITE_FILES[key], Boolean(forceBust));
      }
    });
  }

  function ensureCampaignLayerLoaded() {
    if (!USE_VANGUARD_CAMPAIGNS) return;
    if (window.RFLCampaigns || document.getElementById("rfl-vanguard-campaigns-script")) return;
    const sources = Array.from(new Set([
      getRootPrefix() + "rfl-vanguard-campaigns.js",
      "./rfl-vanguard-campaigns.js",
      REPO_PAGES_BASE + "rfl-vanguard-campaigns.js"
    ]));
    let srcIdx = 0;
    const tag = document.createElement("script");
    tag.id = "rfl-vanguard-campaigns-script";
    tag.src = sources[0];
    tag.defer = true;
    tag.onload = function () {
      linkWithBridgeAndCampaigns();
      syncWithVanguardCampaigns();
    };
    tag.onerror = function () {
      srcIdx += 1;
      if (srcIdx < sources.length) {
        tag.src = sources[srcIdx];
      }
    };
    (document.head || document.body || document.documentElement).appendChild(tag);
  }

  function awardMarrowBonus(pts, ore, legacyPts) {
    const mult = state.gauntlet.enabled ? 2 : 1;
    const addPts = Number(pts || 0) * mult;
    const addOre = Number(ore || 0) * mult;
    const addLeg = Number(legacyPts || pts || 0) * mult;
    if (window.RFLBridge && typeof window.RFLBridge.syncWallet === "function") {
      window.RFLBridge.syncWallet(addPts, addOre, addLeg);
      return;
    }
    try {
      const w = JSON.parse(localStorage.getItem(LEGACY_WALLET_KEY) || "{}");
      w.hubPoints = Number(w.hubPoints || 0) + addPts;
      w.larimarOre = Number(w.larimarOre || 0) + addOre;
      w.legacyScore = Number(w.legacyScore || 0) + addLeg;
      localStorage.setItem(LEGACY_WALLET_KEY, JSON.stringify(w));
      const s = JSON.parse(localStorage.getItem(SHARED_SAVE_KEY) || "{}");
      s.hubPoints = w.hubPoints;
      s.larimarOre = w.larimarOre;
      s.points = w.legacyScore;
      localStorage.setItem(SHARED_SAVE_KEY, JSON.stringify(s));
    } catch (_) {}
  }

  function detectSectorFromPageText() {
    if (isCommandDeckScreen()) return null;

    const runnerPortal = document.getElementById("portal-runner");
    const runnerCanvas = document.getElementById("runnerCanvas");
    if (runnerPortal && !runnerPortal.classList.contains("hidden") && runnerCanvas && isElementVisible(runnerCanvas)) {
      return "detroit";
    }

    const bodyText = ((document.body && document.body.innerText) || "").toUpperCase();
    if (bodyText.indexOf("ORBITAL RELAY STATION") !== -1 || bodyText.indexOf("CRIMSON STAR CLUSTER") !== -1 || bodyText.indexOf("VANGUARD FLEET") !== -1) {
      return "fleet";
    }
    if (bodyText.indexOf("WAKAN TRENCH") !== -1 || bodyText.indexOf("ABYSSAL DRILL") !== -1) {
      return "wakan";
    }
    if (bodyText.indexOf("WOODWARD AVENUE") !== -1 || bodyText.indexOf("DETROIT '313") !== -1 || bodyText.indexOf("FISHER FREEWAY") !== -1) {
      return "detroit";
    }
    return null;
  }

  function getFleetCanvas() {
    const candidates = ["spaceCanvas", "fleetCanvas", "vanguardCanvas", "gameCanvas"];
    for (let i = 0; i < candidates.length; i += 1) {
      const el = document.getElementById(candidates[i]);
      if (el && el.tagName === "CANVAS" && isElementVisible(el)) return el;
    }
    const canvases = Array.from(document.querySelectorAll("canvas"));
    return canvases.find(function (c) {
      return isElementVisible(c) && c.id !== "runnerCanvas";
    }) || null;
  }

  function drawSoloShipAndTrinityBeam() {
    if (state.activeSector !== "fleet" || isCommandDeckScreen()) return;
    const canvas = getFleetCanvas();
    if (!canvas) return;
    const ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width || 360;
    const h = canvas.height || 240;
    const now = Date.now();
    const surgeActive = state.trinitySolarUntil > now;

    // Ship row sits in the lower portion of the fleet view; clear side wingmen so only 1 main ship shows
    const shipY = Math.round(h * 0.74);
    const mainX = Math.max(48, Math.min(w - 48, Math.round(w * 0.5 + state.fleetBankOffsetPx)));
    const wingSpan = Math.max(44, Math.round(w * 0.19));
    const clearW = Math.max(36, Math.round(w * 0.14));
    const clearH = Math.max(44, Math.round(h * 0.22));

    ctx.save();
    // Clear left and right wingman slots at bottom deck
    [mainX - wingSpan, mainX + wingSpan].forEach(function (wx) {
      ctx.clearRect(wx - clearW * 0.5, shipY - clearH * 0.55, clearW, clearH);
      ctx.fillStyle = "#050811";
      ctx.fillRect(wx - clearW * 0.5, shipY - clearH * 0.55, clearW, clearH);
    });

    // Draw solo main ship centered at mainX
    const mainImg = state.sprites.aminaFlagship;
    const drawW = Math.max(34, Math.min(64, Math.round(w * 0.13)));
    const drawH = Math.round(drawW * 1.15);

    ctx.clearRect(mainX - drawW * 0.65, shipY - drawH * 0.6, drawW * 1.3, drawH * 1.2);
    ctx.fillStyle = "#050811";
    ctx.fillRect(mainX - drawW * 0.65, shipY - drawH * 0.6, drawW * 1.3, drawH * 1.2);

    if (mainImg && mainImg.complete && mainImg.naturalWidth > 0) {
      ctx.drawImage(mainImg, mainX - drawW * 0.5, shipY - drawH * 0.5, drawW, drawH);
    } else {
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.moveTo(mainX, shipY - drawH * 0.5);
      ctx.lineTo(mainX + drawW * 0.45, shipY + drawH * 0.45);
      ctx.lineTo(mainX, shipY + drawH * 0.25);
      ctx.lineTo(mainX - drawW * 0.45, shipY + drawH * 0.45);
      ctx.closePath();
      ctx.fill();
    }

    // Fire Trinity beam straight up from the main ship's nose when Surge is active
    if (surgeActive) {
      const noseY = shipY - drawH * 0.48;
      const topY = 8;
      const pulse = 0.75 + 0.25 * Math.sin(now / 55);

      const grad = ctx.createLinearGradient(mainX, noseY, mainX, topY);
      grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      grad.addColorStop(0.35, "rgba(56, 189, 248, 0.85)");
      grad.addColorStop(0.7, "rgba(251, 191, 36, 0.75)");
      grad.addColorStop(1, "rgba(244, 63, 94, 0.15)");

      ctx.strokeStyle = grad;
      ctx.lineWidth = Math.max(8, Math.round(drawW * 0.28 * pulse));
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(mainX, noseY);
      ctx.lineTo(mainX, topY);
      ctx.stroke();

      // Inner core beam
      ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
      ctx.lineWidth = Math.max(3, Math.round(drawW * 0.09));
      ctx.beginPath();
      ctx.moveTo(mainX, noseY);
      ctx.lineTo(mainX, topY);
      ctx.stroke();

      // Helix / Trinity nodes along the main ship's beam
      const steps = 7;
      for (let i = 1; i <= steps; i += 1) {
        const t = i / (steps + 1);
        const ny = noseY - (noseY - topY) * t;
        const sway = Math.sin(now / 70 + i * 1.1) * (drawW * 0.24);
        ctx.fillStyle = i % 2 === 0 ? "#fde047" : "#38bdf8";
        ctx.beginPath();
        ctx.arc(mainX + sway, ny, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function startSoloRenderLoop() {
    if (state.rafId) return;
    function tick() {
      drawSoloShipAndTrinityBeam();
      state.rafId = window.requestAnimationFrame(tick);
    }
    state.rafId = window.requestAnimationFrame(tick);
  }

  function stepDetroitLane(dir) {
    const now = Date.now();
    if (now - state.lastSteerAt < 180) return;
    state.lastSteerAt = now;
    const step = dir < 0 ? -1 : dir > 0 ? 1 : 0;
    if (!step) return;
    state.detroitLaneIdx = Math.max(0, Math.min(2, state.detroitLaneIdx + step));
    if (window.RFLCampaigns && window.RFLCampaigns.state) {
      window.RFLCampaigns.state.detroitLaneIdx = state.detroitLaneIdx;
    }
  }

  function stepFleetBank(dir) {
    const now = Date.now();
    if (now - state.lastBankStepAt < 140) return;
    state.lastBankStepAt = now;
    const step = dir < 0 ? -1 : dir > 0 ? 1 : 0;
    if (!step) return;
    const canvas = getFleetCanvas();
    const cw = (canvas && canvas.width) || 360;
    const maxBank = Math.max(70, Math.round(cw * 0.34));
    const bankStep = Math.max(24, Math.round(cw * 0.11));
    state.fleetBankOffsetPx = Math.max(-maxBank, Math.min(maxBank, state.fleetBankOffsetPx + step * bankStep));
    if (window.RFLCampaigns && window.RFLCampaigns.state) {
      window.RFLCampaigns.state.fleetBankOffsetPx = state.fleetBankOffsetPx;
    }
  }

  function triggerWakanAssist() {
    ensureSpritesLoaded(false);
    state.wakanAssistUntil = Date.now() + ASSIST_DURATION_MS;
    if (window.RFLCampaigns && window.RFLCampaigns.state) {
      window.RFLCampaigns.state.maxCraftCount = 1 + MAX_WAKAN_ASSIST_SUBS;
      window.RFLCampaigns.state.craftCount = 1 + MAX_WAKAN_ASSIST_SUBS;
      window.RFLCampaigns.state.assistActive = true;
      window.RFLCampaigns.state.assistUntil = state.wakanAssistUntil;
    }
    syncWithVanguardCampaigns();
  }

  function triggerCompanionSurge(sectorId) {
    if (isCommandDeckScreen()) return;
    const sec = sectorId || detectSectorFromPageText() || state.activeSector;
    if (sec === "wakan") {
      triggerWakanAssist();
      return;
    }
    if (sec !== "fleet") return;
    state.activeSector = "fleet";
    ensureSpritesLoaded(false);
    const now = Date.now();
    state.trinitySolarUntil = now + SURGE_DURATION_MS;
    if (window.RFLCampaigns && typeof window.RFLCampaigns.triggerWomenTrinitySurge === "function") {
      window.RFLCampaigns.triggerWomenTrinitySurge(SURGE_DURATION_MS);
    }
    if (window.RFLCampaigns && window.RFLCampaigns.state) {
      window.RFLCampaigns.state.fleetBankOffsetPx = state.fleetBankOffsetPx;
      window.RFLCampaigns.state.trinityBeamCount = 1;
      window.RFLCampaigns.state.singleBeamOnly = true;
      window.RFLCampaigns.state.soloMainShipOnly = true;
      window.RFLCampaigns.state.trinityAnchorToMainShip = true;
      window.RFLCampaigns.state.spawnExtraShipsOnTrinity = false;
      window.RFLCampaigns.state.suppressDuplicateShips = true;
    }
    if (now - state.lastSurgeBonusAt >= SURGE_BONUS_COOLDOWN_MS) {
      state.lastSurgeBonusAt = now;
      awardMarrowBonus(400, 20, 400);
    }
    syncWithVanguardCampaigns();
    drawSoloShipAndTrinityBeam();
  }

  function attachControlListeners() {
    if (state.domBound || typeof document === "undefined") return;
    state.domBound = true;

    document.addEventListener("click", function (ev) {
      if (isCommandDeckScreen()) return;
      const btn = ev.target && ev.target.closest ? ev.target.closest("button, [role='button']") : null;
      if (!btn) return;
      const label = (btn.innerText || btn.textContent || "").toUpperCase();
      const sec = detectSectorFromPageText() || state.activeSector;
      if (sec === "fleet" && label.indexOf("BANK LEFT") !== -1) {
        stepFleetBank(-1);
      } else if (sec === "fleet" && label.indexOf("BANK RIGHT") !== -1) {
        stepFleetBank(1);
      } else if (label.indexOf("3-SHIP SURGE") !== -1 || label.indexOf("TRINITY") !== -1 || label.indexOf("SURGE") !== -1) {
        if (sec === "fleet") triggerCompanionSurge("fleet");
      }
    }, true);

    document.addEventListener("keydown", function (ev) {
      if (isCommandDeckScreen()) return;
      const sec = detectSectorFromPageText() || state.activeSector;
      if (sec === "fleet") {
        if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") stepFleetBank(-1);
        else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") stepFleetBank(1);
      } else if (sec === "detroit") {
        if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") stepDetroitLane(-1);
        else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") stepDetroitLane(1);
      }
    }, true);
  }

  function linkWithBridgeAndCampaigns() {
    if (window.RFLGameTweaks && window.RFLBridge) {
      window.RFLGameTweaks.bridge = window.RFLBridge;
      window.RFLBridge.tweaks = window.RFLGameTweaks;
    }
    if (window.RFLGameTweaks && window.RFLCampaigns) {
      window.RFLGameTweaks.campaigns = window.RFLCampaigns;
      window.RFLCampaigns.tweaks = window.RFLGameTweaks;
      window.RFLCampaigns.tweakSprites = state.sprites;
    }
  }

  function syncWithVanguardCampaigns() {
    if (!USE_VANGUARD_CAMPAIGNS) return;
    linkWithBridgeAndCampaigns();
    const camp = window.RFLCampaigns;
    if (!camp || !camp.state) return;

    if (isCommandDeckScreen() || !state.activeSector) {
      if (typeof camp.setSector === "function" && camp.state.activeSector !== null) {
        camp.setSector(null);
      }
      return;
    }

    const sec = state.activeSector;
    const now = Date.now();
    const wakanAssistActive = sec === "wakan" && state.wakanAssistUntil > now;

    if (typeof camp.setSector === "function" && camp.state.activeSector !== sec) {
      camp.setSector(sec);
    }
    camp.state.activeSector = sec;
    camp.state.fleetBankOffsetPx = state.fleetBankOffsetPx;
    camp.state.detroitLaneIdx = state.detroitLaneIdx;
    camp.state.maxCraftCount = sec === "wakan" ? 1 + MAX_WAKAN_ASSIST_SUBS : 1;
    camp.state.craftCount = sec === "wakan" && wakanAssistActive ? 1 + MAX_WAKAN_ASSIST_SUBS : 1;
    camp.state.assistActive = wakanAssistActive;
    camp.state.assistUntil = wakanAssistActive ? state.wakanAssistUntil : camp.state.assistUntil;
    camp.state.singleBeamOnly = true;
    camp.state.soloMainShipOnly = true;
    camp.state.trinityAnchorToMainShip = true;
    camp.state.trinityBeamCount = 1;
    camp.state.spawnExtraShipsOnTrinity = false;
    camp.state.suppressDuplicateShips = true;
  }

  function bootTweaks() {
    cleanupStaleOverlays();
    ensureCampaignLayerLoaded();
    ensureSpritesLoaded(false);
    attachControlListeners();
    startSoloRenderLoop();

    setInterval(function () {
      cleanupStaleOverlays();
      const sec = detectSectorFromPageText();
      if (state.activeSector !== sec) {
        state.activeSector = sec;
        state.fleetBankOffsetPx = 0;
      }
      syncWithVanguardCampaigns();
    }, 800);

    window.RFLGameTweaks = {
      version: TWEAKS_VERSION,
      bridge: window.RFLBridge || null,
      campaigns: window.RFLCampaigns || null,
      sprites: state.sprites,
      stepDetroitLane: stepDetroitLane,
      stepFleetBank: stepFleetBank,
      triggerWakanAssist: triggerWakanAssist,
      triggerCompanionSurge: triggerCompanionSurge,
      reloadSprites: function () {
        state.sprites = {};
        ensureSpritesLoaded(true);
        linkWithBridgeAndCampaigns();
      }
    };

    linkWithBridgeAndCampaigns();
    syncWithVanguardCampaigns();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootTweaks);
  } else {
    bootTweaks();
  }
})();
