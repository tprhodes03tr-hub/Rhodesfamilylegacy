/**
 * rfl-vanguard-campaigns.js (v3.04 - Solo Main Craft Default + On-Demand Assists + Trinity Beam)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded && window.RFLCampaignsVersion === '3.04') return;
  window.RFLCampaignsLoaded = true;
  window.RFLCampaignsVersion = '3.04';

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
      { tier: 0, id: 'car', label: 'HELIX CAR', cost: 0, spriteKey: 'marcusCarHelix', w: 56, h: 78, dmgMult: 1.0, speedMult: 1.0, ramArmor: false, desc: 'Balanced Woodward Interceptor' },
      { tier: 1, id: 'cycle', label: 'T1: VOLT CYCLE', cost: 3000, spriteKey: 'marcusCycleHelix', w: 50, h: 70, dmgMult: 1.25, speedMult: 1.32, ramArmor: false, desc: 'High-Speed Lane Weaver & Scout' },
      { tier: 2, id: 'hemi', label: 'T2: WAR-HEMI SUV', cost: 6500, spriteKey: 'marcusHemiHelix', w: 64, h: 84, dmgMult: 1.65, speedMult: 1.15, ramArmor: true, desc: 'Armored 313 Hemi Jeep • Ram & Missile Spread' }
    ],
    wakan: [
      { tier: 0, id: 'sub_base', label: 'WAKAN SUB', cost: 0, spriteKey: 'wakanSub', w: 94, h: 42, dmgMult: 1.0, pressureResist: 1.0, maxFlares: 3, desc: 'Standard Vanguard Trench Sub' },
      { tier: 1, id: 'sub_t1', label: 'T1: RECON HULL', cost: 3000, spriteKey: 'wakanSub', w: 100, h: 44, dmgMult: 1.3, pressureResist: 0.72, maxFlares: 5, desc: 'Reinforced Pressure Hull & +2 Flares' },
      { tier: 2, id: 'sub_t2', label: 'T2: ABYSSAL FLAGSUB', cost: 6500, spriteKey: 'wakanSubTier2', w: 106, h: 46, dmgMult: 1.75, pressureResist: 0.52, maxFlares: 6, desc: 'Heavy Twin-Salvo Vanguard Sub' }
    ],
    fleet: [
      { tier: 0, id: 'ship_base', label: 'VANGUARD SHIP', cost: 0, spriteKey: 'vanguardStarship', w: 58, h: 66, dmgMult: 1.0, bankSpeed: 26, desc: 'Standard Starfleet Interceptor' },
      { tier: 1, id: 'ship_t1', label: 'T1: TWIN STRIKER', cost: 3000, spriteKey: 'vanguardStarship', w: 62, h: 70, dmgMult: 1.35, bankSpeed: 34, desc: 'Twin-Cannon Thruster Refit' },
      { tier: 2, id: 'ship_t2', label: 'T2: SOVEREIGN WING', cost: 6500, spriteKey: 'vanguardStarshipTier2', w: 66, h: 74, dmgMult: 1.75, bankSpeed: 38, desc: 'Triple-Beam Vanguard Flagship' }
    ]
  };

  const WAKAN_BOSS_ROSTER = [
    { id: 'chronolock_sub', threatLabel: 'THREAT: CHRONOLOCK', name: 'CHRONOLOCK', spriteKey: 'chronolockSub', fallbackKey: 'wakanSub', trim: '#f59e0b', maxHp: 1350, banter: "Wakan (Trench): 'THREAT: CHRONOLOCK — Heavy drill sub locking torpedoes & electric beams!'" },
    { id: 'dread_harmonic_sub', threatLabel: 'THREAT: DREAD HARMONIC', name: 'DREAD HARMONIC', spriteKey: 'dreadHarmonicSub', fallbackKey: 'wakanSub', trim: '#c084fc', maxHp: 1450, banter: "Wakan (Trench): 'THREAT: DREAD HARMONIC — Sonic abyssal sub launching homing warheads!'" },
    { id: 'magna_weaver_sub', threatLabel: 'THREAT: MAGNA WEAVER (GNAWBITE)', name: 'MAGNA WEAVER', spriteKey: 'chronolockSub', fallbackKey: 'wakanSub', trim: '#f43f5e', maxHp: 1550, banter: "Wakan (Trench): 'THREAT: MAGNA WEAVER — Gnawbite submersible surfacing from the abyss!'" }
  ];

  const FLEET_BOSS_ROSTER = [
    { id: 'chronolock_fleet', threatLabel: 'THREAT: CHRONOLOCK', name: 'CHRONOLOCK', spriteKey: 'chronolockFleetShip', fallbackKey: 'chronolockShipDown', trim: '#f59e0b', maxHp: 1200, banter: "Starfleet: 'THREAT: CHRONOLOCK — Flagship firing electric beams & pulses!'" },
    { id: 'dread_harmonic_fleet', threatLabel: 'THREAT: DREAD HARMONIC', name: 'DREAD HARMONIC', spriteKey: 'dreadHarmonicFleetShip', fallbackKey: 'chronolockShipDown', trim: '#f43f5e', maxHp: 1300, banter: "Starfleet: 'THREAT: DREAD HARMONIC — Dreadnought charging electric sweeps!'" }
  ];

  const CONFIG = {
    detroit: { totalLaps: 15, cycleUnlockPoints: 3000, topDownCarW: 56, topDownCarH: 78, cycleW: 54, cycleH: 70, truckW: 66, truckH: 88, tankW: 100, tankH: 122, tankMaxHp: 10, carsRequiredForTank: 6 },
    wakan: { totalWaves: 15, maxDepthMeters: 5000, playerSubW: 94, playerSubH: 42, droidW: 36, droidH: 18, bossSubW: 184, bossSubH: 84, outerRigsCount: 3, deepRigsCount: 2, ambushDroidsRequired: 4 },
    fleet: { totalCycles: 5, playerShipW: 58, playerShipH: 66, wingShipW: 44, wingShipH: 50, triangleVanguardW: 74, triangleVanguardH: 70, triangleVanguardHp: 520, chronoLockW: 100, chronoLockH: 102, sosTargetCount: 2, relayTargetCount: 1, droidWaveCount: 3 }
  };

  function loadSavedProgress() {
    let pts = 0;
    let cycleUnlocked = false;
    let upgrades = { detroit: { maxTier: 0, activeTier: 0 }, wakan: { maxTier: 0, activeTier: 0 }, fleet: { maxTier: 0, activeTier: 0 } };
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
    nanobotRepairUntil: 0,
    fleetTrinitySurge: false,
    trinityBeamUntil: 0,

    turboUntil: 0,
    turboSurgePx: 0,
    currentCarX: null,
    currentCarY: null,

    shakeUntil: 0,
    shakeIntensity: 0,
    flashUntil: 0,
    flashColor: 'rgba(56, 189, 248, 0.25)',

    droids: [],
    knockedOutCars: [],
    lastHazardSpawnAt: 0,
    lastHitAt: 0,

    monsterTrucks: [],
    enemyProjectiles: [],
    enemyBeams: [],
    beams: [],
    explosions: [],
    sparks: [],
    popups: [],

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
      if (kind === 'missileBoom') {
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
    img.onload = function () { img._rflReady = true; };
    img.onerror = function () {
      idx += 1;
      if (idx < candidates.length) img.src = candidates[idx];
      else img._rflFailed = true;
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
    state.explosions.push({ x: x, y: y, r: 8, maxR: radius || 58, alpha: 1, color: color || '#f97316' });
    for (let i = 0; i < 14; i++) {
      const ang = (Math.PI * 2 * i) / 14 + Math.random() * 0.25;
      const spd = 1.8 + Math.random() * 3.8;
      state.sparks.push({ x: x, y: y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 1, color: i % 2 === 0 ? '#fde047' : (color || '#f97316') });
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
      if (sec === 'wakan') state.wakanFlares = Math.max(state.wakanFlares, spec.maxFlares || 3);
      saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades);
      playSynthFx('domeAbsorb');
      addPopup(cx, cy - 26, '🔄 ACTIVE: ' + spec.label, '#38bdf8');
      refreshMeritDockBar();
      return true;
    }

    const next = getNextUpgradeSpec(sec);
    if (!next) return unlockOrSwapMeritCraft('swap');
    if (state.campaignPoints < next.cost) {
      addPopup(cx, cy - 24, '🔒 NEED ' + (next.cost - state.campaignPoints) + ' MORE MERIT PTS', '#fbbf24');
      return false;
    }

    state.campaignPoints -= next.cost;
    upg.maxTier = next.tier;
    upg.activeTier = next.tier;
    if (sec === 'detroit' && next.tier >= 1) state.cycleUnlocked = true;
    if (sec === 'wakan') {
      state.wakanFlares = next.maxFlares || 5;
      state.wakanSubHull = Math.min(100, state.wakanSubHull + 25);
    }
    saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades);
    playSynthFx('domeAbsorb');
    addPopup(cx, cy - 30, '⭐ UNLOCKED ' + next.label + '!', '#fde047');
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
      bar.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;margin:6px 0;padding:6px 10px;border-radius:10px;background:rgba(9,13,22,0.92);border:1px solid rgba(250,204,21,0.45);font:900 10px system-ui,sans-serif;color:#f8fafc;z-index:20';
      bar.innerHTML = [
        '<div style="display:flex;align-items:center;gap:8px;"><span data-rfl-pts style="color:#fde047;">MERIT: 0 PTS</span><span style="color:#64748b;">•</span><span data-rfl-active style="color:#38bdf8;">HELIX CAR</span></div>',
        '<div style="display:flex;align-items:center;gap:6px;"><button type="button" data-rfl-flare-btn style="display:none;padding:4px 8px;border-radius:7px;border:1px solid #f59e0b;background:#451a03;color:#fde047;font:900 10px system-ui,sans-serif;cursor:pointer;">🧨 FLARE (3)</button><button type="button" data-rfl-swap-btn style="display:none;padding:4px 8px;border-radius:7px;border:1px solid #38bdf8;background:#0c4a6e;color:#e0f2fe;font:900 10px system-ui,sans-serif;cursor:pointer;">🔄 SWAP</button><button type="button" data-rfl-upg-btn style="padding:4px 9px;border-radius:7px;border:1px solid #facc15;background:#422006;color:#fef08a;font:900 10px system-ui,sans-serif;cursor:pointer;">🔒 T1 UPGRADE (3000)</button></div>'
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
        if (state.craftUpgrades.detroit.maxTier < 1) state.craftUpgrades.detroit.maxTier = 1;
      }
      saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades);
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
    state.turboUntil = Math.max(state.turboUntil, now + (typeof durationMs === 'number' ? durationMs : 2400));
    triggerScreenJuice(140, 3.2, 'rgba(56, 189, 248, 0.18)', 110);
    addPopup(state.currentCarX || 180, (state.currentCarY || 200) - 26, '🔥 TURBO OVERDRIVE!', '#38bdf8');
  }

  function launchCycleForwardScout() {
    if (!state.cycleUnlocked && state.craftUpgrades.detroit.maxTier < 1) {
      const remaining = Math.max(0, CONFIG.detroit.cycleUnlockPoints - state.campaignPoints);
      addPopup(state.currentCarX || 180, (state.currentCarY || 200) - 22, '🔒 CYCLE LOCKED (' + remaining + ' PTS LEFT)', '#fbbf24');
      return false;
    }
    if (state.cycleScoutActive) return true;
    state.cycleScoutActive = true;
    state.cycleScoutX = state.currentCarX || 180;
    state.cycleScoutY = (state.currentCarY || 200) - 24;
    state.cycleScoutVy = -4.6;
    state.cycleScoutHits = 0;
    announceWalkieDispatch("Marcus Prime (313): 'Helix Cycle scouting ahead—clearing the lane!'");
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
    state.wakanDecoyFlares.push({ x: fx, y: fy, vx: -0.6, vy: 0.85, life: 1.0 });
    playSynthFx('domeAbsorb');
    addPopup(fx, fy - 16, '🧨 ACOUSTIC FLARE DEPLOYED!', '#fbbf24');
    return true;
  }

  // Triggers the 3-Ship Surge + Trinity Solar Helix Beam
  function triggerWomenTrinitySurge(durationMs) {
    const now = Date.now();
    const dur = typeof durationMs === 'number' ? durationMs : 4500;
    state.activeSector = 'fleet';
    state.fleetTrinitySurge = true;
    state.trinityBeamUntil = Math.max(state.trinityBeamUntil, now + dur);
    state.assistUntil = Math.max(state.assistUntil, now + dur);
    state.assistCooldownUntil = Math.max(state.assistCooldownUntil, now + 4500);
    state.domeUntil = Math.max(state.domeUntil, now + dur);
    triggerScreenJuice(180, 3.8, 'rgba(253, 224, 71, 0.22)', 130);
    playSynthFx('domeAbsorb');
    announceWalkieDispatch("Starfleet: '3-Ship Trinity Surge active—Solar Helix beam & flanking craft locked in!'");
    addPopup(state.currentCarX || 180, (state.currentCarY || 180) - 28, '✦ TRINITY SURGE BEAM!', '#fde047');
  }

  // Only triggers assists when explicitly called by user/action—never auto-called on low hull/pressure
  function triggerAidAndAssist(isEmergency) {
    const now = Date.now();
    if (!isEmergency && now < state.assistCooldownUntil) {
      const secs = Math.ceil((state.assistCooldownUntil - now) / 1000);
      addPopup(state.currentCarX || 180, (state.currentCarY || 200) - 22, 'ASSIST RECHARGING (' + secs + 's)', '#94a3b8');
      return false;
    }

    state.assistUntil = now + 5500;
    state.assistCooldownUntil = now + 9000;
    state.lastAssistVolleyAt = 0;
    state.domeUntil = Math.max(state.domeUntil, now + 3200);

    if (state.activeSector === 'detroit') {
      announceWalkieDispatch("WALKIE-TALKIE [ZOKITO]: 'Zokito assist online—flanking in on your wing!'");
      addPopup(state.currentCarX || 180, (state.currentCarY || 200) - 26, '⚡ ZOKITO ASSIST INBOUND!', '#38bdf8');
    } else if (state.activeSector === 'wakan') {
      state.nanobotRepairUntil = now + 5000;
      state.wakanSubHull = Math.min(state.wakanSubMaxHull, state.wakanSubHull + (isEmergency ? 35 : 22));
      state.hullPressure = Math.max(25, state.hullPressure - 28);
      announceWalkieDispatch("Wakan (Trench): 'Nanobot swarm repairing your single PRIME submarine!'");
      addPopup(120, 110, '🔧 NANOBOT HULL REPAIR!', '#4ade80');
    } else {
      triggerWomenTrinitySurge(4500);
    }
    return true;
  }

  function triggerDomeOvercharge(x, y, reasonText) {
    const now = Date.now();
    state.domeOverchargeStacks = Math.min(3, state.domeOverchargeStacks + 1);
    state.domeOverchargeUntil = Math.max(state.domeOverchargeUntil, now + 6500);
    playSynthFx('domeAbsorb');
    addPopup(x, y - 20, reasonText || ('⚡ DOME OVERCHARGE x' + state.domeOverchargeStacks), '#38bdf8');
  }

  function knockCarOutSideways(car, anchorX, bonusLabel) {
    const dir = car.x < anchorX ? -1 : 1;
    state.knockedOutCars.push({ x: car.x, y: car.y, vx: dir * 6.8, vy: 1.6, angle: 0, spin: dir * 0.16, spr: state.sprites.pursuitCar, life: 1 });
    spawnExplosion(car.x, car.y, '#38bdf8', 38);
    state.detroitStreetKills += 1;
    awardPoints(160, 8);
    if (bonusLabel) addPopup(car.x, car.y - 16, bonusLabel, '#fde047');
  }

  function applyWakanBossDamage(dmg, bx, by) {
    if (!state.wakanBossUnlocked || state.wakanBossDefeated || state.wakanBossHp <= 0) return;
    state.wakanBossFlashUntil = Date.now() + 180;
    state.wakanBossHp = Math.max(0, state.wakanBossHp - dmg);
    addPopup(bx, by - 28, '-' + dmg, '#fb923c');
    if (state.wakanBossHp === 0) {
      state.wakanBossDefeated = true;
      spawnExplosion(bx, by, state.wakanActiveBoss.trim || '#f97316', 74);
      playSynthFx('missileBoom');
      awardPoints(650, 35);
      addPopup(bx, by - 42, '💥 ' + state.wakanActiveBoss.name + ' SUB DESTROYED +650!', '#fde047');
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
    playSynthFx('domeAbsorb');
    addPopup(w * 0.50, h * 0.34, '⏳ TIME WARP ENGAGED -> ' + state.fleetActiveBoss.name + '!', '#fde047');
  }

  function applyFleetTriangleDamage(dmg, tx, ty, now) {
    if (state.fleetTriangleDefeated || state.fleetTriangleHp <= 0) return;
    state.fleetTriangleFlashUntil = now + 170;
    state.fleetTriangleHp = Math.max(0, state.fleetTriangleHp - dmg);
    addPopup(tx, ty - 24, '-' + dmg, '#fbbf24');
    if (state.fleetTriangleHp === 0) {
      state.fleetTriangleDefeated = true;
      spawnExplosion(tx, ty, '#f59e0b', 64);
      playSynthFx('missileBoom');
      awardPoints(360, 18);
      triggerFleetTimeWarpToFlagship(now, 360, 340);
    }
  }

  function applyFleetBossDamage(dmg, bx, by) {
    if (state.fleetBossDefeated || state.fleetBossHp <= 0) return;
    state.fleetBossFlashUntil = Date.now() + 180;
    state.fleetBossHp = Math.max(0, state.fleetBossHp - dmg);
    addPopup(bx, by - 28, '-' + dmg, '#fb923c');
    if (state.fleetBossHp === 0) {
      state.fleetBossDefeated = true;
      spawnExplosion(bx, by, state.fleetActiveBoss.trim || '#f59e0b', 76);
      awardPoints(650, 35);
      addPopup(bx, by - 42, '💥 ' + state.fleetActiveBoss.name + ' FLAGSHIP DOWN +650!', '#fde047');
    }
  }

  function activateKineticDome(durationMs) {
    const now = Date.now();
    state.domeUntil = Math.max(state.domeUntil, now + (typeof durationMs === 'number' ? durationMs : 5000));
    const anchorX = state.currentCarX || 180;
    const anchorY = state.currentCarY || 200;

    state.enemyProjectiles.splice(0, state.enemyProjectiles.length);
    state.enemyBeams.splice(0, state.enemyBeams.length);
    for (let i = state.wakanIncomingTorpedoes.length - 1; i >= 0; i--) {
      spawnExplosion(state.wakanIncomingTorpedoes[i].x, state.wakanIncomingTorpedoes[i].y, '#38bdf8', 30);
      state.wakanIncomingTorpedoes.splice(i, 1);
    }

    if (state.activeSector === 'detroit') {
      for (let d = state.droids.length - 1; d >= 0; d--) {
        const dr = state.droids[d];
        if (Math.hypot(dr.x - anchorX, dr.y - anchorY) < 135) {
          state.droids.splice(d, 1);
          knockCarOutSideways(dr, anchorX, '💥 DOME SLAMMED!');
        }
      }
      for (let t = state.monsterTrucks.length - 1; t >= 0; t--) {
        const mt = state.monsterTrucks[t];
        const domeDmg = mt.role === 'tank' ? 2 : 3;
        mt.hp = (mt.hp || 3) - domeDmg;
        mt.flashUntil = now + 180;
        if (mt.hp <= 0) {
          spawnExplosion(mt.x, mt.y, '#4ade80', mt.role === 'tank' ? 68 : 42);
          state.monsterTrucks.splice(t, 1);
          state.detroitStreetKills += 1;
          awardPoints(mt.role === 'tank' ? 450 : 220, 12);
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
        state.wakanDroidsCleared += 1;
      }
    } else if (state.activeSector === 'fleet') {
      for (let fd = state.fleetDroids.length - 1; fd >= 0; fd--) {
        spawnExplosion(state.fleetDroids[fd].x, state.fleetDroids[fd].y, '#38bdf8', 32);
        state.fleetDroids.splice(fd, 1);
        state.fleetDroidsCleared += 1;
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
    const dmg = Math.max(1, Math.round((isOvercharged ? (2 + state.domeOverchargeStacks) : 1) * (craft.dmgMult || 1.0)));

    if (state.activeSector === 'detroit') {
      state.beams.push({ x1: x1, y1: y1, x2: x1, y2: 10, color: isOvercharged ? '#f97316' : '#38bdf8', width: 3.4, life: 1 });
      for (let d = state.droids.length - 1; d >= 0; d--) {
        const dr = state.droids[d];
        if (Math.abs(dr.x - x1) < 68) {
          dr.hp = (dr.hp || 2) - dmg;
          dr.flashUntil = now + 160;
          if (dr.hp <= 0) {
            spawnExplosion(dr.x, dr.y, '#38bdf8', 34);
            state.droids.splice(d, 1);
            state.detroitStreetKills += 1;
            awardPoints(120 * dmg, 6);
          }
        }
      }
      for (let t = state.monsterTrucks.length - 1; t >= 0; t--) {
        const mt = state.monsterTrucks[t];
        if (Math.abs(mt.x - x1) < 82) {
          mt.hp = (mt.hp || 3) - (mt.role === 'tank' ? Math.min(3, dmg) : dmg);
          mt.flashUntil = now + 180;
          if (mt.hp <= 0) {
            spawnExplosion(mt.x, mt.y, '#f97316', 54);
            state.monsterTrucks.splice(t, 1);
            state.detroitStreetKills += 1;
            awardPoints(mt.role === 'tank' ? 450 : 220, 12);
            if (mt.role === 'tank') {
              state.detroitTankSpawned = false;
              state.detroitStreetKills = 0;
            }
          }
        }
      }
    } else if (state.activeSector === 'wakan') {
      const subX = state.currentCarX || cw * 0.24;
      const subY = state.currentCarY || ch * 0.42;
      if (state.wakanDroids.length > 0) {
        const dr = state.wakanDroids.pop();
        spawnExplosion(dr.x, dr.y, '#38bdf8', 30);
        state.beams.push({ x1: subX + 36, y1: subY, x2: dr.x, y2: dr.y, color: '#38bdf8', width: 2.8, life: 1 });
        state.wakanDroidsCleared += 1;
        awardPoints(105, 5);
        return;
      }
      const activeRig = state.wakanDrillRigs.find(function (r) { return r && r.active; });
      if (activeRig) {
        state.beams.push({ x1: subX + 36, y1: subY, x2: activeRig.x, y2: activeRig.y - 10, color: '#2dd4bf', width: 3.0, life: 1 });
        if (activeRig.shieldHp > 0) activeRig.shieldHp = Math.max(0, activeRig.shieldHp - 1);
        else {
          activeRig.hp = Math.max(0, activeRig.hp - 1);
          if (activeRig.hp <= 0) {
            activeRig.active = false;
            spawnExplosion(activeRig.x, activeRig.y, '#f59e0b', 40);
            awardPoints(180, 12);
          }
        }
        return;
      }
      if (state.wakanBossUnlocked && !state.wakanBossDefeated && state.wakanBossHp > 0) {
        state.beams.push({ x1: subX + 36, y1: subY, x2: cw * 0.68, y2: ch * 0.38, color: '#38bdf8', width: 3.2, life: 1 });
        applyWakanBossDamage(Math.round(185 * (craft.dmgMult || 1.0)), cw * 0.68, ch * 0.38);
      }
    } else if (state.activeSector === 'fleet') {
      for (let a = state.fleetAsteroids.length - 1; a >= 0; a--) {
        const ast = state.fleetAsteroids[a];
        if (Math.abs(ast.x - x1) < ast.r + 34) {
          spawnExplosion(ast.x, ast.y, '#94a3b8', 32);
          state.fleetAsteroids.splice(a, 1);
          awardPoints(75, 4);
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
          return;
        }
      }
      if (state.fleetStage === 'triangle_vanguard' && !state.fleetTriangleDefeated && state.fleetTriangleHp > 0) {
        state.beams.push({ x1: x1, y1: y1, x2: cw * 0.50, y2: ch * 0.19, color: '#fbbf24', width: 2.8, life: 1 });
        applyFleetTriangleDamage(Math.round(120 * (craft.dmgMult || 1.0)), cw * 0.50, ch * 0.19, now);
        return;
      }
      if (state.fleetStage === 'flagship' && !state.fleetBossDefeated && state.fleetBossHp > 0) {
        state.beams.push({ x1: x1, y1: y1, x2: cw * 0.50, y2: ch * 0.19, color: '#38bdf8', width: 3.0, life: 1 });
        applyFleetBossDamage(Math.round(195 * (craft.dmgMult || 1.0)), cw * 0.50, ch * 0.19);
      }
    }
  }

  function updateAndDrawSectorOrbs(ctx, sectorKey, width, height, anchorX, anchorY, isTurbo, now) {
    if (state.activeSector !== sectorKey) return;
    const pool = state.sectorOrbs[sectorKey] || (state.sectorOrbs[sectorKey] = []);
    const lastSpawn = state.lastOrbSpawnAt[sectorKey] || 0;

    if (now - lastSpawn > 2400 && pool.length < 2) {
      state.lastOrbSpawnAt[sectorKey] = now;
      pool.push({
        kind: sectorKey === 'wakan' ? 'gold' : (Math.random() < 0.75 ? 'gold' : 'turbo'),
        x: sectorKey === 'wakan' ? width * (0.45 + Math.random() * 0.42) : width * (0.24 + Math.random() * 0.52),
        y: sectorKey === 'wakan' ? height * (0.18 + Math.random() * 0.36) : 16,
        vx: sectorKey === 'wakan' ? -1.35 : 0,
        vy: sectorKey === 'wakan' ? 0 : (isTurbo && sectorKey === 'detroit' ? 5.2 : 2.5),
        r: 7
      });
    }

    for (let i = pool.length - 1; i >= 0; i--) {
      const orb = pool[i];
      orb.x += orb.vx;
      orb.y += orb.vy;
      if (orb.x < -30 || orb.x > width + 30 || orb.y < -30 || orb.y > height + 30) {
        pool.splice(i, 1);
        continue;
      }
      if (Math.hypot(orb.x - anchorX, orb.y - anchorY) <= orb.r + 24) {
        if (sectorKey === 'wakan') {
          state.wakanSubHull = Math.min(state.wakanSubMaxHull, state.wakanSubHull + 12);
          awardPoints(85, 5);
        } else if (orb.kind === 'gold') {
          awardPoints(85, 5);
        } else {
          triggerSuperTurboBoost(2000);
          awardPoints(110, 6);
        }
        pool.splice(i, 1);
        continue;
      }
      if (ctx) {
        ctx.save();
        ctx.fillStyle = orb.kind === 'turbo' ? '#38bdf8' : '#fde047';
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
      if (kc.life <= 0) { state.knockedOutCars.splice(k, 1); continue; }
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
      if (exp.alpha <= 0) { state.explosions.splice(ex, 1); continue; }
      ctx.globalAlpha = Math.max(0, exp.alpha);
      ctx.strokeStyle = exp.color || '#f97316';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.arc(exp.x, exp.y, exp.r, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (let spIdx = state.sparks.length - 1; spIdx >= 0; spIdx--) {
      const sp = state.sparks[spIdx];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life -= 0.045;
      if (sp.life <= 0) { state.sparks.splice(spIdx, 1); continue; }
      ctx.globalAlpha = Math.max(0, sp.life);
      ctx.fillStyle = sp.color || '#fde047';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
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
    if (state.cycleScoutVy < 0 && state.cycleScoutY <= 34) state.cycleScoutVy = 4.4;
    else if (state.cycleScoutVy > 0 && state.cycleScoutY >= anchorY - 16) {
      state.cycleScoutActive = false;
      return;
    }
    drawVehicleSprite(ctx, state.cycleScoutX, state.cycleScoutY, CONFIG.detroit.cycleW, CONFIG.detroit.cycleH, state.sprites.marcusCycleHelix, false);
  }

  // Assists only render when explicitly triggered (assistUntil > now)
  function drawActiveAssistUnit(ctx, sectorKey, width, height, anchorX, anchorY, now, opts) {
    if (now >= state.assistUntil) {
      if (sectorKey === 'fleet') state.fleetTrinitySurge = false;
      return;
    }

    if (sectorKey === 'fleet') {
      const surgeActive = Boolean((opts && opts.trinitySurgeActive) || state.fleetTrinitySurge || now < state.trinityBeamUntil);
      if (!surgeActive) return;

      const portX = Math.max(28, anchorX - Math.max(58, width * 0.18));
      const stbdX = Math.min(width - 28, anchorX + Math.max(58, width * 0.18));
      const wingY = Math.min(height - 96, anchorY + 2);

      if (now - state.lastAssistVolleyAt > 900) {
        state.lastAssistVolleyAt = now;
        const targetX = width * 0.50;
        const targetY = height * 0.19;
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

    if (sectorKey === 'detroit') {
      const wingX = Math.min(width - 36, anchorX + 54);
      const wingY = Math.max(54, Math.min(height - 102, anchorY - 12));
      drawVehicleSprite(ctx, wingX, wingY, 46, 52, state.sprites.zokitoAssist, false);
    }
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

    const rawY = (playerRect && typeof playerRect.y === 'number') ? playerRect.y + (playerRect.h || 36) * 0.5 : (height * 0.52);
    const minY = Math.max(88, height * 0.26);
    const maxY = Math.max(minY + 36, height - craftH * 0.5 - 26);
    const anchorX = Math.max(34, Math.min(width - 34, state.currentCarX));
    const anchorY = Math.max(minY, Math.min(maxY, rawY + state.turboSurgePx));
    state.currentCarX = anchorX;
    state.currentCarY = anchorY;

    ctx.save();
    updateAndDrawSectorOrbs(ctx, 'detroit', width, height, anchorX, anchorY, isTurbo, now);
    updateAndDrawForwardScoutCycle(ctx, width, height, anchorX, anchorY);
    drawActiveAssistUnit(ctx, 'detroit', width, height, anchorX, anchorY, now, opts);
    drawVehicleSprite(ctx, anchorX, anchorY, craft.w || CONFIG.detroit.topDownCarW, craftH, state.sprites[craft.spriteKey] || state.sprites.marcusCarHelix, false);

    if (now < state.domeUntil) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(anchorX, anchorY, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    stepAndDrawEffects(ctx, width, height, now);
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
      ctx.lineTo(x, floorTop + Math.sin(x * 0.03 + 0.6) * 3);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    WAKAN_JELLYFISH.forEach(function (jf) {
      const driftX = ((jf.xRatio * width + Math.sin(now * 0.0008 + jf.phase) * 18) % Math.max(80, width));
      const driftY = jf.yRatio * (height - 76) + Math.cos(now * 0.0014 + jf.phase) * 6;
      ctx.fillStyle = jf.color;
      ctx.beginPath();
      ctx.arc(driftX, driftY, jf.r, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
    });
    ctx.restore();
  }

  function spawnWakanDrillCluster(width, height, count, shieldLayers, coreHp) {
    const rigs = [];
    for (let i = 0; i < count; i++) {
      const ratio = count === 2 ? (0.46 + i * 0.28) : (0.34 + i * 0.22);
      rigs.push({ x: width * ratio, y: height - 42, active: true, shieldHp: shieldLayers, maxShieldHp: shieldLayers, hp: coreHp, maxHp: coreHp });
    }
    return rigs;
  }

  function drawWakanDrillRigs(ctx, now) {
    state.wakanDrillRigs.forEach(function (rig) {
      if (!rig || !rig.active) return;
      ctx.save();
      ctx.translate(rig.x, rig.y);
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
      ctx.restore();
    });
  }

  function renderWakanLayer(ctx, width, height, playerRect, now) {
    boostPlayfieldScale();
    preloadCampaignSprites();
    ensureMeritDockOverlay();
    state.perspective = 'side-scroll';

    if (state.wakanDrillRigs.length === 0 && state.wakanStage === 'outer_rigs') {
      state.wakanDrillRigs = spawnWakanDrillCluster(width, height, CONFIG.wakan.outerRigsCount, 2, 2);
    }

    const craft = getActiveCraftSpec('wakan');
    const subW = craft.w || CONFIG.wakan.playerSubW;
    const subH = craft.h || CONFIG.wakan.playerSubH;
    const minSubY = Math.max(58, height * 0.22);
    const maxSubY = Math.max(minSubY + 30, height - 108);
    if (state.wakanSubTargetY === null) state.wakanSubTargetY = Math.max(minSubY, Math.min(maxSubY, height * 0.42));
    state.wakanSubTargetY = Math.max(minSubY, Math.min(maxSubY, state.wakanSubTargetY));

    const subX = Math.max(subW * 0.62, Math.min(width * 0.30, width * 0.25));
    const prevY = state.currentCarY !== null ? state.currentCarY : state.wakanSubTargetY;
    const subY = prevY + (state.wakanSubTargetY - prevY) * 0.28;
    state.currentCarX = subX;
    state.currentCarY = subY;

    ctx.save();
    drawWakanOceanFloorAndJellyfish(ctx, width, height, now);
    drawWakanDrillRigs(ctx, now);
    drawVehicleSprite(ctx, subX, subY, subW, subH, state.sprites[craft.spriteKey] || state.sprites.wakanSub, false);
    updateAndDrawSectorOrbs(ctx, 'wakan', width, height, subX, subY, false, now);
    ctx.restore();

    stepAndDrawEffects(ctx, width, height, now);
  }

  // Draws the Prime Trinity Solar Helix beam straight up from the middle ship
  function drawTrinitySolarHelixBeam(ctx, x, yBottom, yTop, now) {
    const steps = 28;
    const amp = 13 + Math.sin(now * 0.03) * 2.5;
    const phase = now * 0.02;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    ctx.strokeStyle = 'rgba(251, 146, 60, 0.36)';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(x, yBottom);
    ctx.lineTo(x, yTop);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(254, 240, 138, 0.98)';
    ctx.lineWidth = 8;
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

    const hitGrad = ctx.createRadialGradient(x, yTop + 14, 2, x, yTop + 14, 22);
    hitGrad.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
    hitGrad.addColorStop(0.5, 'rgba(251, 146, 60, 0.65)');
    hitGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = hitGrad;
    ctx.beginPath();
    ctx.arc(x, yTop + 14, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function updateAndDrawFleetStageObjectives(ctx, w, h, originX, originY, now) {
    if (state.fleetStage === 'sos_asteroids') {
      if (state.fleetSosPods.length === 0 && state.fleetSosRescued < CONFIG.fleet.sosTargetCount) {
        const remaining = CONFIG.fleet.sosTargetCount - state.fleetSosRescued;
        for (let i = 0; i < remaining; i++) {
          state.fleetSosPods.push({ x: w * (0.25 + i * 0.45), y: 44 + i * 24, vx: (i % 2 === 0 ? 1 : -1) * 0.65, vy: 0.45 });
        }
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
          if (state.fleetSosRescued >= CONFIG.fleet.sosTargetCount) {
            state.fleetStage = 'droid_relay';
            state.fleetRelayX = w * 0.50;
            state.fleetRelayY = h * 0.16;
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
      return;
    }

    if (state.fleetStage === 'droid_relay') {
      if (state.fleetDroids.length === 0 && state.fleetDroidsCleared < CONFIG.fleet.droidWaveCount) {
        const leftDroids = CONFIG.fleet.droidWaveCount - state.fleetDroidsCleared;
        for (let d = 0; d < leftDroids; d++) {
          state.fleetDroids.push({ x: w * (0.24 + (d % 3) * 0.26), y: 42 + d * 18, vx: (d % 2 === 0 ? 1 : -1) * 1.1, vy: 0.35 });
        }
      }
      if (!state.fleetRelayLocked) {
        state.fleetRelayX = w * 0.50 + Math.sin(now * 0.002) * (w * 0.22);
        state.fleetRelayY = h * 0.16;
        if (Math.hypot(state.fleetRelayX - originX, state.fleetRelayY - originY) < 42) {
          state.fleetRelayLocked = true;
          awardPoints(150, 8);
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
      }
      return;
    }

    if (state.fleetStage === 'triangle_vanguard' && !state.fleetTriangleDefeated && state.fleetTriangleHp > 0) {
      const tx = w * 0.50 + Math.sin(now * 0.0018) * (w * 0.16);
      const ty = h * 0.19;
      ctx.save();
      ctx.translate(tx, ty);
      ctx.fillStyle = now < state.fleetTriangleFlashUntil ? 'rgba(255, 255, 255, 0.35)' : '#1e293b';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, CONFIG.fleet.triangleVanguardH * 0.48);
      ctx.lineTo(-CONFIG.fleet.triangleVanguardW * 0.48, -CONFIG.fleet.triangleVanguardH * 0.46);
      ctx.lineTo(CONFIG.fleet.triangleVanguardW * 0.48, -CONFIG.fleet.triangleVanguardH * 0.46);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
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
      state.fleetBossDefeated = false;
      state.fleetBossHp = activeBoss.maxHp;
      state.fleetBossMaxHp = activeBoss.maxHp;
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

    const bx = w * 0.50 + Math.sin(now * 0.0016) * (w * 0.16);
    const by = h * 0.19;
    drawVehicleSprite(ctx, bx, by, CONFIG.fleet.chronoLockW, CONFIG.fleet.chronoLockH, spr, now < state.fleetBossFlashUntil);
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

    const surgeActive = Boolean((opts && opts.trinitySurgeActive) || state.fleetTrinitySurge || ts < state.trinityBeamUntil);
    if (!surgeActive && ts >= state.trinityBeamUntil) {
      state.fleetTrinitySurge = false;
    }

    ctx.save();
    drawFleetChronoLockInCampaign(ctx, w, h, originX, originY, ts);
    drawVehicleSprite(ctx, originX, originY, craft.w || CONFIG.fleet.playerShipW, shipH, state.sprites[craft.spriteKey] || state.sprites.vanguardStarship, false);
    drawActiveAssistUnit(ctx, 'fleet', w, h, originX, originY, ts, opts);

    if (surgeActive) {
      drawTrinitySolarHelixBeam(ctx, originX, Math.max(48, originY - 18), 14, ts);
    }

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
        if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') stepDetroitLaneOnce(-1);
        else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') stepDetroitLaneOnce(1);
      } else if (state.activeSector === 'wakan') {
        if (ev.key === 'ArrowUp' || ev.key === 'w' || ev.key === 'W') state.wakanSubTargetY = (state.wakanSubTargetY || 130) - 26;
        else if (ev.key === 'ArrowDown' || ev.key === 's' || ev.key === 'S') state.wakanSubTargetY = (state.wakanSubTargetY || 130) + 26;
      } else if (state.activeSector === 'fleet') {
        const step = getActiveCraftSpec('fleet').bankSpeed || 26;
        if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') state.fleetBankOffsetPx = Math.max(-110, state.fleetBankOffsetPx - step);
        else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') state.fleetBankOffsetPx = Math.min(110, state.fleetBankOffsetPx + step);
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
        if (lbl.indexOf('steer left') !== -1 || lbl === 'left' || lbl.indexOf('◀') !== -1) stepDetroitLaneOnce(-1);
        else if (lbl.indexOf('steer right') !== -1 || lbl === 'right' || lbl.indexOf('▶') !== -1) stepDetroitLaneOnce(1);
      }

      if (state.activeSector === 'wakan') {
        if (lbl.indexOf('dive up') !== -1) state.wakanSubTargetY = (state.wakanSubTargetY || 130) - 32;
        else if (lbl.indexOf('dive down') !== -1) state.wakanSubTargetY = (state.wakanSubTargetY || 130) + 32;
      }

      if (state.activeSector === 'fleet' || getActiveFleetCanvas()) {
        const step = getActiveCraftSpec('fleet').bankSpeed || 26;
        if (lbl.indexOf('bank left') !== -1) state.fleetBankOffsetPx = Math.max(-110, state.fleetBankOffsetPx - step);
        else if (lbl.indexOf('bank right') !== -1) state.fleetBankOffsetPx = Math.min(110, state.fleetBankOffsetPx + step);
        else if (lbl.indexOf('3-ship surge') !== -1 || lbl.indexOf('surge') !== -1 || lbl.indexOf('trinity') !== -1) triggerWomenTrinitySurge(4500);
      }

      if (lbl.indexOf('flare') !== -1 || lbl.indexOf('decoy') !== -1) deployWakanDecoyFlare();
      else if (lbl.indexOf('upgrade') !== -1 || lbl.indexOf('hangar') !== -1) unlockOrSwapMeritCraft('unlock');
      else if (lbl.indexOf('turbo') !== -1 || lbl.indexOf('boost') !== -1) triggerSuperTurboBoost(2400);
      else if (lbl.indexOf('assist') !== -1 || lbl.indexOf('radio check') !== -1 || lbl.indexOf('zokito') !== -1) triggerAidAndAssist(false);
      else if (lbl.indexOf('cycle') !== -1 || lbl.indexOf('scout') !== -1 || lbl.indexOf('bike') !== -1) launchCycleForwardScout();

      if (state.activeSector === 'detroit' || state.activeSector === 'wakan' || state.activeSector === 'fleet') {
        if (lbl.indexOf('shield') !== -1 || lbl.indexOf('dome') !== -1 || lbl.indexOf('shockwave') !== -1) activateKineticDome(5000);
        else if (lbl.indexOf('volt') !== -1 || lbl.indexOf('beam') !== -1 || lbl.indexOf('seeker') !== -1 || lbl.indexOf('torpedo') !== -1 || lbl.indexOf('fire') !== -1) {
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
        if (resolvedSector !== 'fleet') {
          state.fleetTrinitySurge = false;
          state.trinityBeamUntil = 0;
        }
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
      if (o.trinitySurgeActive) state.trinityBeamUntil = Math.max(state.trinityBeamUntil, now + 4500);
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
    version: '3.04',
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
      state.trinityBeamUntil = 0;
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
