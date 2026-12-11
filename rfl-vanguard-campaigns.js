/**
 * rfl-vanguard-campaigns.js (v3.03 - Transparent Starfield & Ocean Water +
 * Full Sub Tail & Drill Pumps Visible + Single Craft Default / Assist / 3-Ship Surge +
 * Bottom Thruster Clearance & Capped Tank Dome Damage)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded && window.RFLCampaignsVersion === '3.03') return;
  window.RFLCampaignsLoaded = true;
  window.RFLCampaignsVersion = '3.03';

  const REPO_PAGES_BASE = 'https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/';
  const CYCLE_UNLOCK_KEY = 'rfl_313_cycle_unlock_v1';
  const CYCLE_POINTS_KEY = 'rfl_313_campaign_pts_v1';
  const MERIT_UPGRADES_KEY = 'rfl_merit_craft_upgrades_v1';

  const UPLOADED_DETROIT_FILES = {
    pursuitCar: 'Screenshot_20261210_125859_Chrome.png',
    pursuitTruck: 'Screenshot_20261209_224635_Chrome.png',
    arboralTank: '1796936787369.png',
    warHemiSlot: '1796960817572.png'
  };

  const UPLOADED_WAKAN_FILES = {
    chronolockSub: 'Screenshot_20261209_145128_Google(2)(1).png',
    dreadHarmonicSub: 'Screenshot_20261209_145128_Google(3)(1).png',
    tier2SubSlot: 'wakan-sub-tier2-helix.png'
  };

  const UPLOADED_FLEET_FILES = {
    chronolockShip: 'Screenshot_20261209_145148_Google(3)(1).png',
    dreadHarmonicShip: 'Screenshot_20261209_145148_Google(2)(1).png',
    tier2ShipSlot: 'vanguard-starship-tier2-helix.png'
  };

  const WAKAN_JELLYFISH = [
    { xRatio: 0.18, yRatio: 0.22, r: 9, phase: 0.4, color: 'rgba(56, 189, 248, 0.34)' },
    { xRatio: 0.48, yRatio: 0.30, r: 7, phase: 1.7, color: 'rgba(192, 132, 252, 0.30)' },
    { xRatio: 0.76, yRatio: 0.20, r: 10, phase: 3.1, color: 'rgba(45, 212, 191, 0.32)' },
    { xRatio: 0.62, yRatio: 0.48, r: 6.5, phase: 4.5, color: 'rgba(56, 189, 248, 0.24)' }
  ];

  const CRAFT_CATALOG = {
    detroit: [
      {
        tier: 0,
        id: 'car',
        label: 'HELIX CAR',
        cost: 0,
        spriteKey: 'marcusCarHelix',
        w: 56,
        h: 78,
        dmgMult: 1.0,
        speedMult: 1.0,
        ramArmor: false,
        desc: 'Balanced Woodward Interceptor'
      },
      {
        tier: 1,
        id: 'cycle',
        label: 'T1: VOLT CYCLE',
        cost: 3000,
        spriteKey: 'marcusCycleHelix',
        w: 50,
        h: 70,
        dmgMult: 1.25,
        speedMult: 1.32,
        ramArmor: false,
        desc: 'High-Speed Lane Weaver & Scout'
      },
      {
        tier: 2,
        id: 'hemi',
        label: 'T2: WAR-HEMI SUV',
        cost: 6500,
        spriteKey: 'marcusHemiHelix',
        w: 64,
        h: 84,
        dmgMult: 1.65,
        speedMult: 1.15,
        ramArmor: true,
        desc: 'Armored 313 Hemi Jeep • Ram & Missile Spread'
      }
    ],
    wakan: [
      {
        tier: 0,
        id: 'sub_base',
        label: 'WAKAN SUB',
        cost: 0,
        spriteKey: 'wakanSub',
        w: 94,
        h: 42,
        dmgMult: 1.0,
        pressureResist: 1.0,
        maxFlares: 3,
        desc: 'Standard Vanguard Trench Sub'
      },
      {
        tier: 1,
        id: 'sub_t1',
        label: 'T1: RECON HULL',
        cost: 3000,
        spriteKey: 'wakanSub',
        w: 100,
        h: 44,
        dmgMult: 1.3,
        pressureResist: 0.72,
        maxFlares: 5,
        desc: 'Reinforced Pressure Hull & +2 Flares'
      },
      {
        tier: 2,
        id: 'sub_t2',
        label: 'T2: ABYSSAL FLAGSUB',
        cost: 6500,
        spriteKey: 'wakanSubTier2',
        w: 106,
        h: 46,
        dmgMult: 1.75,
        pressureResist: 0.52,
        maxFlares: 6,
        desc: 'Heavy Twin-Salvo Vanguard Sub'
      }
    ],
    fleet: [
      {
        tier: 0,
        id: 'ship_base',
        label: 'VANGUARD SHIP',
        cost: 0,
        spriteKey: 'vanguardStarship',
        w: 58,
        h: 66,
        dmgMult: 1.0,
        bankSpeed: 26,
        desc: 'Standard Starfleet Interceptor'
      },
      {
        tier: 1,
        id: 'ship_t1',
        label: 'T1: TWIN STRIKER',
        cost: 3000,
        spriteKey: 'vanguardStarship',
        w: 62,
        h: 70,
        dmgMult: 1.35,
        bankSpeed: 34,
        desc: 'Twin-Cannon Thruster Refit'
      },
      {
        tier: 2,
        id: 'ship_t2',
        label: 'T2: SOVEREIGN WING',
        cost: 6500,
        spriteKey: 'vanguardStarshipTier2',
        w: 66,
        h: 74,
        dmgMult: 1.75,
        bankSpeed: 38,
        desc: 'Triple-Beam Vanguard Flagship'
      }
    ]
  };

  const WAKAN_BOSS_ROSTER = [
    {
      id: 'chronolock_sub',
      threatLabel: 'THREAT: CHRONOLOCK',
      name: 'CHRONOLOCK',
      spriteKey: 'chronolockSub',
      fallbackKey: 'wakanSub',
      trim: '#f59e0b',
      maxHp: 1350,
      banter: "Wakan (Trench): 'THREAT: CHRONOLOCK — Heavy drill sub locking torpedoes & electric beams!'"
    },
    {
      id: 'dread_harmonic_sub',
      threatLabel: 'THREAT: DREAD HARMONIC',
      name: 'DREAD HARMONIC',
      spriteKey: 'dreadHarmonicSub',
      fallbackKey: 'wakanSub',
      trim: '#c084fc',
      maxHp: 1450,
      banter: "Wakan (Trench): 'THREAT: DREAD HARMONIC — Sonic abyssal sub launching homing warheads!'"
    },
    {
      id: 'magna_weaver_sub',
      threatLabel: 'THREAT: MAGNA WEAVER (GNAWBITE)',
      name: 'MAGNA WEAVER',
      spriteKey: 'chronolockSub',
      fallbackKey: 'wakanSub',
      trim: '#f43f5e',
      maxHp: 1550,
      banter: "Wakan (Trench): 'THREAT: MAGNA WEAVER — Gnawbite submersible surfacing from the abyss!'"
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
      topDownCarW: 56,
      topDownCarH: 78,
      cycleW: 54,
      cycleH: 70,
      truckW: 66,
      truckH: 88,
      tankW: 100,
      tankH: 122,
      tankMaxHp: 10,
      carsRequiredForTank: 6
    },
    wakan: {
      totalWaves: 15,
      maxDepthMeters: 5000,
      playerSubW: 94,
      playerSubH: 42,
      droidW: 36,
      droidH: 18,
      bossSubW: 184,
      bossSubH: 84,
      outerRigsCount: 3,
      deepRigsCount: 2,
      ambushDroidsRequired: 4
    },
    fleet: {
      totalCycles: 5,
      playerShipW: 58,
      playerShipH: 66,
      wingShipW: 44,
      wingShipH: 50,
      triangleVanguardW: 74,
      triangleVanguardH: 70,
      triangleVanguardHp: 520,
      chronoLockW: 100,
      chronoLockH: 102,
      sosTargetCount: 2,
      relayTargetCount: 1,
      droidWaveCount: 3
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
      if (cycleUnlocked && upgrades.detroit.maxTier < 1) {
        upgrades.detroit.maxTier = 1;
      }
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
    detroitLaneIdx: 1,
    lastSteerStepAt: 0,

    campaignPoints: savedProg.pts,
    cycleUnlocked: savedProg.unlocked,
    craftUpgrades: savedProg.upgrades,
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
    nanobotRepairUntil: 0,
    fleetTrinitySurge: false,

    turboUntil: 0,
    turboSurgePx: 0,
    currentCarX: null,
    currentCarY: null,
    nightCruiseMode: false,

    shakeUntil: 0,
    shakeIntensity: 0,
    flashUntil: 0,
    flashColor: 'rgba(56, 189, 248, 0.25)',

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
    wakanStage: 'outer_rigs',
    wakanActiveBoss: WAKAN_BOSS_ROSTER[0],
    wakanBossHp: 1350,
    wakanBossMaxHp: 1350,
    wakanBossUnlocked: false,
    wakanBossDefeated: false,
    wakanBossFlashUntil: 0,
    lastWakanBossAttackAt: 0,
    wakanSubTargetY: null,
    wakanDepthMeters: 650,
    hullPressure: 32,
    wakanSubHull: 100,
    wakanSubMaxHull: 100,
    wakanFlares: 3,
    wakanPurpleTorpedoUntil: 0,
    wakanDecoyFlares: [],
    wakanIncomingTorpedoes: [],
    wakanBubbles: [],
    lastKlaxonAt: 0,
    lastSonarPingAt: 0,
    lastPressureTickAt: 0,
    wakanDrillRigs: [],
    wakanDroids: [],
    wakanDroidsCleared: 0,
    lastWakanDroidSpawnAt: 0,

    fleetCycle: 1,
    lastAnnouncedFleetCycle: 0,
    fleetStage: 'sos_asteroids',
    fleetSosRescued: 0,
    fleetSosPods: [],
    fleetAsteroids: [],
    fleetDroids: [],
    fleetDroidsCleared: 0,
    fleetRelayLocked: false,
    fleetRelayX: 180,
    fleetRelayY: 56,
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

  function getActiveCraftSpec(sectorKey) {
    const sec = sectorKey || state.activeSector || 'detroit';
    const list = CRAFT_CATALOG[sec] || CRAFT_CATALOG.detroit;
    const upg = state.craftUpgrades[sec] || { maxTier: 0, activeTier: 0 };
    return list[Math.min(list.length - 1, Math.max(0, upg.activeTier || 0))];
  }

  function getNextUpgradeSpec(sectorKey) {
    const sec = sectorKey || state.activeSector || 'detroit';
    const list = CRAFT_CATALOG[sec] || CRAFT_CATALOG.detroit;
    const upg = state.craftUpgrades[sec] || { maxTier: 0, activeTier: 0 };
    if (upg.maxTier >= list.length - 1) return null;
    return list[upg.maxTier + 1];
  }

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
      } else if (kind === 'sonarPing') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1320, now);
        osc.frequency.exponentialRampToValueAtTime(980, now + 0.22);
        gain.gain.setValueAtTime(0.045, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.28);
      } else if (kind === 'subKlaxon') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.linearRampToValueAtTime(590, now + 0.14);
        osc.frequency.linearRampToValueAtTime(360, now + 0.28);
        gain.gain.setValueAtTime(0.075, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.34);
      } else if (kind === 'hullCreak') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(74, now);
        osc.frequency.linearRampToValueAtTime(46, now + 0.26);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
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
      const ids = ['runnerCanvas', 'spaceCanvas', 'fleetCanvas', 'subCanvas'];
      ids.forEach(function (id) {
        const canvas = document.getElementById(id);
        if (!canvas) return;
        if (!canvas._rflScaleApplied) {
          canvas._rflScaleApplied = true;
          canvas.style.minHeight = '240px';
          canvas.style.maxHeight = '360px';
          canvas.style.width = '100%';
          if (canvas.height < 240) canvas.height = 260;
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

    loadSprite('marcusCarHelix', 'marcus-prime-313-helix.png', UPLOADED_DETROIT_FILES.warHemiSlot);
    loadSprite('marcusCycleHelix', 'marcus-prime-313-cycle-helix.png', '25749.png');
    loadSprite('marcusHemiHelix', UPLOADED_DETROIT_FILES.warHemiSlot, 'marcus-prime-313-helix.png');
    loadSprite('zokitoAssist', 'zokito-star-interceptor-helix.png');

    loadSprite('wakanSub', 'wakan-sub-side-helix.png');
    loadSprite('wakanSubTier2', UPLOADED_WAKAN_FILES.tier2SubSlot, 'wakan-sub-side-helix.png');
    loadSprite('chronolockSub', UPLOADED_WAKAN_FILES.chronolockSub, 'wakan-sub-side-helix.png');
    loadSprite('dreadHarmonicSub', UPLOADED_WAKAN_FILES.dreadHarmonicSub, 'wakan-sub-side-helix.png');

    loadSprite('vanguardStarship', 'vanguard-starship-top-helix.png');
    loadSprite('vanguardStarshipTier2', UPLOADED_FLEET_FILES.tier2ShipSlot, 'vanguard-starship-top-helix.png');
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

  function refreshMeritDockBar() {
    const bar = document.getElementById('rfl-merit-craft-bar');
    if (!bar) return;
    const sec = state.activeSector || 'detroit';
    const active = getActiveCraftSpec(sec);
    const next = getNextUpgradeSpec(sec);
    const upg = state.craftUpgrades[sec] || { maxTier: 0, activeTier: 0 };

    const ptsEl = bar.querySelector('[data-rfl-pts]');
    const activeEl = bar.querySelector('[data-rfl-active]');
    const upgBtn = bar.querySelector('[data-rfl-upg-btn]');
    const swapBtn = bar.querySelector('[data-rfl-swap-btn]');
    const flareBtn = bar.querySelector('[data-rfl-flare-btn]');

    if (ptsEl) ptsEl.textContent = 'MERIT: ' + state.campaignPoints + ' PTS';
    if (activeEl) activeEl.textContent = active.label;

    if (upgBtn) {
      if (!next) {
        upgBtn.textContent = '★ MAX TIER UNLOCKED';
        upgBtn.style.opacity = '0.65';
      } else {
        const canAfford = state.campaignPoints >= next.cost;
        upgBtn.textContent = (canAfford ? '🔓 UNLOCK ' : '🔒 ') + next.label + ' (' + next.cost + ')';
        upgBtn.style.opacity = canAfford ? '1' : '0.8';
      }
    }

    if (swapBtn) {
      swapBtn.style.display = upg.maxTier > 0 ? 'inline-flex' : 'none';
      swapBtn.textContent = '🔄 SWAP (' + (upg.activeTier + 1) + '/' + (upg.maxTier + 1) + ')';
    }

    if (flareBtn) {
      flareBtn.style.display = sec === 'wakan' ? 'inline-flex' : 'none';
      flareBtn.textContent = '🧨 FLARE (' + state.wakanFlares + ')';
    }
  }

  function unlockOrSwapMeritCraft(actionMode) {
    const sec = state.activeSector || 'detroit';
    const upg = state.craftUpgrades[sec] || (state.craftUpgrades[sec] = { maxTier: 0, activeTier: 0 });
    const cx = state.currentCarX || 180;
    const cy = state.currentCarY || 190;

    if (actionMode === 'swap') {
      if (upg.maxTier <= 0) {
        addPopup(cx, cy - 22, 'UNLOCK TIER 1 AT 3,000 PTS FIRST', '#fbbf24');
        return false;
      }
      upg.activeTier = (upg.activeTier + 1) % (upg.maxTier + 1);
      const spec = getActiveCraftSpec(sec);
      if (sec === 'wakan') {
        state.wakanFlares = Math.max(state.wakanFlares, spec.maxFlares || 3);
      }
      saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades);
      playSynthFx('domeAbsorb');
      triggerScreenJuice(130, 3.0, 'rgba(56, 189, 248, 0.2)', 110);
      addPopup(cx, cy - 26, '🔄 ACTIVE: ' + spec.label, '#38bdf8');
      announceWalkieDispatch('Vanguard Hangar: Switched active craft to ' + spec.label + ' — ' + spec.desc + '!');
      refreshMeritDockBar();
      return true;
    }

    const next = getNextUpgradeSpec(sec);
    if (!next) {
      return unlockOrSwapMeritCraft('swap');
    }

    if (state.campaignPoints < next.cost) {
      const need = next.cost - state.campaignPoints;
      addPopup(cx, cy - 24, '🔒 NEED ' + need + ' MORE MERIT PTS', '#fbbf24');
      return false;
    }

    state.campaignPoints -= next.cost;
    upg.maxTier = next.tier;
    upg.activeTier = next.tier;
    if (sec === 'detroit' && next.tier >= 1) {
      state.cycleUnlocked = true;
    }
    if (sec === 'wakan') {
      state.wakanFlares = next.maxFlares || 5;
      state.wakanSubHull = Math.min(100, state.wakanSubHull + 25);
    }
    saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades);
    playSynthFx('domeAbsorb');
    triggerScreenJuice(190, 4.4, 'rgba(253, 224, 71, 0.25)', 140);
    addPopup(cx, cy - 30, '⭐ UNLOCKED ' + next.label + '!', '#fde047');
    announceWalkieDispatch('Vanguard Hangar: ' + next.label + ' unlocked & deployed — ' + next.desc + '!');
    refreshMeritDockBar();
    return true;
  }

  function ensureMeritDockOverlay() {
    try {
      if (document.getElementById('rfl-merit-craft-bar')) {
        refreshMeritDockBar();
        return;
      }
      const host = document.getElementById('runnerCanvas') || document.getElementById('subCanvas') || document.getElementById('spaceCanvas') || document.getElementById('fleetCanvas');
      if (!host || !host.parentElement) return;

      const bar = document.createElement('div');
      bar.id = 'rfl-merit-craft-bar';
      bar.style.cssText = [
        'display:flex',
        'flex-wrap:wrap',
        'align-items:center',
        'justify-content:space-between',
        'gap:6px',
        'margin:6px 0',
        'padding:6px 10px',
        'border-radius:10px',
        'background:rgba(9,13,22,0.92)',
        'border:1px solid rgba(250,204,21,0.45)',
        'font:900 10px system-ui,sans-serif',
        'color:#f8fafc',
        'z-index:20'
      ].join(';');

      bar.innerHTML = [
        '<div style="display:flex;align-items:center;gap:8px;">',
        '<span data-rfl-pts style="color:#fde047;">MERIT: 0 PTS</span>',
        '<span style="color:#64748b;">•</span>',
        '<span data-rfl-active style="color:#38bdf8;">HELIX CAR</span>',
        '</div>',
        '<div style="display:flex;align-items:center;gap:6px;">',
        '<button type="button" data-rfl-flare-btn style="display:none;padding:4px 8px;border-radius:7px;border:1px solid #f59e0b;background:#451a03;color:#fde047;font:900 10px system-ui,sans-serif;cursor:pointer;">🧨 FLARE (3)</button>',
        '<button type="button" data-rfl-swap-btn style="display:none;padding:4px 8px;border-radius:7px;border:1px solid #38bdf8;background:#0c4a6e;color:#e0f2fe;font:900 10px system-ui,sans-serif;cursor:pointer;">🔄 SWAP</button>',
        '<button type="button" data-rfl-upg-btn style="padding:4px 9px;border-radius:7px;border:1px solid #facc15;background:#422006;color:#fef08a;font:900 10px system-ui,sans-serif;cursor:pointer;">🔒 T1 UPGRADE (3000)</button>',
        '</div>'
      ].join('');

      host.parentElement.insertBefore(bar, host.nextSibling);

      const upgBtn = bar.querySelector('[data-rfl-upg-btn]');
      const swapBtn = bar.querySelector('[data-rfl-swap-btn]');
      const flareBtn = bar.querySelector('[data-rfl-flare-btn]');

      if (upgBtn) upgBtn.addEventListener('click', function () { unlockOrSwapMeritCraft('unlock'); });
      if (swapBtn) swapBtn.addEventListener('click', function () { unlockOrSwapMeritCraft('swap'); });
      if (flareBtn) flareBtn.addEventListener('click', function () { deployWakanDecoyFlare(); });

      refreshMeritDockBar();
    } catch (_) {}
  }

  function awardPoints(pts, oreBonus) {
    const safePts = Number(pts || 0);
    const safeOre = Number(oreBonus || Math.max(1, Math.round(safePts / 40)));
    if (safePts > 0) {
      state.campaignPoints += safePts;
      if (!state.cycleUnlocked && state.campaignPoints >= CONFIG.detroit.cycleUnlockPoints) {
        state.cycleUnlocked = true;
        if (state.craftUpgrades.detroit.maxTier < 1) {
          state.craftUpgrades.detroit.maxTier = 1;
        }
        saveProgress(state.campaignPoints, true, state.craftUpgrades);
        addPopup(state.currentCarX || 180, (state.currentCarY || 200) - 34, '⭐ TIER 1 CRAFT AVAILABLE (3,000 PTS)!', '#fde047');
        announceWalkieDispatch("Vanguard Hangar: '3,000 Merit PTS reached! Tier 1 craft upgrades unlocked in the Hangar bar!'");
      } else {
        saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades);
      }
      refreshMeritDockBar();
    }

    try {
      if (window.RFLBridge && typeof window.RFLBridge.syncWallet === 'function') {
        window.RFLBridge.syncWallet(safePts, safeOre, safePts);
      } else if (typeof window.addLegacyPoints === 'function') {
        window.addLegacyPoints(safePts);
      }
    } catch (_) {}
  }

  function getDetroitLaneCountLocal() {
    return state.detroitLap >= 2 ? 5 : 3;
  }

  function stepDetroitLaneOnce(dir) {
    const now = Date.now();
    if (now - state.lastSteerStepAt < 170) return;
    state.lastSteerStepAt = now;
    const step = dir < 0 ? -1 : dir > 0 ? 1 : 0;
    if (!step) return;
    const maxLane = getDetroitLaneCountLocal() - 1;
    state.detroitLaneIdx = Math.max(0, Math.min(maxLane, state.detroitLaneIdx + step));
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
    const cy = state.currentCarY || 200;
    for (let i = 0; i < 8; i++) {
      state.sparks.push({
        x: cx + (i % 2 === 0 ? -14 : 14),
        y: cy + 30,
        vx: (Math.random() - 0.5) * 2.4,
        vy: 2.5 + Math.random() * 2.5,
        life: 1,
        color: i % 2 === 0 ? '#38bdf8' : '#fde047'
      });
    }
    addPopup(cx, cy - 26, '🔥 TURBO OVERDRIVE!', '#38bdf8');
  }

  function launchCycleForwardScout() {
    if (!state.cycleUnlocked && state.craftUpgrades.detroit.maxTier < 1) {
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
    state.cycleScoutY = (state.currentCarY || 200) - 24;
    state.cycleScoutVy = -4.6;
    state.cycleScoutHits = 0;
    announceWalkieDispatch("Marcus Prime (313): 'Helix Cycle scouting ahead—clearing the lane and scanning threats!'");
    addPopup(state.cycleScoutX, state.cycleScoutY - 12, '🏍️ SCOUTING AHEAD!', '#38bdf8');
    return true;
  }

  function toggleHeroRig() {
    return unlockOrSwapMeritCraft('swap');
  }

  function deployWakanDecoyFlare() {
    if (state.activeSector !== 'wakan') return false;
    if (state.wakanFlares <= 0) {
      addPopup(110, 150, 'NO FLARES — GRAB AMBER ORBS!', '#f59e0b');
      return false;
    }
    state.wakanFlares -= 1;
    refreshMeritDockBar();
    const fx = (state.currentCarX || 90) - 18;
    const fy = (state.currentCarY || 160) + 12;
    state.wakanDecoyFlares.push({
      x: fx,
      y: fy,
      vx: -0.6,
      vy: 0.85,
      life: 1.0
    });
    playSynthFx('domeAbsorb');
    addPopup(fx, fy - 16, '🧨 ACOUSTIC FLARE DEPLOYED!', '#fbbf24');
    announceWalkieDispatch("Wakan (Trench): 'Acoustic decoy flare dropped—spoofing incoming homing torpedoes!'");
    return true;
  }

  function triggerWomenTrinitySurge(durationMs) {
    const now = Date.now();
    const dur = typeof durationMs === 'number' ? durationMs : 3800;
    state.fleetTrinitySurge = true;
    state.assistUntil = Math.max(state.assistUntil, now + dur);
    state.domeUntil = Math.max(state.domeUntil, now + dur);
    triggerScreenJuice(160, 3.4, 'rgba(253, 224, 71, 0.2)', 120);
    announceWalkieDispatch("Starfleet: '3-Ship Trinity Surge active—all 3 starships locked in!'");
    addPopup(state.currentCarX || 180, (state.currentCarY || 180) - 26, '🔥 3-SHIP TRINITY SURGE!', '#fde047');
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
      state.nanobotRepairUntil = now + 5500;
      state.wakanSubHull = Math.min(state.wakanSubMaxHull, state.wakanSubHull + (isEmergency ? 35 : 22));
      state.hullPressure = Math.max(25, state.hullPressure - 28);
      if (isEmergency) {
        announceWalkieDispatch("Wakan (Trench): 'Nanobot repair swarm & Aid Sub locked on—rebuilding your Wakan Sub!'");
        addPopup(120, 110, '🔧 NANOBOTS REBUILDING SUB!', '#4ade80');
      } else {
        announceWalkieDispatch("Wakan (Trench): 'Nanobot swarm repairing hull while Aid Sub assists!'");
        addPopup(120, 110, '🔧 NANOBOT HULL REPAIR + ASSIST!', '#38bdf8');
      }
    } else {
      state.fleetTrinitySurge = true;
      triggerScreenJuice(150, 3.2, 'rgba(56, 189, 248, 0.18)', 110);
      announceWalkieDispatch("Starfleet: '3-Ship Trinity Surge active—all 3 starships flanking your flagship!'");
      addPopup(180, 150, '🔥 3-SHIP SURGE ENGAGED!', '#fde047');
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
      spawnExplosion(bx, by, state.wakanActiveBoss.trim || '#f97316', 74);
      triggerScreenJuice(240, 5.8, 'rgba(251, 146, 60, 0.28)', 150);
      playSynthFx('missileBoom');
      awardPoints(650, 35);
      addPopup(bx, by - 42, '💥 ' + state.wakanActiveBoss.name + ' SUB DESTROYED +650!', '#fde047');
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
    addPopup(w * 0.50, h * 0.34, '⏳ TIME WARP ENGAGED -> ' + state.fleetActiveBoss.name + '!', '#fde047');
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
      triggerFleetTimeWarpToFlagship(now, 360, 340);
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
    const anchorY = state.currentCarY || 200;

    let absorbed = 0;
    for (let i = state.enemyProjectiles.length - 1; i >= 0; i--) {
      state.enemyProjectiles.splice(i, 1);
      absorbed += 1;
    }
    for (let b = state.enemyBeams.length - 1; b >= 0; b--) {
      state.enemyBeams.splice(b, 1);
      absorbed += 1;
    }
    for (let wt = state.wakanIncomingTorpedoes.length - 1; wt >= 0; wt--) {
      spawnExplosion(state.wakanIncomingTorpedoes[wt].x, state.wakanIncomingTorpedoes[wt].y, '#38bdf8', 30);
      state.wakanIncomingTorpedoes.splice(wt, 1);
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

      for (let t = state.monsterTrucks.length - 1; t >= 0; t--) {
        const mt = state.monsterTrucks[t];
        const domeDmg = mt.role === 'tank' ? 2 : 3;
        mt.hp = (mt.hp || 3) - domeDmg;
        mt.flashUntil = now + 180;
        addPopup(mt.x, mt.y - 16, mt.role === 'tank' ? '🛡️ TANK ARMOR -2' : '-' + domeDmg, '#38bdf8');
        if (mt.hp <= 0) {
          spawnExplosion(mt.x, mt.y, '#4ade80', mt.role === 'tank' ? 68 : 42);
          state.monsterTrucks.splice(t, 1);
          state.detroitStreetKills += 1;
          awardPoints(mt.role === 'tank' ? 450 : 220, 12);
          if (mt.role === 'tank') {
            state.detroitTankSpawned = false;
            state.detroitStreetKills = 0;
            addPopup(mt.x, mt.y - 24, '💥 ARBORAL TANK DESTROYED!', '#fde047');
          }
        }
      }
    } else if (state.activeSector === 'wakan') {
      for (let i = state.wakanDroids.length - 1; i >= 0; i--) {
        spawnExplosion(state.wakanDroids[i].x, state.wakanDroids[i].y, '#38bdf8', 30);
        state.wakanDroids.splice(i, 1);
        state.wakanDroidsCleared += 1;
        awardPoints(90, 5);
      }
      if (state.wakanBossUnlocked && state.domeOverchargeStacks > 0) {
        applyWakanBossDamage(240, 220, 105);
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
        applyFleetTriangleDamage(state.domeOverchargeStacks > 0 ? 220 : 120, 180, 68, now);
      } else if (state.fleetStage === 'flagship' && state.domeOverchargeStacks > 0) {
        applyFleetBossDamage(220, 180, 66);
      }
    }
  }

  function fireKineticMissilesAndProjectiles(px, py, w, h) {
    const cw = w || 360;
    const ch = h || 300;
    const now = Date.now();
    const x1 = typeof px === 'number' ? px : (state.currentCarX || cw * 0.5);
    const y1 = typeof py === 'number' ? py : (state.currentCarY || ch * 0.52);
    const isOvercharged = now < state.domeOverchargeUntil || state.domeOverchargeStacks > 0;
    const craft = getActiveCraftSpec(state.activeSector);
    const dmgScale = craft.dmgMult || 1.0;
    const dmg = Math.max(1, Math.round((isOvercharged ? (2 + state.domeOverchargeStacks) : 1) * dmgScale));

    if (state.activeSector === 'detroit') {
      const spreadCount = craft.tier === 2 ? 3 : (isOvercharged ? 3 : 1);
      const offsets = spreadCount === 3 ? [-26, 0, 26] : [0];
      offsets.forEach(function (off) {
        state.beams.push({
          x1: x1 + off,
          y1: y1,
          x2: x1 + off,
          y2: 10,
          color: craft.tier === 2 ? '#fde047' : (isOvercharged ? '#f97316' : '#38bdf8'),
          width: isOvercharged || craft.tier === 2 ? 4.2 : 2.6,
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

      const hitRadius = isOvercharged || craft.tier === 2 ? 78 : 56;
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
          const appliedDmg = mt.role === 'tank' ? Math.min(3, dmg) : dmg;
          mt.hp = (mt.hp || 3) - appliedDmg;
          mt.flashUntil = now + 180;
          addPopup(mt.x, mt.y - 14, isOvercharged ? ('⚡ BLAST -' + appliedDmg) : ('-' + appliedDmg), isOvercharged ? '#fb923c' : '#fde047');
          if (mt.hp <= 0) {
            spawnExplosion(mt.x, mt.y, mt.role === 'tank' ? '#4ade80' : '#f97316', mt.role === 'tank' ? 74 : 44);
            triggerScreenJuice(220, 6.0, 'rgba(253, 224, 71, 0.26)', 140);
            playSynthFx('missileBoom');
            state.monsterTrucks.splice(t, 1);
            state.detroitStreetKills += 1;
            awardPoints(mt.role === 'tank' ? 450 : 220 * appliedDmg, 12);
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
      const subX = state.currentCarX || cw * 0.24;
      const subY = state.currentCarY || ch * 0.42;
      const purpleBoost = now < state.wakanPurpleTorpedoUntil || isOvercharged || craft.tier === 2;

      for (let wt = state.wakanIncomingTorpedoes.length - 1; wt >= 0; wt--) {
        const torp = state.wakanIncomingTorpedoes[wt];
        if (!torp.homing || purpleBoost) {
          state.beams.push({ x1: subX + 36, y1: subY, x2: torp.x, y2: torp.y, color: '#fde047', width: 2.8, life: 1 });
          spawnExplosion(torp.x, torp.y, '#fde047', 34);
          playSynthFx('missileBoom');
          triggerScreenJuice(140, 3.6, 'rgba(253, 224, 71, 0.22)', 100);
          state.wakanIncomingTorpedoes.splice(wt, 1);
          awardPoints(95, 5);
          addPopup(torp.x, torp.y - 12, '🎯 TORPEDO INTERCEPTED +95!', '#fde047');
          return;
        }
      }

      if (state.wakanDroids.length > 0) {
        const dr = state.wakanDroids.pop();
        spawnExplosion(dr.x, dr.y, '#38bdf8', 30);
        state.beams.push({ x1: subX + 36, y1: subY, x2: dr.x, y2: dr.y, color: purpleBoost ? '#c084fc' : '#38bdf8', width: 2.8, life: 1 });
        state.wakanDroidsCleared += 1;
        awardPoints(105, 5);
        addPopup(dr.x, dr.y - 10, 'MINI-SUB SUNK +105', '#38bdf8');
        return;
      }

      const activeRig = state.wakanDrillRigs.find(function (r) { return r && r.active; });
      if (activeRig) {
        const rigHit = purpleBoost ? 2 : 1;
        state.beams.push({ x1: subX + 36, y1: subY, x2: activeRig.x, y2: activeRig.y - 10, color: purpleBoost ? '#c084fc' : '#2dd4bf', width: 3.0, life: 1 });
        if (activeRig.shieldHp > 0) {
          activeRig.shieldHp = Math.max(0, activeRig.shieldHp - rigHit);
          triggerScreenJuice(120, 2.8, 'rgba(56, 189, 248, 0.16)', 90);
          addPopup(activeRig.x, activeRig.y - 24, activeRig.shieldHp === 0 ? '⚡ FORCE FIELD CRACKED!' : 'DOME HIT (' + activeRig.shieldHp + ' LEFT)', '#38bdf8');
        } else {
          activeRig.hp = Math.max(0, activeRig.hp - rigHit);
          if (activeRig.hp <= 0) {
            activeRig.active = false;
            spawnExplosion(activeRig.x, activeRig.y, '#f59e0b', 40);
            playSynthFx('missileBoom');
            triggerScreenJuice(170, 4.2, 'rgba(245, 158, 11, 0.22)', 110);
            awardPoints(180, 12);
            addPopup(activeRig.x, activeRig.y - 24, '💥 DRILL RIG DESTROYED +180', '#fde047');
            if (window.RFLGameTweaks && typeof window.RFLGameTweaks.recordWakanRigDestroyed === 'function') {
              window.RFLGameTweaks.recordWakanRigDestroyed(1);
            }
          } else {
            addPopup(activeRig.x, activeRig.y - 24, 'CORE HIT (' + activeRig.hp + ' LEFT)', '#fde047');
          }
        }
        return;
      }

      if (state.wakanBossUnlocked && !state.wakanBossDefeated && state.wakanBossHp > 0) {
        const subDmg = Math.round((purpleBoost ? 310 : 185) * dmgScale);
        if (isOvercharged && state.domeOverchargeStacks > 0) {
          state.domeOverchargeStacks = Math.max(0, state.domeOverchargeStacks - 1);
          if (state.domeOverchargeStacks === 0) state.domeOverchargeUntil = 0;
        }
        state.beams.push({
          x1: subX + 36,
          y1: subY,
          x2: cw * 0.68,
          y2: ch * 0.38,
          color: purpleBoost ? '#c084fc' : '#38bdf8',
          width: purpleBoost ? 4.4 : 3.0,
          life: 1
        });
        applyWakanBossDamage(subDmg, cw * 0.68, ch * 0.38);
      }
    } else if (state.activeSector === 'fleet') {
      const consumeOvercharge = function () {
        if (isOvercharged && state.domeOverchargeStacks > 0) {
          state.domeOverchargeStacks = Math.max(0, state.domeOverchargeStacks - 1);
          if (state.domeOverchargeStacks === 0) state.domeOverchargeUntil = 0;
        }
      };

      for (let a = state.fleetAsteroids.length - 1; a >= 0; a--) {
        const ast = state.fleetAsteroids[a];
        if (Math.abs(ast.x - x1) < ast.r + 34) {
          spawnExplosion(ast.x, ast.y, '#94a3b8', 32);
          state.fleetAsteroids.splice(a, 1);
          awardPoints(75, 4);
          addPopup(ast.x, ast.y - 10, 'ASTEROID SHATTERED +75', '#cbd5e1');
        }
      }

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
        const triDmg = Math.round((isOvercharged ? 210 : 120) * dmgScale);
        consumeOvercharge();
        const tx = cw * 0.50;
        const ty = ch * 0.19;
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
        const shipDmg = Math.round((isOvercharged ? 340 : 195) * dmgScale);
        consumeOvercharge();
        state.beams.push({
          x1: x1,
          y1: y1,
          x2: cw * 0.50,
          y2: ch * 0.19,
          color: isOvercharged ? '#f97316' : '#38bdf8',
          width: isOvercharged ? 4.4 : 3.0,
          life: 1
        });
        applyFleetBossDamage(shipDmg, cw * 0.50, ch * 0.19);
      }
    }
  }

  function updateAndDrawSectorOrbs(ctx, sectorKey, width, height, anchorX, anchorY, isTurbo, now) {
    if (state.activeSector !== sectorKey) return;

    const pool = state.sectorOrbs[sectorKey] || (state.sectorOrbs[sectorKey] = []);
    const lastSpawn = state.lastOrbSpawnAt[sectorKey] || 0;

    if (now - lastSpawn > 2200 && pool.length < 3) {
      state.lastOrbSpawnAt[sectorKey] = now;
      let kind = Math.random() < 0.72 ? 'gold' : 'turbo';

      if (sectorKey === 'wakan') {
        const r = Math.random();
        if (r < 0.34) kind = 'gold';
        else if (r < 0.58) kind = 'cyan';
        else if (r < 0.80) kind = 'amber';
        else kind = 'purple';

        pool.push({
          kind: kind,
          x: width * (0.42 + Math.random() * 0.48),
          y: height * (0.16 + Math.random() * 0.42),
          vx: -1.35,
          vy: Math.sin(now * 0.003 + pool.length) * 0.55,
          r: 7.5
        });
      } else if (sectorKey === 'detroit') {
        pool.push({
          kind: kind,
          x: width * (0.24 + Math.random() * 0.52),
          y: 16,
          vx: 0,
          vy: isTurbo ? 6.2 : 2.7,
          r: kind === 'gold' ? 7.5 : 9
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

      if (Math.hypot(orb.x - anchorX, orb.y - anchorY) <= orb.r + 26) {
        if (sectorKey === 'wakan') {
          if (orb.kind === 'gold') {
            state.wakanSubHull = Math.min(state.wakanSubMaxHull, state.wakanSubHull + 16);
            awardPoints(90, 5);
            addPopup(orb.x, orb.y - 12, '+16% HULL & +90 PTS', '#fde047');
          } else if (orb.kind === 'cyan') {
            state.domeUntil = Math.max(state.domeUntil, now + 4500);
            awardPoints(95, 5);
            addPopup(orb.x, orb.y - 12, '🛡️ KINETIC DOME CHARGED!', '#38bdf8');
          } else if (orb.kind === 'amber') {
            const spec = getActiveCraftSpec('wakan');
            state.wakanFlares = Math.min(spec.maxFlares || 5, state.wakanFlares + 1);
            refreshMeritDockBar();
            awardPoints(95, 5);
            addPopup(orb.x, orb.y - 12, '🧨 +1 ACOUSTIC FLARE!', '#fbbf24');
          } else {
            state.wakanPurpleTorpedoUntil = Math.max(state.wakanPurpleTorpedoUntil, now + 6500);
            awardPoints(115, 6);
            addPopup(orb.x, orb.y - 12, '⚡ OVERCHARGED SALVO!', '#c084fc');
          }
        } else if (orb.kind === 'gold') {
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
        let fill = '#fde047';
        if (orb.kind === 'turbo' || orb.kind === 'cyan') fill = '#38bdf8';
        else if (orb.kind === 'amber') fill = '#f59e0b';
        else if (orb.kind === 'purple') fill = '#c084fc';
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.stroke();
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

  function drawStyledCraftFallback(ctx, sectorKey, tier, x, y, w, h) {
    ctx.save();
    ctx.translate(x, y);
    if (sectorKey === 'detroit' && tier === 2) {
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-w * 0.42, -h * 0.46, w * 0.84, h * 0.92, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-w * 0.36, -h * 0.50, w * 0.72, 6);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-w * 0.28, -h * 0.12, 10, 18);
      ctx.fillRect(w * 0.28 - 10, -h * 0.12, 10, 18);

      ctx.fillStyle = '#fde047';
      ctx.font = '900 8px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('313 HEMI', 0, 5);
    } else if (sectorKey === 'wakan' && tier === 2) {
      ctx.fillStyle = '#0c4a6e';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.48, h * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-14, -h * 0.56, 24, 12);
    } else if (sectorKey === 'fleet' && tier === 2) {
      ctx.fillStyle = '#1e1b4b';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.48);
      ctx.lineTo(-w * 0.48, h * 0.42);
      ctx.lineTo(0, h * 0.24);
      ctx.lineTo(w * 0.48, h * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawVehicleSprite(ctx, x, y, w, h, spr, flashed, fallbackMeta) {
    if (!isSpriteReady(spr)) {
      if (fallbackMeta) {
        drawStyledCraftFallback(ctx, fallbackMeta.sector, fallbackMeta.tier, x, y, w, h);
      }
      return;
    }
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

  function drawWakanNanobotsOnSub(ctx, subX, subY, now) {
    const repairActive = now < state.nanobotRepairUntil || now < state.assistUntil || state.wakanSubHull < 65;
    if (!repairActive) return;

    ctx.save();
    for (let i = 0; i < 4; i++) {
      const ang = now * 0.006 + (i * Math.PI * 0.5);
      const nx = subX + Math.cos(ang) * 40;
      const ny = subY + Math.sin(ang) * 16;

      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(nx, ny, 3.0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(74, 222, 128, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(nx, ny);
      ctx.lineTo(subX + Math.cos(ang) * 14, subY + Math.sin(ang) * 5);
      ctx.stroke();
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

  function drawActiveAssistUnit(ctx, sectorKey, width, height, anchorX, anchorY, now, opts) {
    if (now >= state.assistUntil) {
      if (sectorKey === 'fleet') state.fleetTrinitySurge = false;
      return;
    }

    if (sectorKey === 'fleet') {
      const surgeActive = Boolean((opts && opts.trinitySurgeActive) || state.fleetTrinitySurge);
      if (!surgeActive) return;

      // 3-SHIP SURGE: render port & starboard wingmen ONLY during active surge
      const portX = Math.max(28, anchorX - Math.max(58, width * 0.18));
      const stbdX = Math.min(width - 28, anchorX + Math.max(58, width * 0.18));
      const wingY = Math.min(height - 96, anchorY + 2);

      if (now - state.lastAssistVolleyAt > 900) {
        state.lastAssistVolleyAt = now;
        const targetX = width * 0.50;
        const targetY = height * 0.19;
        state.beams.push(
          { x1: portX, y1: wingY - 18, x2: targetX - 10, y2: targetY, color: '#fde047', width: 2.4, life: 1 },
          { x1: stbdX, y1: wingY - 18, x2: targetX + 10, y2: targetY, color: '#38bdf8', width: 2.4, life: 1 }
        );

        if (state.fleetStage === 'triangle_vanguard' && !state.fleetTriangleDefeated) {
          applyFleetTriangleDamage(95, targetX, targetY, now);
        } else if (state.fleetStage === 'flagship' && !state.fleetBossDefeated) {
          applyFleetBossDamage(120, targetX, targetY);
        }
      }

      drawVehicleSprite(ctx, portX, wingY, CONFIG.fleet.wingShipW, CONFIG.fleet.wingShipH, state.sprites.vanguardStarship, false);
      drawVehicleSprite(ctx, stbdX, wingY, CONFIG.fleet.wingShipW, CONFIG.fleet.wingShipH, state.sprites.vanguardStarship, false);
      return;
    }

    if (sectorKey === 'wakan') {
      if (now - state.lastAssistVolleyAt > 950) {
        state.lastAssistVolleyAt = now;
        const activeRig = state.wakanDrillRigs.find(function (r) { return r && r.active; });
        if (activeRig) {
          state.beams.push({ x1: anchorX + 34, y1: anchorY, x2: activeRig.x, y2: activeRig.y - 10, color: '#4ade80', width: 2.6, life: 1 });
          if (activeRig.shieldHp > 0) {
            activeRig.shieldHp -= 1;
            addPopup(activeRig.x, activeRig.y - 20, 'NANOBOT PULSE: SHIELD CRACKED!', '#4ade80');
          } else {
            activeRig.hp -= 1;
            if (activeRig.hp <= 0) {
              activeRig.active = false;
              spawnExplosion(activeRig.x, activeRig.y, '#4ade80', 34);
              awardPoints(140, 8);
              addPopup(activeRig.x, activeRig.y - 20, 'NANOBOT RIG KILL +140', '#fde047');
            }
          }
        } else if (state.wakanBossUnlocked && !state.wakanBossDefeated && state.wakanBossHp > 0) {
          state.beams.push({ x1: anchorX + 34, y1: anchorY, x2: width * 0.68, y2: height * 0.38, color: '#4ade80', width: 2.6, life: 1 });
          applyWakanBossDamage(95, width * 0.68, height * 0.38);
        }
      }
      return;
    }

    const wingX = Math.min(width - 36, anchorX + 54);
    const wingY = Math.max(54, Math.min(height - 102, anchorY - 12));

    if (now - state.lastAssistVolleyAt > 950) {
      state.lastAssistVolleyAt = now;
      state.beams.push({ x1: wingX, y1: wingY, x2: wingX, y2: 14, color: '#fde047', width: 2.6, life: 1 });
      if (state.droids.length > 0) {
        const hit = state.droids.pop();
        spawnExplosion(hit.x, hit.y, '#fde047', 30);
        state.detroitStreetKills += 1;
        awardPoints(90, 4);
        addPopup(hit.x, hit.y - 10, 'ZOKITO ASSIST +90', '#fde047');
      }
    }

    drawVehicleSprite(ctx, wingX, wingY, 46, 52, state.sprites.zokitoAssist, false);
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
    const craft = getActiveCraftSpec('detroit');
    const speedMult = (isTurbo ? 1.45 : 1.0) * (craft.speedMult || 1.0);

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
        y: 52,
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
      addPopup(width * 0.50, 92, '⚠️ BOSS: ARBORAL TANK!', '#4ade80');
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
          y: height - 76,
          vx: 0,
          vy: -2.2,
          hp: 2,
          flashUntil: 0,
          lastShotAt: now - 400
        },
        {
          role: 'boxInRight',
          targetX: width * 0.75,
          targetY: anchorY - 4,
          x: width * 0.76,
          y: height - 76,
          vx: 0,
          vy: -2.2,
          hp: 2,
          flashUntil: 0,
          lastShotAt: now - 400
        }
      );
      addPopup(anchorX, anchorY - 38, '⚠️ BOX-IN AMBUSH! POP DOME!', '#f87171');
      announceWalkieDispatch("Marcus Prime (313): 'Two Syndicate cars revving up on both flanks—hit Kinetic Dome to bust 'em off!'");
    }

    const pursuitCount = state.droids.length + state.monsterTrucks.filter(function (mt) { return mt.role !== 'tank'; }).length;
    if (!hasTankAhead && pursuitCount < 2 && now - state.lastHazardSpawnAt > 2100) {
      state.lastHazardSpawnAt = now;
      const colRatio = laneCols[Math.floor(Math.random() * laneCols.length)];
      if (state.droids.length < 2) {
        playSynthFx('enemyRev');
        state.droids.push({
          role: 'pursuitCar',
          x: width * colRatio,
          y: height - 76,
          vx: 0,
          vy: -1.15,
          hp: 2,
          flashUntil: 0,
          lastShotAt: now - 700
        });
      } else {
        state.monsterTrucks.push({
          role: 'pursuitTruck',
          x: width * colRatio,
          y: height - 76,
          vx: 0,
          vy: -0.95,
          hp: 3,
          flashUntil: 0,
          lastShotAt: now - 900
        });
      }
    }

    for (let t = state.monsterTrucks.length - 1; t >= 0; t--) {
      const mt = state.monsterTrucks[t];
      if (mt.role === 'tank') {
        if (mt.y < height * 0.22) {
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

        if ((shieldActive || isTurbo || craft.ramArmor) && Math.hypot(dr.x - anchorX, dr.y - anchorY) < 115) {
          state.droids.splice(d, 1);
          knockCarOutSideways(dr, anchorX, craft.ramArmor ? '🛡️ WAR-HEMI RAM!' : (isTurbo ? '🔥 TURBO RAM!' : '💥 DOME KNOCKBACK!'));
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

  function drawDetroitCorridorDepth(ctx, width, height, isTurbo, now) {
    ctx.save();
    const vpX = width * 0.50;
    const vpY = height * 0.14;
    const roadTopHalf = width * 0.16;
    const roadBotHalf = width * 0.44;

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(vpX - roadTopHalf, vpY);
    ctx.lineTo(vpX - roadBotHalf, height);
    ctx.moveTo(vpX + roadTopHalf, vpY);
    ctx.lineTo(vpX + roadBotHalf, height);
    ctx.stroke();

    const scroll = ((now * (isTurbo ? 0.0022 : 0.0011)) % 1);
    for (let i = 0; i < 4; i++) {
      const t = (i + scroll) / 4;
      const y = vpY + t * t * (height - vpY);
      const archHalf = roadTopHalf + t * (width * 0.56 - roadTopHalf);
      const archTop = Math.max(4, y - t * 22);
      ctx.strokeStyle = 'rgba(148, 163, 184, ' + (0.08 + t * 0.14).toFixed(2) + ')';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(vpX - archHalf, y);
      ctx.quadraticCurveTo(vpX, archTop, vpX + archHalf, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTurboSpeedEffects(ctx, width, height, anchorX, anchorY, craftH, isTurbo, now) {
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

    const rearY = anchorY + craftH * 0.42;
    const flameLen = 14 + Math.sin(now * 0.06) * 4;
    [-10, 10].forEach(function (pipeOffset) {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(anchorX + pipeOffset - 4, rearY);
      ctx.lineTo(anchorX + pipeOffset + 4, rearY);
      ctx.lineTo(anchorX + pipeOffset, rearY + flameLen);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(anchorX + pipeOffset - 2, rearY);
      ctx.lineTo(anchorX + pipeOffset + 2, rearY);
      ctx.lineTo(anchorX + pipeOffset, rearY + flameLen * 0.55);
      ctx.closePath();
      ctx.fill();
    });

    ctx.restore();
  }

  function drawLeadHeroAndProgression(ctx, width, anchorX, anchorY, isTurbo, now) {
    const craft = getActiveCraftSpec('detroit');
    const cw = craft.w || CONFIG.detroit.topDownCarW;
    const ch = craft.h || CONFIG.detroit.topDownCarH;
    drawVehicleSprite(
      ctx,
      anchorX,
      anchorY,
      cw,
      ch,
      state.sprites[craft.spriteKey] || state.sprites.marcusCarHelix,
      false,
      { sector: 'detroit', tier: craft.tier }
    );

    const laneCount = getDetroitLaneCountLocal();
    ctx.save();
    ctx.font = '900 9px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#4ade80';
    ctx.fillText(
      craft.label + ' • LANE ' + (state.detroitLaneIdx + 1) + '/' + laneCount + ' • BOSS: ' + Math.min(state.detroitStreetKills, CONFIG.detroit.carsRequiredForTank) + '/' + CONFIG.detroit.carsRequiredForTank,
      10,
      16
    );
    ctx.restore();

    const shieldActive = now < state.domeUntil;
    const overchargeActive = now < state.domeOverchargeUntil || state.domeOverchargeStacks > 0;
    const labelY = anchorY + ch * 0.5 + 12;

    ctx.save();
    if (shieldActive) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(anchorX, anchorY, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (overchargeActive) {
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(anchorX, anchorY, 35, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (overchargeActive) {
      ctx.font = '900 9.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fb923c';
      ctx.fillText('⚡ OVERCHARGE x' + Math.max(1, state.domeOverchargeStacks), anchorX, labelY);
    } else if (isTurbo) {
      ctx.font = '900 9.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('🔥 TURBO SURGE', anchorX, labelY);
    }
    ctx.restore();
  }

  function renderDetroitLayer(ctx, width, height, playerRect, now, opts) {
    boostPlayfieldScale();
    preloadCampaignSprites();
    ensureMeritDockOverlay();
    if (typeof opts?.lap === 'number') state.detroitLap = Math.max(1, Math.min(CONFIG.detroit.totalLaps, opts.lap));
    state.perspective = 'top-down';

    const craft = getActiveCraftSpec('detroit');
    const craftH = craft.h || CONFIG.detroit.topDownCarH;
    const laneCount = (typeof opts?.laneCount === 'number' && opts.laneCount >= 3)
      ? Math.min(5, Math.max(3, opts.laneCount))
      : getDetroitLaneCountLocal();
    if (state.detroitLaneIdx >= laneCount) state.detroitLaneIdx = Math.floor(laneCount / 2);

    const isTurbo = now < state.turboUntil;
    const targetSurge = isTurbo ? -16 : 0;
    state.turboSurgePx += (targetSurge - state.turboSurgePx) * 0.16;

    const margin = Math.max(34, Math.floor(width * 0.14));
    const usableW = Math.max(140, width - margin * 2);
    const targetLaneX = margin + (usableW / (laneCount - 1)) * state.detroitLaneIdx;
    if (state.currentCarX === null) state.currentCarX = targetLaneX;
    state.currentCarX += (targetLaneX - state.currentCarX) * 0.34;

    const rawY = (playerRect && typeof playerRect.y === 'number')
      ? playerRect.y + (playerRect.h || 36) * 0.5
      : (height * 0.52);
    const minY = Math.max(88, height * 0.26);
    const maxY = Math.max(minY + 36, height - craftH * 0.5 - 26);
    const anchorX = Math.max(34, Math.min(width - 34, state.currentCarX));
    const anchorY = Math.max(minY, Math.min(maxY, rawY + state.turboSurgePx));
    state.currentCarX = anchorX;
    state.currentCarY = anchorY;

    ctx.save();
    if (now < state.shakeUntil) {
      const mag = state.shakeIntensity || 4;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    drawDetroitCorridorDepth(ctx, width, height, isTurbo, now);
    updateRoadHazards(width, height, anchorX, anchorY, isTurbo, now);
    updateAndDrawSectorOrbs(ctx, 'detroit', width, height, anchorX, anchorY, isTurbo, now);
    drawRoadHazards(ctx, now);
    drawTurboSpeedEffects(ctx, width, height, anchorX, anchorY, craftH, isTurbo, now);
    updateAndDrawForwardScoutCycle(ctx, width, height, anchorX, anchorY);
    drawActiveAssistUnit(ctx, 'detroit', width, height, anchorX, anchorY, now, opts);
    drawLeadHeroAndProgression(ctx, width, anchorX, anchorY, isTurbo, now);
    stepAndDrawEffects(ctx, width, height, now);

    ctx.restore();
  }

  function drawWakanOceanFloorAndJellyfish(ctx, width, height, now) {
    const floorTop = height - 42;
    ctx.save();

    const floorGrad = ctx.createLinearGradient(0, floorTop - 8, 0, height);
    floorGrad.addColorStop(0, 'rgba(13, 148, 136, 0.24)');
    floorGrad.addColorStop(1, 'rgba(6, 24, 38, 0.65)');
    ctx.fillStyle = floorGrad;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + 24; x += 24) {
      const ridge = Math.sin(x * 0.03 + 0.6) * 3;
      ctx.lineTo(x, floorTop + ridge);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    const reefSpots = [0.12, 0.24, 0.38, 0.56, 0.72, 0.88];
    const reefColors = ['#2dd4bf', '#f59e0b', '#38bdf8', '#c084fc', '#4ade80', '#f472b6'];
    reefSpots.forEach(function (ratio, idx) {
      const rx = width * ratio;
      const ry = floorTop + 2;
      ctx.fillStyle = 'rgba(15, 118, 110, 0.42)';
      ctx.beginPath();
      ctx.arc(rx, ry, 8 + (idx % 3) * 2.5, Math.PI, 0);
      ctx.fill();

      ctx.strokeStyle = reefColors[idx % reefColors.length];
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rx - 3, ry - 4);
      ctx.lineTo(rx - 5, ry - 10);
      ctx.moveTo(rx + 3, ry - 4);
      ctx.lineTo(rx + 5, ry - 9);
      ctx.stroke();
    });

    WAKAN_JELLYFISH.forEach(function (jf) {
      const driftX = ((jf.xRatio * width + Math.sin(now * 0.0008 + jf.phase) * 18) % Math.max(80, width));
      const driftY = jf.yRatio * (height - 76) + Math.cos(now * 0.0014 + jf.phase) * 6;
      ctx.save();
      ctx.translate(driftX, driftY);
      ctx.fillStyle = jf.color;
      ctx.beginPath();
      ctx.arc(0, 0, jf.r, Math.PI, 0);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = jf.color;
      ctx.lineWidth = 1.1;
      for (let t = -1; t <= 1; t++) {
        const wave = Math.sin(now * 0.005 + jf.phase + t) * 2.5;
        ctx.beginPath();
        ctx.moveTo(t * 4, 0);
        ctx.quadraticCurveTo(t * 4 + wave, jf.r * 0.8, t * 4 - wave, jf.r * 1.6);
        ctx.stroke();
      }
      ctx.restore();
    });

    ctx.restore();
  }

  function spawnWakanDrillCluster(width, height, count, shieldLayers, coreHp) {
    const rigs = [];
    for (let i = 0; i < count; i++) {
      const ratio = count === 2 ? (0.46 + i * 0.28) : (0.34 + i * 0.22);
      rigs.push({
        x: width * ratio,
        y: height - 42,
        active: true,
        shieldHp: shieldLayers,
        maxShieldHp: shieldLayers,
        hp: coreHp,
        maxHp: coreHp
      });
    }
    return rigs;
  }

  function drawWakanDrillRigs(ctx, now) {
    state.wakanDrillRigs.forEach(function (rig) {
      if (!rig || !rig.active) return;
      ctx.save();
      ctx.translate(rig.x, rig.y);

      const beaconAlpha = 0.22 + Math.abs(Math.sin((now || Date.now()) * 0.006)) * 0.25;
      ctx.strokeStyle = 'rgba(250, 204, 21, ' + beaconAlpha.toFixed(2) + ')';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(0, -32);
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-16, 8);
      ctx.lineTo(-9, -14);
      ctx.lineTo(9, -14);
      ctx.lineTo(16, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      ctx.font = '900 7px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('PUMP', 0, 1);

      if (rig.shieldHp > 0) {
        ctx.strokeStyle = rig.shieldHp > 1 ? 'rgba(56, 189, 248, 0.95)' : 'rgba(125, 211, 252, 0.72)';
        ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
        ctx.lineWidth = rig.shieldHp > 1 ? 2.2 : 1.5;
        ctx.beginPath();
        ctx.arc(0, -2, 22, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function spawnWakanEnemyTorpedo(sx, sy, tx, ty, homing, now) {
    if (now - state.lastSonarPingAt > 900) {
      state.lastSonarPingAt = now;
      playSynthFx('sonarPing');
    }
    const dx = tx - sx;
    const dy = ty - sy;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const speed = homing ? 2.15 : 2.65;
    state.wakanIncomingTorpedoes.push({
      x: sx,
      y: sy,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      homing: Boolean(homing),
      telegraphUntil: now + 950,
      bornAt: now
    });
  }

  function updateAndDrawWakanTorpedoesAndFlares(ctx, width, height, subX, subY, now) {
    for (let f = state.wakanDecoyFlares.length - 1; f >= 0; f--) {
      const fl = state.wakanDecoyFlares[f];
      fl.x += fl.vx;
      fl.y += fl.vy;
      fl.life -= 0.008;
      if (fl.life <= 0 || fl.y > height - 24) {
        state.wakanDecoyFlares.splice(f, 1);
        continue;
      }
      ctx.save();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, 5 + Math.sin(now * 0.04) * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(fl.x, fl.y, 12 + (now % 400) * 0.03, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const shieldActive = now < state.domeUntil;

    for (let t = state.wakanIncomingTorpedoes.length - 1; t >= 0; t--) {
      const torp = state.wakanIncomingTorpedoes[t];

      if (now < torp.telegraphUntil) {
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = torp.homing ? 'rgba(244, 63, 94, 0.72)' : 'rgba(251, 191, 36, 0.65)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(torp.x, torp.y);
        ctx.lineTo(subX, subY);
        ctx.stroke();
        ctx.restore();
      }

      if (torp.homing) {
        let lockX = subX;
        let lockY = subY;
        if (state.wakanDecoyFlares.length > 0) {
          const flare = state.wakanDecoyFlares[0];
          lockX = flare.x;
          lockY = flare.y;
          if (Math.hypot(torp.x - flare.x, torp.y - flare.y) < 18) {
            state.wakanIncomingTorpedoes.splice(t, 1);
            spawnExplosion(flare.x, flare.y, '#fbbf24', 36);
            playSynthFx('missileBoom');
            awardPoints(85, 4);
            addPopup(flare.x, flare.y - 12, '🧨 FLARE SPOOFED HOMING TORPEDO!', '#fde047');
            continue;
          }
        }
        const dx = lockX - torp.x;
        const dy = lockY - torp.y;
        const dist = Math.max(1, Math.hypot(dx, dy));
        torp.vx += ((dx / dist) * 2.2 - torp.vx) * 0.05;
        torp.vy += ((dy / dist) * 2.2 - torp.vy) * 0.05;
      }

      torp.x += torp.vx;
      torp.y += torp.vy;

      if (torp.x < -30 || torp.x > width + 30 || torp.y < -30 || torp.y > height + 30) {
        state.wakanIncomingTorpedoes.splice(t, 1);
        continue;
      }

      const hitRadius = shieldActive ? 48 : 26;
      if (Math.hypot(torp.x - subX, torp.y - subY) <= hitRadius) {
        state.wakanIncomingTorpedoes.splice(t, 1);
        state.lastHitAt = now;
        if (shieldActive) {
          spawnExplosion(torp.x, torp.y, '#38bdf8', 38);
          triggerDomeOvercharge(subX, subY, '⚡ TORPEDO ABSORBED -> OVERCHARGE!');
          awardPoints(90, 5);
        } else {
          state.wakanSubHull = Math.max(12, state.wakanSubHull - 16);
          spawnExplosion(torp.x, torp.y, '#f43f5e', 44);
          playSynthFx('missileBoom');
          triggerScreenJuice(210, 5.4, 'rgba(244, 63, 94, 0.28)', 140);
          addPopup(subX, subY - 22, '💥 TORPEDO IMPACT -16% HULL!', '#f87171');
        }
        continue;
      }

      ctx.save();
      ctx.translate(torp.x, torp.y);
      ctx.fillStyle = torp.homing ? '#f43f5e' : '#f59e0b';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-8, -3.5, 16, 7, 3);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.beginPath();
      ctx.moveTo(8, 0);
      ctx.lineTo(18, 0);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawWakanBossVariant(ctx, boss, width, height, subX, subY, now) {
    if (!state.wakanBossUnlocked || state.wakanBossDefeated || state.wakanBossHp <= 0 || !boss) return;

    const x = Math.min(width - CONFIG.wakan.bossSubW * 0.46, width * 0.70);
    const y = Math.max(78, Math.min(height - 106, height * 0.38));
    const bob = Math.sin(now * 0.004) * 3.0;

    if (now - state.lastWakanBossAttackAt > 2100) {
      state.lastWakanBossAttackAt = now;
      const roll = Math.random();
      if (roll < 0.42) {
        spawnWakanEnemyTorpedo(x - CONFIG.wakan.bossSubW * 0.42, y - 8, subX, subY, false, now);
      } else if (roll < 0.78) {
        spawnWakanEnemyTorpedo(x - CONFIG.wakan.bossSubW * 0.42, y + 10, subX, subY, true, now);
      } else {
        spawnEnemyAttack(x - CONFIG.wakan.bossSubW * 0.42, y, subX, subY, 'electricBeam', now, boss.trim || '#c084fc');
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
    const barW = 160;
    const barH = 7;
    const pct = Math.max(0, Math.min(1, state.wakanBossHp / (state.wakanBossMaxHp || boss.maxHp)));
    ctx.fillStyle = '#090d16';
    ctx.fillRect(-barW * 0.5, -h * 0.62, barW, barH);
    ctx.fillStyle = pct > 0.35 ? trimColor : '#ef4444';
    ctx.fillRect(-barW * 0.5, -h * 0.62, barW * pct, barH);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-barW * 0.5, -h * 0.62, barW, barH);

    ctx.font = '900 8.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.fillText((boss.threatLabel || ('THREAT: ' + boss.name)) + ' • ' + Math.round(pct * 100) + '%', 0, -h * 0.70);
    ctx.restore();
  }

  function updateAndDrawWakanStageAndDroids(ctx, width, height, subX, subY, now) {
    const activeRigsCount = state.wakanDrillRigs.filter(function (r) { return r && r.active; }).length;

    if (state.wakanStage === 'outer_rigs' && activeRigsCount === 0) {
      state.wakanStage = 'deep_ambush';
      state.wakanDroidsCleared = 0;
      state.wakanDrillRigs = spawnWakanDrillCluster(width, height, CONFIG.wakan.deepRigsCount, 2, 2);
      state.hullPressure = Math.min(82, state.hullPressure + 24);
      triggerScreenJuice(190, 4.2, 'rgba(14, 165, 233, 0.22)', 130);
      addPopup(width * 0.50, height * 0.30, '🌊 STAGE 2: DEEP TRENCH SONAR AMBUSH!', '#38bdf8');
      announceWalkieDispatch("Wakan (Trench): 'Outer rigs down! Descending into the dark trench—watch depth pressure & mini-subs!'");
    } else if (
      state.wakanStage === 'deep_ambush' &&
      activeRigsCount === 0 &&
      state.wakanDroidsCleared >= CONFIG.wakan.ambushDroidsRequired &&
      !state.wakanBossUnlocked
    ) {
      state.wakanStage = 'boss_sub';
      state.wakanBossUnlocked = true;
      state.wakanBossHp = state.wakanActiveBoss.maxHp || 1350;
      state.wakanBossMaxHp = state.wakanBossHp;
      state.lastWakanBossAttackAt = now - 900;
      playSynthFx('sonarPing');
      triggerScreenJuice(240, 5.2, 'rgba(245, 158, 11, 0.24)', 150);
      addPopup(width * 0.55, height * 0.28, '⚠️ SONAR CONTACT: ' + state.wakanActiveBoss.name + '!', '#fde047');
      announceWalkieDispatch(state.wakanActiveBoss.banter);
    }

    const maxDroids = state.wakanStage === 'deep_ambush' ? 3 : 2;
    if (!state.wakanBossUnlocked && now - state.lastWakanDroidSpawnAt > 2100 && state.wakanDroids.length < maxDroids) {
      state.lastWakanDroidSpawnAt = now;
      state.wakanDroids.push({
        x: width + 32,
        y: 52 + Math.random() * (height * 0.34),
        vx: state.wakanStage === 'deep_ambush' ? -2.15 : -1.75,
        phase: Math.random() * Math.PI * 2,
        lastShotAt: now - 400
      });
    }

    for (let i = state.wakanDroids.length - 1; i >= 0; i--) {
      const dr = state.wakanDroids[i];
      dr.phase += 0.06;
      dr.x += dr.vx;
      dr.y += Math.sin(dr.phase) * 0.75;
      if (dr.x < -40) {
        state.wakanDroids.splice(i, 1);
        continue;
      }

      if (now - (dr.lastShotAt || 0) > 2600 && dr.x < width * 0.85 && dr.x > subX + 50) {
        dr.lastShotAt = now;
        spawnWakanEnemyTorpedo(dr.x - 14, dr.y, subX, subY, false, now);
      }

      ctx.save();
      ctx.translate(dr.x, dr.y);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, CONFIG.wakan.droidW * 0.48, CONFIG.wakan.droidH * 0.46, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(-5, 0, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function updateAndDrawWakanPressureAndKlaxon(ctx, width, height, subX, subY, now) {
    const craft = getActiveCraftSpec('wakan');
    const resist = craft.pressureResist || 1.0;

    const depthRatio = Math.max(0.15, Math.min(1.0, subY / Math.max(120, height - 68)));
    state.wakanDepthMeters = Math.round(depthRatio * CONFIG.wakan.maxDepthMeters);

    if (now - state.lastPressureTickAt > 240) {
      state.lastPressureTickAt = now;
      if (depthRatio > 0.64 || state.wakanStage === 'deep_ambush') {
        const delta = depthRatio > 0.64 ? (1.45 * resist) : -1.8;
        state.hullPressure = Math.max(18, Math.min(100, state.hullPressure + delta));
      } else {
        state.hullPressure = Math.max(18, state.hullPressure - 2.4);
      }

      if (state.hullPressure >= 88) {
        state.wakanSubHull = Math.max(10, state.wakanSubHull - 1.2);
      }
    }

    const isBuckling = state.hullPressure >= 75 || state.wakanSubHull <= 28;
    const isCritical = state.hullPressure >= 90 || state.wakanSubHull <= 20;

    if (isCritical && now - state.lastEmergencyRescueAt > 18000) {
      state.lastEmergencyRescueAt = now;
      triggerAidAndAssist(true);
    }

    if (isBuckling) {
      if (now - state.lastKlaxonAt > 1150) {
        state.lastKlaxonAt = now;
        playSynthFx('subKlaxon');
        if (state.hullPressure >= 82) playSynthFx('hullCreak');
        try {
          if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate([70, 50, 70]);
        } catch (_) {}
      }

      state.shakeUntil = Math.max(state.shakeUntil, now + 90);
      state.shakeIntensity = Math.max(state.shakeIntensity, isCritical ? 3.8 : 2.1);

      if (Math.random() < 0.45) {
        state.wakanBubbles.push({
          x: subX - 32 + (Math.random() - 0.5) * 16,
          y: subY + (Math.random() - 0.5) * 10,
          vy: -1.4 - Math.random() * 1.2,
          r: 2 + Math.random() * 2.5,
          life: 1
        });
      }

      const pulse = 0.22 + Math.abs(Math.sin(now * 0.012)) * 0.24;
      ctx.save();
      ctx.strokeStyle = 'rgba(239, 68, 68, ' + (pulse + 0.35).toFixed(2) + ')';
      ctx.lineWidth = 5;
      ctx.strokeRect(3, 3, width - 6, height - 6);
      ctx.restore();
    }

    for (let b = state.wakanBubbles.length - 1; b >= 0; b--) {
      const bub = state.wakanBubbles[b];
      bub.y += bub.vy;
      bub.x += Math.sin(now * 0.02 + b) * 0.4;
      bub.life -= 0.025;
      if (bub.life <= 0) {
        state.wakanBubbles.splice(b, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, bub.life);
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(bub.x, bub.y, bub.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.fillStyle = 'rgba(9, 13, 22, 0.78)';
    ctx.beginPath();
    ctx.roundRect(8, 6, width - 16, 20, 6);
    ctx.fill();

    ctx.font = '900 8.5px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = state.wakanSubHull <= 30 ? '#f87171' : '#4ade80';
    ctx.fillText('HULL ' + Math.round(state.wakanSubHull) + '%', 14, 19);

    ctx.fillStyle = isBuckling ? '#ef4444' : '#38bdf8';
    ctx.fillText('PRESSURE ' + Math.round(state.hullPressure) + '% (' + state.wakanDepthMeters + 'm)', 76, 19);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#fde047';
    const stageTag = state.wakanStage === 'outer_rigs'
      ? 'STAGE 1: PUMPS (' + state.wakanDrillRigs.filter(function (r) { return r && r.active; }).length + ')'
      : (state.wakanStage === 'deep_ambush' ? 'STAGE 2: DEEP AMBUSH' : 'STAGE 3: BOSS');
    ctx.fillText(stageTag + ' • FLARES:' + state.wakanFlares, width - 14, 19);

    if (isBuckling) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef08a';
      ctx.fillText('⚠️ HULL BUCKLING — ASCEND TO VENT PRESSURE!', width * 0.5, 36);
    }
    ctx.restore();
  }

  function renderWakanLayer(ctx, width, height, playerRect, now) {
    boostPlayfieldScale();
    preloadCampaignSprites();
    ensureMeritDockOverlay();
    state.perspective = 'side-scroll';

    if (state.wakanDrillRigs.length === 0 && state.wakanStage === 'outer_rigs') {
      state.wakanDrillRigs = spawnWakanDrillCluster(width, height, CONFIG.wakan.outerRigsCount, 2, 2);
    }

    const wave = Math.max(1, Math.min(CONFIG.wakan.totalWaves, state.wakanWave));
    const currentBoss = getWakanBossForWave(wave);
    state.wakanActiveBoss = currentBoss;
    if (state.lastAnnouncedWakanWave !== wave) {
      state.lastAnnouncedWakanWave = wave;
      state.wakanStage = 'outer_rigs';
      state.wakanDrillRigs = spawnWakanDrillCluster(width, height, CONFIG.wakan.outerRigsCount, 2, 2);
      state.wakanDroidsCleared = 0;
      state.wakanBossDefeated = false;
      state.wakanBossUnlocked = false;
      state.wakanBossHp = currentBoss.maxHp;
      state.wakanBossMaxHp = currentBoss.maxHp;
      announceWalkieDispatch("Wakan (Trench): 'Wave " + wave + " — Crack the 3 shielded drill pumps, survive the deep ambush, then engage " + currentBoss.name + "!'");
    }

    const craft = getActiveCraftSpec('wakan');
    const subW = craft.w || CONFIG.wakan.playerSubW;
    const subH = craft.h || CONFIG.wakan.playerSubH;

    // Keep sub clear of top HUD and well above the trench floor/pumps so tail & pumps stay visible
    const minSubY = Math.max(58, height * 0.22);
    const maxSubY = Math.max(minSubY + 30, height - 108);
    if (state.wakanSubTargetY === null) {
      state.wakanSubTargetY = Math.max(minSubY, Math.min(maxSubY, height * 0.42));
    }
    state.wakanSubTargetY = Math.max(minSubY, Math.min(maxSubY, state.wakanSubTargetY));

    const subX = Math.max(subW * 0.62, Math.min(width * 0.30, width * 0.25));
    const prevY = state.currentCarY !== null ? state.currentCarY : state.wakanSubTargetY;
    const subY = prevY + (state.wakanSubTargetY - prevY) * 0.28;
    state.currentCarX = subX;
    state.currentCarY = subY;

    ctx.save();
    if (now < state.shakeUntil) {
      const mag = state.shakeIntensity || 3.5;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    drawWakanOceanFloorAndJellyfish(ctx, width, height, now);
    drawWakanDrillRigs(ctx, now);

    drawVehicleSprite(
      ctx,
      subX,
      subY,
      subW,
      subH,
      state.sprites[craft.spriteKey] || state.sprites.wakanSub,
      false,
      { sector: 'wakan', tier: craft.tier }
    );
    drawWakanNanobotsOnSub(ctx, subX, subY, now);

    if (now < state.domeUntil) {
      ctx.save();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(subX, subY, subW * 0.62, subH * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    drawActiveAssistUnit(ctx, 'wakan', width, height, subX, subY, now);
    updateAndDrawWakanStageAndDroids(ctx, width, height, subX, subY, now);
    drawWakanBossVariant(ctx, currentBoss, width, height, subX, subY, now);
    updateAndDrawWakanTorpedoesAndFlares(ctx, width, height, subX, subY, now);
    updateAndDrawSectorOrbs(ctx, 'wakan', width, height, subX, subY, false, now);
    updateAndDrawWakanPressureAndKlaxon(ctx, width, height, subX, subY, now);
    ctx.restore();

    stepAndDrawEffects(ctx, width, height, now);
  }

  function updateAndDrawFleetStageObjectives(ctx, w, h, originX, originY, now) {
    if (state.fleetStage === 'sos_asteroids') {
      if (state.fleetSosPods.length === 0 && state.fleetSosRescued < CONFIG.fleet.sosTargetCount) {
        const remaining = CONFIG.fleet.sosTargetCount - state.fleetSosRescued;
        for (let i = 0; i < remaining; i++) {
          state.fleetSosPods.push({
            x: w * (0.25 + i * 0.45),
            y: 44 + i * 24,
            vx: (i % 2 === 0 ? 1 : -1) * 0.65,
            vy: 0.45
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
        if (pod.y > h * 0.48) pod.y = 38;

        if (Math.hypot(pod.x - originX, pod.y - originY) < 42) {
          state.fleetSosPods.splice(p, 1);
          state.fleetSosRescued += 1;
          awardPoints(140, 8);
          addPopup(pod.x, pod.y - 12, '🆘 SOS POD RESCUED (' + state.fleetSosRescued + '/' + CONFIG.fleet.sosTargetCount + ')', '#4ade80');
          if (state.fleetSosRescued >= CONFIG.fleet.sosTargetCount) {
            state.fleetStage = 'droid_relay';
            state.fleetAsteroids = [];
            state.fleetRelayX = w * 0.50;
            state.fleetRelayY = h * 0.16;
            addPopup(w * 0.50, 68, '⚡ STAGE 2: DROIDS & CHRONO RELAY!', '#38bdf8');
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

    if (state.fleetStage === 'droid_relay') {
      if (state.fleetDroids.length === 0 && state.fleetDroidsCleared < CONFIG.fleet.droidWaveCount) {
        const leftDroids = CONFIG.fleet.droidWaveCount - state.fleetDroidsCleared;
        for (let d = 0; d < leftDroids; d++) {
          state.fleetDroids.push({
            x: w * (0.24 + (d % 3) * 0.26),
            y: 42 + d * 18,
            vx: (d % 2 === 0 ? 1 : -1) * 1.1,
            vy: 0.35
          });
        }
      }

      if (!state.fleetRelayLocked) {
        state.fleetRelayX = w * 0.50 + Math.sin(now * 0.002) * (w * 0.22);
        state.fleetRelayY = h * 0.16;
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
        if (dr.y > h * 0.42) dr.y = 38;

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
        addPopup(w * 0.50, 72, '⚠️ STAGE 3: TRIANGLE CHRONO VANGUARD!', '#fbbf24');
        announceWalkieDispatch("Starfleet: 'Relay locked! Take down the Triangle Chrono Vanguard to open the Time Warp!'");
      }
      return;
    }

    if (state.fleetStage === 'triangle_vanguard' && !state.fleetTriangleDefeated && state.fleetTriangleHp > 0) {
      const tx = w * 0.50 + Math.sin(now * 0.0018) * (w * 0.16);
      const ty = h * 0.19 + Math.sin(now * 0.0032) * 3;
      const tw = CONFIG.fleet.triangleVanguardW;
      const th = CONFIG.fleet.triangleVanguardH;

      if (now - state.lastFleetTriangleAttackAt > 2100) {
        state.lastFleetTriangleAttackAt = now;
        spawnEnemyAttack(tx, ty + th * 0.35, originX, originY, 'pulse', now, '#fbbf24');
      }

      ctx.save();
      ctx.translate(tx, ty);
      ctx.fillStyle = now < state.fleetTriangleFlashUntil ? 'rgba(255, 255, 255, 0.35)' : '#1e293b';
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
      announceWalkieDispatch("Starfleet: 'Cycle " + cycle + " — Solo fighter online! Rescue 2 SOS pods, lock the relay & clear the Chrono Vanguard!'");
    }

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
    const by = bossObj ? Math.min(h * 0.23, bossObj.y) : h * 0.19 + Math.sin(now * 0.003) * 3;
    const bw = CONFIG.fleet.chronoLockW;
    const bh = CONFIG.fleet.chronoLockH;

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

  function renderUnitedBloodlineBeam(ctx, shipPositions, width, height, now, opts) {
    boostPlayfieldScale();
    ensureMeritDockOverlay();
    const ts = now || Date.now();
    const alreadyRenderedThisTick = Math.abs(ts - state.lastFleetRenderTs) < 12;
    if (!alreadyRenderedThisTick) {
      state.lastFleetFrameAt = ts;
      state.lastFleetRenderTs = ts;
    }

    const w = width || (ctx.canvas && ctx.canvas.width) || 360;
    const h = height || (ctx.canvas && ctx.canvas.height) || 300;
    state.perspective = 'top-down';

    const craft = getActiveCraftSpec('fleet');
    const shipH = craft.h || CONFIG.fleet.playerShipH;
    const originX = Math.max(44, Math.min(w - 44, w * 0.50 + state.fleetBankOffsetPx));
    const originY = Math.max(h * 0.50, Math.min(h - shipH * 0.5 - 26, h * 0.60));
    state.currentCarX = originX;
    state.currentCarY = originY;

    ctx.save();
    if (ts < state.shakeUntil) {
      const mag = state.shakeIntensity || 4;
      ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
    }

    drawFleetChronoLockInCampaign(ctx, w, h, originX, originY, ts);
    drawVehicleSprite(
      ctx,
      originX,
      originY,
      craft.w || CONFIG.fleet.playerShipW,
      shipH,
      state.sprites[craft.spriteKey] || state.sprites.vanguardStarship,
      false,
      { sector: 'fleet', tier: craft.tier }
    );
    drawActiveAssistUnit(ctx, 'fleet', w, h, originX, originY, ts, opts);

    if (!alreadyRenderedThisTick) {
      updateAndDrawSectorOrbs(ctx, 'fleet', w, h, originX, originY, false, ts);
    }

    ctx.restore();
  }

  function bindCampaignControlsOnce() {
    if (window._rflCampaignInputBound) return;
    window._rflCampaignInputBound = true;

    window.addEventListener('keydown', function (ev) {
      if (state.activeSector === 'detroit') {
        if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
          stepDetroitLaneOnce(-1);
        } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
          stepDetroitLaneOnce(1);
        }
      } else if (state.activeSector === 'wakan') {
        if (ev.key === 'ArrowUp' || ev.key === 'w' || ev.key === 'W') {
          state.wakanSubTargetY = (state.wakanSubTargetY || 130) - 26;
        } else if (ev.key === 'ArrowDown' || ev.key === 's' || ev.key === 'S') {
          state.wakanSubTargetY = (state.wakanSubTargetY || 130) + 26;
        }
      } else if (state.activeSector === 'fleet') {
        const step = getActiveCraftSpec('fleet').bankSpeed || 26;
        if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
          state.fleetBankOffsetPx = Math.max(-110, state.fleetBankOffsetPx - step);
        } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
          state.fleetBankOffsetPx = Math.min(110, state.fleetBankOffsetPx + step);
        }
      }
      if (ev.key === 'c' || ev.key === 'C') launchCycleForwardScout();
      if (ev.key === 'q' || ev.key === 'Q') triggerAidAndAssist(false);
      if (ev.key === 't' || ev.key === 'T') triggerSuperTurboBoost(2400);
      if (ev.key === 'f' || ev.key === 'F') deployWakanDecoyFlare();
      if (ev.key === 'u' || ev.key === 'U') unlockOrSwapMeritCraft('unlock');
    }, true);

    document.addEventListener('click', function (ev) {
      const btn = ev.target && ev.target.closest ? ev.target.closest('button,[role="button"],.btn') : null;
      if (!btn) return;
      if (btn.closest('#rfl-sector-squad-bar, #rfl-bridge-modal, #rfl-merit-craft-bar')) return;
      const lbl = ((btn.textContent || '') + ' ' + (btn.id || '')).toLowerCase();

      if (state.activeSector === 'detroit') {
        if (lbl.indexOf('steer left') !== -1 || lbl === 'left' || lbl.indexOf('◀') !== -1) {
          stepDetroitLaneOnce(-1);
        } else if (lbl.indexOf('steer right') !== -1 || lbl === 'right' || lbl.indexOf('▶') !== -1) {
          stepDetroitLaneOnce(1);
        }
      }

      if (state.activeSector === 'wakan') {
        if (lbl.indexOf('dive up') !== -1) {
          state.wakanSubTargetY = (state.wakanSubTargetY || 130) - 32;
        } else if (lbl.indexOf('dive down') !== -1) {
          state.wakanSubTargetY = (state.wakanSubTargetY || 130) + 32;
        }
      }

      if (state.activeSector === 'fleet' || getActiveFleetCanvas()) {
        const step = getActiveCraftSpec('fleet').bankSpeed || 26;
        if (lbl.indexOf('bank left') !== -1) state.fleetBankOffsetPx = Math.max(-110, state.fleetBankOffsetPx - step);
        else if (lbl.indexOf('bank right') !== -1) state.fleetBankOffsetPx = Math.min(110, state.fleetBankOffsetPx + step);
        else if (lbl.indexOf('3-ship surge') !== -1 || lbl.indexOf('surge') !== -1) triggerWomenTrinitySurge(3800);
      }

      if (lbl.indexOf('flare') !== -1 || lbl.indexOf('decoy') !== -1) {
        deployWakanDecoyFlare();
      } else if (lbl.indexOf('upgrade') !== -1 || lbl.indexOf('hangar') !== -1) {
        unlockOrSwapMeritCraft('unlock');
      } else if (lbl.indexOf('turbo') !== -1 || lbl.indexOf('boost') !== -1) {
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
          fireKineticMissilesAndProjectiles(state.currentCarX, state.currentCarY, 360, 300);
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
    if (resolvedSector) {
      if (state.activeSector !== resolvedSector) {
        state.activeSector = resolvedSector;
        refreshMeritDockBar();
      } else {
        state.activeSector = resolvedSector;
      }
    }
    if (typeof o.lap === 'number') state.detroitLap = Math.max(1, Math.min(CONFIG.detroit.totalLaps, o.lap));
    if (typeof o.cycle === 'number') state.fleetCycle = Math.max(1, Math.min(CONFIG.fleet.totalCycles, o.cycle));
    if (typeof o.wave === 'number') state.wakanWave = Math.max(1, Math.min(CONFIG.wakan.totalWaves, o.wave));
    if (typeof o.trinitySurgeActive === 'boolean') {
      state.fleetTrinitySurge = o.trinitySurgeActive;
    }

    if (state.activeSector === 'detroit') {
      renderDetroitLayer(ctx, width, height, o.playerRect, now, o);
    } else if (state.activeSector === 'wakan') {
      renderWakanLayer(ctx, width, height, o.playerRect, now);
    } else if (state.activeSector === 'fleet') {
      state.perspective = 'top-down';
      renderUnitedBloodlineBeam(ctx, o.shipPositions, width, height, now, o);
      stepAndDrawEffects(ctx, width, height, now);
    }
  }

  preloadCampaignSprites();
  bindCampaignControlsOnce();

  window.RFLCampaigns = {
    version: '3.03',
    config: CONFIG,
    craftCatalog: CRAFT_CATALOG,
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
    triggerWomenTrinitySurge,
    deployWakanDecoyFlare,
    unlockOrSwapMeritCraft,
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
      state.wakanStage = 'outer_rigs';
      state.wakanDrillRigs = [];
      state.wakanDroids = [];
      state.wakanDroidsCleared = 0;
      state.wakanSubTargetY = null;
      state.wakanDecoyFlares = [];
      state.wakanIncomingTorpedoes = [];
      state.wakanBubbles = [];
      state.wakanSubHull = 100;
      state.hullPressure = 32;
      state.wakanFlares = getActiveCraftSpec('wakan').maxFlares || 3;
      state.wakanBossDefeated = false;
      state.wakanBossUnlocked = false;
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
      state.fleetTrinitySurge = false;
      state.lastAnnouncedWakanWave = 0;
      state.lastAnnouncedFleetCycle = 0;
      state.detroitStreetKills = 0;
      state.detroitTankSpawned = false;
      state.detroitLaneIdx = 1;
      state.cycleScoutActive = false;
      state.beams = [];
      state.domeOverchargeStacks = 0;
      state.domeOverchargeUntil = 0;
      state.assistUntil = 0;
      state.nanobotRepairUntil = 0;
      refreshMeritDockBar();
    }
  };

  if (window.RFLBridge) {
    window.RFLBridge.campaigns = window.RFLCampaigns;
    if (typeof window.RFLBridge.linkModules === 'function') window.RFLBridge.linkModules();
  }
})();
