/**
 * rfl-vanguard-campaigns.js (v2.35 - Enlarged Distinct Vehicle Chassis Pass on Detroit '313,
 * Clean Road Clamping, Anchored Zokito Shield, Working Yellow & Red Beacons)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded) return;
  window.RFLCampaignsLoaded = true;

  const REPO_PAGES_BASE = 'https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/';
  const BOSS_ROSTER = ['Chrono Lock', 'Apex Volt', 'Magma Weaver', 'Prism Ghost'];
  const DETROIT_DISPATCH_TYPES = ['hospital', 'school', 'precinct', 'substation'];

  const CONFIG = {
    detroit: {
      totalLaps: 15,
      freewayStartLap: 2,
      apacheRespawnMs: 14000,
      warpBeaconMetersInterval: 900,
      bossTriggerMeters: 750,
      sideScrollLanes: [0.38, 0.50, 0.62, 0.74, 0.86],
      bridgeHorizonRatio: 0.24,
      bridgeRoadTopRatio: 0.30,
      bridgeRoadBotRatio: 0.94,
      helixGlowRadius: 14,
      topDownScale: 1.95,
      sideScrollScale: 2.25,
      orbs: {
        green: { pts: 200, ore: 6,  healPct: 18, charge: 12, fill: '#22c55e', ring: '#86efac' },
        gold:  { pts: 500, ore: 15, healPct: 0,  charge: 35, fill: '#facc15', ring: '#fef08a' },
        blue:  { pts: 150, ore: 5,  healPct: 0,  charge: 25, fill: '#38bdf8', ring: '#7dd3fc' }
      }
    },
    wakan: {
      totalWaves: 15,
      maxDepthMeters: 5000,
      safePressureMin: 30,
      safePressureMax: 70,
      drillNodeCount: 4,
      warpBeaconMetersInterval: 1050
    },
    fleet: {
      totalCycles: 5,
      sideScrollStartCycle: 2,
      sideScrollLanes: [0.24, 0.42, 0.60, 0.78],
      beamBaseDmg: 155,
      beamSurgeDmg: 280,
      chronolockMultiplier: 2.25,
      warpBeaconMetersInterval: 1150
    }
  };

  function getDetroitStageMode(lap) {
    const l = Math.max(1, Math.min(15, Number(lap || 1)));
    if (l === 15) return 'finale';
    return l % 2 === 0 ? 'freeway' : 'topdown';
  }

  function getFleetStageMode(indexOrCycle) {
    const idx = Math.max(1, Number(indexOrCycle || 1));
    return idx % 2 === 0 ? 'side-scroll' : 'top-down';
  }

  function getBossForStage(stageNum) {
    return BOSS_ROSTER[(Math.max(1, Number(stageNum || 1)) - 1) % BOSS_ROSTER.length];
  }

  const state = {
    enabled: true,
    activeSector: 'detroit',
    perspective: 'top-down',
    detroitLap: 1,
    detroitMeters: 0,
    nextDetroitWarpAtMeters: CONFIG.detroit.warpBeaconMetersInterval,
    nextDetroitBossAtMeters: CONFIG.detroit.bossTriggerMeters,
    woodwardBoss: null,
    turboUntil: 0,
    turboMultiplier: 1.0,
    roadScrollPx: 0,
    sideScrollLaneIdx: 2,
    sideScrollLaneYRatio: 0.62,
    currentCarX: null,
    currentCarY: null,
    carWrecked: false,
    preferredRig: 'car',
    nightCruiseMode: false,
    radioTrackIdx: 0,
    radioAudioCtx: null,
    radioTimer: null,

    dispatchIndex: 0,
    cityDispatch: null,
    nextDispatchAt: 0,
    warpBeacon: null,

    ridingMotorcycleUntil: 0,
    zokitoRescueGraceUntil: 0,
    lastZokitoRescueAt: 0,
    lastHullValue: 100,

    wakanWave: 1,
    wakanMeters: 0,
    nextWakanWarpAtMeters: CONFIG.wakan.warpBeaconMetersInterval,
    wakanDepthMeters: 200,
    hullPressure: 50,
    lastPressureTickAt: 0,
    lastPressureStressDmgAt: 0,
    sonarPulseRadius: 0,
    sonarPulseActive: false,
    wakanBubbles: [],
    wakanVents: [],
    wakanBuoys: [],
    wakanHydroPumps: [],
    drillShieldAngle: 0,
    drillNodesAlive: [true, true, true, true],

    fleetCycle: 1,
    fleetMeters: 0,
    nextFleetWarpAtMeters: CONFIG.fleet.warpBeaconMetersInterval,
    fleetEnemyIndex: 1,
    lastFleetStageNum: 1,
    activeBossName: 'Chrono Lock',
    transwarpUntil: 0,
    transwarpTargetMode: 'side-scroll',
    fleetBankOffsetPx: 0,
    fleetSideLaneIdx: 1,
    fleetSideLaneYRatio: 0.42,
    trinityBeamUntil: 0,
    trinityBeamIsSurge: false,
    lastFleetHitAt: 0,

    orbs: [],
    popups: [],
    apaches: [],
    nextApacheSpawnAt: 0,
    enemyShots: [],
    droidCars: [],
    domeUntil: 0,
    kineticEnergy: 40,
    bolts: [],
    sparks: [],
    sprites: {},
    helixPhase: 0
  };

  function getRoadBoundsAtY(y, width, height) {
    const horizonY = height * 0.22;
    const t = Math.max(0, Math.min(1, (y - horizonY) / Math.max(1, height - horizonY)));
    const leftEdge = (width * 0.35) * (1 - t) + (width * 0.08) * t;
    const rightEdge = (width * 0.65) * (1 - t) + (width * 0.92) * t;
    const scale = 0.72 + t * 1.18;
    return { left: leftEdge, right: rightEdge, t, scale };
  }

  function clampToRoadX(x, y, width, height, pad) {
    const b = getRoadBoundsAtY(y, width, height);
    const margin = (pad || 22) * Math.min(1.25, b.scale);
    const minX = b.left + margin;
    const maxX = b.right - margin;
    if (maxX <= minX) return width * 0.5;
    return Math.max(minX, Math.min(maxX, x));
  }

  function getSpriteCandidates(fileName) {
    const prefix = (window.RFLBridge && typeof window.RFLBridge.getRootPrefix === 'function')
      ? window.RFLBridge.getRootPrefix()
      : './';
    return Array.from(new Set([REPO_PAGES_BASE + fileName, prefix + fileName, './' + fileName]));
  }

  function loadSprite(key, primaryFile, fallbackFile) {
    if (state.sprites[key]) return state.sprites[key];
    const candidates = getSpriteCandidates(primaryFile);
    if (fallbackFile) candidates.push.apply(candidates, getSpriteCandidates(fallbackFile));

    const img = new Image();
    img.crossOrigin = 'anonymous';
    let idx = 0;
    img.onerror = function () {
      idx += 1;
      if (idx < candidates.length) img.src = candidates[idx];
      else img._rflFailed = true;
    };
    img.src = candidates[0];
    state.sprites[key] = img;
    return img;
  }

  function isSpriteReady(img) {
    return !!(img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0 && !img._rflFailed);
  }

  function drawSpriteFitted(ctx, img, cx, cy, maxW, maxH) {
    const natW = img.naturalWidth || 1;
    const natH = img.naturalHeight || 1;
    const ratio = Math.min(maxW / natW, maxH / natH);
    const drawW = natW * ratio;
    const drawH = natH * ratio;
    ctx.drawImage(img, cx - drawW * 0.5, cy - drawH * 0.5, drawW, drawH);
  }

  function getCarHelixSprite() {
    return loadSprite('marcusCarHelix', 'marcus-prime-313-helix.png');
  }

  function getCycleSprite() {
    return loadSprite('marcusCycleHelix', 'marcus-prime-313-cycle-helix.png', '25749.png');
  }

  function getZokitoFlankerSprite() {
    return loadSprite('zokitoInterceptor', 'zokito-star-interceptor-helix.png');
  }

  function preloadCampaignSprites() {
    getCarHelixSprite();
    getCycleSprite();
    getZokitoFlankerSprite();
  }

  function triggerTurboBoost(durationMs) {
    const now = Date.now();
    state.turboUntil = Math.max(state.turboUntil, now + (durationMs || 1800));
    state.turboMultiplier = 2.45;
    state.kineticEnergy = Math.min(100, state.kineticEnergy + 10);
    const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 260;
    addPopup(w * 0.5, h * 0.52, '⚡ SUPERSONIC TURBO!', '#38bdf8');
  }

  function triggerGridShockwave(px, py) {
    activateKineticDome(4500);
    addSparks(px, py, '#38bdf8', 20);
    addPopup(px, py - 24, '⚡ GRID SHOCKWAVE!', '#fde047');

    for (let i = state.enemyShots.length - 1; i >= 0; i--) {
      if (Math.hypot(state.enemyShots[i].x - px, state.enemyShots[i].y - py) < 150) {
        state.enemyShots.splice(i, 1);
      }
    }
    for (let c = state.droidCars.length - 1; c >= 0; c--) {
      if (Math.hypot(state.droidCars[c].x - px, state.droidCars[c].y - py) < 165) {
        state.droidCars[c].hp -= 2;
        if (state.droidCars[c].hp <= 0) {
          state.droidCars.splice(c, 1);
          awardPoints(250, 10);
        }
      }
    }
    if (state.woodwardBoss && state.woodwardBoss.hp > 0) {
      state.woodwardBoss.hp = Math.max(0, state.woodwardBoss.hp - 35);
      addPopup(state.woodwardBoss.x, state.woodwardBoss.y - 16, 'SHOCKWAVE -35!', '#fde047');
    }
  }

  function setSideScrollLane(idx) {
    const lanes = CONFIG.detroit.sideScrollLanes;
    const clamped = Math.max(0, Math.min(lanes.length - 1, idx));
    state.sideScrollLaneIdx = clamped;
    state.sideScrollLaneYRatio = lanes[clamped];
  }

  function stepSideScrollLane(delta) {
    setSideScrollLane(state.sideScrollLaneIdx + delta);
  }

  function setFleetSideLane(idx) {
    const lanes = CONFIG.fleet.sideScrollLanes;
    const clamped = Math.max(0, Math.min(lanes.length - 1, idx));
    state.fleetSideLaneIdx = clamped;
    state.fleetSideLaneYRatio = lanes[clamped];
  }

  function stepFleetSideLane(delta) {
    setFleetSideLane(state.fleetSideLaneIdx + delta);
  }

  function togglePreferredRig() {
    state.preferredRig = state.preferredRig === 'car' ? 'cycle' : 'car';
    addPopup(180, 120, state.preferredRig === 'cycle' ? '🏍 VOLT CYCLE ACTIVE' : '🚗 313 HELIX CAR ACTIVE', '#38bdf8');
  }

  function toggleNightCruiseRadio() {
    state.nightCruiseMode = !state.nightCruiseMode;
    if (state.nightCruiseMode) {
      startSynthRadio();
      addPopup(180, 110, '🎵 313 NIGHT CRUISE ON', '#facc15');
    } else {
      stopSynthRadio();
      addPopup(180, 110, '⚡ PATROL MODE ON', '#38bdf8');
    }
  }

  function startSynthRadio() {
    stopSynthRadio();
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      state.radioAudioCtx = ctx;
      const notes = [146.83, 174.61, 196.00, 220.00];
      let step = 0;
      state.radioTimer = window.setInterval(function () {
        if (!state.nightCruiseMode || !state.radioAudioCtx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[step % notes.length], ctx.currentTime);
        step += 1;
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.03, ctx.currentTime + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.42);
      }, 480);
    } catch (_) {}
  }

  function stopSynthRadio() {
    if (state.radioTimer) { clearInterval(state.radioTimer); state.radioTimer = null; }
    if (state.radioAudioCtx && typeof state.radioAudioCtx.close === 'function') {
      state.radioAudioCtx.close().catch(function () {});
      state.radioAudioCtx = null;
    }
  }

  function syncFleetButtonLabels(isSideScroll) {
    const btns = document.querySelectorAll('button,[role="button"],.btn');
    btns.forEach(function (btn) {
      const raw = (btn.textContent || '').trim();
      const upper = raw.toUpperCase();
      if (!btn.dataset.rflOrigLabel && (upper.indexOf('BANK LEFT') !== -1 || upper.indexOf('BANK RIGHT') !== -1)) {
        btn.dataset.rflOrigLabel = raw;
      }
      if (!btn.dataset.rflOrigLabel) return;
      if (isSideScroll) {
        if (btn.dataset.rflOrigLabel.toUpperCase().indexOf('BANK LEFT') !== -1) btn.textContent = '▲ UP LANE';
        else if (btn.dataset.rflOrigLabel.toUpperCase().indexOf('BANK RIGHT') !== -1) btn.textContent = '▼ DOWN LANE';
      } else {
        btn.textContent = btn.dataset.rflOrigLabel;
      }
    });
  }

  function applyHullHeal(healPct) {
    if (!healPct) return;
    try {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const m = (node.nodeValue || '').match(/Hull:\s*(\d+)%/i);
        if (m) {
          const next = Math.min(100, parseInt(m[1], 10) + healPct);
          node.nodeValue = node.nodeValue.replace(/Hull:\s*\d+%/i, 'Hull: ' + next + '%');
          state.lastHullValue = next;
          break;
        }
      }
    } catch (_) {}
  }

  function applyHullDamage(dmgPct) {
    if (!dmgPct || state.nightCruiseMode) return;
    try {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const m = (node.nodeValue || '').match(/Hull:\s*(\d+)%/i);
        if (m) {
          const next = Math.max(5, parseInt(m[1], 10) - dmgPct);
          node.nodeValue = node.nodeValue.replace(/Hull:\s*\d+%/i, 'Hull: ' + next + '%');
          state.lastHullValue = next;
          break;
        }
      }
    } catch (_) {}
  }

  function awardPoints(pts, oreBonus) {
    const safePts = Number(pts || 0);
    const safeOre = Number(oreBonus || Math.max(1, Math.round(safePts / 40)));
    try {
      if (window.RFLBridge && typeof window.RFLBridge.syncWallet === 'function') {
        window.RFLBridge.syncWallet(safePts, safeOre, safePts);
      } else if (typeof window.addLegacyPoints === 'function') {
        window.addLegacyPoints(safePts);
      }
    } catch (_) {}
  }

  function addPopup(x, y, text, color) {
    state.popups.push({ x, y, vy: -1.1, text, color: color || '#fde047', alpha: 1 });
  }

  function addSparks(x, y, color, count) {
    for (let i = 0; i < (count || 8); i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.5 + Math.random() * 4.0;
      state.sparks.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1, color: color || '#fde047' });
    }
  }

  function stepAndDrawEffects(ctx) {
    ctx.save();
    for (let i = state.sparks.length - 1; i >= 0; i--) {
      const p = state.sparks[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.045;
      if (p.life <= 0) { state.sparks.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.font = '900 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (let j = state.popups.length - 1; j >= 0; j--) {
      const pop = state.popups[j];
      pop.y += pop.vy;
      pop.alpha -= 0.025;
      if (pop.alpha <= 0) { state.popups.splice(j, 1); continue; }
      ctx.globalAlpha = Math.max(0, pop.alpha);
      ctx.fillStyle = '#090d16';
      ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.restore();
  }

  // ============================================================================
  // SHARED: ORBS & RELIABLE RED WARP BEACON
  // ============================================================================

  function drawDistinctPowerOrb(ctx, orb, spec, now) {
    ctx.save();
    ctx.translate(orb.x, orb.y);
    ctx.strokeStyle = spec.ring;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, orb.r + 2.5 + Math.sin(now * 0.012) * 1.2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = spec.fill;
    ctx.beginPath();
    ctx.arc(0, 0, orb.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    if (orb.type === 'green') {
      ctx.fillRect(-1.5, -5.5, 3, 11);
      ctx.fillRect(-5.5, -1.5, 11, 3);
    } else if (orb.type === 'blue') {
      ctx.beginPath();
      ctx.moveTo(1.5, -6);
      ctx.lineTo(-3.5, 0.5);
      ctx.lineTo(0.5, 0.5);
      ctx.lineTo(-1.5, 6);
      ctx.lineTo(3.5, -0.5);
      ctx.lineTo(-0.5, -0.5);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.rotate(now * 0.006);
      ctx.beginPath();
      for (let p = 0; p < 8; p++) {
        const rad = p % 2 === 0 ? 6.5 : 2.5;
        const ang = (p * Math.PI) / 4;
        if (p === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function triggerSectorJump(nextSector, labelText, bx, by) {
    state.warpBeacon = null;
    addSparks(bx || 180, by || 130, '#ef4444', 18);
    addPopup(bx || 180, (by || 130) - 14, '🚀 WARPING -> ' + nextSector.toUpperCase() + '!', '#fde047');
    awardPoints(500, 25);

    state.activeSector = nextSector;
    state.warpBeacon = null;
    state.cityDispatch = null;
    state.woodwardBoss = null;

    try {
      if (typeof window.switchSector === 'function') window.switchSector(nextSector);
      else if (typeof window.selectSector === 'function') window.selectSector(nextSector);
      else if (typeof window.setActiveSector === 'function') window.setActiveSector(nextSector);
      else if (window.RFLBridge && typeof window.RFLBridge.switchSector === 'function') {
        window.RFLBridge.switchSector(nextSector);
      }
    } catch (_) {}
  }

  function updateAndDrawRedSectorWarpBeacon(ctx, width, height, px, py, isSideScroll, now) {
    let meters = 0;
    let nextMilestone = 900;
    let interval = 900;
    let nextSector = 'wakan';
    let label = 'RED WARP: WAKAN SUB';

    if (state.activeSector === 'detroit') {
      meters = state.detroitMeters;
      nextMilestone = state.nextDetroitWarpAtMeters;
      interval = CONFIG.detroit.warpBeaconMetersInterval;
      nextSector = 'wakan';
      label = 'RED WARP: WAKAN SUB';
    } else if (state.activeSector === 'wakan') {
      meters = state.wakanMeters;
      nextMilestone = state.nextWakanWarpAtMeters;
      interval = CONFIG.wakan.warpBeaconMetersInterval;
      nextSector = 'fleet';
      label = 'RED WARP: STAR FLEET';
    } else {
      meters = state.fleetMeters;
      nextMilestone = state.nextFleetWarpAtMeters;
      interval = CONFIG.fleet.warpBeaconMetersInterval;
      nextSector = 'detroit';
      label = 'RED WARP: DETROIT 313';
    }

    if (!state.warpBeacon && meters >= nextMilestone) {
      if (state.activeSector === 'detroit') state.nextDetroitWarpAtMeters += interval;
      else if (state.activeSector === 'wakan') state.nextWakanWarpAtMeters += interval;
      else state.nextFleetWarpAtMeters += interval;

      const startY = isSideScroll ? py : height * 0.30;
      state.warpBeacon = {
        x: isSideScroll ? width + 24 : clampToRoadX(px, startY, width, height, 24),
        y: isSideScroll ? py : startY,
        nextSector,
        label
      };
    }

    const wb = state.warpBeacon;
    if (!wb) return;

    const spd = (isSideScroll ? 3.0 : 2.7) * state.turboMultiplier;
    if (isSideScroll) {
      wb.x -= spd;
    } else {
      wb.y += spd;
      wb.x = clampToRoadX(wb.x, wb.y, width, height, 20);
    }

    const bScale = isSideScroll ? 1 : getRoadBoundsAtY(wb.y, width, height).scale;
    const pulse = (20 + Math.sin(now * 0.015) * 3.5) * Math.max(0.8, bScale);
    ctx.save();
    ctx.strokeStyle = '#ef4444';
    ctx.fillStyle = 'rgba(239, 68, 68, 0.30)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(wb.x, wb.y, pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(wb.x, wb.y, Math.max(7, 10 * bScale), 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fecaca';
    ctx.font = '900 8.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(wb.label, wb.x, wb.y - pulse - 6);
    ctx.restore();

    if (Math.hypot(wb.x - px, wb.y - py) < pulse + 36) {
      triggerSectorJump(wb.nextSector, wb.label, wb.x, wb.y);
      return;
    }

    if (wb.y > height + 44 || wb.x < -44) {
      state.warpBeacon = null;
      addPopup(px, py - 18, 'STAYING IN SECTOR', '#94a3b8');
    }
  }

  // ============================================================================
  // 1. DETROIT '313: BIGGER CHASSIS SILHOUETTES, CLEAN ROAD & ZOKITO SHIELD
  // ============================================================================

  function resolveLiveCarPosition(width, height, playerRect) {
    const isSide = state.perspective === 'side-scroll';
    const targetY = isSide ? height * state.sideScrollLaneYRatio : height * 0.78;
    let px = typeof state.currentCarX === 'number' ? state.currentCarX : (isSide ? width * 0.28 : width * 0.5);
    let py = typeof state.currentCarY === 'number' ? state.currentCarY : targetY;

    if (playerRect && typeof playerRect.x === 'number' && typeof playerRect.w === 'number') {
      const candX = playerRect.x + playerRect.w * 0.5;
      if (candX > 24 && candX < width - 24) px = candX;
    }

    if (isSide) {
      py += (targetY - py) * 0.35;
      if (Math.abs(targetY - py) < 0.6) py = targetY;
    } else {
      py = height * 0.78;
      px = clampToRoadX(px, py, width, height, 26);
    }

    state.currentCarX = px;
    state.currentCarY = py;
    return { x: px, y: py };
  }

  function isZokitoRescueActive(now) {
    return now < state.ridingMotorcycleUntil || now < state.zokitoRescueGraceUntil;
  }

  function triggerZokitoRescueAssist(px, py, now) {
    if (now - state.lastZokitoRescueAt < 5000) return;
    state.lastZokitoRescueAt = now;
    state.zokitoRescueGraceUntil = now + 5000;
    state.domeUntil = Math.max(state.domeUntil, now + 5000);
    state.kineticEnergy = Math.min(100, state.kineticEnergy + 20);
    applyHullHeal(18);
    addSparks(px, py, '#38bdf8', 14);
    addPopup(px, py - 18, 'ZOKITO RESCUE + INHERITED SHIELD!', '#38bdf8');
  }

  function checkCarBlowUpAndMotorcyclePickup(now) {
    if (state.activeSector !== 'detroit') return;
    const bodyTxt = document.body ? document.body.innerText || '' : '';
    const hullMatch = bodyTxt.match(/Hull:\s*(\d+)%/i);
    const hullNow = hullMatch ? parseInt(hullMatch[1], 10) : null;
    const wrecked = bodyTxt.toUpperCase().indexOf('INTERCEPTOR DESTROYED') !== -1 || (hullNow !== null && hullNow <= 0);

    if (wrecked) {
      state.carWrecked = true;
      state.domeUntil = Math.max(state.domeUntil, now + 5500);
      if (now >= state.ridingMotorcycleUntil) {
        state.ridingMotorcycleUntil = now + 15000;
        addPopup(state.currentCarX || 180, (state.currentCarY || 200) - 16, '🏍 ZOKITO RESCUE RIG + FULL KIT!', '#38bdf8');
      }
      state.lastHullValue = 0;
    } else if (hullNow !== null && hullNow > 0) {
      if (hullNow <= 15 && state.lastHullValue > 15) {
        triggerZokitoRescueAssist(state.currentCarX || 180, state.currentCarY || 200, now);
      }
      if (state.carWrecked && state.lastHullValue === 0) state.carWrecked = false;
      state.lastHullValue = hullNow;
    }
  }

  function drawPseudo3DWoodwardChaseScene(ctx, width, height, now) {
    const horizonY = height * 0.22;
    const isBoosting = state.turboMultiplier > 1.25;

    ctx.save();
    ctx.fillStyle = '#070c18';
    ctx.fillRect(0, 0, width, horizonY);

    const skyShift = (state.roadScrollPx * 0.22) % 140;
    ctx.fillStyle = '#0c162b';
    for (let x = -140 - skyShift; x < width + 140; x += 140) {
      ctx.fillRect(x + 12, horizonY - 26, 22, 26);
      ctx.fillRect(x + 16, horizonY - 32, 14, 6);
      ctx.fillRect(x + 54, horizonY - 36, 28, 36);
      ctx.fillRect(x + 48, horizonY - 22, 9, 22);
      ctx.fillRect(x + 81, horizonY - 22, 9, 22);
      ctx.fillStyle = isBoosting ? '#38bdf8' : '#facc15';
      ctx.fillRect(x + 20, horizonY - 22, 2.5, 2.5);
      ctx.fillRect(x + 62, horizonY - 28, 2.5, 2.5);
      ctx.fillRect(x + 71, horizonY - 18, 2.5, 2.5);
      ctx.fillStyle = '#0c162b';
    }

    const topLeft = width * 0.35;
    const topRight = width * 0.65;
    const botLeft = width * 0.08;
    const botRight = width * 0.92;

    ctx.fillStyle = '#0d1424';
    ctx.beginPath();
    ctx.moveTo(topLeft, horizonY);
    ctx.lineTo(topRight, horizonY);
    ctx.lineTo(botRight, height);
    ctx.lineTo(botLeft, height);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = isBoosting ? '#38bdf8' : '#f59e0b';
    ctx.lineWidth = isBoosting ? 2.8 : 2.0;
    ctx.beginPath();
    ctx.moveTo(topLeft, horizonY);
    ctx.lineTo(botLeft, height);
    ctx.moveTo(topRight, horizonY);
    ctx.lineTo(botRight, height);
    ctx.stroke();

    [-0.25, 0.25].forEach(function (offset) {
      for (let seg = 0; seg < 6; seg++) {
        const rawT = ((seg / 6) + (state.roadScrollPx % 60) / 60) % 1;
        const t1 = Math.pow(rawT, 1.45);
        const t2 = Math.min(1, Math.pow(rawT + 0.09, 1.45));
        const y1 = horizonY + (height - horizonY) * t1;
        const y2 = horizonY + (height - horizonY) * t2;
        const c1 = width * 0.5 + offset * width * (0.30 + 0.84 * t1);
        const c2 = width * 0.5 + offset * width * (0.30 + 0.84 * t2);

        ctx.strokeStyle = isBoosting ? 'rgba(125, 211, 252, 0.75)' : 'rgba(250, 204, 21, 0.52)';
        ctx.lineWidth = 1.2 + t2 * 2.2;
        ctx.beginPath();
        ctx.moveTo(c1, y1);
        ctx.lineTo(c2, y2);
        ctx.stroke();
      }
    });

    for (let b = 0; b < 3; b++) {
      const t = ((b / 3) + (state.roadScrollPx % 80) / 80) % 1;
      const pT = Math.pow(t, 1.35);
      const by = horizonY + 12 + (height - horizonY - 16) * pT;
      const curbL = topLeft * (1 - pT) + botLeft * pT;
      const curbR = topRight * (1 - pT) + botRight * pT;
      const bw = Math.max(10, Math.min(26, curbL - 8));
      const bh = 16 + pT * 24;

      ctx.fillStyle = '#0f1a30';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.1;
      ctx.fillRect(Math.max(2, curbL - bw - 4), by - bh * 0.5, bw, bh);
      ctx.strokeRect(Math.max(2, curbL - bw - 4), by - bh * 0.5, bw, bh);

      const rw = Math.max(10, Math.min(26, width - curbR - 8));
      ctx.fillRect(Math.min(width - rw - 2, curbR + 4), by - bh * 0.5, rw, bh);
      ctx.strokeRect(Math.min(width - rw - 2, curbR + 4), by - bh * 0.5, rw, bh);
    }

    if (isBoosting) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 2;
      for (let s = 0; s < 10; s++) {
        const sx = s < 5 ? 6 + s * 8 : width - 6 - (s - 5) * 8;
        const sy = ((now * 0.6 + s * 47) % height);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, Math.min(height, sy + 28));
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  function drawMarcus313Interceptor(ctx, px, py, now, isSideScroll) {
    if (state.carWrecked) return;
    const carImg = getCarHelixSprite();
    const roadScale = isSideScroll ? CONFIG.detroit.sideScrollScale : getRoadBoundsAtY(py, ctx.canvas.width, ctx.canvas.height).scale * CONFIG.detroit.topDownScale;

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(roadScale, roadScale);
    if (isSideScroll) ctx.rotate(Math.PI / 2);

    // Underglow & sculpted muscle/interceptor chassis silhouette so lines read clearly
    ctx.fillStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 19, 27, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isSpriteReady(carImg)) {
      drawSpriteFitted(ctx, carImg, 0, 0, 52, 66);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-12, -24);
      ctx.lineTo(12, -24);
      ctx.lineTo(16, -6);
      ctx.lineTo(15, 22);
      ctx.lineTo(-15, 22);
      ctx.lineTo(-16, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Windshield, hood vents & dual rear thruster accents
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-10, -10, 20, 8);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-11, 18, 6, 4);
      ctx.fillRect(5, 18, 6, 4);
    }
    ctx.restore();
  }

  function drawScoutMotorcyclePatrol(ctx, x, y, now, isSideScroll, scaleMul) {
    const img = getCycleSprite();
    const sc = scaleMul || 2.35;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    if (isSideScroll) ctx.rotate(Math.PI / 2);

    ctx.fillStyle = 'rgba(250, 204, 21, 0.20)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 14, 23, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isSpriteReady(img)) {
      drawSpriteFitted(ctx, img, 0, 0, 48, 60);
    } else {
      ctx.fillStyle = '#0284c7';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-9, -20, 18, 40, 7);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawAmbassadorBridgeScene(ctx, width, height, now) {
    const horizonY = height * CONFIG.detroit.bridgeHorizonRatio;
    const roadTop = height * CONFIG.detroit.bridgeRoadTopRatio;
    const roadBot = height * CONFIG.detroit.bridgeRoadBotRatio;
    const roadScroll = state.roadScrollPx % 120;

    ctx.save();
    ctx.fillStyle = '#060a13';
    ctx.fillRect(0, 0, width, horizonY);

    [width * 0.34, width * 0.66].forEach(function (tx) {
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(tx - 5, roadTop);
      ctx.lineTo(tx - 3, 8);
      ctx.moveTo(tx + 5, roadTop);
      ctx.lineTo(tx + 3, 8);
      ctx.stroke();
    });

    ctx.fillStyle = '#0369a1';
    ctx.fillRect(0, horizonY, width, roadTop - horizonY);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, roadTop, width, height - roadTop);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, roadTop);
    ctx.lineTo(width, roadTop);
    ctx.moveTo(0, roadBot);
    ctx.lineTo(width, roadBot);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(250, 204, 21, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([20, 14]);
    ctx.lineDashOffset = roadScroll;
    [0.44, 0.56, 0.68, 0.80].forEach(function (ratio) {
      const y = height * ratio;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawCityLandmarkBuilding(ctx, kind, lx, ly, now) {
    ctx.save();
    ctx.translate(lx, ly);

    ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-44, -13, 30, 26, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = kind === 'hospital' ? '#f8fafc' : (kind === 'school' ? '#facc15' : '#1e3a8a');
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-10, -20, 44, 40, 5);
    ctx.fill();
    ctx.stroke();

    ctx.font = '900 8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    if (kind === 'hospital') {
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(10, -14, 5, 15);
      ctx.fillRect(5, -9, 15, 5);
      ctx.fillStyle = '#0f172a';
      ctx.fillText('HOSPITAL', 12, 14);
    } else if (kind === 'school') {
      ctx.fillStyle = '#0f172a';
      ctx.fillText('SCHOOL', 12, 3);
      ctx.fillText('BUS STOP', 12, 13);
    } else if (kind === 'precinct') {
      ctx.fillStyle = '#facc15';
      ctx.fillText('313 HQ', 12, 5);
    } else {
      ctx.fillStyle = '#facc15';
      ctx.fillText('⚡ GRID', 12, 5);
    }
    ctx.restore();
  }

  function updateAndDrawDetroitCityDispatch(ctx, width, height, px, py, isSideScroll, now) {
    if (!state.cityDispatch && now >= state.nextDispatchAt) {
      const kind = DETROIT_DISPATCH_TYPES[state.dispatchIndex % DETROIT_DISPATCH_TYPES.length];
      state.dispatchIndex += 1;
      const laneRatio = CONFIG.detroit.sideScrollLanes[2];
      const startY = isSideScroll ? height * laneRatio : height * 0.54;
      const rawX = isSideScroll ? width * 0.58 : width * 0.56;
      state.cityDispatch = {
        kind,
        stage: 'pickup',
        x: isSideScroll ? rawX : clampToRoadX(rawX, startY, width, height, 20),
        y: startY,
        progress: 0
      };
    }

    const d = state.cityDispatch;
    if (!d) return;

    if (d.stage === 'pickup' && state.turboMultiplier > 1.25) {
      d.x += (px - d.x) * 0.04;
      d.y += (py - d.y) * 0.04;
    }

    if (!isSideScroll && d.stage === 'pickup') {
      d.x = clampToRoadX(d.x, d.y, width, height, 18);
    }

    if (d.stage === 'pickup') {
      const bScale = isSideScroll ? 1 : getRoadBoundsAtY(d.y, width, height).scale;
      const ringR = (20 + Math.sin(now * 0.012) * 3.5) * Math.max(0.8, bScale);
      ctx.save();
      ctx.strokeStyle = '#facc15';
      ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(d.x, d.y, ringR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      ctx.font = '900 8px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(d.kind === 'school' ? '🟡 YELLOW BUS PICKUP' : '🟡 YELLOW AID BEACON', d.x, d.y - ringR - 5);
      ctx.restore();

      if (Math.hypot(d.x - px, d.y - py) < ringR + 30) {
        d.stage = 'active';
        d.x = isSideScroll ? 44 : clampToRoadX(width * 0.5, height * 0.64, width, height, 20);
        d.y = isSideScroll ? height * CONFIG.detroit.sideScrollLanes[2] : height * 0.64;
        addSparks(d.x, d.y, '#facc15', 14);
        addPopup(px, py - 18, d.kind === 'school' ? '🚌 SCHOOL BUS ESCORT ON!' : '🚑 AID ESCORT ON!', '#facc15');
      }
      return;
    }

    if (isSideScroll) {
      d.x += 1.5 * state.turboMultiplier;
      d.progress = Math.min(1, d.x / Math.max(1, width - 54));
    } else {
      d.y -= 0.55 * state.turboMultiplier;
      d.x = clampToRoadX(d.x, d.y, width, height, 20);
      d.progress = Math.min(1, Math.max(0, (height * 0.64 - d.y) / Math.max(1, height * 0.38)));
    }

    if (Math.hypot(d.x - px, d.y - py) < 48) {
      d.progress = Math.min(1, d.progress + 0.014);
    }

    const escScale = isSideScroll ? 1.45 : getRoadBoundsAtY(d.y, width, height).scale * 1.25;
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.scale(escScale, escScale);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    if (d.kind === 'school') {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.roundRect(-24, -12, 48, 24, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-16, -7, 32, 6);
    } else if (d.kind === 'hospital') {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(-19, -11, 38, 22, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-2, -6, 4, 12);
      ctx.fillRect(-6, -2, 12, 4);
    } else {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(-18, -10, 36, 20, 4);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    if (d.progress >= 0.58) {
      drawCityLandmarkBuilding(ctx, d.kind, width - 44, isSideScroll ? height * CONFIG.detroit.sideScrollLanes[2] : height * 0.28, now);
    }

    if (d.progress >= 1) {
      applyHullHeal(22);
      state.domeUntil = Math.max(state.domeUntil, now + 4500);
      awardPoints(550, 24);
      addPopup(px, py - 20, '✅ SAFE DROP-OFF +550!', '#4ade80');
      state.cityDispatch = null;
      state.nextDispatchAt = now + 14000;
    }
  }

  function updateAndDrawWoodwardBoss(ctx, width, height, px, py, isSideScroll, now) {
    if (state.nightCruiseMode) return;

    if (!state.woodwardBoss && state.detroitMeters >= state.nextDetroitBossAtMeters) {
      state.nextDetroitBossAtMeters += 1400;
      const bossY = isSideScroll ? height * 0.58 : height * 0.38;
      state.woodwardBoss = {
        name: getBossForStage(state.detroitLap),
        x: isSideScroll ? width * 0.78 : clampToRoadX(width * 0.5, bossY, width, height, 26),
        y: bossY,
        vx: isSideScroll ? 0 : 1.35,
        hp: 100,
        maxHp: 100,
        lastShotAt: now + 900
      };
      addPopup(width * 0.5, height * 0.28, '⚠ RIVAL INTERCEPTOR: ' + state.woodwardBoss.name.toUpperCase() + '!', '#f87171');
    }

    const boss = state.woodwardBoss;
    if (!boss) return;

    if (!isSideScroll) {
      boss.x = clampToRoadX(boss.x + boss.vx, boss.y, width, height, 26);
      const b = getRoadBoundsAtY(boss.y, width, height);
      if (boss.x <= b.left + 28 || boss.x >= b.right - 28) boss.vx *= -1;
    } else {
      boss.y = height * 0.44 + Math.sin(now * 0.003) * (height * 0.16);
    }

    if (now - boss.lastShotAt > 1750) {
      boss.lastShotAt = now;
      const ang = Math.atan2(py - boss.y, px - boss.x);
      state.enemyShots.push({ x: boss.x, y: boss.y, vx: Math.cos(ang) * 3.8, vy: Math.sin(ang) * 3.8, color: '#facc15' });
    }

    const bScale = isSideScroll ? 1.45 : getRoadBoundsAtY(boss.y, width, height).scale * 1.25;
    ctx.save();
    ctx.translate(boss.x, boss.y);
    ctx.scale(bScale, bScale);
    ctx.fillStyle = '#7f1d1d';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-14, -18);
    ctx.lineTo(14, -18);
    ctx.lineTo(19, 0);
    ctx.lineTo(16, 18);
    ctx.lineTo(-16, 18);
    ctx.lineTo(-19, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fde047';
    ctx.font = '900 8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(boss.name.toUpperCase(), 0, -22);

    const bw = 44;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-bw * 0.5, 21, bw, 5);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-bw * 0.5, 21, bw * Math.max(0, boss.hp / boss.maxHp), 5);
    ctx.restore();

    if (boss.hp <= 0) {
      addSparks(boss.x, boss.y, '#fde047', 22);
      awardPoints(800, 35);
      addPopup(boss.x, boss.y, boss.name.toUpperCase() + ' DEFEATED +800!', '#fde047');
      state.woodwardBoss = null;
      state.warpBeacon = {
        x: isSideScroll ? width * 0.85 : clampToRoadX(boss.x, height * 0.42, width, height, 22),
        y: isSideScroll ? py : height * 0.42,
        nextSector: 'wakan',
        label: 'RED WARP: WAKAN SUB'
      };
    }
  }

  function activateKineticDome(durationMs) {
    state.domeUntil = Math.max(state.domeUntil, Date.now() + (durationMs || 5500));
    state.kineticEnergy = Math.min(100, state.kineticEnergy + 25);
  }

  function fireKineticMissilesAndProjectiles(originX, originY) {
    const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 260;

    if (state.activeSector === 'wakan') {
      const sx = typeof originX === 'number' ? originX : w * 0.5;
      const sy = typeof originY === 'number' ? originY : h * 0.72;
      [-1, 1].forEach(function (side) {
        state.bolts.push({ x: sx + side * 12, y: sy - 14, vx: side * 0.8, vy: -8.2, life: 70 });
      });
      return;
    }

    const isSide = state.perspective === 'side-scroll';
    const px = typeof originX === 'number' ? originX : (state.currentCarX || (isSide ? w * 0.28 : w * 0.5));
    const py = typeof originY === 'number' ? originY : (state.currentCarY || (isSide ? h * state.sideScrollLaneYRatio : h * 0.78));

    if (isSide) {
      state.bolts.push({ x: px + 26, y: py, vx: 8.6, vy: 0, life: 65 });
    } else {
      [-1, 1].forEach(function (side) {
        state.bolts.push({ x: px + side * 12, y: py - 16, vx: side * 1.8, vy: -8.4, life: 65 });
      });
    }
  }

  function ensureTimedApaches(width, now) {
    if (state.nightCruiseMode || state.apaches.length > 0 || now < state.nextApacheSpawnAt) return;
    state.apaches = [
      { x: width * 0.30, y: 24, vx: 1.7, hp: 3, rotor: 0, lastShotAt: now + 900, crashing: false, spin: 0 }
    ];
  }

  function drawApache(ctx, heli) {
    ctx.save();
    ctx.translate(heli.x, heli.y);
    ctx.scale(1.35, 1.35);
    if (heli.crashing) ctx.rotate(heli.spin);
    if (heli.vx < 0) ctx.scale(-1, 1);

    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.lineTo(-26, -5);
    ctx.lineTo(-26, 1);
    ctx.lineTo(-8, 3);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(2, 1, 15, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const blade = 24 * Math.abs(Math.cos(heli.rotor)) + 6;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-blade, -9);
    ctx.lineTo(blade, -9);
    ctx.stroke();
    ctx.restore();
  }

  function drawRaiderCar(ctx, car, width, height, isSideScroll) {
    const sc = isSideScroll ? 2.05 : getRoadBoundsAtY(car.y, width, height).scale * 1.55;
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.scale(sc, sc);
    if (isSideScroll) ctx.rotate(Math.PI / 2);

    // Distinct raider/muscle chassis with hood cowl & dark cabin glass
    ctx.fillStyle = '#b91c1c';
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-11, -22);
    ctx.lineTo(11, -22);
    ctx.lineTo(15, -6);
    ctx.lineTo(14, 22);
    ctx.lineTo(-14, 22);
    ctx.lineTo(-15, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#090d16';
    ctx.fillRect(-9, -9, 18, 11);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-10, 17, 5, 4);
    ctx.fillRect(5, 17, 5, 4);
    ctx.restore();
  }

  function ensureBridgeTraffic(width, height, isSideScroll) {
    if (!isSideScroll || state.nightCruiseMode) return;
    if (state.droidCars.length < 2) {
      const idx = state.droidCars.length;
      const laneRatio = CONFIG.detroit.sideScrollLanes[(idx + 1) % CONFIG.detroit.sideScrollLanes.length];
      state.droidCars.push({
        x: width + 55 + idx * 95,
        y: height * laneRatio,
        hp: 2,
        lastShotAt: Date.now() + 900
      });
    }
  }

  function renderDetroitLayer(ctx, width, height, playerRect, now) {
    preloadCampaignSprites();
    syncFleetButtonLabels(false);
    checkCarBlowUpAndMotorcyclePickup(now);

    if (now >= state.turboUntil) state.turboMultiplier = 1.0;

    const baseScroll = state.nightCruiseMode ? 2.2 : 4.2;
    const stepScroll = baseScroll * state.turboMultiplier;
    state.roadScrollPx += stepScroll;
    state.detroitMeters += stepScroll * 0.85;

    const stageMode = getDetroitStageMode(state.detroitLap);
    const isSideScroll = stageMode === 'freeway';
    state.perspective = isSideScroll ? 'side-scroll' : 'top-down';

    if (isSideScroll) {
      drawAmbassadorBridgeScene(ctx, width, height, now);
      ensureBridgeTraffic(width, height, isSideScroll);
    } else {
      drawPseudo3DWoodwardChaseScene(ctx, width, height, now);
    }

    if (!state.nightCruiseMode && Math.random() < 0.015 && state.orbs.length < 2) {
      const r = Math.random();
      const type = r < 0.25 ? 'gold' : (r < 0.58 ? 'green' : 'blue');
      const laneRatio = CONFIG.detroit.sideScrollLanes[Math.floor(Math.random() * CONFIG.detroit.sideScrollLanes.length)];
      const spawnY = isSideScroll ? height * laneRatio : height * 0.28;
      const rawX = isSideScroll ? width + 24 : width * (0.36 + Math.random() * 0.28);
      state.orbs.push({
        type,
        x: isSideScroll ? rawX : clampToRoadX(rawX, spawnY, width, height, 16),
        y: spawnY,
        r: type === 'gold' ? 10 : 8.5
      });
    }

    if (!state.nightCruiseMode && state.droidCars.length < 2 && Math.random() < 0.014) {
      const laneRatio = CONFIG.detroit.sideScrollLanes[Math.floor(Math.random() * CONFIG.detroit.sideScrollLanes.length)];
      const spawnY = isSideScroll ? height * laneRatio : height * 0.28;
      const rawX = isSideScroll ? width + 54 : width * (0.36 + Math.random() * 0.28);
      state.droidCars.push({
        x: isSideScroll ? rawX : clampToRoadX(rawX, spawnY, width, height, 22),
        y: spawnY,
        hp: 2,
        lastShotAt: now + 900
      });
    }

    if (isSideScroll) ensureTimedApaches(width, now);

    const carPos = resolveLiveCarPosition(width, height, playerRect);
    const px = carPos.x;
    const py = carPos.y;

    if (isZokitoRescueActive(now) || state.preferredRig === 'cycle') {
      drawScoutMotorcyclePatrol(ctx, px, py, now, isSideScroll, 2.35);
    } else if (!state.carWrecked) {
      drawMarcus313Interceptor(ctx, px, py, now, isSideScroll);
    }

    if (now < state.domeUntil) {
      const r = 46 * (0.94 + 0.06 * Math.sin(now * 0.022));
      ctx.save();
      ctx.strokeStyle = isZokitoRescueActive(now) ? '#facc15' : '#38bdf8';
      ctx.fillStyle = isZokitoRescueActive(now) ? 'rgba(250, 204, 21, 0.16)' : 'rgba(56, 189, 248, 0.15)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    updateAndDrawDetroitCityDispatch(ctx, width, height, px, py, isSideScroll, now);
    updateAndDrawWoodwardBoss(ctx, width, height, px, py, isSideScroll, now);
    updateAndDrawRedSectorWarpBeacon(ctx, width, height, px, py, isSideScroll, now);

    for (let i = state.orbs.length - 1; i >= 0; i--) {
      const orb = state.orbs[i];
      const spec = CONFIG.detroit.orbs[orb.type];
      if (!isSideScroll) {
        orb.y += 3.5 * state.turboMultiplier;
        orb.x = clampToRoadX(orb.x, orb.y, width, height, 16);
      } else {
        orb.x -= 4.5 * state.turboMultiplier;
      }

      drawDistinctPowerOrb(ctx, orb, spec, now);

      if (Math.hypot(orb.x - px, orb.y - py) < orb.r + 32) {
        if (spec.healPct > 0) {
          applyHullHeal(spec.healPct);
          addPopup(orb.x, orb.y - 12, '+' + spec.healPct + '% HULL', '#4ade80');
        } else if (orb.type === 'gold') {
          state.kineticEnergy = Math.min(100, state.kineticEnergy + spec.charge);
          activateKineticDome(4000);
          addPopup(orb.x, orb.y - 12, '★ GOLD SHIELD +' + spec.pts, '#fde047');
        } else {
          state.kineticEnergy = Math.min(100, state.kineticEnergy + spec.charge);
          addPopup(orb.x, orb.y - 12, '⚡ VOLT +' + spec.charge + '%', '#38bdf8');
        }
        awardPoints(spec.pts, spec.ore);
        state.orbs.splice(i, 1);
      } else if (orb.y > height + 36 || orb.x < -36) {
        state.orbs.splice(i, 1);
      }
    }

    for (let i = state.droidCars.length - 1; i >= 0; i--) {
      const car = state.droidCars[i];
      if (!isSideScroll) {
        car.y += 3.5 * state.turboMultiplier;
        car.x = clampToRoadX(car.x, car.y, width, height, 22);
      } else {
        car.x -= 4.5 * state.turboMultiplier;
      }

      if (!state.nightCruiseMode && now - car.lastShotAt > 2200 && car.y > 10 && car.y < height - 40) {
        car.lastShotAt = now;
        const ang = Math.atan2(py - car.y, px - car.x);
        state.enemyShots.push({ x: car.x, y: car.y, vx: Math.cos(ang) * 3.4, vy: Math.sin(ang) * 3.4, color: '#ef4444' });
      }
      drawRaiderCar(ctx, car, width, height, isSideScroll);
      if (car.y > height + 54 || car.x < -54) state.droidCars.splice(i, 1);
    }

    for (let i = state.apaches.length - 1; i >= 0; i--) {
      const heli = state.apaches[i];
      heli.rotor += 0.45;
      if (heli.crashing) {
        heli.y += 3.6;
        heli.x += heli.vx * 1.2;
        heli.spin += 0.25;
        drawApache(ctx, heli);
        if (heli.y > height + 48) {
          state.apaches.splice(i, 1);
          if (state.apaches.length === 0) state.nextApacheSpawnAt = now + CONFIG.detroit.apacheRespawnMs;
        }
        continue;
      }

      heli.x += heli.vx;
      if (heli.x < 54 || heli.x > width - 54) heli.vx *= -1;
      heli.y = 26 + Math.sin(now * 0.004) * 3;

      if (now - heli.lastShotAt > 1900) {
        heli.lastShotAt = now;
        const ang = Math.atan2(py - heli.y, px - heli.x);
        state.enemyShots.push({ x: heli.x, y: heli.y + 10, vx: Math.cos(ang) * 3.4, vy: Math.sin(ang) * 3.4, color: '#ef4444' });
      }
      drawApache(ctx, heli);
    }

    for (let b = state.bolts.length - 1; b >= 0; b--) {
      const bolt = state.bolts[b];
      bolt.x += bolt.vx;
      bolt.y += bolt.vy;
      bolt.life -= 1;

      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(bolt.x, bolt.y);
      ctx.lineTo(bolt.x - bolt.vx * 1.8, bolt.y - bolt.vy * 1.8);
      ctx.stroke();
      ctx.restore();

      let hit = false;
      if (state.woodwardBoss && Math.hypot(bolt.x - state.woodwardBoss.x, bolt.y - state.woodwardBoss.y) < 38) {
        state.woodwardBoss.hp -= 12;
        addSparks(bolt.x, bolt.y, '#fde047', 10);
        hit = true;
      }
      if (!hit) {
        for (let a = 0; a < state.apaches.length; a++) {
          const heli = state.apaches[a];
          if (!heli.crashing && Math.hypot(bolt.x - heli.x, bolt.y - heli.y) < 32) {
            heli.hp -= 1;
            addSparks(heli.x, heli.y, '#fde047', 10);
            if (heli.hp <= 0) {
              heli.crashing = true;
              awardPoints(350, 15);
              addPopup(heli.x, heli.y, 'APACHE DOWN! +350', '#fde047');
            }
            hit = true;
            break;
          }
        }
      }
      if (!hit) {
        for (let c = state.droidCars.length - 1; c >= 0; c--) {
          const car = state.droidCars[c];
          if (Math.hypot(bolt.x - car.x, bolt.y - car.y) < 32) {
            car.hp -= 1;
            addSparks(car.x, car.y, '#fb923c', 8);
            if (car.hp <= 0) {
              state.droidCars.splice(c, 1);
              awardPoints(200, 8);
            }
            hit = true;
            break;
          }
        }
      }
      if (hit || bolt.life <= 0 || bolt.y < -20 || bolt.x < 0 || bolt.x > width) state.bolts.splice(b, 1);
    }

    for (let s = state.enemyShots.length - 1; s >= 0; s--) {
      const shot = state.enemyShots[s];
      shot.x += shot.vx;
      shot.y += shot.vy;

      if (Math.hypot(shot.x - px, shot.y - py) < (now < state.domeUntil ? 44 : 26)) {
        if (now < state.domeUntil) state.kineticEnergy = Math.min(100, state.kineticEnergy + 20);
        else triggerZokitoRescueAssist(px, py, now);
        addSparks(shot.x, shot.y, now < state.domeUntil ? '#fde047' : '#ef4444', 8);
        state.enemyShots.splice(s, 1);
        continue;
      }
      ctx.save();
      ctx.fillStyle = shot.color;
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (shot.y > height + 20 || shot.x < 0 || shot.x > width) state.enemyShots.splice(s, 1);
    }

    stepAndDrawEffects(ctx);
  }

  // ============================================================================
  // 2. WAKAN TRENCH: CLEAR SHALLOW REEF -> DEEPER MURK & HULL PRESSURE
  // ============================================================================

  function equalizeWakanHullPressure(reasonLabel) {
    const prev = state.hullPressure;
    state.hullPressure += (50 - state.hullPressure) * 0.72;
    if (Math.abs(50 - state.hullPressure) < 3) state.hullPressure = 50;
    state.sonarPulseActive = true;
    state.sonarPulseRadius = 16;

    state.wakanHydroPumps.forEach(function (p) {
      if (p.sabotaged) p.sabotaged = false;
    });

    const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 260;
    if (Math.abs(prev - 50) > 14) {
      awardPoints(150, 8);
      addPopup(w * 0.5, h * 0.56, reasonLabel || 'HULL & PUMPS EQUALIZED +150', '#38bdf8');
    } else {
      addPopup(w * 0.5, h * 0.56, 'SONAR & HYDRO-GRID STABILIZED', '#7dd3fc');
    }
  }

  function ensureWakanEnvironment(width, height) {
    if (state.wakanBubbles.length < 14) {
      for (let i = state.wakanBubbles.length; i < 14; i++) {
        state.wakanBubbles.push({
          x: 24 + Math.random() * (width - 48),
          y: Math.random() * height,
          r: 1.2 + Math.random() * 2.0,
          vy: 1.1 + Math.random() * 1.5
        });
      }
    }
    if (state.wakanVents.length < 2) {
      state.wakanVents = [{ x: width * 0.24 }, { x: width * 0.76 }];
    }
    if (state.wakanHydroPumps.length < 2) {
      state.wakanHydroPumps = [
        { side: 'left', y: height * 0.36, sabotaged: true },
        { side: 'right', y: height * 0.64, sabotaged: false }
      ];
    }
    if (state.wakanBuoys.length < 2 && Math.random() < 0.012) {
      state.wakanBuoys.push({ x: 54 + Math.random() * (width - 108), y: height + 18, r: 9 });
    }
  }

  function renderWakanLayer(ctx, width, height, playerRect, now) {
    syncFleetButtonLabels(false);
    ensureWakanEnvironment(width, height);

    state.wakanMeters += 3.2;

    const wave = Math.max(1, Math.min(CONFIG.wakan.totalWaves, state.wakanWave));
    const progress = (wave - 1) / (CONFIG.wakan.totalWaves - 1);
    const targetDepth = Math.round(200 + progress * (CONFIG.wakan.maxDepthMeters - 200));
    state.wakanDepthMeters += (targetDepth - state.wakanDepthMeters) * 0.08;

    const subX = (playerRect && typeof playerRect.x === 'number')
      ? playerRect.x + (playerRect.w || 36) * 0.5
      : width * 0.5;
    const subY = (playerRect && typeof playerRect.y === 'number')
      ? playerRect.y + (playerRect.h || 36) * 0.5
      : height * 0.68;

    if (now - state.lastPressureTickAt > 200) {
      state.lastPressureTickAt = now;
      state.hullPressure = Math.min(100, Math.max(0, state.hullPressure + (0.2 + progress * 0.65)));
    }

    state.wakanVents.forEach(function (v) {
      if (Math.abs(subX - v.x) < 22) state.hullPressure = Math.max(0, state.hullPressure - 0.55);
    });

    const isOverPressure = state.hullPressure > CONFIG.wakan.safePressureMax;
    const isUnderBallast = state.hullPressure < CONFIG.wakan.safePressureMin;
    const isCriticalPressure = state.hullPressure >= 88 || state.hullPressure <= 12;

    if (isCriticalPressure && now - state.lastPressureStressDmgAt > 2600) {
      state.lastPressureStressDmgAt = now;
      applyHullDamage(4);
      addPopup(subX, subY - 22, '⚠ HULL STRESS — EQUALIZE!', '#f87171');
    }

    ctx.save();
    if (progress >= 0.30) {
      const murkAlpha = Math.min(0.68, 0.14 + (progress - 0.30) * 0.75);
      ctx.fillStyle = 'rgba(2, 12, 27, ' + murkAlpha.toFixed(2) + ')';
      ctx.fillRect(0, 0, width, height);
    }

    const wallWidth = 8 + progress * 22;
    ctx.fillStyle = 'rgba(7, 17, 32, 0.85)';
    ctx.fillRect(0, 0, wallWidth, height);
    ctx.fillRect(width - wallWidth, 0, wallWidth, height);

    state.wakanHydroPumps.forEach(function (pump) {
      const pxPump = pump.side === 'left' ? wallWidth + 10 : width - wallWidth - 10;
      if (Math.random() < 0.003) pump.sabotaged = true;

      ctx.fillStyle = pump.sabotaged ? '#dc2626' : '#0284c7';
      ctx.strokeStyle = pump.sabotaged ? '#fecaca' : '#facc15';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(pxPump - 8, pump.y - 12, 16, 24, 4);
      ctx.fill();
      ctx.stroke();
    });

    ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
    state.wakanBubbles.forEach(function (b) {
      b.y -= b.vy;
      if (b.y < -8) {
        b.y = height + 8;
        b.x = wallWidth + 8 + Math.random() * (width - wallWidth * 2 - 16);
      }
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });

    for (let i = state.wakanBuoys.length - 1; i >= 0; i--) {
      const buoy = state.wakanBuoys[i];
      buoy.y -= 2.2;
      ctx.strokeStyle = '#facc15';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(buoy.x, buoy.y, buoy.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (Math.hypot(buoy.x - subX, buoy.y - subY) < buoy.r + 28) {
        equalizeWakanHullPressure('LARIMAR EQUALIZED +150');
        state.wakanBuoys.splice(i, 1);
      } else if (buoy.y < -20) {
        state.wakanBuoys.splice(i, 1);
      }
    }

    if (progress >= 0.25) {
      const coneGrad = ctx.createLinearGradient(subX, subY - 10, subX, Math.max(12, subY - 120));
      coneGrad.addColorStop(0, 'rgba(125, 211, 252, 0.30)');
      coneGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(subX - 10, subY - 12);
      ctx.lineTo(subX + 10, subY - 12);
      ctx.lineTo(subX + 50, Math.max(12, subY - 120));
      ctx.lineTo(subX - 50, Math.max(12, subY - 120));
      ctx.closePath();
      ctx.fill();
    }

    if (state.sonarPulseActive) {
      state.sonarPulseRadius += 5.5;
      const alpha = Math.max(0, 1 - state.sonarPulseRadius / (width * 0.75));
      ctx.strokeStyle = 'rgba(250, 204, 21, ' + alpha.toFixed(3) + ')';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(subX, subY, state.sonarPulseRadius, 0, Math.PI * 2);
      ctx.stroke();
      if (alpha <= 0.02) state.sonarPulseActive = false;
    }

    for (let b = state.bolts.length - 1; b >= 0; b--) {
      const bolt = state.bolts[b];
      bolt.x += bolt.vx;
      bolt.y += bolt.vy;
      bolt.life -= 1;

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(bolt.x, bolt.y);
      ctx.lineTo(bolt.x, bolt.y + 12);
      ctx.stroke();

      state.wakanHydroPumps.forEach(function (pump) {
        if (!pump.sabotaged) return;
        const pxPump = pump.side === 'left' ? wallWidth + 10 : width - wallWidth - 10;
        if (Math.hypot(bolt.x - pxPump, bolt.y - pump.y) < 22) {
          pump.sabotaged = false;
          addSparks(pxPump, pump.y, '#38bdf8', 12);
          awardPoints(250, 12);
          addPopup(pxPump, pump.y - 10, 'HYDRO-PUMP SAVED +250!', '#38bdf8');
          bolt.life = 0;
        }
      });

      if (bolt.life <= 0 || bolt.y < -16) state.bolts.splice(b, 1);
    }

    const zoneName = progress < 0.30 ? 'CLEAR REEF' : (progress < 0.70 ? 'MIDNIGHT TRENCH' : 'DEEP ABYSS');
    const barW = 104;
    const barH = 6;
    const barX = width - barW - 10;
    const barY = 10;

    ctx.fillStyle = 'rgba(9, 13, 22, 0.72)';
    ctx.fillRect(6, 5, width - 12, 18);
    ctx.font = '800 8.5px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText(Math.round(state.wakanDepthMeters) + 'M • ' + zoneName, 10, 17);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = 'rgba(34, 197, 94, 0.45)';
    ctx.fillRect(barX + barW * 0.30, barY, barW * 0.40, barH);

    const needleX = barX + (state.hullPressure / 100) * barW;
    ctx.fillStyle = (isOverPressure || isUnderBallast) ? '#f87171' : '#facc15';
    ctx.fillRect(needleX - 2, barY - 2, 4, barH + 4);

    ctx.restore();
    updateAndDrawRedSectorWarpBeacon(ctx, width, height, subX, subY, false, now);
    stepAndDrawEffects(ctx);
  }

  // ============================================================================
  // 3. STAR FLEET: CLEAN OVERLAY, TRINITY BEAM & TRANSWARP
  // ============================================================================

  function renderTranswarpEffect(ctx, width, height, now) {
    if (now >= state.transwarpUntil) return;
    const remain = (state.transwarpUntil - now) / 1600;
    const cx = width * 0.5;
    const cy = height * 0.5;

    ctx.save();
    ctx.fillStyle = 'rgba(6, 12, 28, ' + (0.45 * remain).toFixed(2) + ')';
    ctx.fillRect(0, 0, width, height);

    ctx.font = '900 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.fillText(
      state.transwarpTargetMode === 'side-scroll'
        ? '⚡ TRANSWARP -> SIDE-BRAWLER'
        : '⚡ TRANSWARP -> ORBITAL FLEET',
      cx,
      cy
    );
    ctx.restore();
  }

  function resolveLiveFleetShipNose(shipPositions, w, h, isSideScroll) {
    if (Array.isArray(shipPositions) && shipPositions.length >= 1) {
      const sorted = shipPositions.slice().sort(function (a, b) { return a.x - b.x; });
      const mid = sorted[Math.floor(sorted.length / 2)];
      return {
        x: Math.max(24, Math.min(w - 24, mid.x)),
        y: isSideScroll
          ? Math.max(24, Math.min(h - 24, h * state.fleetSideLaneYRatio))
          : Math.max(24, Math.min(h - 24, mid.y - 20))
      };
    }

    const objs = [window.gameState, window.state, window.nexusState, window.RFLState, window];
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (!o || typeof o !== 'object') continue;
      for (const pKey of ['playerShip', 'flagshipPlayer', 'player', 'ship', 'hero']) {
        const pObj = o[pKey];
        if (pObj && typeof pObj === 'object') {
          const px = typeof pObj.x === 'number' ? pObj.x : typeof pObj.cx === 'number' ? pObj.cx : null;
          const py = typeof pObj.y === 'number' ? pObj.y : typeof pObj.cy === 'number' ? pObj.cy : null;
          if (px !== null && py !== null && px > 10 && px < w - 10) {
            return { x: px, y: isSideScroll ? h * state.fleetSideLaneYRatio : py - 20 };
          }
        }
      }
    }

    return {
      x: isSideScroll ? Math.max(36, w * 0.18) : Math.max(24, Math.min(w - 24, w * 0.50 + state.fleetBankOffsetPx)),
      y: isSideScroll ? h * state.fleetSideLaneYRatio : h * 0.72
    };
  }

  function findFleetTarget(w, h, isSideScroll) {
    const objs = [window.gameState, window.state, window.nexusState, window.RFLState, window];
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (!o || typeof o !== 'object') continue;
      for (const bKey of ['boss', 'activeBoss', 'currentBoss', 'flagship', 'chronoLock', 'chronolock', 'enemyBoss']) {
        const bObj = o[bKey];
        if (bObj && typeof bObj === 'object' && bObj.alive !== false && bObj.destroyed !== true) {
          const bx = typeof bObj.x === 'number' ? bObj.x : typeof bObj.cx === 'number' ? bObj.cx : null;
          const by = typeof bObj.y === 'number' ? bObj.y : typeof bObj.cy === 'number' ? bObj.cy : null;
          if (bx !== null && by !== null) return { x: bx, y: by, targetObj: bObj, isChronolock: true };
        }
      }
      for (const key of ['enemies', 'raiders', 'hostiles', 'fleetEnemies', 'bosses', 'targets']) {
        const arr = o[key];
        if (!Array.isArray(arr) || arr.length === 0) continue;
        const e = arr[0];
        if (e && typeof e === 'object' && e.alive !== false && e.destroyed !== true) {
          const ex = typeof e.x === 'number' ? e.x : typeof e.cx === 'number' ? e.cx : null;
          const ey = typeof e.y === 'number' ? e.y : typeof e.cy === 'number' ? e.cy : null;
          if (ex !== null && ey !== null) {
            const label = String(e.name || e.id || e.type || '');
            return { x: ex, y: ey, targetObj: e, isChronolock: /chrono/i.test(label) };
          }
        }
      }
    }

    return {
      x: isSideScroll ? w * 0.78 : w * 0.5,
      y: isSideScroll ? h * state.fleetSideLaneYRatio : h * 0.22,
      targetObj: null,
      isChronolock: true
    };
  }

  function applyFleetBeamDamage(targetInfo, beamX, yTop) {
    const isSurge = !!state.trinityBeamIsSurge;
    const baseHit = isSurge ? CONFIG.fleet.beamSurgeDmg : CONFIG.fleet.beamBaseDmg;
    const mult = targetInfo.isChronolock ? CONFIG.fleet.chronolockMultiplier : 1.0;
    const dmg = Math.round(baseHit * mult);

    addSparks(beamX, yTop + 14, '#fde047', isSurge ? 16 : 11);

    const tObj = targetInfo.targetObj;
    if (tObj && typeof tObj === 'object') {
      for (const hpProp of ['hp', 'bossHp', 'health', 'hull']) {
        if (typeof tObj[hpProp] === 'number' && tObj[hpProp] > 0) {
          tObj[hpProp] = Math.max(0, tObj[hpProp] - dmg);
          if (tObj[hpProp] <= 0) {
            tObj.alive = false;
            tObj.destroyed = true;
            awardPoints(900, 40);
            addPopup(beamX, yTop + 8, state.activeBossName.toUpperCase() + ' DOWN! +900', '#fde047');
          } else {
            addPopup(beamX, yTop + 8, '-' + dmg, '#facc15');
          }
          return;
        }
      }
    }

    const objs = [window.gameState, window.state, window.nexusState, window.RFLState, window];
    for (let oIdx = 0; oIdx < objs.length; oIdx++) {
      const o = objs[oIdx];
      if (!o || typeof o !== 'object') continue;
      for (const key of ['enemies', 'raiders', 'hostiles', 'fleetEnemies', 'bosses', 'targets']) {
        const arr = o[key];
        if (!Array.isArray(arr)) continue;
        for (let j = arr.length - 1; j >= 0; j--) {
          const e = arr[j];
          if (!e || typeof e !== 'object' || typeof e.x !== 'number') continue;
          const ey = typeof e.y === 'number' ? e.y : yTop + 14;
          if (Math.abs(e.x - beamX) < 76) {
            addSparks(e.x, ey, '#fde047', 12);
            if (typeof e.hp === 'number') {
              e.hp = Math.max(0, e.hp - dmg);
              if (e.hp <= 0) {
                arr.splice(j, 1);
                awardPoints(450, 20);
                addPopup(e.x, ey - 8, 'TARGET DOWN! +450', '#fde047');
              } else {
                addPopup(e.x, ey - 8, '-' + dmg, '#facc15');
              }
            } else {
              arr.splice(j, 1);
              awardPoints(450, 20);
            }
          }
        }
      }
    }
  }

  function renderUnitedBloodlineBeam(ctx, shipPositions, width, height, now) {
    const ts = now || Date.now();
    const w = width || (ctx.canvas && ctx.canvas.width) || 360;
    const h = height || (ctx.canvas && ctx.canvas.height) || 260;
    const isSideScroll = state.perspective === 'side-scroll';
    syncFleetButtonLabels(isSideScroll);

    const origin = resolveLiveFleetShipNose(shipPositions, w, h, isSideScroll);
    updateAndDrawRedSectorWarpBeacon(ctx, w, h, origin.x, origin.y, isSideScroll, ts);

    if (ts >= state.trinityBeamUntil) return;

    const targetInfo = findFleetTarget(w, h, isSideScroll);
    state.helixPhase += 0.18;

    ctx.save();
    if (isSideScroll) {
      const yLane = origin.y;
      const xStart = origin.x + 22;
      const xEnd = w - 20;

      ctx.strokeStyle = 'rgba(253, 224, 71, 0.98)';
      ctx.lineWidth = state.trinityBeamIsSurge ? 6.5 : 5.0;
      ctx.beginPath();
      ctx.moveTo(xStart, yLane);
      ctx.lineTo(xEnd, yLane);
      ctx.stroke();

      [-1, 1].forEach(function (strand) {
        ctx.beginPath();
        const steps = 22;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const px = xStart + (xEnd - xStart) * t;
          const py = yLane + Math.sin(state.helixPhase + s * 0.65) * 8.5 * strand;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = strand > 0 ? '#ffd54f' : '#ff80ab';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      });

      if (ts - state.lastFleetHitAt >= 140) {
        state.lastFleetHitAt = ts;
        applyFleetBeamDamage(targetInfo, targetInfo.x, yLane - 14);
      }
    } else {
      const beamX = Math.max(24, Math.min(w - 24, origin.x));
      const yBottom = Math.max(24, Math.min(h - 24, origin.y));
      const yTop = 14;

      ctx.strokeStyle = 'rgba(253, 224, 71, 0.98)';
      ctx.lineWidth = state.trinityBeamIsSurge ? 6.5 : 5.0;
      ctx.beginPath();
      ctx.moveTo(beamX, yBottom);
      ctx.lineTo(beamX, yTop);
      ctx.stroke();

      [-1, 1].forEach(function (strand) {
        ctx.beginPath();
        const steps = 22;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const py = yBottom + (yTop - yBottom) * t;
          const px = beamX + Math.sin(state.helixPhase + s * 0.65) * 8.5 * strand;
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = strand > 0 ? '#ffd54f' : '#ff80ab';
        ctx.lineWidth = 2.4;
        ctx.stroke();
      });

      if (ts - state.lastFleetHitAt >= 140) {
        state.lastFleetHitAt = ts;
        applyFleetBeamDamage(targetInfo, beamX, yTop);
      }
    }
    ctx.restore();
  }

  // ============================================================================
  // 4. INPUT BINDINGS & MAIN HOOK
  // ============================================================================

  function bindCampaignControlsOnce() {
    if (window._rflCampaignInputBound) return;
    window._rflCampaignInputBound = true;

    window.addEventListener('keydown', function (ev) {
      if (ev.key === 'v' || ev.key === 'V') { togglePreferredRig(); return; }
      if (ev.key === 'm' || ev.key === 'M') { toggleNightCruiseRadio(); return; }

      if (state.activeSector === 'detroit') {
        const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
        const w = (c && c.width) || 360;
        const h = (c && c.height) || 260;
        if (state.perspective === 'side-scroll') {
          if (ev.key === 'ArrowUp' || ev.key === 'w' || ev.key === 'W') stepSideScrollLane(-1);
          else if (ev.key === 'ArrowDown' || ev.key === 's' || ev.key === 'S') stepSideScrollLane(1);
        } else if (typeof state.currentCarX === 'number') {
          if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
            state.currentCarX = clampToRoadX(state.currentCarX - 26, state.currentCarY || h * 0.78, w, h, 26);
          } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
            state.currentCarX = clampToRoadX(state.currentCarX + 26, state.currentCarY || h * 0.78, w, h, 26);
          }
        }
      } else if (state.activeSector === 'wakan') {
        if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') equalizeWakanHullPressure('BALLAST EQUALIZED +150');
      } else if (state.activeSector === 'fleet') {
        if (state.perspective === 'side-scroll') {
          if (ev.key === 'ArrowUp' || ev.key === 'w' || ev.key === 'W') stepFleetSideLane(-1);
          else if (ev.key === 'ArrowDown' || ev.key === 's' || ev.key === 'S') stepFleetSideLane(1);
        }
        if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') state.fleetBankOffsetPx = Math.max(-110, state.fleetBankOffsetPx - 26);
        else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') state.fleetBankOffsetPx = Math.min(110, state.fleetBankOffsetPx + 26);
      }
    }, true);

    document.addEventListener('pointerdown', function (ev) {
      const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
      if (!c || ev.target !== c) return;
      const rect = c.getBoundingClientRect();
      const w = c.width || 360;
      const h = c.height || 260;
      const relX = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * w;
      const relY = (ev.clientY - rect.top) / Math.max(1, rect.height);

      if (state.activeSector === 'detroit' && state.perspective !== 'side-scroll') {
        state.currentCarX = clampToRoadX(relX, h * 0.78, w, h, 26);
      }

      if (state.activeSector === 'wakan' && relY <= 0.14) {
        equalizeWakanHullPressure('HULL PRESSURE EQUALIZED +150');
        return;
      }

      if (state.activeSector === 'detroit' && state.perspective === 'side-scroll') {
        if (relY >= CONFIG.detroit.bridgeRoadTopRatio && relY <= CONFIG.detroit.bridgeRoadBotRatio) {
          const lanes = CONFIG.detroit.sideScrollLanes;
          let bestIdx = 0;
          let bestDist = Infinity;
          for (let i = 0; i < lanes.length; i++) {
            const d = Math.abs(relY - lanes[i]);
            if (d < bestDist) { bestDist = d; bestIdx = i; }
          }
          setSideScrollLane(bestIdx);
        }
      }
    }, true);

    document.addEventListener('click', function (ev) {
      const btn = ev.target && ev.target.closest ? ev.target.closest('button,[role="button"],.btn') : null;
      if (!btn) return;
      const lbl = ((btn.textContent || '') + ' ' + (btn.id || '')).toLowerCase();

      if (lbl.indexOf('cycle') !== -1 || lbl.indexOf('switch rig') !== -1 || lbl.indexOf('bike') !== -1) togglePreferredRig();
      if (lbl.indexOf('cruise') !== -1 || lbl.indexOf('radio') !== -1) toggleNightCruiseRadio();

      if (state.activeSector === 'detroit') {
        const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
        const w = (c && c.width) || 360;
        const h = (c && c.height) || 260;
        if (state.perspective === 'side-scroll') {
          if (lbl.indexOf('up') !== -1 || lbl.indexOf('steer left') !== -1) stepSideScrollLane(-1);
          else if (lbl.indexOf('down') !== -1 || lbl.indexOf('steer right') !== -1) stepSideScrollLane(1);
        } else if (typeof state.currentCarX === 'number') {
          if (lbl.indexOf('steer left') !== -1) {
            state.currentCarX = clampToRoadX(state.currentCarX - 26, state.currentCarY || h * 0.78, w, h, 26);
          } else if (lbl.indexOf('steer right') !== -1) {
            state.currentCarX = clampToRoadX(state.currentCarX + 26, state.currentCarY || h * 0.78, w, h, 26);
          }
        }
        if (lbl.indexOf('turbo') !== -1 || lbl.indexOf('boost') !== -1) triggerTurboBoost(1800);
        if (lbl.indexOf('shockwave') !== -1) {
          triggerGridShockwave(state.currentCarX || w * 0.5, state.currentCarY || h * 0.78);
        }
        if (lbl.indexOf('shield') !== -1 || lbl.indexOf('dome') !== -1) activateKineticDome(5500);
        if (lbl.indexOf('fire') !== -1 || lbl.indexOf('missile') !== -1 || lbl.indexOf('seeker') !== -1 || lbl.indexOf('volt') !== -1) {
          fireKineticMissilesAndProjectiles();
        }
      }

      if (state.activeSector === 'wakan') {
        if (lbl.indexOf('sonar') !== -1 || lbl.indexOf('pulse') !== -1 || lbl.indexOf('shield') !== -1 || lbl.indexOf('equaliz') !== -1 || lbl.indexOf('ballast') !== -1) {
          equalizeWakanHullPressure('BALLAST EQUALIZED +150');
        }
        if (lbl.indexOf('torpedo') !== -1 || lbl.indexOf('fire') !== -1 || lbl.indexOf('volt') !== -1 || lbl.indexOf('attack') !== -1) {
          fireKineticMissilesAndProjectiles();
        }
      }

      if (state.activeSector === 'fleet') {
        if (state.perspective === 'side-scroll') {
          if (lbl.indexOf('up lane') !== -1 || lbl.indexOf('bank left') !== -1) stepFleetSideLane(-1);
          else if (lbl.indexOf('down lane') !== -1 || lbl.indexOf('bank right') !== -1) stepFleetSideLane(1);
        } else {
          if (lbl.indexOf('bank left') !== -1) state.fleetBankOffsetPx = Math.max(-110, state.fleetBankOffsetPx - 26);
          else if (lbl.indexOf('bank right') !== -1) state.fleetBankOffsetPx = Math.min(110, state.fleetBankOffsetPx + 26);
        }
        if (lbl.indexOf('3-ship surge') !== -1 || lbl.indexOf('companion surge') !== -1 || lbl.indexOf('trinity surge') !== -1) {
          state.trinityBeamIsSurge = true;
          state.trinityBeamUntil = Date.now() + 3800;
          state.lastFleetHitAt = 0;
        } else if (lbl.indexOf('fire weapons') !== -1) {
          state.trinityBeamIsSurge = false;
          state.trinityBeamUntil = Date.now() + 2800;
          state.lastFleetHitAt = 0;
        }
      }
    }, true);
  }

  function updateAndRender(ctx, opts) {
    if (!state.enabled || !ctx) return;
    preloadCampaignSprites();
    bindCampaignControlsOnce();

    const now = Date.now();
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;
    const o = opts || {};

    if (o.sector) state.activeSector = o.sector;
    if (typeof o.lap === 'number') state.detroitLap = Math.max(1, Math.min(CONFIG.detroit.totalLaps, o.lap));
    if (typeof o.cycle === 'number') state.fleetCycle = Math.max(1, Math.min(CONFIG.fleet.totalCycles, o.cycle));
    if (typeof o.enemyIndex === 'number') state.fleetEnemyIndex = Math.max(1, o.enemyIndex);
    if (typeof o.wave === 'number') state.wakanWave = Math.max(1, Math.min(CONFIG.wakan.totalWaves, o.wave));
    state.helixPhase += 0.06;

    if (state.activeSector === 'detroit') {
      renderDetroitLayer(ctx, width, height, o.playerRect, now);
    } else if (state.activeSector === 'wakan') {
      renderWakanLayer(ctx, width, height, o.playerRect, now);
    } else if (state.activeSector === 'fleet') {
      state.fleetMeters += 3.5;
      const fleetStageNum = typeof o.enemyIndex === 'number'
        ? o.enemyIndex
        : (typeof o.lap === 'number' ? o.lap : state.fleetCycle);
      const nextMode = getFleetStageMode(fleetStageNum);
      if (fleetStageNum !== state.lastFleetStageNum) {
        state.lastFleetStageNum = fleetStageNum;
        state.activeBossName = getBossForStage(fleetStageNum);
        state.transwarpTargetMode = nextMode;
        state.transwarpUntil = now + 1600;
      }
      state.perspective = nextMode;
      renderUnitedBloodlineBeam(ctx, o.shipPositions, width, height, now);
      renderTranswarpEffect(ctx, width, height, now);
      stepAndDrawEffects(ctx);
    }
  }

  window.RFLCampaigns = {
    version: '2.35',
    config: CONFIG,
    state,
    updateAndRender,
    renderUnitedBloodlineBeam,
    equalizeWakanHullPressure,
    preloadCampaignSprites,
    setSideScrollLane,
    stepSideScrollLane,
    setFleetSideLane,
    stepFleetSideLane,
    togglePreferredRig,
    toggleNightCruiseRadio,
    triggerWomenTrinitySurge: function (ms) {
      state.trinityBeamIsSurge = true;
      state.trinityBeamUntil = Date.now() + (ms || 3800);
      state.lastFleetHitAt = 0;
    },
    activateKineticDome,
    fireKineticMissilesAndProjectiles,
    setSector: function (sector) {
      state.activeSector = sector;
      syncFleetButtonLabels(false);
      state.orbs = [];
      state.popups = [];
      state.apaches = [];
      state.enemyShots = [];
      state.droidCars = [];
      state.cityDispatch = null;
      state.warpBeacon = null;
      state.woodwardBoss = null;
      state.bolts = [];
      state.hullPressure = 50;
      state.drillNodesAlive = [true, true, true, true];
    }
  };

  if (window.RFLBridge) {
    window.RFLBridge.campaigns = window.RFLCampaigns;
    if (typeof window.RFLBridge.linkModules === 'function') window.RFLBridge.linkModules();
  }
})();
