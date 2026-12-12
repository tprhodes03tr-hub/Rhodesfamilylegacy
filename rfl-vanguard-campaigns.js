/**
 * rfl-vanguard-campaigns.js (v3.11 - Late Chapter 1 Green Tank Boss + Top Truck + Chasing Car + Single Beam)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded && window.RFLCampaignsVersion === '3.11') return;
  window.RFLCampaignsLoaded = true;
  window.RFLCampaignsVersion = '3.11';

  const REPO_PAGES_BASE = 'https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/';
  const CYCLE_UNLOCK_KEY = 'rfl_313_cycle_unlock_v1';
  const CYCLE_POINTS_KEY = 'rfl_313_campaign_pts_v1';
  const MERIT_UPGRADES_KEY = 'rfl_merit_craft_upgrades_v1';
  const BEAM_DRAIN_PER_TICK = 5.5;
  const CHAPTER1_TANK_BOSS_LAP = 12;

  const UPLOADED_DETROIT_FILES = {
    pursuitCar: 'ouroboros-car-rear.png',
    pursuitTruck: 'ouroboros-truck-front.png',
    arboralTank: 'ouroboros-tank-front.png',
    warHemiSlot: '1796960817572.png'
  };

  const UPLOADED_WAKAN_FILES = {
    chronolockSub: 'Screenshot_20261209_145128_Google(2)(1).png',
    dreadHarmonicSub: 'Screenshot_20261209_145128_Google(3)(1).png',
    tier2SubSlot: 'wakan-sub-tier2-helix.png'
  };

  const UPLOADED_FLEET_FILES = {
    chronolockShip: 'chronolock-ship-down.png',
    dreadHarmonicShip: 'Screenshot_20261209_145148_Google(2)(1).png',
    tier2ShipSlot: 'vanguard-starship-tier2-helix.png'
  };

  const CRAFT_CATALOG = {
    detroit: [
      { tier: 0, id: 'car', label: 'HELIX CAR', cost: 0, spriteKey: 'marcusCarHelix', w: 56, h: 78, dmgMult: 1.0, speedMult: 1.0, ramArmor: false, desc: 'Woodward Interceptor' },
      { tier: 1, id: 'cycle', label: 'T1: VOLT CYCLE', cost: 3000, spriteKey: 'marcusCycleHelix', w: 50, h: 70, dmgMult: 1.25, speedMult: 1.32, ramArmor: false, desc: 'Lane Weaver & Scout' },
      { tier: 2, id: 'hemi', label: 'T2: WAR-HEMI SUV', cost: 6500, spriteKey: 'marcusHemiHelix', w: 64, h: 84, dmgMult: 1.65, speedMult: 1.15, ramArmor: true, desc: '313 Hemi Jeep' }
    ],
    wakan: [
      { tier: 0, id: 'sub_base', label: 'WAKAN SUB', cost: 0, spriteKey: 'wakanSub', w: 78, h: 36, dmgMult: 1.0, pressureResist: 1.0, maxFlares: 3, desc: 'Vanguard Trench Sub' },
      { tier: 1, id: 'sub_t1', label: 'T1: RECON HULL', cost: 3000, spriteKey: 'wakanSub', w: 82, h: 38, dmgMult: 1.3, pressureResist: 0.72, maxFlares: 5, desc: 'Pressure Hull' },
      { tier: 2, id: 'sub_t2', label: 'T2: ABYSSAL FLAGSUB', cost: 6500, spriteKey: 'wakanSubTier2', w: 86, h: 40, dmgMult: 1.75, pressureResist: 0.52, maxFlares: 6, desc: 'Heavy Vanguard Sub' }
    ],
    fleet: [
      { tier: 0, id: 'ship_base', label: 'VANGUARD SHIP', cost: 0, spriteKey: 'vanguardStarship', w: 56, h: 64, dmgMult: 1.0, bankSpeed: 26, desc: 'Starfleet Interceptor' },
      { tier: 1, id: 'ship_t1', label: 'T1: TWIN STRIKER', cost: 3000, spriteKey: 'vanguardStarship', w: 60, h: 68, dmgMult: 1.35, bankSpeed: 34, desc: 'Twin-Cannon Refit' },
      { tier: 2, id: 'ship_t2', label: 'T2: SOVEREIGN WING', cost: 6500, spriteKey: 'vanguardStarshipTier2', w: 64, h: 72, dmgMult: 1.75, bankSpeed: 38, desc: 'Triple-Beam Flagship' }
    ]
  };

  const CONFIG = {
    detroit: { totalLaps: 15, cycleUnlockPoints: 3000, topDownCarW: 56, topDownCarH: 78, cycleW: 54, cycleH: 70 },
    wakan: { totalWaves: 15, playerSubW: 78, playerSubH: 36, enemySubW: 98, enemySubH: 48 },
    fleet: { totalCycles: 5, playerShipW: 56, playerShipH: 64, enemyBossW: 82, enemyBossH: 90, wingShipW: 44, wingShipH: 50 }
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

  const savedProg = loadSavedProgress();

  const state = {
    enabled: true,
    activeSector: null,
    perspective: 'top-down',
    detroitLap: 1,
    detroitLaneIdx: 1,
    lastSteerStepAt: 0,
    campaignPoints: savedProg.pts,
    cycleUnlocked: savedProg.unlocked,
    craftUpgrades: savedProg.upgrades,
    assistUntil: 0,
    assistCooldownUntil: 0,
    fleetTrinitySurge: false,
    trinityBeamUntil: 0,
    turboUntil: 0,
    currentCarX: null,
    currentCarY: null,
    chaserCarX: null,
    chaserCarY: null,
    topTruckY: -36,
    topTankY: -50,
    tankBossAnnounced: false,
    fleetBankOffsetPx: 0,
    wakanSubTargetY: null,
    wakanFlares: 3,
    domeUntil: 0,
    activeFleetBossIdx: 0,
    activeWakanBossIdx: 0,
    bossHp: 100,
    bossMaxHp: 100,
    bossPower: 100,
    wakanBossHp: 100,
    wakanBossMaxHp: 100,
    lastDrainAt: 0,
    beams: [],
    popups: [],
    sparks: [],
    sprites: {}
  };

  let optsBeamX = null;

  function isHubOrDossierPage() {
    const txt = ((document.body && document.body.innerText) || '').toUpperCase();
    return txt.indexOf('VANGUARD DOSSIER') !== -1 || txt.indexOf('LAUNCH SECTOR') !== -1;
  }

  function getActiveCraftSpec(sectorKey) {
    const sec = sectorKey || state.activeSector || 'detroit';
    const list = CRAFT_CATALOG[sec] || CRAFT_CATALOG.detroit;
    const upg = state.craftUpgrades[sec] || { maxTier: 0, activeTier: 0 };
    return list[Math.min(list.length - 1, Math.max(0, upg.activeTier || 0))];
  }

  function getSpriteCandidates(fileName) {
    const prefix = (window.RFLBridge && typeof window.RFLBridge.getRootPrefix === 'function')
      ? window.RFLBridge.getRootPrefix()
      : './';
    return Array.from(new Set([
      prefix + fileName,
      prefix + 'assets/' + fileName,
      './' + fileName,
      '../' + fileName,
      REPO_PAGES_BASE + fileName
    ]));
  }

  function loadSprite(key, primaryFile, fallbackFile) {
    if (state.sprites[key]) return state.sprites[key];
    const candidates = getSpriteCandidates(primaryFile);
    if (fallbackFile) candidates.push.apply(candidates, getSpriteCandidates(fallbackFile));
    const img = new Image();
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
    loadSprite('marcusCarHelix', 'marcus-prime-313-helix.png', UPLOADED_DETROIT_FILES.warHemiSlot);
    loadSprite('marcusCycleHelix', 'marcus-prime-313-cycle-helix.png', '25749.png');
    loadSprite('marcusHemiHelix', UPLOADED_DETROIT_FILES.warHemiSlot, 'marcus-prime-313-helix.png');
    loadSprite('zokitoAssist', 'zokito-star-interceptor-helix.png', '25776.jpg');

    loadSprite('ouroborosCar', UPLOADED_DETROIT_FILES.pursuitCar, 'ouroboros-car-front.png');
    loadSprite('ouroborosTruck', UPLOADED_DETROIT_FILES.pursuitTruck, 'ouroboros-truck-front.png');
    loadSprite('ouroborosTank', UPLOADED_DETROIT_FILES.arboralTank, '27285.jpg');

    loadSprite('wakanSub', 'wakan-sub-side-helix.png', '25771.png');
    loadSprite('wakanSubTier2', UPLOADED_WAKAN_FILES.tier2SubSlot, 'wakan-sub-side-helix.png');
    loadSprite('wakanChronolockSub', UPLOADED_WAKAN_FILES.chronolockSub, 'chronolock-ship-side.png');
    loadSprite('wakanDreadSub', UPLOADED_WAKAN_FILES.dreadHarmonicSub, 'chronolock-ship-down.png');

    loadSprite('vanguardStarship', 'vanguard-starship-top-helix.png', '1796360523044.png');
    loadSprite('vanguardStarshipTier2', UPLOADED_FLEET_FILES.tier2ShipSlot, 'vanguard-starship-top-helix.png');
    loadSprite('chronolockShip', UPLOADED_FLEET_FILES.chronolockShip, 'Screenshot_20261209_145148_Google(3)(1).png');
    loadSprite('dreadHarmonicShip', UPLOADED_FLEET_FILES.dreadHarmonicShip, 'Screenshot_20261209_145148_Google(2)(1).png');
  }

  function isSpriteReady(spr) {
    return Boolean(spr && spr.complete && spr.naturalWidth > 0 && !spr._rflFailed);
  }

  function inferSectorFromCanvas(ctx, opts) {
    if (isHubOrDossierPage()) return null;
    if (opts && opts.sector) return opts.sector;
    const id = (ctx && ctx.canvas && ctx.canvas.id) || '';
    if (id === 'subCanvas') return 'wakan';
    if (id === 'spaceCanvas' || id === 'fleetCanvas') return 'fleet';
    if (id === 'runnerCanvas') return 'detroit';
    return null;
  }

  function addPopup(x, y, text, color) {
    state.popups.push({ x, y, vy: -1.1, text, color: color || '#fde047', alpha: 1 });
  }

  function drawVehicleSprite(ctx, x, y, w, h, spr, fallbackKind) {
    if (isSpriteReady(spr)) {
      ctx.save();
      ctx.translate(x, y);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(spr, -w * 0.5, -h * 0.5, w, h);
      ctx.restore();
      return true;
    }
    if (!fallbackKind) return false;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = fallbackKind === 'tank' ? '#166534' : (fallbackKind === 'truck' ? '#7f1d1d' : '#991b1b');
    ctx.strokeStyle = fallbackKind === 'tank' ? '#4ade80' : '#f97316';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return true;
  }

  function drawBossHealthBar(ctx, x, y, w, hp, maxHp, label, accentColor) {
    const pct = Math.max(0, Math.min(1, (hp || 0) / (maxHp || 100)));
    const barW = Math.max(64, w);
    const barH = 6;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(x - barW * 0.5, y, barW, barH);
    ctx.fillStyle = accentColor || '#f43f5e';
    ctx.fillRect(x - barW * 0.5, y, barW * pct, barH);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - barW * 0.5, y, barW, barH);
    if (label) {
      ctx.font = '800 8px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fef08a';
      ctx.fillText(label, x, y - 3);
    }
    ctx.restore();
  }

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

  function advanceFleetBossSequence(beamX) {
    state.activeFleetBossIdx = (state.activeFleetBossIdx + 1) % 2;
    state.bossHp = state.bossMaxHp;
    state.bossPower = 100;
    state.campaignPoints += 600;
    saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades);
    const nextName = state.activeFleetBossIdx === 0 ? 'CHRONO-LOCK' : 'DREAD HARMONIC';
    addPopup(beamX, 46, '⚡ DEFEATED! ' + nextName + ' INBOUND!', '#4ade80');
  }

  function drainBossAndEnemiesAlongBeam(beamX, width) {
    const now = Date.now();
    if (now - state.lastDrainAt < 120) return;
    state.lastDrainAt = now;

    const w = width || 360;
    const tol = Math.max(36, w * 0.16);

    state.bossHp = Math.max(0, state.bossHp - BEAM_DRAIN_PER_TICK);
    state.bossPower = Math.max(0, state.bossPower - BEAM_DRAIN_PER_TICK);
    if (state.bossHp <= 0) {
      advanceFleetBossSequence(beamX);
    }

    const bosses = [window.activeBoss, window.chronoLockBoss, window.fleetBoss];
    for (let i = 0; i < bosses.length; i++) {
      const b = bosses[i];
      if (!b) continue;
      const bx = typeof b.x === 'number' ? (b.x > 0 && b.x <= 1 ? b.x * w : b.x) : beamX;
      if (Math.abs(bx - beamX) <= tol) {
        if (typeof b.hp === 'number') b.hp = Math.max(0, b.hp - BEAM_DRAIN_PER_TICK);
        if (typeof b.power === 'number') b.power = Math.max(0, b.power - BEAM_DRAIN_PER_TICK);
      }
    }

    const enemies = Array.isArray(window.enemies) ? window.enemies : (Array.isArray(window.fleetEnemies) ? window.fleetEnemies : null);
    if (enemies) {
      for (let j = 0; j < enemies.length; j++) {
        const en = enemies[j];
        if (!en) continue;
        const ex = typeof en.x === 'number' ? (en.x > 0 && en.x <= 1 ? en.x * w : en.x) : 0;
        if (Math.abs(ex - beamX) <= tol) {
          if (typeof en.hp === 'number') en.hp = Math.max(0, en.hp - BEAM_DRAIN_PER_TICK);
          else en.destroyed = true;
        }
      }
    }
  }

  function triggerWomenTrinitySurge(durationMs) {
    if (isHubOrDossierPage()) return;
    const now = Date.now();
    const dur = typeof durationMs === 'number' ? Math.min(5000, durationMs) : 4500;
    state.activeSector = 'fleet';
    state.fleetTrinitySurge = true;
    state.trinityBeamUntil = now + dur;
    state.domeUntil = now + dur;
    addPopup(state.currentCarX || 180, (state.currentCarY || 180) - 28, '✦ TRINITY SURGE BEAM!', '#fde047');
  }

  function triggerAidAndAssist(isEmergency) {
    if (isHubOrDossierPage() || !state.activeSector) return false;
    const now = Date.now();
    if (!isEmergency && now < state.assistCooldownUntil) return false;
    state.assistUntil = now + 4500;
    state.assistCooldownUntil = now + 8500;
    if (state.activeSector === 'fleet') triggerWomenTrinitySurge(4500);
    return true;
  }

  function activateKineticDome(durationMs) {
    if (isHubOrDossierPage() || !state.activeSector) return;
    state.domeUntil = Math.max(state.domeUntil, Date.now() + (typeof durationMs === 'number' ? durationMs : 4500));
  }

  function fireKineticMissilesAndProjectiles(px, py) {
    if (isHubOrDossierPage() || !state.activeSector) return;
    const x1 = typeof px === 'number' ? px : (state.currentCarX || 180);
    const y1 = typeof py === 'number' ? py : (state.currentCarY || 180);
    state.beams.push({ x1: x1, y1: y1, x2: x1, y2: 12, color: '#38bdf8', width: 3.2, life: 1 });
  }

  function resolveMainFleetOrigin(shipPositions, w, h, shipH) {
    if (typeof optsBeamX === 'number' && !isNaN(optsBeamX)) {
      const bx = Math.max(36, Math.min(w - 36, optsBeamX));
      const by = Math.max(h * 0.50, Math.min(h - shipH * 0.5 - 26, h * 0.62));
      return { x: bx, y: by };
    }
    if (Array.isArray(shipPositions) && shipPositions.length > 0) {
      const valid = shipPositions.filter(function (p) { return p && typeof p.x === 'number'; });
      if (valid.length > 0) {
        const sorted = valid.slice().sort(function (a, b) { return a.x - b.x; });
        const mainShip = sorted[Math.floor(sorted.length / 2)];
        const mx = Math.max(44, Math.min(w - 44, mainShip.x));
        const my = typeof mainShip.y === 'number'
          ? Math.max(h * 0.45, Math.min(h - shipH * 0.5 - 26, mainShip.y))
          : Math.max(h * 0.50, Math.min(h - shipH * 0.5 - 26, h * 0.60));
        return { x: mx, y: my };
      }
    }
    const mx = Math.max(44, Math.min(w - 44, w * 0.50 + state.fleetBankOffsetPx));
    const my = Math.max(h * 0.50, Math.min(h - shipH * 0.5 - 26, h * 0.60));
    return { x: mx, y: my };
  }

  function renderUnitedBloodlineBeam(ctx, shipPositions, width, height, now, opts) {
    if (isHubOrDossierPage()) return;
    const ts = now || Date.now();
    const w = width || (ctx.canvas && ctx.canvas.width) || 360;
    const h = height || (ctx.canvas && ctx.canvas.height) || 300;
    const craft = getActiveCraftSpec('fleet');
    const shipH = craft.h || CONFIG.fleet.playerShipH;
    optsBeamX = opts && typeof opts.beamOriginX === 'number' ? opts.beamOriginX : null;
    const origin = resolveMainFleetOrigin(shipPositions, w, h, shipH);
    state.currentCarX = origin.x;
    state.currentCarY = origin.y;

    const beamStillActive = ts < state.trinityBeamUntil;
    if (!beamStillActive) {
      state.fleetTrinitySurge = false;
    }

    const surgeActive = Boolean(beamStillActive && (state.fleetTrinitySurge || (opts && opts.trinitySurgeActive)));

    ctx.save();

    const isDreadTurn = state.activeFleetBossIdx === 1;
    const bossSprite = isDreadTurn ? state.sprites.dreadHarmonicShip : state.sprites.chronolockShip;
    const bossLabel = isDreadTurn ? 'DREAD HARMONIC' : 'CHRONO-LOCK';
    const bossX = Math.round(w * 0.54 + Math.sin(ts * 0.0015) * (w * 0.16));
    const bossY = Math.max(54, Math.round(h * 0.24));

    drawVehicleSprite(ctx, bossX, bossY, CONFIG.fleet.enemyBossW, CONFIG.fleet.enemyBossH, bossSprite);
    drawBossHealthBar(ctx, bossX, bossY - CONFIG.fleet.enemyBossH * 0.5 - 8, 76, state.bossHp, state.bossMaxHp, bossLabel, isDreadTurn ? '#f97316' : '#c084fc');

    if (surgeActive) {
      drainBossAndEnemiesAlongBeam(origin.x, w);
      drawTrinitySolarHelixBeam(ctx, origin.x, Math.max(48, origin.y - shipH * 0.45), 14, ts);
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
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
    }
    ctx.restore();
  }

  function updateAndRender(ctx, opts) {
    if (!state.enabled || !ctx || isHubOrDossierPage()) return;
    preloadCampaignSprites();
    const now = Date.now();
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;
    const o = opts || {};
    const sec = inferSectorFromCanvas(ctx, o);
    if (!sec) return;
    state.activeSector = sec;

    if (sec === 'detroit') {
      const lap = typeof o.lap === 'number' ? o.lap : state.detroitLap;
      state.detroitLap = lap;
      const laneCount = 3;
      const margin = Math.max(34, Math.floor(width * 0.14));
      const usableW = Math.max(140, width - margin * 2);
      const laneX = function (idx) { return margin + (usableW / (laneCount - 1)) * idx; };
      const targetX = laneX(Math.max(0, Math.min(laneCount - 1, state.detroitLaneIdx)));
      if (state.currentCarX === null) state.currentCarX = targetX;
      state.currentCarX += (targetX - state.currentCarX) * 0.34;
      const anchorY = Math.max(88, Math.min(height - 64, height * 0.56));
      state.currentCarY = anchorY;

      // Truck descends from top of screen toward Marcus Prime
      state.topTruckY += 2.2;
      if (state.topTruckY > height + 45) state.topTruckY = -36;
      drawVehicleSprite(ctx, laneX(0), state.topTruckY, 48, 68, state.sprites.ouroborosTruck, 'truck');

      // Green Tank rolls in from top near end of Chapter 1 (lap >= 12 or tankBossActive)
      const isLateChapterBoss = Boolean(o.tankBossActive || lap >= CHAPTER1_TANK_BOSS_LAP);
      if (isLateChapterBoss) {
        if (!state.tankBossAnnounced) {
          state.tankBossAnnounced = true;
          addPopup(laneX(1), 54, '⚠ CHAPTER 1 BOSS: OUROBOROS TANK!', '#4ade80');
        }
        state.topTankY = Math.min(Math.max(66, Math.round(height * 0.26)), state.topTankY + 1.4);
        drawVehicleSprite(ctx, laneX(1), state.topTankY, 72, 94, state.sprites.ouroborosTank, 'tank');
      } else {
        state.topTankY = -50;
        state.tankBossAnnounced = false;
      }

      // Pursuit car chases from behind/below toward Marcus Prime
      if (state.chaserCarX === null) state.chaserCarX = laneX(2);
      if (state.chaserCarY === null) state.chaserCarY = height - 24;
      state.chaserCarX += (state.currentCarX - state.chaserCarX) * 0.04;
      const desiredChaseY = Math.min(height - 20, anchorY + 46 + Math.sin(now * 0.004) * 14);
      state.chaserCarY += (desiredChaseY - state.chaserCarY) * 0.05;
      drawVehicleSprite(ctx, state.chaserCarX, state.chaserCarY, 42, 60, state.sprites.ouroborosCar, 'car');

      if (now < state.assistUntil) {
        drawVehicleSprite(ctx, Math.min(width - 36, state.currentCarX + 54), anchorY - 12, 46, 52, state.sprites.zokitoAssist);
      }
    } else if (sec === 'wakan') {
      const craft = getActiveCraftSpec('wakan');
      const subW = craft.w || CONFIG.wakan.playerSubW;
      const subH = craft.h || CONFIG.wakan.playerSubH;
      const subX = Math.max(subW * 0.62, Math.min(width * 0.28, width * 0.22));
      if (state.wakanSubTargetY === null) state.wakanSubTargetY = height * 0.48;
      const prevY = state.currentCarY !== null ? state.currentCarY : state.wakanSubTargetY;
      const subY = prevY + (state.wakanSubTargetY - prevY) * 0.28;
      state.currentCarX = subX;
      state.currentCarY = subY;

      drawVehicleSprite(ctx, subX, subY, subW, subH, state.sprites[craft.spriteKey] || state.sprites.wakanSub);
      if (now < state.assistUntil) {
        drawVehicleSprite(ctx, Math.max(36, subX - 44), Math.min(height - 32, subY + 26), subW * 0.7, subH * 0.7, state.sprites.wakanSub);
      }

      const isWakanDread = state.activeWakanBossIdx === 1;
      const enemySubSprite = isWakanDread ? state.sprites.wakanDreadSub : state.sprites.wakanChronolockSub;
      const enemySubLabel = isWakanDread ? 'DREAD HARMONIC SUB' : 'CHRONO-LOCK SUB';
      const enemySubX = Math.round(width * 0.72);
      const enemySubY = Math.max(56, Math.round(height * 0.42 + Math.sin(now * 0.002) * 18));

      drawVehicleSprite(ctx, enemySubX, enemySubY, CONFIG.wakan.enemySubW, CONFIG.wakan.enemySubH, enemySubSprite);
      drawBossHealthBar(ctx, enemySubX, enemySubY - CONFIG.wakan.enemySubH * 0.5 - 8, 82, state.wakanBossHp, state.wakanBossMaxHp, enemySubLabel, '#ef4444');
    } else if (sec === 'fleet') {
      renderUnitedBloodlineBeam(ctx, o.shipPositions, width, height, now, o);
    }
  }

  preloadCampaignSprites();

  window.RFLCampaigns = {
    version: '3.11',
    config: CONFIG,
    craftCatalog: CRAFT_CATALOG,
    state,
    updateAndRender,
    renderUnitedBloodlineBeam,
    preloadCampaignSprites,
    activateKineticDome,
    fireKineticMissilesAndProjectiles,
    advanceFleetBossSequence,
    nextWakanEnemySub: function () {
      state.activeWakanBossIdx = (state.activeWakanBossIdx + 1) % 2;
      state.wakanBossHp = state.wakanBossMaxHp;
    },
    triggerSuperTurboBoost: function (ms) { state.turboUntil = Math.max(state.turboUntil, Date.now() + (ms || 2200)); },
    launchCycleForwardScout: function () { return true; },
    toggleHeroRig: function () { return true; },
    triggerAidAndAssist,
    triggerWomenTrinitySurge,
    deployWakanDecoyFlare: function () { return true; },
    unlockOrSwapMeritCraft: function () { saveProgress(state.campaignPoints, state.cycleUnlocked, state.craftUpgrades); return true; },
    setSector: function (sector) {
      state.activeSector = isHubOrDossierPage() ? null : sector;
      if (sector !== 'fleet') {
        state.fleetTrinitySurge = false;
        state.trinityBeamUntil = 0;
      }
    }
  };

  if (window.RFLBridge) {
    window.RFLBridge.campaigns = window.RFLCampaigns;
    if (typeof window.RFLBridge.linkModules === 'function') window.RFLBridge.linkModules();
  }
})();
