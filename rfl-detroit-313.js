/**
 * rfl-detroit-313.js (v1.2.0 - Marcus Prime '313 Grid Module:
 * single active player vehicle with starting-vehicle selector,
 * expands freeway lanes & backdrop without switching to a side-brawler,
 * color-tier glows, Wakan <-> Marcus walkie-talkie,
 * and Zokito tractor-beam rescue + sacrificial blast)
 */
(function initMarcusPrime313Grid() {
  "use strict";

  if (window.RFLDetroit313Loaded && window.RFLDetroit313Version === "1.2.0") return;
  window.RFLDetroit313Loaded = true;
  window.RFLDetroit313Version = "1.2.0";

  const MODULE_VERSION = "1.2.0";
  const REPO_PAGES_BASE = "https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/";

  const RIG_OPTIONS = [
    { id: "car", label: "'313 Helix Car", shortLabel: "313 CAR" },
    { id: "cycle", label: "'313 Motorcycle", shortLabel: "313 CYCLE" },
    { id: "semi", label: "Heavy Semi Rig", shortLabel: "SEMI RIG" }
  ];

  const GRID_CONFIG = {
    totalLaps: 15,
    freewayStartLap: 2,
    woodwardLanes: 3,
    freewayLanes: 5,
    roadTopRatio: 0.22,
    roadBotRatio: 0.92,
    carW: 56,
    carH: 80,
    truckW: 66,
    truckH: 88,
    semiW: 74,
    semiH: 102,
    cycleSize: 86,
    orbSpawnMs: 1500,
    hazardSpawnMs: 1650,
    villainAttackMs: 1950,
    streetKillsForBoss: 6,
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
    startingRigChosen: false,
    lap: 1,
    miles: 0,
    lastMileTickAt: 0,
    freewayForced: false,
    preferredRig: "car", // "cycle" | "car" | "semi" — only ONE active at a time
    unlockedSemi: false,
    colorTierIdx: 0,
    currentLane: 1,
    smoothCarX: null,
    roadScrollPx: 0,
    streetKills: 0,
    bossActive: false,
    bossHp: 6,
    bossMaxHp: 6,
    kineticCharge: 0,
    domeUntil: 0,
    turboUntil: 0,
    lastRadioAt: 0,
    lastRescueAt: 0,
    rescueBeam: null,
    lastSteerAt: 0,
    lastFireAt: 0,
    lastOrbSpawnAt: 0,
    lastHazardSpawnAt: 0,
    lastAttackAt: 0,
    orbs: [],
    cars: [],
    trucks: [],
    projectiles: [],
    enemyShots: [],
    sparks: [],
    popups: [],
    sprites: {},
    overlayCanvas: null,
    rafId: null,
    lastTickTs: 0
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
    loadSprite("carFront", "ouroboros-car-front.png");
    loadSprite("carRear", "ouroboros-car-rear.png");
    loadSprite("truckFront", "ouroboros-truck-front.png");
    loadSprite("truckRear", "ouroboros-truck-rear.png");
    loadSprite("helixSuv", "1796960817572.png", "27449.png");
    loadSprite("cycleHelix", "marcus-prime-313-cycle-helix.png", "25749.png");
    loadSprite("zokitoStar", "zokito-star-interceptor-helix.png", "25878.jpg");
    loadSprite("ironclad", "ironclad.png");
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

  function guardRunnerCanvasAgainstBoxDrawings(primaryCanvas) {
    if (!primaryCanvas || primaryCanvas._rflBoxGuarded) return;
    const ctx = primaryCanvas.getContext("2d");
    if (!ctx) return;

    const origStrokeRect = ctx.strokeRect.bind(ctx);
    ctx.strokeRect = function (x, y, w, h) {
      if (isDetroitContextActive() && Math.abs(w) >= 24 && Math.abs(w) <= 130 && Math.abs(h) >= 28 && Math.abs(h) <= 140) {
        return;
      }
      return origStrokeRect(x, y, w, h);
    };

    primaryCanvas._rflBoxGuarded = true;
  }

  function isFreewayActive() {
    return gridState.freewayForced || gridState.lap >= GRID_CONFIG.freewayStartLap;
  }

  // Keep '313 Grid purely in driving/pursuit mode (never side-brawler)
  function isSideScrollActive() {
    return false;
  }

  function getLaneCount() {
    return isFreewayActive() ? GRID_CONFIG.freewayLanes : GRID_CONFIG.woodwardLanes;
  }

  function getLaneX(canvas, laneIdx) {
    const w = (canvas && canvas.width) || 360;
    const count = getLaneCount();
    const freeway = isFreewayActive();
    const margin = Math.max(freeway ? 22 : 36, Math.floor(w * (freeway ? 0.09 : 0.14)));
    const usableW = Math.max(160, w - margin * 2);
    const clamped = Math.max(0, Math.min(count - 1, laneIdx));
    return margin + (usableW / Math.max(1, count - 1)) * clamped;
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
    const now = Date.now();
    if (now - gridState.lastSteerAt < 105) return;
    gridState.lastSteerAt = now;

    const maxLane = getLaneCount() - 1;
    gridState.currentLane = Math.max(0, Math.min(maxLane, gridState.currentLane + delta));
    const c = findPrimaryCanvas();
    const goalX = getLaneX(c, gridState.currentLane);
    if (gridState.smoothCarX === null) gridState.smoothCarX = goalX;
    syncPlayerCoordinates(goalX, gridState.currentLane);
  }

  function addSparks(x, y, color, count) {
    for (let i = 0; i < (count || 8); i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 4.2;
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
      vy: -1.1,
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
      addPopup(180, 120, "SEMI LOCKED (2,500 PTS)", "#f87171");
      return false;
    }
    // Strictly one active rig at a time—replaces any prior choice
    gridState.preferredRig = valid;
    gridState.startingRigChosen = true;
    syncRigPickerUI();

    const c = findPrimaryCanvas();
    const px = gridState.smoothCarX !== null ? gridState.smoothCarX : ((c && c.width) || 360) * 0.5;
    const py = ((c && c.height) || 260) * 0.74;
    const opt = RIG_OPTIONS.find(function (r) { return r.id === valid; }) || RIG_OPTIONS[0];
    addPopup(px, py - 26, "SELECTED: " + opt.label.toUpperCase(), "#38bdf8");
    if (announce) {
      announceRadio("Marcus Prime (313): 'Rolling out in the " + opt.label + "—solo ride locked in!'", true);
    }
    return true;
  }

  function syncRigPickerUI() {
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
      btn.style.background = active ? "rgba(56, 189, 248, 0.28)" : "rgba(15, 23, 42, 0.85)";
      btn.style.borderColor = active ? "#38bdf8" : "rgba(148, 163, 184, 0.35)";
      btn.style.color = active ? "#e0f2fe" : "#cbd5e1";
      if (rig === "semi") {
        btn.textContent = locked ? "SEMI (2500)" : "SEMI RIG";
      }
    });
  }

  function ensureRigPickerUI(primaryCanvas) {
    if (!primaryCanvas || !primaryCanvas.parentElement) return;
    const parent = primaryCanvas.parentElement;
    let bar = document.getElementById("rfl-313-rig-picker");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "rfl-313-rig-picker";
      bar.style.cssText =
        "display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;margin-top:6px;border-radius:8px;background:rgba(9,13,22,0.88);border:1px solid rgba(56,189,248,0.28);font-family:system-ui,sans-serif;";

      const title = document.createElement("span");
      title.textContent = "START RIDE:";
      title.style.cssText = "font-size:10px;font-weight:900;letter-spacing:0.05em;color:#94a3b8;white-space:nowrap;";
      bar.appendChild(title);

      const group = document.createElement("div");
      group.style.cssText = "display:flex;align-items:center;gap:6px;flex-wrap:wrap;";

      RIG_OPTIONS.forEach(function (opt) {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("data-rig", opt.id);
        b.textContent = opt.shortLabel;
        b.style.cssText =
          "padding:4px 8px;border-radius:6px;border:1px solid rgba(148,163,184,0.35);font-size:10px;font-weight:800;cursor:pointer;letter-spacing:0.03em;";
        b.addEventListener("click", function (ev) {
          ev.stopPropagation();
          setStartingRig(opt.id, true);
        });
        group.appendChild(b);
      });

      bar.appendChild(group);
    }

    if (bar.parentElement !== parent) {
      parent.appendChild(bar);
    }
    bar.style.display = isDetroitContextActive() ? "flex" : "none";
    syncRigPickerUI();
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
      syncRigPickerUI();
      announceRadio("Wakan (Trench): 'Yo cousin, your marrow points unlocked the Heavy Semi Truck on '313!'");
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
    if (ts - gridState.lastRadioAt < 11000) return;
    const wakanLines = [
      "Wakan (Trench): 'How you holding up on that '313 grid, cousin? Watch the lanes!'",
      "Wakan (Trench): 'Yo Marcus, tides are steady down here—how's the '313 pursuit looking?'",
      "Wakan (Trench): 'Keep that marrow charged, cousin—Syndicate heat is climbing on '313!'"
    ];
    const marcusLines = [
      "Marcus Prime (313): 'I got it, cousin! Grid's humming and I'm holding the line!'",
      "Marcus Prime (313): 'Got it locked down over here, Wakan—keep holding your trench!'",
      "Marcus Prime (313): 'I'm good, cousin—marrow's flowing and these Syndicate rigs ain't passing!'"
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
    const nextRig = order[(idx + 1) % order.length];
    setStartingRig(nextRig, false);
  }

  function triggerZokitoTractorRescue() {
    const now = Date.now();
    if (now - gridState.lastRescueAt < 9000) return;
    gridState.lastRescueAt = now;

    const c = findPrimaryCanvas();
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 260;
    const oldX = gridState.smoothCarX !== null ? gridState.smoothCarX : w * 0.5;
    const py = h * 0.74;
    const maxLane = getLaneCount() - 1;
    const safeLane = gridState.currentLane < maxLane ? gridState.currentLane + 1 : Math.max(0, gridState.currentLane - 1);
    const safeX = getLaneX(c, safeLane);

    gridState.currentLane = safeLane;
    gridState.smoothCarX = safeX;
    syncPlayerCoordinates(safeX, safeLane);
    activateKineticDome(4200);

    gridState.rescueBeam = {
      fromX: Math.min(w - 28, safeX + 46),
      fromY: py - 58,
      toX: safeX,
      toY: py,
      blastX: oldX,
      blastY: py - 18,
      life: 1.0
    };

    addSparks(oldX, py - 18, "#38bdf8", 18);
    addSparks(oldX, py - 18, "#fde047", 14);
    addPopup(oldX, py - 30, "ZOKITO TRACTOR RESCUE & BLAST!", "#38bdf8");
    announceRadio("Wakan (Trench): 'Zokito pulled you clear—let that decoy rig blow!'", true);

    for (let d = gridState.cars.length - 1; d >= 0; d--) {
      if (Math.hypot(gridState.cars[d].x - oldX, gridState.cars[d].y - py) < 120) {
        addSparks(gridState.cars[d].x, gridState.cars[d].y, "#fde047", 10);
        gridState.cars.splice(d, 1);
        gridState.streetKills += 1;
        awardRewards(140, 6);
      }
    }
    for (let k = gridState.trucks.length - 1; k >= 0; k--) {
      const trk = gridState.trucks[k];
      if (Math.hypot(trk.x - oldX, trk.y - py) < 130) {
        trk.hp -= 2;
        addSparks(trk.x, trk.y, "#fb923c", 12);
        if (trk.hp <= 0) {
          if (trk.isBoss) gridState.bossActive = false;
          gridState.trucks.splice(k, 1);
          gridState.streetKills += 1;
          awardRewards(250, 12);
        }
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
    const py = ((c && c.height) || 260) * 0.74;
    addSparks(px, py, "#38bdf8", 12);
    addPopup(px, py - 24, "🛡 KINETIC DOME ACTIVE", "#7dd3fc");
  }

  function fireVolley(now) {
    const ts = now || Date.now();
    if (ts - gridState.lastFireAt < 180) return;
    gridState.lastFireAt = ts;

    const c = findPrimaryCanvas();
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 260;
    const ox = gridState.smoothCarX !== null ? gridState.smoothCarX : w * 0.5;
    const oy = h * 0.74;

    gridState.projectiles.push({
      x: ox,
      y: oy - 24,
      vx: 0,
      vy: -7.8,
      dmg: gridState.preferredRig === "semi" ? 2 : 1,
      color: "#fde047"
    });
  }

  function collectOrb(orbKey) {
    const spec = ORB_SPECS[orbKey] || ORB_SPECS.yellow;
    gridState.kineticCharge = Math.min(100, gridState.kineticCharge + spec.charge);
    if (orbKey === "yellow" || orbKey === "gold") {
      gridState.turboUntil = Math.max(gridState.turboUntil, Date.now() + 2400);
    }
    if (orbKey === "larimarViolet") {
      activateKineticDome(5000);
    }
    awardRewards(spec.pts, spec.ore);
  }

  function updateGridEntities(w, h, now) {
    const freeway = isFreewayActive();
    const isTurbo = now < gridState.turboUntil;
    const campaignsActive = Boolean(window.RFLCampaigns && window.RFLCampaigns.state && window.RFLCampaigns.state.enabled);

    if (!gridState.lastMileTickAt) gridState.lastMileTickAt = now;
    const dtSec = Math.min(0.25, Math.max(0, (now - gridState.lastMileTickAt) / 1000));
    gridState.lastMileTickAt = now;
    gridState.miles += dtSec * (freeway ? 2.9 : 1.75) * (isTurbo ? 1.5 : 1.0);
    gridState.roadScrollPx = (gridState.roadScrollPx + (freeway ? 9.5 : 6.0) * (isTurbo ? 1.65 : 1.0)) % 256;

    triggerCousinCheckIn(now);

    if (gridState.rescueBeam) {
      gridState.rescueBeam.life -= dtSec * 1.4;
      if (gridState.rescueBeam.life <= 0) gridState.rescueBeam = null;
    }

    if (now - gridState.lastOrbSpawnAt > GRID_CONFIG.orbSpawnMs && gridState.orbs.length < 4) {
      gridState.lastOrbSpawnAt = now;
      const keys = Object.keys(ORB_SPECS);
      const picked = keys[Math.floor(Math.random() * keys.length)];
      const c = findPrimaryCanvas();
      const laneIdx = Math.floor(Math.random() * getLaneCount());
      gridState.orbs.push({
        key: picked,
        x: getLaneX(c, laneIdx),
        y: 18,
        vx: 0,
        vy: freeway ? (isTurbo ? 7.6 : 4.4) : (isTurbo ? 6.5 : 3.4),
        r: 7.5
      });
    }

    if (!gridState.bossActive && gridState.streetKills >= GRID_CONFIG.streetKillsForBoss) {
      gridState.bossActive = true;
      gridState.bossHp = gridState.bossMaxHp;
      gridState.trucks.push({
        x: w * 0.5,
        y: 30,
        vx: 0,
        vy: 1.15,
        facing: "front",
        hp: gridState.bossMaxHp,
        isBoss: true
      });
      announceRadio("Wakan (Trench): 'Big Syndicate boss truck rolling in on '313—you good, Marcus?'", true);
    }

    const totalTraffic = gridState.cars.length + gridState.trucks.length;
    const spawnInterval = freeway ? GRID_CONFIG.hazardSpawnMs * 0.85 : GRID_CONFIG.hazardSpawnMs;
    if (now - gridState.lastHazardSpawnAt > spawnInterval && totalTraffic < (freeway ? 6 : 5)) {
      gridState.lastHazardSpawnAt = now;
      const c = findPrimaryCanvas();
      const laneIdx = Math.floor(Math.random() * getLaneCount());
      const spawnTruck = Math.random() < 0.46;
      const oncoming = gridState.cars.filter(function (e) { return e.facing === "front"; }).length +
        gridState.trucks.filter(function (e) { return e.facing === "front"; }).length < 3;
      const facing = oncoming ? "front" : "rear";
      const lx = getLaneX(c, laneIdx);
      const spdBoost = freeway ? 1.25 : 1.0;

      if (spawnTruck) {
        gridState.trucks.push({
          x: lx,
          y: oncoming ? 22 : h - 22,
          vx: 0,
          vy: (oncoming ? 2.2 : -1.55) * spdBoost,
          facing: facing,
          hp: 2,
          isBoss: false
        });
      } else {
        gridState.cars.push({
          x: lx,
          y: oncoming ? 22 : h - 22,
          vx: 0,
          vy: (oncoming ? 2.75 : -1.85) * spdBoost,
          facing: facing
        });
      }
    }

    const px = gridState.smoothCarX !== null ? gridState.smoothCarX : w * 0.5;
    const py = h * 0.74;

    for (let i = gridState.orbs.length - 1; i >= 0; i--) {
      const orb = gridState.orbs[i];
      orb.x += orb.vx;
      orb.y += orb.vy;
      if (orb.y < -30 || orb.y > h + 30) {
        gridState.orbs.splice(i, 1);
        continue;
      }
      if (Math.hypot(orb.x - px, orb.y - py) <= orb.r + 26) {
        const spec = ORB_SPECS[orb.key] || ORB_SPECS.yellow;
        if (!campaignsActive) collectOrb(orb.key);
        addSparks(orb.x, orb.y, spec.fill, 8);
        addPopup(orb.x, orb.y - 14, "+" + spec.pts + " " + spec.label.toUpperCase(), spec.fill);
        gridState.orbs.splice(i, 1);
      }
    }

    for (let cIdx = gridState.cars.length - 1; cIdx >= 0; cIdx--) {
      const car = gridState.cars[cIdx];
      car.x += car.vx;
      car.y += car.vy;
      if (Math.hypot(car.x - px, car.y - py) < 34 && now < gridState.domeUntil) {
        addSparks(car.x, car.y, "#38bdf8", 12);
        addPopup(car.x, car.y - 14, "DOME REPEL +100", "#7dd3fc");
        gridState.cars.splice(cIdx, 1);
        gridState.streetKills += 1;
        if (!campaignsActive) awardRewards(100, 4);
        continue;
      }
      if (car.y < -50 || car.y > h + 50) {
        gridState.cars.splice(cIdx, 1);
      }
    }

    for (let tIdx = gridState.trucks.length - 1; tIdx >= 0; tIdx--) {
      const trk = gridState.trucks[tIdx];
      trk.x += trk.vx;
      trk.y += trk.vy;
      if (trk.isBoss && trk.y > h * 0.28) {
        trk.vy = 0;
        trk.x += Math.sin(now * 0.0022) * 1.65;
      }
      if (trk.y < -60 || trk.y > h + 60) {
        gridState.trucks.splice(tIdx, 1);
      }
    }

    for (let pIdx = gridState.projectiles.length - 1; pIdx >= 0; pIdx--) {
      const pr = gridState.projectiles[pIdx];
      pr.x += pr.vx;
      pr.y += pr.vy;
      if (pr.y < -20 || pr.y > h + 20) {
        gridState.projectiles.splice(pIdx, 1);
        continue;
      }

      let hit = false;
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
      if (!hit) {
        for (let k = gridState.trucks.length - 1; k >= 0; k--) {
          const mt = gridState.trucks[k];
          if (Math.hypot(mt.x - pr.x, mt.y - pr.y) < 38) {
            mt.hp -= pr.dmg || 1;
            addSparks(pr.x, pr.y, "#fbbf24", 10);
            if (mt.hp <= 0) {
              if (mt.isBoss) {
                gridState.bossActive = false;
                gridState.streetKills = 0;
                if (!campaignsActive) awardRewards(500, 25);
                addPopup(mt.x, mt.y - 18, "🏆 SYNDICATE TRUCK BOSS CLEARED +500!", "#fde047");
              } else {
                gridState.streetKills += 1;
                if (!campaignsActive) awardRewards(240, 12);
                addPopup(mt.x, mt.y - 14, "TRUCK BLASTED +240", "#fde047");
              }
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

  function drawSingleActivePlayerRig(ctx, px, py, tierSpec) {
    // Strictly draw ONE vehicle—never stack car + truck + cycle together
    ctx.save();
    ctx.strokeStyle = tierSpec.glow;
    ctx.shadowColor = tierSpec.glow;
    ctx.shadowBlur = 12;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(px, py, 32, 44, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const rig = gridState.preferredRig;
    if (rig === "cycle" && isReady(gridState.sprites.cycleHelix)) {
      drawVehicleSprite(ctx, gridState.sprites.cycleHelix, px - GRID_CONFIG.cycleSize * 0.5, py - GRID_CONFIG.cycleSize * 0.5, GRID_CONFIG.cycleSize, GRID_CONFIG.cycleSize);
      return;
    }
    if (rig === "semi" && isReady(gridState.sprites.truckFront)) {
      drawVehicleSprite(ctx, gridState.sprites.truckFront, px - GRID_CONFIG.semiW * 0.5, py - GRID_CONFIG.semiH * 0.5, GRID_CONFIG.semiW, GRID_CONFIG.semiH);
      return;
    }
    if (isReady(gridState.sprites.helixSuv)) {
      drawVehicleSprite(ctx, gridState.sprites.helixSuv, px - 34, py - 46, 68, 92);
    }
  }

  function render313Overlay(ctx, primaryCanvas, now) {
    if (!ctx || !primaryCanvas) return;
    const w = primaryCanvas.width || 360;
    const h = primaryCanvas.height || 260;
    ctx.clearRect(0, 0, w, h);

    if (isRunBreached()) return;

    const freeway = isFreewayActive();
    const laneCount = getLaneCount();

    const maxLane = laneCount - 1;
    gridState.currentLane = Math.max(0, Math.min(maxLane, gridState.currentLane));
    const goalX = getLaneX(primaryCanvas, gridState.currentLane);
    if (gridState.smoothCarX === null) gridState.smoothCarX = goalX;
    gridState.smoothCarX += (goalX - gridState.smoothCarX) * 0.35;
    if (Math.abs(goalX - gridState.smoothCarX) < 0.75) gridState.smoothCarX = goalX;
    syncPlayerCoordinates(gridState.smoothCarX, gridState.currentLane);

    updateGridEntities(w, h, now);

    ctx.save();

    if (freeway) {
      const fwGrad = ctx.createLinearGradient(0, 0, 0, h);
      fwGrad.addColorStop(0, "rgba(14, 116, 144, 0.24)");
      fwGrad.addColorStop(0.55, "rgba(15, 23, 42, 0.14)");
      fwGrad.addColorStop(1, "rgba(30, 27, 75, 0.26)");
      ctx.fillStyle = fwGrad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = "rgba(56, 189, 248, 0.42)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(12, 0); ctx.lineTo(12, h);
      ctx.moveTo(w - 12, 0); ctx.lineTo(w - 12, h);
      ctx.stroke();

      ctx.strokeStyle = "rgba(253, 224, 71, 0.24)";
      ctx.setLineDash([16, 16]);
      ctx.lineDashOffset = -gridState.roadScrollPx;
      for (let i = 0; i < laneCount - 1; i++) {
        const divX = (getLaneX(primaryCanvas, i) + getLaneX(primaryCanvas, i + 1)) * 0.5;
        ctx.beginPath();
        ctx.moveTo(divX, 0);
        ctx.lineTo(divX, h);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    gridState.orbs.forEach(function (orb) {
      const spec = ORB_SPECS[orb.key] || ORB_SPECS.yellow;
      ctx.fillStyle = spec.fill;
      ctx.strokeStyle = spec.stroke;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    gridState.cars.forEach(function (car) {
      const spr = car.facing === "front" ? gridState.sprites.carFront : gridState.sprites.carRear;
      if (!isReady(spr)) return;
      drawVehicleSprite(ctx, spr, car.x - GRID_CONFIG.carW * 0.5, car.y - GRID_CONFIG.carH * 0.5, GRID_CONFIG.carW, GRID_CONFIG.carH);
    });

    gridState.trucks.forEach(function (trk) {
      const spr = trk.facing === "front" ? gridState.sprites.truckFront : gridState.sprites.truckRear;
      if (!isReady(spr)) return;
      const scale = trk.isBoss ? 1.25 : 1.0;
      const dw = Math.round(GRID_CONFIG.truckW * scale);
      const dh = Math.round(GRID_CONFIG.truckH * scale);
      drawVehicleSprite(ctx, spr, trk.x - dw * 0.5, trk.y - dh * 0.5, dw, dh);
    });

    const px = gridState.smoothCarX;
    const py = h * 0.74;
    const tierSpec = COLOR_TIERS[gridState.colorTierIdx] || COLOR_TIERS[0];
    drawSingleActivePlayerRig(ctx, px, py, tierSpec);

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
        ctx.drawImage(gridState.sprites.zokitoStar, gridState.rescueBeam.fromX - 24, gridState.rescueBeam.fromY - 24, 48, 48);
      }
      ctx.restore();
    }

    if (now < gridState.domeUntil) {
      ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
      ctx.strokeStyle = "rgba(125, 211, 252, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    gridState.projectiles.forEach(function (pr) {
      ctx.fillStyle = pr.color || "#fde047";
      ctx.beginPath();
      ctx.arc(pr.x, pr.y, 4.5, 0, Math.PI * 2);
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

    ctx.globalAlpha = 1;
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
        guardRunnerCanvasAgainstBoxDrawings(primary);
        ensureRigPickerUI(primary);
        const overlay = ensureOverlayCanvas(primary);
        if (primary && overlay) {
          const octx = overlay.getContext("2d");
          if (octx) render313Overlay(octx, primary, Date.now());
        }
      } else {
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
      if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") steerLane(-1);
      else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") steerLane(1);
      else if (ev.key === " ") fireVolley(Date.now());
      else if (ev.key === "e" || ev.key === "E") triggerZokitoTractorRescue();
      else if (ev.key === "c" || ev.key === "C") cycleRig();
    }, true);

    document.addEventListener("click", function (ev) {
      if (!isDetroitContextActive()) return;
      const btn = ev.target && ev.target.closest ? ev.target.closest("button, [role='button'], .btn") : null;
      if (!btn) return;
      const lbl = ((btn.textContent || "") + " " + (btn.id || "")).toLowerCase();
      if (lbl.indexOf("steer left") !== -1 || lbl === "left") steerLane(-1);
      else if (lbl.indexOf("steer right") !== -1 || lbl === "right") steerLane(1);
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
