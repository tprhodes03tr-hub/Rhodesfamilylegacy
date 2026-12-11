/**
 * rfl-vanguard-campaigns.js (v2.95 - Detroit '313 Juice & Punch Pass +
 * Top-Down Space Fleet 3-Stage Cycle: SOS Rescue & Asteroids -> Droids &
 * Chrono Relay -> Beatable Triangle Chrono Lock Vanguard -> Time Warp Flagship,
 * 1-Ship Start with 2-Ship Surge/Assist Wingmen & Taller Fleet Playfield)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded && window.RFLCampaignsVersion === '2.95') return;
  window.RFLCampaignsLoaded = true;
  window.RFLCampaignsVersion = '2.95';

  const REPO_PAGES_BASE = 'https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/';
  const CYCLE_UNLOCK_KEY = 'rfl_313_cycle_unlock_v1';
  const CYCLE_POINTS_KEY = 'rfl_313_campaign_pts_v1';

  const UPLOADED_DETROIT_FILES = {
    pursuitCar: 'Screenshot_20261210_125859_Chrome.png',
    pursuitTruck: 'Screenshot_20261209_224635_Chrome.png',
    arboralTank: '1796936787369.png'
  };

  const UPLOADED_WAKAN_FILES = {
    chronolockSub: 'Screenshot_20261209_145128_Google(2)(1).png',
    dreadHarmonicSub: 'Screenshot_20261209_145128_Google(3)(1).png'
  };

  const UPLOADED_FLEET_FILES = {
    chronolockShip: 'Screenshot_20261209_145148_Google(3)(1).png',
    dreadHarmonicShip: 'Screenshot_20261209_145148_Google(2)(1).png'
  };

  const WAKAN_BOSS_ROSTER = [
    {
      id: 'chronolock_sub',
      threatLabel: 'THREAT: CHRONOLOCK',
      name: 'CHRONOLOCK',
      spriteKey: 'chronolockSub',
      fallbackKey: 'wakanSub',
      trim: '#f59e0b',
      maxHp: 1200,
      banter: "Wakan (Trench): 'THREAT: CHRONOLOCK — Drill sub firing electric pulses & beams!'"
    },
    {
      id: 'dread_harmonic_sub',
      threatLabel: 'THREAT: DREAD HARMONIC',
      name: 'DREAD HARMONIC',
      spriteKey: 'dreadHarmonicSub',
      fallbackKey: 'wakanSub',
      trim: '#c084fc',
      maxHp: 1250,
      banter: "Wakan (Trench): 'THREAT: DREAD HARMONIC — Sonic sub locking electric beams!'"
    }
  ];

  const FLEET_BOSS_ROSTER = [
    {
      id: 'chronolock_fleet',
      threatLabel: 'THREAT: CHRONOLOCK',
      name: 'CHRONOLOCK',
      spriteKey: 'chronolockFleetShip',
      fallbackKey: 'chronolockShipDown',
      trim: '#f59e0b',
      maxHp: 1200,
      banter: "Starfleet: 'THREAT: CHRONOLOCK — Flagship firing electric beams & pulses!'"
    },
    {
      id: 'dread_harmonic_fleet',
      threatLabel: 'THREAT: DREAD HARMONIC',
      name: 'DREAD HARMONIC',
      spriteKey: 'dreadHarmonicFleetShip',
      fallbackKey: 'chronolockShipDown',
      trim: '#f43f5e',
      maxHp: 1300,
      banter: "Starfleet: 'THREAT: DREAD HARMONIC — Dreadnought charging electric sweeps!'"
    }
  ];

  const CONFIG = {
    detroit: {
      totalLaps: 15,
      cycleUnlockPoints: 3000,
      topDownCarW: 64,
      topDownCarH: 92,
      cycleW: 66,
      cycleH: 86,
      truckW: 72,
      truckH: 98,
      tankW: 112,
      tankH: 138,
      tankMaxHp: 8,
      carsRequiredForTank: 6
    },
    wakan: {
      totalWaves: 15,
      maxDepthMeters: 5000,
      playerSubW: 106,
      playerSubH: 48,
      droidW: 34,
      droidH: 18,
      bossSubW: 224,
      bossSubH: 104
    },
    fleet: {
      totalCycles: 5,
      playerShipW: 72,
      playerShipH: 84,
      wingShipW: 54,
      wingShipH: 64,
      triangleVanguardW: 84,
      triangleVanguardH: 84,
      triangleVanguardHp: 520,
      chronoLockW: 118,
      chronoLockH: 128,
      sosTargetCount: 2,
      relayTargetCount: 1,
      droidWaveCount: 3
    }
  };

  function loadSavedProgress() {
    try {
      const pts = Number(localStorage.getItem(CYCLE_POINTS_KEY) || 0);
      const unlocked = localStorage.getItem(CYCLE_UNLOCK_KEY) === '1' || pts >= CONFIG.detroit.cycleUnlockPoints;
      return { pts: Math.max(0, pts), unlocked: unlocked };
    } catch (_) {
      return { pts: 0, unlocked: false };
    }
  }

  function saveProgress(pts, unlocked) {
    try {
      localStorage.setItem(CYCLE_POINTS_KEY, String(Math.max(0, Math.round(pts))));
      if (unlocked) localStorage.setItem(CYCLE_UNLOCK_KEY, '1');
    } catch (_) {}
  }

  function getWakanBossForWave(waveNum) {
    return WAKAN_BOSS_ROSTER[(Math.max(1, Number(waveNum || 1)) - 1) % WAKAN_BOSS_ROSTER.length];
  }

  function getFleetBossForCycle(cycleNum) {
    return FLEET_BOSS_ROSTER[(Math.max(1, Number(cycleNum || 1)) - 1) % FLEET_BOSS_ROSTER.length];
  }

  const savedProg = loadSavedProgress();

  const state = {
    enabled: true,
    activeSector: 'detroit',
    perspective: 'top-down',
    detroitLap: 1,
    detroitStreetKills: 0,
    detroitTankSpawned: false,

    campaignPoints: savedProg.pts,
    cycleUnlocked: savedProg.unlocked,
    preferredRig: 'car',

    cycleScoutActive: false,
    cycleScoutX: 180,
    cycleScoutY: 200,
    cycleScoutVy: -4.2,
    cycleScoutHits: 0,

    assistUntil: 0,
    assistCooldownUntil: 0,
    lastAssistVolleyAt: 0,
    lastEmergencyRescueAt: 0,

    turboUntil: 0,
    turboSurgePx: 0,
    currentCarX: null,
    currentCarY: null,
    nightCruiseMode: false,

    // Screen shake & color flash feedback
    shakeUntil: 0,
    shakeIntensity: 0,
    flashUntil: 0,
    flashColor: 'rgba(56, 189, 248, 0.25)',

    // Flank Box-In Ambush & Knockback Cars
    droids: [],
    knockedOutCars: [],
    lastBoxInAt: 0,
    lastEnemyRevAt: 0,
    lastPlayerRevAt: 0,

    monsterTrucks: [],
    enemyProjectiles: [],
    enemyBeams: [],
    beams: [],
    explosions: [],
    lastHazardSpawnAt: 0,
    lastHitAt: 0,

    sectorOrbs: { detroit: [], wakan: [], fleet: [] },
    lastOrbSpawnAt: { detroit: 0, wakan: 0, fleet: 0 },
    orbStreakCount: 0,

    wakanWave: 1,
    lastAnnouncedWakanWave: 0,
    wakanActiveBoss: WAKAN_BOSS_ROSTER[0],
    wakanBossHp: 1200,
    wakanBossMaxHp: 1200,
    wakanBossUnlocked: false,
    wakanBossDefeated: false,
    wakanBossFlashUntil: 0,
    lastWakanBossAttackAt: 0,
    wakanDepthMeters: 200,
    hullPressure: 50,
    lastPressureTickAt: 0,
    wakanDrillRigs: [],
    wakanDroids: [],
    lastWakanDroidSpawnAt: 0,

    // Space Fleet 3-Stage Cycle & Beatable Triangle Chrono Lock Vanguard
    fleetCycle: 1,
    lastAnnouncedFleetCycle: 0,
    fleetStage: 'sos_asteroids', // 'sos_asteroids' -> 'droid_relay' -> 'triangle_vanguard' -> 'flagship'
    fleetSosRescued: 0,
    fleetSosPods: [],
    fleetAsteroids: [],
    fleetDroids: [],
    fleetDroidsCleared: 0,
    fleetRelayLocked: false,
    fleetRelayX: 180,
    fleetRelayY: 64,
    fleetTriangleHp: CONFIG.fleet.triangleVanguardHp,
    fleetTriangleMaxHp: CONFIG.fleet.triangleVanguardHp,
    fleetTriangleDefeated: false,
    fleetTriangleFlashUntil: 0,
    lastFleetTriangleAttackAt: 0,
    fleetTimeWarpUntil: 0,
    fleetTimeWarpAnnounced: false,
    lastFleetHazardSpawnAt: 0,

    fleetActiveBoss: FLEET_BOSS_ROSTER[0],
    fleetBossHp: 1200,
    fleetBossMaxHp: 1200,
    fleetBossDefeated: false,
    fleetBossFlashUntil: 0,
    lastFleetBossAttackAt: 0,
    fleetBankOffsetPx: 0,
    lastFleetFrameAt: 0,
    lastFleetRenderTs: 0,

    domeUntil: 0,
    domeOverchargeUntil: 0,
    domeOverchargeStacks: 0,
    popups: [],
    sparks: [],
    sprites: {},
    audioCtx: null
  };

  function getAudioContext() {
    try {
      if (!state.audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) state.audioCtx = new Ctx();
      }
      if (state.audioCtx && state.audioCtx.state === 'suspended') {
        state.audioCtx.resume().catch(function () {});
      }
      return state.audioCtx;
    } catch (_) {
      return null;
    }
  }

  function playSynthFx(kind) {
    const ctx = getAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (kind === 'playerRev') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(68, now);
        osc.frequency.exponentialRampToValueAtTime(175, now + 0.22);
        osc.frequency.exponentialRampToValueAtTime(118, now + 0.45);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.5);
      } else if (kind === 'enemyRev') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(84, now);
        osc.frequency.exponentialRampToValueAtTime(152, now + 0.32);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.38);
      } else if (kind === 'missileBoom') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(32, now + 0.28);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.32);
      } else if (kind === 'domeAbsorb') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(740, now + 0.18);
        gain.gain.setValueAtTime(0.07, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.22);
      }
    } catch (_) {}
  }

  function triggerScreenJuice(shakeMs, intensity, flashColor, flashMs) {
    const now = Date.now();
    state.shakeUntil = Math.max(state.shakeUntil, now + (shakeMs || 180));
    state.shakeIntensity = Math.max(state.shakeIntensity, intensity || 4.5);
    if (flashColor) {
      state.flashColor = flashColor;
      state.flashUntil = Math.max(state.flashUntil, now + (flashMs || 120));
    }
  }

  function boostPlayfieldScale() {
    try {
      const ids = ['runnerCanvas', 'spaceCanvas', 'fleetCanvas'];
      ids.forEach(function (id) {
        const canvas = document.getElementById(id);
        if (!canvas) return;
        if (!canvas._rflScaleApplied) {
          canvas._rflScaleApplied = true;
          canvas.style.minHeight = '300px';
          canvas.style.height = '320px';
          canvas.style.maxHeight = '420px';
          canvas.style.width = '100%';
          if (canvas.height < 300) canvas.height = 320;
        }
      });
    } catch (_) {}
  }

  function getSpriteCandidates(fileName) {
    const prefix = (window.RFLBridge && typeof window.RFLBridge.getRootPrefix === 'function')
      ? window.RFLBridge.getRootPrefix()
      : './';
    return Array.from(new Set([prefix + fileName, './' + fileName, '../' + fileName, REPO_PAGES_BASE + fileName]));
  }

  function loadSprite(key, primaryFile, fallbackFile) {
    if (state.sprites[key]) return state.sprites[key];
    const candidates = getSpriteCandidates(primaryFile);
    if (fallbackFile) candidates.push.apply(candidates, getSpriteCandidates(fallbackFile));

    const img = new Image();
    img.crossOrigin = 'anonymous';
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
    state.sprites[key] = img;
    return img;
  }

  function preloadCampaignSprites() {
    loadSprite('pursuitCar', UPLOADED_DETROIT_FILES.pursuitCar);
    loadSprite('pursuitTruck', UPLOADED_DETROIT_FILES.pursuitTruck);
    loadSprite('arboralTank', UPLOADED_DETROIT_FILES.arboralTank);

    loadSprite('marcusCarHelix', 'marcus-prime-313-helix.png');
    loadSprite('marcusCycleHelix', 'marcus-prime-313-cycle-helix.png', '25749.png');
    loadSprite('zokitoAssist', 'zokito-star-interceptor-helix.png');

    loadSprite('wakanSub', 'wakan-sub-side-helix.png');
    loadSprite('chronolockSub', UPLOADED_WAKAN_FILES.chronolockSub, 'wakan-sub-side-helix.png');
    loadSprite('dreadHarmonicSub', UPLOADED_WAKAN_FILES.dreadHarmonicSub, 'wakan-sub-side-helix.png');

    loadSprite('vanguardStarship', 'vanguard-starship-top-helix.png');
    loadSprite('chronolockShipDown', 'chronolock-ship-down.png');
    loadSprite('chronolockFleetShip', UPLOADED_FLEET_FILES.chronolockShip, 'chronolock-ship-down.png');
    loadSprite('dreadHarmonicFleetShip', UPLOADED_FLEET_FILES.dreadHarmonicShip, 'chronolock-ship-down.png');
  }

  function isSpriteReady(spr) {
    return Boolean(spr && spr.complete && spr.naturalWidth > 0 && !spr._rflFailed);
  }

  function inferSectorFromCanvas(ctx, opts) {
    if (opts && opts.sector) return opts.sector;
    const id = (ctx && ctx.canvas && ctx.canvas.id) || '';
    if (id === 'subCanvas') return 'wakan';
    if (id === 'spaceCanvas' || id === 'fleetCanvas') return 'fleet';
    if (id === 'runnerCanvas') return 'detroit';
    return state.activeSector || 'detroit';
  }

  function getActiveFleetCanvas() {
    const byId = document.getElementById('spaceCanvas') || document.getElementById('fleetCanvas');
    if (byId) return byId;
    const bodyText = (document.body && document.body.innerText) || '';
    if (!/ORBITAL RELAY STATION|VANGUARD FLEET|3-SHIP SURGE/i.test(bodyText)) return null;
    const canvases = Array.from(document.querySelectorAll('canvas'));
    return canvases.find(function (c) {
      const r = c.getBoundingClientRect();
      return r.width > 120 && r.height > 80;
    }) || null;
  }

  function addPopup(x, y, text, color) {
    state.popups.push({ x, y, vy: -1.1, text, color: color || '#fde047', alpha: 1 });
  }

  function spawnExplosion(x, y, color, radius) {
    state.explosions.push({
      x: x,
      y: y,
      r: 8,
      maxR: radius || 58,
      alpha: 1,
      color: color || '#f97316'
    });
    for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.25;
      const spd = 1.8 + Math.random() * 3.8;
      state.sparks.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1,
        color: i % 2 === 0 ? '#fde047' : (color || '#f97316')
      });
    }
  }

  function announceWalkieDispatch(text) {
    if (!text) return;
    try {
      const nodes = document.querySelectorAll('div,p,span');
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i];
        if (
          el.children.length === 0 &&
          el.textContent &&
          (el.textContent.indexOf('WALKIE-TALKIE') !== -1 ||
            el.textContent.indexOf('SOS Relay & Intercom') !== -1 ||
            el.textContent.indexOf('THREAT:') !== -1 ||
            el.textContent.indexOf('Marcus Prime (313):') !== -1 ||
            el.textContent.indexOf('Wakan (Trench):') !== -1 ||
            el.textContent.indexOf('Starfleet:') !== -1)
        ) {
          el.textContent = text;
          break;
        }
      }
    } catch (_) {}
  }

  function readHudHullPercent() {
    try {
      const txt = (document.body && document.body.innerText) || '';
      const m = txt.match(/Hull:\s*(\d+)%/i);
      if (m) return parseInt(m[1], 10);
    } catch (_) {}
    return 100;
  }

  function areBaseWakanRigsCleared() {
    try {
      const txt = (document.body && document.body.innerText) || '';
      if (/Rigs:\s*0\s*Active/i.test(txt)) return true;
    } catch (_) {}
    return state.wakanDrillRigs.length > 0 && state.wakanDrillRigs.every(function (r) { return !r.active; });
  }

  function awardPoints(pts, oreBonus) {
    const safePts = Number(pts || 0);
    const safeOre = Number(oreBonus || Math.max(1, Math.round(safePts / 40)));
    if (safePts > 0) {
      state.campaignPoints += safePts;
      if (!state.cycleUnlocked && state.campaignPoints >= CONFIG.detroit.cycleUnlockPoints) {
        state.cycleUnlocked = true;
        saveProgress(state.campaignPoints, true);
        addPopup(state.currentCarX || 180, (state.currentCarY || 200) - 34, '🏍️ HELIX CYCLE UNLOCKED (3,000 PTS)!', '#fde047');
        announceWalkieDispatch("Marcus Prime (313): '3,000 PTS reached! Helix Motorcycle unlocked—launch it to scout ahead!'");
      } else {
        saveProgress(state.campaignPoints, state.cycleUnlocked);
      }
    }

    try {
      if (window.RFLBridge && typeof window.RFLBridge.syncWallet === 'function') {
        window.RFLBridge.syncWallet(safePts, safeOre, safePts);
      } else if (typeof window.addLegacyPoints === 'function') {
        window.addLegacyPoints(safePts);
      }
    } catch (_) {}
  }

  function triggerSuperTurboBoost(durationMs) {
    const now = Date.now();
    const dur = typeof durationMs === 'number' ? durationMs : 2400;
    state.turboUntil = Math.max(state.turboUntil, now + dur);
    if (now - state.lastPlayerRevAt > 350) {
      state.lastPlayerRevAt = now;
      playSynthFx('playerRev');
    }
    triggerScreenJuice(140, 3.2, 'rgba(56, 189, 248, 0.18)', 110);
    const cx = state.currentCarX || 180;
    const cy = state.currentCarY || 220;
    for (let i = 0; i < 8; i++) {
      state.sparks.push({
        x: cx + (i % 2 === 0 ? -14 : 14),
        y: cy + 34,
        vx: (Math.random() - 0.5) * 2.4,
        vy: 2.5 + Math.random() * 2.5,
        life: 1,
        color: i % 2 === 0 ? '#38bdf8' : '#fde047'
      });
    }
    addPopup(cx, cy - 26, '🔥 TURBO OVERDRIVE!', '#38bdf8');
  }

  function launchCycleForwardScout() {
    if (!state.cycleUnlocked) {
      const remaining = Math.max(0, CONFIG.detroit.cycleUnlockPoints - state.campaignPoints);
      addPopup(
        state.currentCarX || 180,
        (state.currentCarY || 200) - 22,
        '🔒 CYCLE LOCKED (' + remaining + ' PTS LEFT)',
        '#fbbf24'
      );
      return false;
    }
    if (state.cycleScoutActive) return true;

    state.cycleScoutActive = true;
    state.cycleScoutX = state.currentCarX || 180;
    state.cycleScoutY = (state.currentCarY || 220) - 24;
    state.cycleScoutVy = -4.6;
    state.cycleScoutHits = 0;
    announceWalkieDispatch("Marcus Prime (313): 'Helix Cycle scouting ahead—clearing the lane and scanning threats!'");
    addPopup(state.cycleScoutX, state.cycleScoutY - 12, '🏍️ SCOUTING AHEAD!', '#38bdf8');
    return true;
  }

  function toggleHeroRig() {
    return launchCycleForwardScout();
  }

  function triggerAidAndAssist(isEmergency) {
    const now = Date.now();
    if (!isEmergency && now < state.assistCooldownUntil) {
      const secs = Math.ceil((state.assistCooldownUntil - now) / 1000);
      addPopup(state.currentCarX || 180, (state.currentCarY || 200) - 22, 'ASSIST RECHARGING (' + secs + 's)', '#94a3b8');
      return false;
    }

    state.assistUntil = now + 6500;
    state.assistCooldownUntil = now + 10000;
    state.lastAssistVolleyAt = 0;
    state.domeUntil = Math.max(state.domeUntil, now + 3400);

    if (state.activeSector === 'detroit') {
      if (isEmergency) {
        announceWalkieDispatch("WALKIE-TALKIE [ZOKITO]: 'Hull low! Swooping in with emergency rescue & dome cover!'");
        addPopup(state.currentCarX || 180, (state.currentCarY || 200) - 28, '🚨 ZOKITO EMERGENCY RESCUE!', '#f43f5e');
      } else {
        announceWalkieDispatch("WALKIE-TALKIE [ZOKITO]: 'Flanking in on your wing—clearing the lane!'");
        addPopup(state.currentCarX || 180, (state.currentCarY || 200) - 26, '⚡ ZOKITO ASSIST INBOUND!', '#38bdf8');
      }
    } else if (state.activeSector === 'wakan') {
      announceWalkieDispatch("Wakan (Trench): 'Wingman sub flanking in with depth-charge support!'");
      addPopup(120, 110, '⚡ WINGMAN SUB ASSIST!', '#38bdf8');
    } else {
      triggerScreenJuice(150, 3.2, 'rgba(56, 189, 248, 0.18)', 110);
      announceWalkieDispatch("Starfleet: '2-Ship Wingmen warping onto your flanks—crossfire online!'");
      addPopup(180, 150, '⚡ 3-SHIP SURGE WINGMEN WARPED IN!', '#fde047');
    }
    return true;
  }

  function triggerDomeOvercharge(x, y, reasonText) {
    const now = Date.now();
    state.domeOverchargeStacks = Math.min(3, state.domeOverchargeStacks + 1);
    state.domeOverchargeUntil = Math.max(state.domeOverchargeUntil, now + 6500);
    playSynthFx('domeAbsorb');
    triggerScreenJuice(140, 3.8, 'rgba(56, 189, 248, 0.24)', 120);
    addPopup(x, y - 20, reasonText || ('⚡ DOME OVERCHARGE x' + state.domeOverchargeStacks), '#38bdf8');
  }

  function knockCarOutSideways(car, anchorX, bonusLabel) {
    const dir = car.x < anchorX ? -1 : 1;
    state.knockedOutCars.push({
      x: car.x,
      y: car.y,
      vx: dir * 6.8,
      vy: 1.6,
      angle: 0,
      spin: dir * 0.16,
      spr: state.sprites.pursuitCar,
      life: 1
    });
    spawnExplosion(car.x, car.y, '#38bdf8', 38);
    state.detroitStreetKills += 1;
    awardPoints(160, 8);
    if (bonusLabel) addPopup(car.x, car.y - 16, bonusLabel, '#fde047');
  }

  function applyWakanBossDamage(dmg, bx, by) {
    if (!state.wakanBossUnlocked || state.wakanBossDefeated || state.wakanBossHp <= 0) return;
    const now = Date.now();
    state.wakanBossFlashUntil = now + 180;
    state.wakanBossHp = Math.max(0, state.wakanBossHp - dmg);
    addPopup(bx, by - 28, '-' + dmg, '#fb923c');
    if (state.wakanBossHp === 0) {
      state.wakanBossDefeated = true;
      spawnExplosion(bx, by, state.wakanActiveBoss.trim || '#f97316', 72);
      triggerScreenJuice(220, 5.5, 'rgba(251, 146, 60, 0.24)', 140);
      awardPoints(600, 30);
      addPopup(bx, by - 42, '💥 ' + state.wakanActiveBoss.name + ' SUB DESTROYED +600!', '#fde047');
      announceWalkieDispatch("Wakan (Trench): 'Direct hit! " + state.wakanActiveBoss.name + " sub blown apart!'");
    }
  }

  function triggerFleetTimeWarpToFlagship(now, w, h) {
    state.fleetStage = 'flagship';
    state.fleetTimeWarpUntil = now + 950;
    state.fleetTimeWarpAnnounced = true;
    state.fleetAsteroids = [];
    state.fleetDroids = [];
    state.fleetBossHp = state.fleetActiveBoss.maxHp || 1200;
    state.fleetBossMaxHp = state.fleetBossHp;
    state.fleetBossDefeated = false;
    state.lastFleetBossAttackAt = now - 700;
    triggerScreenJuice(240, 5.5, 'rgba(125, 211, 252, 0.28)', 160);
    playSynthFx('domeAbsorb');
    addPopup(w * 0.50, h * 0.36, '⏳ TIME WARP ENGAGED -> ' + state.fleetActiveBoss.name + '!', '#fde047');
    announceWalkieDispatch(state.fleetActiveBoss.banter);
  }

  function applyFleetTriangleDamage(dmg, tx, ty, now) {
    if (state.fleetTriangleDefeated || state.fleetTriangleHp <= 0) return;
    state.fleetTriangleFlashUntil = now + 170;
    state.fleetTriangleHp = Math.max(0, state.fleetTriangleHp - dmg);
    addPopup(tx, ty - 24, '-' + dmg, '#fbbf24');
    if (state.fleetTriangleHp === 0) {
      state.fleetTriangleDefeated = true;
      spawnExplosion(tx, ty, '#f59e0b', 64);
      triggerScreenJuice(210, 5.2, 'rgba(251, 191, 36, 0.24)', 130);
      playSynthFx('missileBoom');
      awardPoints(360, 18);
      addPopup(tx, ty - 38, '💥 TRIANGLE VANGUARD DOWN +360!', '#fde047');
      triggerFleetTimeWarpToFlagship(now, 360, 320);
    }
  }

  function applyFleetBossDamage(dmg, bx, by) {
    if (state.fleetBossDefeated || state.fleetBossHp <= 0) return;
    const now = Date.now();
    state.fleetBossFlashUntil = now + 180;
    state.fleetBossHp = Math.max(0, state.fleetBossHp - dmg);
    addPopup(bx, by - 28, '-' + dmg, '#fb923c');
    if (state.fleetBossHp === 0) {
      state.fleetBossDefeated = true;
      spawnExplosion(bx, by, state.fleetActiveBoss.trim || '#f59e0b', 76);
      triggerScreenJuice(220, 5.5, 'rgba(253, 224, 71, 0.24)', 140);
      awardPoints(650, 35);
      addPopup(bx, by - 42, '💥 ' + state.fleetActiveBoss.name + ' FLAGSHIP DOWN +650!', '#fde047');
      announceWalkieDispatch("Starfleet: '" + state.fleetActiveBoss.name + " flagship is down! Sector secured!'");
    }
  }

  function activateKineticDome(durationMs) {
    const now = Date.now();
    state.domeUntil = Math.max(state.domeUntil, now + (typeof durationMs === 'number' ? durationMs : 5000));
    const anchorX = state.currentCarX || 180;
    const anchorY = state.currentCarY || 220;

    let absorbed = 0;
    for (let i = state.enemyProjectiles.length - 1; i >= 0; i--) {
      state.enemyProjectiles.splice(i, 1);
      absorbed += 1;
    }
    for (let b = state.enemyBeams.length - 1; b >= 0; b--) {
      state.enemyBeams.splice(b, 1);
      absorbed += 1;
    }

    if (absorbed > 0 || now - state.lastHitAt < 4500) {
      triggerDomeOvercharge(
        anchorX,
        anchorY,
        '⚡ DOME CHARGED (' + Math.max(1, absorbed) + ' ABSORBED)'
      );
    }

    if (state.activeSector === 'detroit') {
      let knockedCount = 0;
      for (let d = state.droids.length - 1; d >= 0; d--) {
        const dr = state.droids[d];
        if (Math.hypot(dr.x - anchorX, dr.y - anchorY) < 135) {
          state.droids.splice(d, 1);
          knockedCount += 1;
          knockCarOutSideways(dr, anchorX, knockedCount === 1 ? '💥 BOX-IN BROKEN!' : '💥 FLANK SLAMMED!');
        }
      }
      if (knockedCount >= 2) {
        triggerScreenJuice(210, 5.8, 'rgba(56, 189, 248, 0.28)', 140);
        playSynthFx('domeAbsorb');
        announceWalkieDispatch("Marcus Prime (313): 'Haha, tried to box the '313 in—Kinetic Dome sent 'em flying!'");
      }

      const powerMult = state.domeOverchargeStacks > 0 ? 2 : 1;
      for (let t = state.monsterTrucks.length - 1; t >= 0; t--) {
        const mt = state.monsterTrucks[t];
        mt.hp = (mt.hp || 3) - (2 * powerMult);
        mt.flashUntil = now + 180;
        if (mt.hp <= 0) {
          spawnExplosion(mt.x, mt.y, '#4ade80', mt.role === 'tank' ? 68 : 42);
          state.monsterTrucks.splice(t, 1);
          state.detroitStreetKills += 1;
          awardPoints(220 * powerMult, 10 * powerMult);
          if (mt.role === 'tank') {
            state.detroitTankSpawned = false;
            state.detroitStreetKills = 0;
          }
        }
      }
    } else if (state.activeSector === 'wakan') {
      for (let i = state.wakanDroids.length - 1; i >= 0; i--) {
        spawnExplosion(state.wakanDroids[i].x, state.wakanDroids[i].y, '#38bdf8', 30);
        state.wakanDroids.splice(i, 1);
        awardPoints(90, 5);
      }
      if (state.domeOverchargeStacks > 0) {
        applyWakanBossDamage(200, 220, 105);
      }
    } else if (state.activeSector === 'fleet') {
      for (let fd = state.fleetDroids.length - 1; fd >= 0; fd--) {
        const fdr = state.fleetDroids[fd];
        spawnExplosion(fdr.x, fdr.y, '#38bdf8', 32);
        state.fleetDroids.splice(fd, 1);
        state.fleetDroidsCleared += 1;
        awardPoints(100, 5);
      }
      if (state.fleetStage === 'triangle_vanguard' && !state.fleetTriangleDefeated) {
        applyFleetTriangleDamage(state.domeOverchargeStacks > 0 ? 220 : 120, 180, 76, now);
      } else if (state.fleetStage === 'flagship' && state.domeOverchargeStacks > 0) {
        applyFleetBossDamage(220, 180, 75);
      }
    }
  }

  function fireKineticMissilesAndProjectiles(px, py, w, h) {
    const cw = w || 360;
    const ch = h || 260;
    const now = Date.now();
    const x1 = typeof px === 'number' ? px : (state.currentCarX || cw * 0.5);
    const y1 = typeof py === 'number' ? py : (state.currentCarY || ch * 0.74);
    const isOvercharged = now < state.domeOverchargeUntil || state.domeOverchargeStacks > 0;
    const dmg = isOvercharged ? (2 + state.domeOverchargeStacks) : 1;

    if (state.activeSector === 'detroit') {
      const offsets = isOvercharged ? [-24, 0, 24] : [0];
      offsets.forEach(function (off) {
        state.beams.push({
          x1: x1 + off,
          y1: y1,
          x2: x1 + off,
          y2: 10,
          color: isOvercharged ? '#f97316' : '#38bdf8',
          width: isOvercharged ? 4.2 : 2.6,
          life: 1
        });
      });

      if (isOvercharged) {
        triggerScreenJuice(130, 3.0, 'rgba(251, 146, 60, 0.2)', 100);
        if (state.domeOverchargeStacks > 0) {
          state.domeOverchargeStacks = Math.max(0, state.domeOverchargeStacks - 1);
          if (state.domeOverchargeStacks === 0) state.domeOverchargeUntil = 0;
        }
      }

      const hitRadius = isOvercharged ? 74 : 56;
      for (let d = state.droids.length - 1; d >= 0; d--) {
        const dr = state.droids[d];
        if (Math.abs(dr.x - x1) < hitRadius) {
          dr.hp = (dr.hp || 2) - dmg;
          dr.flashUntil = now + 160;
          if (dr.hp <= 0) {
            spawnExplosion(dr.x, dr.y, '#38bdf8', 34);
            state.droids.splice(d, 1);
            state.detroitStreetKills += 1;
            awardPoints(120 * dmg, 6);
            addPopup(dr.x, dr.y - 12, (isOvercharged ? '⚡ OVERCHARGE ' : '+') + (120 * dmg), isOvercharged ? '#fb923c' : '#38bdf8');
          } else {
            addPopup(dr.x, dr.y - 12, '-' + dmg, '#fde047');
          }
        }
      }

      for (let t = state.monsterTrucks.length - 1; t >= 0; t--) {
        const mt = state.monsterTrucks[t];
        if (Math.abs(mt.x - x1) < hitRadius + 20) {
          mt.hp = (mt.hp || 3) - dmg;
          mt.flashUntil = now + 180;
          addPopup(mt.x, mt.y - 14, isOvercharged ? ('⚡ BLAST -' + dmg) : ('-' + dmg), isOvercharged ? '#fb923c' : '#fde047');
          if (mt.hp <= 0) {
            spawnExplosion(mt.x, mt.y, mt.role === 'tank' ? '#4ade80' : '#f97316', mt.role === 'tank' ? 74 : 44);
            triggerScreenJuice(220, 6.0, 'rgba(253, 224, 71, 0.26)', 140);
            playSynthFx('missileBoom');
            state.monsterTrucks.splice(t, 1);
            state.detroitStreetKills += 1;
            awardPoints(mt.role === 'tank' ? 360 * dmg : 220 * dmg, 12);
            if (mt.role === 'tank') {
              state.detroitTankSpawned = false;
              state.detroitStreetKills = 0;
              addPopup(mt.x, mt.y - 24, '💥 ARBORAL TANK EXPLODED!', '#fde047');
              announceWalkieDispatch("Marcus Prime (313): 'Arboral Tank blown up! Woodward Avenue is clear!'");
            } else {
              addPopup(mt.x, mt.y - 22, 'TRUCK DOWN!', '#fde047');
            }
          }
        }
      }
    } else if (state.activeSector === 'wakan') {
      if (state.wakanDroids.length > 0) {
        const dr = state.wakanDroids.pop();
        spawnExplosion(dr.x, dr.y, '#38bdf8', 28);
        state.beams.push({ x1: cw * 0.24, y1: ch * 0.54, x2: dr.x, y2: dr.y, color: '#38bdf8', width: 2.5, life: 1 });
        awardPoints(90, 5);
        addPopup(dr.x, dr.y - 10, 'DROID DOWN +90', '#38bdf8');
        return;
      }

      const activeRig = !areBaseWakanRigsCleared() ? state.wakanDrillRigs.find(function (r) { return r && r.active; }) : null;
      if (activeRig) {
        state.beams.push({ x1: cw * 0.24, y1: ch * 0.54, x2: activeRig.x, y2: activeRig.y - 10, color: '#2dd4bf', width: 2.6, life: 1 });
        if (activeRig.shieldHp > 0) {
          activeRig.shieldHp -= 1;
          addPopup(activeRig.x, activeRig.y - 24, activeRig.shieldHp === 0 ? 'SHIELD BROKEN!' : 'SHIELD HIT', '#38bdf8');
        } else {
          activeRig.hp -= 1;
          if (activeRig.hp <= 0) {
            activeRig.active = false;
            spawnExplosion(activeRig.x, activeRig.y, '#f59e0b', 36);
            awardPoints(160, 12);
            addPopup(activeRig.x, activeRig.y - 24, 'DRILL RIG DESTROYED +160', '#fde047');
            if (window.RFLGameTweaks && typeof window.RFLGameTweaks.recordWakanRigDestroyed === 'function') {
              window.RFLGameTweaks.recordWakanRigDestroyed(1);
            }
          } else {
            addPopup(activeRig.x, activeRig.y - 24, 'RIG HIT', '#fde047');
          }
        }
        return;
      }

      if (state.wakanBossUnlocked && !state.wakanBossDefeated && state.wakanBossHp > 0) {
        const subDmg = isOvercharged ? 320 : 185;
        if (isOvercharged && state.domeOverchargeStacks > 0) {
          state.domeOverchargeStacks = Math.max(0, state.domeOverchargeStacks - 1);
          if (state.domeOverchargeStacks === 0) state.domeOverchargeUntil = 0;
        }
        state.beams.push({
          x1: cw * 0.24,
          y1: ch * 0.54,
          x2: cw * 0.68,
          y2: ch * 0.42,
          color: isOvercharged ? '#f97316' : '#38bdf8',
          width: isOvercharged ? 4.4 : 3.0,
          life: 1
        });
        applyWakanBossDamage(subDmg, cw * 0.68, ch * 0.42);
      }
    } else if (state.activeSector === 'fleet') {
      const consumeOvercharge = function () {
        if (isOvercharged && state.domeOverchargeStacks > 0) {
          state.domeOverchargeStacks = Math.max(0, state.domeOverchargeStacks - 1);
          if (state.domeOverchargeStacks === 0) state.domeOverchargeUntil = 0;
        }
      };

      // Clear asteroids on lane
      for (let a = state.fleetAsteroids.length - 1; a >= 0; a--) {
        const ast = state.fleetAsteroids[a];
        if (Math.abs(ast.x - x1) < ast.r + 34) {
          spawnExplosion(ast.x, ast.y, '#94a3b8', 32);
          state.fleetAsteroids.splice(a, 1);
          awardPoints(75, 4);
          addPopup(ast.x, ast.y - 10, 'ASTEROID SHATTERED +75', '#cbd5e1');
        }
      }

      // Clear patrol droids
      for (let fd = state.fleetDroids.length - 1; fd >= 0; fd--) {
        const fdr = state.fleetDroids[fd];
        if (Math.abs(fdr.x - x1) < 52) {
          state.beams.push({ x1: x1, y1: y1, x2: fdr.x, y2: fdr.y, color: '#38bdf8', width: 2.6, life: 1 });
          spawnExplosion(fdr.x, fdr.y, '#38bdf8', 32);
          state.fleetDroids.splice(fd, 1);
          state.fleetDroidsCleared += 1;
          awardPoints(110, 5);
          addPopup(fdr.x, fdr.y - 10, 'DROID DOWN +110', '#38bdf8');
          return;
        }
      }

      if (state.fleetStage === 'triangle_vanguard' && !state.fleetTriangleDefeated && state.fleetTriangleHp > 0) {
        const triDmg = isOvercharged ? 210 : 120;
        consumeOvercharge();
        const tx = cw * 0.50;
        const ty = ch * 0.24;
        state.beams.push({
          x1: x1,
          y1: y1,
          x2: tx,
          y2: ty,
          color: isOvercharged ? '#f97316' : '#fbbf24',
          width: isOvercharged ? 4.2 : 2.8,
          life: 1
        });
        applyFleetTriangleDamage(triDmg, tx, ty, now);
        return;
      }

      if (state.fleetStage === 'flagship' && !state.fleetBossDefeated && state.fleetBossHp > 0) {
        const shipDmg = isOvercharged ? 340 : 195;
        consumeOvercharge();
        state.beams.push({
          x1: x1,
          y1: y1,
          x2: cw * 0.50,
          y2: ch * 0.25,
          color: isOvercharged ? '#f97316' : '#38bdf8',
          width: isOvercharged ? 4.4 : 3.0,
          life: 1
        });
        applyFleetBossDamage(shipDmg, cw * 0.50, ch * 0.25);
      }
    }
  }

  function updateAndDrawSectorOrbs(ctx, sectorKey, width, height, anchorX, anchorY, isTurbo, now) {
    if (state.activeSector !== sectorKey) return;

    const pool = state.sectorOrbs[sectorKey] || (state.sectorOrbs[sectorKey] = []);
    const lastSpawn = state.lastOrbSpawnAt[sectorKey] || 0;

    if (now - lastSpawn > 2400 && pool.length < 2) {
      state.lastOrbSpawnAt[sectorKey] = now;
      const kind = Math.random() < 0.72 ? 'gold' : 'turbo';

      if (sectorKey === 'detroit') {
        pool.push({
          kind: kind,
          x: width * (0.24 + Math.random() * 0.52),
          y: 16,
          vx: 0,
          vy: isTurbo ? 6.2 : 2.7,
          r: kind === 'gold' ? 7.5 : 9
        });
      } else if (sectorKey === 'wakan') {
        pool.push({
          kind: kind,
          x: width * (0.35 + Math.random() * 0.45),
          y: height * (0.22 + Math.random() * 0.52),
          vx: -1.4,
          vy: Math.sin(now * 0.003 + pool.length) * 0.6,
          r: kind === 'gold' ? 7 : 8.5
        });
      } else if (sectorKey === 'fleet') {
        pool.push({
          kind: kind,
          x: width * (0.22 + Math.random() * 0.56),
          y: 16,
          vx: 0,
          vy: 2.5,
          r: kind === 'gold' ? 7 : 8.5
        });
      }
    }

    for (let i = pool.length - 1; i >= 0; i--) {
      const orb = pool[i];
      orb.x += orb.vx;
      orb.y += orb.vy * (isTurbo && sectorKey === 'detroit' ? 1.55 : 1.0);

      if (orb.x < -30 || orb.x > width + 30 || orb.y < -30 || orb.y > height + 30) {
        pool.splice(i, 1);
        continue;
      }

      if (Math.hypot(orb.x - anchorX, orb.y - anchorY) <= orb.r + 24) {
        if (orb.kind === 'gold') {
          state.orbStreakCount += 1;
          awardPoints(85, 5);
          addPopup(orb.x, orb.y - 12, '+85 ORB', '#fde047');
        } else {
          triggerSuperTurboBoost(2200);
          state.domeUntil = Math.max(state.domeUntil, now + 2600);
          awardPoints(120, 6);
        }
        pool.splice(i, 1);
        continue;
      }

      if (ctx) {
        ctx.save();
        ctx.fillStyle = orb.kind === 'gold' ? '#fde047' : '#38bdf8';
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function stepAndDrawEffects(ctx, width, height, now) {
    ctx.save();

    for (let k = state.knockedOutCars.length - 1; k >= 0; k--) {
      const kc = state.knockedOutCars[k];
      kc.x += kc.vx;
      kc.y += kc.vy;
      kc.angle += kc.spin;
      kc.life -= 0.032;
      if (kc.life <= 0 || kc.x < -70 || kc.x > width + 70) {
        state.knockedOutCars.splice(k, 1);
        continue;
      }
      if (isSpriteReady(kc.spr)) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, kc.life);
        ctx.translate(kc.x, kc.y);
        ctx.rotate(kc.angle);
        ctx.drawImage(kc.spr, -CONFIG.detroit.topDownCarW * 0.5, -CONFIG.detroit.topDownCarH * 0.5, CONFIG.detroit.topDownCarW, CONFIG.detroit.topDownCarH);
        ctx.restore();
      }
    }

    for (let ex = state.explosions.length - 1; ex >= 0; ex--) {
      const exp = state.explosions[ex];
      exp.r += (exp.maxR - exp.r) * 0.22;
      exp.alpha -= 0.055;
      if (exp.alpha <= 0) {
        state.explosions.splice(ex, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, exp.alpha);
      ctx.strokeStyle = exp.color || '#f97316';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(exp.x, exp.y, exp.r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(253, 224, 71, 0.24)';
      ctx.beginPath();
      ctx.arc(exp.x, exp.y, exp.r * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let spIdx = state.sparks.length - 1; spIdx >= 0; spIdx--) {
      const sp = state.sparks[spIdx];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life -= 0.045;
      if (sp.life <= 0) {
        state.sparks.splice(spIdx, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, sp.life);
      ctx.fillStyle = sp.color || '#fde047';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let eb = state.enemyBeams.length - 1; eb >= 0; eb--) {
      const ebm = state.enemyBeams[eb];
      ebm.life -= 0.08;
      if (ebm.life <= 0) { state.enemyBeams.splice(eb, 1); continue; }
      ctx.globalAlpha = Math.max(0, ebm.life);
      ctx.strokeStyle = ebm.color || '#38bdf8';
      ctx.lineWidth = ebm.width || 4.0;
      ctx.beginPath();
      ctx.moveTo(ebm.x1, ebm.y1);
      ctx.lineTo(ebm.x2, ebm.y2);
      ctx.stroke();

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(ebm.x1, ebm.y1);
      ctx.lineTo(ebm.x2, ebm.y2);
      ctx.stroke();
    }

    for (let b = state.beams.length - 1; b >= 0; b--) {
      const bm = state.beams[b];
      bm.life -= 0.14;
      if (bm.life <= 0) { state.beams.splice(b, 1); continue; }
      ctx.globalAlpha = Math.max(0, bm.life);
      ctx.strokeStyle = bm.color || '#38bdf8';
      ctx.lineWidth = bm.width || 2.5;
      ctx.beginPath();
      ctx.moveTo(bm.x1, bm.y1);
      ctx.lineTo(bm.x2, bm.y2);
      ctx.stroke();
    }

    ctx.globalAlpha = 1;
    ctx.font = '900 10.5px system-ui, sans-serif';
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

    if (now < state.flashUntil) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = state.flashColor || 'rgba(56, 189, 248, 0.22)';
      ctx.fillRect(0, 0, width, height);
    }

    ctx.restore();
  }

  function drawVehicleSprite(ctx, x, y, w, h, spr, flashed) {
    if (!isSpriteReady(spr)) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(spr, -w * 0.5, -h * 0.5, w, h);
    if (flashed) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.roundRect(-w * 0.45, -h * 0.45, w * 0.9, h * 0.9, 10);
      ctx.fill();
    }
    ctx.restore();
  }

  function updateAndDrawForwardScoutCycle(ctx, width, height, anchorX, anchorY) {
    if (!state.cycleScoutActive) return;

    state.cycleScoutY += state.cycleScoutVy;
    state.cycleScoutX += (anchorX - state.cycleScoutX) * 0.04;

    if (state.cycleScoutVy < 0) {
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(state.cycleScoutX, state.cycleScoutY - 18);
      ctx.lineTo(state.cycleScoutX, Math.max(8, state.cycleScoutY - 68));
      ctx.stroke();
      ctx.restore();

      for (let d = state.droids.length - 1; d >= 0; d--) {
        const dr = state.droids[d];
        if (Math.hypot(dr.x - state.cycleScoutX, dr.y - state.cycleScoutY) < 44) {
          spawnExplosion(dr.x, dr.y, '#38bdf8', 32);
          state.droids.splice(d, 1);
          state.detroitStreetKills += 1;
          state.cycleScoutHits += 1;
          awardPoints(110, 5);
          addPopup(dr.x, dr.y - 10, '🏍️ SCOUT TAKEDOWN +110', '#38bdf8');
        }
      }

      if (state.cycleScoutY <= 34) {
        state.cycleScoutVy = 4.4;
      }
    } else if (state.cycleScoutY >= anchorY - 16) {
      state.cycleScoutActive = false;
      const leftForBoss = Math.max(0, CONFIG.detroit.carsRequiredForTank - state.detroitStreetKills);
      const report = state.detroitTankSpawned
        ? "Marcus Prime (313): 'Cycle recon back—Arboral Tank is dead ahead, watch for missiles!'"
        : "Marcus Prime (313): 'Cycle recon back—cleared " + state.cycleScoutHits + " target(s), " + leftForBoss + " more until Tank Boss!'";
      announceWalkieDispatch(report);
      addPopup(anchorX, anchorY - 26, '🏍️ RECON REPORT LOGGED', '#4ade80');
      return;
    }

    drawVehicleSprite(ctx, state.cycleScoutX, state.cycleScoutY, CONFIG.detroit.cycleW, CONFIG.detroit.cycleH, state.sprites.marcusCycleHelix, false);
  }

  function drawActiveAssistUnit(ctx, sectorKey, width, height, anchorX, anchorY, now) {
    if (now >= state.assistUntil) return;

    if (sectorKey === 'fleet') {
      // Two spaced-out flank wingmen warp in alongside the main ship during 3-Ship Surge / Assist
      const spreadX = Math.max(68, Math.min(112, width * 0.24));
      const leftX = Math.max(30, anchorX - spreadX);
      const rightX = Math.min(width - 30, anchorX + spreadX);
      const wingY = Math.min(height - 46, anchorY + 14);

      if (now - state.lastAssistVolleyAt > 950) {
        state.lastAssistVolleyAt = now;
        const targetX = width * 0.50;
        const targetY = height * 0.25;
        state.beams.push({ x1: leftX, y1: wingY - 22, x2: targetX - 18, y2: targetY, color: '#38bdf8', width: 2.4, life: 1 });
        state.beams.push({ x1: rightX, y1: wingY - 22, x2: targetX + 18, y2: targetY, color: '#fde047', width: 2.4, life: 1 });

        if (state.fleetStage === 'triangle_vanguard' && !state.fleetTriangleDefeated) {
          applyFleetTriangleDamage(75, targetX, targetY, now);
        } else if (state.fleetStage === 'flagship' && !state.fleetBossDefeated) {
          applyFleetBossDamage(95, targetX, targetY);
        }
      }

      drawVehicleSprite(ctx, leftX, wingY, CONFIG.fleet.wingShipW, CONFIG.fleet.wingShipH, state.sprites.vanguardStarship, false);
      drawVehicleSprite(ctx, rightX, wingY, CONFIG.fleet.wingShipW, CONFIG.fleet.wingShipH, state.sprites.vanguardStarship, false);
      return;
    }

    const wingX = Math.min(width - 34, anchorX + 54);
    const wingY = sectorKey === 'wakan' ? Math.max(42, anchorY - 46) : Math.max(48, anchorY - 18);

    if (now - state.lastAssistVolleyAt > 950) {
      state.lastAssistVolleyAt = now;
      if (sectorKey === 'detroit') {
        state.beams.push({ x1: wingX, y1: wingY, x2: wingX, y2: 14, color: '#fde047', width: 2.6, life: 1 });
        if (state.droids.length > 0) {
          const hit = state.droids.pop();
          spawnExplosion(hit.x, hit.y, '#fde047', 30);
          state.detroitStreetKills += 1;
          awardPoints(90, 4);
          addPopup(hit.x, hit.y - 10, 'ZOKITO ASSIST +90', '#fde047');
        }
      } else if (sectorKey === 'wakan' && state.wakanBossUnlocked && !state.wakanBossDefeated && state.wakanBossHp > 0) {
        state.beams.push({ x1: wingX, y1: wingY, x2: width * 0.68, y2: height * 0.42, color: '#38bdf8', width: 2.6, life: 1 });
        applyWakanBossDamage(85, width * 0.68, height * 0.42);
      }
    }

    const spr = sectorKey === 'detroit' ? state.sprites.zokitoAssist : state.sprites.wakanSub;
    const w = sectorKey === 'wakan' ? 68 : 48;
    const h = sectorKey === 'wakan' ? 30 : 54;
    drawVehicleSprite(ctx, wingX, wingY, w, h, spr, false);
  }

  function spawnEnemyAttack(sourceX, sourceY, targetX, targetY, kind, now, color) {
    if (kind === 'electricBeam') {
      state.enemyBeams.push({
        x1: sourceX,
        y1: sourceY,
        x2: targetX,
        y2: targetY,
        color: color || '#38bdf8',
        width: 4.0,
        life: 1.0
      });
      const shieldActive = now < state.domeUntil;
      if (Math.abs(targetX - sourceX) < 130) {
        state.lastHitAt = now;
        if (shieldActive) {
          triggerDomeOvercharge(targetX, targetY, '⚡ ELECTRIC BEAM ABSORBED!');
          awardPoints(80, 4);
        } else {
          state.domeOverchargeStacks = Math.min(3, state.domeOverchargeStacks + 1);
          state.domeOverchargeUntil = Math.max(state.domeOverchargeUntil, now + 5500);
          triggerScreenJuice(130, 3.0, 'rgba(56, 189, 248, 0.16)', 100);
          addPopup(targetX, targetY - 18, '⚡ BEAM HIT! DOME READY', '#38bdf8');
        }
      }
      return;
    }

    const dx = targetX - sourceX;
    const dy = targetY - sourceY;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const speed = kind === 'pulse' ? 3.4 : (kind === 'missile' ? 3.1 : 4.0);
    state.enemyProjectiles.push({
      kind: kind,
      x: sourceX,
      y: sourceY,
      targetY: targetY,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      r: kind === 'pulse' ? 7.0 : (kind === 'missile' ? 6.5 : 4.0),
      color: color || (kind === 'pulse' ? '#c084fc' : '#f97316'),
      bornAt: now
    });
  }

  function updateRoadHazards(width, height, anchorX, anchorY, isTurbo, now) {
    const laneCols = [0.24, 0.50, 0.76];
    const speedMult = isTurbo ? 1.45 : 1.0;

    const hudHull = readHudHullPercent();
    if (hudHull <= 35 && now - state.lastEmergencyRescueAt > 16000) {
      state.lastEmergencyRescueAt = now;
      triggerAidAndAssist(true);
    }

    const hasTankAhead = state.monsterTrucks.some(function (mt) { return mt.role === 'tank'; });
    if (!hasTankAhead && !state.detroitTankSpawned && state.detroitStreetKills >= CONFIG.detroit.carsRequiredForTank) {
      state.detroitTankSpawned = true;
      state.droids.splice(0, state.droids.length);
      state.monsterTrucks.push({
        role: 'tank',
        x: width * 0.50,
        y: 54,
        vx: 0,
        vy: 0.65,
        hp: CONFIG.detroit.tankMaxHp,
        maxHp: CONFIG.detroit.tankMaxHp,
        flashUntil: 0,
        lastShotAt: now - 900,
        attackToggle: 0
      });
      triggerScreenJuice(200, 4.5, 'rgba(74, 222, 128, 0.2)', 120);
      announceWalkieDispatch("Marcus Prime (313): '6 pursuit rigs down—ARBORAL TANK BOSS rolling onto Woodward!'");
      addPopup(width * 0.50, 96, '⚠️ BOSS: ARBORAL TANK!', '#4ade80');
    }

    const inMiddleLane = Math.abs(anchorX - width * 0.50) < width * 0.14;
    if (!hasTankAhead && inMiddleLane && state.droids.length === 0 && now - state.lastBoxInAt > 7500) {
      state.lastBoxInAt = now;
      state.lastHazardSpawnAt = now;
      playSynthFx('enemyRev');
      state.droids.push(
        {
          role: 'boxInLeft',
          targetX: width * 0.25,
          targetY: anchorY - 4,
          x: width * 0.24,
          y: height + 26,
          vx: 0,
          vy: -2.4,
          hp: 2,
          flashUntil: 0,
          lastShotAt: now - 400
        },
        {
          role: 'boxInRight',
          targetX: width * 0.75,
          targetY: anchorY - 4,
          x: width * 0.76,
          y: height + 26,
          vx: 0,
          vy: -2.4,
          hp: 2,
          flashUntil: 0,
          lastShotAt: now - 400
        }
      );
      addPopup(anchorX, anchorY - 38, '⚠️ BOX-IN AMBUSH! POP DOME!', '#f87171');
      announceWalkieDispatch("Marcus Prime (313): 'Two Syndicate cars revving up on both flanks—hit Kinetic Dome to bust 'em off!'");
    }

    const pursuitCount = state.droids.length + state.monsterTrucks.filter(function (mt) { return mt.role !== 'tank'; }).length;
    if (!hasTankAhead && pursuitCount < 2 && now - state.lastHazardSpawnAt > 2200) {
      state.lastHazardSpawnAt = now;
      const colRatio = laneCols[Math.floor(Math.random() * laneCols.length)];
      if (state.droids.length < 2) {
        playSynthFx('enemyRev');
        state.droids.push({
          role: 'pursuitCar',
          x: width * colRatio,
          y: height - 28,
          vx: 0,
          vy: -1.25,
          hp: 2,
          flashUntil: 0,
          lastShotAt: now - 700
        });
      } else {
        state.monsterTrucks.push({
          role: 'pursuitTruck',
          x: width * colRatio,
          y: height - 26,
          vx: 0,
          vy: -1.0,
          hp: 3,
          flashUntil: 0,
          lastShotAt: now - 900
        });
      }
    }

    for (let t = state.monsterTrucks.length - 1; t >= 0; t--) {
      const mt = state.monsterTrucks[t];
      if (mt.role === 'tank') {
        if (mt.y < height * 0.24) {
          mt.y += mt.vy;
        } else {
          mt.x += Math.sin(now * 0.0018 + t) * 1.15;
        }
        if (now - (mt.lastShotAt || 0) > 2100) {
          mt.lastShotAt = now;
          mt.attackToggle = (mt.attackToggle || 0) + 1;
          if (mt.attackToggle % 2 === 0) {
            spawnEnemyAttack(mt.x, mt.y + CONFIG.detroit.tankH * 0.35, anchorX, anchorY, 'electricBeam', now, '#38bdf8');
          } else {
            spawnEnemyAttack(mt.x, mt.y + CONFIG.detroit.tankH * 0.35, anchorX, anchorY, 'missile', now, '#f97316');
          }
        }
      } else {
        mt.y += mt.vy * speedMult;
        mt.x += (anchorX - mt.x) * 0.008;
        if (now - (mt.lastShotAt || 0) > 2100 && mt.y > height * 0.35) {
          mt.lastShotAt = now;
          spawnEnemyAttack(mt.x, mt.y - CONFIG.detroit.truckH * 0.35, anchorX, anchorY, 'pulse', now, '#fb7185');
        }
        if (mt.y < -70) state.monsterTrucks.splice(t, 1);
      }
    }

    const shieldActive = now < state.domeUntil;
    for (let d = state.droids.length - 1; d >= 0; d--) {
      const dr = state.droids[d];
      const isBoxIn = dr.role === 'boxInLeft' || dr.role === 'boxInRight';

      if (isBoxIn) {
        const goalY = anchorY - 4;
        const squeezeX = dr.role === 'boxInLeft' ? Math.max(width * 0.24, anchorX - 66) : Math.min(width * 0.76, anchorX + 66);
        dr.y += (goalY - dr.y) * 0.06;
        dr.x += (squeezeX - dr.x) * 0.08;

        if ((shieldActive || isTurbo) && Math.hypot(dr.x - anchorX, dr.y - anchorY) < 115) {
          state.droids.splice(d, 1);
          knockCarOutSideways(dr, anchorX, isTurbo ? '🔥 TURBO RAM!' : '💥 DOME KNOCKBACK!');
          triggerScreenJuice(160, 4.2, 'rgba(56, 189, 248, 0.22)', 110);
          continue;
        }
      } else {
        dr.y += dr.vy * speedMult;
        dr.x += (anchorX - dr.x) * 0.011;
      }

      if (now - (dr.lastShotAt || 0) > 1800 && dr.y > height * 0.30) {
        dr.lastShotAt = now;
        spawnEnemyAttack(dr.x, dr.y - CONFIG.detroit.topDownCarH * 0.35, anchorX, anchorY, 'laser', now, '#f43f5e');
      }
      if (dr.y < -70) state.droids.splice(d, 1);
    }

    for (let p = state.enemyProjectiles.length - 1; p >= 0; p--) {
      const ep = state.enemyProjectiles[p];
      ep.x += ep.vx;
      ep.y += ep.vy * speedMult;

      if (ep.kind === 'missile' && ep.y >= anchorY + 12 && Math.abs(ep.x - anchorX) > 36) {
        state.enemyProjectiles.splice(p, 1);
        spawnExplosion(ep.x, ep.y, '#f97316', 44);
        playSynthFx('missileBoom');
        triggerScreenJuice(170, 4.4, 'rgba(249, 115, 22, 0.22)', 120);
        addPopup(ep.x, ep.y - 12, '💥 SIDE DETONATION!', '#fb923c');
        continue;
      }

      if (ep.x < -25 || ep.x > width + 25 || ep.y < -25 || ep.y > height + 25) {
        state.enemyProjectiles.splice(p, 1);
        continue;
      }

      const hitRadius = shieldActive ? 46 : 24;
      if (Math.hypot(ep.x - anchorX, ep.y - anchorY) <= ep.r + hitRadius) {
        state.enemyProjectiles.splice(p, 1);
        state.lastHitAt = now;
        if (shieldActive) {
          spawnExplosion(ep.x, ep.y, '#38bdf8', 36);
          triggerDomeOvercharge(
            anchorX,
            anchorY,
            ep.kind === 'missile' ? '⚡ MISSILE ABSORBED -> OVERCHARGE!' : '⚡ PULSE ABSORBED -> OVERCHARGE!'
          );
          awardPoints(85, 4);
        } else {
          if (ep.kind === 'missile') {
            spawnExplosion(ep.x, ep.y, '#f97316', 46);
            playSynthFx('missileBoom');
            triggerScreenJuice(200, 5.2, 'rgba(244, 63, 94, 0.26)', 130);
          }
          state.domeOverchargeStacks = Math.min(3, state.domeOverchargeStacks + 1);
          state.domeOverchargeUntil = Math.max(state.domeOverchargeUntil, now + 5500);
          addPopup(anchorX, anchorY - 18, 'HIT! DOME CHARGE READY', '#f87171');
        }
      }
    }
  }

  function drawRoadHazards(ctx, now) {
    ctx.save();

    state.droids.forEach(function (dr) {
      drawVehicleSprite(
        ctx,
        dr.x,
        dr.y,
        CONFIG.detroit.topDownCarW,
        CONFIG.detroit.topDownCarH,
        state.sprites.pursuitCar,
        now < (dr.flashUntil || 0)
      );
      if (dr.role === 'boxInLeft' || dr.role === 'boxInRight') {
        ctx.save();
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.75)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(dr.x, dr.y, 34 + Math.sin(now * 0.02) * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    });

    state.monsterTrucks.forEach(function (mt) {
      if (mt.role === 'tank') {
        drawVehicleSprite(
          ctx,
          mt.x,
          mt.y,
          CONFIG.detroit.tankW,
          CONFIG.detroit.tankH,
          state.sprites.arboralTank,
          now < (mt.flashUntil || 0)
        );
        const pct = Math.max(0, Math.min(1, (mt.hp || 0) / (mt.maxHp || CONFIG.detroit.tankMaxHp)));
        ctx.fillStyle = '#090d16';
        ctx.fillRect(mt.x - 36, mt.y - CONFIG.detroit.tankH * 0.56, 72, 7);
        ctx.fillStyle = pct > 0.35 ? '#4ade80' : '#ef4444';
        ctx.fillRect(mt.x - 36, mt.y - CONFIG.detroit.tankH * 0.56, 72 * pct, 7);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1;
        ctx.strokeRect(mt.x - 36, mt.y - CONFIG.detroit.tankH * 0.56, 72, 7);
      } else {
        drawVehicleSprite(
          ctx,
          mt.x,
          mt.y,
          CONFIG.detroit.truckW,
          CONFIG.detroit.truckH,
          state.sprites.pursuitTruck,
          now < (mt.flashUntil || 0)
        );
      }
    });

    state.enemyProjectiles.forEach(function (ep) {
      ctx.save();
      if (ep.kind === 'pulse') {
        ctx.fillStyle = ep.color || '#c084fc';
        ctx.strokeStyle = '#f5d0fe';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, ep.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (ep.kind === 'missile') {
        ctx.fillStyle = '#f97316';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, ep.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.strokeStyle = ep.color || '#f43f5e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ep.x, ep.y);
        ctx.lineTo(ep.x - ep.vx * 2.2, ep.y - ep.vy * 2.2);
        ctx.stroke();
      }
      ctx.restore();
    });

    ctx.restore();
  }

  function drawTurboSpeedEffects(ctx, width, height, anchorX, anchorY, isTurbo, now) {
    if (!isTurbo) return;
    ctx.save();

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 2;
    const scroll = (now * 0.65) % 44;
    for (let y = -44 + scroll; y < height + 44; y += 44) {
      ctx.beginPath();
      ctx.moveTo(14, y);
      ctx.lineTo(14, y + 20);
      ctx.moveTo(width - 14, y + 14);
      ctx.lineTo(width - 14, y + 34);
      ctx.stroke();
    }

    const flameLen = 18 + Math.sin(now * 0.06) * 6;
    [-11, 11].forEach(function (pipeOffset) {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(anchorX + pipeOffset - 4, anchorY + 38);
      ctx.lineTo(anchorX + pipeOffset + 4, anchorY + 38);
      ctx.lineTo(anchorX + pipeOffset, anchorY + 38 + flameLen);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(anchorX + pipeOffset - 2, anchorY + 38);
      ctx.lineTo(anchorX + pipeOffset + 2, anchorY + 38);
      ctx.lineTo(anchorX + pipeOffset, anchorY + 38 + flameLen * 0.55);
      ctx.closePath();
      ctx.fill();
    });

    ctx.restore();
  }

  function drawLeadHeroAndProgression(ctx, width, anchorX, anchorY, isTurbo, now) {
    drawVehicleSprite(ctx, anchorX, anchorY, CONFIG.detroit.topDownCarW, CONFIG.detroit.topDownCarH, state.sprites.marcusCarHelix, false);

    ctx.save();
    ctx.font = '900 9px system-ui, sans-serif';
    ctx.textAlign = 'left';
    if (state.cycleUnlocked) {
      ctx.fillStyle = '#4ade80';
      ctx.fillText(state.cycleScoutActive ? '🏍️ CYCLE SCOUTING AHEAD' : '🏍️ CYCLE READY • BOSS: ' + Math.min(state.detroitStreetKills, CONFIG.detroit.carsRequiredForTank) + '/' + CONFIG.detroit.carsRequiredForTank, 10, 16);
    } else {
      ctx.fillStyle = '#fde047';
      ctx.fillText('🔒 CYCLE: ' + state.campaignPoints + '/' + CONFIG.detroit.cycleUnlockPoints + ' • BOSS: ' + Math.min(state.detroitStreetKills, CONFIG.detroit.carsRequiredForTank) + '/' + CONFIG.detroit.carsRequiredForTank, 10, 16);
    }
    ctx.restore();

    const shieldActive = now < state.domeUntil;
    const overchargeActive = now < state.domeOverchargeUntil || state.domeOverchargeStacks > 0;

    ctx.save();
    if (shieldActive) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(anchorX, anchorY, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (overchargeActive) {
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(anchorX, anchorY, 38, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (overchargeActive) {
      ctx.font = '900 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fb923c';
      ctx.fillText('⚡ OVERCHARGE x' + Math.max(1, state.domeOverchargeStacks), anchorX, anchorY + 54);
    } else if (isTurbo) {
      ctx.font = '900 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('🔥 TURBO SURGE', anchorX, anchorY + 54);
    }
    ctx.restore();
  }

  function renderDetroitLayer(ctx, width, height, playerRect, now, opts) {
    boostPlayfieldScale();
    preloadCampaignSprites();
    if (typeof opts?.lap === 'number') state.detroitLap = Math.max(1, Math.min(CONFIG.detroit.totalLaps, opts.lap));
    state.perspective = 'top-down';

    const isTurbo = now < state.turboUntil;
    const targetSurge = isTurbo ? -24 : 0;
    state.turboSurgePx += (targetSurge - state.turboSurgePx) * 0.16;

    const baseX = (playerRect && typeof playerRect.x === 'number')
      ? playerRect.x + (playerRect.w || 36) * 0.5
      : (state.currentCarX || width * 0.5);
    const baseY = (playerRect && typeof playerRect.y === 'number')
      ? playerRect.y + (playerRect.h || 36) * 0.5
      : (height * 0.72);
    const anchorX = baseX;
    const anchorY = Math.max(84, baseY + state.turboSurgePx);
    state.currentCarX = anchorX;
    state.currentCarY = anchorY;

    ctx.save();
    if (now < state.shakeUntil) {
      const mag = state.shakeIntensity || 4;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    updateRoadHazards(width, height, anchorX, anchorY, isTurbo, now);
    updateAndDrawSectorOrbs(ctx, 'detroit', width, height, anchorX, anchorY, isTurbo, now);
    drawRoadHazards(ctx, now);
    drawTurboSpeedEffects(ctx, width, height, anchorX, anchorY, isTurbo, now);
    updateAndDrawForwardScoutCycle(ctx, width, height, anchorX, anchorY);
    drawActiveAssistUnit(ctx, 'detroit', width, height, anchorX, anchorY, now);
    drawLeadHeroAndProgression(ctx, width, anchorX, anchorY, isTurbo, now);
    stepAndDrawEffects(ctx, width, height, now);

    ctx.restore();
  }

  function drawWakanDrillRigs(ctx) {
    if (areBaseWakanRigsCleared()) return;
    state.wakanDrillRigs.forEach(function (rig) {
      if (!rig || !rig.active) return;
      ctx.save();
      ctx.translate(rig.x, rig.y);

      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-14, 8);
      ctx.lineTo(-8, -12);
      ctx.lineTo(8, -12);
      ctx.lineTo(14, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (rig.shieldHp > 0) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, -2, 20, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function drawWakanBossVariant(ctx, boss, width, height, subX, subY, now) {
    if (!state.wakanBossUnlocked || state.wakanBossDefeated || state.wakanBossHp <= 0 || !boss) return;

    const x = Math.min(width - CONFIG.wakan.bossSubW * 0.48, width * 0.68);
    const y = Math.max(82, height * 0.44);
    const bob = Math.sin(now * 0.004) * 3.5;

    ctx.save();
    ctx.fillStyle = '#071422';
    ctx.beginPath();
    ctx.roundRect(x - CONFIG.wakan.bossSubW * 0.56, y - CONFIG.wakan.bossSubH * 0.62, CONFIG.wakan.bossSubW * 1.12, CONFIG.wakan.bossSubH * 1.18, 16);
    ctx.fill();
    ctx.restore();

    if (now - state.lastWakanBossAttackAt > 2200) {
      state.lastWakanBossAttackAt = now;
      if (Math.random() < 0.5) {
        spawnEnemyAttack(x - CONFIG.wakan.bossSubW * 0.42, y, subX, subY, 'electricBeam', now, boss.trim || '#c084fc');
      } else {
        spawnEnemyAttack(x - CONFIG.wakan.bossSubW * 0.42, y, subX, subY, 'pulse', now, boss.trim || '#f59e0b');
      }
    }

    const primarySpr = boss.spriteKey ? state.sprites[boss.spriteKey] : null;
    const fallbackSpr = boss.fallbackKey ? state.sprites[boss.fallbackKey] : null;
    const bossSpr = isSpriteReady(primarySpr)
      ? primarySpr
      : (isSpriteReady(fallbackSpr) ? fallbackSpr : null);

    if (!bossSpr) return;

    const w = CONFIG.wakan.bossSubW;
    const h = CONFIG.wakan.bossSubH;
    const trimColor = boss.trim || '#c084fc';

    drawVehicleSprite(ctx, x, y + bob, w, h, bossSpr, now < state.wakanBossFlashUntil);

    ctx.save();
    ctx.translate(x, y + bob);
    const barW = 164;
    const barH = 8;
    const pct = Math.max(0, Math.min(1, state.wakanBossHp / (state.wakanBossMaxHp || boss.maxHp)));
    ctx.fillStyle = '#090d16';
    ctx.fillRect(-barW * 0.5, -h * 0.64, barW, barH);
    ctx.fillStyle = pct > 0.35 ? trimColor : '#ef4444';
    ctx.fillRect(-barW * 0.5, -h * 0.64, barW * pct, barH);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-barW * 0.5, -h * 0.64, barW, barH);

    ctx.font = '900 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.fillText((boss.threatLabel || ('THREAT: ' + boss.name)) + ' • ' + Math.round(pct * 100) + '%', 0, -h * 0.72);
    ctx.restore();
  }

  function updateAndDrawWakanDroids(ctx, width, height, now) {
    const allRigsDown = areBaseWakanRigsCleared();
    if (allRigsDown && !state.wakanBossUnlocked && !state.wakanBossDefeated) {
      state.wakanBossUnlocked = true;
      state.wakanBossHp = state.wakanActiveBoss.maxHp || 1200;
      state.wakanBossMaxHp = state.wakanBossHp;
      state.lastWakanBossAttackAt = now - 900;
      announceWalkieDispatch(state.wakanActiveBoss.banter);
    }

    if (!state.wakanBossUnlocked && now - state.lastWakanDroidSpawnAt > 2500 && state.wakanDroids.length < 2) {
      state.lastWakanDroidSpawnAt = now;
      state.wakanDroids.push({
        x: width + 32,
        y: 56 + Math.random() * (height * 0.38),
        vx: -1.75,
        phase: Math.random() * Math.PI * 2
      });
    }

    for (let i = state.wakanDroids.length - 1; i >= 0; i--) {
      const dr = state.wakanDroids[i];
      dr.phase += 0.06;
      dr.x += dr.vx;
      dr.y += Math.sin(dr.phase) * 0.7;
      if (dr.x < -40) {
        state.wakanDroids.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(dr.x, dr.y);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, CONFIG.wakan.droidW * 0.46, CONFIG.wakan.droidH * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(-4, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function renderWakanLayer(ctx, width, height, playerRect, now) {
    preloadCampaignSprites();
    state.perspective = 'side-scroll';

    if (state.wakanDrillRigs.length < 3) {
      state.wakanDrillRigs = [
        { x: width * 0.26, y: height - 20, active: true, shieldHp: 1, hp: 1 },
        { x: width * 0.52, y: height - 18, active: true, shieldHp: 1, hp: 1 },
        { x: width * 0.78, y: height - 20, active: true, shieldHp: 1, hp: 1 }
      ];
    }

    const wave = Math.max(1, Math.min(CONFIG.wakan.totalWaves, state.wakanWave));
    const currentBoss = getWakanBossForWave(wave);
    state.wakanActiveBoss = currentBoss;
    if (state.lastAnnouncedWakanWave !== wave) {
      state.lastAnnouncedWakanWave = wave;
      state.wakanBossDefeated = false;
      state.wakanBossUnlocked = areBaseWakanRigsCleared();
      state.wakanBossHp = currentBoss.maxHp;
      state.wakanBossMaxHp = currentBoss.maxHp;
      announceWalkieDispatch(currentBoss.banter);
    }

    const subX = (playerRect && typeof playerRect.x === 'number') ? playerRect.x + (playerRect.w || 36) * 0.5 : width * 0.24;
    const subY = (playerRect && typeof playerRect.y === 'number') ? playerRect.y + (playerRect.h || 36) * 0.5 : height * 0.54;

    if (now - state.lastPressureTickAt > 260) {
      state.lastPressureTickAt = now;
      state.hullPressure = Math.min(70, Math.max(30, state.hullPressure + Math.sin(now * 0.002) * 0.6));
    }

    ctx.save();
    drawWakanDrillRigs(ctx);
    drawVehicleSprite(ctx, subX, subY, CONFIG.wakan.playerSubW, CONFIG.wakan.playerSubH, state.sprites.wakanSub, false);
    drawActiveAssistUnit(ctx, 'wakan', width, height, subX, subY, now);
    updateAndDrawWakanDroids(ctx, width, height, now);
    drawWakanBossVariant(ctx, currentBoss, width, height, subX, subY, now);
    updateAndDrawSectorOrbs(ctx, 'wakan', width, height, subX, subY, false, now);
    ctx.restore();

    stepAndDrawEffects(ctx, width, height, now);
  }

  function updateAndDrawFleetStageObjectives(ctx, w, h, originX, originY, now) {
    // Stage 1: Rescue 2 stranded SOS scout pods + weave through/blast asteroids
    if (state.fleetStage === 'sos_asteroids') {
      if (state.fleetSosPods.length === 0 && state.fleetSosRescued < CONFIG.fleet.sosTargetCount) {
        const remaining = CONFIG.fleet.sosTargetCount - state.fleetSosRescued;
        for (let i = 0; i < remaining; i++) {
          state.fleetSosPods.push({
            x: w * (0.25 + i * 0.45),
            y: 42 + i * 28,
            vx: (i % 2 === 0 ? 1 : -1) * 0.65,
            vy: 0.55
          });
        }
      }

      if (now - state.lastFleetHazardSpawnAt > 1700 && state.fleetAsteroids.length < 3) {
        state.lastFleetHazardSpawnAt = now;
        state.fleetAsteroids.push({
          x: w * (0.18 + Math.random() * 0.64),
          y: -16,
          vx: (Math.random() - 0.5) * 0.9,
          vy: 1.75 + Math.random() * 0.7,
          r: 12 + Math.random() * 5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.05
        });
      }

      for (let p = state.fleetSosPods.length - 1; p >= 0; p--) {
        const pod = state.fleetSosPods[p];
        pod.x += pod.vx;
        pod.y += pod.vy;
        if (pod.x < 28 || pod.x > w - 28) pod.vx *= -1;
        if (pod.y > h - 70) pod.y = 36;

        if (Math.hypot(pod.x - originX, pod.y - originY) < 42) {
          state.fleetSosPods.splice(p, 1);
          state.fleetSosRescued += 1;
          awardPoints(140, 8);
          addPopup(pod.x, pod.y - 12, '🆘 SOS POD RESCUED (' + state.fleetSosRescued + '/' + CONFIG.fleet.sosTargetCount + ')', '#4ade80');
          if (state.fleetSosRescued >= CONFIG.fleet.sosTargetCount) {
            state.fleetStage = 'droid_relay';
            state.fleetAsteroids = [];
            state.fleetRelayX = w * 0.50;
            state.fleetRelayY = 58;
            addPopup(w * 0.50, 72, '⚡ STAGE 2: DROIDS & CHRONO RELAY!', '#38bdf8');
            announceWalkieDispatch("Starfleet: 'SOS pods safe! Clear the vanguard droids and lock the Chrono Relay!'");
          }
          continue;
        }

        ctx.save();
        ctx.translate(pod.x, pod.y);
        ctx.strokeStyle = '#4ade80';
        ctx.fillStyle = 'rgba(74, 222, 128, 0.18)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.font = '900 8px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SOS', 0, 3);
        ctx.restore();
      }

      for (let a = state.fleetAsteroids.length - 1; a >= 0; a--) {
        const ast = state.fleetAsteroids[a];
        ast.x += ast.vx;
        ast.y += ast.vy;
        ast.rot += ast.vRot;
        if (ast.y > h + 30 || ast.x < -30 || ast.x > w + 30) {
          state.fleetAsteroids.splice(a, 1);
          continue;
        }
        if (Math.hypot(ast.x - originX, ast.y - originY) < ast.r + 22) {
          state.fleetAsteroids.splice(a, 1);
          spawnExplosion(ast.x, ast.y, '#f97316', 32);
          triggerScreenJuice(140, 3.4, 'rgba(251, 146, 60, 0.18)', 100);
          addPopup(ast.x, ast.y - 10, '🪨 ASTEROID CLIP!', '#fb923c');
          continue;
        }
        ctx.save();
        ctx.translate(ast.x, ast.y);
        ctx.rotate(ast.rot);
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, ast.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      return;
    }

    // Stage 2: Clear patrol droids & lock the floating Chrono Relay node
    if (state.fleetStage === 'droid_relay') {
      if (state.fleetDroids.length === 0 && state.fleetDroidsCleared < CONFIG.fleet.droidWaveCount) {
        const leftDroids = CONFIG.fleet.droidWaveCount - state.fleetDroidsCleared;
        for (let d = 0; d < leftDroids; d++) {
          state.fleetDroids.push({
            x: w * (0.24 + (d % 3) * 0.26),
            y: 44 + d * 22,
            vx: (d % 2 === 0 ? 1 : -1) * 1.1,
            vy: 0.45
          });
        }
      }

      if (!state.fleetRelayLocked) {
        state.fleetRelayX = w * 0.50 + Math.sin(now * 0.002) * (w * 0.22);
        state.fleetRelayY = 58;
        if (Math.hypot(state.fleetRelayX - originX, state.fleetRelayY - originY) < 42) {
          state.fleetRelayLocked = true;
          awardPoints(150, 8);
          addPopup(state.fleetRelayX, state.fleetRelayY - 12, '🔒 CHRONO RELAY LOCKED +150!', '#38bdf8');
        }

        ctx.save();
        ctx.translate(state.fleetRelayX, state.fleetRelayY);
        ctx.strokeStyle = '#38bdf8';
        ctx.fillStyle = 'rgba(56, 189, 248, 0.20)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.font = '900 7.5px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('RELAY', 0, 3);
        ctx.restore();
      }

      for (let i = state.fleetDroids.length - 1; i >= 0; i--) {
        const dr = state.fleetDroids[i];
        dr.x += dr.vx;
        dr.y += dr.vy;
        if (dr.x < 24 || dr.x > w - 24) dr.vx *= -1;
        if (dr.y > h - 80) dr.y = 40;

        ctx.save();
        ctx.translate(dr.x, dr.y);
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, 11);
        ctx.lineTo(-11, -9);
        ctx.lineTo(11, -9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      if (state.fleetRelayLocked && state.fleetDroidsCleared >= CONFIG.fleet.droidWaveCount) {
        state.fleetStage = 'triangle_vanguard';
        state.fleetTriangleHp = CONFIG.fleet.triangleVanguardHp;
        state.fleetTriangleMaxHp = CONFIG.fleet.triangleVanguardHp;
        state.fleetTriangleDefeated = false;
        state.lastFleetTriangleAttackAt = now - 700;
        addPopup(w * 0.50, 76, '⚠️ STAGE 3: TRIANGLE CHRONO VANGUARD!', '#fbbf24');
        announceWalkieDispatch("Starfleet: 'Relay locked! Take down the Triangle Chrono Vanguard to open the Time Warp!'");
      }
      return;
    }

    // Stage 3: Beatable Generic Triangle Chrono Lock Vanguard Chapter Target (lower HP so it can be defeated)
    if (state.fleetStage === 'triangle_vanguard' && !state.fleetTriangleDefeated && state.fleetTriangleHp > 0) {
      const tx = w * 0.50 + Math.sin(now * 0.0018) * (w * 0.16);
      const ty = h * 0.24 + Math.sin(now * 0.0032) * 3;
      const tw = CONFIG.fleet.triangleVanguardW;
      const th = CONFIG.fleet.triangleVanguardH;

      if (now - state.lastFleetTriangleAttackAt > 2100) {
        state.lastFleetTriangleAttackAt = now;
        spawnEnemyAttack(tx, ty + th * 0.35, originX, originY, 'pulse', now, '#fbbf24');
      }

      ctx.save();
      ctx.translate(tx, ty);
      if (now < state.fleetTriangleFlashUntil) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      } else {
        ctx.fillStyle = '#1e293b';
      }
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, th * 0.48);
      ctx.lineTo(-tw * 0.48, -th * 0.46);
      ctx.lineTo(tw * 0.48, -th * 0.46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, -4, 9, 0, Math.PI * 2);
      ctx.fill();

      // Clear HP bar for the triangle vanguard target
      const barW = 104;
      const barH = 6;
      const pct = Math.max(0, Math.min(1, state.fleetTriangleHp / (state.fleetTriangleMaxHp || CONFIG.fleet.triangleVanguardHp)));
      ctx.fillStyle = '#090d16';
      ctx.fillRect(-barW * 0.5, -th * 0.62, barW, barH);
      ctx.fillStyle = pct > 0.35 ? '#fbbf24' : '#ef4444';
      ctx.fillRect(-barW * 0.5, -th * 0.62, barW * pct, barH);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1;
      ctx.strokeRect(-barW * 0.5, -th * 0.62, barW, barH);

      ctx.font = '900 8px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.fillText('CHRONO VANGUARD • ' + state.fleetTriangleHp + ' HP', 0, -th * 0.69);
      ctx.restore();
    }
  }

  function drawFleetChronoLockInCampaign(ctx, w, h, originX, originY, now) {
    const cycle = Math.max(1, Math.min(CONFIG.fleet.totalCycles, state.fleetCycle));
    const activeBoss = getFleetBossForCycle(cycle);
    state.fleetActiveBoss = activeBoss;
    if (state.lastAnnouncedFleetCycle !== cycle) {
      state.lastAnnouncedFleetCycle = cycle;
      state.fleetStage = 'sos_asteroids';
      state.fleetSosRescued = 0;
      state.fleetSosPods = [];
      state.fleetAsteroids = [];
      state.fleetDroids = [];
      state.fleetDroidsCleared = 0;
      state.fleetRelayLocked = false;
      state.fleetTriangleHp = CONFIG.fleet.triangleVanguardHp;
      state.fleetTriangleMaxHp = CONFIG.fleet.triangleVanguardHp;
      state.fleetTriangleDefeated = false;
      state.fleetTimeWarpAnnounced = false;
      state.fleetBossDefeated = false;
      state.fleetBossHp = activeBoss.maxHp;
      state.fleetBossMaxHp = activeBoss.maxHp;
      announceWalkieDispatch("Starfleet: 'Cycle " + cycle + " — Rescue 2 SOS pods, lock the relay & clear the Chrono Vanguard!'");
    }

    // Time Warp star streak effect when transitioning into flagship fight
    if (now < state.fleetTimeWarpUntil) {
      ctx.save();
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.78)';
      ctx.lineWidth = 2;
      for (let s = 0; s < 14; s++) {
        const sx = ((s * 53) % Math.max(80, w));
        const sy = ((now * 0.9 + s * 37) % Math.max(80, h));
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, Math.min(h, sy + 28));
        ctx.stroke();
      }
      ctx.restore();
    }

    if (state.fleetStage !== 'flagship') {
      updateAndDrawFleetStageObjectives(ctx, w, h, originX, originY, now);
      return;
    }

    if (state.fleetBossDefeated || state.fleetBossHp <= 0) return;

    const primarySpr = activeBoss.spriteKey ? state.sprites[activeBoss.spriteKey] : null;
    const fallbackSpr = activeBoss.fallbackKey ? state.sprites[activeBoss.fallbackKey] : state.sprites.chronolockShipDown;
    const spr = isSpriteReady(primarySpr) ? primarySpr : (isSpriteReady(fallbackSpr) ? fallbackSpr : null);
    if (!ctx || !spr) return;

    const bossObj = [
      window.spaceBoss,
      window.boss,
      window.activeBoss,
      window.fleetBoss,
      window.gameState && window.gameState.boss,
      window.gameState && window.gameState.spaceBoss
    ].find(function (b) {
      return b && typeof b === 'object' && typeof b.x === 'number' && typeof b.y === 'number';
    });

    const bx = bossObj ? bossObj.x : w * 0.50 + Math.sin(now * 0.0016) * (w * 0.16);
    const by = bossObj ? bossObj.y : h * 0.25 + Math.sin(now * 0.003) * 4;
    const bw = CONFIG.fleet.chronoLockW;
    const bh = CONFIG.fleet.chronoLockH;

    ctx.save();
    ctx.fillStyle = '#030712';
    ctx.beginPath();
    ctx.roundRect(bx - bw * 0.56, by - bh * 0.56, bw * 1.12, bh * 1.12, 12);
    ctx.fill();
    ctx.restore();

    if (now - state.lastFleetBossAttackAt > 2200) {
      state.lastFleetBossAttackAt = now;
      if (Math.random() < 0.5) {
        spawnEnemyAttack(bx, by + bh * 0.35, originX, originY, 'electricBeam', now, activeBoss.trim || '#38bdf8');
      } else {
        spawnEnemyAttack(bx, by + bh * 0.35, originX, originY, 'pulse', now, activeBoss.trim || '#f59e0b');
      }
    }

    drawVehicleSprite(ctx, bx, by, bw, bh, spr, now < state.fleetBossFlashUntil);

    ctx.save();
    ctx.translate(bx, by);
    const barW = 136;
    const barH = 7;
    const pct = Math.max(0, Math.min(1, state.fleetBossHp / (state.fleetBossMaxHp || activeBoss.maxHp)));
    ctx.fillStyle = '#090d16';
    ctx.fillRect(-barW * 0.5, -bh * 0.58, barW, barH);
    ctx.fillStyle = pct > 0.35 ? (activeBoss.trim || '#f59e0b') : '#ef4444';
    ctx.fillRect(-barW * 0.5, -bh * 0.58, barW * pct, barH);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.1;
    ctx.strokeRect(-barW * 0.5, -bh * 0.58, barW, barH);

    ctx.font = '900 8.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.fillText((activeBoss.threatLabel || ('THREAT: ' + activeBoss.name)) + ' • ' + Math.round(pct * 100) + '%', 0, -bh * 0.64);
    ctx.restore();
  }

  function renderUnitedBloodlineBeam(ctx, shipPositions, width, height, now) {
    boostPlayfieldScale();
    const ts = now || Date.now();
    const alreadyRenderedThisTick = Math.abs(ts - state.lastFleetRenderTs) < 12;
    if (!alreadyRenderedThisTick) {
      state.lastFleetFrameAt = ts;
      state.lastFleetRenderTs = ts;
    }

    const w = width || (ctx.canvas && ctx.canvas.width) || 360;
    const h = height || (ctx.canvas && ctx.canvas.height) || 320;
    state.perspective = 'top-down';

    const midShip = Array.isArray(shipPositions) && shipPositions.length >= 2 ? shipPositions[1] : null;
    const originX = Math.max(36, Math.min(w - 36, (midShip && typeof midShip.x === 'number' ? midShip.x : (w * 0.50 + state.fleetBankOffsetPx))));
    const originY = (midShip && typeof midShip.y === 'number' ? midShip.y - 10 : h * 0.72);
    state.currentCarX = originX;
    state.currentCarY = originY;

    ctx.save();
    if (ts < state.shakeUntil) {
      const mag = state.shakeIntensity || 4;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    drawFleetChronoLockInCampaign(ctx, w, h, originX, originY, ts);
    // Start with 1 main Vanguard ship; flank ships warp in only during Surge / Assist
    drawVehicleSprite(ctx, originX, originY, CONFIG.fleet.playerShipW, CONFIG.fleet.playerShipH, state.sprites.vanguardStarship, false);
    drawActiveAssistUnit(ctx, 'fleet', w, h, originX, originY, ts);

    if (!alreadyRenderedThisTick) {
      updateAndDrawSectorOrbs(ctx, 'fleet', w, h, originX, originY, false, ts);
    }

    ctx.restore();
  }

  function bindCampaignControlsOnce() {
    if (window._rflCampaignInputBound) return;
    window._rflCampaignInputBound = true;

    window.addEventListener('keydown', function (ev) {
      if (state.activeSector === 'fleet') {
        if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
          state.fleetBankOffsetPx = Math.max(-110, state.fleetBankOffsetPx - 26);
        } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
          state.fleetBankOffsetPx = Math.min(110, state.fleetBankOffsetPx + 26);
        }
      }
      if (ev.key === 'c' || ev.key === 'C') launchCycleForwardScout();
      if (ev.key === 'q' || ev.key === 'Q') triggerAidAndAssist(false);
      if (ev.key === 't' || ev.key === 'T') triggerSuperTurboBoost(2400);
    }, true);

    document.addEventListener('click', function (ev) {
      const btn = ev.target && ev.target.closest ? ev.target.closest('button,[role="button"],.btn') : null;
      if (!btn) return;
      if (btn.closest('#rfl-sector-squad-bar, #rfl-bridge-modal')) return;
      const lbl = ((btn.textContent || '') + ' ' + (btn.id || '')).toLowerCase();

      if (state.activeSector === 'fleet' || getActiveFleetCanvas()) {
        if (lbl.indexOf('bank left') !== -1) state.fleetBankOffsetPx = Math.max(-110, state.fleetBankOffsetPx - 26);
        else if (lbl.indexOf('bank right') !== -1) state.fleetBankOffsetPx = Math.min(110, state.fleetBankOffsetPx + 26);
        else if (lbl.indexOf('3-ship surge') !== -1 || lbl.indexOf('surge') !== -1) triggerAidAndAssist(false);
      }

      if (lbl.indexOf('turbo') !== -1 || lbl.indexOf('boost') !== -1) {
        triggerSuperTurboBoost(2400);
      } else if (lbl.indexOf('assist') !== -1 || lbl.indexOf('radio check') !== -1 || lbl.indexOf('zokito') !== -1) {
        triggerAidAndAssist(false);
      } else if (lbl.indexOf('cycle') !== -1 || lbl.indexOf('scout') !== -1 || lbl.indexOf('bike') !== -1) {
        launchCycleForwardScout();
      }

      if (state.activeSector === 'detroit' || state.activeSector === 'wakan' || state.activeSector === 'fleet') {
        if (lbl.indexOf('shield') !== -1 || lbl.indexOf('dome') !== -1 || lbl.indexOf('shockwave') !== -1) {
          activateKineticDome(5000);
        } else if (lbl.indexOf('volt') !== -1 || lbl.indexOf('beam') !== -1 || lbl.indexOf('seeker') !== -1 || lbl.indexOf('torpedo') !== -1 || lbl.indexOf('fire') !== -1) {
          fireKineticMissilesAndProjectiles(state.currentCarX, state.currentCarY, 360, 320);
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

    const resolvedSector = inferSectorFromCanvas(ctx, o);
    if (resolvedSector) state.activeSector = resolvedSector;
    if (typeof o.lap === 'number') state.detroitLap = Math.max(1, Math.min(CONFIG.detroit.totalLaps, o.lap));
    if (typeof o.cycle === 'number') state.fleetCycle = Math.max(1, Math.min(CONFIG.fleet.totalCycles, o.cycle));
    if (typeof o.wave === 'number') state.wakanWave = Math.max(1, Math.min(CONFIG.wakan.totalWaves, o.wave));

    if (state.activeSector === 'detroit') {
      renderDetroitLayer(ctx, width, height, o.playerRect, now, o);
    } else if (state.activeSector === 'wakan') {
      renderWakanLayer(ctx, width, height, o.playerRect, now);
    } else if (state.activeSector === 'fleet') {
      state.perspective = 'top-down';
      renderUnitedBloodlineBeam(ctx, o.shipPositions, width, height, now);
      stepAndDrawEffects(ctx, width, height, now);
    }
  }

  preloadCampaignSprites();
  bindCampaignControlsOnce();

  window.RFLCampaigns = {
    version: '2.95',
    config: CONFIG,
    state,
    updateAndRender,
    renderUnitedBloodlineBeam,
    preloadCampaignSprites,
    activateKineticDome,
    fireKineticMissilesAndProjectiles,
    triggerSuperTurboBoost,
    launchCycleForwardScout,
    toggleHeroRig,
    triggerAidAndAssist,
    setSector: function (sector) {
      state.activeSector = sector;
      state.perspective = sector === 'wakan' ? 'side-scroll' : 'top-down';
      state.sectorOrbs = { detroit: [], wakan: [], fleet: [] };
      state.popups = [];
      state.sparks = [];
      state.explosions = [];
      state.knockedOutCars = [];
      state.droids = [];
      state.monsterTrucks = [];
      state.enemyProjectiles = [];
      state.enemyBeams = [];
      state.wakanDroids = [];
      state.wakanBossDefeated = false;
      state.fleetStage = 'sos_asteroids';
      state.fleetSosRescued = 0;
      state.fleetSosPods = [];
      state.fleetAsteroids = [];
      state.fleetDroids = [];
      state.fleetDroidsCleared = 0;
      state.fleetRelayLocked = false;
      state.fleetTriangleHp = CONFIG.fleet.triangleVanguardHp;
      state.fleetTriangleMaxHp = CONFIG.fleet.triangleVanguardHp;
      state.fleetTriangleDefeated = false;
      state.fleetTimeWarpAnnounced = false;
      state.fleetBossDefeated = false;
      state.wakanBossUnlocked = areBaseWakanRigsCleared();
      state.lastAnnouncedWakanWave = 0;
      state.lastAnnouncedFleetCycle = 0;
      state.detroitStreetKills = 0;
      state.detroitTankSpawned = false;
      state.cycleScoutActive = false;
      state.beams = [];
      state.domeOverchargeStacks = 0;
      state.domeOverchargeUntil = 0;
      state.assistUntil = 0;
    }
  };

  if (window.RFLBridge) {
    window.RFLBridge.campaigns = window.RFLCampaigns;
    if (typeof window.RFLBridge.linkModules === 'function') window.RFLBridge.linkModules();
  }
})();
