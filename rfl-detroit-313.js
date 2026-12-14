/**
 * rfl-detroit-313.js (v2.0.0 - Marcus Prime '313 Grid Module:
 * Taller full-deck canvas, winding S-curve multi-lane Woodward & Freeway roads,
 * Gas / Brake / 300 MPH Turbo physics with Web Audio engine roar & chassis vibration,
 * Single active vehicle selector (no stacked sprites),
 * and full Ouroboros Syndicate fleet: Attack Helicopters (1797267075040.png),
 * 18-Wheeler Blockade Semis, Outrider Cycles & EMP Vans (1797267094155.png),
 * plus Ironclad Tank Boss & Zokito Rescue)
 */
(function initMarcusPrime313Grid() {
  "use strict";

  if (window.RFLDetroit313Loaded && window.RFLDetroit313Version === "2.0.0") return;
  window.RFLDetroit313Loaded = true;
  window.RFLDetroit313Version = "2.0.0";

  const MODULE_VERSION = "2.0.0";
  const REPO_PAGES_BASE = "https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/";

  const RIG_OPTIONS = [
    { id: "car", label: "'313 Helix Car", shortLabel: "313 CAR", topMph: 265, turboMph: 305, handling: 0.36 },
    { id: "cycle", label: "'313 Motorcycle", shortLabel: "313 CYCLE", topMph: 275, turboMph: 315, handling: 0.44 },
    { id: "semi", label: "Heavy Semi Rig", shortLabel: "SEMI RIG", topMph: 235, turboMph: 280, handling: 0.28 }
  ];

  const GRID_CONFIG = {
    totalLaps: 15,
    freewayStartLap: 2,
    woodwardLanes: 3,
    freewayLanes: 5,
    carW: 54,
    carH: 78,
    truckW: 64,
    truckH: 88,
    semiBlockadeW: 78,
    semiBlockadeH: 132,
    outriderW: 44,
    outriderH: 72,
    empVanW: 62,
    empVanH: 94,
    heliW: 86,
    heliH: 86,
    cycleSize: 82,
    orbSpawnMs: 1450,
    hazardSpawnMs: 1550,
    heliSpawnMs: 9500,
    streetKillsForBoss: 7,
    semiUnlockScore: 2500
  };

  const ORB_SPECS = {
    yellow: { pts: 100, ore: 3, charge: 12, fill: "#fde047", stroke: "#fef08a", label: "Yellow Marrow Orb" },
    lightBlue: { pts: 200, ore: 8, charge: 22, fill: "#38bdf8", stroke: "#bae6fd", label: "Light-Blue Orb" },
    gold: { pts: 450, ore: 20, charge: 35, fill: "#f59e0b", stroke: "#fde68a", label: "Gold Marrow Orb" },
    larimarViolet: { pts: 600, ore: 25, charge: 45, fill: "#c084fc", stroke: "#e9d5ff", label: "Larimar-Violet Orb" }
  };

  const COLOR_TIERS = [
    { name: "Tier 1 • Grid Cyan", glow: "#38bdf8", mult: 1.0 },
    { name: "Tier 2 • Marrow Emerald", glow: "#34d399", mult: 1.15 },
    { name: "Tier 3 • Solar Gold", glow: "#fbbf24", mult: 1.3 },
    { name: "Tier 4 • Sovereign Violet", glow: "#c084fc", mult: 1.5 }
  ];

  const gridState = {
    active: false,
    lap: 1,
    miles: 0,
    lastMileTickAt: 0,
    freewayForced: false,
    preferredRig: "car", // "car" | "cycle" | "semi"
    unlockedSemi: false,
    colorTierIdx: 0,
    currentLane: 1,
    smoothCarX: null,
    roadScrollPx: 0,
    curvePhase: 0,
    speedMph: 145,
    gasHeld: false,
    brakeHeld: false,
    turboUntil: 0,
    domeUntil: 0,
    kineticCharge: 35,
    streetKills: 0,
    bossActive: false,
    boss: null,
    lastRadioAt: 0,
    lastRescueAt: 0,
    rescueBeam: null,
    lastSteerAt: 0,
    lastFireAt: 0,
    lastOrbSpawnAt: 0,
    lastHazardSpawnAt: 0,
    lastHeliSpawnAt: 0,
    orbs: [],
    cars: [],
    trucks: [],
    syndicateUnits: [], // 18-wheeler blockades, outrider cycles, EMP vans
    helicopters: [],
    empZones: [],
    projectiles: [],
    enemyShots: [],
    sparks: [],
    popups: [],
    sprites: {},
    overlayCanvas: null,
    rafId: null,
    lastTickTs: 0
  };

  // Web Audio Detroit V8 / Helix Engine Roar & Effects
  const engineAudio = {
    ctx: null,
    osc: null,
    subOsc: null,
    gain: null,
    started: false,
    unlock() {
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          this.ctx = new AC();
        }
        if (this.ctx.state === "suspended") this.ctx.resume();
        if (!this.started && this.ctx) {
          this.osc = this.ctx.createOscillator();
          this.subOsc = this.ctx.createOscillator();
          this.gain = this.ctx.createGain();
          this.osc.type = "sawtooth";
          this.subOsc.type = "triangle";
          this.osc.frequency.value = 54;
          this.subOsc.frequency.value = 27;
          this.gain.gain.value = 0.0001;
          this.osc.connect(this.gain);
          this.subOsc.connect(this.gain);
          this.gain.connect(this.ctx.destination);
          this.osc.start();
          this.subOsc.start();
          this.started = true;
        }
      } catch (_) {}
    },
    updateRpm(mph, isTurbo, isBraking, active) {
      if (!this.started || !this.ctx || !this.gain) return;
      const now = this.ctx.currentTime;
      if (!active || mph < 5) {
        this.gain.gain.setTargetAtTime(0.0001, now, 0.08);
        return;
      }
      const ratio = Math.max(0, Math.min(1.2, mph / 300));
      const baseFreq = 44 + ratio * 92 + (isTurbo ? 26 : 0) - (isBraking ? 14 : 0);
      const targetVol = isTurbo ? 0.048 : (isBraking ? 0.018 : 0.028);
      this.osc.frequency.setTargetAtTime(baseFreq, now, 0.06);
      this.subOsc.frequency.setTargetAtTime(baseFreq * 0.5, now, 0.06);
      this.gain.gain.setTargetAtTime(targetVol, now, 0.07);
    },
    playShot(isTurbo) {
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = "square";
        o.frequency.setValueAtTime(isTurbo ? 780 : 620, now);
        o.frequency.exponentialRampToValueAtTime(190, now + 0.11);
        g.gain.setValueAtTime(0.04, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        o.connect(g);
        g.connect(this.ctx.destination);
        o.start(now);
        o.stop(now + 0.13);
      } catch (_) {}
    },
    playBoom() {
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(125, now);
        o.frequency.exponentialRampToValueAtTime(32, now + 0.28);
        g.gain.setValueAtTime(0.09, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        o.connect(g);
        g.connect(this.ctx.destination);
        o.start(now);
        o.stop(now + 0.31);
      } catch (_) {}
    }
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
    img.onload = function () {
      img._rflReady = true;
    };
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
    // Player rides (exact filenames from Rhodesfamilylegacy repo)
    loadSprite("helixCar", "marcus-prime-313-helix.png", "1796960817572.png");
    loadSprite("helixSuv", "1796960817572.png", "marcus-prime-313-helix.png");
    loadSprite("cycleHelix", "marcus-prime-313-cycle-helix.png");
    loadSprite("zokitoStar", "zokito-star-interceptor-helix.png");

    // Existing Ouroboros Syndicate vehicles
    loadSprite("carFront", "ouroboros-car-front.png");
    loadSprite("carRear", "ouroboros-car-rear.png");
    loadSprite("truckFront", "ouroboros-truck-front.png");
    loadSprite("truckRear", "ouroboros-truck-rear.png");
    loadSprite("ironclad", "ironclad.png");

    // Newly uploaded Ouroboros Syndicate sprite sheets
    loadSprite("syndicateHeliSheet", "1797267075040.png");
    loadSprite("syndicateFleetSheet", "1797267094155.png");
  }

  function isReady(spr) {
    return Boolean(spr && spr.complete && spr.naturalWidth > 0 && !spr._rflFailed);
  }

  function drawVehicleSprite(ctx, spr, dx, dy, dw, dh) {
    if (!ctx || !isReady(spr)) return false;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(spr, dx, dy, dw, dh);
    ctx.restore();
    return true;
  }

  // Draws a specific cell from the 3x2 helicopter sheet (1797267075040.png)
  function drawHeliCell(ctx, col, row, cx, cy, dw, dh) {
    const spr = gridState.sprites.syndicateHeliSheet;
    if (!isReady(spr)) return false;
    const cw = spr.naturalWidth / 3;
    const ch = spr.naturalHeight / 2;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(spr, col * cw, row * ch, cw, ch, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
    ctx.restore();
    return true;
  }

  // Draws a vehicle from the 2-col x 3-row Syndicate fleet sheet (1797267094155.png)
  // Row 0: 18-Wheeler Blockade Semi | Row 1: Outrider Cycle | Row 2: EMP Van
  // Sheet orientation is horizontal (left/right), so rotate +/-90deg to match vertical roadway
  function drawFleetCellVertical(ctx, col, row, cx, cy, dw, dh, oncoming) {
    const spr = gridState.sprites.syndicateFleetSheet;
    if (!isReady(spr)) return false;
    const cw = spr.naturalWidth / 2;
    const ch = spr.naturalHeight / 3;
    ctx.save();
    ctx.translate(cx, cy);
    // Col 0 faces left in sheet -> rotate -90deg to face down (oncoming); +90deg to face up
    ctx.rotate(oncoming ? -Math.PI * 0.5 : Math.PI * 0.5);
    ctx.imageSmoothingEnabled = true;
    // Swap dw/dh inside rotated frame so vehicle length runs vertically along the road
    ctx.drawImage(spr, col * cw, row * ch, cw, ch, -dh * 0.5, -dw * 0.5, dh, dw);
    ctx.restore();
    return true;
  }

  function isBrawlerScreen() {
    if (document.getElementById("runnerCanvas") || document.getElementById("subCanvas") || document.getElementById("spaceCanvas")) {
      const brawlerCanvas = document.getElementById("brawlerCanvas");
      if (brawlerCanvas && brawlerCanvas.offsetParent !== null) return true;
      return false;
    }
    const txt = (document.body && document.body.innerText ? document.body.innerText : "").toLowerCase();
    return (
      txt.indexOf("unified combat portal") !== -1 ||
      txt.indexOf("side brawler") !== -1 ||
      txt.indexOf("hero vs. villain") !== -1 ||
      txt.indexOf("juracán vortex") !== -1 ||
      txt.indexOf("juracan vortex") !== -1
    );
  }

  function isDetroitContextActive() {
    if (isBrawlerScreen()) return false;

    const globePortal = document.getElementById("portal-globe3d");
    if (globePortal && !globePortal.classList.contains("hidden")) return false;

    if (typeof window.game === "object" && window.game && window.game.portal && window.game.portal !== "RUNNER" && window.game.portal !== "DETROIT") {
      return false;
    }

    const runnerPortal = document.getElementById("portal-runner");
    const runnerCanvas = document.getElementById("runnerCanvas");
    if (runnerPortal && !runnerPortal.classList.contains("hidden")) {
      return Boolean(runnerCanvas && runnerCanvas.offsetParent !== null);
    }

    if (window.RFLCampaigns && window.RFLCampaigns.state && window.RFLCampaigns.state.activeSector === "detroit") {
      return Boolean(runnerCanvas && runnerCanvas.offsetParent !== null);
    }

    return Boolean(runnerCanvas && runnerCanvas.offsetParent !== null);
  }

  function isRunBreached() {
    const txt = (document.body && document.body.innerText ? document.body.innerText : "").toUpperCase();
    return txt.indexOf("INTERCEPTOR DESTROYED") !== -1 || txt.indexOf("RESTART PURSUIT") !== -1;
  }

  function findPrimaryCanvas() {
    const runnerCanvas = document.getElementById("runnerCanvas");
    if (runnerCanvas && runnerCanvas.offsetParent !== null && runnerCanvas.width >= 180 && runnerCanvas.height >= 120) {
      return runnerCanvas;
    }

    const candidates = Array.from(document.querySelectorAll("canvas")).filter(function (c) {
      return (
        c.width >= 180 &&
        c.height >= 120 &&
        c.id !== "skyCanvas" &&
        c.id !== "globeCanvas" &&
        c.id !== "rfl-detroit-313-overlay" &&
        c.id !== "rfl-tweaks-fx-overlay" &&
        c.offsetParent !== null
      );
    });
    if (candidates.length === 0) return null;

    candidates.sort(function (a, b) {
      const aScore = (a.id === "runnerCanvas" ? 100 : 0) + (a.width * a.height) * 0.001;
      const bScore = (b.id === "runnerCanvas" ? 100 : 0) + (b.width * b.height) * 0.001;
      return bScore - aScore;
    });
    return candidates[0];
  }

  // Expand the Detroit '313 arena taller (matching Wakan/Fleet feel) without overlapping bottom buttons
  function expandDetroitArena(primaryCanvas) {
    if (!primaryCanvas) return;
    const targetH = Math.max(380, Math.min(540, Math.round(window.innerHeight * 0.56)));
    if (primaryCanvas.height < targetH - 12) {
      primaryCanvas.height = targetH;
      primaryCanvas.style.height = targetH + "px";
      if (primaryCanvas.parentElement) {
        primaryCanvas.parentElement.style.minHeight = targetH + "px";
      }
    }
  }

  function ensureOverlayCanvas(primaryCanvas) {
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
      "position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:26;";
    if (ov.width !== primaryCanvas.width) ov.width = primaryCanvas.width;
    if (ov.height !== primaryCanvas.height) ov.height = primaryCanvas.height;
    gridState.overlayCanvas = ov;
    return ov;
  }

  // Prevent base runnerCanvas from drawing duplicate player vehicles or boxes underneath our overlay
  function guardRunnerCanvasAgainstDoubleSprites(primaryCanvas) {
    if (!primaryCanvas || primaryCanvas._rflDoubleGuarded) return;
    const ctx = primaryCanvas.getContext("2d");
    if (!ctx) return;

    const origStrokeRect = ctx.strokeRect.bind(ctx);
    ctx.strokeRect = function (x, y, w, h) {
      if (isDetroitContextActive() && Math.abs(w) >= 24 && Math.abs(w) <= 130 && Math.abs(h) >= 28 && Math.abs(h) <= 140) {
        return;
      }
      return origStrokeRect(x, y, w, h);
    };

    const origDrawImage = ctx.drawImage.bind(ctx);
    ctx.drawImage = function (img) {
      if (isDetroitContextActive() && img && img.src) {
        const s = String(img.src).toLowerCase();
        if (
          s.indexOf("1796960817572") !== -1 ||
          s.indexOf("marcus-prime-313") !== -1 ||
          s.indexOf("ouroboros-") !== -1
        ) {
          return;
        }
      }
      return origDrawImage.apply(ctx, arguments);
    };

    primaryCanvas._rflDoubleGuarded = true;
  }

  function isFreewayActive() {
    return gridState.freewayForced || gridState.lap >= GRID_CONFIG.freewayStartLap;
  }

  function getLaneCount() {
    return isFreewayActive() ? GRID_CONFIG.freewayLanes : GRID_CONFIG.woodwardLanes;
  }

  // S-curve road centerline offset at vertical position y
  function getRoadCurveOffset(y, h) {
    const normY = Math.max(0, Math.min(1, y / Math.max(1, h)));
    const amp = isFreewayActive() ? 24 : 30;
    return Math.sin(gridState.curvePhase - normY * 3.1) * amp;
  }

  function getLaneX(canvas, laneIdx, atY) {
    const w = (canvas && canvas.width) || 360;
    const h = (canvas && canvas.height) || 440;
    const count = getLaneCount();
    const freeway = isFreewayActive();
    const margin = Math.max(freeway ? 34 : 46, Math.floor(w * (freeway ? 0.12 : 0.17)));
    const usableW = Math.max(150, w - margin * 2);
    const clamped = Math.max(0, Math.min(count - 1, laneIdx));
    const baseLaneX = margin + (usableW / Math.max(1, count - 1)) * clamped;
    const curveShift = getRoadCurveOffset(typeof atY === "number" ? atY : h * 0.78, h);
    return Math.max(28, Math.min(w - 28, baseLaneX + curveShift));
  }

  function syncPlayerCoordinates(x, lane) {
    const targets = [window.gameState, window.state, window.nexusState, window.RFLState];
    for (let i = 0; i < targets.length; i++) {
      const obj = targets[i];
      if (!obj || typeof obj !== "object") continue;
      if (typeof obj.playerX === "number") obj.playerX = x;
      if (typeof obj.carX === "number") obj.carX = x;
      if (typeof obj.lane === "number") obj.lane = lane;
      if (obj.player && typeof obj.player.x === "number") obj.player.x = x;
      if (obj.car && typeof obj.car.x === "number") obj.car.x = x;
    }
    if (window.RFLCampaigns && window.RFLCampaigns.state) {
      window.RFLCampaigns.state.currentCarX = x;
    }
  }

  function steerLane(delta) {
    engineAudio.unlock();
    const now = Date.now();
    if (now - gridState.lastSteerAt < 95) return;
    gridState.lastSteerAt = now;

    const maxLane = getLaneCount() - 1;
    gridState.currentLane = Math.max(0, Math.min(maxLane, gridState.currentLane + delta));
    const c = findPrimaryCanvas();
    const py = ((c && c.height) || 440) * 0.78;
    const goalX = getLaneX(c, gridState.currentLane, py);
    if (gridState.smoothCarX === null) gridState.smoothCarX = goalX;
    syncPlayerCoordinates(goalX, gridState.currentLane);
  }

  function triggerTurboSurge(durationMs) {
    engineAudio.unlock();
    const now = Date.now();
    gridState.turboUntil = Math.max(gridState.turboUntil, now + (durationMs || 3200));
    const rigSpec = RIG_OPTIONS.find(function (r) { return r.id === gridState.preferredRig; }) || RIG_OPTIONS[0];
    gridState.speedMph = Math.max(gridState.speedMph, rigSpec.turboMph);
    const c = findPrimaryCanvas();
    const px = gridState.smoothCarX !== null ? gridState.smoothCarX : ((c && c.width) || 360) * 0.5;
    const py = ((c && c.height) || 440) * 0.78;
    addSparks(px - 14, py + 34, "#38bdf8", 12);
    addSparks(px + 14, py + 34, "#fde047", 12);
    addPopup(px, py - 34, "🔥 300 MPH TURBO OVERDRIVE!", "#fde047");
  }

  function addSparks(x, y, color, count) {
    for (let i = 0; i < (count || 8); i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 4.5;
      gridState.sparks.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1,
        color: color || "#fde047"
      });
    }
  }

  function addPopup(x, y, text, color) {
    gridState.popups.push({
      x: x,
      y: y,
      vy: -1.15,
      text: text,
      color: color || "#fde047",
      alpha: 1
    });
  }

  function getWalletPoints() {
    try {
      const raw = localStorage.getItem("rhodes_legacy_wallet");
      if (raw) {
        const w = JSON.parse(raw);
        return Number(w.hubPoints || w.legacyScore || 0);
      }
    } catch (_) {}
    return 0;
  }

  function canUseSemi() {
    return gridState.unlockedSemi || getWalletPoints() >= GRID_CONFIG.semiUnlockScore;
  }

  function setStartingRig(rigId, announce) {
    const valid = rigId === "cycle" || rigId === "semi" || rigId === "car" ? rigId : "car";
    if (valid === "semi" && !canUseSemi()) {
      addPopup(180, 140, "SEMI LOCKED (2,500 PTS)", "#f87171");
      return false;
    }
    gridState.preferredRig = valid;
    syncControlDeckUI();

    const c = findPrimaryCanvas();
    const px = gridState.smoothCarX !== null ? gridState.smoothCarX : ((c && c.width) || 360) * 0.5;
    const py = ((c && c.height) || 440) * 0.78;
    const opt = RIG_OPTIONS.find(function (r) { return r.id === valid; }) || RIG_OPTIONS[0];
    addPopup(px, py - 30, "RIDE: " + opt.label.toUpperCase(), "#38bdf8");
    if (announce) {
      announceRadio("Marcus Prime (313): 'Locked into the " + opt.label + "—Detroit power ready!'", true);
    }
    return true;
  }

  function syncControlDeckUI() {
    const bar = document.getElementById("rfl-313-rig-picker");
    if (!bar) return;
    const semiReady = canUseSemi();
    const btns = bar.querySelectorAll("button[data-rig]");
    btns.forEach(function (btn) {
      const rig = btn.getAttribute("data-rig");
      const active = gridState.preferredRig === rig;
      const locked = rig === "semi" && !semiReady;
      btn.disabled = locked;
      btn.style.opacity = locked ? "0.45" : "1";
      btn.style.background = active ? "rgba(56, 189, 248, 0.28)" : "rgba(15, 23, 42, 0.88)";
      btn.style.borderColor = active ? "#38bdf8" : "rgba(148, 163, 184, 0.35)";
      btn.style.color = active ? "#e0f2fe" : "#cbd5e1";
      if (rig === "semi") btn.textContent = locked ? "SEMI (2500)" : "SEMI RIG";
    });
  }

  // Compact Start-Vehicle + Gas / Brake / 300 MPH Pedals Bar
  function ensureControlDeckUI(primaryCanvas) {
    if (!primaryCanvas || !primaryCanvas.parentElement) return;
    const parent = primaryCanvas.parentElement;
    let bar = document.getElementById("rfl-313-rig-picker");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "rfl-313-rig-picker";
      bar.style.cssText =
        "display:flex;flex-direction:column;gap:6px;padding:7px 8px;margin-top:6px;border-radius:10px;background:rgba(9,13,22,0.92);border:1px solid rgba(56,189,248,0.32);font-family:system-ui,sans-serif;";

      const topRow = document.createElement("div");
      topRow.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap;";

      const title = document.createElement("span");
      title.textContent = "RIDE:";
      title.style.cssText = "font-size:10px;font-weight:900;letter-spacing:0.05em;color:#94a3b8;";
      topRow.appendChild(title);

      const rigGroup = document.createElement("div");
      rigGroup.style.cssText = "display:flex;align-items:center;gap:5px;";
      RIG_OPTIONS.forEach(function (opt) {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("data-rig", opt.id);
        b.textContent = opt.shortLabel;
        b.style.cssText =
          "padding:4px 8px;border-radius:6px;border:1px solid rgba(148,163,184,0.35);font-size:10px;font-weight:800;cursor:pointer;";
        b.addEventListener("click", function (ev) {
          ev.stopPropagation();
          engineAudio.unlock();
          setStartingRig(opt.id, true);
        });
        rigGroup.appendChild(b);
      });
      topRow.appendChild(rigGroup);
      bar.appendChild(topRow);

      // Gas, Brake & 300 MPH Turbo Pedal Row
      const pedalRow = document.createElement("div");
      pedalRow.style.cssText = "display:grid;grid-template-columns:1fr 1fr 1.25fr;gap:6px;";

      const brakeBtn = document.createElement("button");
      brakeBtn.type = "button";
      brakeBtn.textContent = "🛑 BRAKE";
      brakeBtn.style.cssText =
        "padding:7px 6px;border-radius:7px;border:1px solid #fb7185;background:rgba(159,18,57,0.85);color:#fff;font-size:10.5px;font-weight:900;cursor:pointer;";
      const brakeOn = function (e) { e.preventDefault(); engineAudio.unlock(); gridState.brakeHeld = true; gridState.gasHeld = false; };
      const brakeOff = function () { gridState.brakeHeld = false; };
      brakeBtn.addEventListener("pointerdown", brakeOn);
      brakeBtn.addEventListener("pointerup", brakeOff);
      brakeBtn.addEventListener("pointerleave", brakeOff);
      brakeBtn.addEventListener("pointercancel", brakeOff);

      const gasBtn = document.createElement("button");
      gasBtn.type = "button";
      gasBtn.textContent = "⚡ GAS";
      gasBtn.style.cssText =
        "padding:7px 6px;border-radius:7px;border:1px solid #34d399;background:rgba(6,95,70,0.9);color:#ecfdf5;font-size:10.5px;font-weight:900;cursor:pointer;";
      const gasOn = function (e) { e.preventDefault(); engineAudio.unlock(); gridState.gasHeld = true; gridState.brakeHeld = false; };
      const gasOff = function () { gridState.gasHeld = false; };
      gasBtn.addEventListener("pointerdown", gasOn);
      gasBtn.addEventListener("pointerup", gasOff);
      gasBtn.addEventListener("pointerleave", gasOff);
      gasBtn.addEventListener("pointercancel", gasOff);

      const turboBtn = document.createElement("button");
      turboBtn.type = "button";
      turboBtn.textContent = "🔥 300 MPH TURBO";
      turboBtn.style.cssText =
        "padding:7px 6px;border-radius:7px;border:1px solid #fde047;background:linear-gradient(135deg,#d97706,#eab308);color:#090d16;font-size:10.5px;font-weight:900;cursor:pointer;";
      turboBtn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        triggerTurboSurge(3400);
      });

      pedalRow.appendChild(brakeBtn);
      pedalRow.appendChild(gasBtn);
      pedalRow.appendChild(turboBtn);
      bar.appendChild(pedalRow);
    }

    if (bar.parentElement !== parent) {
      parent.appendChild(bar);
    }
    bar.style.display = isDetroitContextActive() ? "flex" : "none";
    syncControlDeckUI();
  }

  function awardRewards(pts, ore) {
    const mult = (COLOR_TIERS[gridState.colorTierIdx] || COLOR_TIERS[0]).mult;
    const p = Math.round(Number(pts || 0) * mult);
    const o = Number(ore || 0);
    try {
      if (window.RFLBridge && typeof window.RFLBridge.syncWallet === "function") {
        window.RFLBridge.syncWallet(p, o, p);
      } else if (typeof window.addLegacyPoints === "function") {
        window.addLegacyPoints(p);
      }
    } catch (_) {}

    const totalPts = getWalletPoints() + p;
    gridState.colorTierIdx = Math.min(COLOR_TIERS.length - 1, Math.floor(totalPts / 1500));
    if (!gridState.unlockedSemi && totalPts >= GRID_CONFIG.semiUnlockScore) {
      gridState.unlockedSemi = true;
      syncControlDeckUI();
      announceRadio("Wakan (Trench): 'Yo cousin, your marrow points unlocked the Heavy Semi Rig on '313!'");
    }
  }

  function announceRadio(msg, force) {
    if (!msg) return;
    const now = Date.now();
    if (!force && now - gridState.lastRadioAt < 5500) return;
    gridState.lastRadioAt = now;
    try {
      const nodes = document.querySelectorAll("div, p, span");
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        if (
          el.children.length === 0 &&
          el.textContent &&
          (el.textContent.indexOf("WALKIE-TALKIE") !== -1 ||
            el.textContent.indexOf("SOS Relay & Intercom") !== -1 ||
            el.textContent.indexOf("Marcus Prime (313):") !== -1 ||
            el.textContent.indexOf("Wakan (Trench):") !== -1)
        ) {
          el.textContent = msg;
          break;
        }
      }
    } catch (_) {}
  }

  function triggerCousinCheckIn(now) {
    const ts = now || Date.now();
    if (ts - gridState.lastRadioAt < 12000) return;
    const wakanLines = [
      "Wakan (Trench): 'Watch the sky on '313, cousin—Ouroboros gunships and 18-wheelers rolling in!'",
      "Wakan (Trench): 'How you holding up through those S-curves on Woodward, Marcus?'",
      "Wakan (Trench): 'Keep that Detroit engine roaring, cousin—Syndicate blockade ahead!'"
    ];
    const marcusLines = [
      "Marcus Prime (313): 'I got it locked down, Wakan! Pushing 300 on the grid!'",
      "Marcus Prime (313): 'Handling the curves clean, cousin—keep holding your trench!'",
      "Marcus Prime (313): 'They can't box me in—Kinetic Dome is hot!'"
    ];
    const pick = Math.floor(Math.random() * wakanLines.length);
    announceRadio(wakanLines[pick], true);
    setTimeout(function () {
      announceRadio(marcusLines[pick], true);
    }, 2400);
  }

  function cycleRig() {
    const order = ["car", "cycle"];
    if (canUseSemi()) {
      gridState.unlockedSemi = true;
      order.push("semi");
    }
    const idx = order.indexOf(gridState.preferredRig);
    setStartingRig(order[(idx + 1) % order.length], false);
  }

  function triggerZokitoTractorRescue() {
    engineAudio.unlock();
    const now = Date.now();
    if (now - gridState.lastRescueAt < 9000) return;
    gridState.lastRescueAt = now;

    const c = findPrimaryCanvas();
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 440;
    const py = h * 0.78;
    const oldX = gridState.smoothCarX !== null ? gridState.smoothCarX : w * 0.5;
    const maxLane = getLaneCount() - 1;
    const safeLane = gridState.currentLane < maxLane ? gridState.currentLane + 1 : Math.max(0, gridState.currentLane - 1);
    const safeX = getLaneX(c, safeLane, py);

    gridState.currentLane = safeLane;
    gridState.smoothCarX = safeX;
    syncPlayerCoordinates(safeX, safeLane);
    activateKineticDome(4500);

    gridState.rescueBeam = {
      fromX: Math.min(w - 30, safeX + 54),
      fromY: py - 74,
      toX: safeX,
      toY: py,
      blastX: oldX,
      blastY: py - 20,
      life: 1.0
    };

    engineAudio.playBoom();
    addSparks(oldX, py - 20, "#38bdf8", 20);
    addSparks(oldX, py - 20, "#fde047", 16);
    addPopup(oldX, py - 34, "ZOKITO TRACTOR RESCUE & BLAST!", "#38bdf8");
    announceRadio("Wakan (Trench): 'Zokito pulled you clear—let that decoy rig blow!'", true);

    for (let d = gridState.cars.length - 1; d >= 0; d--) {
      if (Math.hypot(gridState.cars[d].x - oldX, gridState.cars[d].y - py) < 135) {
        addSparks(gridState.cars[d].x, gridState.cars[d].y, "#fde047", 10);
        gridState.cars.splice(d, 1);
        gridState.streetKills += 1;
        awardRewards(140, 6);
      }
    }
    for (let u = gridState.syndicateUnits.length - 1; u >= 0; u--) {
      if (Math.hypot(gridState.syndicateUnits[u].x - oldX, gridState.syndicateUnits[u].y - py) < 145) {
        addSparks(gridState.syndicateUnits[u].x, gridState.syndicateUnits[u].y, "#fb923c", 14);
        gridState.syndicateUnits.splice(u, 1);
        gridState.streetKills += 1;
        awardRewards(220, 10);
      }
    }
  }

  function activateKineticDome(durationMs) {
    const now = Date.now();
    gridState.domeUntil = Math.max(gridState.domeUntil, now + (durationMs || 5200));
    if (window.RFLBridge && typeof window.RFLBridge.triggerShield === "function") {
      window.RFLBridge.triggerShield(durationMs || 5200);
    }
    const c = findPrimaryCanvas();
    const px = gridState.smoothCarX !== null ? gridState.smoothCarX : ((c && c.width) || 360) * 0.5;
    const py = ((c && c.height) || 440) * 0.78;
    addSparks(px, py, "#38bdf8", 12);
    addPopup(px, py - 28, "🛡 KINETIC DOME ACTIVE", "#7dd3fc");
  }

  function fireVolley(now) {
    engineAudio.unlock();
    const ts = now || Date.now();
    if (ts - gridState.lastFireAt < 175) return;
    gridState.lastFireAt = ts;

    const c = findPrimaryCanvas();
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 440;
    const ox = gridState.smoothCarX !== null ? gridState.smoothCarX : w * 0.5;
    const oy = h * 0.78;
    const isTurbo = ts < gridState.turboUntil;

    engineAudio.playShot(isTurbo);
    gridState.projectiles.push({
      x: ox,
      y: oy - 30,
      vx: 0,
      vy: -9.2,
      dmg: gridState.preferredRig === "semi" ? 2 : 1,
      color: isTurbo ? "#38bdf8" : "#fde047"
    });
  }

  function collectOrb(orbKey) {
    const spec = ORB_SPECS[orbKey] || ORB_SPECS.yellow;
    gridState.kineticCharge = Math.min(100, gridState.kineticCharge + spec.charge);
    if (orbKey === "gold") {
      triggerTurboSurge(2600);
    }
    if (orbKey === "larimarViolet") {
      activateKineticDome(5000);
    }
    awardRewards(spec.pts, spec.ore);
  }

  function spawnSyndicateHeavyUnit(canvas, h) {
    const count = getLaneCount();
    const laneIdx = Math.floor(Math.random() * count);
    const roll = Math.random();
    if (roll < 0.38) {
      // 18-Wheeler Blockade Semi (Row 0 of 1797267094155.png)
      gridState.syndicateUnits.push({
        kind: "semi_blockade",
        sheetRow: 0,
        sheetCol: Math.random() < 0.5 ? 0 : 1,
        laneIdx: laneIdx,
        x: getLaneX(canvas, laneIdx, 28),
        y: -45,
        vy: 1.55,
        hp: 4,
        w: GRID_CONFIG.semiBlockadeW,
        h: GRID_CONFIG.semiBlockadeH,
        pts: 320,
        ore: 16
      });
    } else if (roll < 0.72) {
      // Outrider Intercept Motorcycle (Row 1 of 1797267094155.png)
      gridState.syndicateUnits.push({
        kind: "outrider_cycle",
        sheetRow: 1,
        sheetCol: Math.random() < 0.5 ? 0 : 1,
        laneIdx: laneIdx,
        x: getLaneX(canvas, laneIdx, 24),
        y: -25,
        vy: 3.1,
        hp: 1,
        w: GRID_CONFIG.outriderW,
        h: GRID_CONFIG.outriderH,
        pts: 150,
        ore: 7
      });
    } else {
      // EMP Roadblock Van (Row 2 of 1797267094155.png)
      gridState.syndicateUnits.push({
        kind: "emp_van",
        sheetRow: 2,
        sheetCol: Math.random() < 0.5 ? 0 : 1,
        laneIdx: laneIdx,
        x: getLaneX(canvas, laneIdx, 26),
        y: -32,
        vy: 2.0,
        hp: 3,
        dropCd: 1.4,
        w: GRID_CONFIG.empVanW,
        h: GRID_CONFIG.empVanH,
        pts: 240,
        ore: 12
      });
    }
  }

  function spawnAttackHelicopter(canvas, w) {
    const laneIdx = Math.floor(Math.random() * getLaneCount());
    gridState.helicopters.push({
      col: Math.floor(Math.random() * 3),
      row: Math.random() < 0.5 ? 0 : 1,
      x: getLaneX(canvas, laneIdx, 78),
      y: -40,
      targetY: 78 + Math.random() * 44,
      swayPhase: Math.random() * Math.PI * 2,
      hp: 5,
      fireCd: 1.8,
      life: 14.0
    });
    announceRadio("Wakan (Trench): 'Ouroboros tactical gunship hovering ahead—watch its laser sight!'");
  }

  function updateGridEntities(primaryCanvas, w, h, now) {
    const freeway = isFreewayActive();
    const isTurbo = now < gridState.turboUntil;
    const campaignsActive = Boolean(window.RFLCampaigns && window.RFLCampaigns.state && window.RFLCampaigns.state.enabled);

    if (!gridState.lastMileTickAt) gridState.lastMileTickAt = now;
    const dtSec = Math.min(0.1, Math.max(0.008, (now - gridState.lastMileTickAt) / 1000));
    gridState.lastMileTickAt = now;

    // Speed & Throttle Physics (Gas / Brake / 300 MPH Turbo)
    const rigSpec = RIG_OPTIONS.find(function (r) { return r.id === gridState.preferredRig; }) || RIG_OPTIONS[0];
    const cruiseMph = freeway ? 185 : 145;
    let targetMph = cruiseMph;
    if (isTurbo) targetMph = rigSpec.turboMph;
    else if (gridState.gasHeld) targetMph = rigSpec.topMph;
    else if (gridState.brakeHeld) targetMph = 35;

    const accelRate = gridState.brakeHeld ? 240 : (isTurbo ? 280 : 145);
    if (gridState.speedMph < targetMph) {
      gridState.speedMph = Math.min(targetMph, gridState.speedMph + accelRate * dtSec);
    } else {
      gridState.speedMph = Math.max(targetMph, gridState.speedMph - accelRate * dtSec);
    }

    const speedRatio = Math.max(0.15, gridState.speedMph / 150);
    engineAudio.updateRpm(gridState.speedMph, isTurbo, gridState.brakeHeld, true);

    gridState.miles += dtSec * (gridState.speedMph / 60);
    gridState.roadScrollPx = (gridState.roadScrollPx + 6.5 * speedRatio) % 256;
    gridState.curvePhase += dtSec * 0.85 * speedRatio;

    triggerCousinCheckIn(now);

    if (gridState.rescueBeam) {
      gridState.rescueBeam.life -= dtSec * 1.4;
      if (gridState.rescueBeam.life <= 0) gridState.rescueBeam = null;
    }

    // Spawn Marrow Orbs aligned to curved lanes
    if (now - gridState.lastOrbSpawnAt > GRID_CONFIG.orbSpawnMs && gridState.orbs.length < 4) {
      gridState.lastOrbSpawnAt = now;
      const keys = Object.keys(ORB_SPECS);
      const picked = keys[Math.floor(Math.random() * keys.length)];
      const laneIdx = Math.floor(Math.random() * getLaneCount());
      gridState.orbs.push({
        key: picked,
        laneIdx: laneIdx,
        x: getLaneX(primaryCanvas, laneIdx, 18),
        y: 18,
        vy: 3.6 * speedRatio,
        r: 8
      });
    }

    // Spawn Ironclad Tank Boss after clearing street kills
    if (!gridState.bossActive && gridState.streetKills >= GRID_CONFIG.streetKillsForBoss) {
      gridState.bossActive = true;
      gridState.boss = {
        x: w * 0.5,
        y: 68,
        hp: 14,
        maxHp: 14,
        fireCd: 1.6,
        phase: 0
      };
      announceRadio("Wakan (Trench): 'Ironclad Syndicate Siege Tank blocking the grid—hit it hard!'", true);
    }

    // Spawn regular cars, jeeps, 18-wheeler blockades, outriders & EMP vans
    const totalTraffic = gridState.cars.length + gridState.trucks.length + gridState.syndicateUnits.length;
    const spawnInterval = Math.max(700, GRID_CONFIG.hazardSpawnMs / Math.max(0.7, speedRatio * 0.85));
    if (now - gridState.lastHazardSpawnAt > spawnInterval && totalTraffic < (freeway ? 6 : 5)) {
      gridState.lastHazardSpawnAt = now;
      const laneIdx = Math.floor(Math.random() * getLaneCount());
      const roll = Math.random();
      if (roll < 0.45) {
        spawnSyndicateHeavyUnit(primaryCanvas, h);
      } else if (roll < 0.72) {
        gridState.trucks.push({
          laneIdx: laneIdx,
          x: getLaneX(primaryCanvas, laneIdx, 22),
          y: -24,
          vy: 2.15 * speedRatio,
          facing: "front",
          hp: 2
        });
      } else {
        gridState.cars.push({
          laneIdx: laneIdx,
          x: getLaneX(primaryCanvas, laneIdx, 22),
          y: -24,
          vy: 2.65 * speedRatio,
          facing: "front"
        });
      }
    }

    // Spawn Ouroboros Tactical Attack Helicopters
    if (now - gridState.lastHeliSpawnAt > GRID_CONFIG.heliSpawnMs && gridState.helicopters.length < 1 && !gridState.bossActive) {
      gridState.lastHeliSpawnAt = now;
      spawnAttackHelicopter(primaryCanvas, w);
    }

    const px = gridState.smoothCarX !== null ? gridState.smoothCarX : w * 0.5;
    const py = h * 0.78;

    for (let i = gridState.orbs.length - 1; i >= 0; i--) {
      const orb = gridState.orbs[i];
      orb.y += orb.vy;
      orb.x = getLaneX(primaryCanvas, orb.laneIdx, orb.y);
      if (orb.y > h + 30) {
        gridState.orbs.splice(i, 1);
        continue;
      }
      if (Math.hypot(orb.x - px, orb.y - py) <= orb.r + 28) {
        const spec = ORB_SPECS[orb.key] || ORB_SPECS.yellow;
        if (!campaignsActive) collectOrb(orb.key);
        addSparks(orb.x, orb.y, spec.fill, 8);
        addPopup(orb.x, orb.y - 14, "+" + spec.pts + " " + spec.label.toUpperCase(), spec.fill);
        gridState.orbs.splice(i, 1);
      }
    }

    for (let cIdx = gridState.cars.length - 1; cIdx >= 0; cIdx--) {
      const car = gridState.cars[cIdx];
      car.y += car.vy;
      car.x = getLaneX(primaryCanvas, car.laneIdx, car.y);
      if (Math.hypot(car.x - px, car.y - py) < 36 && (now < gridState.domeUntil || isTurbo)) {
        addSparks(car.x, car.y, "#38bdf8", 12);
        addPopup(car.x, car.y - 14, isTurbo ? "TURBO SMASH +120" : "DOME REPEL +100", "#7dd3fc");
        gridState.cars.splice(cIdx, 1);
        gridState.streetKills += 1;
        if (!campaignsActive) awardRewards(110, 5);
        continue;
      }
      if (car.y > h + 55) gridState.cars.splice(cIdx, 1);
    }

    for (let tIdx = gridState.trucks.length - 1; tIdx >= 0; tIdx--) {
      const trk = gridState.trucks[tIdx];
      trk.y += trk.vy;
      trk.x = getLaneX(primaryCanvas, trk.laneIdx, trk.y);
      if (Math.hypot(trk.x - px, trk.y - py) < 38 && now < gridState.domeUntil) {
        addSparks(trk.x, trk.y, "#38bdf8", 14);
        addPopup(trk.x, trk.y - 16, "DOME COUNTER +160", "#7dd3fc");
        gridState.trucks.splice(tIdx, 1);
        gridState.streetKills += 1;
        if (!campaignsActive) awardRewards(160, 8);
        continue;
      }
      if (trk.y > h + 65) gridState.trucks.splice(tIdx, 1);
    }

    // Syndicate 18-Wheeler Blockades, Outrider Cycles & EMP Vans
    for (let uIdx = gridState.syndicateUnits.length - 1; uIdx >= 0; uIdx--) {
      const u = gridState.syndicateUnits[uIdx];
      u.y += u.vy * speedRatio;
      u.x = getLaneX(primaryCanvas, u.laneIdx, u.y);

      if (u.kind === "emp_van") {
        u.dropCd -= dtSec;
        if (u.dropCd <= 0 && u.y > 40 && u.y < h * 0.55) {
          u.dropCd = 2.6;
          gridState.empZones.push({
            laneIdx: u.laneIdx,
            x: u.x,
            y: u.y + 34,
            vy: 1.8 * speedRatio,
            r: 22
          });
        }
      }

      const hitRadius = u.kind === "semi_blockade" ? 46 : 34;
      if (Math.hypot(u.x - px, u.y - py) < hitRadius && (now < gridState.domeUntil || gridState.preferredRig === "semi")) {
        engineAudio.playBoom();
        addSparks(u.x, u.y, "#fde047", 16);
        addPopup(u.x, u.y - 18, "BLOCKADE SHATTERED +" + u.pts, "#fde047");
        gridState.syndicateUnits.splice(uIdx, 1);
        gridState.streetKills += 1;
        if (!campaignsActive) awardRewards(u.pts, u.ore);
        continue;
      }

      if (u.y > h + 90) gridState.syndicateUnits.splice(uIdx, 1);
    }

    for (let eIdx = gridState.empZones.length - 1; eIdx >= 0; eIdx--) {
      const ez = gridState.empZones[eIdx];
      ez.y += ez.vy;
      ez.x = getLaneX(primaryCanvas, ez.laneIdx, ez.y);
      if (Math.hypot(ez.x - px, ez.y - py) < ez.r + 18) {
        if (now >= gridState.domeUntil) {
          gridState.speedMph = Math.max(45, gridState.speedMph - 75);
          addPopup(px, py - 24, "⚡ EMP SLOWDOWN!", "#c084fc");
        }
        gridState.empZones.splice(eIdx, 1);
        continue;
      }
      if (ez.y > h + 40) gridState.empZones.splice(eIdx, 1);
    }

    // Tactical Attack Helicopters
    for (let hIdx = gridState.helicopters.length - 1; hIdx >= 0; hIdx--) {
      const hl = gridState.helicopters[hIdx];
      hl.life -= dtSec;
      hl.swayPhase += dtSec * 2.1;
      hl.y += (hl.targetY - hl.y) * Math.min(1, dtSec * 3.5);
      hl.x = w * 0.5 + Math.sin(hl.swayPhase) * (w * 0.32);

      hl.fireCd -= dtSec;
      if (hl.fireCd <= 0 && hl.life > 1.5) {
        hl.fireCd = 2.1;
        const ang = Math.atan2(py - hl.y, px - hl.x);
        gridState.enemyShots.push({
          x: hl.x,
          y: hl.y + 24,
          vx: Math.cos(ang) * 4.2,
          vy: Math.sin(ang) * 4.2,
          color: "#fb7185"
        });
      }

      if (hl.life <= 0) {
        gridState.helicopters.splice(hIdx, 1);
      }
    }

    // Ironclad Boss Tank
    if (gridState.bossActive && gridState.boss) {
      const b = gridState.boss;
      b.phase += dtSec * 1.8;
      b.x = w * 0.5 + Math.sin(b.phase) * (w * 0.28);
      b.fireCd -= dtSec;
      if (b.fireCd <= 0) {
        b.fireCd = 1.75;
        const ang = Math.atan2(py - b.y, px - b.x);
        gridState.enemyShots.push({
          x: b.x,
          y: b.y + 28,
          vx: Math.cos(ang) * 4.5,
          vy: Math.sin(ang) * 4.5,
          color: "#f97316"
        });
      }
    }

    for (let sIdx = gridState.enemyShots.length - 1; sIdx >= 0; sIdx--) {
      const es = gridState.enemyShots[sIdx];
      es.x += es.vx;
      es.y += es.vy;
      if (Math.hypot(es.x - px, es.y - py) < 26) {
        if (now < gridState.domeUntil) {
          // Absorb & reflect back upward
          es.vy = -Math.abs(es.vy) * 1.4;
          es.vx = -es.vx;
          gridState.projectiles.push({ x: es.x, y: es.y - 12, vx: es.vx, vy: es.vy, dmg: 2, color: "#38bdf8" });
          addPopup(px, py - 24, "DOME ABSORB & COUNTER!", "#38bdf8");
        } else {
          addSparks(px, py, "#fb7185", 10);
        }
        gridState.enemyShots.splice(sIdx, 1);
        continue;
      }
      if (es.y > h + 30 || es.x < -30 || es.x > w + 30) {
        gridState.enemyShots.splice(sIdx, 1);
      }
    }

    // Player projectiles
    for (let pIdx = gridState.projectiles.length - 1; pIdx >= 0; pIdx--) {
      const pr = gridState.projectiles[pIdx];
      pr.x += pr.vx;
      pr.y += pr.vy;
      if (pr.y < -25 || pr.y > h + 25) {
        gridState.projectiles.splice(pIdx, 1);
        continue;
      }

      let hit = false;

      // Hit helicopters
      for (let hIdx = gridState.helicopters.length - 1; hIdx >= 0; hIdx--) {
        const hl = gridState.helicopters[hIdx];
        if (Math.hypot(hl.x - pr.x, hl.y - pr.y) < 38) {
          hl.hp -= pr.dmg || 1;
          addSparks(pr.x, pr.y, "#fbbf24", 8);
          if (hl.hp <= 0) {
            engineAudio.playBoom();
            addSparks(hl.x, hl.y, "#fde047", 20);
            addPopup(hl.x, hl.y - 16, "🚁 SYNDICATE GUNSHIP DOWN +400!", "#fde047");
            gridState.helicopters.splice(hIdx, 1);
            gridState.streetKills += 2;
            if (!campaignsActive) awardRewards(400, 18);
          }
          hit = true;
          break;
        }
      }

      // Hit Ironclad Boss
      if (!hit && gridState.bossActive && gridState.boss) {
        const b = gridState.boss;
        if (Math.hypot(b.x - pr.x, b.y - pr.y) < 46) {
          b.hp -= pr.dmg || 1;
          addSparks(pr.x, pr.y, "#fb923c", 8);
          if (b.hp <= 0) {
            engineAudio.playBoom();
            addSparks(b.x, b.y, "#fde047", 26);
            addPopup(b.x, b.y - 20, "🏆 IRONCLAD SIEGE TANK DESTROYED +650!", "#fde047");
            gridState.bossActive = false;
            gridState.boss = null;
            gridState.streetKills = 0;
            if (!campaignsActive) awardRewards(650, 30);
          }
          hit = true;
        }
      }

      // Hit Syndicate Heavy Units
      if (!hit) {
        for (let uIdx = gridState.syndicateUnits.length - 1; uIdx >= 0; uIdx--) {
          const u = gridState.syndicateUnits[uIdx];
          if (Math.abs(u.x - pr.x) < u.w * 0.45 && Math.abs(u.y - pr.y) < u.h * 0.45) {
            u.hp -= pr.dmg || 1;
            addSparks(pr.x, pr.y, "#38bdf8", 8);
            if (u.hp <= 0) {
              engineAudio.playBoom();
              addSparks(u.x, u.y, "#fde047", 14);
              addPopup(u.x, u.y - 14, "+" + u.pts + " UNIT DESTROYED", "#fde047");
              gridState.syndicateUnits.splice(uIdx, 1);
              gridState.streetKills += 1;
              if (!campaignsActive) awardRewards(u.pts, u.ore);
            }
            hit = true;
            break;
          }
        }
      }

      // Hit regular cars
      if (!hit) {
        for (let d = gridState.cars.length - 1; d >= 0; d--) {
          if (Math.hypot(gridState.cars[d].x - pr.x, gridState.cars[d].y - pr.y) < 32) {
            addSparks(gridState.cars[d].x, gridState.cars[d].y, "#38bdf8", 10);
            gridState.cars.splice(d, 1);
            gridState.streetKills += 1;
            if (!campaignsActive) awardRewards(130, 6);
            addPopup(pr.x, pr.y - 12, "OUROBOROS CAR DOWN +130", "#7dd3fc");
            hit = true;
            break;
          }
        }
      }

      // Hit regular trucks
      if (!hit) {
        for (let k = gridState.trucks.length - 1; k >= 0; k--) {
          const mt = gridState.trucks[k];
          if (Math.hypot(mt.x - pr.x, mt.y - pr.y) < 38) {
            mt.hp -= pr.dmg || 1;
            addSparks(pr.x, pr.y, "#fbbf24", 10);
            if (mt.hp <= 0) {
              gridState.streetKills += 1;
              if (!campaignsActive) awardRewards(240, 12);
              addPopup(mt.x, mt.y - 14, "SYNDICATE RIG BLASTED +240", "#fde047");
              gridState.trucks.splice(k, 1);
            }
            hit = true;
            break;
          }
        }
      }

      if (hit) gridState.projectiles.splice(pIdx, 1);
    }
  }

  function drawCurvedRoadway(ctx, primaryCanvas, w, h, freeway, laneCount) {
    const steps = 16;
    const roadHalfW = w * (freeway ? 0.44 : 0.38);

    // S-curve asphalt ribbon
    ctx.save();
    ctx.beginPath();
    for (let s = 0; s <= steps; s++) {
      const y = (s / steps) * h;
      const cx = w * 0.5 + getRoadCurveOffset(y, h);
      if (s === 0) ctx.moveTo(cx - roadHalfW, y);
      else ctx.lineTo(cx - roadHalfW, y);
    }
    for (let s = steps; s >= 0; s--) {
      const y = (s / steps) * h;
      const cx = w * 0.5 + getRoadCurveOffset(y, h);
      ctx.lineTo(cx + roadHalfW, y);
    }
    ctx.closePath();
    const roadGrad = ctx.createLinearGradient(0, 0, 0, h);
    roadGrad.addColorStop(0, freeway ? "rgba(14, 116, 144, 0.24)" : "rgba(15, 23, 42, 0.42)");
    roadGrad.addColorStop(1, "rgba(9, 13, 22, 0.58)");
    ctx.fillStyle = roadGrad;
    ctx.fill();

    // Glowing cyan/gold outer rails following the S-curve
    ctx.strokeStyle = freeway ? "rgba(56, 189, 248, 0.65)" : "rgba(253, 224, 71, 0.48)";
    ctx.lineWidth = 2.5;
    [-1, 1].forEach(function (side) {
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const y = (s / steps) * h;
        const cx = w * 0.5 + getRoadCurveOffset(y, h) + side * roadHalfW;
        if (s === 0) ctx.moveTo(cx, y);
        else ctx.lineTo(cx, y);
      }
      ctx.stroke();
    });

    // Curved dashed lane dividers
    ctx.strokeStyle = "rgba(253, 224, 71, 0.28)";
    ctx.lineWidth = 1.6;
    ctx.setLineDash([18, 18]);
    ctx.lineDashOffset = -gridState.roadScrollPx;
    for (let l = 0; l < laneCount - 1; l++) {
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const y = (s / steps) * h;
        const divX = (getLaneX(primaryCanvas, l, y) + getLaneX(primaryCanvas, l + 1, y)) * 0.5;
        if (s === 0) ctx.moveTo(divX, y);
        else ctx.lineTo(divX, y);
      }
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawSingleActivePlayerRig(ctx, px, py, tierSpec, isTurbo) {
    // High-RPM Detroit engine chassis vibration
    const vibeMag = isTurbo ? 2.1 : (gridState.speedMph > 190 ? 1.1 : 0.35);
    const vx = px + (Math.random() * 2 - 1) * vibeMag;
    const vy = py + (Math.random() * 2 - 1) * (vibeMag * 0.6);

    ctx.save();
    ctx.strokeStyle = isTurbo ? "#fde047" : tierSpec.glow;
    ctx.shadowColor = isTurbo ? "#fde047" : tierSpec.glow;
    ctx.shadowBlur = isTurbo ? 18 : 12;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(vx, vy, 33, 45, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Exhaust flames when on Gas or 300 MPH Turbo
    if (gridState.gasHeld || isTurbo) {
      ctx.save();
      ctx.fillStyle = isTurbo ? "#38bdf8" : "#f59e0b";
      const flameLen = isTurbo ? 26 + Math.random() * 14 : 12 + Math.random() * 6;
      ctx.beginPath();
      ctx.moveTo(vx - 11, vy + 36);
      ctx.lineTo(vx - 8, vy + 36 + flameLen);
      ctx.lineTo(vx - 4, vy + 36);
      ctx.moveTo(vx + 4, vy + 36);
      ctx.lineTo(vx + 8, vy + 36 + flameLen);
      ctx.lineTo(vx + 11, vy + 36);
      ctx.fill();
      ctx.restore();
    }

    // Strictly ONE active vehicle sprite at a time
    const rig = gridState.preferredRig;
    if (rig === "cycle" && isReady(gridState.sprites.cycleHelix)) {
      drawVehicleSprite(ctx, gridState.sprites.cycleHelix, vx - GRID_CONFIG.cycleSize * 0.5, vy - GRID_CONFIG.cycleSize * 0.5, GRID_CONFIG.cycleSize, GRID_CONFIG.cycleSize);
      return;
    }
    if (rig === "semi" && isReady(gridState.sprites.helixSuv)) {
      drawVehicleSprite(ctx, gridState.sprites.helixSuv, vx - 38, vy - 50, 76, 100);
      return;
    }
    const carSpr = isReady(gridState.sprites.helixCar) ? gridState.sprites.helixCar : gridState.sprites.helixSuv;
    if (isReady(carSpr)) {
      drawVehicleSprite(ctx, carSpr, vx - 34, vy - 46, 68, 92);
    }
  }

  function render313Overlay(ctx, primaryCanvas, now) {
    if (!ctx || !primaryCanvas) return;
    const w = primaryCanvas.width || 360;
    const h = primaryCanvas.height || 440;
    ctx.clearRect(0, 0, w, h);

    if (isRunBreached()) {
      engineAudio.updateRpm(0, false, false, false);
      return;
    }

    const freeway = isFreewayActive();
    const laneCount = getLaneCount();
    const isTurbo = now < gridState.turboUntil;
    const py = h * 0.78;

    const maxLane = laneCount - 1;
    gridState.currentLane = Math.max(0, Math.min(maxLane, gridState.currentLane));
    const goalX = getLaneX(primaryCanvas, gridState.currentLane, py);
    const rigSpec = RIG_OPTIONS.find(function (r) { return r.id === gridState.preferredRig; }) || RIG_OPTIONS[0];
    if (gridState.smoothCarX === null) gridState.smoothCarX = goalX;
    gridState.smoothCarX += (goalX - gridState.smoothCarX) * rigSpec.handling;
    if (Math.abs(goalX - gridState.smoothCarX) < 0.75) gridState.smoothCarX = goalX;
    syncPlayerCoordinates(gridState.smoothCarX, gridState.currentLane);

    updateGridEntities(primaryCanvas, w, h, now);

    ctx.save();

    drawCurvedRoadway(ctx, primaryCanvas, w, h, freeway, laneCount);

    // 300 MPH edge speed streaks
    if (isTurbo || gridState.speedMph >= 230) {
      ctx.save();
      ctx.strokeStyle = isTurbo ? "rgba(56, 189, 248, 0.38)" : "rgba(253, 224, 71, 0.24)";
      ctx.lineWidth = 2;
      for (let s = 0; s < 8; s++) {
        const sx = s % 2 === 0 ? 10 + (s * 4) : w - 10 - (s * 4);
        const sy = ((gridState.roadScrollPx * 2.4 + s * 65) % h);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, sy + 36);
        ctx.stroke();
      }
      ctx.restore();
    }

    gridState.empZones.forEach(function (ez) {
      ctx.save();
      ctx.strokeStyle = "#c084fc";
      ctx.fillStyle = "rgba(192, 132, 252, 0.22)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ez.x, ez.y, ez.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    gridState.orbs.forEach(function (orb) {
      const spec = ORB_SPECS[orb.key] || ORB_SPECS.yellow;
      ctx.save();
      ctx.shadowColor = spec.fill;
      ctx.shadowBlur = 10;
      ctx.fillStyle = spec.fill;
      ctx.strokeStyle = spec.stroke;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    gridState.cars.forEach(function (car) {
      const spr = car.facing === "front" ? gridState.sprites.carFront : gridState.sprites.carRear;
      if (!isReady(spr)) return;
      drawVehicleSprite(ctx, spr, car.x - GRID_CONFIG.carW * 0.5, car.y - GRID_CONFIG.carH * 0.5, GRID_CONFIG.carW, GRID_CONFIG.carH);
    });

    gridState.trucks.forEach(function (trk) {
      const spr = trk.facing === "front" ? gridState.sprites.truckFront : gridState.sprites.truckRear;
      if (!isReady(spr)) return;
      drawVehicleSprite(ctx, spr, trk.x - GRID_CONFIG.truckW * 0.5, trk.y - GRID_CONFIG.truckH * 0.5, GRID_CONFIG.truckW, GRID_CONFIG.truckH);
    });

    // Render Syndicate 18-Wheelers, Outrider Cycles & EMP Vans from 1797267094155.png
    gridState.syndicateUnits.forEach(function (u) {
      drawFleetCellVertical(ctx, u.sheetCol, u.sheetRow, u.x, u.y, u.w, u.h, true);
    });

    const px = gridState.smoothCarX;
    const tierSpec = COLOR_TIERS[gridState.colorTierIdx] || COLOR_TIERS[0];
    drawSingleActivePlayerRig(ctx, px, py, tierSpec, isTurbo);

    // Render Tactical Attack Helicopters from 1797267075040.png
    gridState.helicopters.forEach(function (hl) {
      // Laser targeting line ahead of gunship
      ctx.save();
      ctx.strokeStyle = "rgba(251, 113, 133, 0.35)";
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(hl.x, hl.y + 20);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.restore();

      drawHeliCell(ctx, hl.col, hl.row, hl.x, hl.y, GRID_CONFIG.heliW, GRID_CONFIG.heliH);
    });

    // Ironclad Siege Tank Boss
    if (gridState.bossActive && gridState.boss) {
      const b = gridState.boss;
      if (isReady(gridState.sprites.ironclad)) {
        drawVehicleSprite(ctx, gridState.sprites.ironclad, b.x - 48, b.y - 44, 96, 88);
      }
      ctx.save();
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(b.x - 36, b.y - 52, 72, 7);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(b.x - 36, b.y - 52, 72 * Math.max(0, b.hp / b.maxHp), 7);
      ctx.restore();
    }

    if (gridState.rescueBeam) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, gridState.rescueBeam.life);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(gridState.rescueBeam.fromX, gridState.rescueBeam.fromY);
      ctx.lineTo(gridState.rescueBeam.toX, gridState.rescueBeam.toY);
      ctx.stroke();
      if (isReady(gridState.sprites.zokitoStar)) {
        ctx.drawImage(gridState.sprites.zokitoStar, gridState.rescueBeam.fromX - 26, gridState.rescueBeam.fromY - 26, 52, 52);
      }
      ctx.restore();
    }

    if (now < gridState.domeUntil) {
      ctx.fillStyle = "rgba(56, 189, 248, 0.15)";
      ctx.strokeStyle = "rgba(125, 211, 252, 0.88)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(px, py, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    gridState.projectiles.forEach(function (pr) {
      ctx.fillStyle = pr.color || "#fde047";
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });

    gridState.enemyShots.forEach(function (es) {
      ctx.fillStyle = es.color || "#fb7185";
      ctx.beginPath();
      ctx.arc(es.x, es.y, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    for (let s = gridState.sparks.length - 1; s >= 0; s--) {
      const sp = gridState.sparks[s];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life -= 0.045;
      if (sp.life <= 0) {
        gridState.sparks.splice(s, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, sp.life);
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Live Speedometer & Road Sector HUD Badge at top-left of road canvas
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(9, 13, 22, 0.82)";
    ctx.fillRect(8, 8, 132, 22);
    ctx.strokeStyle = isTurbo ? "#fde047" : "rgba(56, 189, 248, 0.45)";
    ctx.lineWidth = 1;
    ctx.strokeRect(8, 8, 132, 22);
    ctx.font = "900 10px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = isTurbo ? "#fde047" : "#38bdf8";
    ctx.fillText(Math.round(gridState.speedMph) + " MPH • " + (freeway ? "5-LN FWY" : "WOODWARD"), 14, 22);

    ctx.font = "900 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    for (let p = gridState.popups.length - 1; p >= 0; p--) {
      const pop = gridState.popups[p];
      pop.y += pop.vy;
      pop.alpha -= 0.024;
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

  function loopFrame(ts) {
    gridState.lastTickTs = ts || performance.now();
    try {
      const active = isDetroitContextActive();
      gridState.active = active;
      const ov = document.getElementById("rfl-detroit-313-overlay");
      const bar = document.getElementById("rfl-313-rig-picker");

      if (active) {
        preload313Sprites();
        const primary = findPrimaryCanvas();
        expandDetroitArena(primary);
        guardRunnerCanvasAgainstDoubleSprites(primary);
        ensureControlDeckUI(primary);
        const overlay = ensureOverlayCanvas(primary);
        if (primary && overlay) {
          const octx = overlay.getContext("2d");
          if (octx) render313Overlay(octx, primary, Date.now());
        }
      } else {
        engineAudio.updateRpm(0, false, false, false);
        if (ov) {
          const octx = ov.getContext("2d");
          if (octx) octx.clearRect(0, 0, ov.width, ov.height);
        }
        if (bar) bar.style.display = "none";
      }
    } catch (_) {}

    gridState.rafId = window.requestAnimationFrame(loopFrame);
  }

  function bindInputHandlers() {
    if (window._rflDetroit313InputBound) return;
    window._rflDetroit313InputBound = true;

    window.addEventListener("keydown", function (ev) {
      if (!isDetroitContextActive()) return;
      engineAudio.unlock();
      if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") steerLane(-1);
      else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") steerLane(1);
      else if (ev.key === "ArrowUp" || ev.key === "w" || ev.key === "W") { gridState.gasHeld = true; gridState.brakeHeld = false; }
      else if (ev.key === "ArrowDown" || ev.key === "s" || ev.key === "S") { gridState.brakeHeld = true; gridState.gasHeld = false; }
      else if (ev.key === "Shift") triggerTurboSurge(3200);
      else if (ev.key === " ") fireVolley(Date.now());
      else if (ev.key === "e" || ev.key === "E") triggerZokitoTractorRescue();
      else if (ev.key === "c" || ev.key === "C") cycleRig();
    }, true);

    window.addEventListener("keyup", function (ev) {
      if (ev.key === "ArrowUp" || ev.key === "w" || ev.key === "W") gridState.gasHeld = false;
      else if (ev.key === "ArrowDown" || ev.key === "s" || ev.key === "S") gridState.brakeHeld = false;
    }, true);

    document.addEventListener("click", function (ev) {
      if (!isDetroitContextActive()) return;
      const btn = ev.target && ev.target.closest ? ev.target.closest("button, [role='button'], .btn") : null;
      if (!btn) return;
      const lbl = ((btn.textContent || "") + " " + (btn.id || "")).toLowerCase();
      if (lbl.indexOf("steer left") !== -1 || lbl === "left") steerLane(-1);
      else if (lbl.indexOf("steer right") !== -1 || lbl === "right") steerLane(1);
      else if (lbl.indexOf("turbo") !== -1 && !btn.hasAttribute("data-rig")) triggerTurboSurge(3200);
      else if (lbl.indexOf("radio") !== -1 || lbl.indexOf("walkie") !== -1) triggerCousinCheckIn(Date.now() + 20000);
      else if (lbl.indexOf("rescue") !== -1 || lbl.indexOf("zokito") !== -1) triggerZokitoTractorRescue();
      else if (lbl.indexOf("shield") !== -1 || lbl.indexOf("dome") !== -1 || lbl.indexOf("shockwave") !== -1) {
        activateKineticDome(5200);
      } else if (lbl.indexOf("fire") !== -1 || lbl.indexOf("missile") !== -1 || lbl.indexOf("volt") !== -1) {
        fireVolley(Date.now());
      } else if (lbl.indexOf("cycle") !== -1 || lbl.indexOf("bike") !== -1 || lbl.indexOf("semi") !== -1 || lbl.indexOf("rig") !== -1) {
        if (!btn.hasAttribute("data-rig")) cycleRig();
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
    config: GRID_CONFIG,
    state: gridState,
    setStartingRig: setStartingRig,
    triggerTurboSurge: triggerTurboSurge,
    steerLane: steerLane,
    cycleRig: cycleRig,
    triggerZokitoTractorRescue: triggerZokitoTractorRescue,
    toggleFreeway: function (forceVal) {
      gridState.freewayForced = typeof forceVal === "boolean" ? forceVal : !gridState.freewayForced;
    },
    setLap: function (lapNum) {
      gridState.lap = Math.max(1, Math.min(GRID_CONFIG.totalLaps, Number(lapNum || 1)));
    },
    activateKineticDome: activateKineticDome,
    fireVolley: fireVolley,
    collectOrb: collectOrb,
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
