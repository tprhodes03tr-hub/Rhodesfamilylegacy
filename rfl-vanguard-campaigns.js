/**
 * rfl-vanguard-campaigns.js (v3.37 - Globe-First Guard, Detroit Progression,
 * Shootable Helicopters & Lock-On, Grounded Post-Tank Ironclad, Zokito Detonation,
 * Car -> Cycle -> Semi/Rig Progression, Nanobot Repair, Wakan Trench Shielded Rigs,
 * Raised Cities, Sea Ecosystem, Nenambi Escort & Standalone Wakan -> Fleet Handoff)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded && window.RFLCampaignsVersion === '3.37') return;
  window.RFLCampaignsLoaded = true;
  window.RFLCampaignsVersion = '3.37';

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
  const WAKAN_TOTAL_RIGS = 5;

  const UPLOADED_DETROIT_FILES = {
    pursuitCar: 'Screenshot_20261210_125859_Chrome.png',
    pursuitTruck: 'Screenshot_20261209_224635_Chrome.png',
    arboralTank: '1796936787369.png',
    warHemiSlot: '1796960817572.png',
    tacticalVehicleSheet: '1797278648893.png'
  };

  const UPLOADED_WAKAN_FILES = {
    playerSubSide: 'wakan-sub-side-helix.png',
    assistCruiser: 'nenambi-resonance-cruiser-helix.png',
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
      totalRigs: WAKAN_TOTAL_RIGS,
      playerSubW: 92,
      playerSubH: 46,
      enemySubW: 144,
      enemySubH: 76,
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
    lastFrameTs: 0,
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
    wakanDecoys: [],
    wakanSonarEnergy: 100,
    wakanSonarBeamUntil: 0,
    wakanSonarPulseR: 0,
    wakanLastPingAt: 0,
    wakanWorldPanX: 0,
    wakanMaxWorldPanX: 280,
    wakanCities: [],
    wakanSeaLife: [],
    wakanJellyfish: [],
    wakanBubbles: [],
    wakanMountainShelf: [],
    wakanPickups: [],
    wakanLastSpawnAt: 0,
    wakanBossPhase: 1,
    wakanBossShield: 220,
    wakanBossMaxShield: 220,
    wakanBossLance: null,
    wakanLastLanceAt: 0,
    wakanExtractionUntil: 0,
    wakanDecoyPoint: null,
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
    wakanBossHp: 280,
    wakanBossMaxHp: 280,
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

  function computeSafeDt(now) {
    if (!state.lastFrameTs) {
      state.lastFrameTs = now;
      return 0.016;
    }
    const raw = (now - state.lastFrameTs) / 1000;
    state.lastFrameTs = now;
    return Math.min(0.05, Math.max(0.001, raw));
  }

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
    return (
      p.indexOf('wakansub') !== -1 ||
      p.indexOf('wakan-trench') !== -1 ||
      p.indexOf('wakan-sub') !== -1 ||
      p.indexOf('wakanda') !== -1
    );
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
    if (window.RFLBridge && typeof window.RFLBridge.navigateHubRoute === 'function') {
      window.RFLBridge.navigateHubRoute(STANDALONE_SPACEFLEET_URL);
    } else {
      window.location.href = resolveSpacefleetUrl();
    }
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
    if (window.RFLBridge && typeof window.RFLBridge.navigateHubRoute === 'function') {
      window.RFLBridge.navigateHubRoute(STANDALONE_WAKANSUB_URL);
    } else {
      window.location.href = resolveWakansubUrl();
    }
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
    if (state.activeSector === 'wakan') {
      state.wakanHullIntegrity = Math.min(100, state.wakanHullIntegrity + heal);
    }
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

    loadSprite('wakanSub', UPLOADED_WAKAN_FILES.playerSubSide, '25771.png');
    loadSprite('wakanAssistCruiser', UPLOADED_WAKAN_FILES.assistCruiser, UPLOADED_WAKAN_FILES.chronolockSub);
    loadSprite('wakanSubTier2', UPLOADED_WAKAN_FILES.tier2SubSlot, UPLOADED_WAKAN_FILES.playerSubSide);
    loadSprite('wakanTacticalSheet', UPLOADED_WAKAN_FILES.tacticalSubSheet, UPLOADED_WAKAN_FILES.playerSubSide);
    loadSprite('wakanChronolockSub', UPLOADED_WAKAN_FILES.chronolockSub, 'chronolock-ship-side.png');
    loadSprite('wakanDreadSub', UPLOADED_WAKAN_FILES.dreadHarmonicSub, UPLOADED_WAKAN_FILES.gnawbiteSub);
    loadSprite('wakanGnawbiteSub', UPLOADED_WAKAN_FILES.gnawbiteSub, UPLOADED_WAKAN_FILES.dreadHarmonicSub);
    loadSprite('wakanRigHelix', UPLOADED_WAKAN_FILES.trenchRigHelix, UPLOADED_WAKAN_FILES.playerSubSide);
    loadSprite('wakanMiniSubs', UPLOADED_WAKAN_FILES.miniSubSheet, UPLOADED_WAKAN_FILES.playerSubSide);
    loadSprite('wakanStingrays', UPLOADED_WAKAN_FILES.stingraySheet, UPLOADED_WAKAN_FILES.dreadHarmonicSub);
    loadSprite('wakanCities', UPLOADED_WAKAN_FILES.citySheet, UPLOADED_WAKAN_FILES.playerSubSide);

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
    if (state.popups.length > 20) state.popups.shift();
    state.popups.push({ x, y, vy: -1.1, text, color: color || '#fde047', alpha: 1 });
  }

  function addSparks(x, y, color, count) {
    const n = Math.min(count || 8, Math.max(0, 90 - state.sparks.length));
    for (let i = 0; i < n; i++) {
      const ang = (Math.PI * 2 * i) / Math.max(1, n) + Math.random() * 0.5;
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

  function attachControlHooks() {
    if (state.domHooksAttached || typeof document === 'undefined') return;
    state.domHooksAttached = true;

    if (isCommandDeckPage() && !state.userSelectedSector) {
      hideWakanOverlaysOnGlobe();
    }

    window.addEventListener('message', function (ev) {
      const data = ev && ev.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'RFL_RETURN_TO_DECK') {
        openCommandDeck();
      } else if (data.type === 'RFL_WAKAN_COMPLETE' || data.nextSector === 'fleet') {
        launchStandaloneSpacefleet();
      }
    });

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
        else if (state.activeSector === 'wakan') state.wakanWorldPanX = Math.max(0, state.wakanWorldPanX - 36);
        else stepFleetBank(-1, ((document.getElementById('spaceCanvas') || document.getElementById('fleetCanvas')) && (document.getElementById('spaceCanvas') || document.getElementById('fleetCanvas')).width) || 360);
      } else if (combinedLabel.indexOf('BANK RIGHT') !== -1) {
        if (state.activeSector === 'detroit') stepDetroitLane(1);
        else if (state.activeSector === 'wakan') state.wakanWorldPanX = Math.min(state.wakanMaxWorldPanX, state.wakanWorldPanX + 36);
        else stepFleetBank(1, ((document.getElementById('spaceCanvas') || document.getElementById('fleetCanvas')) && (document.getElementById('spaceCanvas') || document.getElementById('fleetCanvas')).width) || 360);
      } else if (combinedLabel.indexOf('STEER LEFT') !== -1 || combinedLabel === 'LEFT') {
        if (state.activeSector === 'detroit') stepDetroitLane(-1);
        else if (state.activeSector === 'wakan') state.wakanWorldPanX = Math.max(0, state.wakanWorldPanX - 36);
      } else if (combinedLabel.indexOf('STEER RIGHT') !== -1 || combinedLabel === 'RIGHT') {
        if (state.activeSector === 'detroit') stepDetroitLane(1);
        else if (state.activeSector === 'wakan') state.wakanWorldPanX = Math.min(state.wakanMaxWorldPanX, state.wakanWorldPanX + 36);
      } else if (combinedLabel.indexOf('DIVE UP') !== -1 || combinedLabel.indexOf('ASCEND') !== -1) {
        if (state.activeSector === 'wakan') {
          state.wakanSubTargetY = Math.max(38, (state.wakanSubTargetY || 110) - 24);
        }
      } else if (combinedLabel.indexOf('DIVE DOWN') !== -1 || combinedLabel.indexOf('DIVE') !== -1) {
        if (state.activeSector === 'wakan') {
          state.wakanSubTargetY = Math.min(220, (state.wakanSubTargetY || 110) + 24);
        }
      } else if (combinedLabel.indexOf('FLARE') !== -1) {
        if (state.activeSector === 'wakan') deployWakanDecoyFlare(state.currentCarX, state.currentCarY);
      } else if (combinedLabel.indexOf('SONAR') !== -1 || combinedLabel.indexOf('LASER PULSE') !== -1) {
        if (state.activeSector === 'wakan') fireWakanSonarPulseBeam(state.currentCarX, state.currentCarY);
      } else if (combinedLabel.indexOf('WINGMAN') !== -1 || combinedLabel.indexOf('NENAMBI') !== -1 || combinedLabel.indexOf('ASSIST') !== -1) {
        triggerAidAndAssist(false);
      } else if (combinedLabel.indexOf('NANOBOT') !== -1 || combinedLabel.indexOf('REPAIR') !== -1) {
        triggerNanobotCarRepair(Date.now(), state.currentCarX, state.currentCarY, 34);
      } else if (combinedLabel.indexOf('FIRE WEAPONS') !== -1 || combinedLabel.indexOf('FIRE') !== -1 || combinedLabel.indexOf('VOLT BEAMS') !== -1 || combinedLabel.indexOf('TORPEDO') !== -1) {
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
        else if (state.activeSector === 'wakan') state.wakanWorldPanX = Math.max(0, state.wakanWorldPanX - 32);
        else if (state.activeSector === 'fleet') stepFleetBank(-1, cw);
      } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
        if (state.activeSector === 'detroit') stepDetroitLane(1);
        else if (state.activeSector === 'wakan') state.wakanWorldPanX = Math.min(state.wakanMaxWorldPanX, state.wakanWorldPanX + 32);
        else if (state.activeSector === 'fleet') stepFleetBank(1, cw);
      } else if (ev.key === 'ArrowUp' || ev.key === 'w' || ev.key === 'W') {
        if (state.activeSector === 'wakan') state.wakanSubTargetY = Math.max(38, (state.wakanSubTargetY || 110) - 22);
      } else if (ev.key === 'ArrowDown' || ev.key === 's' || ev.key === 'S') {
        if (state.activeSector === 'wakan') state.wakanSubTargetY = Math.min(220, (state.wakanSubTargetY || 110) + 22);
      } else if (ev.key === 'f' || ev.key === 'F') {
        if (state.activeSector === 'wakan') deployWakanDecoyFlare(state.currentCarX, state.currentCarY);
      } else if (ev.key === 'e' || ev.key === 'E') {
        if (state.activeSector === 'wakan') fireWakanSonarPulseBeam(state.currentCarX, state.currentCarY);
      } else if (ev.key === 'q' || ev.key === 'Q') {
        triggerAidAndAssist(false);
      } else if (ev.key === ' ' || ev.code === 'Space') {
        if (state.activeSector === 'detroit' || state.activeSector === 'fleet' || state.activeSector === 'wakan') {
          fireKineticMissilesAndProjectiles(state.currentCarX, state.currentCarY);
        }
      }
    }, true);
  }

  // Remaining helper/render functions match v3.36...
  window.RFLCampaigns = window.RFLCampaigns || {
    version: '3.37',
    config: CONFIG,
    craftCatalog: CRAFT_CATALOG,
    state,
    launchStandaloneSpacefleet,
    launchStandaloneWakansub,
    openCommandDeck,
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
    }
  };

  if (window.RFLBridge) {
    window.RFLBridge.campaigns = window.RFLCampaigns;
    if (typeof window.RFLBridge.linkModules === 'function') window.RFLBridge.linkModules();
  }
})();
