/**
 * rfl-detroit-313.js (v1.0.3 - Cleaned Marcus Prime '313 Grid Module:
 * suppresses road-lane box outlines on runnerCanvas, keeps Detroit '313
 * strictly to Ouroboros cars/trucks & 313 rigs, and guards mode transitions)
 */
(function initMarcusPrime313Grid() {
  "use strict";

  if (window.RFLDetroit313Loaded && window.RFLDetroit313Version === "1.0.3") return;
  window.RFLDetroit313Loaded = true;
  window.RFLDetroit313Version = "1.0.3";

  const MODULE_VERSION = "1.0.3";
  const REPO_PAGES_BASE = "https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/";

  const GRID_CONFIG = {
    totalLaps: 15,
    freewayStartLap: 2,
    sideScrollStartLap: 11,
    woodwardLanes: 3,
    freewayLanes: 5,
    sideScrollLaneRatios: [0.34, 0.52, 0.70, 0.85],
    roadTopRatio: 0.23,
    roadBotRatio: 0.91,
    carW: 54,
    carH: 78,
    sideCarW: 86,
    sideCarH: 50,
    truckW: 62,
    truckH: 82,
    sideTruckW: 96,
    sideTruckH: 56,
    cycleSize: 84,
    ironcladHeight: 112,
    orbSpawnMs: 1650,
    hazardSpawnMs: 1850,
    villainAttackMs: 2050,
    streetKillsForBoss: 6
  };

  const ORB_SPECS = {
    yellow: { pts: 100, ore: 3, charge: 10, fill: "#fde047", stroke: "#fef08a", label: "Yellow Orb" },
    lightBlue: { pts: 200, ore: 8, charge: 22, fill: "#38bdf8", stroke: "#bae6fd", label: "Light-Blue Orb" },
    gold: { pts: 450, ore: 20, charge: 35, fill: "#f59e0b", stroke: "#fde68a", label: "Gold Orb" },
    larimarViolet: { pts: 600, ore: 25, charge: 45, fill: "#c084fc", stroke: "#e9d5ff", label: "Larimar-Violet Orb" }
  };

  const gridState = {
    active: false,
    lap: 1,
    miles: 0,
    lastMileTickAt: 0,
    freewayForced: false,
    sideScrollForced: false,
    preferredRig: "car",
    currentLane: 1,
    smoothCarX: null,
    sideLaneIdx: 1,
    roadScrollPx: 0,
    streetKills: 0,
    bossActive: false,
    bossHp: 6,
    bossMaxHp: 6,
    kineticCharge: 0,
    domeUntil: 0,
    turboUntil: 0,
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
    loadSprite("carSide", "ouroboros-car-side.png");
    loadSprite("truckFront", "ouroboros-truck-front.png");
    loadSprite("truckRear", "ouroboros-truck-rear.png");
    loadSprite("truckSide", "ouroboros-truck-side.png");
    loadSprite("cycleHelix", "marcus-prime-313-cycle-helix.png", "25749.png");
    loadSprite("zokitoStar", "zokito-star-interceptor-helix.png");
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

  /**
   * Guards runnerCanvas against stray box/rectangle placeholders drawn in the
   * road lane area when real Ouroboros car/truck sprites are available.
   */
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

  function isSideScrollActive() {
    return Boolean(gridState.sideScrollForced);
  }

  function getLaneCount() {
    return isFreewayActive() ? GRID_CONFIG.freewayLanes : GRID_CONFIG.woodwardLanes;
  }

  function getLaneX(canvas, laneIdx) {
    const w = (canvas && canvas.width) || 360;
    const count = getLaneCount();
    const margin = Math.max(36, Math.floor(w * 0.14));
    const usableW = Math.max(150, w - margin * 2);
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

    if (isSideScrollActive()) {
      const maxRow = GRID_CONFIG.sideScrollLaneRatios.length - 1;
      gridState.sideLaneIdx = Math.max(0, Math.min(maxRow, gridState.sideLaneIdx + delta));
      return;
    }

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

  function awardRewards(pts, ore) {
    const p = Number(pts || 0);
    const o = Number(ore || 0);
    try {
      if (window.RFLBridge && typeof window.RFLBridge.syncWallet === "function") {
        window.RFLBridge.syncWallet(p, o, p);
      } else if (typeof window.addLegacyPoints === "function") {
        window.addLegacyPoints(p);
      }
    } catch (_) {}
  }

  function announceRadio(msg) {
    if (!msg) return;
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
    const side = isSideScrollActive();
    const ox = gridState.smoothCarX !== null ? gridState.smoothCarX : (side ? w * 0.24 : w * 0.5);
    const oy = side ? h * GRID_CONFIG.sideScrollLaneRatios[gridState.sideLaneIdx] : h * 0.74;

    gridState.projectiles.push({
      x: ox + (side ? 24 : 0),
      y: oy - (side ? 0 : 22),
      vx: side ? 7.5 : 0,
      vy: side ? 0 : -7.5,
      color: "#fde047"
    });
  }

  function collectOrb(orbKey) {
    const spec = ORB_SPECS[orbKey] || ORB_SPECS.yellow;
    gridState.kineticCharge = Math.min(100, gridState.kineticCharge + spec.charge);
    if (orbKey === "yellow" || orbKey === "gold") {
      gridState.turboUntil = Math.max(gridState.turboUntil, Date.now() + 2200);
    }
    if (orbKey === "larimarViolet") {
      activateKineticDome(5000);
    }
    awardRewards(spec.pts, spec.ore);
  }

  function updateGridEntities(w, h, now) {
    const side = isSideScrollActive();
    const freeway = isFreewayActive();
    const isTurbo = now < gridState.turboUntil;
    const campaignsActive = Boolean(window.RFLCampaigns && window.RFLCampaigns.state && window.RFLCampaigns.state.enabled);

    if (!gridState.lastMileTickAt) gridState.lastMileTickAt = now;
    const dtSec = Math.min(0.25, Math.max(0, (now - gridState.lastMileTickAt) / 1000));
    gridState.lastMileTickAt = now;
    gridState.miles += dtSec * (freeway ? 2.4 : 1.7) * (isTurbo ? 1.45 : 1.0);
    gridState.roadScrollPx = (gridState.roadScrollPx + (isTurbo ? 12 : 5.5)) % 256;

    if (now - gridState.lastOrbSpawnAt > GRID_CONFIG.orbSpawnMs && gridState.orbs.length < 4) {
      gridState.lastOrbSpawnAt = now;
      const keys = Object.keys(ORB_SPECS);
      const picked = keys[Math.floor(Math.random() * keys.length)];
      const c = findPrimaryCanvas();
      const laneIdx = Math.floor(Math.random() * getLaneCount());
      const rowRatio = GRID_CONFIG.sideScrollLaneRatios[Math.floor(Math.random() * GRID_CONFIG.sideScrollLaneRatios.length)];
      gridState.orbs.push({
        key: picked,
        x: side ? w + 18 : getLaneX(c, laneIdx),
        y: side ? h * rowRatio : 16,
        vx: side ? -(isTurbo ? 7.8 : 4.2) : 0,
        vy: side ? 0 : (isTurbo ? 6.5 : 3.2),
        r: 7.5
      });
    }

    if (!side && !gridState.bossActive && gridState.streetKills >= GRID_CONFIG.streetKillsForBoss) {
      gridState.bossActive = true;
      gridState.bossHp = gridState.bossMaxHp;
      gridState.trucks.push({
        x: w * 0.5,
        y: 28,
        vx: 0,
        vy: 1.0,
        facing: "front",
        hp: gridState.bossMaxHp,
        isBoss: true
      });
      announceRadio("Marcus Prime (313): 'Ouroboros Syndicate boss truck locked on—clear him to push the grid!'");
    }

    const totalTraffic = gridState.cars.length + gridState.trucks.length;
    if (now - gridState.lastHazardSpawnAt > GRID_CONFIG.hazardSpawnMs && totalTraffic < 5) {
      gridState.lastHazardSpawnAt = now;
      const c = findPrimaryCanvas();
      const laneIdx = Math.floor(Math.random() * getLaneCount());
      const rowRatio = GRID_CONFIG.sideScrollLaneRatios[Math.floor(Math.random() * GRID_CONFIG.sideScrollLaneRatios.length)];
      const spawnTruck = Math.random() < 0.46;

      if (side) {
        if (spawnTruck) {
          gridState.trucks.push({
            x: w + 42,
            y: h * rowRatio,
            vx: -2.4,
            vy: 0,
            facing: "side",
            hp: 3,
            isBoss: false
          });
        } else {
          gridState.cars.push({
            x: w + 34,
            y: h * rowRatio,
            vx: -3.2,
            vy: 0,
            facing: "side"
          });
        }
      } else {
        const oncoming = gridState.cars.filter(function (e) { return e.facing === "front"; }).length +
          gridState.trucks.filter(function (e) { return e.facing === "front"; }).length < 3;
        const facing = oncoming ? "front" : "rear";
        const lx = getLaneX(c, laneIdx);

        if (spawnTruck) {
          gridState.trucks.push({
            x: lx,
            y: oncoming ? 22 : h - 22,
            vx: 0,
            vy: oncoming ? 2.1 : -1.45,
            facing: facing,
            hp: 2,
            isBoss: false
          });
        } else {
          gridState.cars.push({
            x: lx,
            y: oncoming ? 22 : h - 22,
            vx: 0,
            vy: oncoming ? 2.6 : -1.75,
            facing: facing
          });
        }
      }
    }

    const px = gridState.smoothCarX !== null ? gridState.smoothCarX : (side ? w * 0.24 : w * 0.5);
    const py = side ? h * GRID_CONFIG.sideScrollLaneRatios[gridState.sideLaneIdx] : h * 0.74;

    for (let i = gridState.orbs.length - 1; i >= 0; i--) {
      const orb = gridState.orbs[i];
      orb.x += orb.vx;
      orb.y += orb.vy;
      if (orb.x < -30 || orb.x > w + 30 || orb.y < -30 || orb.y > h + 30) {
        gridState.orbs.splice(i, 1);
        continue;
      }
      if (Math.hypot(orb.x - px, orb.y - py) <= orb.r + 24) {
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
      if (car.x < -50 || car.x > w + 50 || car.y < -50 || car.y > h + 50) {
        gridState.cars.splice(cIdx, 1);
      }
    }

    for (let tIdx = gridState.trucks.length - 1; tIdx >= 0; tIdx--) {
      const trk = gridState.trucks[tIdx];
      trk.x += trk.vx;
      trk.y += trk.vy;
      if (trk.isBoss && trk.y > h * 0.28) {
        trk.vy = 0;
        trk.x += Math.sin(now * 0.002) * 1.4;
      }
      if (trk.x < -60 || trk.x > w + 60 || trk.y < -60 || trk.y > h + 60) {
        gridState.trucks.splice(tIdx, 1);
      }
    }

    for (let pIdx = gridState.projectiles.length - 1; pIdx >= 0; pIdx--) {
      const pr = gridState.projectiles[pIdx];
      pr.x += pr.vx;
      pr.y += pr.vy;
      if (pr.x < -20 || pr.x > w + 20 || pr.y < -20 || pr.y > h + 20) {
        gridState.projectiles.splice(pIdx, 1);
        continue;
      }

      let hit = false;
      for (let d = gridState.cars.length - 1; d >= 0; d--) {
        if (Math.hypot(gridState.cars[d].x - pr.x, gridState.cars[d].y - pr.y) < 30) {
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
          if (Math.hypot(mt.x - pr.x, mt.y - pr.y) < 36) {
            mt.hp -= 1;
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

  function render313Overlay(ctx, primaryCanvas, now) {
    if (!ctx || !primaryCanvas) return;
    const w = primaryCanvas.width || 360;
    const h = primaryCanvas.height || 260;
    const side = isSideScrollActive();
    const freeway = isFreewayActive();

    const maxLane = getLaneCount() - 1;
    gridState.currentLane = Math.max(0, Math.min(maxLane, gridState.currentLane));
    const goalX = getLaneX(primaryCanvas, gridState.currentLane);
    if (gridState.smoothCarX === null) gridState.smoothCarX = goalX;
    gridState.smoothCarX += (goalX - gridState.smoothCarX) * 0.35;
    if (Math.abs(goalX - gridState.smoothCarX) < 0.75) gridState.smoothCarX = goalX;
    syncPlayerCoordinates(gridState.smoothCarX, gridState.currentLane);

    updateGridEntities(w, h, now);

    ctx.clearRect(0, 0, w, h);
    ctx.save();

    if (freeway) {
      ctx.strokeStyle = "rgba(56, 189, 248, 0.32)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(14, h);
      ctx.moveTo(w - 14, 0);
      ctx.lineTo(w - 14, h);
      ctx.stroke();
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
      const spr = side
        ? gridState.sprites.carSide
        : (car.facing === "front" ? gridState.sprites.carFront : gridState.sprites.carRear);
      if (!isReady(spr)) return;
      const dw = side ? GRID_CONFIG.sideCarW : GRID_CONFIG.carW;
      const dh = side ? GRID_CONFIG.sideCarH : GRID_CONFIG.carH;
      ctx.save();
      ctx.translate(car.x, car.y);
      if (side && car.vx > 0) ctx.scale(-1, 1);
      drawVehicleSprite(ctx, spr, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();
    });

    gridState.trucks.forEach(function (trk) {
      const spr = side
        ? gridState.sprites.truckSide
        : (trk.facing === "front" ? gridState.sprites.truckFront : gridState.sprites.truckRear);
      if (!isReady(spr)) return;
      const scale = trk.isBoss ? 1.22 : 1.0;
      const dw = Math.round((side ? GRID_CONFIG.sideTruckW : GRID_CONFIG.truckW) * scale);
      const dh = Math.round((side ? GRID_CONFIG.sideTruckH : GRID_CONFIG.truckH) * scale);
      ctx.save();
      ctx.translate(trk.x, trk.y);
      if (side && trk.vx > 0) ctx.scale(-1, 1);
      drawVehicleSprite(ctx, spr, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();
    });

    const px = gridState.smoothCarX;
    const py = side ? h * GRID_CONFIG.sideScrollLaneRatios[gridState.sideLaneIdx] : h * 0.74;
    if (gridState.preferredRig === "cycle" && isReady(gridState.sprites.cycleHelix)) {
      ctx.save();
      ctx.translate(px, py);
      if (side) ctx.rotate(Math.PI * 0.5);
      ctx.drawImage(gridState.sprites.cycleHelix, -GRID_CONFIG.cycleSize * 0.5, -GRID_CONFIG.cycleSize * 0.5, GRID_CONFIG.cycleSize, GRID_CONFIG.cycleSize);
      ctx.restore();
    }

    if (now < gridState.domeUntil) {
      ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
      ctx.strokeStyle = "rgba(125, 211, 252, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, 38, 0, Math.PI * 2);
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

      if (active) {
        preload313Sprites();
        const primary = findPrimaryCanvas();
        guardRunnerCanvasAgainstBoxDrawings(primary);
        const overlay = ensureOverlayCanvas(primary);
        if (primary && overlay) {
          const octx = overlay.getContext("2d");
          if (octx) render313Overlay(octx, primary, Date.now());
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

    window.addEventListener("keydown", function (ev) {
      if (!isDetroitContextActive()) return;
      if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") steerLane(-1);
      else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") steerLane(1);
      else if (ev.key === " ") fireVolley(Date.now());
    }, true);

    document.addEventListener("click", function (ev) {
      if (!isDetroitContextActive()) return;
      const btn = ev.target && ev.target.closest ? ev.target.closest("button, [role='button'], .btn") : null;
      if (!btn) return;
      const lbl = ((btn.textContent || "") + " " + (btn.id || "")).toLowerCase();
      if (lbl.indexOf("steer left") !== -1 || lbl === "left") steerLane(-1);
      else if (lbl.indexOf("steer right") !== -1 || lbl === "right") steerLane(1);
      else if (lbl.indexOf("shield") !== -1 || lbl.indexOf("dome") !== -1 || lbl.indexOf("shockwave") !== -1) {
        activateKineticDome(5200);
      } else if (lbl.indexOf("fire") !== -1 || lbl.indexOf("missile") !== -1 || lbl.indexOf("volt") !== -1) {
        fireVolley(Date.now());
      } else if (lbl.indexOf("cycle") !== -1 || lbl.indexOf("bike") !== -1) {
        gridState.preferredRig = gridState.preferredRig === "car" ? "cycle" : "car";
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
    steerLane: steerLane,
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
