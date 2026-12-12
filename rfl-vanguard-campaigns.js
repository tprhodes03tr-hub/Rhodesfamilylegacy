/**
 * rfl-vanguard-campaigns.js (v3.06 - Clean Street + Main-Ship Trinity Beam + Timed Surge)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded && window.RFLCampaignsVersion === '3.06') return;
  window.RFLCampaignsLoaded = true;
  window.RFLCampaignsVersion = '3.06';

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

  const CRAFT_CATALOG = {
    detroit: [
      { tier: 0, id: 'car', label: 'HELIX CAR', cost: 0, spriteKey: 'marcusCarHelix', w: 56, h: 78, dmgMult: 1.0, speedMult: 1.0, ramArmor: false, desc: 'Woodward Interceptor' },
      { tier: 1, id: 'cycle', label: 'T1: VOLT CYCLE', cost: 3000, spriteKey: 'marcusCycleHelix', w: 50, h: 70, dmgMult: 1.25, speedMult: 1.32, ramArmor: false, desc: 'Lane Weaver & Scout' },
      { tier: 2, id: 'hemi', label: 'T2: WAR-HEMI SUV', cost: 6500, spriteKey: 'marcusHemiHelix', w: 64, h: 84, dmgMult: 1.65, speedMult: 1.15, ramArmor: true, desc: '313 Hemi Jeep' }
    ],
    wakan: [
      { tier: 0, id: 'sub_base', label: 'WAKAN SUB', cost: 0, spriteKey: 'wakanSub', w: 94, h: 42, dmgMult: 1.0, pressureResist: 1.0, maxFlares: 3, desc: 'Vanguard Trench Sub' },
      { tier: 1, id: 'sub_t1', label: 'T1: RECON HULL', cost: 3000, spriteKey: 'wakanSub', w: 100, h: 44, dmgMult: 1.3, pressureResist: 0.72, maxFlares: 5, desc: 'Pressure Hull' },
      { tier: 2, id: 'sub_t2', label: 'T2: ABYSSAL FLAGSUB', cost: 6500, spriteKey: 'wakanSubTier2', w: 106, h: 46, dmgMult: 1.75, pressureResist: 0.52, maxFlares: 6, desc: 'Heavy Vanguard Sub' }
    ],
    fleet: [
      { tier: 0, id: 'ship_base', label: 'VANGUARD SHIP', cost: 0, spriteKey: 'vanguardStarship', w: 58, h: 66, dmgMult: 1.0, bankSpeed: 26, desc: 'Starfleet Interceptor' },
      { tier: 1, id: 'ship_t1', label: 'T1: TWIN STRIKER', cost: 3000, spriteKey: 'vanguardStarship', w: 62, h: 70, dmgMult: 1.35, bankSpeed: 34, desc: 'Twin-Cannon Refit' },
      { tier: 2, id: 'ship_t2', label: 'T2: SOVEREIGN WING', cost: 6500, spriteKey: 'vanguardStarshipTier2', w: 66, h: 74, dmgMult: 1.75, bankSpeed: 38, desc: 'Triple-Beam Flagship' }
    ]
  };

  const CONFIG = {
    detroit: { totalLaps: 15, cycleUnlockPoints: 3000, topDownCarW: 56, topDownCarH: 78, cycleW: 54, cycleH: 70 },
    wakan: { totalWaves: 15, playerSubW: 94, playerSubH: 42 },
    fleet: { totalCycles: 5, playerShipW: 58, playerShipH: 66, wingShipW: 44, wingShipH: 50 }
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
    fleetBankOffsetPx: 0,
    wakanSubTargetY: null,
    wakanFlares: 3,
    domeUntil: 0,
    beams: [],
    popups: [],
    sparks: [],
    sprites: {}
  };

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
    loadSprite('marcusCarHelix', 'marcus-prime-313-helix.png', UPLOADED_DETROIT_FILES.warHemiSlot);
    loadSprite('marcusCycleHelix', 'marcus-prime-313-cycle-helix.png', '25749.png');
    loadSprite('marcusHemiHelix', UPLOADED_DETROIT_FILES.warHemiSlot, 'marcus-prime-313-helix.png');
    loadSprite('zokitoAssist', 'zokito-star-interceptor-helix.png');
    loadSprite('wakanSub', 'wakan-sub-side-helix.png');
    loadSprite('wakanSubTier2', UPLOADED_WAKAN_FILES.tier2SubSlot, 'wakan-sub-side-helix.png');
    loadSprite('vanguardStarship', 'vanguard-starship-top-helix.png');
    loadSprite('vanguardStarshipTier2', UPLOADED_FLEET_FILES.tier2ShipSlot, 'vanguard-starship-top-helix.png');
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

  function drawVehicleSprite(ctx, x, y, w, h, spr) {
    if (!isSpriteReady(spr)) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(spr, -w * 0.5, -h * 0.5, w, h);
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

  function triggerWomenTrinitySurge(durationMs) {
    if (isHubOrDossierPage()) return;
    const now = Date.now();
    const dur = typeof durationMs === 'number' ? Math.min(5000, durationMs) : 4500;
    state.activeSector = 'fleet';
    state.fleetTrinitySurge = true;
    state.trinityBeamUntil = now + dur;
    state.assistUntil = now + dur;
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
    const origin = resolveMainFleetOrigin(shipPositions, w, h, shipH);
    state.currentCarX = origin.x;
    state.currentCarY = origin.y;

    const beamStillActive = ts < state.trinityBeamUntil;
    if (!beamStillActive) {
      state.fleetTrinitySurge = false;
    }

    const surgeActive = Boolean(beamStillActive && (state.fleetTrinitySurge || (opts && opts.trinitySurgeActive)));

    ctx.save();
    if (surgeActive && ts < state.assistUntil) {
      const portX = Math.max(28, origin.x - Math.max(58, w * 0.18));
      const stbdX = Math.min(w - 28, origin.x + Math.max(58, w * 0.18));
      const wingY = Math.min(h - 96, origin.y + 2);
      drawVehicleSprite(ctx, portX, wingY, CONFIG.fleet.wingShipW, CONFIG.fleet.wingShipH, state.sprites.vanguardStarship, false);
      drawVehicleSprite(ctx, stbdX, wingY, CONFIG.fleet.wingShipW, CONFIG.fleet.wingShipH, state.sprites.vanguardStarship, false);
    }

    // Draw the Trinity Solar Helix beam anchored directly to the main ship
    if (surgeActive) {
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
      // Do not draw a duplicate street car over Marcus Prime's street; only show Zokito assist when explicitly active
      const laneCount = 3;
      const margin = Math.max(34, Math.floor(width * 0.14));
      const usableW = Math.max(140, width - margin * 2);
      const targetX = margin + (usableW / (laneCount - 1)) * Math.max(0, Math.min(laneCount - 1, state.detroitLaneIdx));
      if (state.currentCarX === null) state.currentCarX = targetX;
      state.currentCarX += (targetX - state.currentCarX) * 0.34;
      const anchorY = Math.max(88, Math.min(height - 64, height * 0.56));
      state.currentCarY = anchorY;
      if (now < state.assistUntil) {
        drawVehicleSprite(ctx, Math.min(width - 36, state.currentCarX + 54), anchorY - 12, 46, 52, state.sprites.zokitoAssist);
      }
    } else if (sec === 'wakan') {
      const craft = getActiveCraftSpec('wakan');
      const subW = craft.w || CONFIG.wakan.playerSubW;
      const subH = craft.h || CONFIG.wakan.playerSubH;
      const subX = Math.max(subW * 0.62, Math.min(width * 0.30, width * 0.25));
      if (state.wakanSubTargetY === null) state.wakanSubTargetY = height * 0.44;
      const prevY = state.currentCarY !== null ? state.currentCarY : state.wakanSubTargetY;
      const subY = prevY + (state.wakanSubTargetY - prevY) * 0.28;
      state.currentCarX = subX;
      state.currentCarY = subY;
      drawVehicleSprite(ctx, subX, subY, subW, subH, state.sprites[craft.spriteKey] || state.sprites.wakanSub);
    } else if (sec === 'fleet') {
      renderUnitedBloodlineBeam(ctx, o.shipPositions, width, height, now, o);
    }
  }

  preloadCampaignSprites();

  window.RFLCampaigns = {
    version: '3.06',
    config: CONFIG,
    craftCatalog: CRAFT_CATALOG,
    state,
    updateAndRender,
    renderUnitedBloodlineBeam,
    preloadCampaignSprites,
    activateKineticDome,
    fireKineticMissilesAndProjectiles,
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
