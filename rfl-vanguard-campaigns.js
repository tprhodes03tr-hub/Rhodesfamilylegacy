/**
 * rfl-vanguard-campaigns.js (v3.34 - Globe-First Guard, Detroit Progression,
 * Shootable Helicopters & Lock-On, Grounded Post-Tank Ironclad, Zokito Detonation,
 * Car -> Cycle -> Semi/Rig Progression, Nanobot Repair & New Uploaded Sprite Sheets)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded && window.RFLCampaignsVersion === '3.34') return;
  window.RFLCampaignsLoaded = true;
  window.RFLCampaignsVersion = '3.34';

  const REPO_PAGES_BASE = 'https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/';
  const STANDALONE_SPACEFLEET_URL = 'spacefleet.html';
  const STANDALONE_WAKANSUB_URL = 'wakan-trench.html';
  const COMMAND_DECK_URL = 'Games.html';
  const CYCLE_UNLOCK_KEY = 'rfl_313_cycle_unlock_v1';
  const CYCLE_POINTS_KEY = 'rfl_313_campaign_pts_v1';
  const MERIT_UPGRADES_KEY = 'rfl_merit_craft_upgrades_v1';

  const BEAM_DRAIN_PER_TICK = 14.5;
  const CHAPTER1_TANK_BOSS_LAP = 3;
  const CHAPTER1_TANK_BOSS_KILLS = 3;
  const WAVE_DURATION_MS = 6500;
  const DROID_WAVE_COUNT = 5;
  const ZOKITO_LOW_HULL_THRESHOLD = 32;
  const ZOKITO_RESCUE_COOLDOWN_MS = 12000;
  const NANOBOT_REPAIR_COOLDOWN_MS = 9500;

  const UPLOADED_DETROIT_FILES = {
    pursuitCar: 'Screenshot_20261210_125859_Chrome.png',
    pursuitTruck: 'Screenshot_20261209_224635_Chrome.png',
    arboralTank: '1796936787369.png',
    warHemiSlot: '1796960817572.png',
    tacticalVehicleSheet: '1797278648893.png'
  };

  const UPLOADED_WAKAN_FILES = {
    chronolockSub: 'Screenshot_20261209_145128_Google(2)(1).png',
    dreadHarmonicSub: 'dread-harmonic-sub.png',
    gnawbiteSub: 'gnawbite-sub.png',
    trenchRigHelix: 'symbiote-trench-rig-helix.png',
    miniSubSheet: '1797215592033.png',
    stingraySheet: '1797215607468.png',
    citySheet: '1797215669351.png',
    tier2SubSlot: 'wakan-sub-tier2-helix.png',
    tacticalSubSheet: '1797278632742.png'
  };

  const UPLOADED_FLEET_FILES = {
    chronolockShip: 'chronolock-ship-down.png',
    dreadHarmonicShip: 'Screenshot_20261209_145148_Google(2)(1).png',
    tier2ShipSlot: 'vanguard-starship-tier2-helix.png',
    tacticalFleetSheet: '1797278625478.png'
  };

  const CRAFT_CATALOG = {
    detroit: [
      { tier: 0, id: 'car', label: '313 HELIX CAR', cost: 0, spriteKey: 'marcusCarHelix', sheetRow: 0, sheetCol: 0, w: 78, h: 112, dmgMult: 1.15, speedMult: 1.05, ramArmor: false, desc: 'Woodward Interceptor' },
      { tier: 1, id: 'cycle', label: 'T1: VOLT CYCLE', cost: 3000, spriteKey: 'marcusCycleHelix', sheetRow: 1, sheetCol: 0, w: 70, h: 100, dmgMult: 1.38, speedMult: 1.38, ramArmor: false, desc: 'High-Speed Lane Striker & Buggy' },
      { tier: 2, id: 'semi', label: 'T2: VANGUARD SEMI', cost: 6500, spriteKey: 'marcusHemiHelix', sheetRow: 2, sheetCol: 0, w: 88, h: 124, dmgMult: 1.82, speedMult: 1.16, ramArmor: true, desc: 'Heavy Semi-Rig Juggernaut' }
    ],
    wakan: [
      { tier: 0, id: 'sub_base', label: 'WAKAN SUB T1', cost: 0, spriteKey: 'wakanSub', tierIdx: 0, w: 92, h: 46, dmgMult: 1.15, pressureResist: 1.0, maxFlares: 3, desc: 'Vanguard Trench Sub' },
      { tier: 1, id: 'sub_t1', label: 'T2: TORPEDO HULL', cost: 3000, spriteKey: 'wakanSub', tierIdx: 1, w: 98, h: 50, dmgMult: 1.45, pressureResist: 0.65, maxFlares: 5, desc: 'Reinforced Torpedo & Sonar Sub' },
      { tier: 2, id: 'sub_t2', label: 'T3: ABYSSAL FLAGSUB', cost: 6500, spriteKey: 'wakanSubTier2', tierIdx: 2, w: 104, h: 54, dmgMult: 1.9, pressureResist: 0.35, maxFlares: 6, desc: 'Heavy Brass Trench Flagsub' }
    ],
    fleet: [
      { tier: 0, id: 'ship_base', label: 'STARFLEET T1', cost: 0, spriteKey: 'vanguardStarship', tierIdx: 0, w: 66, h: 74, dmgMult: 1.15, bankSpeed: 28, desc: 'Starfleet Interceptor' },
      { tier: 1, id: 'ship_t1', label: 'T2: RAIL STRIKER', cost: 3000, spriteKey: 'vanguardStarship', tierIdx: 1, w: 74, h: 82, dmgMult: 1.5, bankSpeed: 35, desc: 'Twin Rail-Cannon Striker' },
      { tier: 2, id: 'ship_t2', label: 'T3: SOVEREIGN FLAGSHIP', cost: 6500, spriteKey: 'vanguardStarshipTier2', tierIdx: 2, w: 82, h: 90, dmgMult: 1.95, bankSpeed: 40, desc: 'Heavy Rail-Cannon Flagship' }
    ]
  };

  const CONFIG = {
    detroit: {
      totalLaps: 15,
      cycleUnlockPoints: 3000,
      topDownCarW: 78,
      topDownCarH: 112,
      enemyCarW: 68,
      enemyCarH: 98,
      enemyTruckW: 74,
      enemyTruckH: 106,
      enemyTankW: 98,
      enemyTankH: 122,
      ironcladW: 86,
      ironcladH: 96
    },
    wakan: {
      totalWaves: 15,
      playerSubW: 92,
      playerSubH: 46,
      enemySubW: 136,
      enemySubH: 70,
      safeDepthMeters: 650,
      maxDepthMeters: 1000
    },
    fleet: {
      totalCycles: 5,
      playerShipW: 64,
      playerShipH: 72,
      enemyBossW: 118,
      enemyBossH: 124,
      wingShipW: 42,
      wingShipH: 48
    }
  };

  function loadSavedProgress() {
    let pts = 0;
    let cycleUnlocked = false;
    let upgrades = {
      detroit: { maxTier: 0, activeTier: 0 },
      wakan: { maxTier: 0, activeTier: 0 },
      fleet: { maxTier: 0, activeTier: 0 }
    };
    try {
      pts = Math.max(0, Number(localStorage.getItem(CYCLE_POINTS_KEY) || 0));
      cycleUnlocked = localStorage.getItem(CYCLE_UNLOCK_KEY) === '1' || pts >= CONFIG.detroit.cycleUnlockPoints;
      const raw = localStorage.getItem(MERIT_UPGRADES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        ['detroit', 'wakan', 'fleet'].forEach(function (sec) {
          if (parsed && parsed[sec]) {
            upgrades[sec].maxTier = Math.max(0, Math.min(2, Number(parsed[sec].maxTier || 0)));
            upgrades[sec].activeTier = Math.max(0, Math.min(upgrades[sec].maxTier, Number(parsed[sec].activeTier || 0)));
          }
        });
      }
      if (cycleUnlocked && upgrades.detroit.maxTier < 1) upgrades.detroit.maxTier = 1;
    } catch (_) {}
    return { pts: pts, unlocked: cycleUnlocked, upgrades: upgrades };
  }

  function saveProgress(pts, unlocked, upgrades) {
    try {
      localStorage.setItem(CYCLE_POINTS_KEY, String(Math.max(0, Math.round(pts))));
      if (unlocked) localStorage.setItem(CYCLE_UNLOCK_KEY, '1');
      if (upgrades) localStorage.setItem(MERIT_UPGRADES_KEY, JSON.stringify(upgrades));
    } catch (_) {}
  }

  const savedProg = loadSavedProgress();

  const state = {
    enabled: true,
    globeFirstBoot: true,
    userSelectedSector: false,
    activeSector: null,
    perspective: 'top-down',
    detroitLap: 1,
    detroitLaneIdx: 1,
    prevDetroitLaneIdx: 1,
    pursuitKills: 0,
    roadScrollY: 0,
    marcusOrbs: [],
    streetDroids: [],
    helicopters: [],
    lastHeliSpawnAt: 0,
    lockedTarget: null,
    lastDroidSpawnAt: 0,
    lastOrbSpawnAt: 0,
    lastSteerStepAt: 0,
    lastBoxShakeAt: 0,
    shakeUntil: 0,
    shakeMag: 0,
    domeRoarUntil: 0,
    recoilUntil: 0,
    recoilOffsetY: 0,
    detonationWaveUntil: 0,
    detonationRadius: 0,
    nanobotRepairUntil: 0,
    lastNanobotRepairAt: 0,
    vehicleStageAnnounced: { cycle: false, semi: false },
    campaignPoints: savedProg.pts,
    cycleUnlocked: savedProg.unlocked,
    craftUpgrades: savedProg.upgrades,
    assistUntil: 0,
    assistCooldownUntil: 0,
    zokitoRescueCooldownUntil: 0,
    fleetTrinitySurge: false,
    trinityBeamUntil: 0,
    turboUntil: 0,
    playerHull: 100,
    currentCarX: null,
    currentCarY: null,
    enemyCar: {
      x: null,
      y: null,
      vx: 0,
      vy: 0,
      laneIdx: 2,
      targetLaneIdx: 2,
      aiMode: 'stalk',
      modeUntil: 0,
      hp: 85,
      maxHp: 85,
      respawnAt: 0,
      lastShotAt: 0
    },
    enemyTruck: {
      x: null,
      y: null,
      vx: 0,
      vy: 0,
      laneIdx: 0,
      nextLaneShiftAt: 0,
      hp: 120,
      maxHp: 120,
      respawnAt: 0,
      lastShotAt: 0
    },
    enemyTank: { x: null, y: null, hp: 220, maxHp: 220, active: false, defeated: false, lastShotAt: 0 },
    ironclad: {
      x: null,
      y: null,
      vx: 0,
      hp: 280,
      maxHp: 280,
      active: false,
      defeated: false,
      announced: false,
      stridePhase: 0,
      nextAttackAt: 0,
      lastShotAt: 0
    },
    lastPlayerShotAt: 0,
    playerShots: [],
    tankBossAnnounced: false,
    fleetBankOffsetPx: 0,
    wakanSubTargetY: null,
    wakanDepthMeters: 200,
    wakanHullIntegrity: 100,
    lastPressureTickAt: 0,
    wakanFlares: 3,
    domeUntil: 0,
    domeAbsorbedHits: 0,
    fleetPhase: 'boss',
    fleetWaveUntil: 0,
    activeFleetBossIdx: 0,
    fleetChaptersCleared: 0,
    wakanPhase: 'rigs',
    wakanWaveUntil: 0,
    activeWakanBossIdx: 0,
    wakanChaptersCleared: 0,
    drillRigs: [],
    bossHp: 140,
    bossMaxHp: 140,
    bossShield: 24,
    bossMaxShield: 24,
    bossPower: 100,
    wakanBossHp: 120,
    wakanBossMaxHp: 120,
    lastDrainAt: 0,
    lastEnemyFireAt: 0,
    lastWakanFireAt: 0,
    enemyProjectiles: [],
    droids: [],
    beams: [],
    popups: [],
    sparks: [],
    sprites: {},
    domHooksAttached: false
  };

  function syncCampaignWallet(pts, ore) {
    const p = Math.max(0, Math.round(Number(pts || 0)));
    const o = Math.max(0, Math.round(Number(ore || 0)));
    state.campaignPoints = Math.max(0, state.campaignPoints + p);
    saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades);
    try {
      if (window.RFLBridge && typeof window.RFLBridge.syncWallet === 'function') {
        window.RFLBridge.syncWallet(p, o, p);
      } else if (window.RFLBridge && typeof window.RFLBridge.addPoints === 'function') {
        window.RFLBridge.addPoints(p);
      }
    } catch (_) {}
  }

  function stepDetroitLane(delta) {
    const now = Date.now();
    if (now - state.lastSteerStepAt < 105) return;
    state.lastSteerStepAt = now;
    state.detroitLaneIdx = Math.max(0, Math.min(2, state.detroitLaneIdx + delta));
  }

  function getRootPrefixSafe() {
    return (window.RFLBridge && typeof window.RFLBridge.getRootPrefix === 'function')
      ? (window.RFLBridge.getRootPrefix() || './')
      : './';
  }

  function isStandaloneSpacefleetPage() {
    if (window.__RFL_STANDALONE_SPACEFLEET__ === true) return true;
    const p = ((window.location && window.location.pathname) || '').toLowerCase();
    return p.indexOf('spacefleet') !== -1;
  }

  function isStandaloneWakansubPage() {
    if (window.__RFL_STANDALONE_WAKANSUB__ === true) return true;
    const p = ((window.location && window.location.pathname) || '').toLowerCase();
    if (
      p.indexOf('wakansub') !== -1 ||
      p.indexOf('wakan-trench') !== -1 ||
      p.indexOf('wakan-sub') !== -1 ||
      p.indexOf('wakanda') !== -1
    ) {
      return true;
    }
    try {
      if (typeof document !== 'undefined' && document.getElementById('subCanvas')) {
        return true;
      }
    } catch (_) {}
    return false;
  }

  function isCommandDeckPage() {
    if (isStandaloneWakansubPage() || isStandaloneSpacefleetPage()) return false;
    const p = ((window.location && window.location.pathname) || '').toLowerCase();
    return p.indexOf('games.html') !== -1 || p === '/' || p.endsWith('/');
  }

  function resolveSpacefleetUrl() {
    return getRootPrefixSafe() + STANDALONE_SPACEFLEET_URL;
  }

  function resolveWakansubUrl() {
    return getRootPrefixSafe() + STANDALONE_WAKANSUB_URL;
  }

  function hideWakanOverlaysOnGlobe() {
    if (typeof document === 'undefined' || isStandaloneWakansubPage()) return;
    try {
      if (!state.userSelectedSector && state.activeSector !== 'wakan') {
        if (window.RFLWakanSub && typeof window.RFLWakanSub.stop === 'function') {
          window.RFLWakanSub.stop();
        }
        const candidates = document.querySelectorAll('[id*="wakan" i], [data-sector="wakan"], [data-mode="wakan"], .sub-container');
        candidates.forEach(function (el) {
          if (el.id === 'subCanvas') return;
          const hasGlobe = el.querySelector && el.querySelector('#globeCanvas, [id*="globe" i]');
          if (hasGlobe) return;
          el.classList.add('hidden');
        });
      }
    } catch (_) {}
  }

  function openCommandDeck(ev) {
    if (ev) {
      if (typeof ev.preventDefault === 'function') ev.preventDefault();
      if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
    }
    state.globeFirstBoot = true;
    state.userSelectedSector = false;
    state.activeSector = null;
    state.fleetTrinitySurge = false;
    state.trinityBeamUntil = 0;
    try {
      if (window.location && window.location.hash && window.location.hash.toLowerCase().indexOf('wakan') !== -1) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } catch (_) {}
    hideWakanOverlaysOnGlobe();
    saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades);
    if (isCommandDeckPage()) return true;
    if (window.RFLBridge && typeof window.RFLBridge.navigateHubRoute === 'function') {
      window.RFLBridge.navigateHubRoute(COMMAND_DECK_URL);
    } else {
      window.location.href = getRootPrefixSafe() + COMMAND_DECK_URL;
    }
    return true;
  }

  function launchStandaloneSpacefleet(ev) {
    if (isStandaloneSpacefleetPage()) return false;
    if (ev) {
      if (typeof ev.preventDefault === 'function') ev.preventDefault();
      if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
    }
    state.globeFirstBoot = false;
    state.userSelectedSector = true;
    state.activeSector = 'fleet';
    saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades);
    window.location.href = resolveSpacefleetUrl();
    return true;
  }

  function launchStandaloneWakansub(ev) {
    if (isStandaloneWakansubPage()) return false;
    if (ev) {
      if (typeof ev.preventDefault === 'function') ev.preventDefault();
      if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
    }
    state.globeFirstBoot = false;
    state.userSelectedSector = true;
    state.activeSector = 'wakan';
    saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades);
    window.location.href = resolveWakansubUrl();
    return true;
  }

  function isSpaceFleetTriggerText(rawText) {
    const t = (rawText || '').toLowerCase().trim();
    return (
      t.indexOf('space fleet') !== -1 ||
      t.indexOf('starfleet') !== -1 ||
      t.indexOf('orbital relay') !== -1 ||
      t.indexOf('3. fleet') !== -1 ||
      t === 'fleet'
    );
  }

  function isWakanSubTriggerText(rawText) {
    const t = (rawText || '').toLowerCase().trim();
    return (
      t.indexOf('2. wakan sub') !== -1 ||
      t.indexOf('wakan trench') !== -1 ||
      t.indexOf('wakan sub') !== -1 ||
      t.indexOf('trench sub') !== -1 ||
      t.indexOf('abyssal drill') !== -1 ||
      t === 'wakan sub'
    );
  }

  function isCommandDeckTriggerText(rawText) {
    const t = (rawText || '').toLowerCase().trim();
    return (
      t.indexOf('← deck') !== -1 ||
      t.indexOf('← hub') !== -1 ||
      t.indexOf('command deck') !== -1 ||
      t.indexOf('marrow matrix') !== -1 ||
      t.indexOf('merodechs') !== -1
    );
  }

  function triggerScreenShake(durationMs, magnitude, now) {
    const ts = now || Date.now();
    state.shakeUntil = Math.max(state.shakeUntil, ts + (durationMs || 320));
    state.shakeMag = Math.max(state.shakeMag, magnitude || 4.5);
  }

  function applyCanvasShake(ctx, now) {
    const ts = now || Date.now();
    if (ts >= state.shakeUntil) {
      state.shakeMag = 0;
      return;
    }
    const rem = Math.max(0.15, (state.shakeUntil - ts) / 450);
    const mag = state.shakeMag * Math.min(1, rem);
    const dx = (Math.random() * 2 - 1) * mag;
    const dy = (Math.random() * 2 - 1) * mag;
    ctx.translate(dx, dy);
  }

  function isHubOrDossierPage() {
    if (isStandaloneWakansubPage() || isStandaloneSpacefleetPage()) return false;
    const txt = ((document.body && document.body.innerText) || '').toUpperCase();
    return txt.indexOf('VANGUARD DOSSIER') !== -1 || txt.indexOf('LAUNCH SECTOR') !== -1;
  }

  function isCommandDeckHubVisible() {
    if (isStandaloneWakansubPage() || isStandaloneSpacefleetPage()) return false;
    if (state.userSelectedSector) return false;
    if (isCommandDeckPage()) return true;
    const txt = ((document.body && document.body.innerText) || '').toUpperCase();
    return (
      txt.indexOf('GLOBAL COMMAND DECK') !== -1 ||
      txt.indexOf('MARROW GLOBE NEXUS') !== -1 ||
      txt.indexOf('MOTHER LUETTA ORDERS') !== -1
    );
  }

  function getActiveCraftSpec(sectorKey) {
    const sec = sectorKey || state.activeSector || 'detroit';
    const list = CRAFT_CATALOG[sec] || CRAFT_CATALOG.detroit;
    const upg = state.craftUpgrades[sec] || { maxTier: 0, activeTier: 0 };
    return list[Math.min(list.length - 1, Math.max(0, upg.activeTier || 0))];
  }

  function advanceDetroitVehicleProgression(lap, kills, now) {
    const detUpg = state.craftUpgrades.detroit;
    if (!detUpg) return;
    if (!state.vehicleStageAnnounced.cycle && (lap >= 2 || kills >= 2)) {
      state.vehicleStageAnnounced.cycle = true;
      detUpg.maxTier = Math.max(detUpg.maxTier, 1);
      detUpg.activeTier = 1;
      saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades);
      addPopup(state.currentCarX || 180, (state.currentCarY || 180) - 42, '🏍 VOLT CYCLE & ASSAULT RIG ENGAGED!', '#38bdf8');
    }
    if (!state.vehicleStageAnnounced.semi && (lap >= 3 || state.enemyTank.defeated)) {
      state.vehicleStageAnnounced.semi = true;
      detUpg.maxTier = Math.max(detUpg.maxTier, 2);
      detUpg.activeTier = 2;
      saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades);
      addPopup(state.currentCarX || 180, (state.currentCarY || 180) - 42, '🚛 VANGUARD SEMI COMMAND RIG ENGAGED!', '#fde047');
    }
  }

  function triggerNanobotCarRepair(now, px, py, amount) {
    const ts = now || Date.now();
    if (ts - state.lastNanobotRepairAt < NANOBOT_REPAIR_COOLDOWN_MS) return false;
    state.lastNanobotRepairAt = ts;
    state.nanobotRepairUntil = ts + 2200;
    const heal = amount || 34;
    state.playerHull = Math.min(100, state.playerHull + heal);
    const rx = typeof px === 'number' ? px : (state.currentCarX || 180);
    const ry = typeof py === 'number' ? py : (state.currentCarY || 180);
    addSparks(rx, ry, '#34d399', 14);
    addPopup(rx, ry - 34, '🤖 NANOBOTS REPAIRED +' + heal + ' HULL', '#34d399');
    return true;
  }

  function resetDetroitCarReadyForNextRound(px, py, now) {
    const ts = now || Date.now();
    state.recoilUntil = 0;
    state.recoilOffsetY = 0;
    state.detonationWaveUntil = 0;
    state.detonationRadius = 0;
    state.playerHull = Math.max(state.playerHull, 85);
    triggerNanobotCarRepair(ts, px, py, 20);
    addPopup(px || 180, (py || 180) - 46, '⚡ 313 CAR LOCKED & WAITING FOR NEXT WAVE', '#38bdf8');
  }

  function getSpriteCandidates(fileName) {
    const prefix = getRootPrefixSafe();
    return Array.from(new Set([
      fileName,
      './' + fileName,
      prefix + fileName,
      prefix + 'assets/' + fileName,
      '../' + fileName,
      REPO_PAGES_BASE + fileName
    ]));
  }

  function loadSprite(key, primaryFile, fallbackFile) {
    if (state.sprites[key] && !state.sprites[key]._rflFailed) return state.sprites[key];
    const candidates = getSpriteCandidates(primaryFile);
    if (fallbackFile) candidates.push.apply(candidates, getSpriteCandidates(fallbackFile));
    const img = new Image();
    img.crossOrigin = 'anonymous';
    let idx = 0;
    img.onload = function () { img._rflReady = true; img._rflFailed = false; };
    img.onerror = function () {
      idx += 1;
      if (idx < candidates.length) {
        img.src = candidates[idx];
      } else if (img.crossOrigin) {
        img.crossOrigin = null;
        idx = 0;
        img.src = candidates[0];
      } else {
        img._rflFailed = true;
      }
    };
    img.src = candidates[0];
    state.sprites[key] = img;
    return img;
  }

  function preloadCampaignSprites() {
    loadSprite('marcusCarHelix', 'marcus-prime-313-helix.png', UPLOADED_DETROIT_FILES.warHemiSlot);
    loadSprite('marcusCycleHelix', 'marcus-prime-313-cycle-helix.png', '25749.png');
    loadSprite('marcusHemiHelix', UPLOADED_DETROIT_FILES.warHemiSlot, 'marcus-prime-313-helix.png');
    loadSprite('detroitTacticalSheet', UPLOADED_DETROIT_FILES.tacticalVehicleSheet, UPLOADED_DETROIT_FILES.warHemiSlot);
    loadSprite('zokitoAssist', 'zokito-star-interceptor-helix.png', '25776.jpg');

    loadSprite('ouroborosCar', UPLOADED_DETROIT_FILES.pursuitCar, 'ouroboros-car-rear.png');
    loadSprite('ouroborosTruck', UPLOADED_DETROIT_FILES.pursuitTruck, 'ouroboros-truck-front.png');
    loadSprite('ouroborosTank', UPLOADED_DETROIT_FILES.arboralTank, 'ouroboros-tank-front.png');

    loadSprite('wakanSub', 'wakan-sub-side-helix.png', '25771.png');
    loadSprite('wakanSubTier2', UPLOADED_WAKAN_FILES.tier2SubSlot, 'wakan-sub-side-helix.png');
    loadSprite('wakanTacticalSheet', UPLOADED_WAKAN_FILES.tacticalSubSheet, 'wakan-sub-side-helix.png');
    loadSprite('wakanChronolockSub', UPLOADED_WAKAN_FILES.chronolockSub, 'chronolock-ship-side.png');
    loadSprite('wakanDreadSub', UPLOADED_WAKAN_FILES.dreadHarmonicSub, 'gnawbite-sub.png');
    loadSprite('wakanRigHelix', UPLOADED_WAKAN_FILES.trenchRigHelix, 'wakan-sub-side-helix.png');
    loadSprite('wakanMiniSubs', UPLOADED_WAKAN_FILES.miniSubSheet, 'wakan-sub-side-helix.png');
    loadSprite('wakanStingrays', UPLOADED_WAKAN_FILES.stingraySheet, UPLOADED_WAKAN_FILES.dreadHarmonicSub);
    loadSprite('wakanCities', UPLOADED_WAKAN_FILES.citySheet, 'wakan-sub-side-helix.png');

    loadSprite('vanguardStarship', 'vanguard-starship-top-helix.png', '1796360523044.png');
    loadSprite('vanguardStarshipTier2', UPLOADED_FLEET_FILES.tier2ShipSlot, 'vanguard-starship-top-helix.png');
    loadSprite('vanguardFleetSheet', UPLOADED_FLEET_FILES.tacticalFleetSheet, 'vanguard-starship-top-helix.png');
    loadSprite('chronolockShip', UPLOADED_FLEET_FILES.chronolockShip, 'Screenshot_20261209_145148_Google(3)(1).png');
    loadSprite('dreadHarmonicShip', UPLOADED_FLEET_FILES.dreadHarmonicShip, 'Screenshot_20261209_145148_Google(2)(1).png');
  }

  function isSpriteReady(spr) {
    return Boolean(spr && spr.complete && spr.naturalWidth > 0 && !spr._rflFailed);
  }

  function inferSectorFromCanvas(ctx, opts) {
    if (isHubOrDossierPage() || isCommandDeckHubVisible()) return null;
    if (opts && opts.sector) return opts.sector;
    if (!state.userSelectedSector && !isStandaloneWakansubPage() && !isStandaloneSpacefleetPage()) return null;
    const id = (ctx && ctx.canvas && ctx.canvas.id) || '';
    if (id === 'subCanvas') return state.userSelectedSector || isStandaloneWakansubPage() ? 'wakan' : null;
    if (id === 'spaceCanvas' || id === 'fleetCanvas') return 'fleet';
    if (id === 'runnerCanvas') return 'detroit';
    return null;
  }

  function addPopup(x, y, text, color) {
    state.popups.push({ x, y, vy: -1.1, text, color: color || '#fde047', alpha: 1 });
  }

  function addSparks(x, y, color, count) {
    const n = count || 8;
    for (let i = 0; i < n; i++) {
      const ang = (Math.PI * 2 * i) / n + Math.random() * 0.5;
      const spd = 1.4 + Math.random() * 2.6;
      state.sparks.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1,
        color: color || '#fbbf24'
      });
    }
  }

  function drawVehicleSprite(ctx, x, y, w, h, spr, fallbackKind, sheetSpec) {
    if (sheetSpec && isSpriteReady(sheetSpec.sheet)) {
      const cols = sheetSpec.cols || 3;
      const rows = sheetSpec.rows || 1;
      const c = Math.max(0, Math.min(cols - 1, sheetSpec.col || 0));
      const r = Math.max(0, Math.min(rows - 1, sheetSpec.row || 0));
      const sw = sheetSpec.sheet.naturalWidth / cols;
      const sh = sheetSpec.sheet.naturalHeight / rows;
      ctx.save();
      ctx.translate(x, y);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(sheetSpec.sheet, c * sw, r * sh, sw, sh, -w * 0.5, -h * 0.5, w, h);
      ctx.restore();
      return true;
    }

    if (isSpriteReady(spr)) {
      ctx.save();
      ctx.translate(x, y);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(spr, -w * 0.5, -h * 0.5, w, h);
      ctx.restore();
      return true;
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = fallbackKind === 'tank' ? '#14532d' : '#1e293b';
    ctx.strokeStyle = fallbackKind === 'tank' ? '#4ade80' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return true;
  }

  function drawGroundedIronclad(ctx, iron, now) {
    if (!iron || !iron.active || iron.defeated || iron.x === null || iron.y === null) return;
    const stepBob = Math.abs(Math.sin(now * 0.008 + iron.stridePhase)) * 5;
    const w = CONFIG.detroit.ironcladW;
    const h = CONFIG.detroit.ironcladH;
    const drawY = iron.y - stepBob;

    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.beginPath();
    ctx.ellipse(iron.x, iron.y + h * 0.44, w * 0.56, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(iron.x, drawY);
    ctx.fillStyle = '#573b24';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-w * 0.36, -h * 0.42, w * 0.72, h * 0.66, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#785232';
    ctx.fillRect(-w * 0.48, -h * 0.36, w * 0.22, h * 0.30);
    ctx.fillRect(w * 0.26, -h * 0.36, w * 0.22, h * 0.30);

    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-w * 0.16, -h * 0.24, w * 0.32, 6);

    const legShift = Math.sin(now * 0.008 + iron.stridePhase) * 6;
    ctx.fillStyle = '#3f2c1c';
    ctx.fillRect(-w * 0.26, h * 0.20 + legShift * 0.4, w * 0.20, h * 0.24);
    ctx.fillRect(w * 0.06, h * 0.20 - legShift * 0.4, w * 0.20, h * 0.24);
    ctx.restore();

    drawBossHealthBar(ctx, iron.x, drawY - h * 0.5 - 12, 86, iron.hp, iron.maxHp, 'IRONCLAD (GROUNDED)', '#f59e0b');
  }

  function updateAndDrawHelicopters(ctx, width, height, px, py, now) {
    if (now - state.lastHeliSpawnAt > 2600 && state.helicopters.length < 2) {
      state.lastHeliSpawnAt = now;
      const hx = 56 + Math.random() * Math.max(80, width - 112);
      const hy = 34 + Math.random() * Math.max(24, Math.min(82, height * 0.24));
      state.helicopters.push({
        x: hx,
        baseX: hx,
        y: hy,
        hp: 55,
        maxHp: 55,
        phase: Math.random() * Math.PI * 2,
        lastShotAt: now + 700
      });
    }

    let bestTarget = null;
    let bestDist = Infinity;

    for (let i = state.helicopters.length - 1; i >= 0; i--) {
      const h = state.helicopters[i];
      h.x = h.baseX + Math.sin(now * 0.0024 + h.phase) * 44;
      h.x = Math.max(36, Math.min(width - 36, h.x));

      const d = Math.hypot(h.x - px, h.y - py);
      if (d < bestDist) {
        bestDist = d;
        bestTarget = h;
      }

      if (now - h.lastShotAt > 1750) {
        h.lastShotAt = now;
        emitEnemyProjectile(h.x, h.y + 14, px, py, '#f43f5e', 7);
      }

      ctx.save();
      ctx.translate(h.x, h.y);
      const rotorW = 22 + Math.abs(Math.sin(now * 0.035 + h.phase)) * 18;
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-rotorW, -14);
      ctx.lineTo(rotorW, -14);
      ctx.stroke();

      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ef4444';
      ctx.fillRect(16, -2.5, 14, 5);
      ctx.restore();

      drawBossHealthBar(ctx, h.x, h.y - 24, 42, h.hp, h.maxHp, 'CHOPPER', '#f43f5e');
    }

    state.lockedTarget = bestTarget;

    if (bestTarget) {
      ctx.save();
      ctx.translate(bestTarget.x, bestTarget.y);
      const pulse = 1 + Math.sin(now * 0.02) * 0.1;
      const r = 24 * pulse;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r - 5, 0); ctx.lineTo(-r + 4, 0);
      ctx.moveTo(r - 4, 0); ctx.lineTo(r + 5, 0);
      ctx.moveTo(0, -r - 5); ctx.lineTo(0, -r + 4);
      ctx.moveTo(0, r - 4); ctx.lineTo(0, r + 5);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawKineticDomeOverlay(ctx, x, y, radius, absorbedCount, now) {
    const roarActive = now < state.domeRoarUntil;
    if (typeof x !== 'number' || typeof y !== 'number' || (now >= state.domeUntil && !roarActive)) {
      window.__RFL_CAMPAIGN_DOME_ACTIVE = false;
      return;
    }
    window.__RFL_CAMPAIGN_DOME_ACTIVE = true;
    const pulse = 1 + Math.sin(now * 0.018) * (roarActive ? 0.14 : 0.04);
    const r = (radius || 50) * (roarActive ? 1.24 : 1) * pulse;
    ctx.save();
    ctx.strokeStyle = roarActive || absorbedCount > 0 ? '#fde047' : '#38bdf8';
    ctx.fillStyle = roarActive ? 'rgba(251, 146, 60, 0.22)' : (absorbedCount > 0 ? 'rgba(250, 204, 21, 0.16)' : 'rgba(56, 189, 248, 0.13)');
    ctx.lineWidth = roarActive || absorbedCount > 0 ? 3.5 : 2.4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (roarActive) {
      ctx.font = '900 8.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.fillText('🔥 DOME ROAR!', x, y - r - 6);
    } else if (absorbedCount > 0) {
      ctx.font = '900 8px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef08a';
      ctx.fillText('DOME x' + absorbedCount, x, y - r - 5);
    }
    ctx.restore();
  }

  function drawBossHealthBar(ctx, x, y, w, hp, maxHp, label, accentColor, shieldPct) {
    const pct = Math.max(0, Math.min(1, (hp || 0) / (maxHp || 100)));
    const barW = Math.max(64, w);
    const barH = 5.5;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(x - barW * 0.5, y, barW, barH);
    ctx.fillStyle = accentColor || '#f43f5e';
    ctx.fillRect(x - barW * 0.5, y, barW * pct, barH);
    if (typeof shieldPct === 'number' && shieldPct > 0) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.fillRect(x - barW * 0.5, y - 2.5, barW * Math.min(1, shieldPct), 2);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - barW * 0.5, y, barW, barH);
    if (label) {
      ctx.font = '800 7.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef08a';
      ctx.fillText(label, x, y - 3);
    }
    ctx.restore();
  }

  function drawWoodwardAvenueStreet(ctx, width, height, roadLeft, roadRight, laneCount, turboActive, now) {
    const speed = turboActive ? 14.5 : 5.8;
    state.roadScrollY = (state.roadScrollY + speed) % 80;

    ctx.save();
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, roadLeft, height);
    ctx.fillRect(roadRight, 0, width - roadRight, height);

    const blockStep = 80;
    for (let y = -blockStep + state.roadScrollY; y < height + blockStep; y += blockStep) {
      if (roadLeft > 18) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.fillRect(4, y + 6, roadLeft - 10, 54);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.24)';
        ctx.fillRect(8, y + 14, Math.max(4, roadLeft - 20), 4);
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(roadLeft - 4, y + 8, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (width - roadRight > 18) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.fillRect(roadRight + 6, y + 22, width - roadRight - 10, 54);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.24)';
        ctx.fillRect(roadRight + 10, y + 30, Math.max(4, width - roadRight - 20), 4);
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(roadRight + 4, y + 24, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const roadW = roadRight - roadLeft;
    const grad = ctx.createLinearGradient(roadLeft, 0, roadRight, 0);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.5, '#162033');
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(roadLeft, 0, roadW, height);

    ctx.strokeStyle = turboActive ? 'rgba(250, 204, 21, 0.24)' : 'rgba(148, 163, 184, 0.09)';
    ctx.lineWidth = turboActive ? 1.5 : 1;
    for (let g = 1; g <= 4; g++) {
      const gx = roadLeft + (roadW * g) / 5;
      for (let gy = -40 + (state.roadScrollY * 1.6) % 40; gy < height; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx, gy + (turboActive ? 26 : 12));
        ctx.stroke();
      }
    }

    ctx.strokeStyle = turboActive ? 'rgba(56, 189, 248, 0.72)' : 'rgba(148, 163, 184, 0.44)';
    ctx.lineWidth = 2;
    ctx.setLineDash([22, 22]);
    ctx.lineDashOffset = -state.roadScrollY;
    for (let l = 1; l < laneCount; l++) {
      const lx = roadLeft + (roadW / laneCount) * l;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, height);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const pulse = 0.8 + Math.sin(now * 0.01) * 0.16;
    ctx.strokeStyle = turboActive ? 'rgba(250, 204, 21, ' + pulse + ')' : 'rgba(56, 189, 248, ' + pulse + ')';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(roadLeft, 0);
    ctx.lineTo(roadLeft, height);
    ctx.moveTo(roadRight, 0);
    ctx.lineTo(roadRight, height);
    ctx.stroke();

    ctx.restore();
  }

  function drawTrinitySolarHelixBeam(ctx, x, yBottom, yTop, now) {
    const steps = 28;
    const amp = 13 + Math.sin(now * 0.03) * 2.5;
    const phase = now * 0.02;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    ctx.strokeStyle = 'rgba(251, 146, 60, 0.38)';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(x, yBottom);
    ctx.lineTo(x, yTop);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(254, 240, 138, 0.98)';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(x, yBottom);
    ctx.lineTo(x, yTop);
    ctx.stroke();

    [-1, 1].forEach(function (strand) {
      ctx.strokeStyle = strand > 0 ? 'rgba(56, 189, 248, 0.96)' : 'rgba(244, 114, 182, 0.96)';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const py = yBottom + (yTop - yBottom) * t;
        const px = x + Math.sin(t * Math.PI * 6 + phase) * amp * strand;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    });

    for (let s = 0; s < 8; s++) {
      const ang = (Math.PI * 2 * s) / 8 + now * 0.01;
      const rad = 10 + ((now * 0.05 + s * 6) % 24);
      ctx.fillStyle = s % 2 === 0 ? '#fef08a' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(x + Math.cos(ang) * rad, yTop + 16 + Math.sin(ang) * rad, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function spawnDroidWave(width) {
    state.droids = [];
    const cols = DROID_WAVE_COUNT;
    const span = Math.max(120, width - 90);
    for (let i = 0; i < cols; i++) {
      state.droids.push({
        baseX: 45 + (span / Math.max(1, cols - 1)) * i,
        x: 45 + (span / Math.max(1, cols - 1)) * i,
        y: 44 + (i % 2) * 22,
        phase: i * 0.8,
        hp: 25
      });
    }
  }

  function initDrillRigs(width, height) {
    const cols = 3;
    const margin = Math.max(82, Math.floor(width * 0.28));
    const span = Math.max(120, width - margin - 46);
    const floorY = Math.max(145, Math.round(height - 54));
    state.drillRigs = [];
    for (let i = 0; i < cols; i++) {
      state.drillRigs.push({
        id: i + 1,
        x: margin + (span / (cols - 1)) * i,
        y: floorY - (i % 2 === 0 ? 14 : 26),
        hp: 75,
        maxHp: 75,
        destroyed: false
      });
    }
  }

  function advanceFleetBossSequence(beamX, width, height, now) {
    state.activeFleetBossIdx = (state.activeFleetBossIdx + 1) % 2;
    state.bossHp = state.bossMaxHp;
    state.bossShield = state.bossMaxShield;
    state.bossPower = 100;
    state.fleetChaptersCleared += 1;
    state.fleetPhase = 'wave';
    state.fleetWaveUntil = (now || Date.now()) + WAVE_DURATION_MS;
    spawnDroidWave(width || 360);
    syncCampaignWallet(800, 20);
    const nextName = state.activeFleetBossIdx === 0 ? 'CHRONO-LOCK' : 'DREAD HARMONIC';
    addPopup(beamX, 46, '💥 BOSS DESTROYED! CH.' + (state.fleetChaptersCleared + 1) + ' • ' + nextName + ' NEXT!', '#4ade80');
  }

  function advanceWakanBossSequence(x, width, height, now) {
    state.activeWakanBossIdx = (state.activeWakanBossIdx + 1) % 2;
    state.wakanBossHp = state.wakanBossMaxHp;
    state.wakanChaptersCleared += 1;
    state.wakanPhase = 'rigs';
    state.wakanWaveUntil = (now || Date.now()) + WAVE_DURATION_MS;
    initDrillRigs(width || 360, height || 260);
    syncCampaignWallet(800, 20);
    const nextSub = state.activeWakanBossIdx === 0 ? 'CHRONO-LOCK SUB' : 'DREAD HARMONIC SUB';
    addPopup(x, 42, '💥 SECTOR CLEARED! ' + nextSub + ' DEFENDING NEXT RIGS!', '#38bdf8');
  }

  function emitEnemyProjectile(fromX, fromY, toX, toY, color, dmg) {
    const dx = (toX || fromX) - fromX;
    const dy = (toY || (fromY + 120)) - fromY;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const speed = 3.2;
    state.enemyProjectiles.push({
      x: fromX,
      y: fromY,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      dmg: dmg || 7,
      color: color || '#fb7185',
      life: 170
    });
  }

  function launchDomeCounterMissiles(px, py, count, homingTarget) {
    const num = Math.max(1, Math.min(4, count || 2));
    for (let i = 0; i < num; i++) {
      const spread = (i - (num - 1) * 0.5) * 1.4;
      state.playerShots.push({
        x: px + spread * 6,
        y: py - 18,
        vx: spread,
        vy: -8.8,
        dmg: 46,
        missile: true,
        homing: Boolean(homingTarget),
        life: 85
      });
    }
  }

  function knockBackAttackersFromDome(px, py) {
    const shoveRadius = 88;
    const now = Date.now();
    if (state.enemyCar.x !== null && state.enemyCar.y !== null) {
      const dx = state.enemyCar.x - px;
      const dy = state.enemyCar.y - py;
      const dist = Math.hypot(dx, dy);
      if (dist < shoveRadius + 46) {
        const pushDir = dx >= 0 ? 1 : -1;
        state.enemyCar.vx += pushDir * 11.5;
        state.enemyCar.vy += 5.5;
        state.enemyCar.hp = Math.max(0, state.enemyCar.hp - 36);
        state.enemyCar.laneIdx = pushDir > 0
          ? Math.min(2, state.detroitLaneIdx + 1)
          : Math.max(0, state.detroitLaneIdx - 1);
        state.enemyCar.targetLaneIdx = state.enemyCar.laneIdx;
        state.enemyCar.aiMode = 'stalk';
        state.enemyCar.modeUntil = now + 2400;
        triggerScreenShake(280, 4.5, now);
        addSparks(state.enemyCar.x, state.enemyCar.y, '#38bdf8', 10);
        addPopup(state.enemyCar.x, state.enemyCar.y - 22, '⚡ SHOVED OUT (-36)!', '#38bdf8');
      }
    }
    if (state.enemyTruck.x !== null && state.enemyTruck.y !== null) {
      const dx2 = state.enemyTruck.x - px;
      const dy2 = state.enemyTruck.y - py;
      const dist2 = Math.hypot(dx2, dy2);
      if (dist2 < shoveRadius + 50) {
        const pushDir2 = dx2 >= 0 ? 1 : -1;
        state.enemyTruck.vx += pushDir2 * 10.5;
        state.enemyTruck.vy -= 4.8;
        state.enemyTruck.hp = Math.max(0, state.enemyTruck.hp - 38);
        state.enemyTruck.laneIdx = pushDir2 > 0
          ? Math.min(2, state.detroitLaneIdx + 1)
          : Math.max(0, state.detroitLaneIdx - 1);
        triggerScreenShake(300, 5, now);
        addSparks(state.enemyTruck.x, state.enemyTruck.y, '#fde047', 10);
        addPopup(state.enemyTruck.x, state.enemyTruck.y - 22, '⚡ TRUCK SHOVED (-38)!', '#fde047');
      }
    }
    for (let d = 0; d < state.droids.length; d++) {
      const dr = state.droids[d];
      const ddx = dr.x - px;
      const ddy = dr.y - py;
      if (Math.hypot(ddx, ddy) < shoveRadius + 26) {
        dr.x += ddx >= 0 ? 22 : -22;
        dr.y -= 16;
      }
    }
  }

  function deployZokitoLowHullRescue(now, px, py) {
    const ts = now || Date.now();
    if (ts < state.zokitoRescueCooldownUntil) return false;
    state.zokitoRescueCooldownUntil = ts + ZOKITO_RESCUE_COOLDOWN_MS;
    state.assistUntil = Math.max(state.assistUntil, ts + 4800);
    state.domeUntil = Math.max(state.domeUntil, ts + 2600);
    state.recoilUntil = ts + 950;
    state.recoilOffsetY = 26;
    state.detonationWaveUntil = ts + 850;
    state.detonationRadius = 24;

    const rx = typeof px === 'number' ? px : (state.currentCarX || 180);
    const ry = typeof py === 'number' ? py : (state.currentCarY || 180);

    if (state.enemyCar.x !== null && state.enemyCar.y !== null && Math.hypot(state.enemyCar.x - rx, state.enemyCar.y - ry) < 155) {
      state.enemyCar.hp = Math.max(0, state.enemyCar.hp - 65);
      state.enemyCar.vy += 8.5;
      addSparks(state.enemyCar.x, state.enemyCar.y, '#fb923c', 14);
      addPopup(state.enemyCar.x, state.enemyCar.y - 20, '💥 PURSUER BLASTED!', '#fb923c');
      if (state.enemyCar.hp <= 0) {
        state.enemyCar.hp = state.enemyCar.maxHp;
        state.enemyCar.respawnAt = ts + 3200;
        state.pursuitKills += 1;
        syncCampaignWallet(250, 8);
      }
    }
    if (state.enemyTruck.x !== null && state.enemyTruck.y !== null && Math.hypot(state.enemyTruck.x - rx, state.enemyTruck.y - ry) < 165) {
      state.enemyTruck.hp = Math.max(0, state.enemyTruck.hp - 70);
      state.enemyTruck.vy -= 7.5;
      addSparks(state.enemyTruck.x, state.enemyTruck.y, '#fde047', 14);
      addPopup(state.enemyTruck.x, state.enemyTruck.y - 20, '💥 TRUCK DETONATED!', '#fde047');
      if (state.enemyTruck.hp <= 0) {
        state.enemyTruck.hp = state.enemyTruck.maxHp;
        state.enemyTruck.respawnAt = ts + 3800;
        state.pursuitKills += 1;
        syncCampaignWallet(400, 14);
      }
    }

    knockBackAttackersFromDome(rx, ry);
    triggerNanobotCarRepair(ts, rx, ry, 36);
    triggerScreenShake(360, 5.5, ts);
    addSparks(rx, ry, '#38bdf8', 16);
    addPopup(rx, ry - 44, '🚀 ZOKITO RESCUE + DETONATION WAVE!', '#38bdf8');
    return true;
  }

  function updateAndDrawEnemyProjectiles(ctx, width, height, targetX, targetY) {
    const now = Date.now();
    for (let i = state.enemyProjectiles.length - 1; i >= 0; i--) {
      const p = state.enemyProjectiles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 1;

      if (typeof targetX === 'number' && typeof targetY === 'number') {
        const shielded = now < state.domeUntil;
        const hitRadius = shielded ? 50 : 28;
        if (Math.hypot(p.x - targetX, p.y - targetY) < hitRadius) {
          if (shielded) {
            state.domeAbsorbedHits = Math.min(6, state.domeAbsorbedHits + 1);
            addPopup(targetX, targetY - 26, '⚡ ABSORBED (' + state.domeAbsorbedHits + '/6)', '#fde047');
            addSparks(p.x, p.y, '#fde047', 9);
            knockBackAttackersFromDome(targetX, targetY);
            if (state.domeAbsorbedHits % 2 === 0) {
              launchDomeCounterMissiles(targetX, targetY, 2, state.lockedTarget);
            }
          } else {
            state.playerHull = Math.max(15, state.playerHull - (p.dmg || 7));
            triggerScreenShake(220, 3.5, now);
            addPopup(targetX, targetY - 22, '-' + (p.dmg || 7) + ' HULL', '#f87171');
            addSparks(p.x, p.y, '#f87171', 6);
            if (state.playerHull <= 42) {
              triggerNanobotCarRepair(now, targetX, targetY, 26);
            }
            if (state.activeSector === 'detroit' && state.playerHull <= ZOKITO_LOW_HULL_THRESHOLD) {
              deployZokitoLowHullRescue(now, targetX, targetY);
            }
          }
          state.enemyProjectiles.splice(i, 1);
          continue;
        }
      }

      if (p.life <= 0 || p.x < -24 || p.x > width + 24 || p.y < -24 || p.y > height + 24) {
        state.enemyProjectiles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
  }

  function updateAndDrawSparks(ctx) {
    for (let i = state.sparks.length - 1; i >= 0; i--) {
      const sp = state.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life -= 0.05;
      if (sp.life <= 0) {
        state.sparks.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, sp.life);
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function updateAndDrawDroids(ctx, now, beamActive, beamX, tol) {
    if (state.droids.length === 0) return;
    for (let i = state.droids.length - 1; i >= 0; i--) {
      const d = state.droids[i];
      d.x = d.baseX + Math.sin(now * 0.003 + d.phase) * 18;
      if (beamActive && Math.abs(d.x - beamX) <= tol) {
        d.hp -= BEAM_DRAIN_PER_TICK;
        if (d.hp <= 0) {
          addPopup(d.x, d.y, '+150', '#fde047');
          addSparks(d.x, d.y, '#fb923c', 7);
          state.droids.splice(i, 1);
          continue;
        }
      }
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(11, -8);
      ctx.lineTo(0, -3);
      ctx.lineTo(-11, -8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function suppressGenericBossEntities() {
    const legacyBosses = [window.activeBoss, window.chronoLockBoss, window.fleetBoss, window.subBoss];
    for (let i = 0; i < legacyBosses.length; i++) {
      const b = legacyBosses[i];
      if (!b) continue;
      if (typeof b.hp === 'number') b.hp = 0;
      if (typeof b.health === 'number') b.health = 0;
      if (typeof b.power === 'number') b.power = 0;
      b.destroyed = true;
      b.active = false;
      b.visible = false;
      b.y = -9999;
    }
  }

  function drainBossAndEnemiesAlongBeam(beamX, width, height, now) {
    const ts = now || Date.now();
    if (ts - state.lastDrainAt < 100) return;
    state.lastDrainAt = ts;

    const w = width || 360;
    const tol = Math.max(68, w * 0.30);
    const ampMult = 1 + state.domeAbsorbedHits * 0.35;

    suppressGenericBossEntities();

    if (state.fleetPhase === 'boss') {
      state.bossShield = 0;
      state.bossHp = Math.max(0, state.bossHp - BEAM_DRAIN_PER_TICK * ampMult);
      state.bossPower = Math.max(0, state.bossPower - BEAM_DRAIN_PER_TICK * ampMult);
      addSparks(beamX, Math.max(66, Math.round(height * 0.24)), '#fde047', 6);
      if (state.bossHp <= 0) {
        state.domeAbsorbedHits = 0;
        advanceFleetBossSequence(beamX, w, height, ts);
      }
    }

    const enemies = Array.isArray(window.enemies) ? window.enemies : (Array.isArray(window.fleetEnemies) ? window.fleetEnemies : null);
    if (enemies) {
      for (let j = enemies.length - 1; j >= 0; j--) {
        const en = enemies[j];
        if (!en) continue;
        const ex = typeof en.x === 'number' ? (en.x > 0 && en.x <= 1 ? en.x * w : en.x) : beamX;
        if (Math.abs(ex - beamX) <= tol) {
          if (typeof en.hp === 'number') en.hp = Math.max(0, en.hp - BEAM_DRAIN_PER_TICK * ampMult);
          else en.destroyed = true;
        }
      }
    }
  }

  function triggerWomenTrinitySurge(durationMs) {
    if (isHubOrDossierPage()) return;
    if (!isStandaloneSpacefleetPage()) {
      launchStandaloneSpacefleet();
      return;
    }
    const now = Date.now();
    const dur = typeof durationMs === 'number' ? Math.min(5200, durationMs) : 4600;
    state.globeFirstBoot = false;
    state.userSelectedSector = true;
    state.activeSector = 'fleet';
    state.fleetTrinitySurge = true;
    state.trinityBeamUntil = now + dur;
    state.domeUntil = now + dur;
    const centerX = state.currentCarX || 180;
    const centerY = state.currentCarY || 180;
    addPopup(centerX, centerY - 28, '✦ 3-SHIP TRINITY SURGE!', '#fde047');
  }

  function triggerAidAndAssist(isEmergency) {
    if (isHubOrDossierPage() || !state.activeSector) return false;
    const now = Date.now();
    if (!isEmergency && now < state.assistCooldownUntil) return false;
    state.assistUntil = now + 4500;
    state.assistCooldownUntil = now + 8500;
    if (state.activeSector === 'detroit') {
      deployZokitoLowHullRescue(now, state.currentCarX, state.currentCarY);
    } else if (state.activeSector === 'fleet' && isStandaloneSpacefleetPage()) {
      triggerWomenTrinitySurge(4600);
    }
    return true;
  }

  function activateKineticDome(durationMs) {
    if (isHubOrDossierPage() || !state.activeSector) return;
    const now = Date.now();
    const dur = typeof durationMs === 'number' ? durationMs : 4500;
    state.domeUntil = Math.max(state.domeUntil, now + dur);
    state.domeRoarUntil = Math.max(state.domeRoarUntil, now + 950);
    triggerScreenShake(340, 5.2, now);
    if (typeof state.currentCarX === 'number' && typeof state.currentCarY === 'number') {
      knockBackAttackersFromDome(state.currentCarX, state.currentCarY);
      launchDomeCounterMissiles(state.currentCarX, state.currentCarY, state.domeAbsorbedHits > 0 ? 3 : 2, state.lockedTarget);
      addPopup(state.currentCarX, state.currentCarY - 32, '🔥 DOME ROAR & PUSHBACK!', '#fde047');
      addSparks(state.currentCarX, state.currentCarY, '#fde047', 12);
    }
  }

  function fireKineticMissilesAndProjectiles(px, py) {
    if (isHubOrDossierPage() || !state.activeSector) return;
    const x1 = typeof px === 'number' ? px : (state.currentCarX || 180);
    const y1 = typeof py === 'number' ? py : (state.currentCarY || 180);
    const chargeStacks = state.domeAbsorbedHits;
    const boosted = chargeStacks > 0;
    const dmg = Math.round((boosted ? 56 : 30) * (1 + chargeStacks * 0.4));

    if (state.activeSector === 'wakan') {
      const targetRig = state.drillRigs.find(function (r) { return !r.destroyed; });
      const aimVy = targetRig ? 2.15 : -0.35;
      state.playerShots.push({
        x: x1 + 36,
        y: y1,
        vx: 7.5,
        vy: aimVy,
        dmg: dmg,
        missile: true,
        life: 85
      });
      if (boosted) {
        state.playerShots.push({
          x: x1 + 36,
          y: y1 - 8,
          vx: 7.7,
          vy: aimVy * 0.85,
          dmg: dmg,
          missile: true,
          life: 85
        });
        state.domeAbsorbedHits = 0;
      }
      return;
    }

    const boxInActive =
      state.enemyCar.x !== null && state.enemyCar.y !== null &&
      state.enemyTruck.x !== null && state.enemyTruck.y !== null &&
      Math.abs(state.enemyCar.x - x1) < 95 && Math.abs(state.enemyTruck.x - x1) < 95;

    state.beams.push({
      x1: x1,
      y1: y1,
      x2: state.lockedTarget ? state.lockedTarget.x : x1,
      y2: state.lockedTarget ? state.lockedTarget.y : 12,
      color: boosted ? '#fde047' : '#38bdf8',
      width: boosted ? 7 : 3.4,
      life: 1
    });

    const offsets = boosted || boxInActive ? [-18, -6, 6, 18] : [-8, 8];
    for (let i = 0; i < offsets.length; i++) {
      state.playerShots.push({
        x: x1 + offsets[i],
        y: y1 - 16,
        vx: offsets[i] * 0.05,
        vy: boosted ? -9.4 : -8.0,
        dmg: dmg,
        missile: true,
        homing: Boolean(state.lockedTarget || boxInActive),
        life: 80
      });
    }

    if (boosted || boxInActive) {
      addPopup(x1, y1 - 36, boxInActive ? '🎯 BOX-IN HOMING SALVO!' : '🚀 ABSORBED COUNTER-SALVO!', '#fde047');
      if (boosted) state.domeAbsorbedHits = 0;
    }
  }

  function stepFleetBank(dir, w) {
    const maxBank = Math.max(70, Math.round((w || 360) * 0.34));
    const step = Math.max(24, Math.round((w || 360) * 0.11));
    state.fleetBankOffsetPx = Math.max(-maxBank, Math.min(maxBank, state.fleetBankOffsetPx + dir * step));
  }

  function attachControlHooks() {
    if (state.domHooksAttached || typeof document === 'undefined') return;
    state.domHooksAttached = true;

    if (isCommandDeckPage() && !state.userSelectedSector) {
      hideWakanOverlaysOnGlobe();
    }

    document.addEventListener('click', function (ev) {
      const el = ev.target && ev.target.closest ? ev.target.closest('button, a, [role="button"], [data-sector], [data-mode], [data-campaign], .sector-card, .node-btn') : null;
      if (!el) return;
      const combinedLabel = [
        el.innerText || '',
        el.textContent || '',
        el.getAttribute('data-sector') || '',
        el.getAttribute('data-mode') || '',
        el.getAttribute('data-campaign') || '',
        el.id || ''
      ].join(' ').toUpperCase();

      if (isCommandDeckTriggerText(combinedLabel)) {
        openCommandDeck(ev);
        return;
      }

      if (!isStandaloneSpacefleetPage() && isSpaceFleetTriggerText(combinedLabel)) {
        launchStandaloneSpacefleet(ev);
        return;
      }

      if (!isStandaloneWakansubPage() && isWakanSubTriggerText(combinedLabel)) {
        launchStandaloneWakansub(ev);
        return;
      }

      if (
        combinedLabel.indexOf('1. DETROIT') !== -1 ||
        combinedLabel.indexOf('MARCUS PRIME') !== -1 ||
        combinedLabel.indexOf('BRAWLER') !== -1 ||
        combinedLabel.indexOf('CARD CLASH') !== -1 ||
        combinedLabel.indexOf('START CAMPAIGN') !== -1 ||
        combinedLabel.indexOf('LAUNCH SECTOR') !== -1
      ) {
        state.globeFirstBoot = false;
        state.userSelectedSector = true;
      }

      if (!state.userSelectedSector) return;

      if (combinedLabel.indexOf('BANK LEFT') !== -1) {
        if (state.activeSector === 'detroit') stepDetroitLane(-1);
        else stepFleetBank(-1, ((document.getElementById('spaceCanvas') || document.getElementById('fleetCanvas')) && (document.getElementById('spaceCanvas') || document.getElementById('fleetCanvas')).width) || 360);
      } else if (combinedLabel.indexOf('BANK RIGHT') !== -1) {
        if (state.activeSector === 'detroit') stepDetroitLane(1);
        else stepFleetBank(1, ((document.getElementById('spaceCanvas') || document.getElementById('fleetCanvas')) && (document.getElementById('spaceCanvas') || document.getElementById('fleetCanvas')).width) || 360);
      } else if (combinedLabel.indexOf('STEER LEFT') !== -1 || combinedLabel === 'LEFT') {
        if (state.activeSector === 'detroit') stepDetroitLane(-1);
      } else if (combinedLabel.indexOf('STEER RIGHT') !== -1 || combinedLabel === 'RIGHT') {
        if (state.activeSector === 'detroit') stepDetroitLane(1);
      } else if (combinedLabel.indexOf('FIRE WEAPONS') !== -1 || combinedLabel.indexOf('FIRE') !== -1 || combinedLabel.indexOf('VOLT BEAMS') !== -1) {
        if (state.activeSector === 'detroit' || state.activeSector === 'fleet' || state.activeSector === 'wakan') {
          fireKineticMissilesAndProjectiles(state.currentCarX, state.currentCarY);
        }
      } else if (combinedLabel.indexOf('3-SHIP SURGE') !== -1 || combinedLabel.indexOf('TRINITY') !== -1) {
        triggerWomenTrinitySurge(4600);
      } else if (combinedLabel.indexOf('AEGIS SHIELD') !== -1 || combinedLabel.indexOf('SHIELD') !== -1 || combinedLabel.indexOf('SHOCKWAVE') !== -1) {
        activateKineticDome(4500);
      }
    }, true);

    document.addEventListener('keydown', function (ev) {
      if (!state.userSelectedSector && !isStandaloneWakansubPage() && !isStandaloneSpacefleetPage()) return;
      const canvas = document.getElementById('spaceCanvas') || document.getElementById('fleetCanvas');
      const cw = (canvas && canvas.width) || 360;
      if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
        if (state.activeSector === 'detroit') stepDetroitLane(-1);
        else if (state.activeSector === 'fleet') stepFleetBank(-1, cw);
      } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
        if (state.activeSector === 'detroit') stepDetroitLane(1);
        else if (state.activeSector === 'fleet') stepFleetBank(1, cw);
      } else if (ev.key === ' ' || ev.code === 'Space') {
        if (state.activeSector === 'detroit' || state.activeSector === 'fleet' || state.activeSector === 'wakan') {
          fireKineticMissilesAndProjectiles(state.currentCarX, state.currentCarY);
        }
      }
    }, true);
  }

  function resolveMainFleetOrigin(w, h, shipH) {
    const mx = Math.max(52, Math.min(w - 52, Math.round(w * 0.50 + state.fleetBankOffsetPx)));
    const my = Math.max(h * 0.50, Math.min(h - shipH * 0.5 - 26, Math.round(h * 0.64)));
    return { x: mx, y: my };
  }

  function damageFleetBoss(rawDmg, hitX, hitY, bossX, bossY, w, h, ts) {
    if (state.fleetPhase !== 'boss') return;
    if (state.bossShield > 0) {
      state.bossShield = Math.max(0, state.bossShield - 12);
      addSparks(hitX, hitY, '#38bdf8', 6);
      addPopup(bossX, bossY + 34, 'SHIELD -12', '#38bdf8');
    } else {
      const hullDmg = Math.max(14, Math.round((rawDmg || 22) * 0.85));
      state.bossHp = Math.max(0, state.bossHp - hullDmg);
      addSparks(hitX, hitY, '#fde047', 6);
      addPopup(bossX, bossY + 34, '-' + hullDmg + ' HULL', '#fde047');
      if (state.bossHp <= 0) {
        state.domeAbsorbedHits = 0;
        advanceFleetBossSequence(bossX, w, h, ts);
      }
    }
  }

  function syncBaseGameBulletsAgainstBoss(bossX, bossY, w, h, ts) {
    const pools = [window.bullets, window.playerBullets, window.lasers, window.fleetBullets, window.shots];
    for (let p = 0; p < pools.length; p++) {
      const arr = pools[p];
      if (!Array.isArray(arr)) continue;
      for (let i = arr.length - 1; i >= 0; i--) {
        const b = arr[i];
        if (!b || typeof b.x !== 'number' || typeof b.y !== 'number') continue;
        const bx = b.x > 0 && b.x <= 1 ? b.x * w : b.x;
        const by = b.y > 0 && b.y <= 1 ? b.y * h : b.y;
        if (Math.hypot(bx - bossX, by - bossY) < 74) {
          damageFleetBoss(24, bx, by, bossX, bossY, w, h, ts);
          arr.splice(i, 1);
        }
      }
    }
  }

  function renderUnitedBloodlineBeam(ctx, shipPositions, width, height, now, opts) {
    if (isHubOrDossierPage() || isStandaloneSpacefleetPage() || isCommandDeckHubVisible()) return;
    attachControlHooks();
    suppressGenericBossEntities();

    const ts = now || Date.now();
    const w = width || (ctx.canvas && ctx.canvas.width) || 360;
    const h = height || (ctx.canvas && ctx.canvas.height) || 300;
    const craft = getActiveCraftSpec('fleet');
    const shipH = craft.h || CONFIG.fleet.playerShipH;
    const origin = resolveMainFleetOrigin(w, h, shipH);
    state.currentCarX = origin.x;
    state.currentCarY = origin.y;

    const fleetSheetSpec = isSpriteReady(state.sprites.vanguardFleetSheet)
      ? { sheet: state.sprites.vanguardFleetSheet, cols: 3, rows: 1, col: craft.tierIdx || 0, row: 0 }
      : null;

    drawVehicleSprite(ctx, origin.x, origin.y, craft.w, craft.h, state.sprites[craft.spriteKey] || state.sprites.vanguardStarship, 'ship', fleetSheetSpec);

    const beamStillActive = ts < state.trinityBeamUntil;
    if (!beamStillActive) {
      state.fleetTrinitySurge = false;
    }

    const surgeActive = Boolean(beamStillActive && (state.fleetTrinitySurge || (opts && opts.trinitySurgeActive)));

    if (state.fleetPhase === 'wave' && (ts >= state.fleetWaveUntil || state.droids.length === 0)) {
      state.fleetPhase = 'boss';
      state.droids = [];
    }

    ctx.save();
    applyCanvasShake(ctx, ts);

    const bossX = Math.round(w * 0.50 + Math.sin(ts * 0.0014) * (w * 0.14));
    const bossY = Math.max(70, Math.round(h * 0.24));

    if (state.fleetPhase === 'boss') {
      const isDreadTurn = state.activeFleetBossIdx === 1;
      const bossSprite = isDreadTurn ? state.sprites.dreadHarmonicShip : state.sprites.chronolockShip;
      const bossLabel = isDreadTurn ? 'DREAD HARMONIC' : 'CHRONO-LOCK';

      drawVehicleSprite(ctx, bossX, bossY, CONFIG.fleet.enemyBossW, CONFIG.fleet.enemyBossH, bossSprite);
      drawBossHealthBar(
        ctx,
        bossX,
        bossY - CONFIG.fleet.enemyBossH * 0.5 - 10,
        104,
        state.bossHp,
        state.bossMaxHp,
        bossLabel,
        isDreadTurn ? '#f97316' : '#c084fc',
        state.bossShield / state.bossMaxShield
      );

      syncBaseGameBulletsAgainstBoss(bossX, bossY, w, h, ts);

      if (ts - state.lastEnemyFireAt > 1250) {
        state.lastEnemyFireAt = ts;
        emitEnemyProjectile(bossX, bossY + CONFIG.fleet.enemyBossH * 0.35, origin.x, origin.y, isDreadTurn ? '#fb923c' : '#e879f9', 8);
      }
    } else {
      updateAndDrawDroids(ctx, ts, surgeActive, origin.x, Math.max(58, w * 0.26));
      if (ts - state.lastEnemyFireAt > 1400 && state.droids.length > 0) {
        state.lastEnemyFireAt = ts;
        const shooter = state.droids[ts % state.droids.length];
        if (shooter) emitEnemyProjectile(shooter.x, shooter.y + 8, origin.x, origin.y, '#f87171', 6);
      }
    }

    if (ts - state.lastPlayerShotAt > 420) {
      state.lastPlayerShotAt = ts;
      const chargeMult = 1 + state.domeAbsorbedHits * 0.35;
      state.playerShots.push({
        x: origin.x,
        y: origin.y - shipH * 0.45,
        vx: 0,
        vy: -8.2,
        dmg: Math.round(24 * (craft.dmgMult || 1) * chargeMult),
        missile: state.domeAbsorbedHits > 0,
        life: 70
      });
    }

    for (let s = state.playerShots.length - 1; s >= 0; s--) {
      const sh = state.playerShots[s];
      sh.x += sh.vx;
      sh.y += sh.vy;
      sh.life -= 1;
      let hit = false;

      if (state.fleetPhase === 'boss' && Math.hypot(sh.x - bossX, sh.y - bossY) < 74) {
        hit = true;
        damageFleetBoss(sh.dmg || 24, sh.x, sh.y, bossX, bossY, w, h, ts);
      } else if (state.fleetPhase === 'wave') {
        for (let d = state.droids.length - 1; d >= 0; d--) {
          const dr = state.droids[d];
          if (Math.hypot(sh.x - dr.x, sh.y - dr.y) < 26) {
            dr.hp -= sh.dmg;
            hit = true;
            addSparks(sh.x, sh.y, '#fb923c', 5);
            if (dr.hp <= 0) {
              state.droids.splice(d, 1);
              addPopup(dr.x, dr.y, '+150', '#fde047');
            }
            break;
          }
        }
      }

      if (hit || sh.life <= 0 || sh.y < 10) {
        state.playerShots.splice(s, 1);
        continue;
      }

      ctx.fillStyle = '#fde047';
      ctx.fillRect(sh.x - 2.5, sh.y - 7, 5, 14);
    }

    if (surgeActive) {
      const lockGap = Math.max(44, craft.w * 0.80);
      const leftX = Math.max(32, origin.x - lockGap);
      const rightX = Math.min(w - 32, origin.x + lockGap);
      drawVehicleSprite(ctx, leftX, origin.y + 8, CONFIG.fleet.wingShipW, CONFIG.fleet.wingShipH, state.sprites.vanguardStarship);
      drawVehicleSprite(ctx, rightX, origin.y + 8, CONFIG.fleet.wingShipW, CONFIG.fleet.wingShipH, state.sprites.vanguardStarship);

      drainBossAndEnemiesAlongBeam(origin.x, w, h, ts);
      drawTrinitySolarHelixBeam(ctx, origin.x, Math.max(46, origin.y - shipH * 0.45), 14, ts);
    }

    drawKineticDomeOverlay(ctx, origin.x, origin.y, 46, state.domeAbsorbedHits, ts);
    updateAndDrawEnemyProjectiles(ctx, w, h, origin.x, origin.y);
    updateAndDrawSparks(ctx);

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
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.restore();
  }

  function updateDetroitPursuitAndCombat(ctx, width, height, now, o) {
    const lap = typeof o.lap === 'number' ? o.lap : state.detroitLap;
    state.detroitLap = lap;
    advanceDetroitVehicleProgression(lap, state.pursuitKills, now);

    const craft = getActiveCraftSpec('detroit');
    const turboActive = now < state.turboUntil;
    const domeActive = now < state.domeUntil;
    const roarActive = turboActive || domeActive || now < state.domeRoarUntil;

    const laneCount = 3;
    const roadLeft = Math.max(26, Math.floor(width * 0.11));
    const roadRight = width - roadLeft;
    const roadW = Math.max(160, roadRight - roadLeft);
    const laneCenterX = function (idx) {
      const clamped = Math.max(0, Math.min(laneCount - 1, idx));
      return roadLeft + (roadW / laneCount) * (clamped + 0.5);
    };

    ctx.save();
    applyCanvasShake(ctx, now);

    drawWoodwardAvenueStreet(ctx, width, height, roadLeft, roadRight, laneCount, turboActive, now);

    const playerLane = Math.max(0, Math.min(laneCount - 1, state.detroitLaneIdx));
    const targetX = laneCenterX(playerLane);
    if (state.currentCarX === null) state.currentCarX = targetX;
    if (playerLane !== state.prevDetroitLaneIdx) {
      addSparks(state.currentCarX, (state.currentCarY || height * 0.64) + 38, '#38bdf8', 6);
      state.prevDetroitLaneIdx = playerLane;
    }
    state.currentCarX += (targetX - state.currentCarX) * 0.34;

    if (now < state.recoilUntil) {
      state.recoilOffsetY += (24 - state.recoilOffsetY) * 0.25;
    } else {
      state.recoilOffsetY *= 0.82;
    }

    const baseAnchorY = Math.max(122, Math.min(height - 86, height * 0.66));
    const anchorY = Math.min(height - 56, baseAnchorY + state.recoilOffsetY);
    state.currentCarY = anchorY;

    if (now < state.detonationWaveUntil) {
      state.detonationRadius += 8.5;
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)';
      ctx.fillStyle = 'rgba(251, 146, 60, 0.14)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(state.currentCarX, state.currentCarY, state.detonationRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (state.playerHull <= ZOKITO_LOW_HULL_THRESHOLD) {
      deployZokitoLowHullRescue(now, state.currentCarX, state.currentCarY);
    }

    updateAndDrawHelicopters(ctx, width, height, state.currentCarX, state.currentCarY, now);

    if (now - state.lastDroidSpawnAt > 2100 && state.streetDroids.length < 3) {
      state.lastDroidSpawnAt = now;
      const dLane = Math.floor(Math.random() * laneCount);
      state.streetDroids.push({
        x: laneCenterX(dLane),
        y: 22,
        vx: 0,
        vy: 2.35,
        hp: 25
      });
    }
    for (let sd = state.streetDroids.length - 1; sd >= 0; sd--) {
      const dr = state.streetDroids[sd];
      dr.x += dr.vx;
      dr.y += dr.vy + (turboActive ? 2.8 : 0);
      dr.vx *= 0.85;

      const distToCar = Math.hypot(dr.x - state.currentCarX, dr.y - state.currentCarY);
      if (distToCar < 52) {
        if (roarActive || craft.ramArmor) {
          syncCampaignWallet(175, 6);
          triggerScreenShake(220, 4, now);
          addSparks(dr.x, dr.y, '#fde047', 11);
          addPopup(dr.x, dr.y - 14, '💥 ROAR BLAST +175!', '#fde047');
          state.streetDroids.splice(sd, 1);
          continue;
        } else {
          dr.vx += dr.x >= state.currentCarX ? 5.5 : -5.5;
          dr.vy = -2.2;
          state.playerHull = Math.max(15, state.playerHull - 4);
          triggerScreenShake(220, 3.6, now);
          addSparks(dr.x, dr.y, '#fb923c', 7);
          addPopup(dr.x, dr.y - 12, 'DROID HIT -4 HULL', '#fb923c');
          if (state.playerHull <= ZOKITO_LOW_HULL_THRESHOLD) {
            deployZokitoLowHullRescue(now, state.currentCarX, state.currentCarY);
          }
        }
      }

      if (dr.y > height + 24 || dr.y < -36) {
        state.streetDroids.splice(sd, 1);
        continue;
      }

      ctx.save();
      ctx.translate(dr.x, dr.y);
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.lineTo(13, -10);
      ctx.lineTo(0, -4);
      ctx.lineTo(-13, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (domeActive) {
      knockBackAttackersFromDome(state.currentCarX, state.currentCarY);
    }

    if (now - state.lastOrbSpawnAt > 1750 && state.marcusOrbs.length < 4) {
      state.lastOrbSpawnAt = now;
      const orbLane = Math.floor(Math.random() * laneCount);
      state.marcusOrbs.push({
        x: laneCenterX(orbLane),
        y: 18,
        r: 8,
        pulse: Math.random() * 6
      });
    }
    for (let ob = state.marcusOrbs.length - 1; ob >= 0; ob--) {
      const orb = state.marcusOrbs[ob];
      orb.y += turboActive ? 7.8 : 4.2;
      if (Math.hypot(orb.x - state.currentCarX, orb.y - state.currentCarY) < 46) {
        syncCampaignWallet(100, 4);
        addPopup(orb.x, orb.y - 12, '+100 PRIME ORB', '#fde047');
        addSparks(orb.x, orb.y, '#fde047', 6);
        state.marcusOrbs.splice(ob, 1);
        continue;
      }
      if (orb.y > height + 16) {
        state.marcusOrbs.splice(ob, 1);
        continue;
      }
      ctx.save();
      const glow = 1 + Math.sin(now * 0.012 + orb.pulse) * 0.18;
      ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r * 1.65 * glow, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    if (state.enemyTruck.x === null) {
      state.enemyTruck.laneIdx = 0;
      state.enemyTruck.x = laneCenterX(0);
      state.enemyTruck.y = 44;
    }
    if (now >= state.enemyTruck.respawnAt) {
      if (now >= state.enemyTruck.nextLaneShiftAt) {
        state.enemyTruck.nextLaneShiftAt = now + 2600;
        state.enemyTruck.laneIdx = Math.floor(Math.random() * laneCount);
      }
      const truckTargetX = laneCenterX(state.enemyTruck.laneIdx);
      const aheadLimitY = Math.max(66, anchorY - 76);
      const aheadMinY = 34;
      const desiredTruckY = aheadMinY + ((aheadLimitY - aheadMinY) * (0.55 + 0.45 * Math.sin(now * 0.0018)));
      state.enemyTruck.x += (truckTargetX - state.enemyTruck.x) * 0.075 + state.enemyTruck.vx;
      state.enemyTruck.y += (desiredTruckY - state.enemyTruck.y) * 0.06 + (turboActive ? 1.6 : 0.75) + state.enemyTruck.vy;
      state.enemyTruck.y = Math.max(aheadMinY, Math.min(aheadLimitY, state.enemyTruck.y));
      state.enemyTruck.vx *= 0.80;
      state.enemyTruck.vy *= 0.80;

      const truckDist = Math.hypot(state.enemyTruck.x - state.currentCarX, state.enemyTruck.y - state.currentCarY);
      if (truckDist < 84 && now - state.lastBoxShakeAt > 750) {
        state.lastBoxShakeAt = now;
        triggerScreenShake(240, 3.8, now);
        addPopup(state.currentCarX, state.currentCarY - 46, '⚠ AHEAD RIG PRESSURE!', '#fb923c');
      }
      if (truckDist < 58) {
        if (domeActive || craft.ramArmor) {
          knockBackAttackersFromDome(state.currentCarX, state.currentCarY);
        } else {
          state.playerHull = Math.max(15, state.playerHull - 2);
          addSparks(state.currentCarX, state.currentCarY, '#ef4444', 5);
        }
      }

      drawVehicleSprite(ctx, state.enemyTruck.x, state.enemyTruck.y, CONFIG.detroit.enemyTruckW, CONFIG.detroit.enemyTruckH, state.sprites.ouroborosTruck, 'truck');
      drawBossHealthBar(ctx, state.enemyTruck.x, state.enemyTruck.y - CONFIG.detroit.enemyTruckH * 0.5 - 8, 60, state.enemyTruck.hp, state.enemyTruck.maxHp, 'AHEAD RIG', '#ef4444');

      if (now - state.enemyTruck.lastShotAt > 1900) {
        state.enemyTruck.lastShotAt = now;
        emitEnemyProjectile(state.enemyTruck.x, state.enemyTruck.y + 32, state.currentCarX, state.currentCarY, '#ef4444', 9);
      }
    }

    if (state.enemyCar.x === null) {
      state.enemyCar.laneIdx = 2;
      state.enemyCar.targetLaneIdx = 2;
      state.enemyCar.x = laneCenterX(2);
      state.enemyCar.y = Math.min(height - 48, anchorY + 76);
      state.enemyCar.modeUntil = now + 2400;
    }
    if (now >= state.enemyCar.respawnAt) {
      if (now >= state.enemyCar.modeUntil) {
        if (state.enemyCar.aiMode === 'stalk') {
          state.enemyCar.aiMode = 'telegraph';
          state.enemyCar.targetLaneIdx = playerLane;
          state.enemyCar.modeUntil = now + 900;
        } else if (state.enemyCar.aiMode === 'telegraph') {
          state.enemyCar.aiMode = 'press';
          state.enemyCar.laneIdx = state.enemyCar.targetLaneIdx;
          state.enemyCar.modeUntil = now + 1800;
        } else {
          state.enemyCar.aiMode = 'stalk';
          const rearLanes = [0, 1, 2].filter(function (l) { return l !== playerLane; });
          state.enemyCar.laneIdx = rearLanes.length > 0 ? rearLanes[0] : ((playerLane + 1) % laneCount);
          state.enemyCar.targetLaneIdx = state.enemyCar.laneIdx;
          state.enemyCar.modeUntil = now + 2400;
        }
      }

      const carTargetX = laneCenterX(state.enemyCar.laneIdx);
      const behindMinY = Math.min(height - 54, anchorY + 66);
      const behindMaxY = Math.max(behindMinY + 12, height - 42);
      const carTargetY = state.enemyCar.aiMode === 'press' ? behindMinY : behindMaxY;

      state.enemyCar.x += (carTargetX - state.enemyCar.x) * 0.085 + state.enemyCar.vx;
      state.enemyCar.y += (carTargetY - state.enemyCar.y) * 0.065 + state.enemyCar.vy;
      state.enemyCar.vx *= 0.80;
      state.enemyCar.vy *= 0.80;
      state.enemyCar.x = Math.max(roadLeft + 24, Math.min(roadRight - 24, state.enemyCar.x));
      state.enemyCar.y = Math.max(behindMinY, Math.min(behindMaxY, state.enemyCar.y));

      if (state.enemyCar.aiMode === 'telegraph') {
        const warnX = laneCenterX(state.enemyCar.targetLaneIdx);
        ctx.save();
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.strokeRect(warnX - 24, behindMinY - 22, 48, 56);
        ctx.font = '800 7.5px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fca5a5';
        ctx.fillText('REAR PRESS!', warnX, behindMinY - 26);
        ctx.restore();
      }

      const carDist = Math.hypot(state.enemyCar.x - state.currentCarX, state.enemyCar.y - state.currentCarY);
      if (carDist < 74 && now - state.lastBoxShakeAt > 750) {
        state.lastBoxShakeAt = now;
        triggerScreenShake(220, 3.5, now);
      }
      if (carDist < 52) {
        if (domeActive || craft.ramArmor) {
          knockBackAttackersFromDome(state.currentCarX, state.currentCarY);
        } else {
          state.playerHull = Math.max(15, state.playerHull - 1);
          addSparks(state.currentCarX, state.currentCarY, '#f97316', 4);
        }
      }

      drawVehicleSprite(ctx, state.enemyCar.x, state.enemyCar.y, CONFIG.detroit.enemyCarW, CONFIG.detroit.enemyCarH, state.sprites.ouroborosCar, 'car');
      drawBossHealthBar(ctx, state.enemyCar.x, state.enemyCar.y - CONFIG.detroit.enemyCarH * 0.5 - 8, 54, state.enemyCar.hp, state.enemyCar.maxHp, 'BEHIND CAR', '#f97316');

      if (now - state.enemyCar.lastShotAt > 1650) {
        state.enemyCar.lastShotAt = now;
        emitEnemyProjectile(state.enemyCar.x, state.enemyCar.y - 26, state.currentCarX, state.currentCarY, '#fb923c', 7);
      }
    }

    const shouldSpawnTank = Boolean(
      o.tankBossActive ||
      lap >= CHAPTER1_TANK_BOSS_LAP ||
      state.pursuitKills >= CHAPTER1_TANK_BOSS_KILLS
    );
    if (shouldSpawnTank && !state.enemyTank.defeated) {
      if (!state.tankBossAnnounced) {
        state.tankBossAnnounced = true;
        state.enemyTank.active = true;
        state.enemyTank.hp = state.enemyTank.maxHp;
        loadSprite('ouroborosTank', UPLOADED_DETROIT_FILES.arboralTank, 'ouroboros-tank-front.png');
        addPopup(laneCenterX(1), 54, '⚠ TANK BOSS: OUROBOROS TANK!', '#4ade80');
      }
      if (state.enemyTank.x === null) state.enemyTank.x = laneCenterX(1);
      if (state.enemyTank.y === null) state.enemyTank.y = 76;
      state.enemyTank.x += (laneCenterX(1) - state.enemyTank.x) * 0.06;
      state.enemyTank.y = Math.min(Math.max(78, Math.round(height * 0.24)), state.enemyTank.y + 1.8);
      drawVehicleSprite(ctx, state.enemyTank.x, state.enemyTank.y, CONFIG.detroit.enemyTankW, CONFIG.detroit.enemyTankH, state.sprites.ouroborosTank, 'tank');
      drawBossHealthBar(ctx, state.enemyTank.x, state.enemyTank.y - CONFIG.detroit.enemyTankH * 0.5 - 10, 82, state.enemyTank.hp, state.enemyTank.maxHp, 'TANK BOSS', '#4ade80');

      if (now - state.enemyTank.lastShotAt > 1300) {
        state.enemyTank.lastShotAt = now;
        emitEnemyProjectile(state.enemyTank.x, state.enemyTank.y + 38, state.currentCarX, state.currentCarY, '#4ade80', 11);
      }
    }

    if (state.enemyTank.defeated && !state.ironclad.defeated) {
      if (!state.ironclad.announced) {
        state.ironclad.announced = true;
        state.ironclad.active = true;
        state.ironclad.hp = state.ironclad.maxHp;
        state.ironclad.x = laneCenterX(1);
        state.ironclad.y = Math.max(108, Math.round(height * 0.34));
        triggerScreenShake(360, 5.2, now);
        addPopup(state.ironclad.x, 58, '⚠ TANK CLEARED — IRONCLAD GROUNDED ON ROAD!', '#f59e0b');
      }
      if (state.ironclad.x !== null && state.ironclad.y !== null) {
        const patrolX = laneCenterX(1) + Math.sin(now * 0.0018) * (roadW * 0.24);
        state.ironclad.x += (patrolX - state.ironclad.x) * 0.07;
        state.ironclad.y = Math.max(108, Math.min(Math.round(height * 0.38), Math.round(height * 0.34)));
        drawGroundedIronclad(ctx, state.ironclad, now);

        if (now - state.ironclad.lastShotAt > 1350) {
          state.ironclad.lastShotAt = now;
          emitEnemyProjectile(state.ironclad.x, state.ironclad.y + 24, state.currentCarX, state.currentCarY, '#f59e0b', 12);
        }
      }
    }

    ctx.save();
    ctx.fillStyle = roarActive ? 'rgba(250, 204, 21, 0.30)' : 'rgba(56, 189, 248, 0.18)';
    ctx.beginPath();
    ctx.ellipse(state.currentCarX, state.currentCarY + 4, craft.w * 0.60, craft.h * 0.54, 0, 0, Math.PI * 2);
    ctx.fill();

    if (now < state.nanobotRepairUntil) {
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(state.currentCarX, state.currentCarY, craft.h * 0.52 + Math.sin(now * 0.025) * 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    const flameH = roarActive ? 34 + Math.sin(now * 0.055) * 8 : 14 + Math.sin(now * 0.03) * 3.5;
    ctx.fillStyle = roarActive ? '#fde047' : '#38bdf8';
    ctx.fillRect(state.currentCarX - 13, state.currentCarY + craft.h * 0.44, 6.5, flameH);
    ctx.fillRect(state.currentCarX + 6.5, state.currentCarY + craft.h * 0.44, 6.5, flameH);
    ctx.restore();

    const detSheetSpec = (craft.tier > 0 && isSpriteReady(state.sprites.detroitTacticalSheet))
      ? { sheet: state.sprites.detroitTacticalSheet, cols: 7, rows: 3, col: craft.sheetCol || 0, row: craft.sheetRow || 0 }
      : null;
    drawVehicleSprite(ctx, state.currentCarX, state.currentCarY, craft.w, craft.h, state.sprites[craft.spriteKey] || state.sprites.marcusCarHelix, 'car', detSheetSpec);

    if (now - state.lastPlayerShotAt > 380) {
      state.lastPlayerShotAt = now;
      const chargeMult = 1 + state.domeAbsorbedHits * 0.4;
      state.playerShots.push({
        x: state.currentCarX,
        y: state.currentCarY - craft.h * 0.45,
        vx: 0,
        vy: -8.0,
        dmg: Math.round(28 * (craft.dmgMult || 1) * chargeMult),
        missile: state.domeAbsorbedHits > 0 || Boolean(state.lockedTarget),
        homing: Boolean(state.lockedTarget),
        life: 75
      });
    }

    for (let s = state.playerShots.length - 1; s >= 0; s--) {
      const sh = state.playerShots[s];
      if (sh.homing && state.lockedTarget && state.lockedTarget.hp > 0) {
        const dxH = state.lockedTarget.x - sh.x;
        const dyH = state.lockedTarget.y - sh.y;
        const distH = Math.max(1, Math.hypot(dxH, dyH));
        sh.vx += (dxH / distH) * 0.85;
        sh.vy += (dyH / distH) * 0.85;
        const spdH = Math.hypot(sh.vx, sh.vy);
        if (spdH > 8.8) {
          sh.vx = (sh.vx / spdH) * 8.8;
          sh.vy = (sh.vy / spdH) * 8.8;
        }
      }
      sh.x += sh.vx;
      sh.y += sh.vy;
      sh.life -= 1;
      let hitSomething = false;

      for (let hi = state.helicopters.length - 1; hi >= 0; hi--) {
        const hel = state.helicopters[hi];
        if (Math.hypot(sh.x - hel.x, sh.y - hel.y) < 32) {
          hel.hp -= sh.dmg;
          hitSomething = true;
          addSparks(sh.x, sh.y, '#f43f5e', 6);
          if (hel.hp <= 0) {
            state.helicopters.splice(hi, 1);
            state.pursuitKills += 1;
            syncCampaignWallet(300, 10);
            addPopup(hel.x, hel.y - 14, '🚁 CHOPPER DOWN +300!', '#fde047');
            addSparks(hel.x, hel.y, '#fb923c', 14);
          }
          break;
        }
      }

      if (!hitSomething && now >= state.enemyCar.respawnAt && state.enemyCar.x !== null && Math.hypot(sh.x - state.enemyCar.x, sh.y - state.enemyCar.y) < 42) {
        state.enemyCar.hp -= sh.dmg;
        hitSomething = true;
        addSparks(sh.x, sh.y, '#fb923c', 5);
        if (state.enemyCar.hp <= 0) {
          state.enemyCar.hp = state.enemyCar.maxHp;
          state.enemyCar.respawnAt = now + 3200;
          state.enemyCar.aiMode = 'stalk';
          state.pursuitKills += 1;
          syncCampaignWallet(250, 8);
          addPopup(state.enemyCar.x, state.enemyCar.y - 16, '💥 CAR WRECKED +250!', '#fde047');
          addSparks(state.enemyCar.x, state.enemyCar.y, '#f97316', 14);
        }
      } else if (!hitSomething && now >= state.enemyTruck.respawnAt && state.enemyTruck.x !== null && Math.hypot(sh.x - state.enemyTruck.x, sh.y - state.enemyTruck.y) < 48) {
        state.enemyTruck.hp -= sh.dmg;
        hitSomething = true;
        addSparks(sh.x, sh.y, '#ef4444', 5);
        if (state.enemyTruck.hp <= 0) {
          state.enemyTruck.hp = state.enemyTruck.maxHp;
          state.enemyTruck.respawnAt = now + 3800;
          state.enemyTruck.y = 34;
          state.pursuitKills += 1;
          syncCampaignWallet(400, 14);
          addPopup(state.enemyTruck.x, state.enemyTruck.y - 16, '💥 RIG DESTROYED +400!', '#4ade80');
          addSparks(state.enemyTruck.x, state.enemyTruck.y, '#ef4444', 16);
        }
      } else if (!hitSomething && state.enemyTank.active && !state.enemyTank.defeated && state.enemyTank.x !== null && Math.hypot(sh.x - state.enemyTank.x, sh.y - state.enemyTank.y) < 56) {
        state.enemyTank.hp -= sh.dmg;
        hitSomething = true;
        addSparks(sh.x, sh.y, '#4ade80', 6);
        if (state.enemyTank.hp <= 0) {
          state.enemyTank.hp = 0;
          state.enemyTank.defeated = true;
          syncCampaignWallet(1000, 30);
          addPopup(state.enemyTank.x, state.enemyTank.y - 20, '💥 TANK BOSS DESTROYED +1000!', '#4ade80');
          addSparks(state.enemyTank.x, state.enemyTank.y, '#4ade80', 20);
        }
      } else if (!hitSomething && state.ironclad.active && !state.ironclad.defeated && state.ironclad.x !== null && state.ironclad.y !== null && Math.hypot(sh.x - state.ironclad.x, sh.y - state.ironclad.y) < 54) {
        state.ironclad.hp -= sh.dmg;
        hitSomething = true;
        addSparks(sh.x, sh.y, '#f59e0b', 7);
        if (state.ironclad.hp <= 0) {
          state.ironclad.hp = 0;
          state.ironclad.defeated = true;
          state.ironclad.active = false;
          syncCampaignWallet(1500, 45);
          addPopup(state.ironclad.x, state.ironclad.y - 22, '💥 IRONCLAD DEFEATED +1500!', '#fde047');
          addSparks(state.ironclad.x, state.ironclad.y, '#f59e0b', 22);
        }
      }

      if (hitSomething || sh.life <= 0 || sh.y < -15) {
        state.playerShots.splice(s, 1);
        continue;
      }

      ctx.save();
      ctx.fillStyle = sh.missile ? '#fde047' : '#38bdf8';
      ctx.fillRect(sh.x - (sh.missile ? 3.5 : 2.2), sh.y - 7, sh.missile ? 7 : 4.4, 14);
      ctx.restore();
    }

    if (now < state.assistUntil) {
      drawVehicleSprite(ctx, Math.min(roadRight - 22, state.currentCarX + 58), anchorY - 12, 54, 62, state.sprites.zokitoAssist);
    }

    drawKineticDomeOverlay(ctx, state.currentCarX, state.currentCarY, 50, state.domeAbsorbedHits, now);
    updateAndDrawEnemyProjectiles(ctx, width, height, state.currentCarX, state.currentCarY);
    updateAndDrawSparks(ctx);
    ctx.restore();
  }

  function updateWakanTrenchAndCombat(ctx, width, height, now) {
    if (isStandaloneWakansubPage() || isCommandDeckHubVisible() || !state.userSelectedSector) return;
    attachControlHooks();
    suppressGenericBossEntities();
    state.droids = [];

    const craft = getActiveCraftSpec('wakan');
    const subW = craft.w || CONFIG.wakan.playerSubW;
    const subH = craft.h || CONFIG.wakan.playerSubH;
    const subX = Math.max(subW * 0.62, Math.min(width * 0.28, width * 0.22));
    if (state.wakanSubTargetY === null) state.wakanSubTargetY = height * 0.42;
    const prevY = state.currentCarY !== null ? state.currentCarY : state.wakanSubTargetY;
    const subY = Math.max(38, Math.min(height - 96, prevY + (state.wakanSubTargetY - prevY) * 0.28));
    state.currentCarX = subX;
    state.currentCarY = subY;

    const depthRatio = Math.max(0, Math.min(1, (subY - 38) / Math.max(60, height - 134)));
    state.wakanDepthMeters = Math.round(200 + depthRatio * 800);
    const pressureOverload = state.wakanDepthMeters > CONFIG.wakan.safeDepthMeters;

    if (pressureOverload) {
      const pressureMag = Math.min(6.5, 2.2 + ((state.wakanDepthMeters - CONFIG.wakan.safeDepthMeters) / 220) * 3.5);
      triggerScreenShake(260, pressureMag, now);
    }

    if (pressureOverload && now - state.lastPressureTickAt > 1800) {
      state.lastPressureTickAt = now;
      const dmg = Math.max(1, Math.round(2 * (craft.pressureResist || 1)));
      state.wakanHullIntegrity = Math.max(15, state.wakanHullIntegrity - dmg);
      addPopup(subX, subY - 26, '⚠ CRUSH DEPTH ' + state.wakanDepthMeters + 'm (-' + dmg + ' HULL)', '#f87171');
    } else if (!pressureOverload && state.wakanHullIntegrity < 100 && now - state.lastPressureTickAt > 2000) {
      state.lastPressureTickAt = now;
      state.wakanHullIntegrity = Math.min(100, state.wakanHullIntegrity + 2);
    }

    ctx.save();
    applyCanvasShake(ctx, now);

    if (state.drillRigs.length === 0) {
      initDrillRigs(width, height);
    }

    const activeRigCount = state.drillRigs.filter(function (r) { return !r.destroyed; }).length;
    for (let r = 0; r < state.drillRigs.length; r++) {
      const rig = state.drillRigs[r];
      if (rig.destroyed) continue;
      drawBossHealthBar(ctx, rig.x, rig.y - 16, 38, rig.hp, rig.maxHp, 'RIG #' + rig.id, '#f59e0b');
    }

    const wakanSheetSpec = isSpriteReady(state.sprites.wakanTacticalSheet)
      ? { sheet: state.sprites.wakanTacticalSheet, cols: 3, rows: 1, col: craft.tierIdx || 0, row: 0 }
      : null;
    drawVehicleSprite(ctx, subX, subY, subW, subH, state.sprites[craft.spriteKey] || state.sprites.wakanSub, 'sub', wakanSheetSpec);
    if (now < state.assistUntil) {
      drawVehicleSprite(ctx, Math.max(36, subX - 42), Math.min(height - 96, subY + 26), subW * 0.72, subH * 0.72, state.sprites.wakanChronolockSub);
    }

    ctx.save();
    ctx.font = '800 8.5px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = pressureOverload ? '#fca5a5' : '#67e8f9';
    ctx.fillText('DEPTH: ' + state.wakanDepthMeters + 'm • RIGS: ' + activeRigCount + ' • HULL: ' + state.wakanHullIntegrity + '%', 10, 16);
    ctx.restore();

    const isWakanDread = state.activeWakanBossIdx === 1;
    const enemySubSprite = isWakanDread ? state.sprites.wakanDreadSub : state.sprites.wakanChronolockSub;
    const enemySubLabel = (isWakanDread ? 'DREAD HARMONIC' : 'CHRONO-LOCK') + (activeRigCount > 0 ? ' (GUARD)' : ' (BOSS)');
    const enemySubX = Math.round(width * 0.72);
    const enemySubY = Math.max(66, Math.round(height * 0.36 + Math.sin(now * 0.002) * 14));

    drawVehicleSprite(ctx, enemySubX, enemySubY, CONFIG.wakan.enemySubW, CONFIG.wakan.enemySubH, enemySubSprite);
    drawBossHealthBar(ctx, enemySubX, enemySubY - CONFIG.wakan.enemySubH * 0.5 - 10, 108, state.wakanBossHp, state.wakanBossMaxHp, enemySubLabel, '#ef4444');

    const fireInterval = activeRigCount > 0 ? 1450 : 1150;
    if (now - state.lastWakanFireAt > fireInterval) {
      state.lastWakanFireAt = now;
      const aimY = activeRigCount > 0 ? enemySubY : subY;
      emitEnemyProjectile(enemySubX - CONFIG.wakan.enemySubW * 0.45, enemySubY, subX, aimY, isWakanDread ? '#fb923c' : '#38bdf8', 7);
    }

    if (now - state.lastPlayerShotAt > 500) {
      state.lastPlayerShotAt = now;
      const chargeMult = 1 + state.domeAbsorbedHits * 0.35;
      const activeRig = state.drillRigs.find(function (item) { return !item.destroyed; });
      const aimVy = activeRig ? 2.15 : -0.25;
      state.playerShots.push({
        x: subX + subW * 0.5,
        y: subY,
        vx: 7.5,
        vy: aimVy,
        dmg: Math.round(28 * (craft.dmgMult || 1) * chargeMult),
        missile: true,
        life: 85
      });
    }

    for (let s = state.playerShots.length - 1; s >= 0; s--) {
      const sh = state.playerShots[s];
      sh.x += sh.vx;
      sh.y += sh.vy;
      sh.life -= 1;
      let consumed = false;

      if (Math.hypot(sh.x - enemySubX, sh.y - enemySubY) < 60) {
        const subDmg = activeRigCount > 0 ? Math.max(12, Math.round(sh.dmg * 0.65)) : sh.dmg;
        state.wakanBossHp = Math.max(0, state.wakanBossHp - subDmg);
        consumed = true;
        addSparks(sh.x, sh.y, '#38bdf8', 6);
        addPopup(enemySubX, enemySubY - 38, '-' + subDmg, '#fde047');
        if (state.wakanBossHp <= 0) {
          state.domeAbsorbedHits = 0;
          advanceWakanBossSequence(enemySubX, width, height, now);
          state.playerShots.splice(s, 1);
          break;
        }
      } else {
        for (let r = 0; r < state.drillRigs.length; r++) {
          const rig = state.drillRigs[r];
          if (!rig.destroyed && Math.hypot(sh.x - rig.x, sh.y - rig.y) < 38) {
            rig.hp = Math.max(0, rig.hp - sh.dmg);
            consumed = true;
            addSparks(rig.x, rig.y, '#fbbf24', 6);
            if (rig.hp <= 0) {
              rig.destroyed = true;
              const depthBonus = pressureOverload ? 500 : 350;
              syncCampaignWallet(depthBonus, 12);
              addPopup(rig.x, rig.y - 28, '💥 RIG #' + rig.id + ' SHUT DOWN +' + depthBonus + '!', '#4ade80');
              if (state.drillRigs.every(function (item) { return item.destroyed; })) {
                state.domeAbsorbedHits = 0;
                advanceWakanBossSequence(enemySubX, width, height, now);
              }
            }
            break;
          }
        }
      }

      if (consumed || sh.life <= 0 || sh.x > width + 20 || sh.y > height + 10) {
        state.playerShots.splice(s, 1);
        continue;
      }

      ctx.save();
      ctx.fillStyle = sh.missile ? '#fde047' : '#38bdf8';
      ctx.fillRect(sh.x - 6, sh.y - (sh.missile ? 3.5 : 2.2), 12, sh.missile ? 7 : 4.4);
      ctx.restore();
    }

    drawKineticDomeOverlay(ctx, subX, subY, 46, state.domeAbsorbedHits, now);
    updateAndDrawEnemyProjectiles(ctx, width, height, subX, subY);
    updateAndDrawSparks(ctx);
    ctx.restore();
  }

  function updateAndRender(ctx, opts) {
    if (!state.enabled || !ctx || isHubOrDossierPage() || isCommandDeckHubVisible()) return;
    preloadCampaignSprites();
    attachControlHooks();
    const now = Date.now();
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;
    const o = opts || {};
    const sec = inferSectorFromCanvas(ctx, o);
    if (!sec) return;
    state.globeFirstBoot = false;
    state.userSelectedSector = true;
    state.activeSector = sec;

    if (sec === 'detroit') {
      updateDetroitPursuitAndCombat(ctx, width, height, now, o);
    } else if (sec === 'wakan' && !isStandaloneWakansubPage()) {
      updateWakanTrenchAndCombat(ctx, width, height, now);
    } else if (sec === 'fleet' && !isStandaloneSpacefleetPage()) {
      renderUnitedBloodlineBeam(ctx, o.shipPositions, width, height, now, o);
    }

    ctx.save();
    ctx.font = '900 10.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (let j = state.popups.length - 1; j >= 0; j--) {
      const pop = state.popups[j];
      pop.y += pop.vy;
      pop.alpha -= 0.025;
      if (pop.alpha <= 0) { state.popups.splice(j, 1); continue; }
      ctx.globalAlpha = Math.max(0, pop.alpha);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.restore();
  }

  preloadCampaignSprites();
  attachControlHooks();

  window.RFLCampaigns = {
    version: '3.34',
    config: CONFIG,
    craftCatalog: CRAFT_CATALOG,
    state,
    updateAndRender,
    renderUnitedBloodlineBeam,
    preloadCampaignSprites,
    activateKineticDome,
    fireKineticMissilesAndProjectiles,
    advanceFleetBossSequence,
    advanceWakanBossSequence,
    launchStandaloneSpacefleet,
    launchStandaloneWakansub,
    openCommandDeck,
    resetDetroitCarReadyForNextRound,
    triggerNanobotCarRepair,
    nextWakanEnemySub: function () {
      state.activeWakanBossIdx = (state.activeWakanBossIdx + 1) % 2;
      state.wakanBossHp = state.wakanBossMaxHp;
      initDrillRigs(360, 260);
    },
    triggerSuperTurboBoost: function (ms) {
      const now = Date.now();
      state.turboUntil = Math.max(state.turboUntil, now + (ms || 2400));
      state.domeRoarUntil = Math.max(state.domeRoarUntil, now + 1100);
      triggerScreenShake(320, 4.8, now);
      if (typeof state.currentCarX === 'number' && typeof state.currentCarY === 'number') {
        addPopup(state.currentCarX, state.currentCarY - 30, '🔥 TURBO ROAR!', '#fde047');
        addSparks(state.currentCarX, state.currentCarY + 26, '#fb923c', 10);
      }
    },
    launchCycleForwardScout: function () {
      state.craftUpgrades.detroit.maxTier = Math.max(state.craftUpgrades.detroit.maxTier, 1);
      state.craftUpgrades.detroit.activeTier = 1;
      saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades);
      return true;
    },
    toggleHeroRig: function () {
      const det = state.craftUpgrades.detroit;
      det.maxTier = Math.max(det.maxTier, 2);
      det.activeTier = det.activeTier === 2 ? 0 : 2;
      saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades);
      return true;
    },
    triggerAidAndAssist,
    triggerWomenTrinitySurge,
    deployWakanDecoyFlare: function () { return true; },
    unlockOrSwapMeritCraft: function () { saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades); return true; },
    setSector: function (sector) {
      if (!sector) {
        state.globeFirstBoot = true;
        state.userSelectedSector = false;
        state.activeSector = null;
        hideWakanOverlaysOnGlobe();
        return;
      }
      if (sector === 'fleet' && !isStandaloneSpacefleetPage()) {
        launchStandaloneSpacefleet();
        return;
      }
      if (sector === 'wakan' && !isStandaloneWakansubPage()) {
        launchStandaloneWakansub();
        return;
      }
      state.globeFirstBoot = false;
      state.userSelectedSector = true;
      state.activeSector = isHubOrDossierPage() ? null : sector;
      if (sector !== 'fleet') {
        state.fleetTrinitySurge = false;
        state.trinityBeamUntil = 0;
      }
      if (sector === 'detroit') {
        resetDetroitCarReadyForNextRound(state.currentCarX, state.currentCarY, Date.now());
      }
      if (sector === 'wakan') {
        state.droids = [];
        if (state.drillRigs.length === 0) initDrillRigs(360, 260);
      }
    }
  };

  if (window.RFLBridge) {
    window.RFLBridge.campaigns = window.RFLCampaigns;
    if (typeof window.RFLBridge.linkModules === 'function') window.RFLBridge.linkModules();
  }
})();
