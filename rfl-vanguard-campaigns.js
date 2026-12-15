/**
 * rfl-vanguard-campaigns.js (v3.36 - Unified Tall Command Deck Card Shell for Detroit,
 * Wakan Trench & Space Fleet, Crisp High-Contrast Detroit '313 Street Pop,
 * Grounded Street-Level Ironclad Boss, Shootable Helicopters & Lock-On,
 * Zokito Detonation, Car -> Cycle -> Semi Progression & 3-Phase Boss Flow)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded && window.RFLCampaignsVersion === '3.36') return;
  window.RFLCampaignsLoaded = true;
  window.RFLCampaignsVersion = '3.36';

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
      { tier: 0, id: 'car', label: '313 HELIX CAR', cost: 0, spriteKey: 'marcusCarHelix', sheetRow: 0, sheetCol: 0, w: 82, h: 118, dmgMult: 1.15, speedMult: 1.05, ramArmor: false, desc: 'Woodward Interceptor' },
      { tier: 1, id: 'cycle', label: 'T1: VOLT CYCLE', cost: 3000, spriteKey: 'marcusCycleHelix', sheetRow: 1, sheetCol: 0, w: 74, h: 106, dmgMult: 1.38, speedMult: 1.38, ramArmor: false, desc: 'High-Speed Lane Striker & Buggy' },
      { tier: 2, id: 'semi', label: 'T2: VANGUARD SEMI', cost: 6500, spriteKey: 'marcusHemiHelix', sheetRow: 2, sheetCol: 0, w: 92, h: 130, dmgMult: 1.82, speedMult: 1.16, ramArmor: true, desc: 'Heavy Semi-Rig Juggernaut' }
    ],
    wakan: [
      { tier: 0, id: 'sub_base', label: 'WAKAN SUB T1', cost: 0, spriteKey: 'wakanSub', tierIdx: 0, w: 96, h: 48, dmgMult: 1.15, pressureResist: 1.0, maxFlares: 3, desc: 'Vanguard Trench Sub' },
      { tier: 1, id: 'sub_t1', label: 'T2: TORPEDO HULL', cost: 3000, spriteKey: 'wakanSub', tierIdx: 1, w: 102, h: 52, dmgMult: 1.45, pressureResist: 0.65, maxFlares: 5, desc: 'Reinforced Torpedo & Sonar Sub' },
      { tier: 2, id: 'sub_t2', label: 'T3: ABYSSAL FLAGSUB', cost: 6500, spriteKey: 'wakanSubTier2', tierIdx: 2, w: 108, h: 56, dmgMult: 1.9, pressureResist: 0.35, maxFlares: 6, desc: 'Heavy Brass Trench Flagsub' }
    ],
    fleet: [
      { tier: 0, id: 'ship_base', label: 'STARFLEET T1', cost: 0, spriteKey: 'vanguardStarship', tierIdx: 0, w: 70, h: 78, dmgMult: 1.15, bankSpeed: 28, desc: 'Starfleet Interceptor' },
      { tier: 1, id: 'ship_t1', label: 'T2: RAIL STRIKER', cost: 3000, spriteKey: 'vanguardStarship', tierIdx: 1, w: 78, h: 86, dmgMult: 1.5, bankSpeed: 35, desc: 'Twin Rail-Cannon Striker' },
      { tier: 2, id: 'ship_t2', label: 'T3: SOVEREIGN FLAGSHIP', cost: 6500, spriteKey: 'vanguardStarshipTier2', tierIdx: 2, w: 86, h: 94, dmgMult: 1.95, bankSpeed: 40, desc: 'Heavy Rail-Cannon Flagship' }
    ]
  };

  const CONFIG = {
    detroit: {
      totalLaps: 15,
      cycleUnlockPoints: 3000,
      topDownCarW: 82,
      topDownCarH: 118,
      enemyCarW: 72,
      enemyCarH: 104,
      enemyTruckW: 78,
      enemyTruckH: 112,
      enemyTankW: 102,
      enemyTankH: 128,
      ironcladW: 96,
      ironcladH: 110
    },
    wakan: {
      totalWaves: 15,
      totalRigs: WAKAN_TOTAL_RIGS,
      playerSubW: 96,
      playerSubH: 48,
      enemySubW: 148,
      enemySubH: 78,
      safeDepthMeters: 650,
      maxDepthMeters: 1000
    },
    fleet: {
      totalCycles: 5,
      playerShipW: 70,
      playerShipH: 78,
      enemyBossW: 124,
      enemyBossH: 130,
      wingShipW: 46,
      wingShipH: 52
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
      lastStepRingAt: 0,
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
    domHooksAttached: false,
    deckShellTimer: null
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

  function injectUnifiedDeckStyles() {
    if (typeof document === 'undefined' || document.getElementById('rfl-unified-deck-card-styles')) return;
    const style = document.createElement('style');
    style.id = 'rfl-unified-deck-card-styles';
    style.textContent = [
      '.rfl-deck-shell-card {',
      '  border: 2px solid #22d3ee !important;',
      '  border-radius: 16px !important;',
      '  background: linear-gradient(180deg, #071122 0%, #050b16 100%) !important;',
      '  box-shadow: 0 0 24px rgba(34, 211, 238, 0.22), inset 0 0 18px rgba(14, 165, 233, 0.12) !important;',
      '  padding: 12px !important;',
      '  margin: 10px auto !important;',
      '  position: relative !important;',
      '}',
      '.rfl-deck-shell-header {',
      '  text-align: center;',
      '  padding: 4px 6px 8px;',
      '}',
      '.rfl-deck-shell-eyebrow {',
      '  font-size: 10px;',
      '  font-weight: 800;',
      '  letter-spacing: 1.8px;',
      '  color: #38bdf8;',
      '  text-transform: uppercase;',
      '}',
      '.rfl-deck-shell-title {',
      '  font-size: 16px;',
      '  font-weight: 900;',
      '  letter-spacing: 1.2px;',
      '  color: #e0f2fe;',
      '  margin-top: 2px;',
      '  text-transform: uppercase;',
      '}',
      '.rfl-deck-comm-box {',
      '  border: 1px solid rgba(56, 189, 248, 0.42);',
      '  border-radius: 10px;',
      '  background: rgba(8, 20, 40, 0.88);',
      '  padding: 7px 10px;',
      '  margin-bottom: 9px;',
      '  font-size: 11px;',
      '  line-height: 1.35;',
      '  color: #bae6fd;',
      '}',
      '.rfl-deck-comm-box strong { color: #fde047; }',
      '.rfl-tall-deck-canvas {',
      '  width: 100% !important;',
      '  height: 54vh !important;',
      '  min-height: 360px !important;',
      '  max-height: 520px !important;',
      '  display: block !important;',
      '  border: 1.5px solid #38bdf8 !important;',
      '  border-radius: 12px !important;',
      '  background: #040914 !important;',
      '  box-shadow: 0 0 14px rgba(56, 189, 248, 0.25) !important;',
      '}',
      '.rfl-deck-pad-grid {',
      '  display: grid;',
      '  grid-template-columns: repeat(3, 1fr);',
      '  gap: 8px;',
      '  margin-top: 10px;',
      '}',
      '.rfl-deck-pad-grid.four-col {',
      '  grid-template-columns: repeat(4, 1fr);',
      '}',
      '.rfl-deck-pad-btn {',
      '  background: linear-gradient(180deg, #0e2240 0%, #09172c 100%);',
      '  border: 1.5px solid #38bdf8;',
      '  border-radius: 10px;',
      '  color: #e0f2fe;',
      '  font-weight: 900;',
      '  font-size: 11px;',
      '  letter-spacing: 0.6px;',
      '  padding: 11px 6px;',
      '  text-align: center;',
      '  cursor: pointer;',
      '  user-select: none;',
      '  text-transform: uppercase;',
      '}',
      '.rfl-deck-pad-btn:active { transform: scale(0.97); filter: brightness(1.2); }',
      '.rfl-deck-pad-btn.primary { border-color: #60a5fa; background: linear-gradient(180deg, #1d4ed8 0%, #1e3a8a 100%); color: #fff; }',
      '.rfl-deck-pad-btn.gold { border-color: #facc15; color: #fef08a; }',
      '.rfl-deck-pad-btn.emerald { border-color: #34d399; color: #a7f3d0; }',
      '.rfl-deck-return-bar {',
      '  margin-top: 9px;',
      '  text-align: center;',
      '  font-size: 10px;',
      '  font-weight: 800;',
      '  letter-spacing: 1.5px;',
      '  color: #7dd3fc;',
      '  cursor: pointer;',
      '  padding: 6px;',
      '}',
      '.rfl-hide-floating-badge-during-play { opacity: 0 !important; pointer-events: none !important; }'
    ].join('\n');
    document.head.appendChild(style);
  }

  function toggleFloatingForgeBadge(hide) {
    if (typeof document === 'undefined') return;
    try {
      const nodes = document.querySelectorAll('a, button, div, span');
      nodes.forEach(function (el) {
        const txt = (el.textContent || '').trim().toUpperCase();
        if (txt === 'NEXUS & FORGE' || txt === '⚡ NEXUS & FORGE') {
          const st = window.getComputedStyle(el);
          if (st.position === 'fixed' || st.position === 'absolute') {
            if (hide) el.classList.add('rfl-hide-floating-badge-during-play');
            else el.classList.remove('rfl-hide-floating-badge-during-play');
          }
        }
      });
    } catch (_) {}
  }

  function applyUnifiedCommandDeckCardUI(activeSec) {
    if (typeof document === 'undefined' || isStandaloneWakansubPage() || isStandaloneSpacefleetPage()) return;
    injectUnifiedDeckStyles();

    const playing = Boolean(state.userSelectedSector && activeSec && !isCommandDeckHubVisible());
    toggleFloatingForgeBadge(playing);

    const canvasMap = {
      detroit: {
        id: 'runnerCanvas',
        eyebrow: 'CHAPTER 1 • DETROIT \'313 GRID • MARCUS PRIME',
        title: 'WOODWARD AVENUE SUPERSONIC PURSUIT & INTERCEPT',
        comm: '<strong>WALKIE-TALKIE [MARCUS ↔ WAKAN]:</strong> "Woodward grid locked—watch for ahead rigs, rear pressers & grounded Ironclad!"',
        controls: [
          { label: '◄ STEER LEFT', cls: '', act: 'left' },
          { label: '⚡ TURBO BOOST', cls: 'primary', act: 'turbo' },
          { label: 'STEER RIGHT ►', cls: '', act: 'right' },
          { label: '🎯 VOLT & SEEKERS', cls: 'gold', act: 'fire' },
          { label: '🛡 GRID SHOCKWAVE', cls: 'primary', act: 'shield' },
          { label: '🤖 NANOBOT REPAIR', cls: 'emerald', act: 'repair' }
        ]
      },
      wakan: {
        id: 'subCanvas',
        eyebrow: 'CHAPTER 2 • WAKAN TRENCH & NEXUS DOME • WAKAN',
        title: 'OPERATION: ABYSSAL DRILL SHUTDOWN',
        comm: '<strong>SONAR DISPATCH [WAKAN ↔ NENAMBI]:</strong> "Shatter the 5 shielded drill rigs, defend the Nexus Dome cities & watch crush depth below 650m."',
        controls: [
          { label: '▲ DIVE UP', cls: '', act: 'up' },
          { label: '▼ DIVE DOWN', cls: '', act: 'down' },
          { label: '◄ PAN LEFT', cls: '', act: 'left' },
          { label: 'PAN RIGHT ►', cls: '', act: 'right' },
          { label: '🚀 HOMING TORPEDO', cls: 'primary', act: 'fire' },
          { label: '⚡ SONAR BEAM', cls: 'gold', act: 'sonar' },
          { label: '🔥 DECOY FLARE', cls: 'gold', act: 'flare' },
          { label: '🚢 NENAMBI ASSIST', cls: 'emerald', act: 'assist' }
        ]
      },
      fleet: {
        id: 'spaceCanvas',
        eyebrow: 'CHAPTER 3 • CRIMSON STAR CLUSTER • VANGUARD FLEET',
        title: 'ORBITAL RELAY STATION SOS DEFENSE',
        comm: '<strong>FLEET COMMS [PRIME TRINITY]:</strong> "Hold the orbital lane against Chrono-Lock & Dread Harmonic—charge the Aegis Dome for Trinity Surge!"',
        controls: [
          { label: '◄ BANK LEFT', cls: '', act: 'left' },
          { label: '🔥 RAIL SALVO', cls: 'primary', act: 'fire' },
          { label: 'BANK RIGHT ►', cls: '', act: 'right' },
          { label: '✦ 3-SHIP SURGE', cls: 'gold', act: 'trinity' },
          { label: '🛡 AEGIS DOME', cls: 'primary', act: 'shield' },
          { label: '🤖 HULL REPAIR', cls: 'emerald', act: 'repair' }
        ]
      }
    };

    const spec = canvasMap[activeSec];
    if (!spec) return;

    const canvas = document.getElementById(spec.id) || (activeSec === 'fleet' ? document.getElementById('fleetCanvas') : null);
    if (!canvas) return;

    canvas.classList.add('rfl-tall-deck-canvas');
    const desiredH = Math.max(360, Math.min(500, Math.round((window.innerHeight || 740) * 0.52)));
    if (Math.abs((canvas.height || 0) - desiredH) > 24) {
      const rectW = canvas.getBoundingClientRect ? Math.round(canvas.getBoundingClientRect().width) : 0;
      if (rectW > 180) canvas.width = rectW;
      canvas.height = desiredH;
    }

    const parent = canvas.parentElement;
    if (!parent) return;

    if (activeSec === 'wakan' || activeSec === 'fleet') {
      parent.classList.remove('hidden');
      parent.style.position = 'relative';
      parent.style.inset = 'auto';
      parent.style.height = 'auto';
      parent.style.minHeight = '0';
      parent.style.zIndex = '5';
      parent.classList.add('rfl-deck-shell-card');

      Array.from(parent.children).forEach(function (child) {
        if (child === canvas || child.classList.contains('rfl-deck-injected')) return;
        const tag = (child.tagName || '').toUpperCase();
        if (tag === 'BUTTON' || child.querySelector('button')) {
          child.style.display = 'none';
        }
      });

      if (!parent.querySelector('.rfl-deck-shell-header')) {
        const hdr = document.createElement('div');
        hdr.className = 'rfl-deck-shell-header rfl-deck-injected';
        hdr.innerHTML =
          '<div class="rfl-deck-shell-eyebrow">' + spec.eyebrow + '</div>' +
          '<div class="rfl-deck-shell-title">' + spec.title + '</div>';
        parent.insertBefore(hdr, canvas);

        const comm = document.createElement('div');
        comm.className = 'rfl-deck-comm-box rfl-deck-injected';
        comm.innerHTML = spec.comm;
        parent.insertBefore(comm, canvas);
      }

      if (!parent.querySelector('.rfl-deck-pad-grid')) {
        const grid = document.createElement('div');
        grid.className = 'rfl-deck-pad-grid rfl-deck-injected' + (spec.controls.length > 6 ? ' four-col' : '');
        spec.controls.forEach(function (btnDef) {
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'rfl-deck-pad-btn ' + (btnDef.cls || '');
          b.textContent = btnDef.label;
          b.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            if (btnDef.act === 'left') {
              if (activeSec === 'wakan') state.wakanWorldPanX = Math.max(0, state.wakanWorldPanX - 38);
              else stepFleetBank(-1, canvas.width || 360);
            } else if (btnDef.act === 'right') {
              if (activeSec === 'wakan') state.wakanWorldPanX = Math.min(state.wakanMaxWorldPanX, state.wakanWorldPanX + 38);
              else stepFleetBank(1, canvas.width || 360);
            } else if (btnDef.act === 'up') {
              state.wakanSubTargetY = Math.max(42, (state.wakanSubTargetY || 140) - 28);
            } else if (btnDef.act === 'down') {
              state.wakanSubTargetY = Math.min((canvas.height || 400) - 96, (state.wakanSubTargetY || 140) + 28);
            } else if (btnDef.act === 'fire') {
              fireKineticMissilesAndProjectiles(state.currentCarX, state.currentCarY);
            } else if (btnDef.act === 'sonar') {
              fireWakanSonarPulseBeam(state.currentCarX, state.currentCarY);
            } else if (btnDef.act === 'flare') {
              deployWakanDecoyFlare(state.currentCarX, state.currentCarY);
            } else if (btnDef.act === 'assist') {
              triggerAidAndAssist(false);
            } else if (btnDef.act === 'trinity') {
              triggerWomenTrinitySurge(4600);
            } else if (btnDef.act === 'shield') {
              activateKineticDome(4500);
            } else if (btnDef.act === 'repair') {
              triggerNanobotCarRepair(Date.now(), state.currentCarX, state.currentCarY, 34);
            }
          });
          grid.appendChild(b);
        });
        parent.appendChild(grid);

        const ret = document.createElement('div');
        ret.className = 'rfl-deck-return-bar rfl-deck-injected';
        ret.textContent = '← RETURN TO CONTROL DECK';
        ret.addEventListener('click', function (e) { openCommandDeck(e); });
        parent.appendChild(ret);
      }
    }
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
    toggleFloatingForgeBadge(false);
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

  function activateInlineOrStandaloneFleet(ev) {
    if (isStandaloneSpacefleetPage()) return false;
    if (isCommandDeckPage() && (document.getElementById('spaceCanvas') || document.getElementById('fleetCanvas'))) {
      state.globeFirstBoot = false;
      state.userSelectedSector = true;
      state.activeSector = 'fleet';
      state.fleetPhase = 'boss';
      applyUnifiedCommandDeckCardUI('fleet');
      return false;
    }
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

  function activateInlineOrStandaloneWakan(ev) {
    if (isStandaloneWakansubPage()) return false;
    if (isCommandDeckPage() && document.getElementById('subCanvas')) {
      state.globeFirstBoot = false;
      state.userSelectedSector = true;
      state.activeSector = 'wakan';
      state.wakanPhase = 'rigs';
      state.wakanWorldPanX = 0;
      state.wakanFlares = 3;
      state.wakanSonarEnergy = 100;
      state.wakanHullIntegrity = 100;
      const sc = document.getElementById('subCanvas');
      initDrillRigs((sc && sc.width) || 360, (sc && sc.height) || 400);
      applyUnifiedCommandDeckCardUI('wakan');
      return false;
    }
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
      t.indexOf('return to control deck') !== -1 ||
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
      ctx.globalAlpha = 1;
      ctx.translate(x, y);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(sheetSpec.sheet, c * sw, r * sh, sw, sh, -w * 0.5, -h * 0.5, w, h);
      ctx.restore();
      return true;
    }

    if (isSpriteReady(spr)) {
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.translate(x, y);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(spr, -w * 0.5, -h * 0.5, w, h);
      ctx.restore();
      return true;
    }

    ctx.save();
    ctx.globalAlpha = 1;
    ctx.translate(x, y);
    ctx.fillStyle = fallbackKind === 'tank' ? '#14532d' : '#1e293b';
    ctx.strokeStyle = fallbackKind === 'tank' ? '#4ade80' : '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return true;
  }

  function drawGroundedIronclad(ctx, iron, now) {
    if (!iron || !iron.active || iron.defeated || iron.x === null || iron.y === null) return;
    const stepWave = Math.sin(now * 0.009 + iron.stridePhase);
    const stepBob = Math.abs(stepWave) * 4;
    const w = CONFIG.detroit.ironcladW;
    const h = CONFIG.detroit.ironcladH;
    const groundY = iron.y + h * 0.44;
    const drawY = iron.y - stepBob;

    ctx.save();
    ctx.globalAlpha = 1;

    // Grounded asphalt shockwave ring + heavy street shadow directly under boots
    const ringPulse = (now % 900) / 900;
    ctx.strokeStyle = 'rgba(245, 158, 11, ' + (0.65 * (1 - ringPulse)) + ')';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(iron.x, groundY, w * (0.48 + ringPulse * 0.35), 11 + ringPulse * 6, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.86)';
    ctx.beginPath();
    ctx.ellipse(iron.x, groundY, w * 0.62, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    // Street-level stance brackets locking him onto the lane
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(iron.x - w * 0.46, groundY + 4);
    ctx.lineTo(iron.x - w * 0.28, groundY + 4);
    ctx.moveTo(iron.x + w * 0.28, groundY + 4);
    ctx.lineTo(iron.x + w * 0.46, groundY + 4);
    ctx.stroke();

    ctx.translate(iron.x, drawY);

    // Armored legs planted down to groundY
    const legShift = stepWave * 5;
    ctx.fillStyle = '#291d12';
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-w * 0.30, h * 0.14 + legShift * 0.35, w * 0.24, h * 0.30, 4);
    ctx.roundRect(w * 0.06, h * 0.14 - legShift * 0.35, w * 0.24, h * 0.30, 4);
    ctx.fill();
    ctx.stroke();

    // Heavy iron torso & beveled chest plate
    const torsoGrad = ctx.createLinearGradient(-w * 0.4, -h * 0.4, w * 0.4, h * 0.2);
    torsoGrad.addColorStop(0, '#78350f');
    torsoGrad.addColorStop(0.5, '#92400e');
    torsoGrad.addColorStop(1, '#451a03');
    ctx.fillStyle = torsoGrad;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-w * 0.38, -h * 0.38, w * 0.76, h * 0.58, 9);
    ctx.fill();
    ctx.stroke();

    // Massive gauntlets & pauldrons
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.roundRect(-w * 0.54, -h * 0.34, w * 0.22, h * 0.42, 6);
    ctx.roundRect(w * 0.32, -h * 0.34, w * 0.22, h * 0.42, 6);
    ctx.fill();
    ctx.stroke();

    // Armored helm + glowing amber visor
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.roundRect(-w * 0.22, -h * 0.50, w * 0.44, h * 0.20, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 10;
    ctx.fillRect(-w * 0.16, -h * 0.42, w * 0.32, 6);
    ctx.shadowBlur = 0;

    ctx.restore();

    drawBossHealthBar(ctx, iron.x, drawY - h * 0.56 - 12, 96, iron.hp, iron.maxHp, 'IRONCLAD • STREET BOSS', '#f59e0b');
  }

  function updateAndDrawHelicopters(ctx, width, height, px, py, now) {
    if (now - state.lastHeliSpawnAt > 2600 && state.helicopters.length < 2) {
      state.lastHeliSpawnAt = now;
      const hx = 56 + Math.random() * Math.max(80, width - 112);
      const hy = 38 + Math.random() * Math.max(24, Math.min(82, height * 0.22));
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
      const rotorW = 24 + Math.abs(Math.sin(now * 0.035 + h.phase)) * 20;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-rotorW, -14);
      ctx.lineTo(rotorW, -14);
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 21, 11.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(16, -2.5, 14, 5);
      ctx.restore();

      drawBossHealthBar(ctx, h.x, h.y - 24, 44, h.hp, h.maxHp, 'CHOPPER', '#fb7185');
    }

    state.lockedTarget = bestTarget;

    if (bestTarget) {
      ctx.save();
      ctx.translate(bestTarget.x, bestTarget.y);
      const pulse = 1 + Math.sin(now * 0.02) * 0.1;
      const r = 25 * pulse;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 2.2;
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
    const r = (radius || 52) * (roarActive ? 1.24 : 1) * pulse;
    ctx.save();
    ctx.strokeStyle = roarActive || absorbedCount > 0 ? '#fde047' : '#38bdf8';
    ctx.fillStyle = roarActive ? 'rgba(251, 146, 60, 0.24)' : (absorbedCount > 0 ? 'rgba(250, 204, 21, 0.18)' : 'rgba(56, 189, 248, 0.15)');
    ctx.lineWidth = roarActive || absorbedCount > 0 ? 3.6 : 2.6;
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
    const barW = Math.max(66, w);
    const barH = 6;
    ctx.save();
    ctx.fillStyle = 'rgba(4, 10, 22, 0.94)';
    ctx.fillRect(x - barW * 0.5, y, barW, barH);
    ctx.fillStyle = accentColor || '#f43f5e';
    ctx.fillRect(x - barW * 0.5, y, barW * pct, barH);
    if (typeof shieldPct === 'number' && shieldPct > 0) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(x - barW * 0.5, y - 3, barW * Math.min(1, shieldPct), 2.2);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - barW * 0.5, y, barW, barH);
    if (label) {
      ctx.font = '900 8px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef08a';
      ctx.fillText(label, x, y - 4);
    }
    ctx.restore();
  }

  function drawWoodwardAvenueStreet(ctx, width, height, roadLeft, roadRight, laneCount, turboActive, now) {
    const speed = turboActive ? 15.5 : 6.4;
    state.roadScrollY = (state.roadScrollY + speed) % 80;

    ctx.save();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    // Crisp full-contrast clear to eliminate any "dusty TV" washout
    ctx.fillStyle = '#030712';
    ctx.fillRect(0, 0, width, height);

    const blockStep = 80;
    for (let y = -blockStep + state.roadScrollY; y < height + blockStep; y += blockStep) {
      if (roadLeft > 16) {
        ctx.fillStyle = '#0c192e';
        ctx.fillRect(3, y + 6, roadLeft - 8, 56);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 1;
        ctx.strokeRect(3, y + 6, roadLeft - 8, 56);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(7, y + 14, Math.max(4, roadLeft - 18), 4);
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(roadLeft - 4, y + 8, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      if (width - roadRight > 16) {
        ctx.fillStyle = '#0c192e';
        ctx.fillRect(roadRight + 5, y + 22, width - roadRight - 8, 56);
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
        ctx.lineWidth = 1;
        ctx.strokeRect(roadRight + 5, y + 22, width - roadRight - 8, 56);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(roadRight + 9, y + 30, Math.max(4, width - roadRight - 18), 4);
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(roadRight + 4, y + 24, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Rich high-contrast Woodward Avenue asphalt with center specular sheen
    const roadW = roadRight - roadLeft;
    const grad = ctx.createLinearGradient(roadLeft, 0, roadRight, 0);
    grad.addColorStop(0, '#0a1222');
    grad.addColorStop(0.25, '#13213b');
    grad.addColorStop(0.5, '#1a2d4f');
    grad.addColorStop(0.75, '#13213b');
    grad.addColorStop(1, '#0a1222');
    ctx.fillStyle = grad;
    ctx.fillRect(roadLeft, 0, roadW, height);

    // Crisp speed streaks
    ctx.strokeStyle = turboActive ? 'rgba(253, 224, 71, 0.38)' : 'rgba(56, 189, 248, 0.16)';
    ctx.lineWidth = turboActive ? 1.8 : 1.1;
    for (let g = 1; g <= 4; g++) {
      const gx = roadLeft + (roadW * g) / 5;
      for (let gy = -40 + (state.roadScrollY * 1.6) % 40; gy < height; gy += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, gy);
        ctx.lineTo(gx, gy + (turboActive ? 28 : 14));
        ctx.stroke();
      }
    }

    // Vivid lane dividers
    ctx.strokeStyle = turboActive ? '#fde047' : 'rgba(224, 242, 254, 0.68)';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([24, 20]);
    ctx.lineDashOffset = -state.roadScrollY;
    for (let l = 1; l < laneCount; l++) {
      const lx = roadLeft + (roadW / laneCount) * l;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, height);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // Neon curb rails
    const pulse = 0.88 + Math.sin(now * 0.012) * 0.12;
    ctx.strokeStyle = turboActive ? 'rgba(253, 224, 71, ' + pulse + ')' : 'rgba(34, 211, 238, ' + pulse + ')';
    ctx.lineWidth = 3.5;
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

    ctx.strokeStyle = 'rgba(251, 146, 60, 0.42)';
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

  function getWakanShelfBaseY(height) {
    return Math.max(180, Math.round(height - 58));
  }

  function initWakanEcosystem(width, height) {
    const shelfY = getWakanShelfBaseY(height);
    state.wakanMaxWorldPanX = Math.max(220, Math.round(width * 0.78));

    state.wakanMountainShelf = [];
    const peaks = 11;
    for (let i = 0; i <= peaks; i++) {
      const px = (i / peaks) * (width + state.wakanMaxWorldPanX + 120);
      const ridgeH = i % 2 === 0 ? 32 + (i % 3) * 9 : 14 + (i % 2) * 7;
      state.wakanMountainShelf.push({ x: px, y: shelfY - ridgeH });
    }

    state.wakanBubbles = [];
    for (let i = 0; i < 24; i++) {
      state.wakanBubbles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.4 + Math.random() * 2.5,
        vy: 22 + Math.random() * 38,
        alpha: 0.25 + Math.random() * 0.42
      });
    }

    state.wakanFishSchools = [];
    for (let sc = 0; sc < 2; sc++) {
      const members = [];
      for (let m = 0; m < 4; m++) {
        members.push({
          ox: (m - 1.5) * 11,
          oy: (m % 2 === 0 ? -1 : 1) * 5,
          phase: m * 0.9
        });
      }
      state.wakanFishSchools.push({
        x: Math.random() * width,
        y: 52 + sc * 34,
        vx: (sc % 2 === 0 ? 1 : -1) * (18 + sc * 6),
        members
      });
    }

    const creatures = ['hammerhead', 'tiger_shark', 'octopus'];
    state.wakanSeaLife = [];
    for (let c = 0; c < 4; c++) {
      state.wakanSeaLife.push({
        kind: creatures[c % creatures.length],
        x: Math.random() * width,
        y: 44 + Math.random() * Math.max(58, shelfY - 92),
        vx: (c % 2 === 0 ? 1 : -1) * (18 + Math.random() * 18),
        phase: Math.random() * Math.PI * 2
      });
    }

    state.wakanJellyfish = [];
    for (let j = 0; j < 3; j++) {
      state.wakanJellyfish.push({
        x: 34 + Math.random() * Math.max(80, width - 68),
        y: 52 + Math.random() * Math.max(60, shelfY - 90),
        vy: 9 + Math.random() * 10,
        pulse: Math.random() * Math.PI * 2,
        r: 9 + Math.random() * 3.5,
        color: j % 2 === 0 ? '#a855f7' : '#38bdf8'
      });
    }
  }

  function drawSapphireAbyssBackdrop(ctx, width, height, shelfY, panX, now) {
    const abyssGrad = ctx.createLinearGradient(0, 0, 0, shelfY);
    abyssGrad.addColorStop(0, '#041430');
    abyssGrad.addColorStop(0.45, '#082859');
    abyssGrad.addColorStop(0.85, '#0a1f42');
    abyssGrad.addColorStop(1, '#040d1e');
    ctx.fillStyle = abyssGrad;
    ctx.fillRect(0, 0, width, shelfY);

    const glowX = width * 0.76 - (panX * 0.25) % (width * 0.4);
    const glowY = Math.max(44, shelfY * 0.28);
    ctx.save();
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.24)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(glowX, glowY, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(glowX, glowY, 38, 9, -0.32, 0, Math.PI * 2);
    ctx.stroke();

    for (let row = 0; row < 5; row++) {
      const ry = shelfY - 36 + row * 7;
      if (ry < 24) continue;
      const waveShift = Math.sin(now * 0.0022 + row * 1.1) * 14 - (panX * 0.35) % 48;
      ctx.strokeStyle = row % 2 === 0 ? 'rgba(56, 189, 248, 0.28)' : 'rgba(129, 140, 248, 0.18)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let x = -24; x <= width + 24; x += 28) {
        const yOff = Math.sin((x + waveShift) * 0.045 + row) * 2.2;
        if (x === -24) ctx.moveTo(x, ry + yOff);
        else ctx.lineTo(x, ry + yOff);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawWakanSeaCreature(ctx, sl, now) {
    ctx.save();
    ctx.translate(sl.x, sl.y);
    if (sl.vx < 0) ctx.scale(-1, 1);

    if (sl.kind === 'hammerhead') {
      ctx.fillStyle = 'rgba(29, 78, 216, 0.58)';
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.quadraticCurveTo(3, -6, -13, -3.5);
      ctx.lineTo(-18, -8);
      ctx.lineTo(-15, 0);
      ctx.lineTo(-18, 7.5);
      ctx.lineTo(-13, 3.5);
      ctx.quadraticCurveTo(3, 6, 14, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(12, -8, 3.5, 16);
    } else if (sl.kind === 'tiger_shark') {
      ctx.fillStyle = 'rgba(30, 64, 175, 0.58)';
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-2, -6);
      ctx.lineTo(4, -13);
      ctx.lineTo(8, -5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(139, 92, 246, 0.54)';
      ctx.strokeStyle = '#ddd6fe';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, -2, 8, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      for (let t = -2; t <= 2; t++) {
        ctx.beginPath();
        ctx.moveTo(t * 2.8, 2);
        ctx.lineTo(t * 3.6, 12 + Math.sin(now * 0.006 + sl.phase + t) * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function initDrillRigs(width, height) {
    const w = width || 360;
    const h = height || 400;
    const shelfY = getWakanShelfBaseY(h);
    if (state.wakanMountainShelf.length === 0) initWakanEcosystem(w, h);

    const rStart = Math.max(84, Math.floor(w * 0.24));
    const rSpan = Math.max(130, w * 0.48);
    state.drillRigs = [];
    for (let i = 0; i < WAKAN_TOTAL_RIGS; i++) {
      const staggerY = i % 2 === 0 ? -16 : -34;
      const wx = rStart + (rSpan / (WAKAN_TOTAL_RIGS - 1)) * i;
      state.drillRigs.push({
        id: i + 1,
        worldX: wx,
        x: wx - state.wakanWorldPanX,
        y: shelfY + staggerY,
        w: 46,
        h: 38,
        domeHp: 110,
        maxDomeHp: 110,
        domeRegenDelay: 0,
        hp: 80,
        maxHp: 80,
        destroyed: false
      });
    }

    const cityDefs = [
      { name: 'NEXUS DOME', cellCol: 0, cellRow: 0 },
      { name: 'HELIX SPIRE', cellCol: 1, cellRow: 0 },
      { name: 'ALPHA GRID', cellCol: 0, cellRow: 1 }
    ];
    const cityStart = w * 0.76;
    const citySpan = Math.max(220, state.wakanMaxWorldPanX * 0.92);
    state.wakanCities = cityDefs.map(function (def, idx) {
      const wx = cityStart + (citySpan / Math.max(1, cityDefs.length - 1)) * idx;
      return {
        id: idx + 1,
        name: def.name,
        cellCol: def.cellCol,
        cellRow: def.cellRow,
        worldX: wx,
        x: wx - state.wakanWorldPanX,
        y: shelfY - 28,
        w: 82,
        h: 52,
        hp: 100,
        maxHp: 100,
        intact: true
      };
    });

    state.droids = [];
    for (let d = 0; d < 3; d++) {
      const anchorRig = state.drillRigs[Math.min(state.drillRigs.length - 1, d + 1)];
      spawnWakanDefenderDroid(w, h, anchorRig ? anchorRig.x : w * 0.55, anchorRig ? anchorRig.y - 36 : h * 0.35, anchorRig ? anchorRig.id : null, false);
    }
  }

  function spawnWakanDefenderDroid(width, height, anchorX, anchorY, rigId, isCitySwarm) {
    if (state.droids.length >= 6) return;
    const isStingray = Math.random() < 0.5;
    const cellIdx = Math.floor(Math.random() * 6);
    state.droids.push({
      id: Date.now() + Math.random(),
      kind: isStingray ? 'stingray_sub' : 'mini_sub',
      guardRigId: rigId || null,
      isCitySwarm: Boolean(isCitySwarm),
      col: cellIdx % 3,
      row: Math.floor(cellIdx / 3),
      baseX: anchorX || width * 0.62,
      x: anchorX || width * 0.62,
      y: Math.max(42, Math.min(height - 96, anchorY || height * 0.35)),
      phase: Math.random() * Math.PI * 2,
      w: isStingray ? 58 : 52,
      h: isStingray ? 38 : 34,
      hp: isStingray ? 55 : 42,
      maxHp: isStingray ? 55 : 42,
      lastShotAt: Date.now() + 500
    });
  }

  function syncWakanWorldPositions(width, height) {
    const shelfY = getWakanShelfBaseY(height);
    for (let i = 0; i < state.drillRigs.length; i++) {
      const rig = state.drillRigs[i];
      rig.x = rig.worldX - state.wakanWorldPanX;
      rig.y = shelfY + (i % 2 === 0 ? -16 : -34);
    }
    for (let c = 0; c < state.wakanCities.length; c++) {
      const city = state.wakanCities[c];
      city.x = city.worldX - state.wakanWorldPanX;
      city.y = shelfY - 28;
    }
  }

  function deployWakanDecoyFlare(px, py) {
    if (state.wakanFlares <= 0) return false;
    state.wakanFlares -= 1;
    const fx = typeof px === 'number' ? px : (state.currentCarX || 96);
    const fy = typeof py === 'number' ? py : (state.currentCarY || 140);
    state.wakanDecoys.push({
      x: fx + 28,
      y: fy + 6,
      vx: 72,
      vy: 28,
      life: 4.2,
      r: 110
    });
    addPopup(fx + 14, fy - 20, '🔥 DECOY FLARE (' + state.wakanFlares + ' LEFT)', '#fde047');
    return true;
  }

  function fireWakanSonarPulseBeam(px, py) {
    const now = Date.now();
    if (state.wakanSonarEnergy < 35 || now < state.wakanSonarBeamUntil) return false;
    state.wakanSonarEnergy -= 35;
    state.wakanSonarBeamUntil = now + 1100;
    const bx = typeof px === 'number' ? px : (state.currentCarX || 96);
    const by = typeof py === 'number' ? py : (state.currentCarY || 140);
    addPopup(bx + 24, by - 24, '⚡ SONAR PULSE BEAM!', '#38bdf8');
    return true;
  }

  function triggerWakanEmergencyExtraction(now, subX, subY, width, height) {
    const ts = now || Date.now();
    if (ts < state.wakanExtractionUntil) return false;
    state.wakanExtractionUntil = ts + 1400;
    state.wakanDecoyPoint = { x: subX, y: subY };
    state.assistUntil = Math.max(state.assistUntil, ts + 7500);
    state.wakanHullIntegrity = Math.min(100, state.wakanHullIntegrity + 38);
    state.nanobotRepairUntil = ts + 2200;

    state.wakanSubTargetY = Math.max(46, subY - 46);
    for (let i = state.droids.length - 1; i >= 0; i--) {
      if (Math.hypot(state.droids[i].x - subX, state.droids[i].y - subY) < 160) {
        addSparks(state.droids[i].x, state.droids[i].y, '#fde047', 10);
        state.droids.splice(i, 1);
      }
    }
    for (let j = state.enemyProjectiles.length - 1; j >= 0; j--) {
      if (Math.hypot(state.enemyProjectiles[j].x - subX, state.enemyProjectiles[j].y - subY) < 180) {
        state.enemyProjectiles.splice(j, 1);
      }
    }
    triggerScreenShake(340, 5.2, ts);
    addSparks(subX, subY, '#38bdf8', 16);
    addPopup(subX, subY - 30, '🚀 ZOKITO & NANOBOT SUB REBUILD!', '#4ade80');
    return true;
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
    state.wakanBossShield = state.wakanBossMaxShield;
    state.wakanBossPhase = 1;
    state.wakanBossLance = null;
    state.wakanChaptersCleared += 1;
    state.wakanPhase = 'rigs';
    state.wakanWorldPanX = 0;
    state.wakanWaveUntil = (now || Date.now()) + WAVE_DURATION_MS;
    initDrillRigs(width || 360, height || 400);
    syncCampaignWallet(800, 20);
    const nextSub = state.activeWakanBossIdx === 0 ? 'CHRONO-LOCK SUB' : 'DREAD HARMONIC SUB';
    addPopup(x, 42, '💥 SECTOR CLEARED! ' + nextSub + ' DEFENDING NEXT RIGS!', '#38bdf8');
  }

  function emitEnemyProjectile(fromX, fromY, toX, toY, color, dmg) {
    if (state.enemyProjectiles.length >= 24) return;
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

      if (state.activeSector === 'wakan' && state.wakanDecoys.length > 0) {
        let lured = false;
        for (let d = 0; d < state.wakanDecoys.length; d++) {
          const dec = state.wakanDecoys[d];
          const distDec = Math.hypot(dec.x - p.x, dec.y - p.y);
          if (distDec < 16) {
            addSparks(p.x, p.y, '#fde047', 6);
            addPopup(p.x, p.y - 10, '🔥 FLARE LURE!', '#fde047');
            lured = true;
            break;
          } else if (distDec < dec.r) {
            const ang = Math.atan2(dec.y - p.y, dec.x - p.x);
            p.vx += Math.cos(ang) * 0.45;
            p.vy += Math.sin(ang) * 0.45;
          }
        }
        if (lured) {
          state.enemyProjectiles.splice(i, 1);
          continue;
        }
      }

      if (state.activeSector === 'wakan' && state.wakanPhase === 'cities' && state.wakanCities.length > 0) {
        let hitCity = false;
        for (let c = 0; c < state.wakanCities.length; c++) {
          const city = state.wakanCities[c];
          if (city.intact && Math.hypot(p.x - city.x, p.y - city.y) < 34) {
            city.hp = Math.max(0, city.hp - 9);
            hitCity = true;
            addSparks(p.x, p.y, '#38bdf8', 5);
            if (city.hp <= 0) {
              city.intact = false;
              addPopup(city.x, city.y - 22, '⚠ ' + city.name + ' OFFLINE!', '#fb7185');
            }
            break;
          }
        }
        if (hitCity) {
          state.enemyProjectiles.splice(i, 1);
          continue;
        }
      }

      if (typeof targetX === 'number' && typeof targetY === 'number') {
        const shielded = now < state.domeUntil;
        const hitRadius = shielded ? 52 : 28;
        if (Math.hypot(p.x - targetX, p.y - targetY) < hitRadius) {
          if (shielded) {
            state.domeAbsorbedHits = Math.min(6, state.domeAbsorbedHits + 1);
            addPopup(targetX, targetY - 26, '⚡ ABSORBED (' + state.domeAbsorbedHits + '/6)', '#fde047');
            addSparks(p.x, p.y, '#fde047', 9);
            knockBackAttackersFromDome(targetX, targetY);
            if (state.domeAbsorbedHits % 2 === 0) {
              launchDomeCounterMissiles(targetX, targetY, 2, state.lockedTarget);
            }
          } else if (state.activeSector === 'wakan') {
            state.wakanHullIntegrity = Math.max(15, state.wakanHullIntegrity - (p.dmg || 7));
            triggerScreenShake(220, 3.6, now);
            addPopup(targetX, targetY - 22, '-' + (p.dmg || 7) + ' HULL', '#f87171');
            addSparks(p.x, p.y, '#f87171', 6);
            if (state.wakanHullIntegrity <= 32) {
              triggerWakanEmergencyExtraction(now, targetX, targetY, width, height);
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
      ctx.arc(p.x, p.y, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.4;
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
      ctx.arc(sp.x, sp.y, 3, 0, Math.PI * 2);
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
    state.assistUntil = now + 7500;
    state.assistCooldownUntil = now + 10000;
    if (state.activeSector === 'detroit') {
      deployZokitoLowHullRescue(now, state.currentCarX, state.currentCarY);
    } else if (state.activeSector === 'wakan') {
      addPopup(state.currentCarX || 96, (state.currentCarY || 140) - 26, '🚢 NENAMBI CRUISER ESCORT ON PATROL!', '#38bdf8');
    } else if (state.activeSector === 'fleet') {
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

  function resolveWakanBestTarget(fromX, fromY) {
    if (state.wakanPhase === 'boss' && state.wakanBossHp > 0) {
      return { x: state.wakanBossX || 260, y: state.wakanBossY || 110 };
    }
    const aliveRigs = state.drillRigs.filter(function (r) { return !r.destroyed; });
    if (aliveRigs.length > 0) {
      let best = aliveRigs[0];
      let bestScore = Infinity;
      for (let i = 0; i < aliveRigs.length; i++) {
        const r = aliveRigs[i];
        const d = Math.hypot(r.x - fromX, r.y - fromY);
        const penalty = r.x < fromX - 20 ? 130 : 0;
        if (d + penalty < bestScore) {
          bestScore = d + penalty;
          best = r;
        }
      }
      return best;
    }
    if (state.droids.length > 0) {
      let bestD = state.droids[0];
      let bestDist = Infinity;
      for (let j = 0; j < state.droids.length; j++) {
        const dr = state.droids[j];
        const dist = Math.hypot(dr.x - fromX, dr.y - fromY);
        if (dist < bestDist) {
          bestDist = dist;
          bestD = dr;
        }
      }
      return bestD;
    }
    return null;
  }

  function fireKineticMissilesAndProjectiles(px, py) {
    if (isHubOrDossierPage() || !state.activeSector) return;
    const x1 = typeof px === 'number' ? px : (state.currentCarX || 180);
    const y1 = typeof py === 'number' ? py : (state.currentCarY || 180);
    const chargeStacks = state.domeAbsorbedHits;
    const boosted = chargeStacks > 0;
    const dmg = Math.round((boosted ? 56 : 32) * (1 + chargeStacks * 0.4));

    if (state.activeSector === 'wakan') {
      const target = resolveWakanBestTarget(x1, y1);
      let vx = 7.6;
      let vy = 0;
      if (target) {
        const dx = target.x - x1;
        const dy = target.y - y1;
        const dist = Math.max(1, Math.hypot(dx, dy));
        vx = (dx / dist) * 7.8;
        vy = (dy / dist) * 7.8;
      }
      state.playerShots.push({
        x: x1 + 38,
        y: y1 + 2,
        vx: vx,
        vy: vy,
        dmg: dmg,
        domeMult: 1.7,
        missile: true,
        homing: true,
        life: 90
      });
      if (Date.now() < state.assistUntil) {
        state.playerShots.push({
          x: x1 + 64,
          y: y1 - 36,
          vx: vx * 0.96,
          vy: vy * 0.96,
          dmg: Math.round(dmg * 0.8),
          domeMult: 1.4,
          missile: true,
          homing: true,
          life: 90
        });
      }
      if (boosted) {
        state.playerShots.push({
          x: x1 + 38,
          y: y1 - 8,
          vx: vx * 1.04,
          vy: vy * 0.85,
          dmg: dmg,
          domeMult: 2.2,
          missile: true,
          homing: true,
          life: 90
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

    window.addEventListener('message', function (ev) {
      const data = ev && ev.data;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'RFL_RETURN_TO_DECK') {
        openCommandDeck();
      } else if (data.type === 'RFL_WAKAN_COMPLETE' || data.nextSector === 'fleet') {
        activateInlineOrStandaloneFleet();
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
        activateInlineOrStandaloneFleet(ev);
        return;
      }

      if (!isStandaloneWakansubPage() && isWakanSubTriggerText(combinedLabel)) {
        activateInlineOrStandaloneWakan(ev);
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
          state.wakanSubTargetY = Math.min(280, (state.wakanSubTargetY || 110) + 24);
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
        if (state.activeSector === 'wakan') state.wakanSubTargetY = Math.min(280, (state.wakanSubTargetY || 110) + 22);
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

  function resolveMainFleetOrigin(w, h, shipH) {
    const mx = Math.max(52, Math.min(w - 52, Math.round(w * 0.50 + state.fleetBankOffsetPx)));
    const my = Math.max(h * 0.50, Math.min(h - shipH * 0.5 - 26, Math.round(h * 0.68)));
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
    applyUnifiedCommandDeckCardUI('fleet');
    suppressGenericBossEntities();

    const ts = now || Date.now();
    const w = width || (ctx.canvas && ctx.canvas.width) || 360;
    const h = height || (ctx.canvas && ctx.canvas.height) || 400;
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
    const bossY = Math.max(76, Math.round(h * 0.22));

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
    applyUnifiedCommandDeckCardUI('detroit');
    const lap = typeof o.lap === 'number' ? o.lap : state.detroitLap;
    state.detroitLap = lap;
    advanceDetroitVehicleProgression(lap, state.pursuitKills, now);

    const craft = getActiveCraftSpec('detroit');
    const turboActive = now < state.turboUntil;
    const domeActive = now < state.domeUntil;
    const roarActive = turboActive || domeActive || now < state.domeRoarUntil;

    const laneCount = 3;
    const roadLeft = Math.max(24, Math.floor(width * 0.10));
    const roadRight = width - roadLeft;
    const roadW = Math.max(160, roadRight - roadLeft);
    const laneCenterX = function (idx) {
      const clamped = Math.max(0, Math.min(laneCount - 1, idx));
      return roadLeft + (roadW / laneCount) * (clamped + 0.5);
    };

    ctx.save();
    ctx.globalAlpha = 1;
    applyCanvasShake(ctx, now);

    drawWoodwardAvenueStreet(ctx, width, height, roadLeft, roadRight, laneCount, turboActive, now);

    const playerLane = Math.max(0, Math.min(laneCount - 1, state.detroitLaneIdx));
    const targetX = laneCenterX(playerLane);
    if (state.currentCarX === null) state.currentCarX = targetX;
    if (playerLane !== state.prevDetroitLaneIdx) {
      addSparks(state.currentCarX, (state.currentCarY || height * 0.68) + 38, '#38bdf8', 6);
      state.prevDetroitLaneIdx = playerLane;
    }
    state.currentCarX += (targetX - state.currentCarX) * 0.34;

    if (now < state.recoilUntil) {
      state.recoilOffsetY += (24 - state.recoilOffsetY) * 0.25;
    } else {
      state.recoilOffsetY *= 0.82;
    }

    const baseAnchorY = Math.max(150, Math.min(height - 92, height * 0.68));
    const anchorY = Math.min(height - 60, baseAnchorY + state.recoilOffsetY);
    state.currentCarY = anchorY;

    if (now < state.detonationWaveUntil) {
      state.detonationRadius += 8.5;
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.9)';
      ctx.fillStyle = 'rgba(251, 146, 60, 0.16)';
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
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 2.2;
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
        r: 8.5,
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
      ctx.fillStyle = 'rgba(250, 204, 21, 0.34)';
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r * 1.7 * glow, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r * 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.6;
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
      const aheadLimitY = Math.max(76, anchorY - 96);
      const aheadMinY = 44;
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
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.9)';
        ctx.lineWidth = 2.2;
        ctx.setLineDash([6, 6]);
        ctx.strokeRect(warnX - 24, behindMinY - 22, 48, 56);
        ctx.font = '900 8px system-ui, sans-serif';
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
      state.enemyTank.y = Math.min(Math.max(88, Math.round(height * 0.26)), state.enemyTank.y + 1.8);
      drawVehicleSprite(ctx, state.enemyTank.x, state.enemyTank.y, CONFIG.detroit.enemyTankW, CONFIG.detroit.enemyTankH, state.sprites.ouroborosTank, 'tank');
      drawBossHealthBar(ctx, state.enemyTank.x, state.enemyTank.y - CONFIG.detroit.enemyTankH * 0.5 - 10, 82, state.enemyTank.hp, state.enemyTank.maxHp, 'TANK BOSS', '#4ade80');

      if (now - state.enemyTank.lastShotAt > 1300) {
        state.enemyTank.lastShotAt = now;
        emitEnemyProjectile(state.enemyTank.x, state.enemyTank.y + 38, state.currentCarX, state.currentCarY, '#4ade80', 11);
      }
    }

    // Grounded Street-Level Ironclad Boss planted firmly in the middle of Woodward Ave ahead of player
    if (state.enemyTank.defeated && !state.ironclad.defeated) {
      const streetBossY = Math.max(132, Math.min(anchorY - 118, Math.round(height * 0.42)));
      if (!state.ironclad.announced) {
        state.ironclad.announced = true;
        state.ironclad.active = true;
        state.ironclad.hp = state.ironclad.maxHp;
        state.ironclad.x = laneCenterX(1);
        state.ironclad.y = streetBossY;
        triggerScreenShake(360, 5.2, now);
        addPopup(state.ironclad.x, streetBossY - 56, '⚠ IRONCLAD BLOCKING WOODWARD AVE!', '#f59e0b');
      }
      if (state.ironclad.x !== null) {
        const patrolX = laneCenterX(1) + Math.sin(now * 0.0018) * (roadW * 0.25);
        state.ironclad.x += (patrolX - state.ironclad.x) * 0.07;
        state.ironclad.y = streetBossY;
        drawGroundedIronclad(ctx, state.ironclad, now);

        if (now - state.ironclad.lastShotAt > 1350) {
          state.ironclad.lastShotAt = now;
          emitEnemyProjectile(state.ironclad.x, state.ironclad.y + 20, state.currentCarX, state.currentCarY, '#f59e0b', 12);
        }
      }
    }

    ctx.save();
    ctx.fillStyle = roarActive ? 'rgba(250, 204, 21, 0.34)' : 'rgba(56, 189, 248, 0.22)';
    ctx.beginPath();
    ctx.ellipse(state.currentCarX, state.currentCarY + 4, craft.w * 0.62, craft.h * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    if (now < state.nanobotRepairUntil) {
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.9)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(state.currentCarX, state.currentCarY, craft.h * 0.52 + Math.sin(now * 0.025) * 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    const flameH = roarActive ? 36 + Math.sin(now * 0.055) * 8 : 16 + Math.sin(now * 0.03) * 3.5;
    ctx.fillStyle = roarActive ? '#fde047' : '#38bdf8';
    ctx.fillRect(state.currentCarX - 13, state.currentCarY + craft.h * 0.44, 7, flameH);
    ctx.fillRect(state.currentCarX + 6, state.currentCarY + craft.h * 0.44, 7, flameH);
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
      } else if (!hitSomething && state.ironclad.active && !state.ironclad.defeated && state.ironclad.x !== null && state.ironclad.y !== null && Math.hypot(sh.x - state.ironclad.x, sh.y - state.ironclad.y) < 56) {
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
      ctx.fillRect(sh.x - (sh.missile ? 3.8 : 2.5), sh.y - 7, sh.missile ? 7.6 : 5, 15);
      ctx.restore();
    }

    if (now < state.assistUntil) {
      drawVehicleSprite(ctx, Math.min(roadRight - 22, state.currentCarX + 58), anchorY - 12, 54, 62, state.sprites.zokitoAssist);
    }

    drawKineticDomeOverlay(ctx, state.currentCarX, state.currentCarY, 52, state.domeAbsorbedHits, now);
    updateAndDrawEnemyProjectiles(ctx, width, height, state.currentCarX, state.currentCarY);
    updateAndDrawSparks(ctx);
    ctx.restore();
  }

  function updateWakanTrenchAndCombat(ctx, width, height, now, dt) {
    if (isStandaloneWakansubPage() || isCommandDeckHubVisible() || !state.userSelectedSector) return;
    attachControlHooks();
    applyUnifiedCommandDeckCardUI('wakan');
    suppressGenericBossEntities();

    const stepDt = dt || 0.016;
    const craft = getActiveCraftSpec('wakan');
    const subW = craft.w || CONFIG.wakan.playerSubW;
    const subH = craft.h || CONFIG.wakan.playerSubH;
    const subX = Math.max(subW * 0.62, Math.min(width * 0.28, width * 0.22));
    if (state.wakanSubTargetY === null) state.wakanSubTargetY = height * 0.42;
    const prevY = state.currentCarY !== null ? state.currentCarY : state.wakanSubTargetY;
    const subY = Math.max(38, Math.min(height - 96, prevY + (state.wakanSubTargetY - prevY) * 0.28));
    state.currentCarX = subX;
    state.currentCarY = subY;

    const shelfY = getWakanShelfBaseY(height);
    if (state.drillRigs.length === 0) {
      initDrillRigs(width, height);
    }

    const activeRigCount = state.drillRigs.filter(function (r) { return !r.destroyed; }).length;

    if (state.wakanPhase === 'rigs' && activeRigCount === 0) {
      state.wakanPhase = 'cities';
      addPopup(width * 0.5, 52, '🏙 RIGS SHUT DOWN — CITY GRID OPENING RIGHT!', '#38bdf8');
      for (let d = 0; d < 3; d++) {
        spawnWakanDefenderDroid(width, height, width * (0.48 + d * 0.12), height * 0.34, null, true);
      }
    }

    if (state.wakanPhase === 'cities' && state.wakanWorldPanX < state.wakanMaxWorldPanX * 0.78) {
      state.wakanWorldPanX = Math.min(state.wakanMaxWorldPanX * 0.78, state.wakanWorldPanX + 115 * stepDt);
    }
    if (state.wakanPhase === 'cities' && state.wakanWorldPanX >= state.wakanMaxWorldPanX * 0.70 && state.droids.length <= 1) {
      state.wakanPhase = 'boss';
      state.wakanBossPhase = 1;
      state.wakanBossHp = state.wakanBossMaxHp;
      state.wakanBossShield = state.wakanBossMaxShield;
      triggerScreenShake(360, 5.2, now);
      addPopup(width * 0.55, 54, '⚠ APEX SUBMARINE — PHASE 1: AEGIS SHIELD!', '#fb7185');
    }

    syncWakanWorldPositions(width, height);

    const depthRatio = Math.max(0, Math.min(1, (subY - 38) / Math.max(60, height - 134)));
    const panRatio = Math.max(0, Math.min(1, state.wakanWorldPanX / Math.max(1, state.wakanMaxWorldPanX)));
    state.wakanDepthMeters = Math.round(200 + depthRatio * 580 + panRatio * 220);
    const pressureOverload = state.wakanDepthMeters > CONFIG.wakan.safeDepthMeters;

    if (pressureOverload) {
      const pressureMag = Math.min(5.5, 1.8 + ((state.wakanDepthMeters - CONFIG.wakan.safeDepthMeters) / 220) * 3.0);
      triggerScreenShake(240, pressureMag, now);
    }

    if (pressureOverload && now - state.lastPressureTickAt > 1900) {
      state.lastPressureTickAt = now;
      const dmg = Math.max(1, Math.round(2 * (craft.pressureResist || 1)));
      state.wakanHullIntegrity = Math.max(15, state.wakanHullIntegrity - dmg);
      addPopup(subX, subY - 26, '⚠ CRUSH DEPTH ' + state.wakanDepthMeters + 'm (-' + dmg + ' HULL)', '#f87171');
    } else if (!pressureOverload && state.wakanHullIntegrity < 100 && now - state.lastPressureTickAt > 2000) {
      state.lastPressureTickAt = now;
      state.wakanHullIntegrity = Math.min(100, state.wakanHullIntegrity + 2);
    }

    state.wakanSonarEnergy = Math.min(100, state.wakanSonarEnergy + 12 * stepDt);
    if (now - state.wakanLastPingAt > 3800) {
      state.wakanLastPingAt = now;
      state.wakanSonarPulseR = 14;
    }
    if (state.wakanSonarPulseR > 0) {
      state.wakanSonarPulseR += 175 * stepDt;
      if (state.wakanSonarPulseR > width * 0.85) state.wakanSonarPulseR = 0;
    }

    ctx.save();
    ctx.globalAlpha = 1;
    applyCanvasShake(ctx, now);

    drawSapphireAbyssBackdrop(ctx, width, height, shelfY, state.wakanWorldPanX, now);

    ctx.fillStyle = '#030a17';
    ctx.fillRect(0, shelfY, width, height - shelfY);
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.16)';
    ctx.lineWidth = 1;
    const gridStep = 34;
    const gridOffset = -(state.wakanWorldPanX % gridStep);
    for (let gx = gridOffset; gx < width; gx += gridStep) {
      ctx.beginPath();
      ctx.moveTo(gx, shelfY);
      ctx.lineTo(gx, height);
      ctx.stroke();
    }

    if (state.wakanMountainShelf.length > 1) {
      ctx.fillStyle = '#071936';
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let m = 0; m < state.wakanMountainShelf.length; m++) {
        const pt = state.wakanMountainShelf[m];
        ctx.lineTo(pt.x - state.wakanWorldPanX, pt.y);
      }
      ctx.lineTo(width + 120, height);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    for (let sc = 0; sc < state.wakanFishSchools.length; sc++) {
      const school = state.wakanFishSchools[sc];
      school.x += school.vx * stepDt;
      if (school.vx > 0 && school.x > width + 36) school.x = -36;
      if (school.vx < 0 && school.x < -36) school.x = width + 36;
      ctx.fillStyle = 'rgba(147, 197, 253, 0.62)';
      for (let m = 0; m < school.members.length; m++) {
        const mem = school.members[m];
        const fx = school.x + mem.ox;
        const fy = school.y + mem.oy + Math.sin(now * 0.004 + mem.phase) * 2.5;
        ctx.beginPath();
        ctx.ellipse(fx, fy, 4.4, 2.0, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (let s = 0; s < state.wakanSeaLife.length; s++) {
      const sl = state.wakanSeaLife[s];
      sl.phase += stepDt * 2.2;
      sl.x += sl.vx * stepDt;
      sl.y += Math.sin(sl.phase) * 10 * stepDt;
      if (sl.vx > 0 && sl.x > width + 45) sl.x = -45;
      if (sl.vx < 0 && sl.x < -45) sl.x = width + 45;
      drawWakanSeaCreature(ctx, sl, now);
    }

    for (let j = 0; j < state.wakanJellyfish.length; j++) {
      const jf = state.wakanJellyfish[j];
      jf.pulse += stepDt * 3.0;
      jf.y -= (jf.vy + Math.sin(jf.pulse) * 5) * stepDt;
      if (jf.y < 32) { jf.y = shelfY - 12; jf.x = 30 + Math.random() * Math.max(60, width - 60); }
      ctx.save();
      ctx.translate(jf.x, jf.y);
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = jf.color;
      ctx.beginPath();
      ctx.arc(0, 0, jf.r + Math.sin(jf.pulse) * 2, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = jf.color;
      ctx.lineWidth = 1.1;
      for (let t = -2; t <= 2; t++) {
        ctx.beginPath();
        ctx.moveTo(t * 3, 2);
        ctx.lineTo(t * 3.6, 12 + Math.sin(jf.pulse + t) * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (let b = 0; b < state.wakanBubbles.length; b++) {
      const bub = state.wakanBubbles[b];
      bub.y -= bub.vy * stepDt;
      if (bub.y < 18) { bub.y = shelfY; bub.x = Math.random() * width; }
      ctx.fillStyle = b % 4 === 0 ? 'rgba(192, 132, 252, ' + bub.alpha + ')' : 'rgba(147, 197, 253, ' + bub.alpha + ')';
      ctx.beginPath();
      ctx.arc(bub.x, bub.y, bub.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let c = 0; c < state.wakanCities.length; c++) {
      const city = state.wakanCities[c];
      if (city.x < -70 || city.x > width + 80) continue;
      ctx.save();
      ctx.fillStyle = '#0d2240';
      ctx.fillRect(city.x - 30, city.y + city.h * 0.35, 60, Math.max(10, shelfY - (city.y + city.h * 0.35)));
      ctx.translate(city.x, city.y);
      if (isSpriteReady(state.sprites.wakanCities)) {
        const cw = state.sprites.wakanCities.naturalWidth / 3;
        const ch = state.sprites.wakanCities.naturalHeight / 2;
        ctx.drawImage(state.sprites.wakanCities, city.cellCol * cw, city.cellRow * ch, cw, ch, -city.w * 0.5, -city.h * 0.5, city.w, city.h);
      } else {
        ctx.fillStyle = city.intact ? 'rgba(56, 189, 248, 0.25)' : 'rgba(100, 116, 139, 0.25)';
        ctx.strokeStyle = city.intact ? '#38bdf8' : '#fb7185';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 28, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.font = '800 7.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = city.intact ? '#bae6fd' : '#fda4af';
      ctx.fillText(city.name, 0, city.h * 0.5 + 9);
      ctx.restore();
    }

    for (let r = 0; r < state.drillRigs.length; r++) {
      const rig = state.drillRigs[r];
      if (rig.x < -60 || rig.x > width + 60) continue;
      if (!rig.destroyed && rig.domeHp > 0 && rig.domeHp < rig.maxDomeHp) {
        if (rig.domeRegenDelay > 0) {
          rig.domeRegenDelay = Math.max(0, rig.domeRegenDelay - stepDt);
        } else {
          rig.domeHp = Math.min(rig.maxDomeHp, rig.domeHp + 8 * stepDt);
        }
      }

      ctx.save();
      ctx.translate(rig.x, rig.y);
      if (rig.destroyed) {
        ctx.fillStyle = '#334155';
        ctx.fillRect(-14, -4, 28, 7);
      } else {
        drawVehicleSprite(ctx, 0, 0, rig.w, rig.h, state.sprites.wakanRigHelix, 'rig');
        if (rig.domeHp > 0) {
          const domeAlpha = 0.14 + (rig.domeHp / rig.maxDomeHp) * 0.22;
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
          ctx.fillStyle = 'rgba(56, 189, 248, ' + domeAlpha + ')';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, 28, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
      if (!rig.destroyed) {
        drawBossHealthBar(ctx, rig.x, rig.y - 24, 38, rig.hp, rig.maxHp, 'RIG #' + rig.id, '#f59e0b');
      }
    }

    if (now - state.wakanLastSpawnAt > 2400 && state.droids.length < 5 && state.wakanPhase !== 'boss') {
      state.wakanLastSpawnAt = now;
      if (state.wakanPhase === 'rigs') {
        const aliveRigs = state.drillRigs.filter(function (item) { return !item.destroyed; });
        if (aliveRigs.length > 0) {
          const gr = aliveRigs[Math.floor(Math.random() * aliveRigs.length)];
          spawnWakanDefenderDroid(width, height, gr.x, gr.y - 36, gr.id, false);
        }
      } else if (state.wakanPhase === 'cities') {
        const intactCities = state.wakanCities.filter(function (c) { return c.intact; });
        const fc = intactCities.length > 0 ? intactCities[Math.floor(Math.random() * intactCities.length)] : null;
        spawnWakanDefenderDroid(width, height, fc ? fc.x : width * 0.62, height * 0.34, null, true);
      }
    }

    for (let d = state.droids.length - 1; d >= 0; d--) {
      const dr = state.droids[d];
      dr.phase += stepDt * 2.3;
      const anchorRig = dr.guardRigId ? state.drillRigs.find(function (r) { return r.id === dr.guardRigId && !r.destroyed; }) : null;
      const cx = anchorRig ? (anchorRig.x + subX) * 0.5 : Math.max(110, width * 0.62);
      const cy = anchorRig ? Math.max(46, Math.min(shelfY - 40, (anchorRig.y + subY) * 0.5 - 18)) : Math.max(46, height * 0.34);
      const goalX = Math.max(36, Math.min(width - 36, cx + Math.cos(dr.phase) * 42));
      const goalY = Math.max(42, Math.min(shelfY - 36, cy + Math.sin(dr.phase * 1.4) * 24));
      dr.x += (goalX - dr.x) * Math.min(1, stepDt * 3.8);
      dr.y += (goalY - dr.y) * Math.min(1, stepDt * 3.8);

      ctx.save();
      ctx.translate(dr.x, dr.y);
      if (dr.kind === 'stingray_sub' && isSpriteReady(state.sprites.wakanStingrays)) {
        const sw = state.sprites.wakanStingrays.naturalWidth / 3;
        const sh = state.sprites.wakanStingrays.naturalHeight / 2;
        ctx.drawImage(state.sprites.wakanStingrays, dr.col * sw, dr.row * sh, sw, sh, -dr.w * 0.5, -dr.h * 0.5, dr.w, dr.h);
      } else if (dr.kind === 'mini_sub' && isSpriteReady(state.sprites.wakanMiniSubs)) {
        const mw = state.sprites.wakanMiniSubs.naturalWidth / 3;
        const mh = state.sprites.wakanMiniSubs.naturalHeight / 2;
        ctx.drawImage(state.sprites.wakanMiniSubs, dr.col * mw, dr.row * mh, mw, mh, -dr.w * 0.5, -dr.h * 0.5, dr.w, dr.h);
      } else {
        drawVehicleSprite(ctx, 0, 0, dr.w, dr.h, state.sprites.wakanDreadSub, 'sub');
      }
      ctx.restore();

      if (now - dr.lastShotAt > 1950) {
        dr.lastShotAt = now;
        const intactCities = state.wakanCities.filter(function (c) { return c.intact; });
        const aimCity = state.wakanPhase === 'cities' && intactCities.length > 0 && Math.random() < 0.45;
        const target = aimCity ? intactCities[Math.floor(Math.random() * intactCities.length)] : { x: subX, y: subY };
        emitEnemyProjectile(dr.x - dr.w * 0.35, dr.y, target.x, target.y, '#fb7185', 7);
      }
    }

    if (now < state.wakanSonarBeamUntil) {
      const beamTop = subY - 64;
      const beamBot = subY + 64;
      ctx.save();
      const beamGrad = ctx.createLinearGradient(subX + 36, subY, width, subY);
      beamGrad.addColorStop(0, 'rgba(34, 211, 238, 0.62)');
      beamGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.24)');
      beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(subX + 36, subY - 8);
      ctx.lineTo(width, beamTop);
      ctx.lineTo(width, beamBot);
      ctx.lineTo(subX + 36, subY + 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      for (let j = state.droids.length - 1; j >= 0; j--) {
        const dr = state.droids[j];
        if (dr.x > subX && dr.y >= beamTop && dr.y <= beamBot) {
          dr.hp -= 120 * stepDt;
          if (dr.hp <= 0) {
            syncCampaignWallet(110, 5);
            addSparks(dr.x, dr.y, '#38bdf8', 8);
            addPopup(dr.x, dr.y - 12, '+110 SONAR KILL', '#38bdf8');
            state.droids.splice(j, 1);
          }
        }
      }
      for (let r = 0; r < state.drillRigs.length; r++) {
        const rig = state.drillRigs[r];
        if (!rig.destroyed && rig.x > subX && rig.y >= beamTop && rig.y <= beamBot) {
          rig.domeRegenDelay = 3.2;
          if (rig.domeHp > 0) rig.domeHp = Math.max(0, rig.domeHp - 140 * stepDt);
          else {
            rig.hp -= 115 * stepDt;
            if (rig.hp <= 0) {
              rig.destroyed = true;
              syncCampaignWallet(350, 14);
              addSparks(rig.x, rig.y, '#4ade80', 12);
              addPopup(rig.x, rig.y - 20, '💥 RIG #' + rig.id + ' DOWN!', '#4ade80');
            }
          }
        }
      }
    }

    if (state.wakanSonarPulseR > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, ' + Math.max(0, 0.42 - state.wakanSonarPulseR / (width * 1.4)) + ')';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(subX, subY, state.wakanSonarPulseR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let f = state.wakanDecoys.length - 1; f >= 0; f--) {
      const dec = state.wakanDecoys[f];
      dec.x += dec.vx * stepDt;
      dec.y += dec.vy * stepDt;
      dec.life -= stepDt;
      if (dec.life <= 0) {
        state.wakanDecoys.splice(f, 1);
        continue;
      }
      ctx.save();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(dec.x, dec.y, dec.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(dec.x, dec.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const wakanSheetSpec = isSpriteReady(state.sprites.wakanTacticalSheet)
      ? { sheet: state.sprites.wakanTacticalSheet, cols: 3, rows: 1, col: craft.tierIdx || 0, row: 0 }
      : null;
    drawVehicleSprite(ctx, subX, subY, subW, subH, state.sprites[craft.spriteKey] || state.sprites.wakanSub, 'sub', wakanSheetSpec);

    if (now < state.nanobotRepairUntil) {
      ctx.save();
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(subX, subY, subW * 0.46 + Math.sin(now * 0.02) * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (now < state.assistUntil) {
      const wx = Math.min(width - 54, subX + 86);
      const wy = Math.max(44, subY - 46);
      drawVehicleSprite(ctx, wx, wy, subW * 0.92, subH * 0.92, state.sprites.wakanAssistCruiser || state.sprites.wakanChronolockSub, 'sub');
      ctx.save();
      ctx.font = '800 7.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText('NENAMBI CRUISER', wx, wy - subH * 0.5 - 4);
      ctx.restore();
    }

    const intactCitiesCount = state.wakanCities.filter(function (c) { return c.intact; }).length;
    ctx.save();
    ctx.font = '800 8.5px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = pressureOverload ? '#fca5a5' : '#93c5fd';
    ctx.fillText(
      'PHASE: ' + state.wakanPhase.toUpperCase() +
      ' • DEPTH: ' + state.wakanDepthMeters + 'm' +
      ' • RIGS: ' + activeRigCount + '/' + WAKAN_TOTAL_RIGS +
      ' • CITIES: ' + intactCitiesCount + '/3' +
      ' • HULL: ' + state.wakanHullIntegrity + '%',
      10,
      16
    );
    ctx.restore();

    const enemySubX = Math.round(width * 0.74);
    const enemySubY = Math.max(66, Math.round(height * 0.36 + Math.sin(now * 0.002) * 16));
    state.wakanBossX = enemySubX;
    state.wakanBossY = enemySubY;

    if (state.wakanPhase === 'boss') {
      const isWakanDread = state.activeWakanBossIdx === 1;
      const bossSprite = state.wakanBossPhase >= 2
        ? (state.sprites.wakanGnawbiteSub || state.sprites.wakanDreadSub)
        : (isWakanDread ? state.sprites.wakanDreadSub : state.sprites.wakanChronolockSub);
      const bossLabel = (isWakanDread ? 'DREAD HARMONIC' : 'CHRONO-LOCK') + ' • P' + state.wakanBossPhase;

      drawVehicleSprite(ctx, enemySubX, enemySubY, CONFIG.wakan.enemySubW, CONFIG.wakan.enemySubH, bossSprite, 'sub');
      if (state.wakanBossShield > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.88)';
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(enemySubX, enemySubY, CONFIG.wakan.enemySubW * 0.56, CONFIG.wakan.enemySubH * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      drawBossHealthBar(
        ctx,
        enemySubX,
        enemySubY - CONFIG.wakan.enemySubH * 0.5 - 10,
        112,
        state.wakanBossHp,
        state.wakanBossMaxHp,
        bossLabel,
        '#ef4444',
        state.wakanBossShield / state.wakanBossMaxShield
      );

      const fireInterval = state.wakanBossPhase === 3 ? 950 : 1200;
      if (now - state.lastWakanFireAt > fireInterval) {
        state.lastWakanFireAt = now;
        emitEnemyProjectile(enemySubX - CONFIG.wakan.enemySubW * 0.45, enemySubY, subX, subY, isWakanDread ? '#fb923c' : '#38bdf8', 8);
      }

      if (state.wakanBossPhase === 3 && !state.wakanBossLance && now - state.wakanLastLanceAt > 5200) {
        state.wakanLastLanceAt = now;
        state.wakanBossLance = { y: subY, telegraph: 1.2, active: 0.35, hitDone: false };
      }
    }

    if (state.wakanBossLance) {
      if (state.wakanBossLance.telegraph > 0) {
        state.wakanBossLance.telegraph -= stepDt;
        ctx.fillStyle = 'rgba(251, 113, 133, 0.16)';
        ctx.fillRect(0, state.wakanBossLance.y - 10, width, 20);
      } else {
        state.wakanBossLance.active -= stepDt;
        ctx.fillStyle = 'rgba(251, 113, 133, 0.72)';
        ctx.fillRect(0, state.wakanBossLance.y - 10, width, 20);
        if (!state.wakanBossLance.hitDone && Math.abs(subY - state.wakanBossLance.y) < 20) {
          state.wakanBossLance.hitDone = true;
          state.wakanHullIntegrity = Math.max(15, state.wakanHullIntegrity - 14);
          triggerScreenShake(320, 5.0, now);
          addPopup(subX, subY - 24, '-14 GNAWBITE LANCE!', '#fb7185');
        }
        if (state.wakanBossLance.active <= 0) state.wakanBossLance = null;
      }
    }

    if (now - state.lastPlayerShotAt > 440) {
      state.lastPlayerShotAt = now;
      fireKineticMissilesAndProjectiles(subX, subY);
    }

    for (let s = state.playerShots.length - 1; s >= 0; s--) {
      const sh = state.playerShots[s];
      if (sh.homing) {
        const tgt = resolveWakanBestTarget(sh.x, sh.y);
        if (tgt) {
          const desiredAng = Math.atan2(tgt.y - sh.y, tgt.x - sh.x);
          const curSpd = Math.max(7.2, Math.hypot(sh.vx, sh.vy));
          const curAng = Math.atan2(sh.vy, sh.vx);
          let diff = desiredAng - curAng;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const nextAng = curAng + Math.max(-0.22, Math.min(0.22, diff));
          sh.vx = Math.cos(nextAng) * curSpd;
          sh.vy = Math.sin(nextAng) * curSpd;
        }
      }
      sh.x += sh.vx;
      sh.y += sh.vy;
      sh.life -= 1;
      let consumed = false;

      for (let d = state.droids.length - 1; d >= 0; d--) {
        const dr = state.droids[d];
        if (Math.hypot(sh.x - dr.x, sh.y - dr.y) < 28) {
          dr.hp -= sh.dmg;
          consumed = true;
          addSparks(sh.x, sh.y, '#c084fc', 5);
          if (dr.hp <= 0) {
            syncCampaignWallet(90, 5);
            addSparks(dr.x, dr.y, '#fde047', 8);
            addPopup(dr.x, dr.y - 12, '+90 DROID DOWN', '#fde047');
            state.droids.splice(d, 1);
          }
          break;
        }
      }

      if (!consumed) {
        for (let r = 0; r < state.drillRigs.length; r++) {
          const rig = state.drillRigs[r];
          if (!rig.destroyed && Math.hypot(sh.x - rig.x, sh.y - rig.y) < 34) {
            consumed = true;
            rig.domeRegenDelay = 3.2;
            if (rig.domeHp > 0) {
              rig.domeHp = Math.max(0, rig.domeHp - sh.dmg * (sh.domeMult || 1));
              addSparks(sh.x, sh.y, '#38bdf8', 5);
              addPopup(rig.x, rig.y - 30, rig.domeHp <= 0 ? 'DOME SHATTERED!' : 'DOME ' + Math.round(rig.domeHp), '#38bdf8');
            } else {
              rig.hp -= sh.dmg;
              addSparks(sh.x, sh.y, '#fbbf24', 6);
              if (rig.hp <= 0) {
                rig.destroyed = true;
                const depthBonus = pressureOverload ? 500 : 350;
                syncCampaignWallet(depthBonus, 14);
                addSparks(rig.x, rig.y, '#4ade80', 12);
                addPopup(rig.x, rig.y - 26, '💥 RIG #' + rig.id + ' SHUT DOWN +' + depthBonus + '!', '#4ade80');
              }
            }
            break;
          }
        }
      }

      if (!consumed && state.wakanPhase === 'boss' && Math.hypot(sh.x - enemySubX, sh.y - enemySubY) < 62) {
        consumed = true;
        if (state.wakanBossShield > 0) {
          state.wakanBossShield = Math.max(0, state.wakanBossShield - sh.dmg * (sh.domeMult || 1));
          addSparks(sh.x, sh.y, '#38bdf8', 6);
          addPopup(enemySubX, enemySubY - 38, state.wakanBossShield <= 0 ? 'SHIELD DOWN!' : 'SHIELD ' + Math.round(state.wakanBossShield), '#38bdf8');
        } else {
          state.wakanBossHp = Math.max(0, state.wakanBossHp - sh.dmg);
          addSparks(sh.x, sh.y, '#fb923c', 6);
          addPopup(enemySubX, enemySubY - 38, '-' + sh.dmg, '#fde047');
        }

        const hpRatio = state.wakanBossHp / state.wakanBossMaxHp;
        if (state.wakanBossPhase === 1 && hpRatio <= 0.65) {
          state.wakanBossPhase = 2;
          addPopup(width * 0.5, 54, '⚠ BOSS PHASE 2 — DRONE SWARM!', '#fb923c');
          spawnWakanDefenderDroid(width, height, enemySubX - 52, enemySubY - 36, null, true);
          spawnWakanDefenderDroid(width, height, enemySubX - 52, enemySubY + 36, null, true);
        } else if (state.wakanBossPhase === 2 && hpRatio <= 0.30) {
          state.wakanBossPhase = 3;
          addPopup(width * 0.5, 54, '⚠ BOSS PHASE 3 — GNAWBITE LANCE!', '#fb7185');
        }

        if (state.wakanBossHp <= 0) {
          state.domeAbsorbedHits = 0;
          advanceWakanBossSequence(enemySubX, width, height, now);
          state.playerShots.splice(s, 1);
          break;
        }
      }

      if (consumed || sh.life <= 0 || sh.x > width + 24 || sh.x < -24 || sh.y > height + 16 || sh.y < -16) {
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
    const dt = computeSafeDt(now);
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
      updateWakanTrenchAndCombat(ctx, width, height, now, dt);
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
    version: '3.36',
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
    launchStandaloneSpacefleet: activateInlineOrStandaloneFleet,
    launchStandaloneWakansub: activateInlineOrStandaloneWakan,
    openCommandDeck,
    resetDetroitCarReadyForNextRound,
    triggerNanobotCarRepair,
    deployWakanDecoyFlare,
    fireWakanSonarPulseBeam,
    nextWakanEnemySub: function () {
      state.activeWakanBossIdx = (state.activeWakanBossIdx + 1) % 2;
      state.wakanBossHp = state.wakanBossMaxHp;
      state.wakanBossShield = state.wakanBossMaxShield;
      state.wakanBossPhase = 1;
      state.wakanPhase = 'rigs';
      state.wakanWorldPanX = 0;
      initDrillRigs(360, 400);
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
    unlockOrSwapMeritCraft: function () { saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades); return true; },
    setSector: function (sector) {
      if (!sector) {
        state.globeFirstBoot = true;
        state.userSelectedSector = false;
        state.activeSector = null;
        toggleFloatingForgeBadge(false);
        hideWakanOverlaysOnGlobe();
        return;
      }
      if (sector === 'fleet' && !isStandaloneSpacefleetPage() && !isCommandDeckPage()) {
        activateInlineOrStandaloneFleet();
        return;
      }
      if (sector === 'wakan' && !isStandaloneWakansubPage() && !isCommandDeckPage()) {
        activateInlineOrStandaloneWakan();
        return;
      }
      state.globeFirstBoot = false;
      state.userSelectedSector = true;
      state.activeSector = isHubOrDossierPage() ? null : sector;
      applyUnifiedCommandDeckCardUI(sector);
      if (sector !== 'fleet') {
        state.fleetTrinitySurge = false;
        state.trinityBeamUntil = 0;
      }
      if (sector === 'detroit') {
        resetDetroitCarReadyForNextRound(state.currentCarX, state.currentCarY, Date.now());
      }
      if (sector === 'wakan') {
        state.wakanPhase = 'rigs';
        state.wakanWorldPanX = 0;
        state.wakanFlares = 3;
        state.wakanSonarEnergy = 100;
        state.wakanHullIntegrity = 100;
        initDrillRigs(360, 400);
      }
    }
  };

  if (window.RFLBridge) {
    window.RFLBridge.campaigns = window.RFLCampaigns;
    if (typeof window.RFLBridge.linkModules === 'function') window.RFLBridge.linkModules();
  }
})();
