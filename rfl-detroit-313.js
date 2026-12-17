/**
 * rfl-detroit-313.js (v2.9.4 - Distance Pacing, 3-Mile Laps, Optional Repeatable
 * Belle Isle Dock, Trinity Beam + Assist Call & Semi Rig Orientation Fix)
 */
(function initMarcusPrime313Grid() {
  "use strict";

  if (window.RFLDetroit313Loaded && window.RFLDetroit313Version === "2.9.4") return;
  window.RFLDetroit313Loaded = true;
  window.RFLDetroit313Version = "2.9.4";

  const MODULE_VERSION = "2.9.4";
  const REPO_PAGES_BASE = "https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/";

  const RIG_OPTIONS = [
    { id: "car", label: "'313 Helix Car", shortLabel: "313 CAR", topMph: 265, turboMph: 305, handling: 0.38, sheetRow: 0 },
    { id: "cycle", label: "'313 Motorcycle", shortLabel: "313 CYCLE", topMph: 275, turboMph: 315, handling: 0.45, sheetRow: 1 },
    { id: "semi", label: "Heavy Semi Rig", shortLabel: "SEMI RIG", topMph: 235, turboMph: 280, handling: 0.30, sheetRow: 2 }
  ];

  const GRID_CONFIG = {
    totalLaps: 15,
    milesPerLap: 3.0,
    combatStartMiles: 0.5,
    heliStartMiles: 0.85,
    heavyUnitStartMiles: 1.0,
    tankMinMiles: 1.5,
    dockFirstMiles: 2.2,
    dockRepeatMiles: 2.8,
    freewayStartLap: 2,
    woodwardLanes: 3,
    freewayLanes: 5,
    carW: 60,
    carH: 86,
    truckW: 72,
    truckH: 98,
    tankW: 98,
    tankH: 118,
    semiBlockadeW: 82,
    semiBlockadeH: 136,
    outriderW: 48,
    outriderH: 76,
    empVanW: 66,
    empVanH: 98,
    heliW: 92,
    heliH: 92,
    ironcladW: 140,
    ironcladH: 128,
    cycleSize: 86,
    orbSpawnMs: 1300,
    hazardSpawnMs: 1240,
    heliSpawnMs: 6800,
    scoutCycleIntervalMs: 16000,
    beaconIntervalMs: 14500,
    streetKillsForTank: 6,
    semiUnlockScore: 2500,
    rebuildDurationSec: 12.0
  };

  const ORB_SPECS = {
    yellow: { pts: 100, ore: 3, charge: 14, fill: "#fde047", stroke: "#ffffff", label: "Yellow Marrow Orb" },
    lightBlue: { pts: 200, ore: 8, charge: 24, fill: "#38bdf8", stroke: "#e0f2fe", label: "Light-Blue Orb" },
    gold: { pts: 450, ore: 20, charge: 36, fill: "#f59e0b", stroke: "#fef08a", label: "Gold Marrow Orb" },
    larimarViolet: { pts: 600, ore: 25, charge: 48, fill: "#c084fc", stroke: "#f3e8ff", label: "Larimar-Violet Orb" }
  };

  const TIER_AURAS = [
    { tier: 1, name: "Tier 1 • Grid Cyan", glow: "#38bdf8", rim: "#7dd3fc", mult: 1.0 },
    { tier: 2, name: "Tier 2 • Marrow Emerald", glow: "#34d399", rim: "#6ee7b7", mult: 1.12 },
    { tier: 3, name: "Tier 3 • Solar Gold", glow: "#fbbf24", rim: "#fde047", mult: 1.25 },
    { tier: 4, name: "Tier 4 • Sovereign Violet", glow: "#c084fc", rim: "#e9d5ff", mult: 1.38 },
    { tier: 5, name: "Tier 5 • Prime Ascendant", glow: "#00f5d4", rim: "#fde047", mult: 1.50 },
    { tier: 6, name: "Tier 6 • Living Nexus", glow: "#f43f5e", rim: "#fde047", mult: 1.65 }
  ];

  const WEATHER_STAGES = [
    { id: "sunny", label: "CLEAR DAYLIGHT", skyTop: "#1a4b84", skyBot: "#102d54", roadTop: "#1e3554", roadBot: "#15263e", hazeAlpha: 0, rainCount: 0 },
    { id: "sunset", label: "MOTOR CITY SUNSET", skyTop: "#4c2649", skyBot: "#1b2440", roadTop: "#242c47", roadBot: "#161d33", hazeAlpha: 0.08, rainCount: 0 },
    { id: "rain", label: "NEON STORM", skyTop: "#0a1628", skyBot: "#050b14", roadTop: "#0f1e36", roadBot: "#091324", hazeAlpha: 0.05, rainCount: 42 }
  ];

  const DETROIT_SIGNS = [
    "WOODWARD AVE • DOWNTOWN 313",
    "I-75 / LODGE FWY • NEXUS SECTOR",
    "BELLE ISLE SHORELINE • DETROIT RIVER",
    "AMBASSADOR BRIDGE • INTERNATIONAL CROSSING"
  ];

  const gridState = {
    active: false,
    introActive: true,
    introTimer: 3.3,
    lap: 1,
    lastLapAnnounced: 0,
    miles: 0,
    lastMileTickAt: 0,
    freewayForced: false,
    lastFreewayState: false,
    preferredRig: "car",
    unlockedSemi: false,
    hull: 100,
    maxHull: 100,
    invulnUntil: 0,
    rescueFlightActive: false,
    rebuildTimer: 0,
    belleIsleBeacon: null,
    lastBeaconAt: 0,
    nextDockMiles: GRID_CONFIG.dockFirstMiles,
    wakanTransitionSequence: null,
    hoverActive: false,
    hoverAltitude: 0,
    hoverEnergy: 100,
    lastHoverToggleAt: 0,
    skylineScrollPx: 0,
    signScrollPx: 0,
    signIdx: 0,
    auraTierIdx: 0,
    auraEnergy: 35,
    currentLane: 1,
    smoothCarX: null,
    roadScrollPx: 0,
    curvePhase: 0,
    curveStrength: 0,
    curveAnnounced: false,
    weatherIdx: 0,
    rainDrops: [],
    shakeUntil: 0,
    shakeMag: 0,
    lastShakeAt: 0,
    domeRippleUntil: 0,
    speedMph: 175,
    gasHeld: false,
    brakeHeld: false,
    leftHeld: false,
    rightHeld: false,
    turboHeld: false,
    turboUntil: 0,
    domeUntil: 0,
    domeCharge: 0,
    electricBeams: [],
    helixLasers: [],
    kineticCharge: 40,
    streetKills: 0,
    tankActive: false,
    tankDefeated: false,
    tank: null,
    bossActive: false,
    boss: null,
    lastRadioAt: 0,
    lastRescueAt: 0,
    rescueBeam: null,
    scoutCycle: null,
    lastScoutAt: 0,
    wingBikesUntil: 0,
    lastSteerAt: 0,
    lastFireAt: 0,
    lastOrbSpawnAt: 0,
    lastHazardSpawnAt: 0,
    lastHeliSpawnAt: 0,
    orbs: [],
    cars: [],
    trucks: [],
    syndicateUnits: [],
    helicopters: [],
    empZones: [],
    projectiles: [],
    enemyShots: [],
    sparks: [],
    popups: [],
    sprites: {},
    overlayCanvas: null,
    rafId: null,
    lastTickTs: 0,
    radioQueue: [],
    activeRadio: null,
    latestRadioText: "MOTHER LUETTA: 'Hold the 313 Grid, Marcus—Ouroboros scouts inbound!'"
  };

  function triggerMicroShake(durationMs, magnitude, now) {
    const ts = now || Date.now();
    if (ts - gridState.lastShakeAt < 200 && magnitude <= gridState.shakeMag) return;
    gridState.lastShakeAt = ts;
    gridState.shakeUntil = Math.max(gridState.shakeUntil, ts + (durationMs || 180));
    gridState.shakeMag = Math.max(gridState.shakeMag, magnitude || 3.4);
  }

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
          this.osc.frequency.value = 56;
          this.subOsc.frequency.value = 28;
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
    updateRpm(mph, isTurbo, isBraking, active, rigId, isHover) {
      if (!this.started || !this.ctx || !this.gain) return;
      const now = this.ctx.currentTime;
      if (!active || mph < 5) {
        this.gain.gain.setTargetAtTime(0.0001, now, 0.08);
        return;
      }
      const ratio = Math.max(0, Math.min(1.25, mph / 300));
      let baseFreq = 48 + ratio * 94;
      let subMult = 0.5;
      let baseVol = 0.028;

      if (isHover || gridState.rescueFlightActive) {
        this.osc.type = "sine";
        this.subOsc.type = "triangle";
        baseFreq = 112 + ratio * 125;
        subMult = 1.5;
        baseVol = 0.022;
      } else if (rigId === "cycle") {
        this.osc.type = "triangle";
        this.subOsc.type = "sawtooth";
        baseFreq = 86 + ratio * 155;
        subMult = 1.5;
        baseVol = 0.024;
      } else if (rigId === "semi") {
        this.osc.type = "sawtooth";
        this.subOsc.type = "square";
        baseFreq = 34 + ratio * 62;
        subMult = 0.5;
        baseVol = 0.034;
      } else {
        this.osc.type = "sawtooth";
        this.subOsc.type = "triangle";
        baseFreq = 46 + ratio * 96;
        subMult = 0.5;
        baseVol = 0.030;
      }

      const finalFreq = baseFreq + (isTurbo ? 30 : 0) - (isBraking ? 16 : 0);
      const targetVol = isTurbo ? baseVol * 1.7 : (isBraking ? baseVol * 0.65 : baseVol);
      this.osc.frequency.setTargetAtTime(finalFreq, now, 0.06);
      this.subOsc.frequency.setTargetAtTime(finalFreq * subMult, now, 0.06);
      this.gain.gain.setTargetAtTime(targetVol, now, 0.07);
    },
    playHoverShift(ascending) {
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(ascending ? 240 : 680, now);
        o.frequency.exponentialRampToValueAtTime(ascending ? 760 : 140, now + 0.24);
        g.gain.setValueAtTime(0.065, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        o.connect(g);
        g.connect(this.ctx.destination);
        o.start(now);
        o.stop(now + 0.27);
      } catch (_) {}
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
    playMissileLaunch() {
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(220, now);
        o.frequency.exponentialRampToValueAtTime(640, now + 0.16);
        g.gain.setValueAtTime(0.045, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        o.connect(g);
        g.connect(this.ctx.destination);
        o.start(now);
        o.stop(now + 0.19);
      } catch (_) {}
    },
    playDomeAbsorbImpact(chargeLevel) {
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const step = Math.max(1, Math.min(6, chargeLevel || 1));

        const thump = this.ctx.createOscillator();
        const tg = this.ctx.createGain();
        thump.type = "sine";
        thump.frequency.setValueAtTime(135, now);
        thump.frequency.exponentialRampToValueAtTime(42, now + 0.22);
        tg.gain.setValueAtTime(0.095, now);
        tg.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        thump.connect(tg);
        tg.connect(this.ctx.destination);
        thump.start(now);
        thump.stop(now + 0.25);

        const ping = this.ctx.createOscillator();
        const pg = this.ctx.createGain();
        ping.type = "triangle";
        const startHz = 360 + step * 110;
        ping.frequency.setValueAtTime(startHz, now);
        ping.frequency.exponentialRampToValueAtTime(startHz * 1.45, now + 0.20);
        pg.gain.setValueAtTime(0.055, now);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        ping.connect(pg);
        pg.connect(this.ctx.destination);
        ping.start(now);
        ping.stop(now + 0.23);
      } catch (_) {}
    },
    playElectricBeam() {
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(480, now);
        o.frequency.exponentialRampToValueAtTime(1560, now + 0.28);
        g.gain.setValueAtTime(0.085, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        o.connect(g);
        g.connect(this.ctx.destination);
        o.start(now);
        o.stop(now + 0.31);
      } catch (_) {}
    },
    playBoom(volScale) {
      if (!this.ctx) return;
      try {
        const now = this.ctx.currentTime;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = "sawtooth";
        o.frequency.setValueAtTime(125, now);
        o.frequency.exponentialRampToValueAtTime(32, now + 0.28);
        g.gain.setValueAtTime(0.09 * (volScale || 1), now);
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

  function findDomGoldenTreeImage() {
    const imgs = Array.from(document.querySelectorAll("img"));
    for (let i = 0; i < imgs.length; i++) {
      const im = imgs[i];
      const src = String(im.getAttribute("src") || im.src || "").toLowerCase();
      if (
        im.complete &&
        im.naturalWidth > 0 &&
        (src.indexOf("packed-marrow-tree") !== -1 || src.indexOf("golden-tree") !== -1 || src.indexOf("tree-of-life") !== -1)
      ) {
        return im;
      }
    }
    return null;
  }

  function preload313Sprites() {
    loadSprite("goldenTree", "packed-marrow-tree.png");
    loadSprite("helixCar", "marcus-prime-313-helix.png", "1796960817572.png");
    loadSprite("helixHover", "marcus-prime-313-hover-helix.png", "marcus-prime-313-helix.png");
    loadSprite("helixSuv", "1796960817572.png", "marcus-prime-313-helix.png");
    loadSprite("cycleHelix", "marcus-prime-313-cycle-helix.png");
    loadSprite("tacticalVehicleSheet", "1797278648893.png", "1796960817572.png");
    loadSprite("zokitoStar", "zokito-star-interceptor-helix.png");
    loadSprite("wakanSub", "wakan-sub-side-helix.png");

    loadSprite("carFront", "Screenshot_20261210_125859_Chrome.png", "ouroboros-car-rear.png");
    loadSprite("carRear", "Screenshot_20261210_125859_Chrome.png", "ouroboros-car-rear.png");
    loadSprite("truckFront", "Screenshot_20261209_224635_Chrome.png", "ouroboros-truck-front.png");
    loadSprite("truckRear", "Screenshot_20261209_224635_Chrome.png", "ouroboros-truck-rear.png");
    loadSprite("tankBoss", "1796936787369.png", "ouroboros-tank-front.png");
    loadSprite("ironclad", "ironclad.png");

    loadSprite("syndicateHeliSheet", "1797267075040.png");
    loadSprite("syndicateFleetSheet", "1797267094155.png");
  }

  function isReady(spr) {
    return Boolean(spr && spr.complete && spr.naturalWidth > 0 && !spr._rflFailed);
  }

  function getActiveAuraSpec() {
    let bridgeTier = 1;
    try {
      if (window.RFLBridge && window.RFLBridge.state && window.RFLBridge.state.upgrades) {
        bridgeTier = Number(window.RFLBridge.state.upgrades.detroitTier || 1);
      }
    } catch (_) {}
    const walletTier = Math.min(6, 1 + Math.floor(getWalletPoints() / 2500));
    const computedIdx = Math.max(gridState.auraTierIdx, Math.min(5, Math.max(bridgeTier, walletTier) - 1));
    gridState.auraTierIdx = computedIdx;
    return TIER_AURAS[computedIdx] || TIER_AURAS[0];
  }

  function drawVehicleWithFallback(ctx, spr, cx, cy, dw, dh, kind, rotate180) {
    if (!ctx) return;
    if (isReady(spr)) {
      ctx.save();
      ctx.translate(cx, cy);
      if (rotate180) ctx.rotate(Math.PI);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(spr, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.translate(cx, cy);
    if (rotate180) ctx.rotate(Math.PI);
    if (kind === "tank") {
      ctx.fillStyle = "#166534";
      ctx.strokeStyle = "#4ade80";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-dw * 0.45, -dh * 0.45, dw * 0.9, dh * 0.9, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(-10, 0, 8, dh * 0.45);
      ctx.fillRect(2, 0, 8, dh * 0.45);
    } else if (kind === "truck") {
      ctx.fillStyle = "#7f1d1d";
      ctx.strokeStyle = "#f87171";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-dw * 0.42, -dh * 0.45, dw * 0.84, dh * 0.9, 7);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#fb923c";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-dw * 0.4, -dh * 0.45, dw * 0.8, dh * 0.9, 6);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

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

  function drawFleetCellVertical(ctx, col, row, cx, cy, dw, dh, oncoming) {
    const spr = gridState.sprites.syndicateFleetSheet;
    if (!isReady(spr)) return false;
    const cw = spr.naturalWidth / 2;
    const ch = spr.naturalHeight / 3;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(oncoming ? -Math.PI * 0.5 : Math.PI * 0.5);
    ctx.imageSmoothingEnabled = true;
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

  function injectFullViewportStyles() {
    if (document.getElementById("rfl-detroit-313-style")) return;
    const style = document.createElement("style");
    style.id = "rfl-detroit-313-style";
    style.textContent = `
      html, body.rfl-313-fullscreen {
        overflow-x: clip !important;
        max-width: 100vw !important;
        margin: 0 !important;
        padding: 0 !important;
        background: #040914 !important;
      }
      body.rfl-313-fullscreen #portal-runner {
        position: fixed !important;
        inset: 0 !important;
        width: 100vw !important;
        max-width: 100vw !important;
        height: 100dvh !important;
        max-height: 100dvh !important;
        margin: 0 !important;
        padding: 4px 4px 6px 4px !important;
        box-sizing: border-box !important;
        display: flex !important;
        flex-direction: column !important;
        justify-content: space-between !important;
        background: #040914 !important;
        z-index: 45 !important;
        overflow: hidden !important;
        border: none !important;
        border-radius: 0 !important;
      }
      body.rfl-313-fullscreen #portal-runner > :not(.rfl-313-keep) {
        display: none !important;
      }
      #rfl-313-deck {
        display: grid;
        grid-template-columns: 1.05fr 1.15fr;
        gap: 6px;
        width: 100%;
        max-width: 100%;
        padding: 6px;
        box-sizing: border-box;
        background: rgba(8, 13, 24, 0.95);
        border: 1px solid rgba(56, 189, 248, 0.35);
        border-radius: 12px;
        flex-shrink: 0;
        user-select: none;
        -webkit-user-select: none;
        touch-action: none;
      }
      .rfl-313-cluster {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 5px;
      }
      .rfl-313-btn {
        background: linear-gradient(180deg, #13223b 0%, #0b1426 100%);
        color: #e2e8f0;
        border: 1px solid #334155;
        border-radius: 8px;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 10px;
        font-weight: 900;
        letter-spacing: 0.3px;
        min-height: 36px;
        padding: 4px 3px;
        display: flex;
        align-items: center;
        justify-content: center;
        text-align: center;
        cursor: pointer;
        box-sizing: border-box;
        touch-action: manipulation;
      }
      .rfl-313-btn:active, .rfl-313-btn.is-active {
        transform: scale(0.96);
        border-color: #38bdf8;
        box-shadow: 0 0 10px rgba(56, 189, 248, 0.45);
      }
      .rfl-313-btn.btn-hover.is-active {
        background: linear-gradient(180deg, #0d9488 0%, #115e59 100%);
        border-color: #00f5d4;
        color: #ffffff;
      }
      .rfl-313-btn.btn-electric {
        background: linear-gradient(180deg, #1d4ed8 0%, #1e3a8a 100%);
        border-color: #60a5fa;
        color: #eff6ff;
      }
      .rfl-313-btn.btn-electric.is-overcharged {
        background: linear-gradient(180deg, #0284c7 0%, #7c3aed 100%);
        border-color: #fde047;
        color: #fde047;
        box-shadow: 0 0 12px rgba(253, 224, 71, 0.55);
      }
      .rfl-313-btn.btn-dome {
        background: linear-gradient(180deg, #0284c7 0%, #0369a1 100%);
        border-color: #7dd3fc;
        color: #ffffff;
      }
      .rfl-313-btn.btn-turbo {
        background: linear-gradient(180deg, #d97706 0%, #92400e 100%);
        border-color: #fbbf24;
        color: #fffbeb;
      }
      .rfl-313-btn.btn-zokito {
        background: linear-gradient(180deg, #7c3aed 0%, #5b21b6 100%);
        border-color: #c4b5fd;
        color: #ffffff;
      }
      .rfl-313-btn.btn-deck {
        background: #0f172a;
        border-color: #f59e0b;
        color: #fbbf24;
      }
    `;
    document.head.appendChild(style);
  }

  function clickNativeButtonByMatch(terms) {
    const btns = Array.from(document.querySelectorAll("button, [role='button'], .btn"));
    for (let i = 0; i < btns.length; i++) {
      const b = btns[i];
      if (b.closest("#rfl-313-deck")) continue;
      const t = ((b.textContent || "") + " " + (b.id || "")).toLowerCase();
      for (let j = 0; j < terms.length; j++) {
        if (t.indexOf(terms[j]) !== -1) {
          b.click();
          return true;
        }
      }
    }
    return false;
  }

  function ensureTactileControlDeck(primaryCanvas) {
    if (!primaryCanvas) return;
    injectFullViewportStyles();

    const runnerPortal = document.getElementById("portal-runner") || primaryCanvas.parentElement;
    if (!runnerPortal) return;

    const legacyTopBar = document.getElementById("rfl-313-top-bar");
    if (legacyTopBar) legacyTopBar.remove();

    const canvasStage = primaryCanvas.parentElement;
    if (canvasStage) canvasStage.classList.add("rfl-313-keep");

    let deck = document.getElementById("rfl-313-deck");
    if (!deck) {
      deck = document.createElement("div");
      deck.id = "rfl-313-deck";
      deck.className = "rfl-313-keep";
      deck.innerHTML =
        '<div class="rfl-313-cluster">' +
          '<button type="button" class="rfl-313-btn btn-deck" data-act="deck">← DECK</button>' +
          '<button type="button" class="rfl-313-btn" data-hold="gas">▲ GAS</button>' +
          '<button type="button" class="rfl-313-btn btn-zokito" data-act="zokito">ZOKITO</button>' +
          '<button type="button" class="rfl-313-btn" data-hold="left">◄</button>' +
          '<button type="button" class="rfl-313-btn" data-hold="brake">▼</button>' +
          '<button type="button" class="rfl-313-btn" data-hold="right">►</button>' +
        "</div>" +
        '<div class="rfl-313-cluster">' +
          '<button type="button" class="rfl-313-btn btn-hover" id="rfl-btn-hover" data-act="hover">🛸 HOVER</button>' +
          '<button type="button" class="rfl-313-btn btn-electric" id="rfl-btn-volt" data-act="volt">⚡ VOLT</button>' +
          '<button type="button" class="rfl-313-btn btn-dome" id="rfl-btn-dome" data-act="dome">🛡 SHOCK</button>' +
          '<button type="button" class="rfl-313-btn btn-turbo" data-hold="turbo">🔥 TURBO</button>' +
          '<button type="button" class="rfl-313-btn" id="rfl-btn-rig" data-act="rig">🔄 CAR</button>' +
          '<button type="button" class="rfl-313-btn" data-act="scout">🏍 RECON</button>' +
        "</div>";
      runnerPortal.appendChild(deck);

      deck.querySelectorAll("[data-hold]").forEach(function (btn) {
        const mode = btn.getAttribute("data-hold");
        const setHold = function (down) {
          engineAudio.unlock();
          btn.classList.toggle("is-active", down);
          if (mode === "left") {
            gridState.leftHeld = down;
            if (down) steerLane(-1);
          } else if (mode === "right") {
            gridState.rightHeld = down;
            if (down) steerLane(1);
          } else if (mode === "gas") {
            gridState.gasHeld = down;
            if (down) gridState.brakeHeld = false;
          } else if (mode === "brake") {
            gridState.brakeHeld = down;
            if (down) gridState.gasHeld = false;
          } else if (mode === "turbo") {
            gridState.turboHeld = down;
            if (down) triggerTurboSurge(3200);
          }
        };
        btn.addEventListener("pointerdown", function (e) { e.preventDefault(); setHold(true); });
        btn.addEventListener("pointerup", function () { setHold(false); });
        btn.addEventListener("pointerleave", function () { setHold(false); });
        btn.addEventListener("pointercancel", function () { setHold(false); });
      });

      deck.querySelectorAll("[data-act]").forEach(function (btn) {
        btn.addEventListener("click", function (e) {
          e.preventDefault();
          engineAudio.unlock();
          const act = btn.getAttribute("data-act");
          if (act === "hover") toggleHoverFlight();
          else if (act === "volt") {
            fireVolley(Date.now());
            clickNativeButtonByMatch(["volt", "seeker", "fire"]);
          } else if (act === "dome") {
            activateKineticDome(5400);
            clickNativeButtonByMatch(["shockwave", "shield", "dome"]);
          } else if (act === "zokito") triggerZokitoTractorRescue();
          else if (act === "rig") cycleRig();
          else if (act === "scout") launchCycleReconScout(true);
          else if (act === "deck") {
            if (!clickNativeButtonByMatch(["return", "control deck", "back"])) {
              const gp = document.getElementById("portal-globe3d");
              const rp = document.getElementById("portal-runner");
              if (gp && rp) {
                rp.classList.add("hidden");
                gp.classList.remove("hidden");
              }
            }
          }
        });
      });
    }

    const voltBtn = document.getElementById("rfl-btn-volt");
    if (voltBtn) {
      const isOver = gridState.auraEnergy >= 100;
      voltBtn.classList.toggle("is-overcharged", isOver);
      voltBtn.textContent = isOver ? "⚡ TRINITY BEAM" : "⚡ VOLT";
    }

    const hoverBtn = document.getElementById("rfl-btn-hover");
    if (hoverBtn) {
      hoverBtn.classList.toggle("is-active", gridState.hoverActive);
      hoverBtn.textContent = gridState.hoverActive ? "🛸 FLYING" : "🛸 HOVER";
    }

    const rigBtn = document.getElementById("rfl-btn-rig");
    if (rigBtn) {
      if (gridState.rescueFlightActive) {
        rigBtn.textContent = "🛸 ZOKITO";
      } else {
        const opt = RIG_OPTIONS.find(function (r) { return r.id === gridState.preferredRig; }) || RIG_OPTIONS[0];
        rigBtn.textContent = "🔄 " + opt.shortLabel.replace("313 ", "");
      }
    }
  }

  function expandDetroitArena(primaryCanvas) {
    if (!primaryCanvas) return;
    ensureTactileControlDeck(primaryCanvas);

    if (document.body && !document.body.classList.contains("rfl-313-fullscreen")) {
      document.body.classList.add("rfl-313-fullscreen");
    }

    const parent = primaryCanvas.parentElement;
    const vw = Math.max(280, Math.min(window.innerWidth || 380, document.documentElement.clientWidth || 380));
    const vh = Math.max(520, window.innerHeight || document.documentElement.clientHeight || 760);
    const deck = document.getElementById("rfl-313-deck");
    const deckH = deck ? deck.offsetHeight : 88;

    const safeW = Math.max(272, vw - 8);
    const desiredH = Math.max(360, vh - deckH - 12);

    if (parent) {
      parent.style.width = safeW + "px";
      parent.style.maxWidth = safeW + "px";
      parent.style.height = desiredH + "px";
      parent.style.minHeight = desiredH + "px";
      parent.style.flex = "1 1 auto";
      parent.style.margin = "0 auto";
      parent.style.overflow = "hidden";
      parent.style.touchAction = "none";
      parent.style.borderRadius = "10px";
    }

    if (Math.abs(primaryCanvas.width - safeW) > 2) primaryCanvas.width = safeW;
    if (Math.abs(primaryCanvas.height - desiredH) > 2) primaryCanvas.height = desiredH;

    primaryCanvas.style.boxSizing = "border-box";
    primaryCanvas.style.width = safeW + "px";
    primaryCanvas.style.maxWidth = safeW + "px";
    primaryCanvas.style.height = desiredH + "px";
    primaryCanvas.style.display = "block";
    primaryCanvas.style.touchAction = "none";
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
      "position:absolute;top:0;left:0;width:100%;height:100%;max-width:100%;box-sizing:border-box;pointer-events:none;z-index:26;";
    if (ov.width !== primaryCanvas.width) ov.width = primaryCanvas.width;
    if (ov.height !== primaryCanvas.height) ov.height = primaryCanvas.height;
    gridState.overlayCanvas = ov;
    return ov;
  }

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
          s.indexOf("ouroboros-") !== -1 ||
          s.indexOf("27449") !== -1 ||
          s.indexOf("25749") !== -1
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

  function isAmbassadorBridgeActive() {
    return gridState.lap >= 3 && gridState.lap % 3 === 0;
  }

  function getLaneCount() {
    return isFreewayActive() ? GRID_CONFIG.freewayLanes : GRID_CONFIG.woodwardLanes;
  }

  function getRoadCurveOffset(y, h) {
    const normY = Math.max(0, Math.min(1, y / Math.max(1, h)));
    const maxAmp = isAmbassadorBridgeActive() ? 10 : (isFreewayActive() ? 22 : 26);
    const amp = maxAmp * gridState.curveStrength;
    return Math.sin(gridState.curvePhase - normY * 3.0) * amp;
  }

  function getLaneX(canvas, laneIdx, atY) {
    const w = (canvas && canvas.width) || 380;
    const h = (canvas && canvas.height) || 520;
    const count = getLaneCount();
    const freeway = isFreewayActive();
    const margin = Math.max(freeway ? 22 : 30, Math.floor(w * (freeway ? 0.07 : 0.10)));
    const usableW = Math.max(160, w - margin * 2);
    const clamped = Math.max(0, Math.min(count - 1, laneIdx));
    const baseLaneX = margin + (usableW / Math.max(1, count - 1)) * clamped;
    const curveShift = getRoadCurveOffset(typeof atY === "number" ? atY : h * 0.80, h);
    return Math.max(22, Math.min(w - 22, baseLaneX + curveShift));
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

  function announceRadio(msg, force) {
    if (!msg) return;
    const now = Date.now();
    if (!force && now - gridState.lastRadioAt < 4500 && gridState.activeRadio) return;
    gridState.lastRadioAt = now;
    gridState.latestRadioText = msg;

    let speaker = "COMMS";
    let color = "#fde047";
    let body = msg;
    const colonIdx = msg.indexOf(":");
    if (colonIdx > 0 && colonIdx < 28) {
      speaker = msg.slice(0, colonIdx).trim().toUpperCase();
      body = msg.slice(colonIdx + 1).trim();
      if (speaker.indexOf("WAKAN") !== -1) color = "#34d399";
      else if (speaker.indexOf("MARCUS") !== -1) color = "#38bdf8";
      else if (speaker.indexOf("ZOKITO") !== -1) color = "#c084fc";
      else if (speaker.indexOf("LUETTA") !== -1) color = "#fbbf24";
      else if (speaker.indexOf("CYCLE") !== -1) color = "#00f5d4";
    }

    gridState.activeRadio = {
      speaker: speaker,
      color: color,
      text: body,
      timer: 3.9,
      maxTimer: 3.9
    };
  }

  function queueRadioExchange(lines) {
    if (!Array.isArray(lines)) return;
    lines.forEach(function (line, i) {
      gridState.radioQueue.push({
        msg: line,
        delay: i === 0 ? 0 : 0.35
      });
    });
  }

  function updateFloatingRadio(dtSec) {
    if (gridState.activeRadio) {
      gridState.activeRadio.timer -= dtSec;
      if (gridState.activeRadio.timer <= 0) {
        gridState.activeRadio = null;
      }
      return;
    }
    if (gridState.radioQueue.length > 0) {
      const next = gridState.radioQueue[0];
      if (next.delay > 0) {
        next.delay -= dtSec;
      } else {
        gridState.radioQueue.shift();
        announceRadio(next.msg, true);
      }
    }
  }

  // --- BELLE ISLE WATERFRONT -> WAKAN TRENCH SUB TRANSITION (OPTIONAL & REPEATABLE) ---
  function spawnBelleIsleBeacon(canvas) {
    if (gridState.belleIsleBeacon || gridState.wakanTransitionSequence) return;
    const maxLane = getLaneCount() - 1;
    const bx = getLaneX(canvas, maxLane, 20) + 12;
    gridState.belleIsleBeacon = {
      x: Math.min((canvas.width || 380) - 24, bx),
      y: -30,
      vy: 3.2,
      r: 20
    };
    announceRadio("WAKAN (TRENCH): 'Belle Isle dock on the far right—pull in if you want the trench, or stay on the grid!'");
  }

  function triggerWakanTrenchTransition(px, py) {
    if (gridState.wakanTransitionSequence) return;
    gridState.belleIsleBeacon = null;
    gridState.invulnUntil = Date.now() + 4000;
    engineAudio.playHoverShift(false);
    triggerMicroShake(260, 3.8, Date.now());
    addSparks(px, py, "#34d399", 24);
    addSparks(px, py, "#38bdf8", 18);

    queueRadioExchange([
      "WAKAN (TRENCH): 'Pulling up along Belle Isle right now, cousin—jump aboard and dive into the trench!'",
      "MARCUS PRIME: 'Locked onto your sub, Wakan—let’s shut down those Ouroboros drills!'"
    ]);

    gridState.wakanTransitionSequence = {
      timer: 2.2,
      maxTimer: 2.2,
      subX: Math.min((findPrimaryCanvas()?.width || 380) - 48, px + 44),
      subY: py + 12,
      handedOff: false
    };
  }

  function completeWakanHandoff() {
    if (!gridState.wakanTransitionSequence || gridState.wakanTransitionSequence.handedOff) return;
    gridState.wakanTransitionSequence.handedOff = true;

    try {
      if (window.RFLCampaigns && typeof window.RFLCampaigns.selectSector === "function") {
        window.RFLCampaigns.selectSector("wakan");
        return;
      }
    } catch (_) {}

    try {
      if (window.RFLBridge && typeof window.RFLBridge.navigateHubRoute === "function") {
        window.RFLBridge.navigateHubRoute("wakan");
        return;
      }
    } catch (_) {}

    gridState.wakanTransitionSequence = null;
    gridState.weatherIdx = 2;
    addPopup(190, 140, "🌊 WAKAN TRENCH SECTOR READY!", "#34d399");
  }

  function launchCycleReconScout(manual) {
    const now = Date.now();
    if (!manual && now - gridState.lastScoutAt < GRID_CONFIG.scoutCycleIntervalMs) return;
    if (gridState.scoutCycle) return;
    gridState.lastScoutAt = now;

    const c = findPrimaryCanvas();
    const h = (c && c.height) || 520;
    const scoutLane = Math.floor(getLaneCount() * 0.5);
    const combatEscort = gridState.miles >= GRID_CONFIG.combatStartMiles || (gridState.cars.length + gridState.trucks.length >= 3);

    gridState.scoutCycle = {
      laneIdx: scoutLane,
      x: getLaneX(c, scoutLane, h * 0.72),
      y: h * 0.72,
      vy: combatEscort ? -4.2 : -7.5,
      pingPhase: 0,
      combatMode: combatEscort,
      combatTimer: combatEscort ? 8.5 : 0,
      fireCd: 0.45
    };

    const threats = gridState.cars.length + gridState.trucks.length + gridState.syndicateUnits.length;
    if (combatEscort) {
      queueRadioExchange([
        "313 CYCLE RECON: 'Syndicate convoy locked—engaging forward combat escort!'",
        "WAKAN (TRENCH): 'Your Cycle is lighting ’em up, cousin—stay on their six!'"
      ]);
    } else {
      const report = threats >= 2
        ? "313 CYCLE RECON: '" + threats + " Syndicate rigs jamming Woodward ahead—watch your lanes!'"
        : "313 CYCLE RECON: 'Sweeping forward lane—clearing EMP traps for Marcus Prime!'";
      announceRadio(report, true);
    }
  }

  function triggerHoverSlam(px, py, now) {
    const ts = now || Date.now();
    engineAudio.playBoom(1.05);
    triggerMicroShake(260, 4.4, ts);
    addSparks(px, py, "#38bdf8", 16);
    addSparks(px, py, "#fde047", 12);
    addPopup(px, py - 26, "⚡ HOVER SLAM IMPACT!", "#38bdf8");

    for (let cIdx = gridState.cars.length - 1; cIdx >= 0; cIdx--) {
      if (Math.hypot(gridState.cars[cIdx].x - px, gridState.cars[cIdx].y - py) < 115) {
        addSparks(gridState.cars[cIdx].x, gridState.cars[cIdx].y, "#38bdf8", 10);
        gridState.cars.splice(cIdx, 1);
        gridState.streetKills += 1;
        awardRewards(135, 6);
      }
    }
    for (let tIdx = gridState.trucks.length - 1; tIdx >= 0; tIdx--) {
      if (Math.hypot(gridState.trucks[tIdx].x - px, gridState.trucks[tIdx].y - py) < 120) {
        addSparks(gridState.trucks[tIdx].x, gridState.trucks[tIdx].y, "#fde047", 12);
        gridState.trucks.splice(tIdx, 1);
        gridState.streetKills += 1;
        awardRewards(220, 10);
      }
    }
  }

  function toggleHoverFlight(forceState) {
    engineAudio.unlock();
    const now = Date.now();
    if (typeof forceState !== "boolean" && now - gridState.lastHoverToggleAt < 240) return gridState.hoverActive;
    gridState.lastHoverToggleAt = now;

    const c = findPrimaryCanvas();
    const px = gridState.smoothCarX !== null ? gridState.smoothCarX : ((c && c.width) || 380) * 0.5;
    const py = ((c && c.height) || 520) * 0.80;

    const nextHover = typeof forceState === "boolean" ? forceState : !gridState.hoverActive;
    if (nextHover && gridState.hoverEnergy < 15) {
      addPopup(px, py - 24, "HOVER THRUSTERS RECHARGING...", "#94a3b8");
      return false;
    }

    const wasHovering = gridState.hoverActive;
    gridState.hoverActive = nextHover;
    engineAudio.playHoverShift(nextHover);

    if (nextHover) {
      addSparks(px - 22, py, "#38bdf8", 10);
      addSparks(px + 22, py, "#fde047", 10);
      addPopup(px, py - 32, "🛸 DETROIT SKY-GRID HOVER ON!", "#38bdf8");
      announceRadio("MARCUS PRIME: 'Hover repulsors hot—skimming above the 313 grid!'", true);
    } else if (wasHovering) {
      triggerHoverSlam(px, py, now);
    }
    return gridState.hoverActive;
  }

  function steerLane(delta) {
    engineAudio.unlock();
    const now = Date.now();
    if (now - gridState.lastSteerAt < 90) return;
    gridState.lastSteerAt = now;

    const maxLane = getLaneCount() - 1;
    gridState.currentLane = Math.max(0, Math.min(maxLane, gridState.currentLane + delta));
    const c = findPrimaryCanvas();
    const py = ((c && c.height) || 520) * 0.80;
    const goalX = getLaneX(c, gridState.currentLane, py);
    if (gridState.smoothCarX === null) gridState.smoothCarX = goalX;
    syncPlayerCoordinates(goalX, gridState.currentLane);
  }

  function triggerTurboSurge(durationMs) {
    engineAudio.unlock();
    const now = Date.now();
    const dur = durationMs || 3200;
    gridState.turboUntil = Math.max(gridState.turboUntil, now + dur);
    gridState.wingBikesUntil = Math.max(gridState.wingBikesUntil, now + dur);
    const rigSpec = RIG_OPTIONS.find(function (r) { return r.id === gridState.preferredRig; }) || RIG_OPTIONS[0];
    gridState.speedMph = Math.max(gridState.speedMph, rigSpec.turboMph);
    const c = findPrimaryCanvas();
    const px = gridState.smoothCarX !== null ? gridState.smoothCarX : ((c && c.width) || 380) * 0.5;
    const py = ((c && c.height) || 520) * 0.80;
    triggerMicroShake(220, 3.0, now);
    addSparks(px - 14, py + 34, "#38bdf8", 12);
    addSparks(px + 14, py + 34, "#fde047", 12);
    addPopup(px, py - 34, "🔥 300 MPH TURBO + WING-BIKES!", "#fde047");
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
      addPopup(190, 140, "SEMI LOCKED (2,500 PTS)", "#f87171");
      return false;
    }
    gridState.preferredRig = valid;

    const c = findPrimaryCanvas();
    const px = gridState.smoothCarX !== null ? gridState.smoothCarX : ((c && c.width) || 380) * 0.5;
    const py = ((c && c.height) || 520) * 0.80;
    const opt = RIG_OPTIONS.find(function (r) { return r.id === valid; }) || RIG_OPTIONS[0];
    addPopup(px, py - 30, "RIDE: " + opt.label.toUpperCase(), "#38bdf8");
    if (announce) {
      announceRadio("MARCUS PRIME: 'Transitioned to " + opt.label + "—Detroit grid locked!'", true);
    }
    return true;
  }

  function cycleRig() {
    if (gridState.rescueFlightActive) return;
    const order = ["car", "cycle"];
    if (canUseSemi()) {
      gridState.unlockedSemi = true;
      order.push("semi");
    }
    const idx = order.indexOf(gridState.preferredRig);
    setStartingRig(order[(idx + 1) % order.length], true);
  }

  function awardRewards(pts, ore) {
    const aura = getActiveAuraSpec();
    const p = Math.round(Number(pts || 0) * aura.mult);
    const o = Number(ore || 0);
    gridState.auraEnergy = Math.min(100, gridState.auraEnergy + Math.max(4, Math.round(p * 0.03)));
    try {
      if (window.RFLBridge && typeof window.RFLBridge.syncWallet === "function") {
        window.RFLBridge.syncWallet(p, o, p);
      } else if (typeof window.addLegacyPoints === "function") {
        window.addLegacyPoints(p);
      }
    } catch (_) {}

    const totalPts = getWalletPoints() + p;
    if (!gridState.unlockedSemi && totalPts >= GRID_CONFIG.semiUnlockScore) {
      gridState.unlockedSemi = true;
      announceRadio("WAKAN: 'Yo cousin, your marrow points unlocked the Heavy Semi Rig on ’313!'");
    }
  }

  function triggerCommandSequence(now) {
    const ts = now || Date.now();
    if (ts - gridState.lastRadioAt < 14000) return;
    if (gridState.activeRadio || gridState.radioQueue.length > 0) return;

    const sequences = [
      [
        "WAKAN (TRENCH): 'How you doing, cousin? Looking smooth on Woodward—still got that 313 touch?'",
        "MARCUS PRIME: 'Man, you already know—Detroit vs. Everybody. Watch me clear this lane.'"
      ],
      [
        "MOTHER LUETTA: 'Channel the Marrow surge through your shield when they box you in!'",
        "MARCUS PRIME: 'Copy Mother Luetta—Kinetic Dome charged on the 313!'",
        "WAKAN (TRENCH): 'Checking in on you, cousin—I got your flank from the trench!'"
      ],
      [
        "MOTHER LUETTA: 'Do not yield an inch of Detroit soil to the Ouroboros Syndicate!'",
        "MARCUS PRIME: 'Detroit versus everybody—pushing 300 MPH down the grid!'",
        "WAKAN (TRENCH): 'That’s how we roll, cousin—light ’em up with that Trinity beam!'"
      ]
    ];

    const seq = sequences[Math.floor(Math.random() * sequences.length)];
    queueRadioExchange(seq);
  }

  function triggerZokitoTractorRescue() {
    engineAudio.unlock();
    const now = Date.now();
    if (gridState.rescueFlightActive) return;
    if (now - gridState.lastRescueAt < 5000 && gridState.hull > 0) return;
    gridState.lastRescueAt = now;

    const c = findPrimaryCanvas();
    const w = (c && c.width) || 380;
    const h = (c && c.height) || 520;
    const py = h * 0.80;
    const oldX = gridState.smoothCarX !== null ? gridState.smoothCarX : w * 0.5;
    const maxLane = getLaneCount() - 1;
    const safeLane = gridState.currentLane < maxLane ? gridState.currentLane + 1 : Math.max(0, gridState.currentLane - 1);
    const safeX = getLaneX(c, safeLane, py);

    gridState.currentLane = safeLane;
    gridState.smoothCarX = safeX;
    syncPlayerCoordinates(safeX, safeLane);

    gridState.rescueFlightActive = true;
    gridState.rebuildTimer = GRID_CONFIG.rebuildDurationSec;
    gridState.invulnUntil = now + 2200;
    activateKineticDome(5400);
    gridState.wingBikesUntil = Math.max(gridState.wingBikesUntil, now + 6000);

    gridState.rescueBeam = {
      fromX: Math.min(w - 30, safeX + 54),
      fromY: py - 74,
      toX: safeX,
      toY: py,
      blastX: oldX,
      blastY: py - 20,
      life: 1.2
    };

    engineAudio.playBoom(1.15);
    triggerMicroShake(340, 5.2, now);
    addSparks(oldX, py - 20, "#38bdf8", 26);
    addSparks(oldX, py - 20, "#fde047", 22);
    addPopup(oldX, py - 36, "🛸 ZOKITO TRACTOR BEAM • NANOBOTS REBUILDING!", "#c084fc");

    queueRadioExchange([
      "ZOKITO: 'Hold tight, Marcus—tractor beam locked! Pilot my Star Interceptor while nanobots rebuild!'",
      "WAKAN (TRENCH): 'Take care of my cousin up there, Zokito—he owes me a coney dog after this lap!'"
    ]);

    for (let d = gridState.cars.length - 1; d >= 0; d--) {
      if (Math.hypot(gridState.cars[d].x - oldX, gridState.cars[d].y - py) < 220) {
        addSparks(gridState.cars[d].x, gridState.cars[d].y, "#fde047", 12);
        gridState.cars.splice(d, 1);
        gridState.streetKills += 1;
        awardRewards(140, 6);
      }
    }
    for (let t = gridState.trucks.length - 1; t >= 0; t--) {
      if (Math.hypot(gridState.trucks[t].x - oldX, gridState.trucks[t].y - py) < 220) {
        addSparks(gridState.trucks[t].x, gridState.trucks[t].y, "#38bdf8", 14);
        gridState.trucks.splice(t, 1);
        gridState.streetKills += 1;
        awardRewards(200, 10);
      }
    }
    for (let u = gridState.syndicateUnits.length - 1; u >= 0; u--) {
      if (Math.hypot(gridState.syndicateUnits[u].x - oldX, gridState.syndicateUnits[u].y - py) < 220) {
        addSparks(gridState.syndicateUnits[u].x, gridState.syndicateUnits[u].y, "#fb923c", 14);
        gridState.syndicateUnits.splice(u, 1);
        gridState.streetKills += 1;
        awardRewards(220, 10);
      }
    }
  }

  function completeNanobotRebuild(px, py) {
    gridState.rescueFlightActive = false;
    gridState.rebuildTimer = 0;
    gridState.hull = gridState.maxHull;
    gridState.invulnUntil = Date.now() + 2400;
    activateKineticDome(3600);
    addSparks(px, py, "#fde047", 28);
    addSparks(px, py, "#38bdf8", 22);
    addPopup(px, py - 34, "✅ 313 CHASSIS REBUILT 100%!", "#fde047");
    queueRadioExchange([
      "ZOKITO: 'Chassis rebuilt to 100%—dropping you back onto Woodward!'",
      "MARCUS PRIME: 'Fresh armor and full aura. Let’s finish this run!'"
    ]);
  }

  function applyPlayerCollisionDamage(dmg, px, py, enemyObj, now, label) {
    const ts = now || Date.now();
    if (ts < gridState.invulnUntil) return;
    gridState.hull = Math.max(0, gridState.hull - dmg);
    gridState.invulnUntil = ts + 850;
    gridState.speedMph = Math.max(75, gridState.speedMph - 45);
    engineAudio.playBoom(1.05);
    triggerMicroShake(280, 4.8, ts);
    addSparks(px, py, "#ef4444", 18);
    addSparks(px, py, "#fbbf24", 12);
    addPopup(px, py - 28, label || ("💥 HULL -" + dmg + "%!"), "#fb7185");

    if (enemyObj && typeof enemyObj.y === "number") {
      enemyObj.y -= enemyObj.chaseFromBehind ? 54 : -54;
    }
    const maxLane = getLaneCount() - 1;
    const bounceDir = enemyObj && enemyObj.x > px ? -1 : 1;
    const nextLane = Math.max(0, Math.min(maxLane, gridState.currentLane + bounceDir));
    if (nextLane !== gridState.currentLane) {
      gridState.currentLane = nextLane;
    }

    if (gridState.hull <= 0) {
      triggerZokitoTractorRescue();
    }
  }

  function launchRearHeatSeekers(px, py, count) {
    const rearCars = gridState.cars.filter(function (c) { return c.y >= py - 12; });
    const qty = Math.max(1, Math.min(3, count || 1));
    engineAudio.playMissileLaunch();
    for (let m = 0; m < qty; m++) {
      const target = rearCars[m % Math.max(1, rearCars.length)] || null;
      const spreadVx = (m - (qty - 1) * 0.5) * 2.2;
      gridState.projectiles.push({
        x: px + (m - 1) * 10,
        y: py + 24,
        vx: spreadVx,
        vy: 6.2,
        dmg: 2,
        color: "#fb923c",
        homingRear: true,
        targetCar: target
      });
    }
  }

  function activateKineticDome(durationMs) {
    const now = Date.now();
    gridState.domeUntil = Math.max(gridState.domeUntil, now + (durationMs || 5400));
    gridState.domeCharge = 0;
    if (window.RFLBridge && typeof window.RFLBridge.triggerShield === "function") {
      window.RFLBridge.triggerShield(durationMs || 5400);
    }
    const c = findPrimaryCanvas();
    const px = gridState.smoothCarX !== null ? gridState.smoothCarX : ((c && c.width) || 380) * 0.5;
    const py = ((c && c.height) || 520) * 0.80;
    addSparks(px, py, "#38bdf8", 12);
    addPopup(px, py - 28, "🛡 ELECTRIC KINETIC DOME!", "#7dd3fc");
    if (gridState.cars.some(function (car) { return car.y >= py - 12; })) {
      launchRearHeatSeekers(px, py, 2);
      addPopup(px, py + 38, "🚀 REAR HEAT-SEEKERS LAUNCHED!", "#fb923c");
    }
  }

  function fireElectricCounterBeam(fromX, fromY, targetX, targetY) {
    engineAudio.playElectricBeam();
    triggerMicroShake(260, 4.2, Date.now());
    gridState.electricBeams.push({
      x1: fromX,
      y1: fromY - 26,
      x2: targetX,
      y2: targetY,
      life: 0.42
    });
    addSparks(targetX, targetY, "#38bdf8", 18);
    addSparks(targetX, targetY, "#fde047", 14);
    addPopup(fromX, fromY - 40, "⚡ ELECTRIC BEAM COUNTER!", "#38bdf8");
  }

  // Option A: Full Trinity Finisher + Automatic Assist Sync at 100% Aura
  function fireTrinityBeamFinisher(ox, oy, w, h, now, campaignsActive) {
    const ts = now || Date.now();
    gridState.auraEnergy = 0;
    engineAudio.playElectricBeam();
    triggerMicroShake(300, 4.8, ts);

    // Automatically call/sync assist escort if none is currently active
    const hadAssist = Boolean(gridState.scoutCycle) || ts < gridState.wingBikesUntil || gridState.rescueFlightActive;
    if (!hadAssist) {
      gridState.wingBikesUntil = Math.max(gridState.wingBikesUntil, ts + 6500);
      launchCycleReconScout(true);
    } else {
      gridState.wingBikesUntil = Math.max(gridState.wingBikesUntil, ts + 4500);
    }

    const leftX = Math.max(24, Math.min(w - 24, ox - 58));
    const rightX = Math.max(24, Math.min(w - 24, ox + 58));

    gridState.helixLasers.push({ x: ox, yStart: oy - 34, life: 0.42, isTrinityMain: true });
    gridState.helixLasers.push({ x: leftX, yStart: oy - 24, life: 0.36, isTrinityAssist: true });
    gridState.helixLasers.push({ x: rightX, yStart: oy - 24, life: 0.36, isTrinityAssist: true });

    addSparks(ox, oy - 36, "#fde047", 16);
    addSparks(leftX, oy - 24, "#00f5d4", 10);
    addSparks(rightX, oy - 24, "#c084fc", 10);
    addPopup(ox, oy - 44, hadAssist ? "⚡ TRINITY BEAM + ASSIST SURGE!" : "⚡ TRINITY BEAM + ASSIST CALLED!", "#fde047");

    for (let d = gridState.cars.length - 1; d >= 0; d--) {
      if (Math.abs(gridState.cars[d].x - ox) < 68) {
        addSparks(gridState.cars[d].x, gridState.cars[d].y, "#00f5d4", 12);
        gridState.cars.splice(d, 1);
        gridState.streetKills += 1;
        if (!campaignsActive) awardRewards(160, 8);
      }
    }
    for (let k = gridState.trucks.length - 1; k >= 0; k--) {
      if (Math.abs(gridState.trucks[k].x - ox) < 72) {
        addSparks(gridState.trucks[k].x, gridState.trucks[k].y, "#fde047", 14);
        gridState.trucks.splice(k, 1);
        gridState.streetKills += 1;
        if (!campaignsActive) awardRewards(270, 14);
      }
    }
    for (let u = gridState.syndicateUnits.length - 1; u >= 0; u--) {
      if (Math.abs(gridState.syndicateUnits[u].x - ox) < 76) {
        addSparks(gridState.syndicateUnits[u].x, gridState.syndicateUnits[u].y, "#38bdf8", 16);
        const unit = gridState.syndicateUnits[u];
        gridState.syndicateUnits.splice(u, 1);
        gridState.streetKills += 1;
        if (!campaignsActive) awardRewards(unit.pts, unit.ore);
      }
    }
    for (let hIdx = gridState.helicopters.length - 1; hIdx >= 0; hIdx--) {
      if (Math.abs(gridState.helicopters[hIdx].x - ox) < 78) {
        addSparks(gridState.helicopters[hIdx].x, gridState.helicopters[hIdx].y, "#fde047", 18);
        gridState.helicopters.splice(hIdx, 1);
        gridState.streetKills += 2;
        if (!campaignsActive) awardRewards(400, 18);
      }
    }
    if (gridState.tankActive && gridState.tank && Math.abs(gridState.tank.x - ox) < 82) {
      gridState.tank.hp -= 6;
      addSparks(gridState.tank.x, gridState.tank.y, "#4ade80", 18);
      if (gridState.tank.hp <= 0) {
        gridState.tankActive = false;
        gridState.tank = null;
        gridState.tankDefeated = true;
        addPopup(w * 0.5, 90, "💥 TANK MELTED BY TRINITY BEAM +500!", "#4ade80");
        if (!campaignsActive) awardRewards(500, 22);
      }
    }
    if (gridState.bossActive && gridState.boss && Math.abs(gridState.boss.x - ox) < 88) {
      gridState.boss.hp -= 6;
      addSparks(gridState.boss.x, gridState.boss.y, "#fde047", 20);
      if (gridState.boss.hp <= 0) {
        gridState.bossActive = false;
        gridState.boss = null;
        gridState.tankDefeated = false;
        gridState.streetKills = 0;
        addPopup(w * 0.5, 90, "🏆 IRONCLAD VAPORIZED BY TRINITY BEAM +750!", "#fde047");
        if (!campaignsActive) awardRewards(750, 35);
      }
    }
  }

  function fireVolley(now) {
    engineAudio.unlock();
    const ts = now || Date.now();
    if (ts - gridState.lastFireAt < 165) return;
    gridState.lastFireAt = ts;

    const c = findPrimaryCanvas();
    const w = (c && c.width) || 380;
    const h = (c && c.height) || 520;
    const ox = gridState.smoothCarX !== null ? gridState.smoothCarX : w * 0.5;
    const oy = h * 0.80 - gridState.hoverAltitude * 0.65;
    const campaignsActive = Boolean(window.RFLCampaigns && window.RFLCampaigns.state && window.RFLCampaigns.state.enabled);

    if (gridState.auraEnergy >= 100) {
      fireTrinityBeamFinisher(ox, oy, w, h, ts, campaignsActive);
      return;
    }

    const aura = getActiveAuraSpec();
    const isTurbo = ts < gridState.turboUntil;
    const enemyCount = gridState.cars.length + gridState.trucks.length + gridState.syndicateUnits.length + gridState.helicopters.length;
    const crowdSpread = enemyCount >= 3 || aura.tier >= 5 || gridState.rescueFlightActive;

    engineAudio.playShot(isTurbo || gridState.hoverActive || crowdSpread);
    const dmg = (gridState.preferredRig === "semi" || gridState.rescueFlightActive ? 2 : 1) + (aura.tier >= 4 ? 1 : 0);
    const shotColor = gridState.rescueFlightActive ? "#c084fc" : (gridState.hoverActive ? "#00f5d4" : aura.rim);

    if (crowdSpread) {
      gridState.projectiles.push({ x: ox, y: oy - 30, vx: 0, vy: -10.2, dmg: dmg, color: "#fde047" });
      gridState.projectiles.push({ x: ox - 12, y: oy - 26, vx: -2.4, vy: -9.8, dmg: dmg, color: shotColor });
      gridState.projectiles.push({ x: ox + 12, y: oy - 26, vx: 2.4, vy: -9.8, dmg: dmg, color: shotColor });
    } else if (aura.tier >= 3 || gridState.hoverActive) {
      gridState.projectiles.push({ x: ox - 13, y: oy - 28, vx: 0, vy: -10.0, dmg: dmg, color: shotColor });
      gridState.projectiles.push({ x: ox + 13, y: oy - 28, vx: 0, vy: -10.0, dmg: dmg, color: "#fde047" });
    } else {
      gridState.projectiles.push({ x: ox, y: oy - 30, vx: 0, vy: -9.8, dmg: dmg, color: shotColor });
    }

    if (ts < gridState.wingBikesUntil || gridState.scoutCycle) {
      [-58, 58].forEach(function (off) {
        const fx = Math.max(24, Math.min(w - 24, ox + off));
        gridState.projectiles.push({ x: fx, y: oy - 24, vx: 0, vy: -9.8, dmg: dmg, color: "#00f5d4" });
      });
    }

    const hasRearPursuer = gridState.cars.some(function (car) { return car.y >= oy - 8; });
    if (hasRearPursuer && (aura.tier >= 2 || ts < gridState.domeUntil || gridState.rescueFlightActive)) {
      launchRearHeatSeekers(ox, oy, 1);
    }

    if ((aura.tier >= 4 || gridState.hoverActive || gridState.rescueFlightActive) && (gridState.helicopters.length > 0 || gridState.syndicateUnits.length > 0)) {
      const target = gridState.helicopters[0] || gridState.syndicateUnits[0];
      if (target) {
        gridState.projectiles.push({
          x: ox,
          y: oy - 32,
          vx: 0,
          vy: -8.6,
          dmg: 2,
          color: "#c084fc",
          homing: true
        });
      }
    }
  }

  function collectOrb(orbKey) {
    const spec = ORB_SPECS[orbKey] || ORB_SPECS.yellow;
    gridState.kineticCharge = Math.min(100, gridState.kineticCharge + spec.charge);
    gridState.auraEnergy = Math.min(100, gridState.auraEnergy + spec.charge);
    gridState.hoverEnergy = Math.min(100, gridState.hoverEnergy + 18);
    gridState.hull = Math.min(gridState.maxHull, gridState.hull + 8);
    if (orbKey === "gold") {
      triggerTurboSurge(2800);
    }
    if (orbKey === "larimarViolet") {
      activateKineticDome(5400);
      gridState.wingBikesUntil = Math.max(gridState.wingBikesUntil, Date.now() + 6500);
    }
    awardRewards(spec.pts, spec.ore);
  }

  function spawnSyndicateHeavyUnit(canvas) {
    const count = getLaneCount();
    const laneIdx = Math.floor(Math.random() * count);
    const roll = Math.random();
    if (gridState.miles >= 1.5 && roll < 0.42) {
      gridState.syndicateUnits.push({
        kind: "semi_blockade",
        sheetRow: 0,
        sheetCol: Math.random() < 0.5 ? 0 : 1,
        laneIdx: laneIdx,
        x: getLaneX(canvas, laneIdx, 28),
        y: -45,
        vy: 3.35,
        hp: 4,
        w: GRID_CONFIG.semiBlockadeW,
        h: GRID_CONFIG.semiBlockadeH,
        pts: 320,
        ore: 16
      });
    } else if (roll < 0.72) {
      gridState.syndicateUnits.push({
        kind: "outrider_cycle",
        sheetRow: 1,
        sheetCol: Math.random() < 0.5 ? 0 : 1,
        laneIdx: laneIdx,
        x: getLaneX(canvas, laneIdx, 24),
        y: -25,
        vy: 4.3,
        hp: 1,
        w: GRID_CONFIG.outriderW,
        h: GRID_CONFIG.outriderH,
        pts: 150,
        ore: 7
      });
    } else {
      gridState.syndicateUnits.push({
        kind: "emp_van",
        sheetRow: 2,
        sheetCol: Math.random() < 0.5 ? 0 : 1,
        laneIdx: laneIdx,
        x: getLaneX(canvas, laneIdx, 26),
        y: -32,
        vy: 3.55,
        hp: 3,
        dropCd: 1.4,
        w: GRID_CONFIG.empVanW,
        h: GRID_CONFIG.empVanH,
        pts: 240,
        ore: 12
      });
    }
  }

  function spawnAttackHelicopter(canvas) {
    const laneIdx = Math.floor(Math.random() * getLaneCount());
    gridState.helicopters.push({
      col: Math.floor(Math.random() * 3),
      row: Math.random() < 0.5 ? 0 : 1,
      x: getLaneX(canvas, laneIdx, 82),
      y: -40,
      targetY: 82 + Math.random() * 48,
      swayPhase: Math.random() * Math.PI * 2,
      hp: 5,
      fireCd: 1.75,
      life: 14.0
    });
    announceRadio("WAKAN (TRENCH): 'Ouroboros gunship hovering ahead—watch its laser sight!'");
  }

  function updateGridEntities(primaryCanvas, w, h, now) {
    if (!gridState.lastMileTickAt) gridState.lastMileTickAt = now;
    const dtSec = Math.min(0.1, Math.max(0.008, (now - gridState.lastMileTickAt) / 1000));
    gridState.lastMileTickAt = now;

    updateFloatingRadio(dtSec);

    if (gridState.introActive) {
      gridState.introTimer -= dtSec;
      if (gridState.introTimer <= 0) {
        gridState.introActive = false;
        queueRadioExchange([
          "WAKAN (TRENCH): 'How you doing, cousin? Welcome to the 313 Grid—Detroit vs. Everybody!'",
          "MARCUS PRIME: 'Engines hot on Woodward, cuz—let’s show the Syndicate who owns this asphalt!'"
        ]);
      }
      return;
    }

    if (gridState.wakanTransitionSequence) {
      const wt = gridState.wakanTransitionSequence;
      wt.timer -= dtSec;
      const pxNow = gridState.smoothCarX !== null ? gridState.smoothCarX : w * 0.5;
      const pyNow = h * 0.80;
      wt.subX += (Math.min(w - 44, pxNow + 42) - wt.subX) * Math.min(1, dtSec * 5);
      wt.subY += (pyNow - wt.subY) * Math.min(1, dtSec * 5);
      if (wt.timer <= 0) {
        completeWakanHandoff();
      }
      return;
    }

    if (gridState.rescueFlightActive) {
      gridState.rebuildTimer -= dtSec;
      if (gridState.rebuildTimer <= 0) {
        const pxNow = gridState.smoothCarX !== null ? gridState.smoothCarX : w * 0.5;
        completeNanobotRebuild(pxNow, h * 0.80);
      }
    }

    const freeway = isFreewayActive();
    if (freeway !== gridState.lastFreewayState) {
      gridState.lastFreewayState = freeway;
      addPopup(
        w * 0.5,
        h * 0.34,
        freeway ? "🛣 LAP " + gridState.lap + " • I-75 / LODGE FREEWAY ACTIVE!" : "🏙 DOWNTOWN WOODWARD AVE (3 LANES)",
        "#38bdf8"
      );
      if (freeway && gridState.lap >= 2) {
        queueRadioExchange([
          "WAKAN (TRENCH): 'Lap " + gridState.lap + " on the freeway—Syndicate squads are pushing hard!'",
          "MARCUS PRIME: 'Bring the heat! Kinetic Dome and Trinity Beam ready!'"
        ]);
      }
    }

    const isTurbo = now < gridState.turboUntil || gridState.turboHeld;
    const isBraking = gridState.brakeHeld || (gridState.leftHeld && gridState.rightHeld);
    const campaignsActive = Boolean(window.RFLCampaigns && window.RFLCampaigns.state && window.RFLCampaigns.state.enabled);

    const targetAlt = (gridState.hoverActive || gridState.rescueFlightActive) ? 24 : 0;
    gridState.hoverAltitude += (targetAlt - gridState.hoverAltitude) * Math.min(1, dtSec * 9.5);
    if (gridState.hoverActive && !gridState.rescueFlightActive) {
      gridState.hoverEnergy = Math.max(0, gridState.hoverEnergy - 8.5 * dtSec);
      if (gridState.hoverEnergy <= 0) {
        toggleHoverFlight(false);
      }
    } else {
      gridState.hoverEnergy = Math.min(100, gridState.hoverEnergy + 14 * dtSec);
    }

    const rigSpec = RIG_OPTIONS.find(function (r) { return r.id === gridState.preferredRig; }) || RIG_OPTIONS[0];
    const cruiseMph = (gridState.hoverActive || gridState.rescueFlightActive) ? 215 : (freeway ? 195 : 175);
    let targetMph = cruiseMph;
    if (isTurbo) targetMph = rigSpec.turboMph + (gridState.hoverActive ? 15 : 0);
    else if (isBraking) targetMph = 30;
    else if (gridState.gasHeld) targetMph = rigSpec.topMph + (gridState.hoverActive ? 12 : 0);

    const accelRate = isBraking ? 270 : (isTurbo ? 300 : 165);
    if (gridState.speedMph < targetMph) {
      gridState.speedMph = Math.min(targetMph, gridState.speedMph + accelRate * dtSec);
    } else {
      gridState.speedMph = Math.max(targetMph, gridState.speedMph - accelRate * dtSec);
    }

    const speedRatio = Math.max(0.16, gridState.speedMph / 160);
    engineAudio.updateRpm(gridState.speedMph, isTurbo, isBraking, true, gridState.preferredRig, gridState.hoverActive);

    gridState.miles += dtSec * (gridState.speedMph / 60);
    const computedLap = Math.min(
      GRID_CONFIG.totalLaps,
      1 + Math.floor(gridState.miles / GRID_CONFIG.milesPerLap)
    );
    if (computedLap > gridState.lap) {
      gridState.lap = computedLap;
      addPopup(w * 0.5, h * 0.24, "🏁 LAP " + gridState.lap + "/" + GRID_CONFIG.totalLaps + "!", "#fde047");
    }

    gridState.roadScrollPx = (gridState.roadScrollPx + 6.8 * speedRatio) % 256;
    gridState.skylineScrollPx = (gridState.skylineScrollPx + 2.4 * speedRatio) % 320;
    gridState.signScrollPx += 5.2 * speedRatio;
    if (gridState.signScrollPx > h + 90) {
      gridState.signScrollPx = -40;
      gridState.signIdx = (gridState.signIdx + 1) % DETROIT_SIGNS.length;
    }

    const targetCurveStrength = gridState.miles < 1.1 ? 0 : Math.min(1, (gridState.miles - 1.1) / 1.2);
    gridState.curveStrength += (targetCurveStrength - gridState.curveStrength) * Math.min(1, dtSec * 1.4);
    gridState.curvePhase += dtSec * 0.85 * speedRatio * gridState.curveStrength;
    if (!gridState.curveAnnounced && gridState.curveStrength > 0.35) {
      gridState.curveAnnounced = true;
      addPopup(w * 0.5, h * 0.45, "↪ WOODWARD S-CURVE AHEAD!", "#fde047");
    }

    const nextWeatherIdx = (gridState.bossActive || gridState.lap >= 10) ? 2 : (gridState.lap >= 5 ? 1 : 0);
    if (nextWeatherIdx !== gridState.weatherIdx) {
      gridState.weatherIdx = nextWeatherIdx;
      addPopup(w * 0.5, h * 0.30, "WEATHER SHIFT: " + WEATHER_STAGES[nextWeatherIdx].label, "#7dd3fc");
    }

    triggerCommandSequence(now);
    launchCycleReconScout(false);

    if (
      !gridState.belleIsleBeacon &&
      !gridState.wakanTransitionSequence &&
      gridState.miles >= gridState.nextDockMiles
    ) {
      gridState.nextDockMiles = gridState.miles + GRID_CONFIG.dockRepeatMiles;
      spawnBelleIsleBeacon(primaryCanvas);
    }

    const px = gridState.smoothCarX !== null ? gridState.smoothCarX : w * 0.5;
    const py = h * 0.80;
    const isHoveringHigh = gridState.hoverAltitude > 10 || gridState.rescueFlightActive;
    const wingBikesActive = now < gridState.wingBikesUntil;

    if (gridState.belleIsleBeacon) {
      const bcn = gridState.belleIsleBeacon;
      bcn.y += bcn.vy * Math.max(0.85, speedRatio * 0.8);
      if (Math.hypot(bcn.x - px, bcn.y - py) < bcn.r + 14) {
        triggerWakanTrenchTransition(px, py);
      } else if (bcn.y > h + 50) {
        gridState.belleIsleBeacon = null;
      }
    }

    if (gridState.scoutCycle) {
      const sc = gridState.scoutCycle;
      sc.pingPhase += dtSec * 8;
      if (sc.combatMode && sc.combatTimer > 0) {
        sc.combatTimer -= dtSec;
        const escortLane = (gridState.currentLane + 1) % getLaneCount();
        sc.laneIdx = escortLane;
        const goalScY = h * 0.56;
        sc.y += (goalScY - sc.y) * Math.min(1, dtSec * 4.5);
        sc.x = getLaneX(primaryCanvas, sc.laneIdx, sc.y);
        sc.fireCd -= dtSec;
        if (sc.fireCd <= 0) {
          sc.fireCd = 0.52;
          gridState.projectiles.push({ x: sc.x, y: sc.y - 24, vx: 0, vy: -9.6, dmg: 1, color: "#00f5d4" });
        }
        if (sc.combatTimer <= 0) sc.combatMode = false;
      } else {
        sc.y += sc.vy;
        sc.x = getLaneX(primaryCanvas, sc.laneIdx, sc.y);
      }

      for (let eIdx = gridState.empZones.length - 1; eIdx >= 0; eIdx--) {
        if (Math.hypot(gridState.empZones[eIdx].x - sc.x, gridState.empZones[eIdx].y - sc.y) < 46) {
          addSparks(gridState.empZones[eIdx].x, gridState.empZones[eIdx].y, "#00f5d4", 8);
          gridState.empZones.splice(eIdx, 1);
        }
      }
      if (sc.y < -50) gridState.scoutCycle = null;
    }

    if (gridState.rescueBeam) {
      gridState.rescueBeam.life -= dtSec * 1.1;
      if (gridState.rescueBeam.life <= 0) gridState.rescueBeam = null;
    }

    for (let bIdx = gridState.electricBeams.length - 1; bIdx >= 0; bIdx--) {
      gridState.electricBeams[bIdx].life -= dtSec;
      if (gridState.electricBeams[bIdx].life <= 0) gridState.electricBeams.splice(bIdx, 1);
    }
    for (let lIdx = gridState.helixLasers.length - 1; lIdx >= 0; lIdx--) {
      gridState.helixLasers[lIdx].life -= dtSec;
      if (gridState.helixLasers[lIdx].life <= 0) gridState.helixLasers.splice(lIdx, 1);
    }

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
        r: 9
      });
    }

    if (!gridState.tankActive && !gridState.tankDefeated && gridState.streetKills >= GRID_CONFIG.streetKillsForTank && gridState.miles >= GRID_CONFIG.tankMinMiles) {
      gridState.tankActive = true;
      gridState.tank = {
        x: w * 0.5,
        y: 92,
        hp: 14,
        maxHp: 14,
        fireCd: 1.9,
        phase: 0
      };
      announceRadio("WAKAN (TRENCH): 'Ouroboros Twin-Cannon Tank blocking the avenue—take it down!'", true);
      addPopup(w * 0.5, 58, "⚠ TWIN-CANNON TANK ROADBLOCK!", "#4ade80");
    }

    if (gridState.tankDefeated && !gridState.bossActive && (!gridState.boss || gridState.boss.hp > 0)) {
      gridState.bossActive = true;
      gridState.boss = {
        x: w * 0.5,
        y: 96,
        hp: 22,
        maxHp: 22,
        missileCd: 2.2,
        laserCd: 3.6,
        laserTelegraph: 0,
        laserActive: 0,
        laserLaneX: w * 0.5,
        laserHitDone: false,
        phase: 0
      };
      announceRadio("WAKAN (TRENCH): 'TANK DOWN—IRONCLAD hitting the road! Watch his arm cannons!'", true);
      addPopup(w * 0.5, 62, "⚠ TANK CLEARED — IRONCLAD ON ROAD!", "#f59e0b");
    }

    const totalTraffic = gridState.cars.length + gridState.trucks.length + gridState.syndicateUnits.length;
    const spawnInterval = Math.max(620, GRID_CONFIG.hazardSpawnMs / Math.max(0.75, speedRatio * 0.85));
    if (now - gridState.lastHazardSpawnAt > spawnInterval && totalTraffic < (freeway ? 6 : 5)) {
      gridState.lastHazardSpawnAt = now;
      const laneIdx = Math.floor(Math.random() * getLaneCount());
      const roll = Math.random();
      const closingTruckSpeed = Math.max(5.8, 4.95 * speedRatio + 1.15);

      if (gridState.miles < GRID_CONFIG.combatStartMiles) {
        if (roll < 0.54) {
          gridState.trucks.push({
            laneIdx: laneIdx,
            x: getLaneX(primaryCanvas, laneIdx, -28),
            y: -28,
            vy: closingTruckSpeed,
            huntCooldown: 0.35,
            charging: true,
            facing: "front",
            hp: 2,
            fireCd: 99
          });
        } else {
          const chaseFromBehind = Math.random() < 0.55;
          gridState.cars.push({
            laneIdx: laneIdx,
            x: getLaneX(primaryCanvas, laneIdx, chaseFromBehind ? h + 30 : -24),
            y: chaseFromBehind ? h + 30 : -24,
            vy: chaseFromBehind ? -3.45 : 3.65 * speedRatio,
            chaseFromBehind: chaseFromBehind,
            ramTimer: 0.95,
            facing: "front",
            fireCd: 99
          });
        }
      } else if (roll < 0.34) {
        const chaseFromBehind = Math.random() < 0.5;
        gridState.cars.push({
          laneIdx: laneIdx,
          x: getLaneX(primaryCanvas, laneIdx, chaseFromBehind ? h + 30 : -24),
          y: chaseFromBehind ? h + 30 : -24,
          vy: chaseFromBehind ? -3.55 : 3.75 * speedRatio,
          chaseFromBehind: chaseFromBehind,
          ramTimer: 0.85,
          facing: "front",
          fireCd: 1.8 + Math.random() * 0.7
        });
      } else if (roll < 0.64) {
        gridState.trucks.push({
          laneIdx: laneIdx,
          x: getLaneX(primaryCanvas, laneIdx, -28),
          y: -28,
          vy: closingTruckSpeed * 1.06,
          huntCooldown: 0.30,
          charging: true,
          facing: "front",
          hp: 2,
          fireCd: 1.85 + Math.random() * 0.7
        });
      } else if (gridState.miles >= GRID_CONFIG.heavyUnitStartMiles) {
        spawnSyndicateHeavyUnit(primaryCanvas);
      } else {
        const chaseFromBehind = Math.random() < 0.5;
        gridState.cars.push({
          laneIdx: laneIdx,
          x: getLaneX(primaryCanvas, laneIdx, chaseFromBehind ? h + 30 : -24),
          y: chaseFromBehind ? h + 30 : -24,
          vy: chaseFromBehind ? -3.55 : 3.75 * speedRatio,
          chaseFromBehind: chaseFromBehind,
          ramTimer: 0.85,
          facing: "front",
          fireCd: 1.8 + Math.random() * 0.7
        });
      }
    }

    const heliInterval = gridState.hoverActive ? Math.round(GRID_CONFIG.heliSpawnMs * 0.72) : GRID_CONFIG.heliSpawnMs;
    if (gridState.miles >= GRID_CONFIG.heliStartMiles && now - gridState.lastHeliSpawnAt > heliInterval && gridState.helicopters.length < (gridState.hoverActive ? 2 : 1) && !gridState.bossActive) {
      gridState.lastHeliSpawnAt = now;
      spawnAttackHelicopter(primaryCanvas);
    }

    for (let i = gridState.orbs.length - 1; i >= 0; i--) {
      const orb = gridState.orbs[i];
      orb.y += orb.vy;
      orb.x = getLaneX(primaryCanvas, orb.laneIdx, orb.y);
      if (orb.y > h + 30) {
        gridState.orbs.splice(i, 1);
        continue;
      }
      const grabDist = wingBikesActive ? orb.r + 74 : orb.r + 32;
      if (Math.hypot(orb.x - px, orb.y - py) <= grabDist) {
        const spec = ORB_SPECS[orb.key] || ORB_SPECS.yellow;
        if (!campaignsActive) collectOrb(orb.key);
        addSparks(orb.x, orb.y, spec.fill, 8);
        addPopup(orb.x, orb.y - 14, "+" + spec.pts + " " + spec.label.toUpperCase(), spec.fill);
        gridState.orbs.splice(i, 1);
      }
    }

    for (let cIdx = gridState.cars.length - 1; cIdx >= 0; cIdx--) {
      const car = gridState.cars[cIdx];
      if (car.chaseFromBehind) {
        if (car.y > py + 6) {
          car.y += car.vy;
          if (Math.abs(car.y - py) < 130) {
            car.laneIdx = gridState.currentLane;
          }
          const goalRearX = getLaneX(primaryCanvas, car.laneIdx, car.y);
          car.x += (goalRearX - car.x) * Math.min(1, dtSec * 6.5);
        } else {
          car.chaseFromBehind = false;
          car.vy = 2.1 * speedRatio;
        }
      } else {
        car.y += car.vy;
        if (car.ramTimer && car.ramTimer > 0) {
          car.ramTimer -= dtSec;
          if (car.ramTimer <= 0 && Math.abs(car.y - py) < 155) {
            car.laneIdx = gridState.currentLane;
          }
        }
        const goalCarX = getLaneX(primaryCanvas, car.laneIdx, car.y);
        car.x += (goalCarX - car.x) * Math.min(1, dtSec * 5.6);
      }

      if (gridState.miles >= GRID_CONFIG.combatStartMiles && typeof car.fireCd === "number") {
        car.fireCd -= dtSec;
        if (car.fireCd <= 0 && car.y > 30 && car.y < h - 20) {
          car.fireCd = 2.05;
          const ang = Math.atan2(py - car.y, px - car.x);
          gridState.enemyShots.push({
            x: car.x,
            y: car.y + (car.y < py ? 24 : -24),
            vx: Math.cos(ang) * 3.9,
            vy: Math.sin(ang) * 3.9,
            color: "#fb7185",
            source: "car",
            srcX: car.x,
            srcY: car.y
          });
        }
      }

      const wingHit = wingBikesActive && Math.abs(car.y - (py - 18)) < 36 && Math.abs(car.x - px) < 88;
      if ((!isHoveringHigh && Math.hypot(car.x - px, car.y - py) < 38 && (now < gridState.domeUntil || isTurbo || gridState.preferredRig === "semi")) || wingHit) {
        addSparks(car.x, car.y, "#38bdf8", 12);
        addPopup(car.x, car.y - 14, wingHit ? "WING-BIKE SWEEP +120" : (isTurbo ? "300 MPH SMASH +120" : "DOME REPEL +100"), "#7dd3fc");
        if (now < gridState.domeUntil && car.y >= py - 10) {
          launchRearHeatSeekers(px, py, 2);
        }
        gridState.cars.splice(cIdx, 1);
        gridState.streetKills += 1;
        if (!campaignsActive) awardRewards(120, 5);
        continue;
      }

      if (!isHoveringHigh && Math.hypot(car.x - px, car.y - py) < 36) {
        applyPlayerCollisionDamage(14, px, py, car, now, car.chaseFromBehind ? "💥 REAR TAILGATE -14%!" : "💥 SYNDICATE RAM -14%!");
        continue;
      }

      if (car.y > h + 75 || car.y < -90) gridState.cars.splice(cIdx, 1);
    }

    for (let tIdx = gridState.trucks.length - 1; tIdx >= 0; tIdx--) {
      const trk = gridState.trucks[tIdx];
      const closingVy = Math.max(5.8, 4.95 * speedRatio + 1.15);
      trk.y += closingVy;
      if (trk.huntCooldown > 0) {
        trk.huntCooldown -= dtSec;
      } else if (trk.y > 24 && trk.y < py - 45) {
        trk.laneIdx = gridState.currentLane;
      }
      const goalTrkX = getLaneX(primaryCanvas, trk.laneIdx, trk.y);
      trk.x += (goalTrkX - trk.x) * Math.min(1, dtSec * 6.8);

      if (gridState.miles >= GRID_CONFIG.combatStartMiles && typeof trk.fireCd === "number") {
        trk.fireCd -= dtSec;
        if (trk.fireCd <= 0 && trk.y > 30 && trk.y < py - 55) {
          trk.fireCd = 2.1;
          gridState.enemyShots.push({
            x: trk.x,
            y: trk.y + 32,
            vx: 0,
            vy: 4.5,
            color: "#f97316",
            source: "truck",
            srcX: trk.x,
            srcY: trk.y
          });
        }
      }

      if (!isHoveringHigh && Math.hypot(trk.x - px, trk.y - py) < 42 && (now < gridState.domeUntil || gridState.preferredRig === "semi")) {
        addSparks(trk.x, trk.y, "#38bdf8", 14);
        addPopup(trk.x, trk.y - 16, "DOME COUNTER +160", "#7dd3fc");
        gridState.trucks.splice(tIdx, 1);
        gridState.streetKills += 1;
        if (!campaignsActive) awardRewards(160, 8);
        continue;
      }

      if (!isHoveringHigh && Math.hypot(trk.x - px, trk.y - py) < 40) {
        applyPlayerCollisionDamage(22, px, py, trk, now, "💥 TRUCK IMPACT -22%!");
        continue;
      }

      if (trk.y > h + 75) gridState.trucks.splice(tIdx, 1);
    }

    for (let uIdx = gridState.syndicateUnits.length - 1; uIdx >= 0; uIdx--) {
      const u = gridState.syndicateUnits[uIdx];
      u.y += u.vy * Math.max(1.05, speedRatio * 0.96);
      u.x = getLaneX(primaryCanvas, u.laneIdx, u.y);

      if (u.kind === "emp_van") {
        u.dropCd -= dtSec;
        if (u.dropCd <= 0 && u.y > 40 && u.y < h * 0.55) {
          u.dropCd = 2.5;
          gridState.empZones.push({
            laneIdx: u.laneIdx,
            x: u.x,
            y: u.y + 34,
            vy: 2.4 * speedRatio,
            r: 22
          });
        }
      }

      const hitRadius = u.kind === "semi_blockade" ? 48 : 36;
      if (!isHoveringHigh && Math.hypot(u.x - px, u.y - py) < hitRadius) {
        if (now < gridState.domeUntil || gridState.preferredRig === "semi") {
          engineAudio.playBoom(1.0);
          triggerMicroShake(220, 3.6, now);
          addSparks(u.x, u.y, "#fde047", 16);
          addPopup(u.x, u.y - 18, "BLOCKADE SHATTERED +" + u.pts, "#fde047");
          gridState.syndicateUnits.splice(uIdx, 1);
          gridState.streetKills += 1;
          if (!campaignsActive) awardRewards(u.pts, u.ore);
          continue;
        } else {
          applyPlayerCollisionDamage(24, px, py, u, now, "💥 BLOCKADE CRASH -24%!");
          continue;
        }
      }

      if (u.y > h + 90) gridState.syndicateUnits.splice(uIdx, 1);
    }

    for (let eIdx = gridState.empZones.length - 1; eIdx >= 0; eIdx--) {
      const ez = gridState.empZones[eIdx];
      ez.y += ez.vy;
      ez.x = getLaneX(primaryCanvas, ez.laneIdx, ez.y);
      if (!isHoveringHigh && Math.hypot(ez.x - px, ez.y - py) < ez.r + 18) {
        if (now >= gridState.domeUntil) {
          gridState.speedMph = Math.max(40, gridState.speedMph - 80);
          addPopup(px, py - 24, "⚡ EMP SLOWDOWN!", "#c084fc");
        }
        gridState.empZones.splice(eIdx, 1);
        continue;
      }
      if (ez.y > h + 40) gridState.empZones.splice(eIdx, 1);
    }

    for (let hIdx = gridState.helicopters.length - 1; hIdx >= 0; hIdx--) {
      const hl = gridState.helicopters[hIdx];
      hl.life -= dtSec;
      hl.swayPhase += dtSec * 2.1;
      hl.y += (hl.targetY - hl.y) * Math.min(1, dtSec * 3.5);
      hl.x = w * 0.5 + Math.sin(hl.swayPhase + hIdx) * (w * 0.34);

      hl.fireCd -= dtSec;
      if (hl.fireCd <= 0 && hl.life > 1.5) {
        hl.fireCd = 2.0;
        const ang = Math.atan2(py - hl.y, px - hl.x);
        engineAudio.playMissileLaunch();
        gridState.enemyShots.push({
          x: hl.x,
          y: hl.y + 24,
          vx: Math.cos(ang) * 4.2,
          vy: Math.sin(ang) * 4.2,
          color: "#fb7185",
          source: "heli",
          srcX: hl.x,
          srcY: hl.y
        });
      }

      if (hl.life <= 0) gridState.helicopters.splice(hIdx, 1);
    }

    if (gridState.tankActive && gridState.tank && !gridState.tankDefeated) {
      const tk = gridState.tank;
      tk.phase += dtSec * 1.3;
      tk.x = w * 0.5 + Math.sin(tk.phase) * (w * 0.24);
      tk.fireCd -= dtSec;
      if (tk.fireCd <= 0) {
        tk.fireCd = 2.1;
        const ang = Math.atan2(py - (tk.y + 34), px - tk.x);
        engineAudio.playMissileLaunch();
        [-0.14, 0.14].forEach(function (off) {
          gridState.enemyShots.push({
            x: tk.x + off * 90,
            y: tk.y + 34,
            vx: Math.cos(ang + off) * 4.1,
            vy: Math.sin(ang + off) * 4.1,
            color: "#4ade80",
            isMissile: true,
            source: "tank",
            srcX: tk.x,
            srcY: tk.y
          });
        });
      }
    }

    if (gridState.bossActive && gridState.boss) {
      const b = gridState.boss;
      b.phase += dtSec * 1.65;
      b.x = w * 0.5 + Math.sin(b.phase) * (w * 0.28);

      b.missileCd -= dtSec;
      if (b.missileCd <= 0) {
        b.missileCd = 2.4;
        engineAudio.playMissileLaunch();
        const baseAng = Math.atan2(py - (b.y + 24), px - b.x);
        const offsets = [-0.26, -0.09, 0.09, 0.26];
        offsets.forEach(function (off, idx) {
          const armX = idx < 2 ? b.x - 42 : b.x + 42;
          const ang = baseAng + off;
          gridState.enemyShots.push({
            x: armX,
            y: b.y + 20,
            vx: Math.cos(ang) * 4.5,
            vy: Math.sin(ang) * 4.5,
            color: "#ef4444",
            isMissile: true,
            source: "boss",
            srcX: b.x,
            srcY: b.y
          });
        });
      }

      if (b.laserTelegraph > 0) {
        b.laserTelegraph -= dtSec;
        if (b.laserTelegraph <= 0) {
          b.laserActive = 0.35;
          b.laserHitDone = false;
        }
      } else if (b.laserActive > 0) {
        b.laserActive -= dtSec;
        if (!b.laserHitDone && Math.abs(px - b.laserLaneX) < 34) {
          b.laserHitDone = true;
          if (now < gridState.domeUntil) {
            fireElectricCounterBeam(px, py, b.x, b.y);
            b.hp -= 4;
            if (b.hp <= 0) {
              engineAudio.playBoom(1.2);
              triggerMicroShake(340, 5.2, now);
              addSparks(b.x, b.y, "#fde047", 28);
              addPopup(b.x, b.y - 22, "🏆 IRONCLAD VAPORIZED +750!", "#fde047");
              gridState.bossActive = false;
              gridState.boss = null;
              gridState.tankDefeated = false;
              gridState.streetKills = 0;
              if (!campaignsActive) awardRewards(750, 35);
            }
          } else {
            applyPlayerCollisionDamage(25, px, py, null, now, "⚠ IRONCLAD TWIN LASER -25%!");
          }
        }
      } else {
        b.laserCd -= dtSec;
        if (b.laserCd <= 0) {
          b.laserCd = 4.2;
          b.laserLaneX = px;
          b.laserTelegraph = 0.95;
        }
      }
    }

    for (let sIdx = gridState.enemyShots.length - 1; sIdx >= 0; sIdx--) {
      const es = gridState.enemyShots[sIdx];
      es.x += es.vx;
      es.y += es.vy;
      const distToCar = Math.hypot(es.x - px, es.y - py);

      if (distToCar < 34) {
        if (now < gridState.domeUntil) {
          gridState.domeCharge = Math.min(6, gridState.domeCharge + 1);
          gridState.domeRippleUntil = now + 260;
          engineAudio.playDomeAbsorbImpact(gridState.domeCharge);
          triggerMicroShake(180, 3.4, now);
          addSparks(es.x, es.y, "#38bdf8", 12);
          addPopup(px, py - 32, "💥 DOME ABSORB (" + gridState.domeCharge + "/3)", "#7dd3fc");
          launchRearHeatSeekers(px, py, 2);

          if (gridState.domeCharge >= 3) {
            gridState.domeCharge = 0;
            const targetX = gridState.boss ? gridState.boss.x : (gridState.tank ? gridState.tank.x : (es.srcX || px));
            const targetY = gridState.boss ? gridState.boss.y : (gridState.tank ? gridState.tank.y : (es.srcY || 60));
            fireElectricCounterBeam(px, py, targetX, targetY);
            if (gridState.tankActive && gridState.tank) {
              gridState.tank.hp -= 3;
              if (gridState.tank.hp <= 0) {
                engineAudio.playBoom(1.1);
                gridState.tankActive = false;
                gridState.tank = null;
                gridState.tankDefeated = true;
                addPopup(targetX, targetY - 18, "💥 TANK WRECKED +500!", "#4ade80");
                if (!campaignsActive) awardRewards(500, 22);
              }
            } else if (gridState.boss) {
              gridState.boss.hp -= 3;
              if (gridState.boss.hp <= 0) {
                engineAudio.playBoom(1.2);
                triggerMicroShake(340, 5.2, now);
                addSparks(gridState.boss.x, gridState.boss.y, "#fde047", 28);
                addPopup(gridState.boss.x, gridState.boss.y - 22, "🏆 IRONCLAD DESTROYED +750!", "#fde047");
                gridState.bossActive = false;
                gridState.boss = null;
                gridState.tankDefeated = false;
                gridState.streetKills = 0;
                if (!campaignsActive) awardRewards(750, 35);
              }
            }
          }
        } else {
          applyPlayerCollisionDamage(15, px, py, null, now, "💥 MISSILE IMPACT -15%!");
        }
        gridState.enemyShots.splice(sIdx, 1);
        continue;
      }

      if (!es.nearMissDone && Math.abs(es.y - py) < 16 && distToCar >= 34 && distToCar < 62) {
        es.nearMissDone = true;
        engineAudio.playBoom(0.55);
        triggerMicroShake(140, 2.2, now);
        addSparks(es.x, es.y, "#fb923c", 9);
      }

      if (es.y > h + 30 || es.x < -30 || es.x > w + 30) {
        gridState.enemyShots.splice(sIdx, 1);
      }
    }

    for (let pIdx = gridState.projectiles.length - 1; pIdx >= 0; pIdx--) {
      const pr = gridState.projectiles[pIdx];
      if (pr.homingRear) {
        const rearTgt = (pr.targetCar && gridState.cars.indexOf(pr.targetCar) !== -1)
          ? pr.targetCar
          : gridState.cars.find(function (c) { return c.y >= py - 16; });
        if (rearTgt) {
          const dx = rearTgt.x - pr.x;
          const dy = rearTgt.y - pr.y;
          pr.vx += Math.max(-0.85, Math.min(0.85, dx * 0.04));
          pr.vy += (dy > 0 ? 0.55 : -0.45);
        }
      } else if (pr.homing) {
        const tgt = gridState.helicopters[0] || gridState.syndicateUnits[0] || gridState.tank || gridState.boss;
        if (tgt) {
          const dx = tgt.x - pr.x;
          pr.vx += Math.max(-0.55, Math.min(0.55, dx * 0.02));
        }
      }
      pr.x += pr.vx;
      pr.y += pr.vy;
      if (pr.y < -35 || pr.y > h + 35) {
        gridState.projectiles.splice(pIdx, 1);
        continue;
      }

      let hit = false;

      for (let hIdx = gridState.helicopters.length - 1; hIdx >= 0; hIdx--) {
        const hl = gridState.helicopters[hIdx];
        if (Math.hypot(hl.x - pr.x, hl.y - pr.y) < 38) {
          hl.hp -= pr.dmg || 1;
          addSparks(pr.x, pr.y, "#fbbf24", 8);
          if (hl.hp <= 0) {
            engineAudio.playBoom(1.0);
            triggerMicroShake(240, 3.8, now);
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

      if (!hit && gridState.tankActive && gridState.tank) {
        const tk = gridState.tank;
        if (Math.hypot(tk.x - pr.x, tk.y - pr.y) < 54) {
          tk.hp -= pr.dmg || 1;
          addSparks(pr.x, pr.y, "#4ade80", 8);
          if (tk.hp <= 0) {
            engineAudio.playBoom(1.1);
            triggerMicroShake(300, 4.6, now);
            addSparks(tk.x, tk.y, "#4ade80", 24);
            addPopup(tk.x, tk.y - 20, "💥 TWIN-CANNON TANK DESTROYED +500!", "#4ade80");
            gridState.tankActive = false;
            gridState.tank = null;
            gridState.tankDefeated = true;
            if (!campaignsActive) awardRewards(500, 22);
          }
          hit = true;
        }
      }

      if (!hit && gridState.bossActive && gridState.boss) {
        const b = gridState.boss;
        if (Math.hypot(b.x - pr.x, b.y - pr.y) < 62) {
          b.hp -= pr.dmg || 1;
          addSparks(pr.x, pr.y, "#fb923c", 8);
          if (b.hp <= 0) {
            engineAudio.playBoom(1.2);
            triggerMicroShake(340, 5.2, now);
            addSparks(b.x, b.y, "#fde047", 28);
            addPopup(b.x, b.y - 22, "🏆 IRONCLAD SIEGE TANK DESTROYED +750!", "#fde047");
            gridState.bossActive = false;
            gridState.boss = null;
            gridState.tankDefeated = false;
            gridState.streetKills = 0;
            if (!campaignsActive) awardRewards(750, 35);
          }
          hit = true;
        }
      }

      if (!hit) {
        for (let uIdx = gridState.syndicateUnits.length - 1; uIdx >= 0; uIdx--) {
          const u = gridState.syndicateUnits[uIdx];
          if (Math.abs(u.x - pr.x) < u.w * 0.45 && Math.abs(u.y - pr.y) < u.h * 0.45) {
            u.hp -= pr.dmg || 1;
            addSparks(pr.x, pr.y, "#38bdf8", 8);
            if (u.hp <= 0) {
              engineAudio.playBoom(0.9);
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

      if (!hit) {
        for (let d = gridState.cars.length - 1; d >= 0; d--) {
          if (Math.hypot(gridState.cars[d].x - pr.x, gridState.cars[d].y - pr.y) < 34) {
            addSparks(gridState.cars[d].x, gridState.cars[d].y, "#38bdf8", 10);
            gridState.cars.splice(d, 1);
            gridState.streetKills += 1;
            if (!campaignsActive) awardRewards(130, 6);
            addPopup(pr.x, pr.y - 12, pr.homingRear ? "HEAT-SEEKER HIT +130" : "OUROBOROS CAR DOWN +130", "#7dd3fc");
            hit = true;
            break;
          }
        }
      }

      if (!hit) {
        for (let k = gridState.trucks.length - 1; k >= 0; k--) {
          const mt = gridState.trucks[k];
          if (Math.hypot(mt.x - pr.x, mt.y - pr.y) < 42) {
            mt.hp -= pr.dmg || 1;
            addSparks(pr.x, pr.y, "#fbbf24", 10);
            if (mt.hp <= 0) {
              gridState.streetKills += 1;
              if (!campaignsActive) awardRewards(240, 12);
              addPopup(mt.x, mt.y - 14, "SYNDICATE TRUCK BLASTED +240", "#fde047");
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

  function drawGoldenDoubleHelixIntro(ctx, w, h, now) {
    ctx.save();
    ctx.fillStyle = "rgba(4, 9, 20, 0.76)";
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.40;
    const radius = Math.min(72, Math.max(54, w * 0.18));

    const grad = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 1.45);
    grad.addColorStop(0, "rgba(253, 224, 71, 0.34)");
    grad.addColorStop(1, "rgba(253, 224, 71, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.45, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = "#081224";
    ctx.fill();
    ctx.clip();

    const spr = isReady(gridState.sprites.goldenTree) ? gridState.sprites.goldenTree : findDomGoldenTreeImage();
    if (spr) {
      const pulse = 1 + Math.sin(now * 0.004) * 0.03;
      const drawSize = radius * 1.92 * pulse;
      ctx.drawImage(spr, cx - drawSize * 0.5, cy - drawSize * 0.5, drawSize, drawSize);
    } else {
      const t = now * 0.004;
      for (let dy = -34; dy <= 34; dy += 3) {
        const wave = Math.sin(dy * 0.14 + t) * 12;
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(cx + wave, cy + dy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    ctx.strokeStyle = "#fbbf24";
    ctx.shadowColor = "#fde047";
    ctx.shadowBlur = 12;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    const step = Math.ceil(gridState.introTimer);
    const countLabel = step > 1 ? String(step - 1) : "GO";
    ctx.font = "900 32px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(4, 9, 20, 0.85)";
    ctx.strokeText(countLabel, cx, cy);
    ctx.fillStyle = "#fde047";
    ctx.fillText(countLabel, cx, cy);

    const subText = "DETROIT ’313 GRID — LAUNCH SEQUENCE";
    ctx.font = "800 10px system-ui, -apple-system, sans-serif";
    ctx.textBaseline = "middle";
    const subW = Math.min(w - 32, Math.max(210, ctx.measureText(subText).width + 24));
    const subY = cy + radius + 24;
    ctx.fillStyle = "rgba(8, 15, 29, 0.9)";
    ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(cx - subW * 0.5, subY - 11, subW, 22, 11);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#e2e8f0";
    ctx.fillText(subText, cx, subY + 0.5);
    ctx.restore();
  }

  function drawRearThreatChevrons(ctx, w, h, py, now) {
    const rearCars = gridState.cars.filter(function (c) { return c.y >= py - 10; });
    if (rearCars.length === 0) return;
    const pulse = 0.55 + Math.sin(now * 0.018) * 0.45;
    ctx.save();
    ctx.globalAlpha = pulse;
    rearCars.forEach(function (rc) {
      const cx = Math.max(22, Math.min(w - 22, rc.x));
      const baseY = h - 10;
      ctx.strokeStyle = "#ef4444";
      ctx.shadowColor = "#ef4444";
      ctx.shadowBlur = 10;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx - 10, baseY - 6);
      ctx.lineTo(cx, baseY + 2);
      ctx.lineTo(cx + 10, baseY - 6);
      ctx.stroke();

      ctx.font = "900 7.5px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fca5a5";
      ctx.fillText("REAR", cx, baseY - 11);
    });
    ctx.restore();
  }

  function drawBelleIsleBeaconAndSub(ctx, w, h, px, py) {
    if (gridState.belleIsleBeacon) {
      const bcn = gridState.belleIsleBeacon;
      ctx.save();
      ctx.strokeStyle = "#34d399";
      ctx.fillStyle = "rgba(52, 211, 153, 0.24)";
      ctx.shadowColor = "#34d399";
      ctx.shadowBlur = 14;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(bcn.x, bcn.y, bcn.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = "900 8px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#6ee7b7";
      ctx.fillText("WAKAN DOCK (OPTIONAL)", bcn.x, bcn.y - bcn.r - 6);
      ctx.restore();
    }

    if (gridState.wakanTransitionSequence) {
      const wt = gridState.wakanTransitionSequence;
      ctx.save();
      const waterGrad = ctx.createLinearGradient(w * 0.72, 0, w, 0);
      waterGrad.addColorStop(0, "rgba(14, 116, 144, 0)");
      waterGrad.addColorStop(1, "rgba(6, 182, 212, 0.42)");
      ctx.fillStyle = waterGrad;
      ctx.fillRect(w * 0.72, 0, w * 0.28, h);

      if (isReady(gridState.sprites.wakanSub)) {
        ctx.drawImage(gridState.sprites.wakanSub, wt.subX - 38, wt.subY - 24, 76, 48);
      } else {
        ctx.fillStyle = "#0f766e";
        ctx.strokeStyle = "#34d399";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(wt.subX, wt.subY, 34, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      ctx.strokeStyle = "#34d399";
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(wt.subX, wt.subY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  function drawDetroitSkylineParallax(ctx, w, h, hoverBlend) {
    const alpha = hoverBlend > 0.05 ? 0.34 * hoverBlend : 0.16;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#0ea5e9";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.2;

    const renCenX = w * 0.5 - 32;
    const towers = [
      { dx: 0, tw: 10, th: 54 },
      { dx: 12, tw: 11, th: 64 },
      { dx: 25, tw: 14, th: 88 },
      { dx: 41, tw: 11, th: 64 },
      { dx: 54, tw: 10, th: 54 }
    ];
    towers.forEach(function (t) {
      ctx.fillRect(renCenX + t.dx, 36, t.tw, t.th);
      ctx.strokeRect(renCenX + t.dx, 36, t.tw, t.th);
    });
    ctx.restore();
  }

  function drawAmbassadorBridgeElements(ctx, w, h, roadHalfW) {
    if (!isAmbassadorBridgeActive()) return;
    ctx.save();
    ctx.fillStyle = "rgba(14, 116, 144, 0.38)";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
    ctx.lineWidth = 2;
    const span = 128;
    const offY = (gridState.roadScrollPx % span);
    for (let y = offY - span; y < h + span; y += span) {
      const cx = w * 0.5 + getRoadCurveOffset(y, h);
      [-1, 1].forEach(function (side) {
        const edgeX = cx + side * roadHalfW;
        ctx.beginPath();
        ctx.moveTo(edgeX, y);
        ctx.quadraticCurveTo(edgeX + side * 14, y + span * 0.5, edgeX, y + span);
        ctx.stroke();
      });
    }
    ctx.restore();
  }

  function drawOverheadHighwaySign(ctx, w, h, freeway) {
    const sy = gridState.signScrollPx;
    if (sy < 65 || sy > h - 30) return;
    const signText = DETROIT_SIGNS[gridState.signIdx] || DETROIT_SIGNS[0];
    ctx.save();
    ctx.globalAlpha = 0.62;
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(14, sy);
    ctx.lineTo(w - 14, sy);
    ctx.stroke();

    const boxW = Math.min(230, w - 64);
    const boxX = (w - boxW) * 0.5;
    ctx.fillStyle = freeway ? "#064e3b" : "#1e293b";
    ctx.strokeStyle = freeway ? "#34d399" : "#fde047";
    ctx.lineWidth = 1.4;
    ctx.fillRect(boxX, sy - 9, boxW, 18);
    ctx.strokeRect(boxX, sy - 9, boxW, 18);

    ctx.font = "900 8px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(signText, w * 0.5, sy + 3);
    ctx.restore();
  }

  function drawCurvedRoadway(ctx, primaryCanvas, w, h, freeway, laneCount) {
    const steps = 16;
    const roadHalfW = w * (freeway ? 0.48 : 0.46);
    const weather = WEATHER_STAGES[gridState.weatherIdx] || WEATHER_STAGES[0];
    const hoverBlend = Math.min(1, gridState.hoverAltitude / 24);

    ctx.save();
    const cityBg = ctx.createLinearGradient(0, 0, 0, h);
    cityBg.addColorStop(0, hoverBlend > 0.35 ? "#061b3a" : weather.skyTop);
    cityBg.addColorStop(1, hoverBlend > 0.35 ? "#030b1a" : weather.skyBot);
    ctx.fillStyle = cityBg;
    ctx.fillRect(0, 0, w, h);

    drawAmbassadorBridgeElements(ctx, w, h, roadHalfW);
    drawDetroitSkylineParallax(ctx, w, h, hoverBlend);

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
    if (hoverBlend > 0.4) {
      roadGrad.addColorStop(0, "rgba(14, 58, 96, 0.72)");
      roadGrad.addColorStop(0.5, "rgba(10, 34, 66, 0.82)");
      roadGrad.addColorStop(1, "rgba(6, 20, 42, 0.90)");
    } else {
      roadGrad.addColorStop(0, weather.roadTop);
      roadGrad.addColorStop(1, weather.roadBot);
    }
    ctx.fillStyle = roadGrad;
    ctx.fill();

    if (!freeway && hoverBlend <= 0.35) {
      ctx.save();
      ctx.fillStyle = "rgba(226, 232, 240, 0.14)";
      const cwStep = 256;
      const cwY = (gridState.roadScrollPx % cwStep);
      const cx = w * 0.5 + getRoadCurveOffset(cwY, h);
      for (let bx = -roadHalfW + 18; bx < roadHalfW - 18; bx += 24) {
        ctx.fillRect(cx + bx, cwY, 12, 22);
      }
      ctx.restore();
    }

    if (hoverBlend > 0.15) {
      ctx.save();
      ctx.strokeStyle = "rgba(56, 189, 248, " + (0.28 * hoverBlend) + ")";
      ctx.lineWidth = 1.4;
      for (let gy = (gridState.roadScrollPx % 42); gy < h; gy += 42) {
        const cx = w * 0.5 + getRoadCurveOffset(gy, h);
        ctx.beginPath();
        ctx.moveTo(cx - roadHalfW, gy);
        ctx.lineTo(cx + roadHalfW, gy);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.shadowColor = hoverBlend > 0.4 ? "#00f5d4" : (freeway ? "#38bdf8" : "#fde047");
    ctx.shadowBlur = hoverBlend > 0.4 ? 14 : 10;
    ctx.strokeStyle = hoverBlend > 0.4 ? "#00f5d4" : (freeway ? "#38bdf8" : "#fde047");
    ctx.lineWidth = 3;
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
    ctx.shadowBlur = 0;

    ctx.strokeStyle = hoverBlend > 0.4 ? "rgba(56, 189, 248, 0.72)" : "rgba(254, 240, 138, 0.56)";
    ctx.lineWidth = 2;
    ctx.setLineDash([18, 16]);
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

    drawOverheadHighwaySign(ctx, w, h, freeway);
    ctx.restore();
  }

  function drawWeatherOverlay(ctx, w, h) {
    const weather = WEATHER_STAGES[gridState.weatherIdx] || WEATHER_STAGES[0];
    if (weather.hazeAlpha > 0) {
      ctx.save();
      ctx.fillStyle = "rgba(251, 146, 60, " + weather.hazeAlpha + ")";
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
    if (weather.rainCount > 0) {
      if (gridState.rainDrops.length < weather.rainCount) {
        while (gridState.rainDrops.length < weather.rainCount) {
          gridState.rainDrops.push({
            x: Math.random() * w,
            y: Math.random() * h,
            len: 11 + Math.random() * 11,
            spd: 12 + Math.random() * 6
          });
        }
      }
      ctx.save();
      ctx.strokeStyle = "rgba(125, 211, 252, 0.48)";
      ctx.lineWidth = 1.2;
      for (let r = 0; r < gridState.rainDrops.length; r++) {
        const drop = gridState.rainDrops[r];
        drop.x -= 1.8;
        drop.y += drop.spd;
        if (drop.y > h) { drop.y = -12; drop.x = Math.random() * w; }
        if (drop.x < 0) drop.x += w;
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x - 2.2, drop.y + drop.len);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawSingleActivePlayerRig(ctx, px, py, auraSpec, isTurbo, isBraking) {
    const alt = gridState.hoverAltitude;
    const isHover = gridState.hoverActive || alt > 2 || gridState.rescueFlightActive;
    const vibeMag = isTurbo ? 2.2 : (gridState.speedMph > 200 ? 1.1 : 0.35);
    const vx = px + (Math.random() * 2 - 1) * vibeMag;
    const vy = py - alt * 0.65 + (Math.random() * 2 - 1) * (vibeMag * 0.6);

    if (alt > 1) {
      ctx.save();
      ctx.fillStyle = "rgba(2, 6, 16, 0.62)";
      ctx.beginPath();
      ctx.ellipse(px + alt * 0.28, py + alt * 0.55 + 16, 30, 38, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.strokeStyle = gridState.rescueFlightActive ? "#c084fc" : (isHover ? "#00f5d4" : (isTurbo ? "#fde047" : auraSpec.glow));
    ctx.shadowColor = gridState.rescueFlightActive ? "#c084fc" : (isHover ? "#00f5d4" : (isTurbo ? "#fde047" : auraSpec.glow));
    ctx.shadowBlur = isHover || isTurbo ? 20 : 14;
    ctx.lineWidth = auraSpec.tier >= 5 ? 3.2 : 2.6;
    ctx.beginPath();
    ctx.ellipse(vx, vy, isHover ? 40 : 35, isHover ? 52 : 47, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (auraSpec.tier >= 4) {
      ctx.strokeStyle = auraSpec.rim;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(vx, vy, 41, 53, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    if (gridState.rescueFlightActive) {
      if (isReady(gridState.sprites.zokitoStar)) {
        drawVehicleWithFallback(ctx, gridState.sprites.zokitoStar, vx, vy, 86, 86, "car", false);
      } else {
        ctx.save();
        ctx.fillStyle = "#7e22ce";
        ctx.strokeStyle = "#e879f9";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(vx, vy - 44);
        ctx.lineTo(vx + 36, vy + 22);
        ctx.lineTo(vx + 12, vy + 36);
        ctx.lineTo(vx - 12, vy + 36);
        ctx.lineTo(vx - 36, vy + 22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      return;
    }

    if (isHover) {
      ctx.save();
      ctx.fillStyle = "rgba(0, 245, 212, 0.72)";
      ctx.shadowColor = "#00f5d4";
      ctx.shadowBlur = 12;
      [-26, 26].forEach(function (sx) {
        [-18, 18].forEach(function (sy) {
          ctx.beginPath();
          ctx.ellipse(vx + sx, vy + sy, 5, 9, 0, 0, Math.PI * 2);
          ctx.fill();
        });
      });
      ctx.restore();
    }

    if (isBraking) {
      ctx.save();
      ctx.fillStyle = "#ef4444";
      ctx.shadowColor = "#ef4444";
      ctx.shadowBlur = 12;
      ctx.fillRect(vx - 18, vy + 36, 12, 5);
      ctx.fillRect(vx + 6, vy + 36, 12, 5);
      ctx.restore();
    } else if (gridState.gasHeld || isTurbo || isHover) {
      ctx.save();
      ctx.fillStyle = isHover ? "#00f5d4" : (isTurbo ? "#38bdf8" : "#f59e0b");
      const flameLen = isTurbo ? 26 + Math.random() * 14 : 14 + Math.random() * 6;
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

    if (isHover && isReady(gridState.sprites.helixHover)) {
      drawVehicleWithFallback(ctx, gridState.sprites.helixHover, vx, vy, 78, 102, "car", false);
      return;
    }

    const rig = gridState.preferredRig;
    const tacSheet = gridState.sprites.tacticalVehicleSheet;
    if (rig === "cycle" && isReady(gridState.sprites.cycleHelix)) {
      drawVehicleWithFallback(ctx, gridState.sprites.cycleHelix, vx, vy, GRID_CONFIG.cycleSize, GRID_CONFIG.cycleSize, "car", false);
      return;
    }
    if (rig === "semi" && isReady(tacSheet)) {
      const cw = tacSheet.naturalWidth / 7;
      const ch = tacSheet.naturalHeight / 3;
      ctx.save();
      ctx.translate(vx, vy);
      ctx.rotate(Math.PI);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(tacSheet, 0, 2 * ch, cw, ch, -40, -50, 80, 100);
      ctx.restore();
      return;
    }
    const carSpr = isReady(gridState.sprites.helixCar) ? gridState.sprites.helixCar : gridState.sprites.helixSuv;
    drawVehicleWithFallback(ctx, carSpr, vx, vy, isHover ? 76 : 70, isHover ? 100 : 94, "car", false);
  }

  function wrapFloatingText(ctx, text, x, y, maxW, lineH) {
    const words = String(text || "").split(" ");
    let line = "";
    let curY = y;
    for (let i = 0; i < words.length; i++) {
      const test = line + words[i] + " ";
      if (ctx.measureText(test).width > maxW && i > 0) {
        ctx.fillText(line.trim(), x, curY);
        line = words[i] + " ";
        curY += lineH;
      } else {
        line = test;
      }
    }
    ctx.fillText(line.trim(), x, curY);
  }

  function drawBannerlessTopTelemetryAndRadio(ctx, w, auraSpec) {
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.95)";
    ctx.shadowBlur = 5;
    ctx.textBaseline = "top";
    ctx.font = "900 10.5px system-ui, -apple-system, sans-serif";

    ctx.fillStyle = "#e2e8f0";
    ctx.textAlign = "left";
    ctx.fillText(
      "T" + auraSpec.tier + " • LAP " + gridState.lap + "/" + GRID_CONFIG.totalLaps + " • " + gridState.miles.toFixed(1) + "MI • " + Math.round(gridState.speedMph) + " MPH",
      10,
      8
    );

    ctx.fillStyle = gridState.hull > 35 ? "#38bdf8" : "#ef4444";
    ctx.textAlign = "center";
    ctx.fillText("HULL " + Math.round(gridState.hull) + "%", w * 0.63, 8);

    const domeActive = Date.now() < gridState.domeUntil;
    ctx.fillStyle = domeActive ? "#00f5d4" : auraSpec.rim;
    ctx.textAlign = "right";
    ctx.fillText(domeActive ? "DOME " + gridState.domeCharge + "/3" : "AURA " + Math.round(gridState.auraEnergy) + "%", w - 10, 8);

    if (gridState.wakanTransitionSequence) {
      const wt = gridState.wakanTransitionSequence;
      const pct = Math.max(0, Math.min(1, 1 - wt.timer / wt.maxTimer));
      const bw = Math.min(230, w * 0.65);
      const bx = (w - bw) * 0.5;
      ctx.fillStyle = "rgba(15, 23, 42, 0.7)";
      ctx.fillRect(bx, 24, bw, 6);
      ctx.fillStyle = "#34d399";
      ctx.fillRect(bx, 24, bw * pct, 6);
      ctx.fillStyle = "#a7f3d0";
      ctx.textAlign = "center";
      ctx.font = "800 9.5px system-ui, sans-serif";
      ctx.fillText("BELLE ISLE DOCK • WAKAN SUB HANDOFF " + Math.floor(pct * 100) + "%", w * 0.5, 33);
    } else if (gridState.rescueFlightActive) {
      const pct = Math.max(0, Math.min(1, 1 - gridState.rebuildTimer / GRID_CONFIG.rebuildDurationSec));
      const bw = Math.min(230, w * 0.65);
      const bx = (w - bw) * 0.5;
      ctx.fillStyle = "rgba(15, 23, 42, 0.7)";
      ctx.fillRect(bx, 24, bw, 6);
      ctx.fillStyle = "#c084fc";
      ctx.fillRect(bx, 24, bw * pct, 6);
      ctx.fillStyle = "#f3e8ff";
      ctx.textAlign = "center";
      ctx.font = "800 9.5px system-ui, sans-serif";
      ctx.fillText("ZOKITO INTERCEPTOR • NANOBOT REBUILD " + Math.floor(pct * 100) + "%", w * 0.5, 33);
    }

    if (gridState.activeRadio) {
      const r = gridState.activeRadio;
      const alpha = Math.min(1, r.timer * 2.2, (r.maxTimer - r.timer + 0.25) * 3.2);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.textAlign = "center";
      const baseY = (gridState.rescueFlightActive || gridState.wakanTransitionSequence) ? 48 : 26;

      ctx.font = "900 10px system-ui, -apple-system, sans-serif";
      ctx.fillStyle = r.color;
      ctx.fillText(r.speaker, w * 0.5, baseY);

      ctx.font = "700 11px system-ui, -apple-system, sans-serif";
      ctx.fillStyle = "#f8fafc";
      wrapFloatingText(ctx, r.text, w * 0.5, baseY + 13, w - 28, 14);
    }

    ctx.restore();
  }

  function render313Overlay(ctx, primaryCanvas, now) {
    if (!ctx || !primaryCanvas) return;
    const w = primaryCanvas.width || 380;
    const h = primaryCanvas.height || 520;
    ctx.clearRect(0, 0, w, h);

    if (isRunBreached()) {
      engineAudio.updateRpm(0, false, false, false, gridState.preferredRig, false);
      return;
    }

    const freeway = isFreewayActive();
    const laneCount = getLaneCount();
    const isTurbo = now < gridState.turboUntil || gridState.turboHeld;
    const isBraking = gridState.brakeHeld || (gridState.leftHeld && gridState.rightHeld);
    const py = h * 0.80;

    const maxLane = laneCount - 1;
    gridState.currentLane = Math.max(0, Math.min(maxLane, gridState.currentLane));
    const goalX = getLaneX(primaryCanvas, gridState.currentLane, py);
    const rigSpec = RIG_OPTIONS.find(function (r) { return r.id === gridState.preferredRig; }) || RIG_OPTIONS[0];
    if (gridState.smoothCarX === null) gridState.smoothCarX = goalX;
    gridState.smoothCarX += (goalX - gridState.smoothCarX) * (gridState.hoverActive || gridState.rescueFlightActive ? 0.44 : rigSpec.handling);
    if (Math.abs(goalX - gridState.smoothCarX) < 0.75) gridState.smoothCarX = goalX;
    syncPlayerCoordinates(gridState.smoothCarX, gridState.currentLane);

    updateGridEntities(primaryCanvas, w, h, now);

    ctx.save();

    if (now < gridState.shakeUntil) {
      const rem = Math.max(0.15, (gridState.shakeUntil - now) / 260);
      const mag = gridState.shakeMag * Math.min(1, rem);
      ctx.translate((Math.random() * 2 - 1) * mag, (Math.random() * 2 - 1) * mag);
    }

    drawCurvedRoadway(ctx, primaryCanvas, w, h, freeway, laneCount);

    if (isTurbo || gridState.speedMph >= 230) {
      ctx.save();
      ctx.strokeStyle = isTurbo ? "rgba(56, 189, 248, 0.45)" : "rgba(253, 224, 71, 0.3)";
      ctx.lineWidth = 2.2;
      for (let s = 0; s < 8; s++) {
        const sx = s % 2 === 0 ? 8 + (s * 4) : w - 8 - (s * 4);
        const sy = ((gridState.roadScrollPx * 2.4 + s * 65) % h);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, sy + 38);
        ctx.stroke();
      }
      ctx.restore();
    }

    gridState.empZones.forEach(function (ez) {
      ctx.save();
      ctx.strokeStyle = "#c084fc";
      ctx.fillStyle = "rgba(192, 132, 252, 0.25)";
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
      ctx.shadowBlur = 12;
      ctx.fillStyle = spec.fill;
      ctx.strokeStyle = spec.stroke;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    gridState.cars.forEach(function (car) {
      const spr = car.facing === "front" ? gridState.sprites.carFront : gridState.sprites.carRear;
      drawVehicleWithFallback(ctx, spr, car.x, car.y, GRID_CONFIG.carW, GRID_CONFIG.carH, "car", false);
      if (car.chaseFromBehind) {
        ctx.save();
        ctx.strokeStyle = "rgba(239, 68, 68, 0.65)";
        ctx.lineWidth = 1.8;
        ctx.strokeRect(car.x - GRID_CONFIG.carW * 0.44, car.y - GRID_CONFIG.carH * 0.44, GRID_CONFIG.carW * 0.88, GRID_CONFIG.carH * 0.88);
        ctx.restore();
      }
    });

    gridState.trucks.forEach(function (trk) {
      const spr = trk.facing === "front" ? gridState.sprites.truckFront : gridState.sprites.truckRear;
      drawVehicleWithFallback(ctx, spr, trk.x, trk.y, GRID_CONFIG.truckW, GRID_CONFIG.truckH, "truck", true);
      ctx.save();
      ctx.strokeStyle = "rgba(239, 68, 68, 0.72)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(trk.x - 14, trk.y + GRID_CONFIG.truckH * 0.46);
      ctx.lineTo(trk.x - 14, trk.y + GRID_CONFIG.truckH * 0.46 + 15);
      ctx.moveTo(trk.x + 14, trk.y + GRID_CONFIG.truckH * 0.46);
      ctx.lineTo(trk.x + 14, trk.y + GRID_CONFIG.truckH * 0.46 + 15);
      ctx.stroke();

      ctx.fillStyle = "#fef08a";
      ctx.shadowColor = "#ef4444";
      ctx.shadowBlur = 14;
      ctx.fillRect(trk.x - 18, trk.y + GRID_CONFIG.truckH * 0.42, 7, 5);
      ctx.fillRect(trk.x + 11, trk.y + GRID_CONFIG.truckH * 0.42, 7, 5);
      ctx.restore();
    });

    gridState.syndicateUnits.forEach(function (u) {
      if (!drawFleetCellVertical(ctx, u.sheetCol, u.sheetRow, u.x, u.y, u.w, u.h, true)) {
        drawVehicleWithFallback(ctx, null, u.x, u.y, u.w, u.h, "truck", true);
      }
    });

    const px = gridState.smoothCarX;
    drawBelleIsleBeaconAndSub(ctx, w, h, px, py);

    if (gridState.scoutCycle) {
      const sc = gridState.scoutCycle;
      ctx.save();
      ctx.strokeStyle = sc.combatMode ? "rgba(56, 189, 248, 0.72)" : "rgba(0, 245, 212, 0.55)";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(sc.x, sc.y, 26 + Math.sin(sc.pingPhase) * 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      drawVehicleWithFallback(ctx, gridState.sprites.cycleHelix, sc.x, sc.y, 64, 64, "car", false);
    }

    const auraSpec = getActiveAuraSpec();
    drawSingleActivePlayerRig(ctx, px, py, auraSpec, isTurbo, isBraking);

    if (now < gridState.wingBikesUntil) {
      [-58, 58].forEach(function (offset) {
        const wx = Math.max(24, Math.min(w - 24, px + offset));
        const wy = py - 18;
        ctx.save();
        ctx.globalAlpha = 0.78;
        ctx.shadowColor = "#00f5d4";
        ctx.shadowBlur = 12;
        drawVehicleWithFallback(ctx, gridState.sprites.cycleHelix, wx, wy, 56, 56, "car", false);
        ctx.restore();
      });
    }

    gridState.helicopters.forEach(function (hl) {
      ctx.save();
      ctx.strokeStyle = "rgba(251, 113, 133, 0.42)";
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(hl.x, hl.y + 20);
      ctx.lineTo(px, py - gridState.hoverAltitude * 0.65);
      ctx.stroke();
      ctx.restore();

      if (!drawHeliCell(ctx, hl.col, hl.row, hl.x, hl.y, GRID_CONFIG.heliW, GRID_CONFIG.heliH)) {
        drawVehicleWithFallback(ctx, null, hl.x, hl.y, 44, 28, "car", false);
      }
    });

    if (gridState.tankActive && gridState.tank && !gridState.tankDefeated) {
      const tk = gridState.tank;
      drawVehicleWithFallback(ctx, gridState.sprites.tankBoss, tk.x, tk.y, GRID_CONFIG.tankW, GRID_CONFIG.tankH, "tank", false);
      ctx.save();
      ctx.fillStyle = "rgba(9, 13, 22, 0.9)";
      ctx.fillRect(tk.x - 44, tk.y - GRID_CONFIG.tankH * 0.5 - 12, 88, 7);
      ctx.fillStyle = "#4ade80";
      ctx.fillRect(tk.x - 44, tk.y - GRID_CONFIG.tankH * 0.5 - 12, 88 * Math.max(0, tk.hp / tk.maxHp), 7);
      ctx.font = "900 8px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#86efac";
      ctx.fillText("TWIN-CANNON TANK", tk.x, tk.y - GRID_CONFIG.tankH * 0.5 - 16);
      ctx.restore();
    }

    if (gridState.bossActive && gridState.boss) {
      const b = gridState.boss;

      if (b.laserTelegraph > 0 || b.laserActive > 0) {
        ctx.save();
        if (b.laserTelegraph > 0) {
          ctx.strokeStyle = "rgba(251, 191, 36, 0.65)";
          ctx.setLineDash([6, 6]);
          ctx.lineWidth = 2;
        } else {
          ctx.strokeStyle = "#ef4444";
          ctx.shadowColor = "#ef4444";
          ctx.shadowBlur = 14;
          ctx.lineWidth = 5;
        }
        [-38, 38].forEach(function (armOff) {
          ctx.beginPath();
          ctx.moveTo(b.x + armOff, b.y + 22);
          ctx.lineTo(b.laserLaneX + armOff * 0.5, h);
          ctx.stroke();
        });
        ctx.restore();
      }

      ctx.save();
      ctx.strokeStyle = "rgba(239, 68, 68, 0.72)";
      ctx.shadowColor = "#ef4444";
      ctx.shadowBlur = 16;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(b.x, b.y, GRID_CONFIG.ironcladW * 0.52, GRID_CONFIG.ironcladH * 0.48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      drawVehicleWithFallback(ctx, gridState.sprites.ironclad, b.x, b.y, GRID_CONFIG.ironcladW, GRID_CONFIG.ironcladH, "tank", false);

      ctx.save();
      ctx.fillStyle = "rgba(9, 13, 22, 0.9)";
      ctx.fillRect(b.x - 52, b.y - GRID_CONFIG.ironcladH * 0.5 - 12, 104, 8);
      ctx.fillStyle = "#ef4444";
      ctx.fillRect(b.x - 52, b.y - GRID_CONFIG.ironcladH * 0.5 - 12, 104 * Math.max(0, b.hp / b.maxHp), 8);
      ctx.font = "900 8.5px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fde047";
      ctx.fillText("IRONCLAD SIEGE JUGGERNAUT", b.x, b.y - GRID_CONFIG.ironcladH * 0.5 - 16);
      ctx.restore();
    }

    gridState.helixLasers.forEach(function (hl) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, hl.life / 0.42);
      ctx.strokeStyle = hl.isTrinityAssist ? "#c084fc" : "#00f5d4";
      ctx.shadowColor = hl.isTrinityAssist ? "#c084fc" : "#00f5d4";
      ctx.shadowBlur = hl.isTrinityMain ? 22 : 16;
      ctx.lineWidth = hl.isTrinityMain ? 12 : 8;
      ctx.beginPath();
      ctx.moveTo(hl.x, hl.yStart);
      ctx.lineTo(hl.x, 0);
      ctx.stroke();

      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = hl.isTrinityMain ? 4 : 2.5;
      ctx.beginPath();
      for (let y = hl.yStart; y >= 0; y -= 24) {
        const wave = Math.sin(y * 0.08 + hl.life * 30) * (hl.isTrinityMain ? 11 : 7);
        if (y === hl.yStart) ctx.moveTo(hl.x + wave, y);
        else ctx.lineTo(hl.x + wave, y);
      }
      ctx.stroke();
      ctx.restore();
    });

    gridState.electricBeams.forEach(function (eb) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, eb.life / 0.42);
      ctx.strokeStyle = "#38bdf8";
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 16;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(eb.x1, eb.y1);
      ctx.lineTo(eb.x2, eb.y2);
      ctx.stroke();

      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(eb.x1, eb.y1);
      ctx.lineTo((eb.x1 + eb.x2) * 0.5 + (Math.random() * 18 - 9), (eb.y1 + eb.y2) * 0.5);
      ctx.lineTo(eb.x2, eb.y2);
      ctx.stroke();
      ctx.restore();
    });

    if (gridState.rescueBeam) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, gridState.rescueBeam.life);
      ctx.strokeStyle = "#c084fc";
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
      const impactRipple = now < gridState.domeRippleUntil;
      const domeR = impactRipple ? 54 : 49;
      const domeY = py - gridState.hoverAltitude * 0.65;
      ctx.save();
      ctx.fillStyle = impactRipple ? "rgba(250, 204, 21, 0.28)" : "rgba(56, 189, 248, 0.2)";
      ctx.strokeStyle = impactRipple ? "#fde047" : "#7dd3fc";
      ctx.shadowColor = impactRipple ? "#fde047" : "#38bdf8";
      ctx.shadowBlur = impactRipple ? 20 : 14;
      ctx.lineWidth = impactRipple ? 3.6 : 2.6;
      ctx.beginPath();
      ctx.arc(px, domeY, domeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    gridState.projectiles.forEach(function (pr) {
      ctx.save();
      ctx.fillStyle = pr.color || "#fde047";
      ctx.shadowColor = pr.color || "#fde047";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, pr.homing || pr.homingRear ? 5.6 : 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    gridState.enemyShots.forEach(function (es) {
      ctx.save();
      ctx.fillStyle = es.color || "#fb7185";
      if (es.isMissile) {
        ctx.shadowColor = "#ef4444";
        ctx.shadowBlur = 8;
        ctx.fillRect(es.x - 3, es.y - 7, 6, 14);
      } else {
        ctx.beginPath();
        ctx.arc(es.x, es.y, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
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

    drawRearThreatChevrons(ctx, w, h, py, now);
    drawWeatherOverlay(ctx, w, h);
    drawBannerlessTopTelemetryAndRadio(ctx, w, auraSpec);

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

    if (gridState.introActive) {
      drawGoldenDoubleHelixIntro(ctx, w, h, now);
    }

    ctx.restore();
  }

  function loopFrame(ts) {
    gridState.lastTickTs = ts || performance.now();
    try {
      const active = isDetroitContextActive();
      gridState.active = active;
      const ov = document.getElementById("rfl-detroit-313-overlay");

      if (active) {
        preload313Sprites();
        const primary = findPrimaryCanvas();
        expandDetroitArena(primary);
        guardRunnerCanvasAgainstDoubleSprites(primary);
        const overlay = ensureOverlayCanvas(primary);
        if (primary && overlay) {
          const octx = overlay.getContext("2d");
          if (octx) render313Overlay(octx, primary, Date.now());
        }
      } else {
        if (document.body && document.body.classList.contains("rfl-313-fullscreen")) {
          document.body.classList.remove("rfl-313-fullscreen");
        }
        engineAudio.updateRpm(0, false, false, false, gridState.preferredRig, false);
        if (ov) {
          const octx = ov.getContext("2d");
          if (octx) octx.clearRect(0, 0, ov.width, ov.height);
        }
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
      if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") { gridState.leftHeld = true; steerLane(-1); }
      else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") { gridState.rightHeld = true; steerLane(1); }
      else if (ev.key === "ArrowUp" || ev.key === "w" || ev.key === "W") { gridState.gasHeld = true; gridState.brakeHeld = false; }
      else if (ev.key === "ArrowDown" || ev.key === "s" || ev.key === "S") { gridState.brakeHeld = true; gridState.gasHeld = false; }
      else if (ev.key === "Shift") { gridState.turboHeld = true; triggerTurboSurge(3200); }
      else if (ev.key === "h" || ev.key === "H") toggleHoverFlight();
      else if (ev.key === " ") fireVolley(Date.now());
      else if (ev.key === "e" || ev.key === "E") triggerZokitoTractorRescue();
      else if (ev.key === "c" || ev.key === "C") cycleRig();
      else if (ev.key === "r" || ev.key === "R") launchCycleReconScout(true);
    }, true);

    window.addEventListener("keyup", function (ev) {
      if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") gridState.leftHeld = false;
      else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") gridState.rightHeld = false;
      else if (ev.key === "ArrowUp" || ev.key === "w" || ev.key === "W") gridState.gasHeld = false;
      else if (ev.key === "ArrowDown" || ev.key === "s" || ev.key === "S") gridState.brakeHeld = false;
      else if (ev.key === "Shift") gridState.turboHeld = false;
    }, true);

    const clearHoldStates = function () {
      gridState.leftHeld = false;
      gridState.rightHeld = false;
      gridState.turboHeld = false;
      gridState.brakeHeld = false;
    };
    document.addEventListener("pointerup", clearHoldStates, true);
    document.addEventListener("pointercancel", clearHoldStates, true);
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
    toggleHoverFlight: toggleHoverFlight,
    triggerTurboSurge: triggerTurboSurge,
    steerLane: steerLane,
    cycleRig: cycleRig,
    launchCycleReconScout: launchCycleReconScout,
    triggerZokitoTractorRescue: triggerZokitoTractorRescue,
    triggerWakanTrenchTransition: function () {
      const c = findPrimaryCanvas();
      const px = gridState.smoothCarX !== null ? gridState.smoothCarX : ((c && c.width) || 380) * 0.5;
      const py = ((c && c.height) || 520) * 0.80;
      triggerWakanTrenchTransition(px, py);
    },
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
