/**
 * rfl-detroit-313.js (v2.5.2 - Clamped Ancestor Widths, Viewport-Safe Height & Hover-Flight Module:
 * Expanded portrait canvas arena without right-edge clipping or pushed-down bottom buttons,
 * Toggleable Detroit Sky-Grid Hover-Flight mode, Parallax Detroit skyline & glowing sky-rail lanes,
 * Hover Slam landing shockwave, Straight Woodward runway -> progressive S-curves,
 * Sunny -> Haze -> Rain weather, Exact repo sprite filenames for pursuit car, truck/Jeep & tank,
 * Tank boss first -> grounded post-Tank Ironclad, 1797278648893.png tactical sheet support,
 * Distinct Car / Motorcycle / Semi / Hover sounds, Dome absorption & micro-shake)
 */
(function initMarcusPrime313Grid() {
  "use strict";

  if (window.RFLDetroit313Loaded && window.RFLDetroit313Version === "2.5.2") return;
  window.RFLDetroit313Loaded = true;
  window.RFLDetroit313Version = "2.5.2";

  const MODULE_VERSION = "2.5.2";
  const REPO_PAGES_BASE = "https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/";

  const RIG_OPTIONS = [
    { id: "car", label: "'313 Helix Car", shortLabel: "313 CAR", topMph: 265, turboMph: 305, handling: 0.38, sheetRow: 0 },
    { id: "cycle", label: "'313 Motorcycle", shortLabel: "313 CYCLE", topMph: 275, turboMph: 315, handling: 0.45, sheetRow: 1 },
    { id: "semi", label: "Heavy Semi Rig", shortLabel: "SEMI RIG", topMph: 235, turboMph: 280, handling: 0.30, sheetRow: 2 }
  ];

  const GRID_CONFIG = {
    totalLaps: 15,
    freewayStartLap: 2,
    woodwardLanes: 3,
    freewayLanes: 5,
    carW: 58,
    carH: 82,
    truckW: 68,
    truckH: 92,
    tankW: 96,
    tankH: 116,
    semiBlockadeW: 80,
    semiBlockadeH: 134,
    outriderW: 46,
    outriderH: 74,
    empVanW: 64,
    empVanH: 96,
    heliW: 90,
    heliH: 90,
    ironcladW: 138,
    ironcladH: 126,
    cycleSize: 84,
    orbSpawnMs: 1350,
    hazardSpawnMs: 1350,
    heliSpawnMs: 7400,
    streetKillsForTank: 4,
    semiUnlockScore: 2500
  };

  const ORB_SPECS = {
    yellow: { pts: 100, ore: 3, charge: 14, fill: "#fde047", stroke: "#ffffff", label: "Yellow Marrow Orb" },
    lightBlue: { pts: 200, ore: 8, charge: 24, fill: "#38bdf8", stroke: "#e0f2fe", label: "Light-Blue Orb" },
    gold: { pts: 450, ore: 20, charge: 36, fill: "#f59e0b", stroke: "#fef08a", label: "Gold Marrow Orb" },
    larimarViolet: { pts: 600, ore: 25, charge: 48, fill: "#c084fc", stroke: "#f3e8ff", label: "Larimar-Violet Orb" }
  };

  const COLOR_TIERS = [
    { name: "Tier 1 • Grid Cyan", glow: "#38bdf8", mult: 1.0 },
    { name: "Tier 2 • Marrow Emerald", glow: "#34d399", mult: 1.15 },
    { name: "Tier 3 • Solar Gold", glow: "#fbbf24", mult: 1.3 },
    { name: "Tier 4 • Sovereign Violet", glow: "#c084fc", mult: 1.5 }
  ];

  const WEATHER_STAGES = [
    { id: "sunny", label: "SUNNY GRID", skyTop: "#133b6e", skyBot: "#0c2344", hazeAlpha: 0, rainCount: 0 },
    { id: "haze", label: "DETROIT HAZE", skyTop: "#2b2a4c", skyBot: "#141c33", hazeAlpha: 0.16, rainCount: 0 },
    { id: "rain", label: "STORM RAIN", skyTop: "#091526", skyBot: "#050b14", hazeAlpha: 0.10, rainCount: 38 }
  ];

  const gridState = {
    active: false,
    lap: 1,
    miles: 0,
    lastMileTickAt: 0,
    freewayForced: false,
    preferredRig: "car",
    unlockedSemi: false,
    hoverActive: false,
    hoverAltitude: 0,
    hoverEnergy: 100,
    lastHoverToggleAt: 0,
    skylineScrollPx: 0,
    colorTierIdx: 0,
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
    arenaCompacted: false
  };

  function getHoverPillRect(w) {
    const pillW = Math.min(114, Math.max(88, Math.floor(w * 0.30)));
    const pillX = w - 8 - pillW;
    return { x: pillX, y: 8, w: pillW, h: 22 };
  }

  function triggerMicroShake(durationMs, magnitude, now) {
    const ts = now || Date.now();
    if (ts - gridState.lastShakeAt < 240 && magnitude <= gridState.shakeMag) return;
    gridState.lastShakeAt = ts;
    gridState.shakeUntil = Math.max(gridState.shakeUntil, ts + (durationMs || 180));
    gridState.shakeMag = Math.max(gridState.shakeMag, magnitude || 3.2);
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

      if (isHover) {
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

  function preload313Sprites() {
    loadSprite("helixCar", "marcus-prime-313-helix.png", "1796960817572.png");
    loadSprite("helixHover", "marcus-prime-313-hover-helix.png", "marcus-prime-313-helix.png");
    loadSprite("helixSuv", "1796960817572.png", "marcus-prime-313-helix.png");
    loadSprite("cycleHelix", "marcus-prime-313-cycle-helix.png");
    loadSprite("tacticalVehicleSheet", "1797278648893.png", "1796960817572.png");
    loadSprite("zokitoStar", "zokito-star-interceptor-helix.png");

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

  function drawVehicleWithFallback(ctx, spr, cx, cy, dw, dh, kind) {
    if (!ctx) return;
    if (isReady(spr)) {
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(spr, cx - dw * 0.5, cy - dh * 0.5, dw, dh);
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.translate(cx, cy);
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

  function clampAncestorWidths(primaryCanvas) {
    if (!primaryCanvas || typeof document === "undefined") return;
    try {
      const vw = Math.max(280, window.innerWidth || document.documentElement.clientWidth || 380);
      let el = primaryCanvas.parentElement;
      let depth = 0;
      while (el && el !== document.documentElement && depth < 6) {
        el.style.boxSizing = "border-box";
        el.style.maxWidth = vw + "px";
        el.style.overflowX = "clip";
        if (el === document.body) break;
        el = el.parentElement;
        depth += 1;
      }
    } catch (_) {}
  }

  function compactChromeForLargerArena(primaryCanvas) {
    if (gridState.arenaCompacted || !primaryCanvas) return;
    gridState.arenaCompacted = true;
    try {
      const vw = Math.max(280, window.innerWidth || document.documentElement.clientWidth || 380);
      document.documentElement.style.overflowX = "clip";
      document.documentElement.style.maxWidth = vw + "px";
      document.body.style.overflowX = "clip";
      document.body.style.maxWidth = vw + "px";

      const runnerPortal = document.getElementById("portal-runner") || primaryCanvas.closest("section, .portal, .card");
      if (runnerPortal) {
        runnerPortal.style.maxWidth = vw + "px";
        runnerPortal.style.boxSizing = "border-box";
        runnerPortal.style.overflowX = "clip";
        const blocks = runnerPortal.querySelectorAll("div, p, h1, h2, h3");
        blocks.forEach(function (el) {
          if (el.contains(primaryCanvas) || el === primaryCanvas) return;
          el.style.maxWidth = "100%";
          el.style.boxSizing = "border-box";
          const txt = (el.textContent || "").trim();
          if (txt.indexOf("WOODWARD AVENUE SUPERSONIC") !== -1 && el.tagName.match(/^H[1-3]$/)) {
            el.style.fontSize = "12.5px";
            el.style.margin = "2px 0";
          } else if (txt.indexOf("WALKIE-TALKIE") !== -1 && el.children.length <= 3) {
            el.style.padding = "4px 7px";
            el.style.fontSize = "10px";
            el.style.marginBottom = "4px";
          }
        });
      }
    } catch (_) {}
  }

  function expandDetroitArena(primaryCanvas) {
    if (!primaryCanvas) return;
    compactChromeForLargerArena(primaryCanvas);
    clampAncestorWidths(primaryCanvas);

    const parent = primaryCanvas.parentElement;
    const vw = Math.max(280, window.innerWidth || document.documentElement.clientWidth || 380);
    const parentRect = parent && typeof parent.getBoundingClientRect === "function" ? parent.getBoundingClientRect().width : vw;
    const safeW = Math.max(260, Math.min(vw - 8, Math.round((parentRect || vw) - 8)));
    const desiredH = Math.max(290, Math.min(410, Math.round((window.innerHeight || 740) * 0.42)));

    if (parent) {
      parent.style.width = safeW + "px";
      parent.style.maxWidth = safeW + "px";
      parent.style.marginLeft = "auto";
      parent.style.marginRight = "auto";
    }

    if (Math.abs(primaryCanvas.width - safeW) > 2) {
      primaryCanvas.width = safeW;
    }
    primaryCanvas.style.boxSizing = "border-box";
    primaryCanvas.style.width = safeW + "px";
    primaryCanvas.style.maxWidth = safeW + "px";
    primaryCanvas.style.display = "block";

    if (Math.abs(primaryCanvas.height - desiredH) > 4) {
      primaryCanvas.height = desiredH;
      primaryCanvas.style.height = desiredH + "px";
      if (parent) parent.style.minHeight = desiredH + "px";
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

  function getLaneCount() {
    return isFreewayActive() ? GRID_CONFIG.freewayLanes : GRID_CONFIG.woodwardLanes;
  }

  function getRoadCurveOffset(y, h) {
    const normY = Math.max(0, Math.min(1, y / Math.max(1, h)));
    const maxAmp = isFreewayActive() ? 24 : 28;
    const amp = maxAmp * gridState.curveStrength;
    return Math.sin(gridState.curvePhase - normY * 3.0) * amp;
  }

  function getLaneX(canvas, laneIdx, atY) {
    const w = (canvas && canvas.width) || 380;
    const h = (canvas && canvas.height) || 400;
    const count = getLaneCount();
    const freeway = isFreewayActive();
    const margin = Math.max(freeway ? 26 : 34, Math.floor(w * (freeway ? 0.09 : 0.12)));
    const usableW = Math.max(150, w - margin * 2);
    const clamped = Math.max(0, Math.min(count - 1, laneIdx));
    const baseLaneX = margin + (usableW / Math.max(1, count - 1)) * clamped;
    const curveShift = getRoadCurveOffset(typeof atY === "number" ? atY : h * 0.78, h);
    return Math.max(24, Math.min(w - 24, baseLaneX + curveShift));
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

  function triggerHoverSlam(px, py, now) {
    const ts = now || Date.now();
    engineAudio.playBoom(1.05);
    triggerMicroShake(260, 4.4, ts);
    addSparks(px, py, "#38bdf8", 16);
    addSparks(px, py, "#fde047", 12);
    addPopup(px, py - 26, "⚡ HOVER SLAM IMPACT!", "#38bdf8");

    for (let cIdx = gridState.cars.length - 1; cIdx >= 0; cIdx--) {
      if (Math.hypot(gridState.cars[cIdx].x - px, gridState.cars[cIdx].y - py) < 110) {
        addSparks(gridState.cars[cIdx].x, gridState.cars[cIdx].y, "#38bdf8", 10);
        gridState.cars.splice(cIdx, 1);
        gridState.streetKills += 1;
        awardRewards(135, 6);
      }
    }
    for (let tIdx = gridState.trucks.length - 1; tIdx >= 0; tIdx--) {
      if (Math.hypot(gridState.trucks[tIdx].x - px, gridState.trucks[tIdx].y - py) < 115) {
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
    if (typeof forceState !== "boolean" && now - gridState.lastHoverToggleAt < 260) return gridState.hoverActive;
    gridState.lastHoverToggleAt = now;

    const c = findPrimaryCanvas();
    const px = gridState.smoothCarX !== null ? gridState.smoothCarX : ((c && c.width) || 380) * 0.5;
    const py = ((c && c.height) || 400) * 0.78;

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
      announceRadio("Marcus Prime (313): 'Hover repulsors hot—skimming above the Woodward grid!'", true);
    } else if (wasHovering) {
      triggerHoverSlam(px, py, now);
    }
    return gridState.hoverActive;
  }

  function steerLane(delta) {
    engineAudio.unlock();
    const now = Date.now();
    if (now - gridState.lastSteerAt < 95) return;
    gridState.lastSteerAt = now;

    const maxLane = getLaneCount() - 1;
    gridState.currentLane = Math.max(0, Math.min(maxLane, gridState.currentLane + delta));
    const c = findPrimaryCanvas();
    const py = ((c && c.height) || 400) * 0.78;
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
    const px = gridState.smoothCarX !== null ? gridState.smoothCarX : ((c && c.width) || 380) * 0.5;
    const py = ((c && c.height) || 400) * 0.78;
    triggerMicroShake(220, 3.0, now);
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
      addPopup(190, 140, "SEMI LOCKED (2,500 PTS)", "#f87171");
      return false;
    }
    gridState.preferredRig = valid;

    const c = findPrimaryCanvas();
    const px = gridState.smoothCarX !== null ? gridState.smoothCarX : ((c && c.width) || 380) * 0.5;
    const py = ((c && c.height) || 400) * 0.78;
    const opt = RIG_OPTIONS.find(function (r) { return r.id === valid; }) || RIG_OPTIONS[0];
    addPopup(px, py - 30, "RIDE: " + opt.label.toUpperCase(), "#38bdf8");
    if (announce) {
      announceRadio("Marcus Prime (313): 'Locked into the " + opt.label + "—Detroit power ready!'", true);
    }
    return true;
  }

  function cycleRig() {
    const order = ["car", "cycle"];
    if (canUseSemi()) {
      gridState.unlockedSemi = true;
      order.push("semi");
    }
    const idx = order.indexOf(gridState.preferredRig);
    setStartingRig(order[(idx + 1) % order.length], true);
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
      "Wakan (Trench): 'Watch the sky on '313, cousin—Ouroboros gunships, rigs, and tanks rolling in!'",
      "Wakan (Trench): 'Use Hover Lift to skim over roadblocks and choppers above Woodward!'",
      "Wakan (Trench): 'Keep that Detroit engine roaring, cousin—Syndicate blockade ahead!'"
    ];
    const marcusLines = [
      "Marcus Prime (313): 'I got it locked down, Wakan! Pushing 300 on the sky-grid!'",
      "Marcus Prime (313): 'Handling the curves clean, cousin—keep holding your trench!'",
      "Marcus Prime (313): 'They can't box me in—Kinetic Dome and Hover repulsors are hot!'"
    ];
    const pick = Math.floor(Math.random() * wakanLines.length);
    announceRadio(wakanLines[pick], true);
    setTimeout(function () {
      announceRadio(marcusLines[pick], true);
    }, 2400);
  }

  function triggerZokitoTractorRescue() {
    engineAudio.unlock();
    const now = Date.now();
    if (now - gridState.lastRescueAt < 9000) return;
    gridState.lastRescueAt = now;

    const c = findPrimaryCanvas();
    const w = (c && c.width) || 380;
    const h = (c && c.height) || 400;
    const py = h * 0.78;
    const oldX = gridState.smoothCarX !== null ? gridState.smoothCarX : w * 0.5;
    const maxLane = getLaneCount() - 1;
    const safeLane = gridState.currentLane < maxLane ? gridState.currentLane + 1 : Math.max(0, gridState.currentLane - 1);
    const safeX = getLaneX(c, safeLane, py);

    gridState.currentLane = safeLane;
    gridState.smoothCarX = safeX;
    syncPlayerCoordinates(safeX, safeLane);
    activateKineticDome(4800);

    gridState.rescueBeam = {
      fromX: Math.min(w - 30, safeX + 54),
      fromY: py - 74,
      toX: safeX,
      toY: py,
      blastX: oldX,
      blastY: py - 20,
      life: 1.0
    };

    engineAudio.playBoom(1.1);
    triggerMicroShake(320, 4.8, now);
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
    gridState.domeUntil = Math.max(gridState.domeUntil, now + (durationMs || 5400));
    gridState.domeCharge = 0;
    if (window.RFLBridge && typeof window.RFLBridge.triggerShield === "function") {
      window.RFLBridge.triggerShield(durationMs || 5400);
    }
    const c = findPrimaryCanvas();
    const px = gridState.smoothCarX !== null ? gridState.smoothCarX : ((c && c.width) || 380) * 0.5;
    const py = ((c && c.height) || 400) * 0.78;
    addSparks(px, py, "#38bdf8", 12);
    addPopup(px, py - 28, "🛡 ELECTRIC KINETIC DOME!", "#7dd3fc");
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

  function fireVolley(now) {
    engineAudio.unlock();
    const ts = now || Date.now();
    if (ts - gridState.lastFireAt < 175) return;
    gridState.lastFireAt = ts;

    const c = findPrimaryCanvas();
    const w = (c && c.width) || 380;
    const h = (c && c.height) || 400;
    const ox = gridState.smoothCarX !== null ? gridState.smoothCarX : w * 0.5;
    const oy = h * 0.78 - gridState.hoverAltitude * 0.65;
    const isTurbo = ts < gridState.turboUntil;

    engineAudio.playShot(isTurbo || gridState.hoverActive);
    const dmg = gridState.preferredRig === "semi" ? 2 : 1;
    const shotColor = gridState.hoverActive ? "#38bdf8" : (isTurbo ? "#38bdf8" : "#fde047");

    if (gridState.hoverActive) {
      gridState.projectiles.push({ x: ox - 12, y: oy - 28, vx: 0, vy: -9.8, dmg: dmg, color: shotColor });
      gridState.projectiles.push({ x: ox + 12, y: oy - 28, vx: 0, vy: -9.8, dmg: dmg, color: "#fde047" });
    } else {
      gridState.projectiles.push({ x: ox, y: oy - 30, vx: 0, vy: -9.5, dmg: dmg, color: shotColor });
    }
  }

  function collectOrb(orbKey) {
    const spec = ORB_SPECS[orbKey] || ORB_SPECS.yellow;
    gridState.kineticCharge = Math.min(100, gridState.kineticCharge + spec.charge);
    gridState.hoverEnergy = Math.min(100, gridState.hoverEnergy + 18);
    if (orbKey === "gold") {
      triggerTurboSurge(2800);
    }
    if (orbKey === "larimarViolet") {
      activateKineticDome(5400);
    }
    awardRewards(spec.pts, spec.ore);
  }

  function spawnSyndicateHeavyUnit(canvas) {
    const count = getLaneCount();
    const laneIdx = Math.floor(Math.random() * count);
    const roll = Math.random();
    if (roll < 0.38) {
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

  function spawnAttackHelicopter(canvas) {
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
    const isTurbo = now < gridState.turboUntil || gridState.turboHeld;
    const isBraking = gridState.brakeHeld || (gridState.leftHeld && gridState.rightHeld);
    const campaignsActive = Boolean(window.RFLCampaigns && window.RFLCampaigns.state && window.RFLCampaigns.state.enabled);

    if (!gridState.lastMileTickAt) gridState.lastMileTickAt = now;
    const dtSec = Math.min(0.1, Math.max(0.008, (now - gridState.lastMileTickAt) / 1000));
    gridState.lastMileTickAt = now;

    const targetAlt = gridState.hoverActive ? 22 : 0;
    gridState.hoverAltitude += (targetAlt - gridState.hoverAltitude) * Math.min(1, dtSec * 9.5);
    if (gridState.hoverActive) {
      gridState.hoverEnergy = Math.max(0, gridState.hoverEnergy - 8.5 * dtSec);
      if (gridState.hoverEnergy <= 0) {
        toggleHoverFlight(false);
      }
    } else {
      gridState.hoverEnergy = Math.min(100, gridState.hoverEnergy + 14 * dtSec);
    }

    const rigSpec = RIG_OPTIONS.find(function (r) { return r.id === gridState.preferredRig; }) || RIG_OPTIONS[0];
    const cruiseMph = gridState.hoverActive ? 215 : (freeway ? 195 : 175);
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
    gridState.roadScrollPx = (gridState.roadScrollPx + 6.8 * speedRatio) % 256;
    gridState.skylineScrollPx = (gridState.skylineScrollPx + 2.4 * speedRatio) % 320;

    const targetCurveStrength = gridState.miles < 0.85 ? 0 : Math.min(1, (gridState.miles - 0.85) / 1.1);
    gridState.curveStrength += (targetCurveStrength - gridState.curveStrength) * Math.min(1, dtSec * 1.4);
    gridState.curvePhase += dtSec * 0.85 * speedRatio * gridState.curveStrength;
    if (!gridState.curveAnnounced && gridState.curveStrength > 0.35) {
      gridState.curveAnnounced = true;
      addPopup(w * 0.5, h * 0.45, "↪ WOODWARD S-CURVE AHEAD!", "#fde047");
    }

    const nextWeatherIdx = Math.min(WEATHER_STAGES.length - 1, Math.floor(gridState.miles / 1.4) % WEATHER_STAGES.length);
    if (nextWeatherIdx !== gridState.weatherIdx) {
      gridState.weatherIdx = nextWeatherIdx;
    }

    triggerCousinCheckIn(now);

    if (gridState.rescueBeam) {
      gridState.rescueBeam.life -= dtSec * 1.4;
      if (gridState.rescueBeam.life <= 0) gridState.rescueBeam = null;
    }

    for (let bIdx = gridState.electricBeams.length - 1; bIdx >= 0; bIdx--) {
      gridState.electricBeams[bIdx].life -= dtSec;
      if (gridState.electricBeams[bIdx].life <= 0) {
        gridState.electricBeams.splice(bIdx, 1);
      }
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
        r: 8.5
      });
    }

    if (!gridState.tankActive && !gridState.tankDefeated && gridState.streetKills >= GRID_CONFIG.streetKillsForTank) {
      gridState.tankActive = true;
      gridState.tank = {
        x: w * 0.5,
        y: 84,
        hp: 14,
        maxHp: 14,
        fireCd: 2.0,
        phase: 0
      };
      announceRadio("Wakan (Trench): 'Ouroboros Twin-Cannon Tank blocking the avenue—take it down first!'", true);
      addPopup(w * 0.5, 52, "⚠ TWIN-CANNON TANK ROADBLOCK!", "#4ade80");
    }

    if (gridState.tankDefeated && !gridState.bossActive && (!gridState.boss || gridState.boss.hp > 0)) {
      gridState.bossActive = true;
      gridState.boss = {
        x: w * 0.5,
        y: 88,
        hp: 22,
        maxHp: 22,
        missileCd: 2.3,
        laserCd: 3.8,
        laserTelegraph: 0,
        laserActive: 0,
        laserLaneX: w * 0.5,
        laserHitDone: false,
        phase: 0
      };
      announceRadio("Wakan (Trench): 'TANK DOWN—IRONCLAD hitting the road! Watch his arm cannons and twin lasers!'", true);
      addPopup(w * 0.5, 56, "⚠ TANK CLEARED — IRONCLAD ON ROAD!", "#f59e0b");
    }

    const totalTraffic = gridState.cars.length + gridState.trucks.length + gridState.syndicateUnits.length;
    const spawnInterval = Math.max(680, GRID_CONFIG.hazardSpawnMs / Math.max(0.75, speedRatio * 0.85));
    if (now - gridState.lastHazardSpawnAt > spawnInterval && totalTraffic < (freeway ? 6 : 5)) {
      gridState.lastHazardSpawnAt = now;
      const laneIdx = Math.floor(Math.random() * getLaneCount());
      const roll = Math.random();
      if (roll < 0.34) {
        gridState.cars.push({
          laneIdx: laneIdx,
          x: getLaneX(primaryCanvas, laneIdx, 22),
          y: -24,
          vy: 2.65 * speedRatio,
          facing: Math.random() < 0.5 ? "front" : "rear"
        });
      } else if (roll < 0.64) {
        gridState.trucks.push({
          laneIdx: laneIdx,
          x: getLaneX(primaryCanvas, laneIdx, 22),
          y: -24,
          vy: 2.15 * speedRatio,
          facing: "front",
          hp: 2
        });
      } else {
        spawnSyndicateHeavyUnit(primaryCanvas);
      }
    }

    const heliInterval = gridState.hoverActive ? Math.round(GRID_CONFIG.heliSpawnMs * 0.72) : GRID_CONFIG.heliSpawnMs;
    if (now - gridState.lastHeliSpawnAt > heliInterval && gridState.helicopters.length < (gridState.hoverActive ? 2 : 1) && !gridState.bossActive) {
      gridState.lastHeliSpawnAt = now;
      spawnAttackHelicopter(primaryCanvas);
    }

    const px = gridState.smoothCarX !== null ? gridState.smoothCarX : w * 0.5;
    const py = h * 0.78;
    const isHoveringHigh = gridState.hoverAltitude > 10;

    for (let i = gridState.orbs.length - 1; i >= 0; i--) {
      const orb = gridState.orbs[i];
      orb.y += orb.vy;
      orb.x = getLaneX(primaryCanvas, orb.laneIdx, orb.y);
      if (orb.y > h + 30) {
        gridState.orbs.splice(i, 1);
        continue;
      }
      if (Math.hypot(orb.x - px, orb.y - py) <= orb.r + 30) {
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
      if (!isHoveringHigh && Math.hypot(car.x - px, car.y - py) < 36 && (now < gridState.domeUntil || isTurbo)) {
        addSparks(car.x, car.y, "#38bdf8", 12);
        addPopup(car.x, car.y - 14, isTurbo ? "300 MPH SMASH +120" : "DOME REPEL +100", "#7dd3fc");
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
      if (!isHoveringHigh && Math.hypot(trk.x - px, trk.y - py) < 38 && now < gridState.domeUntil) {
        addSparks(trk.x, trk.y, "#38bdf8", 14);
        addPopup(trk.x, trk.y - 16, "DOME COUNTER +160", "#7dd3fc");
        gridState.trucks.splice(tIdx, 1);
        gridState.streetKills += 1;
        if (!campaignsActive) awardRewards(160, 8);
        continue;
      }
      if (trk.y > h + 65) gridState.trucks.splice(tIdx, 1);
    }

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
      if (!isHoveringHigh && Math.hypot(u.x - px, u.y - py) < hitRadius && (now < gridState.domeUntil || gridState.preferredRig === "semi")) {
        engineAudio.playBoom(1.0);
        triggerMicroShake(220, 3.6, now);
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
      hl.x = w * 0.5 + Math.sin(hl.swayPhase + hIdx) * (w * 0.32);

      hl.fireCd -= dtSec;
      if (hl.fireCd <= 0 && hl.life > 1.5) {
        hl.fireCd = 2.1;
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
      tk.x = w * 0.5 + Math.sin(tk.phase) * (w * 0.22);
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
      b.x = w * 0.5 + Math.sin(b.phase) * (w * 0.27);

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
            engineAudio.playBoom(1.0);
            triggerMicroShake(280, 4.5, now);
            addSparks(px, py, "#ef4444", 16);
            addPopup(px, py - 24, "⚠ IRONCLAD TWIN LASER HIT!", "#fb7185");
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

      if (distToCar < 32) {
        if (now < gridState.domeUntil) {
          gridState.domeCharge = Math.min(6, gridState.domeCharge + 1);
          gridState.domeRippleUntil = now + 260;
          engineAudio.playDomeAbsorbImpact(gridState.domeCharge);
          triggerMicroShake(180, 3.4, now);
          addSparks(es.x, es.y, "#38bdf8", 12);
          addPopup(px, py - 32, "💥 DOME ABSORB (" + gridState.domeCharge + "/3)", "#7dd3fc");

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
          engineAudio.playBoom(0.95);
          triggerMicroShake(240, 4.2, now);
          addSparks(px, py, "#fb7185", 14);
          addPopup(px, py - 24, "💥 MISSILE IMPACT!", "#fb7185");
        }
        gridState.enemyShots.splice(sIdx, 1);
        continue;
      }

      if (!es.nearMissDone && Math.abs(es.y - py) < 16 && distToCar >= 32 && distToCar < 62) {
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
      pr.x += pr.vx;
      pr.y += pr.vy;
      if (pr.y < -25 || pr.y > h + 25) {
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

  function drawDetroitSkylineParallax(ctx, w, h, hoverBlend) {
    if (hoverBlend <= 0.02) return;
    ctx.save();
    ctx.globalAlpha = 0.28 * hoverBlend;
    ctx.fillStyle = "#0ea5e9";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.2;

    const towerStep = 64;
    const offset = -(gridState.skylineScrollPx % towerStep);
    for (let x = offset; x < w + towerStep; x += towerStep) {
      const idx = Math.floor((x - offset + gridState.skylineScrollPx) / towerStep);
      const isRenCen = idx % 4 === 0;
      const th = isRenCen ? 86 : 40 + (idx % 3) * 16;
      const tw = isRenCen ? 24 : 16;
      ctx.fillRect(x, 28, tw, th);
      ctx.strokeRect(x, 28, tw, th);
    }
    ctx.restore();
  }

  function drawCurvedRoadway(ctx, primaryCanvas, w, h, freeway, laneCount) {
    const steps = 16;
    const roadHalfW = w * (freeway ? 0.45 : 0.40);
    const weather = WEATHER_STAGES[gridState.weatherIdx] || WEATHER_STAGES[0];
    const hoverBlend = Math.min(1, gridState.hoverAltitude / 22);

    ctx.save();
    const cityBg = ctx.createLinearGradient(0, 0, 0, h);
    cityBg.addColorStop(0, hoverBlend > 0.35 ? "#061b3a" : weather.skyTop);
    cityBg.addColorStop(1, hoverBlend > 0.35 ? "#030b1a" : weather.skyBot);
    ctx.fillStyle = cityBg;
    ctx.fillRect(0, 0, w, h);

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
      roadGrad.addColorStop(0, freeway ? "#16355c" : "#1a2b47");
      roadGrad.addColorStop(0.5, "#13223b");
      roadGrad.addColorStop(1, "#0e1a2e");
    }
    ctx.fillStyle = roadGrad;
    ctx.fill();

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

    ctx.strokeStyle = hoverBlend > 0.4 ? "rgba(56, 189, 248, 0.72)" : "rgba(254, 240, 138, 0.52)";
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
    ctx.restore();
  }

  function drawWeatherOverlay(ctx, w, h) {
    const weather = WEATHER_STAGES[gridState.weatherIdx] || WEATHER_STAGES[0];
    if (weather.hazeAlpha > 0) {
      ctx.save();
      ctx.fillStyle = "rgba(148, 163, 184, " + weather.hazeAlpha + ")";
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
    if (weather.rainCount > 0) {
      if (gridState.rainDrops.length < weather.rainCount) {
        while (gridState.rainDrops.length < weather.rainCount) {
          gridState.rainDrops.push({
            x: Math.random() * w,
            y: Math.random() * h,
            len: 10 + Math.random() * 10,
            spd: 11 + Math.random() * 6
          });
        }
      }
      ctx.save();
      ctx.strokeStyle = "rgba(125, 211, 252, 0.45)";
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

  function drawSingleActivePlayerRig(ctx, px, py, tierSpec, isTurbo, isBraking) {
    const alt = gridState.hoverAltitude;
    const isHover = gridState.hoverActive || alt > 2;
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
    ctx.strokeStyle = isHover ? "#00f5d4" : (isTurbo ? "#fde047" : tierSpec.glow);
    ctx.shadowColor = isHover ? "#00f5d4" : (isTurbo ? "#fde047" : tierSpec.glow);
    ctx.shadowBlur = isHover || isTurbo ? 18 : 13;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(vx, vy, isHover ? 38 : 34, isHover ? 50 : 46, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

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
      drawVehicleWithFallback(ctx, gridState.sprites.helixHover, vx, vy, 78, 102, "car");
      return;
    }

    const rig = gridState.preferredRig;
    const tacSheet = gridState.sprites.tacticalVehicleSheet;
    if (rig === "cycle" && isReady(gridState.sprites.cycleHelix)) {
      drawVehicleWithFallback(ctx, gridState.sprites.cycleHelix, vx, vy, GRID_CONFIG.cycleSize, GRID_CONFIG.cycleSize, "car");
      return;
    }
    if (rig === "semi" && isReady(tacSheet)) {
      const cw = tacSheet.naturalWidth / 7;
      const ch = tacSheet.naturalHeight / 3;
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(tacSheet, 0, 2 * ch, cw, ch, vx - 40, vy - 50, 80, 100);
      ctx.restore();
      return;
    }
    const carSpr = isReady(gridState.sprites.helixCar) ? gridState.sprites.helixCar : gridState.sprites.helixSuv;
    drawVehicleWithFallback(ctx, carSpr, vx, vy, isHover ? 76 : 70, isHover ? 100 : 94, "car");
  }

  function render313Overlay(ctx, primaryCanvas, now) {
    if (!ctx || !primaryCanvas) return;
    const w = primaryCanvas.width || 380;
    const h = primaryCanvas.height || 400;
    ctx.clearRect(0, 0, w, h);

    if (isRunBreached()) {
      engineAudio.updateRpm(0, false, false, false, gridState.preferredRig, false);
      return;
    }

    const freeway = isFreewayActive();
    const laneCount = getLaneCount();
    const isTurbo = now < gridState.turboUntil || gridState.turboHeld;
    const isBraking = gridState.brakeHeld || (gridState.leftHeld && gridState.rightHeld);
    const py = h * 0.78;

    const maxLane = laneCount - 1;
    gridState.currentLane = Math.max(0, Math.min(maxLane, gridState.currentLane));
    const goalX = getLaneX(primaryCanvas, gridState.currentLane, py);
    const rigSpec = RIG_OPTIONS.find(function (r) { return r.id === gridState.preferredRig; }) || RIG_OPTIONS[0];
    if (gridState.smoothCarX === null) gridState.smoothCarX = goalX;
    gridState.smoothCarX += (goalX - gridState.smoothCarX) * (gridState.hoverActive ? 0.44 : rigSpec.handling);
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
      drawVehicleWithFallback(ctx, spr, car.x, car.y, GRID_CONFIG.carW, GRID_CONFIG.carH, "car");
    });

    gridState.trucks.forEach(function (trk) {
      const spr = trk.facing === "front" ? gridState.sprites.truckFront : gridState.sprites.truckRear;
      drawVehicleWithFallback(ctx, spr, trk.x, trk.y, GRID_CONFIG.truckW, GRID_CONFIG.truckH, "truck");
    });

    gridState.syndicateUnits.forEach(function (u) {
      if (!drawFleetCellVertical(ctx, u.sheetCol, u.sheetRow, u.x, u.y, u.w, u.h, true)) {
        drawVehicleWithFallback(ctx, null, u.x, u.y, u.w, u.h, "truck");
      }
    });

    const px = gridState.smoothCarX;
    const tierSpec = COLOR_TIERS[gridState.colorTierIdx] || COLOR_TIERS[0];
    drawSingleActivePlayerRig(ctx, px, py, tierSpec, isTurbo, isBraking);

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
        drawVehicleWithFallback(ctx, null, hl.x, hl.y, 44, 28, "car");
      }
    });

    if (gridState.tankActive && gridState.tank && !gridState.tankDefeated) {
      const tk = gridState.tank;
      drawVehicleWithFallback(ctx, gridState.sprites.tankBoss, tk.x, tk.y, GRID_CONFIG.tankW, GRID_CONFIG.tankH, "tank");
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

      drawVehicleWithFallback(ctx, gridState.sprites.ironclad, b.x, b.y, GRID_CONFIG.ironcladW, GRID_CONFIG.ironcladH, "tank");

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
      const impactRipple = now < gridState.domeRippleUntil;
      const domeR = impactRipple ? 53 : 48;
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
      ctx.fillStyle = pr.color || "#fde047";
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 4.8, 0, Math.PI * 2);
      ctx.fill();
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

    drawWeatherOverlay(ctx, w, h);

    const weather = WEATHER_STAGES[gridState.weatherIdx] || WEATHER_STAGES[0];
    const roadTag = gridState.hoverActive ? "HOVER " + Math.round(gridState.hoverEnergy) + "%" : (gridState.curveStrength > 0.25 ? "S-CURVE" : "STRAIGHT");
    const pillRect = getHoverPillRect(w);
    const badgeW = Math.max(120, Math.min(182, pillRect.x - 14));

    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(9, 13, 22, 0.88)";
    ctx.fillRect(8, 8, badgeW, 22);
    ctx.strokeStyle = gridState.hoverActive ? "#00f5d4" : (isBraking ? "#ef4444" : (isTurbo ? "#fde047" : "#38bdf8"));
    ctx.lineWidth = 1.2;
    ctx.strokeRect(8, 8, badgeW, 22);
    ctx.font = "900 8.5px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = gridState.hoverActive ? "#00f5d4" : (isBraking ? "#fca5a5" : (isTurbo ? "#fde047" : "#7dd3fc"));
    ctx.fillText(Math.round(gridState.speedMph) + " MPH • " + roadTag + " • " + weather.label, 12, 22);

    ctx.fillStyle = "rgba(9, 13, 22, 0.88)";
    ctx.fillRect(pillRect.x, pillRect.y, pillRect.w, pillRect.h);
    ctx.strokeStyle = gridState.hoverActive ? "#00f5d4" : "#fde047";
    ctx.strokeRect(pillRect.x, pillRect.y, pillRect.w, pillRect.h);
    ctx.textAlign = "right";
    ctx.fillStyle = gridState.hoverActive ? "#00f5d4" : "#fde047";
    ctx.fillText((gridState.hoverActive ? "🛸 HOVER ON" : "🛸 HOVER") + " | " + rigSpec.shortLabel, pillRect.x + pillRect.w - 6, 22);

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
    }, true);

    window.addEventListener("keyup", function (ev) {
      if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") gridState.leftHeld = false;
      else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") gridState.rightHeld = false;
      else if (ev.key === "ArrowUp" || ev.key === "w" || ev.key === "W") gridState.gasHeld = false;
      else if (ev.key === "ArrowDown" || ev.key === "s" || ev.key === "S") gridState.brakeHeld = false;
      else if (ev.key === "Shift") gridState.turboHeld = false;
    }, true);

    document.addEventListener("pointerdown", function (ev) {
      if (!isDetroitContextActive()) return;
      engineAudio.unlock();

      const primary = findPrimaryCanvas();
      if (primary && ev.target === primary) {
        const rect = primary.getBoundingClientRect();
        const relX = ev.clientX - rect.left;
        const relY = ev.clientY - rect.top;
        const pillRect = getHoverPillRect(rect.width);
        if (relY < 38 && relX >= pillRect.x) {
          if (relX >= pillRect.x + pillRect.w * 0.56) {
            cycleRig();
          } else {
            toggleHoverFlight();
          }
          return;
        }
        if (relY < 38 && relX < pillRect.x - 4) {
          gridState.brakeHeld = true;
          return;
        }
      }

      const btn = ev.target && ev.target.closest ? ev.target.closest("button, [role='button'], .btn") : null;
      if (!btn) return;
      const lbl = ((btn.textContent || "") + " " + (btn.id || "")).toLowerCase();
      if (lbl.indexOf("steer left") !== -1) gridState.leftHeld = true;
      else if (lbl.indexOf("steer right") !== -1) gridState.rightHeld = true;
      else if (lbl.indexOf("turbo") !== -1) {
        gridState.turboHeld = true;
        triggerTurboSurge(3200);
      }
    }, true);

    const clearHoldStates = function () {
      gridState.leftHeld = false;
      gridState.rightHeld = false;
      gridState.turboHeld = false;
      gridState.brakeHeld = false;
    };
    document.addEventListener("pointerup", clearHoldStates, true);
    document.addEventListener("pointercancel", clearHoldStates, true);

    document.addEventListener("click", function (ev) {
      if (!isDetroitContextActive()) return;
      const btn = ev.target && ev.target.closest ? ev.target.closest("button, [role='button'], .btn") : null;
      if (!btn) return;
      const lbl = ((btn.textContent || "") + " " + (btn.id || "")).toLowerCase();
      if (lbl.indexOf("steer left") !== -1 || lbl === "left") steerLane(-1);
      else if (lbl.indexOf("steer right") !== -1 || lbl === "right") steerLane(1);
      else if (lbl.indexOf("hover") !== -1 || lbl.indexOf("fly") !== -1) toggleHoverFlight();
      else if (lbl.indexOf("turbo") !== -1) triggerTurboSurge(3200);
      else if (lbl.indexOf("radio") !== -1 || lbl.indexOf("walkie") !== -1) triggerCousinCheckIn(Date.now() + 20000);
      else if (lbl.indexOf("rescue") !== -1 || lbl.indexOf("zokito") !== -1) triggerZokitoTractorRescue();
      else if (lbl.indexOf("shield") !== -1 || lbl.indexOf("dome") !== -1 || lbl.indexOf("shockwave") !== -1) {
        activateKineticDome(5400);
      } else if (lbl.indexOf("fire") !== -1 || lbl.indexOf("missile") !== -1 || lbl.indexOf("volt") !== -1) {
        fireVolley(Date.now());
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
    config: GRID_CONFIG,
    state: gridState,
    setStartingRig: setStartingRig,
    toggleHoverFlight: toggleHoverFlight,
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
