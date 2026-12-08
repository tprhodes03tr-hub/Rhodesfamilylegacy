/**
 * rfl-vanguard-campaigns.js (v2.30 - Detroit 4-Landmark Escorts/Defense, Distinct Orbs,
 * Meter-Based Red Sector Warp Beacon, Wakan Hydro-Light Pumps & Depth,
 * Star Fleet Rotating Bosses + Transwarp Side-Brawler + Women's Trinity Beam)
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
      apacheRespawnMs: 12000,
      warpBeaconMetersInterval: 950,
      sideScrollLanes: [0.38, 0.50, 0.62, 0.74, 0.86],
      bridgeHorizonRatio: 0.24,
      bridgeRoadTopRatio: 0.30,
      bridgeRoadBotRatio: 0.94,
      helixGlowRadius: 16,
      topDownScale: 1.55,
      sideScrollScale: 1.95,
      scoutLeadOffset: 62,
      flankerTrailOffset: 38,
      orbs: {
        green: { pts: 200, ore: 6,  healPct: 18, charge: 12, fill: '#22c55e', core: '#dcfce7', ring: '#86efac' },
        gold:  { pts: 500, ore: 15, healPct: 0,  charge: 35, fill: '#facc15', core: '#fef9c3', ring: '#fef08a' },
        blue:  { pts: 150, ore: 5,  healPct: 0,  charge: 25, fill: '#38bdf8', core: '#e0f2fe', ring: '#7dd3fc' }
      }
    },
    wakan: {
      totalWaves: 15,
      maxDepthMeters: 5000,
      safePressureMin: 32,
      safePressureMax: 68,
      drillNodeCount: 4,
      warpBeaconMetersInterval: 1100
    },
    fleet: {
      totalCycles: 5,
      sideScrollStartCycle: 2,
      sideScrollLanes: [0.24, 0.42, 0.60, 0.78],
      beamBaseDmg: 145,
      beamSurgeDmg: 260,
      chronolockMultiplier: 2.15,
      warpBeaconMetersInterval: 1200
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
    const idx = (Math.max(1, Number(stageNum || 1)) - 1) % BOSS_ROSTER.length;
    return BOSS_ROSTER[idx];
  }

  const state = {
    enabled: true,
    activeSector: 'detroit',
    perspective: 'top-down',
    detroitLap: 1,
    detroitMeters: 0,
    nextDetroitWarpAtMeters: CONFIG.detroit.warpBeaconMetersInterval,
    sideScrollLaneIdx: 2,
    sideScrollLaneYRatio: 0.62,
    currentCarX: null,
    currentCarY: null,
    carWrecked: false,
    upgradeTierActive: true,
    preferredRig: 'car', // 'car' | 'cycle'
    nightCruiseMode: false,
    radioTrackIdx: 0,
    radioAudioCtx: null,
    radioTimer: null,

    // 4-Landmark City Dispatch (Hospital, Schoolhouse, Police Precinct, Power Substation)
    dispatchIndex: 0,
    cityDispatch: null,
    nextDispatchAt: 0,
    warpBeacon: null, // { x, y, nextSector, label }

    ridingMotorcycleUntil: 0,
    zokitoRescueGraceUntil: 0,
    lastZokitoRescueAt: 0,
    lastHullValue: 100,

    // Wakan Trench deep descent, hull pressure & city hydro-light pumps
    wakanWave: 1,
    wakanMeters: 0,
    nextWakanWarpAtMeters: CONFIG.wakan.warpBeaconMetersInterval,
    wakanDepthMeters: 250,
    hullPressure: 50,
    lastPressureTickAt: 0,
    lastPressureStressDmgAt: 0,
    sonarPulseRadius: 0,
    sonarPulseActive: false,
    wakanBubbles: [],
    wakanJellyfish: [],
    wakanVents: [],
    wakanBuoys: [],
    wakanHydroPumps: [],
    drillShieldAngle: 0,
    drillNodesAlive: [true, true, true, true],

    // Star Fleet + Rotating Bosses + Transwarp state
    fleetCycle: 1,
    fleetMeters: 0,
    nextFleetWarpAtMeters: CONFIG.fleet.warpBeaconMetersInterval,
    fleetEnemyIndex: 1,
    lastFleetStageNum: 1,
    activeBossName: 'Chrono Lock',
    bossHp: 620,
    bossMaxHp: 620,
    bossPhaseTimer: 0,
    bossPhasedOut: false,
    bossX: null,
    bossY: null,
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
    civilianCars: [],
    domeUntil: 0,
    kineticEnergy: 40,
    bolts: [],
    sparks: [],
    sprites: {},
    helixPhase: 0
  };

  function getSpriteCandidates(fileName) {
    const prefix = (window.RFLBridge && typeof window.RFLBridge.getRootPrefix === 'function')
      ? window.RFLBridge.getRootPrefix()
      : './';
    const list = [
      REPO_PAGES_BASE + fileName,
      prefix + fileName,
      './' + fileName
    ];
    return Array.from(new Set(list));
  }

  function loadSprite(key, primaryFile, fallbackFile) {
    if (state.sprites[key]) return state.sprites[key];
    const candidates = getSpriteCandidates(primaryFile);
    if (fallbackFile) {
      candidates.push.apply(candidates, getSpriteCandidates(fallbackFile));
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    let idx = 0;

    img.onload = function () {
      img._rflLoaded = true;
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
    const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 260;
    addPopup(w * 0.5, h * 0.5, state.preferredRig === 'cycle' ? '🏍 VOLT CYCLE SELECTED' : '🚗 313 HELIX CAR SELECTED', '#38bdf8');
  }

  function toggleNightCruiseRadio() {
    state.nightCruiseMode = !state.nightCruiseMode;
    const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 260;
    if (state.nightCruiseMode) {
      startSynthRadio();
      addPopup(w * 0.5, h * 0.45, '🎵 313 NIGHT CRUISE + RADIO ON', '#facc15');
    } else {
      stopSynthRadio();
      addPopup(w * 0.5, h * 0.45, '⚡ CAMPAIGN INTERCEPT ACTIVE', '#38bdf8');
    }
  }

  function startSynthRadio() {
    stopSynthRadio();
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      state.radioAudioCtx = ctx;
      const tracks = [
        [146.83, 174.61, 196.00, 220.00],
        [130.81, 155.56, 196.00, 233.08]
      ];
      let step = 0;
      state.radioTimer = window.setInterval(function () {
        if (!state.nightCruiseMode || !state.radioAudioCtx) return;
        const notes = tracks[state.radioTrackIdx % tracks.length];
        const freq = notes[step % notes.length];
        step += 1;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 0.42);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.44);
      }, 480);
    } catch (_) {}
  }

  function stopSynthRadio() {
    if (state.radioTimer) {
      clearInterval(state.radioTimer);
      state.radioTimer = null;
    }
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
        if (btn.dataset.rflOrigLabel.toUpperCase().indexOf('BANK LEFT') !== -1) {
          btn.textContent = '▲ UP LANE';
        } else if (btn.dataset.rflOrigLabel.toUpperCase().indexOf('BANK RIGHT') !== -1) {
          btn.textContent = '▼ DOWN LANE';
        }
      } else {
        btn.textContent = btn.dataset.rflOrigLabel;
      }
    });
  }

  function applyHullHeal(healPct) {
    if (!healPct) return;
    const objs = [window.gameState, window.state, window.nexusState, window.RFLState];
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (!o || typeof o !== 'object') continue;
      if (typeof o.hull === 'number') o.hull = Math.min(o.maxHull || 100, o.hull + healPct);
      else if (typeof o.hp === 'number') o.hp = Math.min(o.maxHp || 100, o.hp + healPct);
    }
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
  // SHARED: DISTINCT POWER-UP ORBS & RED METER-BASED SECTOR WARP BEACON
  // ============================================================================

  function drawDistinctPowerOrb(ctx, orb, spec, now) {
    ctx.save();
    ctx.translate(orb.x, orb.y);

    // Outer glow ring
    ctx.strokeStyle = spec.ring;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, orb.r + 2.5 + Math.sin(now * 0.012) * 1.2, 0, Math.PI * 2);
    ctx.stroke();

    // Core sphere
    ctx.fillStyle = spec.fill;
    ctx.beginPath();
    ctx.arc(0, 0, orb.r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;

    if (orb.type === 'green') {
      // Medical / Hull Repair '+' cross
      ctx.fillRect(-1.5, -5.5, 3, 11);
      ctx.fillRect(-5.5, -1.5, 11, 3);
    } else if (orb.type === 'blue') {
      // Electric Bolt / Shield Charge icon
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
      // Solar Gold spinning star / double-halo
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

  function triggerSectorJump(nextSector, labelText) {
    state.warpBeacon = null;
    addPopup(180, 130, labelText || ('WARPING TO ' + nextSector.toUpperCase() + '!'), '#ef4444');
    awardPoints(500, 25);

    if (window.RFLCampaigns && typeof window.RFLCampaigns.setSector === 'function') {
      window.RFLCampaigns.setSector(nextSector);
    } else {
      state.activeSector = nextSector;
    }

    // Attempt to notify host hub if a sector switcher exists without editing Games.html
    try {
      if (typeof window.switchSector === 'function') window.switchSector(nextSector);
      else if (typeof window.selectSector === 'function') window.selectSector(nextSector);
      else if (window.RFLBridge && typeof window.RFLBridge.switchSector === 'function') {
        window.RFLBridge.switchSector(nextSector);
      }
    } catch (_) {}
  }

  function updateAndDrawRedSectorWarpBeacon(ctx, width, height, px, py, isSideScroll, now) {
    let meters = 0;
    let nextMilestone = 1000;
    let interval = 1000;
    let nextSector = 'wakan';
    let label = 'RED WARP: WAKAN TRENCH';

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

      state.warpBeacon = {
        x: isSideScroll ? width + 28 : width * (0.28 + Math.floor(Math.random() * 3) * 0.22),
        y: isSideScroll ? height * CONFIG.detroit.sideScrollLanes[2] : -26,
        nextSector,
        label
      };
    }

    const wb = state.warpBeacon;
    if (!wb) return;

    if (isSideScroll) wb.x -= 2.9;
    else wb.y += 2.6;

    const pulse = 18 + Math.sin(now * 0.015) * 4;
    ctx.save();
    ctx.strokeStyle = '#ef4444';
    ctx.fillStyle = 'rgba(239, 68, 68, 0.26)';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(wb.x, wb.y, pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(wb.x, wb.y, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fecaca';
    ctx.font = '900 8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(wb.label, wb.x, wb.y - pulse - 5);
    ctx.restore();

    if (Math.hypot(wb.x - px, wb.y - py) < pulse + 18) {
      triggerSectorJump(wb.nextSector, wb.label);
      return;
    }

    // Player steered around it to stay in current mode; reloops at next meter milestone
    if (wb.y > height + 40 || wb.x < -40) {
      state.warpBeacon = null;
      addPopup(px, py - 18, 'BYPASSED WARP — STAYING ON PATROL', '#94a3b8');
    }
  }

  // ============================================================================
  // 1. DETROIT '313 GRID: 4 LANDMARK MISSIONS, VEHICLES & NIGHT CRUISE
  // ============================================================================

  function isCodeRedDangerActive(now) {
    if (state.nightCruiseMode) return false;
    if (state.carWrecked || now < state.zokitoRescueGraceUntil) return true;
    if (typeof state.lastHullValue === 'number' && state.lastHullValue <= 30) return true;
    if (state.apaches.length >= 2 || state.droidCars.length >= 4) return true;
    if (state.cityDispatch && state.cityDispatch.kind === 'precinct' && state.cityDispatch.stage === 'active') return true;
    return false;
  }

  function resolveLiveCarPosition(width, height, playerRect) {
    const isSide = state.perspective === 'side-scroll';
    const targetY = isSide ? height * state.sideScrollLaneYRatio : height * 0.78;
    let px = typeof state.currentCarX === 'number' ? state.currentCarX : (isSide ? width * 0.28 : width * 0.5);
    let py = typeof state.currentCarY === 'number' ? state.currentCarY : targetY;

    if (playerRect && typeof playerRect.x === 'number' && typeof playerRect.w === 'number') {
      const candX = playerRect.x + playerRect.w * 0.5;
      if (candX > 32 && candX < width - 32) px = candX;
    }

    if (isSide) {
      py += (targetY - py) * 0.35;
      if (Math.abs(targetY - py) < 0.6) py = targetY;
    } else {
      py = height * 0.78;
    }

    state.currentCarX = px;
    state.currentCarY = py;
    return { x: px, y: py };
  }

  function triggerZokitoRescueAssist(px, py, now) {
    if (now - state.lastZokitoRescueAt < 5500) return;
    state.lastZokitoRescueAt = now;
    state.zokitoRescueGraceUntil = now + 4500;
    state.domeUntil = Math.max(state.domeUntil, now + 4500);
    applyHullHeal(15);
    addSparks(px, py, '#38bdf8', 14);
    addPopup(px, py - 18, 'CODE RED FLANK RESCUE!', '#38bdf8');
  }

  function checkCarBlowUpAndMotorcyclePickup(now) {
    if (state.activeSector !== 'detroit') return;
    const bodyTxt = document.body ? document.body.innerText || '' : '';
    const hullMatch = bodyTxt.match(/Hull:\s*(\d+)%/i);
    const hullNow = hullMatch ? parseInt(hullMatch[1], 10) : null;
    const wrecked = bodyTxt.toUpperCase().indexOf('INTERCEPTOR DESTROYED') !== -1 || (hullNow !== null && hullNow <= 0);

    if (wrecked) {
      state.carWrecked = true;
      state.domeUntil = 0;
      triggerZokitoRescueAssist(state.currentCarX || 180, state.currentCarY || 200, now);
      if (now >= state.ridingMotorcycleUntil && now >= state.zokitoRescueGraceUntil) {
        state.ridingMotorcycleUntil = now + 15000;
        state.domeUntil = now + 8000;
        addSparks(state.currentCarX || 180, state.currentCarY || 200, '#38bdf8', 16);
        addPopup(state.currentCarX || 180, (state.currentCarY || 200) - 16, '🏍 SCOUT BIKE ACTIVE!', '#38bdf8');
        awardPoints(350, 15);
      }
      state.lastHullValue = 0;
    } else if (hullNow !== null && hullNow > 0) {
      if (hullNow <= 25 && state.lastHullValue > 25) {
        triggerZokitoRescueAssist(state.currentCarX || 180, state.currentCarY || 200, now);
      }
      if (state.carWrecked && state.lastHullValue === 0) state.carWrecked = false;
      state.lastHullValue = hullNow;
    }
  }

  function drawMarcus313Interceptor(ctx, px, py, now, isSideScroll, hasHostPlayer, scaleOverride) {
    if (state.carWrecked) return;

    const scale = scaleOverride || (isSideScroll ? CONFIG.detroit.sideScrollScale : CONFIG.detroit.topDownScale);
    const glowR = CONFIG.detroit.helixGlowRadius;
    const carImg = getCarHelixSprite();

    ctx.save();
    const grad = ctx.createRadialGradient(px, py, 2, px, py, glowR);
    grad.addColorStop(0, 'rgba(250, 204, 21, 0.85)');
    grad.addColorStop(0.65, 'rgba(56, 189, 248, 0.34)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (!isSideScroll && hasHostPlayer && !scaleOverride) {
      if (isSpriteReady(carImg)) {
        ctx.save();
        ctx.globalAlpha = 0.85;
        drawSpriteFitted(ctx, carImg, px, py, 22, 22);
        ctx.restore();
      }
      return;
    }

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(scale, scale);
    if (isSideScroll) ctx.rotate(Math.PI / 2);

    const flame = 10 + Math.sin(now * 0.035) * 3.5;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-6, 20);
    ctx.lineTo(-6, 20 + flame);
    ctx.moveTo(6, 20);
    ctx.lineTo(6, 20 + flame);
    ctx.stroke();

    if (isSpriteReady(carImg)) {
      drawSpriteFitted(ctx, carImg, 0, 0, 44, 58);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-14, -22, 28, 44, 6);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawScoutMotorcyclePatrol(ctx, x, y, now, isSideScroll, scaleMul) {
    const img = getCycleSprite();
    const sc = scaleMul || 1.72;
    const bob = Math.sin(now * 0.012) * 2.5;
    ctx.save();
    ctx.translate(x, y + (isSideScroll ? bob : 0));
    ctx.scale(sc, sc);
    if (isSideScroll) ctx.rotate(Math.PI / 2);

    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.lineTo(0, 28);
    ctx.stroke();

    if (isSpriteReady(img)) {
      drawSpriteFitted(ctx, img, 0, 0, 42, 56);
    } else {
      ctx.fillStyle = '#7e22ce';
      ctx.beginPath();
      ctx.roundRect(-8, -18, 16, 36, 5);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawZokitoRescueFlanker(ctx, x, y, now, isSideScroll, tint) {
    const flankerImg = getZokitoFlankerSprite();
    const bob = Math.cos(now * 0.011) * 2.5;
    ctx.save();
    ctx.translate(x, y + (isSideScroll ? bob : 0));
    ctx.scale(CONFIG.detroit.sideScrollScale, CONFIG.detroit.sideScrollScale);
    if (isSideScroll) ctx.rotate(Math.PI / 2);

    ctx.strokeStyle = tint || '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-6, 18);
    ctx.lineTo(-6, 27);
    ctx.moveTo(6, 18);
    ctx.lineTo(6, 27);
    ctx.stroke();

    if (isSpriteReady(flankerImg)) {
      drawSpriteFitted(ctx, flankerImg, 0, 0, 40, 54);
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(-11, -20);
      ctx.lineTo(11, -20);
      ctx.lineTo(14, 0);
      ctx.lineTo(10, 19);
      ctx.lineTo(-10, 19);
      ctx.lineTo(-14, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawAmbassadorBridgeScene(ctx, width, height, now) {
    const horizonY = height * CONFIG.detroit.bridgeHorizonRatio;
    const riverTop = horizonY;
    const roadTop = height * CONFIG.detroit.bridgeRoadTopRatio;
    const roadBot = height * CONFIG.detroit.bridgeRoadBotRatio;
    const roadScroll = (now * (state.nightCruiseMode ? 0.25 : 0.45)) % 120;
    const waterScroll = (now * 0.14) % 90;

    ctx.save();
    ctx.fillStyle = state.nightCruiseMode ? '#050b1a' : '#060a13';
    ctx.fillRect(0, 0, width, horizonY);

    const towers = [
      { x: width * 0.14, w: 22, h: 24 },
      { x: width * 0.22, w: 28, h: 32 },
      { x: width * 0.30, w: 22, h: 26 },
      { x: width * 0.68, w: 20, h: 22 },
      { x: width * 0.76, w: 26, h: 30 },
      { x: width * 0.84, w: 20, h: 20 }
    ];
    towers.forEach(function (tw, idx) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(tw.x - tw.w * 0.5, horizonY - tw.h, tw.w, tw.h);
      ctx.fillStyle = idx % 2 === 0 ? '#38bdf8' : '#facc15';
      ctx.fillRect(tw.x - tw.w * 0.5 + 2, horizonY - tw.h, tw.w - 4, 2);
    });

    const towerXs = [width * 0.34, width * 0.66];
    const peakY = 8;
    towerXs.forEach(function (tx) {
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(tx - 6, roadTop);
      ctx.lineTo(tx - 4, peakY);
      ctx.moveTo(tx + 6, roadTop);
      ctx.lineTo(tx + 4, peakY);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.25)';
      ctx.lineWidth = 1;
      for (let c = -3; c <= 3; c++) {
        ctx.beginPath();
        ctx.moveTo(tx, peakY + 3);
        ctx.lineTo(tx + c * 28, roadTop);
        ctx.stroke();
      }
    });

    ctx.fillStyle = '#0369a1';
    ctx.fillRect(0, riverTop, width, roadTop - riverTop);
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
    ctx.lineWidth = 1.2;
    for (let wx = -90 + waterScroll; wx < width + 90; wx += 45) {
      ctx.beginPath();
      ctx.moveTo(wx, riverTop + 5);
      ctx.lineTo(wx + 22, riverTop + 5);
      ctx.moveTo(wx + 12, riverTop + 11);
      ctx.lineTo(wx + 34, riverTop + 11);
      ctx.stroke();
    }

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, roadTop, width, height - roadTop);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, roadTop);
    ctx.lineTo(width, roadTop);
    ctx.moveTo(0, roadBot);
    ctx.lineTo(width, roadBot);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(250, 204, 21, 0.52)';
    ctx.lineWidth = 1.6;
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

    // Yellow/gold safe-zone drop-off pad on the road next to the building
    const padPulse = 0.32 + 0.14 * Math.sin(now * 0.01);
    ctx.fillStyle = 'rgba(250, 204, 21, ' + padPulse.toFixed(2) + ')';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-48, -14, 34, 28, 5);
    ctx.fill();
    ctx.stroke();

    // Building structure on right curb/shoulder
    ctx.fillStyle = kind === 'hospital' ? '#e2e8f0' : (kind === 'school' ? '#9a3412' : (kind === 'precinct' ? '#1e3a8a' : '#334155'));
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-10, -22, 46, 44, 5);
    ctx.fill();
    ctx.stroke();

    ctx.font = '900 8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    if (kind === 'hospital') {
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(10, -14, 6, 18);
      ctx.fillRect(4, -8, 18, 6);
      ctx.fillStyle = '#0f172a';
      ctx.fillText('HOSPITAL', 13, 15);
    } else if (kind === 'school') {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(13, -8, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.fillText('SCHOOL', 13, 15);
    } else if (kind === 'precinct') {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(5, -13, 16, 10);
      ctx.fillStyle = '#dbeafe';
      ctx.fillText('313 HQ', 13, 15);
    } else {
      ctx.fillStyle = '#facc15';
      ctx.fillText('⚡ GRID', 13, -4);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText('POWER', 13, 14);
    }
    ctx.restore();
  }

  function updateAndDrawDetroitCityDispatch(ctx, width, height, px, py, isSideScroll, now) {
    if (!state.cityDispatch && now >= state.nextDispatchAt) {
      const kind = DETROIT_DISPATCH_TYPES[state.dispatchIndex % DETROIT_DISPATCH_TYPES.length];
      state.dispatchIndex += 1;
      const laneRatio = CONFIG.detroit.sideScrollLanes[2];
      state.cityDispatch = {
        kind,
        stage: 'pickup', // 'pickup' -> 'active'
        x: isSideScroll ? width * 0.62 : width * 0.72,
        y: isSideScroll ? height * laneRatio : height * 0.46,
        progress: 0
      };
    }

    const d = state.cityDispatch;
    if (!d) return;

    // Stage 1: Yellow Pickup / Defense Beacon
    if (d.stage === 'pickup') {
      const ringR = 20 + Math.sin(now * 0.012) * 4;
      ctx.save();
      ctx.strokeStyle = '#facc15';
      ctx.fillStyle = 'rgba(250, 204, 21, 0.24)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(d.x, d.y, ringR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      ctx.font = '900 8px system-ui, sans-serif';
      ctx.textAlign = 'center';
      const callout = d.kind === 'hospital'
        ? '🟡 AMBULANCE PICKUP'
        : (d.kind === 'school'
          ? '🟡 SCHOOL BUS ESCORT'
          : (d.kind === 'precinct' ? '🟡 DEFEND 313 PRECINCT' : '🟡 PROTECT GRID RELAY'));
      ctx.fillText(callout, d.x, d.y - ringR - 5);
      ctx.restore();

      if (Math.hypot(d.x - px, d.y - py) < ringR + 24) {
        d.stage = 'active';
        d.x = isSideScroll ? 42 : width * 0.5;
        d.y = isSideScroll ? height * CONFIG.detroit.sideScrollLanes[2] : height * 0.62;
        addPopup(px, py - 18, 'ESCORT / DEFENSE STARTED!', '#facc15');
      }
      return;
    }

    // Stage 2: Active Escort / Landmark Defense
    if (isSideScroll) {
      d.x += 1.45;
      d.progress = Math.min(1, d.x / Math.max(1, width - 54));
    } else {
      d.y -= 0.45;
      d.progress = Math.min(1, Math.max(0, (height * 0.62 - d.y) / Math.max(1, height * 0.42)));
    }

    if (Math.hypot(d.x - px, d.y - py) < 46) {
      d.progress = Math.min(1, d.progress + 0.01);
    }

    // Draw Allied Unit (Ambulance / Yellow School Bus / Police Cruiser / Grid Drone)
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    if (d.kind === 'hospital') {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.roundRect(-16, -10, 32, 20, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-2, -6, 4, 12);
      ctx.fillRect(-6, -2, 12, 4);
    } else if (d.kind === 'school') {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.roundRect(-20, -10, 40, 20, 4);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-12, -5, 24, 4);
    } else if (d.kind === 'precinct') {
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath();
      ctx.roundRect(-15, -9, 30, 18, 4);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.roundRect(-15, -9, 30, 18, 4);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Draw Destination Landmark (Hospital / Schoolhouse / Police Precinct / Power Substation) when approaching completion
    if (d.progress >= 0.62) {
      const lx = isSideScroll ? width - 44 : width - 44;
      const ly = isSideScroll ? height * CONFIG.detroit.sideScrollLanes[2] : height * 0.24;
      drawCityLandmarkBuilding(ctx, d.kind, lx, ly, now);
    }

    if (d.progress >= 1) {
      applyHullHeal(22);
      activateKineticDome(4500);
      awardPoints(550, 24);
      const doneMsg = d.kind === 'hospital'
        ? '🏥 AMBULANCE AT HOSPITAL +550!'
        : (d.kind === 'school'
          ? '🏫 SCHOOL BUS SAFE +550!'
          : (d.kind === 'precinct' ? '🛡️ 313 PRECINCT SECURED +550!' : '⚡ POWER GRID SAVED +550!'));
      addPopup(px, py - 20, doneMsg, '#4ade80');
      state.cityDispatch = null;
      state.nextDispatchAt = now + 15000;
    }
  }

  function activateKineticDome(durationMs) {
    if (state.carWrecked && Date.now() >= state.ridingMotorcycleUntil) return;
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
      const pressurized = Math.abs(state.hullPressure - 50) <= 18;
      [-1, 1].forEach(function (side) {
        state.bolts.push({
          x: sx + side * 12,
          y: sy - 14,
          vx: side * 0.8,
          vy: pressurized ? -9.2 : -6.8,
          life: 70,
          isTorpedo: true,
          pressurized
        });
      });
      return;
    }

    const isSide = state.perspective === 'side-scroll';
    const px = typeof originX === 'number' ? originX : (state.currentCarX || (isSide ? w * 0.28 : w * 0.5));
    const py = typeof originY === 'number' ? originY : (state.currentCarY || (isSide ? h * state.sideScrollLaneYRatio : h * 0.78));

    if (isSide) {
      const lanes = CONFIG.detroit.sideScrollLanes;
      const topIdx = Math.max(0, state.sideScrollLaneIdx - 1);
      const botIdx = Math.min(lanes.length - 1, state.sideScrollLaneIdx + 1);
      [h * lanes[topIdx], py, h * lanes[botIdx]].forEach(function (ly) {
        state.bolts.push({ x: px + 28, y: ly, vx: 8.2, vy: 0, life: 65 });
      });
    } else {
      [-1, 1].forEach(function (side) {
        state.bolts.push({
          x: px + side * 12,
          y: py - 16,
          vx: side * 2.0,
          vy: -8.0,
          life: 65
        });
      });
    }
  }

  function ensureTimedApaches(width, now) {
    if (state.nightCruiseMode) return;
    if (state.apaches.length > 0) return;
    if (now < state.nextApacheSpawnAt) return;

    state.apaches = [
      { x: width * 0.28, y: 24, vx: 1.9, hp: 3, rotor: 0, lastShotAt: now + 700, crashing: false, spin: 0 },
      { x: width * 0.72, y: 34, vx: -1.9, hp: 3, rotor: 1.5, lastShotAt: now + 1300, crashing: false, spin: 0 }
    ];
  }

  function drawApache(ctx, heli) {
    ctx.save();
    ctx.translate(heli.x, heli.y);
    ctx.scale(1.45, 1.45);
    if (heli.crashing) ctx.rotate(heli.spin);
    if (heli.vx < 0) ctx.scale(-1, 1);

    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.lineTo(-28, -5);
    ctx.lineTo(-28, 1);
    ctx.lineTo(-8, 3);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(2, 1, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    const blade = 26 * Math.abs(Math.cos(heli.rotor)) + 6;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-blade, -9);
    ctx.lineTo(blade, -9);
    ctx.stroke();
    ctx.restore();
  }

  function drawRaiderCar(ctx, car, isSideScroll) {
    const isSemi = car.kind === 'semi';
    const sc = isSideScroll ? CONFIG.detroit.sideScrollScale * (isSemi ? 1.25 : 1.0) : (isSemi ? 1.9 : 1.65);
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.scale(sc, sc);
    if (isSideScroll) ctx.rotate(Math.PI / 2);

    ctx.fillStyle = car.bodyColor || '#dc2626';
    ctx.beginPath();
    if (isSemi) {
      ctx.roundRect(-17, -32, 34, 64, 5);
    } else {
      ctx.roundRect(-14, -23, 28, 46, 5);
    }
    ctx.fill();

    ctx.fillStyle = '#090d16';
    ctx.fillRect(-9, isSemi ? -22 : -9, 18, 12);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-7, isSemi ? -32 : -23, 14, 3);
    ctx.restore();
  }

  function ensureBridgeTraffic(width, height, isSideScroll) {
    if (!isSideScroll) return;
    if (state.civilianCars.length < 2 && Math.random() < 0.02) {
      const civColors = ['#cbd5e1', '#e2e8f0', '#94a3b8'];
      const laneRatio = CONFIG.detroit.sideScrollLanes[Math.floor(Math.random() * CONFIG.detroit.sideScrollLanes.length)];
      state.civilianCars.push({
        x: width + 44,
        y: height * laneRatio,
        bodyColor: civColors[Math.floor(Math.random() * civColors.length)]
      });
    }

    if (state.nightCruiseMode) return;
    if (state.droidCars.length < 3) {
      const idx = state.droidCars.length;
      const laneRatio = CONFIG.detroit.sideScrollLanes[(idx + 1) % CONFIG.detroit.sideScrollLanes.length];
      state.droidCars.push({
        x: width + 52 + idx * 88,
        y: height * laneRatio,
        kind: idx === 2 ? 'semi' : 'raider',
        bodyColor: '#dc2626',
        hp: idx === 2 ? 4 : 2,
        lastShotAt: Date.now() + 900
      });
    }
  }

  function renderDetroitLayer(ctx, width, height, playerRect, now) {
    preloadCampaignSprites();
    syncFleetButtonLabels(false);
    checkCarBlowUpAndMotorcyclePickup(now);

    state.detroitMeters += state.nightCruiseMode ? 2.0 : 3.2;

    const stageMode = getDetroitStageMode(state.detroitLap);
    const isSideScroll = stageMode === 'freeway';
    state.perspective = isSideScroll ? 'side-scroll' : 'top-down';
    const hasHostPlayer = !!(playerRect && typeof playerRect.x === 'number' && typeof playerRect.w === 'number');

    if (isSideScroll) {
      drawAmbassadorBridgeScene(ctx, width, height, now);
      ensureBridgeTraffic(width, height, isSideScroll);
    }

    if (!state.nightCruiseMode && Math.random() < 0.015 && state.orbs.length < 2) {
      const r = Math.random();
      const type = r < 0.25 ? 'gold' : (r < 0.58 ? 'green' : 'blue');
      const laneRatio = CONFIG.detroit.sideScrollLanes[Math.floor(Math.random() * CONFIG.detroit.sideScrollLanes.length)];
      state.orbs.push({
        type,
        x: isSideScroll ? width + 24 : width * (0.28 + Math.floor(Math.random() * 3) * 0.22),
        y: isSideScroll ? height * laneRatio : -22,
        r: type === 'gold' ? 11.5 : 9.5
      });
    }

    if (!state.nightCruiseMode && state.droidCars.length < 2 && Math.random() < 0.016) {
      const laneRatio = CONFIG.detroit.sideScrollLanes[Math.floor(Math.random() * CONFIG.detroit.sideScrollLanes.length)];
      state.droidCars.push({
        x: isSideScroll ? width + 56 : width * (0.25 + Math.floor(Math.random() * 3) * 0.25),
        y: isSideScroll ? height * laneRatio : -48,
        kind: Math.random() < 0.28 ? 'semi' : 'raider',
        bodyColor: '#dc2626',
        hp: 2,
        lastShotAt: now + 900
      });
    }

    ensureTimedApaches(width, now);

    const carPos = resolveLiveCarPosition(width, height, playerRect);
    const px = carPos.x;
    const py = carPos.y;

    const lanes = CONFIG.detroit.sideScrollLanes;
    const flankLaneIdx = state.sideScrollLaneIdx > 0 ? state.sideScrollLaneIdx - 1 : 1;
    const flankerX = isSideScroll ? Math.max(34, px - CONFIG.detroit.flankerTrailOffset) : Math.min(width - 34, px + 42);
    const flankerY = isSideScroll ? height * lanes[flankLaneIdx] : py + 10;

    const codeRed = isCodeRedDangerActive(now);
    if (codeRed) {
      drawZokitoRescueFlanker(ctx, flankerX, flankerY, now, isSideScroll, '#38bdf8');
      if (state.preferredRig === 'cycle') {
        drawMarcus313Interceptor(ctx, px, isSideScroll ? Math.min(height - 32, py + 24) : py + 18, now, isSideScroll, false, 1.25);
      } else {
        const scoutX = isSideScroll ? Math.min(width - 34, px + CONFIG.detroit.scoutLeadOffset) : px;
        const scoutY = isSideScroll ? height * lanes[Math.min(lanes.length - 1, state.sideScrollLaneIdx + 1)] : Math.max(58, py - CONFIG.detroit.scoutLeadOffset);
        drawScoutMotorcyclePatrol(ctx, scoutX, scoutY, now, isSideScroll, 1.65);
      }
    }

    if (now < state.ridingMotorcycleUntil || state.preferredRig === 'cycle') {
      drawScoutMotorcyclePatrol(ctx, px, py, now, isSideScroll, 2.0);
    } else if (!state.carWrecked) {
      drawMarcus313Interceptor(ctx, px, py, now, isSideScroll, hasHostPlayer);
    }

    if ((!state.carWrecked || now < state.ridingMotorcycleUntil) && now < state.domeUntil) {
      const r = 46 * (0.94 + 0.06 * Math.sin(now * 0.022));
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    updateAndDrawDetroitCityDispatch(ctx, width, height, px, py, isSideScroll, now);
    updateAndDrawRedSectorWarpBeacon(ctx, width, height, px, py, isSideScroll, now);

    for (let i = state.orbs.length - 1; i >= 0; i--) {
      const orb = state.orbs[i];
      const spec = CONFIG.detroit.orbs[orb.type];
      if (!isSideScroll) orb.y += 3.5;
      else orb.x -= 4.5;

      drawDistinctPowerOrb(ctx, orb, spec, now);

      const hitMain = isSideScroll
        ? (Math.abs(orb.x - px) < orb.r + 32 && Math.abs(orb.y - py) < 32)
        : (Math.hypot(orb.x - px, orb.y - py) < orb.r + 30);

      if (hitMain) {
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

    for (let c = state.civilianCars.length - 1; c >= 0; c--) {
      const civ = state.civilianCars[c];
      civ.x -= 3.2;
      ctx.save();
      ctx.translate(civ.x, civ.y);
      ctx.fillStyle = civ.bodyColor;
      ctx.beginPath();
      ctx.roundRect(-18, -9, 36, 18, 4);
      ctx.fill();
      ctx.restore();
      if (civ.x < -40) state.civilianCars.splice(c, 1);
    }

    for (let i = state.droidCars.length - 1; i >= 0; i--) {
      const car = state.droidCars[i];
      if (!isSideScroll) car.y += 3.5;
      else car.x -= (car.kind === 'semi' ? 3.2 : 4.5);

      if (!state.nightCruiseMode && now - car.lastShotAt > 2100 && car.y > 10 && car.y < height - 40) {
        car.lastShotAt = now;
        const ang = Math.atan2(py - car.y, px - car.x);
        state.enemyShots.push({ x: car.x, y: car.y, vx: Math.cos(ang) * 3.5, vy: Math.sin(ang) * 3.5, color: '#ef4444' });
      }
      drawRaiderCar(ctx, car, isSideScroll);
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
      heli.y = (i === 0 ? 24 : 34) + Math.sin(now * 0.004 + i) * 3;

      if (now - heli.lastShotAt > 1750) {
        heli.lastShotAt = now;
        const ang = Math.atan2(py - heli.y, px - heli.x);
        state.enemyShots.push({ x: heli.x, y: heli.y + 10, vx: Math.cos(ang) * 3.5, vy: Math.sin(ang) * 3.5, color: '#ef4444' });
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
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(bolt.x, bolt.y);
      ctx.lineTo(bolt.x - bolt.vx * 1.8, bolt.y - bolt.vy * 1.8);
      ctx.stroke();
      ctx.restore();

      let hit = false;
      for (let a = 0; a < state.apaches.length; a++) {
        const heli = state.apaches[a];
        if (!heli.crashing && Math.hypot(bolt.x - heli.x, bolt.y - heli.y) < 34) {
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
      if (!hit) {
        for (let c = state.droidCars.length - 1; c >= 0; c--) {
          const car = state.droidCars[c];
          if (Math.hypot(bolt.x - car.x, bolt.y - car.y) < 34) {
            car.hp -= 1;
            addSparks(car.x, car.y, '#fb923c', 8);
            if (car.hp <= 0) {
              state.droidCars.splice(c, 1);
              awardPoints(car.kind === 'semi' ? 350 : 200, car.kind === 'semi' ? 14 : 8);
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

      if (codeRed && Math.hypot(shot.x - flankerX, shot.y - flankerY) < 28) {
        addSparks(shot.x, shot.y, '#38bdf8', 7);
        addPopup(flankerX, flankerY - 12, 'ZOKITO INTERCEPT', '#38bdf8');
        state.enemyShots.splice(s, 1);
        continue;
      }

      if (Math.hypot(shot.x - px, shot.y - py) < (now < state.domeUntil ? 46 : 28)) {
        if (now < state.domeUntil) state.kineticEnergy = Math.min(100, state.kineticEnergy + 20);
        else triggerZokitoRescueAssist(px, py, now);
        addSparks(shot.x, shot.y, now < state.domeUntil ? '#fde047' : '#ef4444', 8);
        state.enemyShots.splice(s, 1);
        continue;
      }
      ctx.save();
      ctx.fillStyle = shot.color;
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (shot.y > height + 20 || shot.x < 0 || shot.x > width) state.enemyShots.splice(s, 1);
    }

    stepAndDrawEffects(ctx);
  }

  // ============================================================================
  // 2. WAKAN TRENCH: DEEP DESCENT, HYDRO-LIGHT CITY PUMPS & HULL PRESSURE
  // ============================================================================

  function equalizeWakanHullPressure(reasonLabel) {
    const prev = state.hullPressure;
    state.hullPressure += (50 - state.hullPressure) * 0.72;
    if (Math.abs(50 - state.hullPressure) < 3) state.hullPressure = 50;
    state.sonarPulseActive = true;
    state.sonarPulseRadius = 16;

    // Also restore any damaged underwater city hydro-light pumps
    state.wakanHydroPumps.forEach(function (p) {
      if (p.hp < 100) {
        p.hp = Math.min(100, p.hp + 35);
        p.sabotaged = false;
      }
    });

    const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 260;
    if (Math.abs(prev - 50) > 15) {
      awardPoints(150, 8);
      addPopup(w * 0.5, h * 0.56, reasonLabel || 'HULL & PUMPS EQUALIZED +150', '#38bdf8');
    } else {
      addPopup(w * 0.5, h * 0.56, 'SONAR & HYDRO-GRID STABILIZED', '#7dd3fc');
    }
  }

  function ensureWakanEnvironment(width, height) {
    if (state.wakanBubbles.length < 18) {
      for (let i = state.wakanBubbles.length; i < 18; i++) {
        state.wakanBubbles.push({
          x: 24 + Math.random() * (width - 48),
          y: Math.random() * height,
          r: 1.2 + Math.random() * 2.2,
          vy: 1.2 + Math.random() * 1.8
        });
      }
    }
    if (state.wakanJellyfish.length < 3) {
      for (let j = state.wakanJellyfish.length; j < 3; j++) {
        state.wakanJellyfish.push({
          x: 44 + Math.random() * (width - 88),
          y: Math.random() * height * 0.75,
          phase: Math.random() * Math.PI * 2,
          vy: 0.55 + Math.random() * 0.45
        });
      }
    }
    if (state.wakanVents.length < 2) {
      state.wakanVents = [
        { x: width * 0.24, active: true },
        { x: width * 0.76, active: true }
      ];
    }
    if (state.wakanHydroPumps.length < 2) {
      state.wakanHydroPumps = [
        { side: 'left', y: height * 0.36, hp: 100, sabotaged: true },
        { side: 'right', y: height * 0.64, hp: 100, sabotaged: false }
      ];
    }
    if (state.wakanBuoys.length < 2 && Math.random() < 0.014) {
      state.wakanBuoys.push({
        x: 54 + Math.random() * (width - 108),
        y: height + 18,
        r: 9.5
      });
    }
  }

  function renderWakanLayer(ctx, width, height, playerRect, now) {
    syncFleetButtonLabels(false);
    ensureWakanEnvironment(width, height);

    state.wakanMeters += 3.0;

    const wave = Math.max(1, Math.min(CONFIG.wakan.totalWaves, state.wakanWave));
    const progress = (wave - 1) / (CONFIG.wakan.totalWaves - 1);
    const targetDepth = Math.round(250 + progress * (CONFIG.wakan.maxDepthMeters - 250));
    state.wakanDepthMeters += (targetDepth - state.wakanDepthMeters) * 0.08;

    const subX = (playerRect && typeof playerRect.x === 'number')
      ? playerRect.x + (playerRect.w || 36) * 0.5
      : width * 0.5;
    const subY = (playerRect && typeof playerRect.y === 'number')
      ? playerRect.y + (playerRect.h || 36) * 0.5
      : height * 0.68;

    if (now - state.lastPressureTickAt > 180) {
      state.lastPressureTickAt = now;
      const depthForce = 0.22 + progress * 0.68;
      state.hullPressure = Math.min(100, Math.max(0, state.hullPressure + depthForce));
    }

    state.wakanVents.forEach(function (v) {
      if (Math.abs(subX - v.x) < 22) {
        state.hullPressure = Math.max(0, state.hullPressure - 0.55);
      }
    });

    const isOverPressure = state.hullPressure > CONFIG.wakan.safePressureMax;
    const isUnderBallast = state.hullPressure < CONFIG.wakan.safePressureMin;
    const isCriticalPressure = state.hullPressure >= 86 || state.hullPressure <= 14;

    if (isCriticalPressure && now - state.lastPressureStressDmgAt > 2400) {
      state.lastPressureStressDmgAt = now;
      applyHullDamage(4);
      addPopup(subX, subY - 22, '⚠ HULL STRESS — EQUALIZE!', '#f87171');
    }

    ctx.save();
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    if (progress < 0.35) {
      bgGrad.addColorStop(0, 'rgba(6, 78, 99, 0.36)');
      bgGrad.addColorStop(1, 'rgba(8, 47, 73, 0.52)');
    } else if (progress < 0.72) {
      bgGrad.addColorStop(0, 'rgba(7, 25, 54, 0.52)');
      bgGrad.addColorStop(1, 'rgba(3, 12, 28, 0.68)');
    } else {
      bgGrad.addColorStop(0, 'rgba(3, 10, 24, 0.68)');
      bgGrad.addColorStop(1, 'rgba(2, 6, 16, 0.82)');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    if (progress < 0.35) {
      const rayAlpha = (0.35 - progress) * 0.28;
      ctx.fillStyle = 'rgba(56, 189, 248, ' + rayAlpha.toFixed(3) + ')';
      for (let r = 0; r < 3; r++) {
        const rx = width * (0.22 + r * 0.28) + Math.sin(now * 0.001 + r) * 10;
        ctx.beginPath();
        ctx.moveTo(rx - 12, 0);
        ctx.lineTo(rx + 12, 0);
        ctx.lineTo(rx + 36, height * 0.65);
        ctx.lineTo(rx - 28, height * 0.65);
        ctx.closePath();
        ctx.fill();
      }
    }

    const wallWidth = 10 + progress * 26;
    ctx.fillStyle = '#071120';
    ctx.fillRect(0, 0, wallWidth, height);
    ctx.fillRect(width - wallWidth, 0, wallWidth, height);

    for (let cy = 28; cy < height - 24; cy += 52) {
      ctx.fillStyle = (cy % 104 === 28) ? 'rgba(56, 189, 248, 0.55)' : 'rgba(250, 204, 21, 0.5)';
      ctx.beginPath();
      ctx.arc(wallWidth, cy, 4, 0, Math.PI * 2);
      ctx.arc(width - wallWidth, cy + 20, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Underwater City Hydro-Light & Oxygen Pumps along canyon walls
    state.wakanHydroPumps.forEach(function (pump, idx) {
      const pxPump = pump.side === 'left' ? wallWidth + 10 : width - wallWidth - 10;
      const pyPump = pump.y;
      if (Math.random() < 0.004) pump.sabotaged = true;

      ctx.save();
      ctx.fillStyle = pump.sabotaged ? '#7f1d1d' : '#0284c7';
      ctx.strokeStyle = pump.sabotaged ? '#ef4444' : '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(pxPump - 9, pyPump - 14, 18, 28, 4);
      ctx.fill();
      ctx.stroke();

      // City light conduit glow
      ctx.strokeStyle = pump.sabotaged ? 'rgba(239, 68, 68, 0.55)' : 'rgba(56, 189, 248, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pxPump, 26);
      ctx.lineTo(pxPump, height - 10);
      ctx.stroke();

      if (pump.sabotaged) {
        // Red Syndicate saboteur drone latched to pump
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(pxPump + (pump.side === 'left' ? 14 : -14), pyPump, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    state.wakanVents.forEach(function (v) {
      ctx.fillStyle = 'rgba(251, 146, 60, 0.16)';
      ctx.fillRect(v.x - 10, height * 0.35, 20, height * 0.65);
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      ctx.moveTo(v.x - 12, height);
      ctx.lineTo(v.x - 6, height - 12);
      ctx.lineTo(v.x + 6, height - 12);
      ctx.lineTo(v.x + 12, height);
      ctx.closePath();
      ctx.fill();
    });

    ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
    state.wakanBubbles.forEach(function (b) {
      b.y -= b.vy * (1 + progress * 0.6);
      if (b.y < -8) {
        b.y = height + 8;
        b.x = wallWidth + 8 + Math.random() * (width - wallWidth * 2 - 16);
      }
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });

    state.wakanJellyfish.forEach(function (jf) {
      jf.phase += 0.05;
      jf.y -= jf.vy;
      if (jf.y < -20) {
        jf.y = height + 20;
        jf.x = wallWidth + 18 + Math.random() * (width - wallWidth * 2 - 36);
      }
      const pulse = Math.sin(jf.phase) * 2;
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.72)';
      ctx.fillStyle = 'rgba(168, 85, 247, 0.25)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(jf.x, jf.y, 8 + pulse, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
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

      if (Math.hypot(buoy.x - subX, buoy.y - subY) < buoy.r + 26) {
        equalizeWakanHullPressure('LARIMAR & HYDRO-GRID EQUALIZED +150');
        state.wakanBuoys.splice(i, 1);
      } else if (buoy.y < -20) {
        state.wakanBuoys.splice(i, 1);
      }
    }

    if (progress >= 0.30) {
      const coneGrad = ctx.createLinearGradient(subX, subY - 10, subX, Math.max(12, subY - 120));
      coneGrad.addColorStop(0, 'rgba(125, 211, 252, 0.28)');
      coneGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(subX - 10, subY - 12);
      ctx.lineTo(subX + 10, subY - 12);
      ctx.lineTo(subX + 48, Math.max(12, subY - 120));
      ctx.lineTo(subX - 48, Math.max(12, subY - 120));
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

    if (wave >= 11) {
      state.drillShieldAngle += 0.03;
      const rigX = width * 0.5;
      const rigY = 38;
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(rigX - 38, rigY - 14, 76, 26, 5);
      ctx.fill();
      ctx.stroke();

      for (let n = 0; n < CONFIG.wakan.drillNodeCount; n++) {
        if (!state.drillNodesAlive[n]) continue;
        const ang = state.drillShieldAngle + (n * Math.PI * 2) / CONFIG.wakan.drillNodeCount;
        const nx = rigX + Math.cos(ang) * 48;
        const ny = rigY + Math.sin(ang) * 18;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(nx, ny, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (let b = state.bolts.length - 1; b >= 0; b--) {
      const bolt = state.bolts[b];
      bolt.x += bolt.vx;
      bolt.y += bolt.vy;
      bolt.life -= 1;

      ctx.strokeStyle = bolt.pressurized ? '#facc15' : '#38bdf8';
      ctx.lineWidth = bolt.pressurized ? 3.4 : 2.4;
      ctx.beginPath();
      ctx.moveTo(bolt.x, bolt.y);
      ctx.lineTo(bolt.x, bolt.y + 12);
      ctx.stroke();

      // Hit saboteur drones latched onto city hydro-pumps
      state.wakanHydroPumps.forEach(function (pump) {
        if (!pump.sabotaged) return;
        const pxPump = pump.side === 'left' ? wallWidth + 24 : width - wallWidth - 24;
        if (Math.hypot(bolt.x - pxPump, bolt.y - pump.y) < 22) {
          pump.sabotaged = false;
          addSparks(pxPump, pump.y, '#38bdf8', 12);
          awardPoints(250, 12);
          addPopup(pxPump, pump.y - 10, 'CITY HYDRO-PUMP SAVED +250!', '#38bdf8');
          bolt.life = 0;
        }
      });

      if (wave >= 11) {
        const rigX = width * 0.5;
        const rigY = 38;
        for (let n = 0; n < CONFIG.wakan.drillNodeCount; n++) {
          if (!state.drillNodesAlive[n]) continue;
          const ang = state.drillShieldAngle + (n * Math.PI * 2) / CONFIG.wakan.drillNodeCount;
          const nx = rigX + Math.cos(ang) * 48;
          const ny = rigY + Math.sin(ang) * 18;
          if (Math.hypot(bolt.x - nx, bolt.y - ny) < 16) {
            state.drillNodesAlive[n] = false;
            addSparks(nx, ny, '#fde047', 12);
            awardPoints(300, 15);
            addPopup(nx, ny, 'SHIELD NODE DOWN!', '#fde047');
            bolt.life = 0;
            break;
          }
        }
      }

      if (bolt.life <= 0 || bolt.y < -16) state.bolts.splice(b, 1);
    }

    if (isOverPressure || isUnderBallast) {
      const warnAlpha = isCriticalPressure ? 0.55 : 0.26;
      ctx.strokeStyle = isOverPressure
        ? 'rgba(248, 113, 113, ' + warnAlpha + ')'
        : 'rgba(56, 189, 248, ' + warnAlpha + ')';
      ctx.lineWidth = isCriticalPressure ? 5 : 3;
      ctx.strokeRect(2, 2, width - 4, height - 4);
    }

    const zoneName = progress < 0.35 ? 'REEF ZONE' : (progress < 0.72 ? 'MIDNIGHT TRENCH' : 'ABYSSAL FLOOR');
    const barW = 110;
    const barH = 7;
    const barX = width - barW - 10;
    const barY = 10;

    ctx.fillStyle = 'rgba(9, 13, 22, 0.78)';
    ctx.fillRect(6, 5, width - 12, 20);

    ctx.font = '800 9px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText('DEPTH ' + Math.round(state.wakanDepthMeters) + 'M • ' + zoneName, 10, 17);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = 'rgba(34, 197, 94, 0.45)';
    ctx.fillRect(barX + barW * 0.32, barY, barW * 0.36, barH);

    const needleX = barX + (state.hullPressure / 100) * barW;
    ctx.fillStyle = (isOverPressure || isUnderBallast) ? '#f87171' : '#facc15';
    ctx.fillRect(needleX - 2, barY - 2, 4, barH + 4);

    ctx.restore();
    updateAndDrawRedSectorWarpBeacon(ctx, width, height, subX, subY, false, now);
    stepAndDrawEffects(ctx);
  }

  // ============================================================================
  // 3. STAR FLEET: ROTATING BOSSES + TRANSWARP -> SIDE-BRAWLER + TRINITY BEAM
  // ============================================================================

  function syncFleetBossForStage(stageNum, isSideScroll, width, height) {
    const nextBoss = getBossForStage(stageNum + (isSideScroll ? 1 : 0));
    if (nextBoss !== state.activeBossName || state.bossHp <= 0) {
      state.activeBossName = nextBoss;
      state.bossMaxHp = 520 + Math.max(0, stageNum - 1) * 90;
      state.bossHp = state.bossMaxHp;
      state.bossPhasedOut = false;
      state.bossX = isSideScroll ? width * 0.78 : width * 0.5;
      state.bossY = isSideScroll ? height * state.fleetSideLaneYRatio : height * 0.22;
    }
  }

  function renderRotatingFleetBoss(ctx, width, height, isSideScroll, now) {
    syncFleetBossForStage(state.lastFleetStageNum, isSideScroll, width, height);
    state.bossPhaseTimer += 0.04;

    const boss = state.activeBossName;
    if (typeof state.bossX !== 'number') state.bossX = isSideScroll ? width * 0.78 : width * 0.5;
    if (typeof state.bossY !== 'number') state.bossY = isSideScroll ? height * 0.42 : height * 0.22;

    if (isSideScroll) {
      state.bossX = width * 0.78 + Math.cos(state.bossPhaseTimer * 0.8) * 18;
      state.bossY = height * CONFIG.fleet.sideScrollLanes[Math.floor((state.bossPhaseTimer * 0.45) % CONFIG.fleet.sideScrollLanes.length)];
    } else {
      state.bossX = width * 0.5 + Math.sin(state.bossPhaseTimer * 0.9) * (width * 0.26);
      state.bossY = height * 0.22 + Math.cos(state.bossPhaseTimer * 1.4) * 8;
    }

    if (boss === 'Chrono Lock' && Math.sin(state.bossPhaseTimer * 1.3) > 0.88) {
      state.bossX = isSideScroll ? width * (0.64 + Math.random() * 0.2) : width * (0.25 + Math.random() * 0.5);
    }
    state.bossPhasedOut = boss === 'Prism Ghost' && Math.sin(state.bossPhaseTimer * 1.5) > 0.35;

    ctx.save();
    ctx.translate(state.bossX, state.bossY);
    if (state.bossPhasedOut) ctx.globalAlpha = 0.32;

    if (boss === 'Chrono Lock') {
      ctx.strokeStyle = '#38bdf8';
      ctx.fillStyle = '#0f172a';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(22, 0);
      ctx.lineTo(0, 18);
      ctx.lineTo(-22, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (boss === 'Apex Volt') {
      ctx.strokeStyle = '#facc15';
      ctx.fillStyle = '#1e1b4b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -20);
      ctx.lineTo(18, 14);
      ctx.lineTo(0, 6);
      ctx.lineTo(-18, 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (boss === 'Magma Weaver') {
      ctx.strokeStyle = '#fb923c';
      ctx.fillStyle = '#431407';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-22, -14, 44, 28, 8);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#e879f9';
      ctx.fillStyle = '#2e1065';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    ctx.font = '800 8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.fillText(boss.toUpperCase(), 0, -24);

    const hpPct = Math.max(0, state.bossHp / Math.max(1, state.bossMaxHp));
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-24, 21, 48, 4);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-24, 21, 48 * hpPct, 4);
    ctx.restore();
  }

  function renderTranswarpEffect(ctx, width, height, now) {
    if (now >= state.transwarpUntil) return;
    const remain = (state.transwarpUntil - now) / 1600;
    const cx = width * 0.5;
    const cy = height * 0.5;

    ctx.save();
    ctx.fillStyle = 'rgba(6, 12, 28, ' + (0.55 * remain).toFixed(2) + ')';
    ctx.fillRect(0, 0, width, height);

    for (let i = 0; i < 24; i++) {
      const ang = (i / 24) * Math.PI * 2 + now * 0.005;
      const r1 = 22 + ((now * 0.35 + i * 19) % 140);
      const r2 = r1 + 36;
      ctx.strokeStyle = i % 2 === 0 ? '#38bdf8' : '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
      ctx.stroke();
    }

    ctx.font = '900 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.fillText(
      state.transwarpTargetMode === 'side-scroll'
        ? '⚡ TRANSWARP ENGAGED — SIDE-BRAWLER ASSAULT'
        : '⚡ TRANSWARP ENGAGED — ORBITAL FORMATION',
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
            return {
              x: px,
              y: isSideScroll ? h * state.fleetSideLaneYRatio : py - 20
            };
          }
        }
      }
      if (typeof o.playerX === 'number' && o.playerX > 10 && o.playerX < w - 10) {
        return {
          x: o.playerX,
          y: isSideScroll ? h * state.fleetSideLaneYRatio : (typeof o.playerY === 'number' ? o.playerY - 20 : h * 0.72)
        };
      }
    }

    return {
      x: isSideScroll ? Math.max(36, w * 0.18) : Math.max(24, Math.min(w - 24, w * 0.50 + state.fleetBankOffsetPx)),
      y: isSideScroll ? h * state.fleetSideLaneYRatio : h * 0.72
    };
  }

  function findFleetTarget(w, h, isSideScroll) {
    if (state.bossHp > 0 && typeof state.bossX === 'number' && typeof state.bossY === 'number') {
      return {
        x: state.bossX,
        y: state.bossY,
        targetObj: null,
        isChronolock: state.activeBossName === 'Chrono Lock'
      };
    }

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

    if (state.bossHp > 0) {
      const prismScale = state.bossPhasedOut ? 0.55 : 1.0;
      state.bossHp = Math.max(0, state.bossHp - Math.round(dmg * prismScale));
      if (state.bossHp <= 0) {
        awardPoints(900, 40);
        addPopup(beamX, yTop + 8, state.activeBossName.toUpperCase() + ' DEFEATED! +900', '#fde047');
        state.transwarpTargetMode = state.perspective === 'side-scroll' ? 'top-down' : 'side-scroll';
        state.transwarpUntil = Date.now() + 1600;
      } else {
        addPopup(beamX, yTop + 8, '-' + Math.round(dmg * prismScale), '#facc15');
      }
      return;
    }

    const tObj = targetInfo.targetObj;
    if (tObj && typeof tObj === 'object') {
      for (const hpProp of ['hp', 'bossHp', 'health', 'hull']) {
        if (typeof tObj[hpProp] === 'number' && tObj[hpProp] > 0) {
          tObj[hpProp] = Math.max(0, tObj[hpProp] - dmg);
          if (tObj[hpProp] <= 0) {
            tObj.alive = false;
            tObj.destroyed = true;
            awardPoints(900, 40);
            addPopup(beamX, yTop + 8, 'CHRONO-LOCK DESTROYED! +900', '#fde047');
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

    if (isSideScroll) {
      const interceptor = getZokitoFlankerSprite();
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
      ctx.lineWidth = 1;
      CONFIG.fleet.sideScrollLanes.forEach(function (ratio) {
        ctx.beginPath();
        ctx.moveTo(0, h * ratio);
        ctx.lineTo(w, h * ratio);
        ctx.stroke();
      });
      ctx.translate(origin.x, origin.y);
      ctx.rotate(Math.PI / 2);
      if (isSpriteReady(interceptor)) {
        drawSpriteFitted(ctx, interceptor, 0, 0, 42, 56);
      }
      ctx.restore();
    }

    renderRotatingFleetBoss(ctx, w, h, isSideScroll, ts);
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
      if (ev.key === 'v' || ev.key === 'V') {
        togglePreferredRig();
        return;
      }
      if (ev.key === 'm' || ev.key === 'M') {
        toggleNightCruiseRadio();
        return;
      }

      if (state.activeSector === 'detroit') {
        if (state.perspective === 'side-scroll') {
          if (ev.key === 'ArrowUp' || ev.key === 'w' || ev.key === 'W') stepSideScrollLane(-1);
          else if (ev.key === 'ArrowDown' || ev.key === 's' || ev.key === 'S') stepSideScrollLane(1);
        } else if (typeof state.currentCarX === 'number') {
          if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') state.currentCarX = Math.max(48, state.currentCarX - 26);
          else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') state.currentCarX = Math.min(312, state.currentCarX + 26);
        }
      } else if (state.activeSector === 'wakan') {
        if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') {
          equalizeWakanHullPressure('BALLAST EQUALIZED +150');
        }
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
      const relY = (ev.clientY - rect.top) / Math.max(1, rect.height);

      if (state.activeSector === 'wakan') {
        if (relY <= 0.14) equalizeWakanHullPressure('HULL PRESSURE EQUALIZED +150');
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

      if (lbl.indexOf('cycle') !== -1 || lbl.indexOf('switch rig') !== -1 || lbl.indexOf('bike') !== -1) {
        togglePreferredRig();
      }
      if (lbl.indexOf('cruise') !== -1 || lbl.indexOf('radio') !== -1) {
        toggleNightCruiseRadio();
      }

      if (state.activeSector === 'detroit') {
        if (state.perspective === 'side-scroll') {
          if (lbl.indexOf('up') !== -1 || lbl.indexOf('steer left') !== -1) stepSideScrollLane(-1);
          else if (lbl.indexOf('down') !== -1 || lbl.indexOf('steer right') !== -1) stepSideScrollLane(1);
        } else if (typeof state.currentCarX === 'number') {
          if (lbl.indexOf('steer left') !== -1) state.currentCarX = Math.max(48, state.currentCarX - 26);
          else if (lbl.indexOf('steer right') !== -1) state.currentCarX = Math.min(312, state.currentCarX + 26);
        }
        if (lbl.indexOf('shield') !== -1 || lbl.indexOf('dome') !== -1) activateKineticDome(5500);
        if (lbl.indexOf('fire') !== -1 || lbl.indexOf('missile') !== -1 || lbl.indexOf('seeker') !== -1 || lbl.indexOf('volt') !== -1 || lbl.indexOf('shockwave') !== -1) {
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
        state.transwarpTargetMode = nextMode;
        state.transwarpUntil = now + 1600;
        syncFleetBossForStage(fleetStageNum, nextMode === 'side-scroll', width, height);
      }
      state.perspective = nextMode;
      renderUnitedBloodlineBeam(ctx, o.shipPositions, width, height, now);
      renderTranswarpEffect(ctx, width, height, now);
      stepAndDrawEffects(ctx);
    }
  }

  window.RFLCampaigns = {
    version: '2.30',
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
      state.civilianCars = [];
      state.cityDispatch = null;
      state.warpBeacon = null;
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
