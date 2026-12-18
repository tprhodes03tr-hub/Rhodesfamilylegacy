/**
 * rfl-vanguard-campaigns.js (v3.47 - Locked MARROW MATRIX -> Vanguard Unified Hub (vanguard/index.html),
 * Space Fleet -> Command Deck Apex Brawler Preserved, & Standalone Wakan/Fleet Routing Fix)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded && window.RFLCampaignsVersion === '3.47') return;
  window.RFLCampaignsLoaded = true;
  window.RFLCampaignsVersion = '3.47';

  const REPO_PAGES_BASE = 'https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/';
  const STANDALONE_SPACEFLEET_URL = 'spacefleet.html';
  const STANDALONE_WAKANSUB_URL = 'wakan-trench.html';
  const UNIFIED_COMBAT_PORTAL_URL = 'vanguard/index.html';
  const COMMAND_DECK_URL = 'Games.html';
  const CYCLE_UNLOCK_KEY = 'rfl_313_cycle_unlock_v1';
  const CYCLE_POINTS_KEY = 'rfl_313_campaign_pts_v1';
  const MERIT_UPGRADES_KEY = 'rfl_merit_craft_upgrades_v1';

  const BEAM_DRAIN_PER_TICK = 14.5;
  const CHAPTER1_TANK_BOSS_LAP = 3;
  const CHAPTER1_TANK_BOSS_KILLS = 3;
  const WAVE_DURATION_MS = 6500;
  const DROID_WAVE_COUNT = 5;
  const ZOKITO_LOW_HULL_THRESHOLD = 45;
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
      ironcladW: 92,
      ironcladH: 104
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
      playerShipW: 66,
      playerShipH: 74,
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

  function handoffWalletAndSave() {
    try {
      const wallet = localStorage.getItem('rhodes_legacy_wallet');
      const save = localStorage.getItem('rfl_legacy_save_v1');
      if (wallet) sessionStorage.setItem('rfl_wallet_handoff', wallet);
      if (save) sessionStorage.setItem('rfl_save_handoff', save);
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
      x: null, y: null, vx: 0, vy: 0, laneIdx: 2, targetLaneIdx: 2,
      aiMode: 'stalk', modeUntil: 0, hp: 85, maxHp: 85, respawnAt: 0, lastShotAt: 0
    },
    enemyTruck: {
      x: null, y: null, vx: 0, vy: 0, laneIdx: 0, nextLaneShiftAt: 0,
      hp: 120, maxHp: 120, respawnAt: 0, lastShotAt: 0
    },
    enemyTank: { x: null, y: null, hp: 220, maxHp: 220, active: false, defeated: false, lastShotAt: 0 },
    ironclad: {
      x: null, y: null, vx: 0, hp: 280, maxHp: 280, active: false, defeated: false,
      announced: false, stridePhase: 0, nextAttackAt: 0, lastShotAt: 0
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
    wakanFishSchools: [],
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
    bossHp: 140, bossMaxHp: 140, bossShield: 24, bossMaxShield: 24, bossPower: 100,
    wakanBossHp: 280, wakanBossMaxHp: 280,
    lastDrainAt: 0, lastEnemyFireAt: 0, lastWakanFireAt: 0,
    enemyProjectiles: [], droids: [], beams: [], popups: [], sparks: [], sprites: {},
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
    if (window.RFLBridge && typeof window.RFLBridge.getRootPrefix === 'function') {
      return window.RFLBridge.getRootPrefix() || './';
    }
    const p = ((window.location && window.location.pathname) || '').toLowerCase();
    return p.indexOf('/vanguard/') !== -1 || p.endsWith('/vanguard') ? '../' : './';
  }

  function isStandaloneSpacefleetPage() {
    if (window.__RFL_STANDALONE_SPACEFLEET__ === true) return true;
    const p = ((window.location && window.location.pathname) || '').toLowerCase();
    if (p.indexOf('spacefleet') !== -1 || p.indexOf('space-fleet') !== -1 || p.indexOf('starfleet') !== -1) return true;
    if (typeof document !== 'undefined' && document.getElementById('fleetCanvas') && !document.getElementById('globeCanvas')) {
      return true;
    }
    return false;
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
    if (typeof document !== 'undefined' && document.getElementById('subCanvas') && !document.getElementById('globeCanvas')) {
      return true;
    }
    return false;
  }

  function isUnifiedCombatPortalPage() {
    const p = ((window.location && window.location.pathname) || '').toLowerCase();
    if (p.indexOf('/vanguard/') !== -1 || p.endsWith('/vanguard')) return true;
    if (typeof document !== 'undefined') {
      const txt = ((document.body && document.body.innerText) || '').toUpperCase();
      if (txt.indexOf('UNIFIED COMBAT PORTAL') !== -1) return true;
    }
    return false;
  }

  function isCommandDeckPage() {
    if (isStandaloneWakansubPage() || isStandaloneSpacefleetPage() || isUnifiedCombatPortalPage()) return false;
    const p = ((window.location && window.location.pathname) || '').toLowerCase();
    return p.indexOf('games.html') !== -1 || p === '/' || p.endsWith('/');
  }

  function resolveSpacefleetUrl() {
    return getRootPrefixSafe() + STANDALONE_SPACEFLEET_URL + '?autolaunch=1';
  }

  function resolveWakansubUrl() {
    return getRootPrefixSafe() + STANDALONE_WAKANSUB_URL;
  }

  function resolveUnifiedCombatUrl(sectorParam) {
    const isGitHubPages = window.location && /github\.io$/i.test(window.location.hostname || '');
    const base = isGitHubPages
      ? REPO_PAGES_BASE + UNIFIED_COMBAT_PORTAL_URL
      : getRootPrefixSafe() + UNIFIED_COMBAT_PORTAL_URL;
    return sectorParam ? (base + '?sector=' + encodeURIComponent(sectorParam)) : base;
  }

  function dismissFleetIntroModalIfPresent() {
    if (typeof document === 'undefined') return;
    try {
      const btns = document.querySelectorAll('button, [role="button"]');
      btns.forEach(function (b) {
        const txt = (b.textContent || '').trim().toUpperCase();
        if (txt.indexOf('LAUNCH SOLO FLAGSHIP') !== -1 || txt.indexOf('ENTER FLEET') !== -1) {
          const modalCard = b.closest ? b.closest('div[style*="position: fixed"], div[style*="position: absolute"], .modal, .overlay, .intro-card') : null;
          if (modalCard) modalCard.style.display = 'none';
          else b.click();
        }
      });
    } catch (_) {}
  }

  function applyBalancedViewportSizing(sec) {
    if (typeof document === 'undefined') return;
    const runner = document.getElementById('runnerCanvas');
    if (runner) {
      runner.style.width = '100%';
      runner.style.height = 'auto';
      runner.style.maxHeight = '320px';
    }
    if (sec === 'fleet') dismissFleetIntroModalIfPresent();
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
    handoffWalletAndSave();
    if (isCommandDeckPage()) return true;
    window.location.assign(getRootPrefixSafe() + COMMAND_DECK_URL);
    return true;
  }

  // autoStartBrawler = false -> MARROW MATRIX button goes straight to Vanguard Unified Hub (vanguard/index.html)
  // autoStartBrawler = true  -> Space Fleet victory goes straight to Command Deck Apex Side Brawler
  function openMarrowMatrixOrBrawler(ev, autoStartBrawler) {
    if (ev) {
      if (typeof ev.preventDefault === 'function') ev.preventDefault();
      if (typeof ev.stopPropagation === 'function') ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
    }
    saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades);
    handoffWalletAndSave();

    if (!autoStartBrawler) {
      state.activeSector = 'vanguard';
      state.userSelectedSector = false;
      window.location.assign(resolveUnifiedCombatUrl(''));
      return false;
    }

    state.globeFirstBoot = false;
    state.userSelectedSector = true;
    state.activeSector = 'brawler';

    if (typeof document !== 'undefined') {
      const portalBrawler = document.getElementById('portal-brawler');
      const brawlerCanvas = document.getElementById('brawlerCanvas');
      if (portalBrawler || (brawlerCanvas && brawlerCanvas.offsetParent !== null)) {
        const globe = document.getElementById('portal-globe3d');
        if (globe) globe.classList.add('hidden');
        if (portalBrawler) {
          portalBrawler.classList.remove('hidden');
          portalBrawler.style.display = '';
        }
        if (typeof window.switchPortal === 'function') {
          try { window.switchPortal('brawler'); } catch (_) {}
        }
        setTimeout(function () {
          const btns = Array.from(document.querySelectorAll('button, [role="button"]'));
          for (let i = 0; i < btns.length; i++) {
            const t = (btns[i].textContent || '').trim().toUpperCase();
            if (t.indexOf('SIDE BRAWLER') !== -1 || t.indexOf('STORY MODE') !== -1) {
              btns[i].click();
              break;
            }
          }
        }, 120);
        return true;
      }
    }

    window.location.assign(resolveUnifiedCombatUrl('brawler'));
    return false;
  }

  function launchStandaloneSpacefleet(ev) {
    if (isStandaloneSpacefleetPage()) {
      dismissFleetIntroModalIfPresent();
      return false;
    }
    if (window.__RFL_FORCE_INLINE_CHAPTERS__ === true) {
      const inlineCanvas = isCommandDeckPage() ? (document.getElementById('spaceCanvas') || document.getElementById('fleetCanvas')) : null;
      if (inlineCanvas && inlineCanvas.offsetParent !== null) {
        state.globeFirstBoot = false;
        state.userSelectedSector = true;
        state.activeSector = 'fleet';
        state.fleetPhase = 'boss';
        dismissFleetIntroModalIfPresent();
        return false;
      }
    }
    if (ev) {
      if (typeof ev.preventDefault === 'function') ev.preventDefault();
      if (typeof ev.stopPropagation === 'function') ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
    }
    state.globeFirstBoot = false;
    state.userSelectedSector = true;
    state.activeSector = 'fleet';
    saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades);
    handoffWalletAndSave();
    window.location.assign(resolveSpacefleetUrl());
    return false;
  }

  function launchStandaloneWakansub(ev) {
    if (isStandaloneWakansubPage()) return false;
    if (window.__RFL_FORCE_INLINE_CHAPTERS__ === true) {
      const inlineSub = isCommandDeckPage() ? document.getElementById('subCanvas') : null;
      if (inlineSub && inlineSub.offsetParent !== null) {
        state.globeFirstBoot = false;
        state.userSelectedSector = true;
        state.activeSector = 'wakan';
        state.wakanPhase = 'rigs';
        state.wakanWorldPanX = 0;
        state.wakanFlares = 3;
        state.wakanSonarEnergy = 100;
        state.wakanHullIntegrity = 100;
        if (typeof initDrillRigs === 'function') initDrillRigs(inlineSub.width || 360, inlineSub.height || 260);
        return false;
      }
    }
    if (ev) {
      if (typeof ev.preventDefault === 'function') ev.preventDefault();
      if (typeof ev.stopPropagation === 'function') ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
    }
    state.globeFirstBoot = false;
    state.userSelectedSector = true;
    state.activeSector = 'wakan';
    saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades);
    handoffWalletAndSave();
    window.location.assign(resolveWakansubUrl());
    return false;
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

  function isMarrowMatrixTriggerText(rawText) {
    const t = (rawText || '').toLowerCase().replace(/\s+/g, ' ').trim();
    return (
      t.indexOf('marrow matrix') !== -1 ||
      t.indexOf('merrow matrix') !== -1 ||
      t.indexOf('meryl matrix') !== -1 ||
      t.indexOf('merrill matrix') !== -1 ||
      t.indexOf('mirror matrix') !== -1 ||
      t.indexOf('unified combat') !== -1 ||
      t.indexOf('resonance hub') !== -1 ||
      t === 'matrix'
    );
  }

  function rewireMatrixButtonElement(btn) {
    if (!btn || btn.dataset.rflMatrixRewired === '1') return;
    const directLabel = [
      btn.innerText || '',
      btn.textContent || '',
      btn.getAttribute('data-sector') || '',
      btn.getAttribute('data-mode') || '',
      btn.getAttribute('data-portal') || '',
      btn.getAttribute('data-campaign') || '',
      btn.getAttribute('aria-label') || '',
      btn.id || ''
    ].join(' ');
    if (!isMarrowMatrixTriggerText(directLabel)) return;

    btn.dataset.rflMatrixRewired = '1';
    if (btn.hasAttribute('onclick')) btn.removeAttribute('onclick');
    btn.onclick = function (ev) { return openMarrowMatrixOrBrawler(ev, false); };
    btn.addEventListener('click', function (ev) { return openMarrowMatrixOrBrawler(ev, false); }, true);
    if (btn.tagName === 'A') btn.setAttribute('href', resolveUnifiedCombatUrl(''));
    if (btn.hasAttribute('data-sector')) btn.setAttribute('data-sector', 'vanguard-hub');
    if (btn.hasAttribute('data-portal')) btn.setAttribute('data-portal', 'vanguard-hub');
  }

  function scanAndRewireMatrixButtons(root) {
    if (typeof document === 'undefined') return;
    const scope = root && root.querySelectorAll ? root : document;
    if (root && root.nodeType === 1) rewireMatrixButtonElement(root);
    const nodes = scope.querySelectorAll('button, a, [role="button"], [data-sector], [data-mode], [data-portal], [data-campaign]');
    for (let i = 0; i < nodes.length; i++) rewireMatrixButtonElement(nodes[i]);
  }

  function wrapHostPortalSwitchers() {
    if (typeof window === 'undefined') return;
    ['switchPortal', 'openPortal', 'selectHubTab'].forEach(function (fnName) {
      const orig = window[fnName];
      if (typeof orig === 'function' && !orig._rflWrappedMatrix) {
        const wrapped = function (target) {
          const t = String(target || '').toLowerCase().trim();
          if (t === 'matrix' || t === 'marrow-matrix' || t === 'marrow_matrix') {
            return openMarrowMatrixOrBrawler(null, false);
          }
          if (t === 'wakan' || t === 'wakan-sub' || t === 'wakan-trench') {
            return launchStandaloneWakansub(null);
          }
          if (t === 'fleet' || t === 'spacefleet' || t === 'starfleet') {
            return launchStandaloneSpacefleet(null);
          }
          return orig.apply(this, arguments);
        };
        wrapped._rflWrappedMatrix = true;
        window[fnName] = wrapped;
      }
    });
  }

  function findTriggerButton(target) {
    if (!target || target.nodeType !== 1 || !target.closest) return null;
    return target.closest('button, a, [role="button"], [data-sector], [data-mode], [data-portal], [data-campaign]');
  }

  document.addEventListener('click', function (ev) {
    const btn = findTriggerButton(ev.target);
    if (!btn) return;
    const label = [
      btn.id || '',
      btn.getAttribute('data-sector') || '',
      btn.getAttribute('data-mode') || '',
      btn.getAttribute('data-portal') || '',
      btn.innerText || '',
      btn.textContent || ''
    ].join(' ');

    if (isMarrowMatrixTriggerText(label)) {
      openMarrowMatrixOrBrawler(ev, false);
      return;
    }
    if (isWakanSubTriggerText(label) && !isStandaloneWakansubPage()) {
      launchStandaloneWakansub(ev);
      return;
    }
    if (isSpaceFleetTriggerText(label) && !isStandaloneSpacefleetPage()) {
      launchStandaloneSpacefleet(ev);
    }
  }, true);

  function bootCampaignsV347() {
    wrapHostPortalSwitchers();
    scanAndRewireMatrixButtons(document);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootCampaignsV347);
  } else {
    bootCampaignsV347();
  }

  window.RFLCampaigns = Object.assign({}, window.RFLCampaigns || {}, {
    version: '3.47',
    state: state,
    openCommandDeck: openCommandDeck,
    openMarrowMatrixOrBrawler: openMarrowMatrixOrBrawler,
    launchStandaloneSpacefleet: launchStandaloneSpacefleet,
    launchStandaloneWakansub: launchStandaloneWakansub,
    setSector: function (sector) {
      if (sector === 'matrix') return openMarrowMatrixOrBrawler(null, false);
      if (sector === 'wakan') return launchStandaloneWakansub(null);
      if (sector === 'fleet') return launchStandaloneSpacefleet(null);
      state.activeSector = sector;
      return sector;
    }
  });
})();
