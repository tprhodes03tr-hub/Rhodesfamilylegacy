/**
 * rfl-vanguard-campaigns.js (v2.45 - Dynamic Day/Night/Rain Weather Cycle,
 * Wet-Street Corridor, Red Outer Edge Pods, Primary 313 Car, Cycle/Zokito Squad,
 * Syndicate Pursuit Cars & 4-Color Collectible Orbs)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded) return;
  window.RFLCampaignsLoaded = true;

  const REPO_PAGES_BASE = 'https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/';
  const BOSS_ROSTER = ['Chrono Lock', 'Apex Volt', 'Magma Weaver', 'Prism Ghost'];

  const TIER_UNDERGLOW = {
    1: { core: 'rgba(125, 211, 252, 0.34)', ring: '#7dd3fc', label: 'ICE CYAN' },
    2: { core: 'rgba(59, 130, 246, 0.38)', ring: '#3b82f6', label: 'COBALT GRID' },
    3: { core: 'rgba(168, 85, 247, 0.42)', ring: '#c084fc', label: 'BIO-VIOLET' },
    4: { core: 'rgba(16, 185, 129, 0.44)', ring: '#34d399', label: 'MARROW EMERALD' },
    5: { core: 'rgba(245, 158, 11, 0.46)', ring: '#fbbf24', label: 'SOLAR AMBER' },
    6: { core: 'rgba(253, 224, 71, 0.52)', ring: '#fde047', label: 'LIVING NEXUS' }
  };

  const ORB_TYPES = {
    marrow: { color: '#facc15', glow: 'rgba(250, 204, 21, 0.45)', tag: '+250 MARROW & ORE' },
    hull:   { color: '#22c55e', glow: 'rgba(34, 197, 94, 0.45)',  tag: '+18% HULL REPAIR' },
    shield: { color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.45)', tag: 'SHIELD / PRESSURE SYNC' },
    nano:   { color: '#c084fc', glow: 'rgba(192, 132, 252, 0.45)', tag: 'NANOBOT SQUAD BOOST' }
  };

  const WEATHER_PHASES = [
    { name: 'MIDNIGHT WET',  skyTop: '#040914', skyBot: '#09152b', roadTop: '#081020', roadBot: '#0d1930', rain: 0.35, stars: 0.85, sheen: 0.16 },
    { name: 'DAWN PATROL',   skyTop: '#1e1b4b', skyBot: '#9a3412', roadTop: '#17192e', roadBot: '#1e293b', rain: 0.0,  stars: 0.25, sheen: 0.14 },
    { name: 'DAYLIGHT GRID', skyTop: '#0369a1', skyBot: '#38bdf8', roadTop: '#1e293b', roadBot: '#334155', rain: 0.0,  stars: 0.0,  sheen: 0.10 },
    { name: 'DUSK STORM',    skyTop: '#0f172a', skyBot: '#4c1d95', roadTop: '#0b1324', roadBot: '#131f3a', rain: 0.85, stars: 0.45, sheen: 0.22 }
  ];

  const CONFIG = {
    detroit: {
      totalLaps: 15,
      freewayStartLap: 2,
      sideScrollLanes: [0.36, 0.49, 0.62, 0.75, 0.88],
      bridgeHorizonRatio: 0.20,
      bridgeRoadTopRatio: 0.26,
      bridgeRoadBotRatio: 0.96,
      topDownScale: 1.62,
      sideScrollScale: 1.92,
      carBaselineYRatio: 0.74,
      weatherCycleMs: 140000 // Full 4-phase day/night/storm cycle (~35s per phase)
    },
    wakan: {
      totalWaves: 15,
      maxDepthMeters: 5000,
      safePressureMin: 30,
      safePressureMax: 70
    },
    fleet: {
      totalCycles: 5,
      sideScrollLanes: [0.24, 0.42, 0.60, 0.78],
      beamBaseDmg: 155,
      beamSurgeDmg: 280,
      chronolockMultiplier: 2.25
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
    return BOSS_ROSTER[(Math.max(1, Number(stageNum || 1)) - 1) % BOSS_ROSTER.length];
  }

  function getSectorTier(sector) {
    try {
      if (window.RFLBridge && typeof window.RFLBridge.getTier === 'function') {
        return Math.min(6, Math.max(1, Number(window.RFLBridge.getTier(sector) || 1)));
      }
    } catch (_) {}
    return 1;
  }

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function lerpColor(hexA, hexB, t) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    const r = Math.round(a.r + (b.r - a.r) * t);
    const g = Math.round(a.g + (b.g - a.g) * t);
    const bl = Math.round(a.b + (b.b - a.b) * t);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  const state = {
    enabled: true,
    activeSector: 'detroit',
    perspective: 'top-down',
    detroitLap: 1,
    detroitMeters: 0,
    driveStartAt: Date.now(),
    lastWeatherIdx: 0,
    rainDrops: [],

    turboUntil: 0,
    turboMultiplier: 1.0,
    roadScrollPx: 0,
    sideScrollLaneIdx: 2,
    sideScrollLaneYRatio: 0.62,
    currentCarX: null,
    currentCarY: null,
    carWrecked: false,
    preferredRig: 'car',
    rescueMountType: 'zokito',
    nightCruiseMode: false,
    radioAudioCtx: null,
    radioTimer: null,

    countdownStallSince: 0,
    lastCountdownTickAt: 0,

    threatsActive: false,
    squadDeployedAt: 0,
    lastWingmanShotAt: 0,
    playerShotUntil: 0,
    syndicateCars: [],
    lastEnemySpawnAt: 0,
    lastEnemyHitAt: 0,
    rearDetonationActive: false,
    rearDetonationStartAt: 0,
    rearDetonationX: null,
    rearDetonationY: null,
    sectorOrbs: { detroit: [], wakan: [], fleet: [] },
    lastOrbSpawnAt: { detroit: 0, wakan: 0, fleet: 0 },

    ridingMotorcycleUntil: 0,
    zokitoRescueGraceUntil: 0,
    lastZokitoRescueAt: 0,
    lastHullValue: 100,

    swipeStartX: null,
    swipeStartY: null,
    swipeHandled: false,

    wakanWave: 1,
    wakanDepthMeters: 200,
    hullPressure: 50,
    lastPressureTickAt: 0,
    lastPressureStressDmgAt: 0,
    sonarPulseRadius: 0,
    sonarPulseActive: false,
    wakanBubbles: [],
    wakanHydroPumps: [],
    wakanDrillRigs: [],

    fleetCycle: 1,
    fleetEnemyIndex: 1,
    lastFleetStageNum: 1,
    activeBossName: 'Chrono Lock',
    transwarpUntil: 0,
    transwarpTargetMode: 'side-scroll',
    fleetBankOffsetPx: 0,
    fleetSideLaneIdx: 1,
    fleetSideLaneYRatio: 0.42,
    trinityBeamUntil: 0,
    trinityBeamIsSurge: false,
    lastFleetHitAt: 0,
    fleetSurgeAccumMs: 0,
    crippledFlagship: null,

    domeUntil: 0,
    popups: [],
    sparks: [],
    smokePuffs: [],
    sprites: {},
    helixPhase: 0
  };

  function getBlendedWeather(now) {
    const elapsed = (now - state.driveStartAt) % CONFIG.detroit.weatherCycleMs;
    const phaseLen = CONFIG.detroit.weatherCycleMs / WEATHER_PHASES.length;
    const idx = Math.floor(elapsed / phaseLen) % WEATHER_PHASES.length;
    const nextIdx = (idx + 1) % WEATHER_PHASES.length;
    const rawFrac = (elapsed % phaseLen) / phaseLen;
    // Hold steady for 75% of each phase, smoothly blend during the last 25%
    const blend = rawFrac > 0.75 ? (rawFrac - 0.75) / 0.25 : 0;

    const cur = WEATHER_PHASES[idx];
    const nxt = WEATHER_PHASES[nextIdx];

    if (idx !== state.lastWeatherIdx) {
      state.lastWeatherIdx = idx;
      const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
      addPopup(((c && c.width) || 360) * 0.5, ((c && c.height) || 260) * 0.28, '🌦 ' + cur.name, '#7dd3fc');
    }

    return {
      name: cur.name,
      skyTop: lerpColor(cur.skyTop, nxt.skyTop, blend),
      skyBot: lerpColor(cur.skyBot, nxt.skyBot, blend),
      roadTop: lerpColor(cur.roadTop, nxt.roadTop, blend),
      roadBot: lerpColor(cur.roadBot, nxt.roadBot, blend),
      rain: cur.rain + (nxt.rain - cur.rain) * blend,
      stars: cur.stars + (nxt.stars - cur.stars) * blend,
      sheen: cur.sheen + (nxt.sheen - cur.sheen) * blend
    };
  }

  function unstickDetroitCountdownIfStalled(now) {
    if (state.activeSector !== 'detroit') return;
    const targets = [window.gameState, window.state, window.nexusState, window.RFLState, window.game];
    let hasActiveCountdown = false;

    for (let i = 0; i < targets.length; i++) {
      const obj = targets[i];
      if (!obj || typeof obj !== 'object') continue;

      ['countdown', 'startCountdown', 'prepCountdown', 'raceCountdown'].forEach(function (key) {
        if (typeof obj[key] === 'number' && obj[key] > 0) {
          hasActiveCountdown = true;
          if (!state.countdownStallSince) state.countdownStallSince = now;
          if (now - state.countdownStallSince > 1800 && now - state.lastCountdownTickAt > 950) {
            state.lastCountdownTickAt = now;
            obj[key] = Math.max(0, obj[key] - 1);
            if (obj[key] === 0) {
              if (typeof obj.paused === 'boolean') obj.paused = false;
              if (typeof obj.running === 'boolean') obj.running = true;
              if (typeof obj.started === 'boolean') obj.started = true;
              if (typeof obj.phase === 'string' && obj.phase.toLowerCase().indexOf('count') !== -1) {
                obj.phase = 'active';
              }
            }
          }
        }
      });

      if (typeof obj.paused === 'boolean' && obj.paused && !document.querySelector('[data-paused="manual"]')) {
        hasActiveCountdown = true;
        if (!state.countdownStallSince) state.countdownStallSince = now;
        if (now - state.countdownStallSince > 2200) {
          obj.paused = false;
          if (typeof obj.running === 'boolean') obj.running = true;
        }
      }
    }

    if (!hasActiveCountdown) {
      state.countdownStallSince = 0;
    }
  }

  function getRoadBoundsAtY(y, width, height) {
    const horizonY = height * 0.22;
    const t = Math.max(0, Math.min(1, (y - horizonY) / Math.max(1, height - horizonY)));
    const leftEdge = (width * 0.34) * (1 - t) + (width * 0.08) * t;
    const rightEdge = (width * 0.66) * (1 - t) + (width * 0.92) * t;
    const scale = 0.72 + t * 1.18;
    return { left: leftEdge, right: rightEdge, t, scale };
  }

  function clampToRoadX(x, y, width, height, pad) {
    const b = getRoadBoundsAtY(y, width, height);
    const margin = (pad || 24) * Math.min(1.25, b.scale);
    const minX = b.left + margin;
    const maxX = b.right - margin;
    if (maxX <= minX) return width * 0.5;
    return Math.max(minX, Math.min(maxX, x));
  }

  function getSpriteCandidates(fileName) {
    const prefix = (window.RFLBridge && typeof window.RFLBridge.getRootPrefix === 'function')
      ? window.RFLBridge.getRootPrefix()
      : './';
    return Array.from(new Set([REPO_PAGES_BASE + fileName, prefix + fileName, './' + fileName]));
  }

  function loadSprite(key, primaryFile, fallbackFile) {
    if (state.sprites[key]) return state.sprites[key];
    const candidates = getSpriteCandidates(primaryFile);
    if (fallbackFile) candidates.push.apply(candidates, getSpriteCandidates(fallbackFile));

    const img = new Image();
    img.crossOrigin = 'anonymous';
    let idx = 0;
    img.onerror = function () {
      idx += 1;
      if (idx < candidates.length) img.src = candidates[idx];
      else img._rflFailed = true;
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
    ctx.drawImage(img, cx - (natW * ratio) * 0.5, cy - (natH * ratio) * 0.5, natW * ratio, natH * ratio);
  }

  function preloadCampaignSprites() {
    loadSprite('marcusCarHelix', 'marcus-prime-313-helix.png');
    loadSprite('marcusCycleHelix', 'marcus-prime-313-cycle-helix.png', '25749.png');
    loadSprite('zokitoInterceptor', 'zokito-star-interceptor-helix.png');
    loadSprite('wakanSub', 'wakan-sub-side-helix.png');
    loadSprite('vanguardShip', 'vanguard-starship-top-helix.png');
  }

  function triggerTurboBoost(durationMs) {
    state.countdownStallSince = 0;
    state.turboUntil = Math.max(state.turboUntil, Date.now() + (durationMs || 1800));
    state.turboMultiplier = 2.45;
    state.playerShotUntil = Math.max(state.playerShotUntil, Date.now() + 900);
    const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
    addPopup(((c && c.width) || 360) * 0.5, ((c && c.height) || 260) * 0.48, '⚡ SUPERSONIC TURBO!', '#38bdf8');
  }

  function activateKineticDome(durationMs) {
    state.countdownStallSince = 0;
    state.domeUntil = Math.max(state.domeUntil, Date.now() + (durationMs || 5500));
    state.playerShotUntil = Math.max(state.playerShotUntil, Date.now() + 1000);
    for (let i = state.syndicateCars.length - 1; i >= 0; i--) {
      const sc = state.syndicateCars[i];
      addSparks(sc.x, sc.y, '#38bdf8', 12);
      awardPoints(85, 4);
      state.syndicateCars.splice(i, 1);
    }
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
    addPopup(180, 120, state.preferredRig === 'cycle' ? '🏍 VOLT CYCLE ACTIVE' : '🚗 313 HELIX CAR ACTIVE', '#38bdf8');
  }

  function toggleNightCruiseRadio() {
    state.nightCruiseMode = !state.nightCruiseMode;
    if (state.nightCruiseMode) {
      startSynthRadio();
      addPopup(180, 110, '🎵 313 NIGHT CRUISE ON', '#facc15');
    } else {
      stopSynthRadio();
      addPopup(180, 110, '⚡ PATROL MODE ON', '#38bdf8');
    }
  }

  function startSynthRadio() {
    stopSynthRadio();
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      state.radioAudioCtx = ctx;
      const notes = [146.83, 174.61, 196.00, 220.00];
      let step = 0;
      state.radioTimer = window.setInterval(function () {
        if (!state.nightCruiseMode || !state.radioAudioCtx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(notes[step % notes.length], ctx.currentTime);
        step += 1;
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.03, ctx.currentTime + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.42);
      }, 480);
    } catch (_) {}
  }

  function stopSynthRadio() {
    if (state.radioTimer) { clearInterval(state.radioTimer); state.radioTimer = null; }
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
        if (btn.dataset.rflOrigLabel.toUpperCase().indexOf('BANK LEFT') !== -1) btn.textContent = '▲ UP LANE';
        else if (btn.dataset.rflOrigLabel.toUpperCase().indexOf('BANK RIGHT') !== -1) btn.textContent = '▼ DOWN LANE';
      } else {
        btn.textContent = btn.dataset.rflOrigLabel;
      }
    });
  }

  function applyHullHeal(healPct) {
    if (!healPct) return;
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

  function addSmoke(x, y, count) {
    for (let i = 0; i < (count || 3); i++) {
      state.smokePuffs.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -0.7 - Math.random() * 1.1,
        r: 5 + Math.random() * 6,
        life: 1
      });
    }
  }

  function stepAndDrawEffects(ctx) {
    ctx.save();
    for (let s = state.smokePuffs.length - 1; s >= 0; s--) {
      const sm = state.smokePuffs[s];
      sm.x += sm.vx;
      sm.y += sm.vy;
      sm.r += 0.28;
      sm.life -= 0.025;
      if (sm.life <= 0) { state.smokePuffs.splice(s, 1); continue; }
      ctx.globalAlpha = Math.max(0, sm.life * 0.55);
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
      ctx.fill();
    }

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

  function stepAndRenderSectorOrbs(ctx, sector, width, height, px, py, now) {
    const list = state.sectorOrbs[sector] || (state.sectorOrbs[sector] = []);
    const isHorizontal = (sector === 'detroit' && state.perspective === 'side-scroll') ||
                         (sector === 'fleet' && state.perspective === 'side-scroll');

    if (now - (state.lastOrbSpawnAt[sector] || 0) > 2400 && list.length < 4) {
      state.lastOrbSpawnAt[sector] = now;
      const keys = ['marrow', 'hull', 'shield', 'nano'];
      const typeKey = keys[Math.floor(Math.random() * keys.length)];
      if (isHorizontal) {
        const yMin = sector === 'detroit' ? height * 0.34 : height * 0.22;
        const yMax = sector === 'detroit' ? height * 0.88 : height * 0.80;
        list.push({
          type: typeKey,
          x: width + 14,
          y: yMin + Math.random() * (yMax - yMin),
          vx: -2.4,
          vy: 0
        });
      } else {
        const startY = sector === 'detroit' ? height * 0.24 : 22;
        const b = sector === 'detroit'
          ? getRoadBoundsAtY(startY + 12, width, height)
          : { left: width * 0.16, right: width * 0.84 };
        list.push({
          type: typeKey,
          x: b.left + 16 + Math.random() * Math.max(20, (b.right - b.left) - 32),
          y: startY,
          vx: 0,
          vy: sector === 'detroit' ? 2.5 : 2.1
        });
      }
    }

    ctx.save();
    for (let i = list.length - 1; i >= 0; i--) {
      const orb = list[i];
      if (sector === 'detroit' && !isHorizontal) {
        const progress = Math.max(0, Math.min(1, (orb.y - height * 0.22) / Math.max(1, height * 0.78)));
        orb.y += orb.vy * (0.7 + progress * 1.1) * state.turboMultiplier;
        orb.x = clampToRoadX(orb.x, orb.y, width, height, 18);
      } else {
        orb.x += orb.vx;
        orb.y += orb.vy;
      }

      if (orb.y > height + 16 || orb.x < -16) {
        list.splice(i, 1);
        continue;
      }

      const spec = ORB_TYPES[orb.type] || ORB_TYPES.marrow;
      const pulse = 0.88 + 0.14 * Math.sin(now * 0.015 + i);

      ctx.fillStyle = spec.glow;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, 11 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = spec.color;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, 5.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(orb.x - 1.5, orb.y - 1.5, 1.8, 0, Math.PI * 2);
      ctx.fill();

      if (Math.hypot(orb.x - px, orb.y - py) < 34) {
        list.splice(i, 1);
        addSparks(orb.x, orb.y, spec.color, 10);
        if (orb.type === 'marrow') {
          awardPoints(250, 14);
          addPopup(px, py - 24, '+250 MARROW & 14T ORE!', spec.color);
        } else if (orb.type === 'hull') {
          applyHullHeal(18);
          awardPoints(90, 4);
          addPopup(px, py - 24, '+18% HULL RESTORED!', spec.color);
        } else if (orb.type === 'shield') {
          if (sector === 'wakan') {
            equalizeWakanHullPressure('PRESSURE & SONAR SYNC +150');
          } else if (sector === 'fleet') {
            state.trinityBeamUntil = Math.max(state.trinityBeamUntil, now + 2600);
            awardPoints(120, 6);
            addPopup(px, py - 24, 'TRI-BEAM & SHIELD CHARGED!', spec.color);
          } else {
            activateKineticDome(4500);
            awardPoints(110, 5);
            addPopup(px, py - 24, 'KINETIC DOME CHARGED!', spec.color);
          }
        } else if (orb.type === 'nano') {
          applyHullHeal(10);
          state.threatsActive = true;
          state.squadDeployedAt = now;
          state.wakanHydroPumps.forEach(function (p) { p.sabotaged = false; });
          awardPoints(140, 8);
          addPopup(px, py - 24, 'NANOBOT SQUAD & REPAIR!', spec.color);
        }
      }
    }
    ctx.restore();
  }

  // ============================================================================
  // 1. DETROIT '313: WEATHER/TIME CYCLE, WET STREET, RED EDGE PODS & CLASSIC PLAY
  // ============================================================================

  function detectActiveThreats(opts) {
    const o = opts || {};
    if (typeof o.hasThreats === 'boolean') return o.hasThreats;
    if (typeof o.threatCount === 'number') return o.threatCount > 0;
    if (Array.isArray(o.enemies)) return o.enemies.length > 0;
    if (typeof o.pursuitLeft === 'number') return o.pursuitLeft > 0;

    try {
      const txt = document.body ? document.body.innerText || '' : '';
      const m = txt.match(/Pursuit\s*Left:\s*(\d+)/i);
      if (m) return parseInt(m[1], 10) > 0;
    } catch (_) {}
    return false;
  }

  function resolveLiveCarPosition(width, height, playerRect) {
    const isSide = state.perspective === 'side-scroll';
    const baseY = height * CONFIG.detroit.carBaselineYRatio;
    const targetY = isSide ? height * state.sideScrollLaneYRatio : baseY;
    let px = typeof state.currentCarX === 'number' ? state.currentCarX : (isSide ? width * 0.26 : width * 0.5);
    let py = typeof state.currentCarY === 'number' ? state.currentCarY : targetY;

    if (playerRect && typeof playerRect.x === 'number' && typeof playerRect.w === 'number') {
      const candX = playerRect.x + playerRect.w * 0.5;
      if (candX > 24 && candX < width - 24 && Math.abs(candX - px) > 36) px = candX;
    }

    if (isSide) {
      py += (targetY - py) * 0.35;
      if (Math.abs(targetY - py) < 0.6) py = targetY;
    } else {
      py += (baseY - py) * 0.35;
      if (Math.abs(baseY - py) < 0.6) py = baseY;
      px = clampToRoadX(px, py, width, height, 28);
    }

    state.currentCarX = px;
    state.currentCarY = py;
    return { x: px, y: py };
  }

  function isZokitoRescueActive(now) {
    return state.carWrecked && (now < state.ridingMotorcycleUntil || now < state.zokitoRescueGraceUntil);
  }

  function launchRearCarDetonation(px, py, width, height, now) {
    state.rearDetonationActive = true;
    state.rearDetonationStartAt = now;
    state.rearDetonationX = clampToRoadX(px, Math.min(height * 0.90, py + 26), width, height, 24);
    state.rearDetonationY = Math.min(height * 0.90, py + 24);
    addSparks(state.rearDetonationX, state.rearDetonationY, '#fb923c', 22);
    addSparks(state.rearDetonationX, state.rearDetonationY, '#38bdf8', 14);
    addPopup(state.rearDetonationX, state.rearDetonationY - 14, '💥 313 REAR BLAST — DROIDS WIPED!', '#fb923c');
    awardPoints(200, 10);
  }

  function triggerZokitoRescueAssist(px, py, width, height, now) {
    if (now - state.lastZokitoRescueAt < 5000) return;
    state.lastZokitoRescueAt = now;
    state.zokitoRescueGraceUntil = now + 6000;
    state.domeUntil = Math.max(state.domeUntil, now + 6000);
    state.threatsActive = true;
    state.squadDeployedAt = now;
    applyHullHeal(22);
    launchRearCarDetonation(px, py, width, height, now);
    addPopup(px, py - 24, '🚀 ZOKITO & CYCLE RESCUE COVER!', '#38bdf8');
  }

  function checkCarBlowUpAndMotorcyclePickup(px, py, width, height, now) {
    if (state.activeSector !== 'detroit') return;
    const bodyTxt = document.body ? document.body.innerText || '' : '';
    const hullMatch = bodyTxt.match(/Hull:\s*(\d+)%/i);
    const hullNow = hullMatch ? parseInt(hullMatch[1], 10) : null;
    const wrecked = bodyTxt.toUpperCase().indexOf('INTERCEPTOR DESTROYED') !== -1 || (hullNow !== null && hullNow <= 0);

    if (wrecked) {
      if (!state.carWrecked) {
        launchRearCarDetonation(px, py, width, height, now);
        addPopup(px, py - 22, '🚀 ZOKITO EXTRACTION — SWITCHING RIG!', '#facc15');
      }
      state.carWrecked = true;
      state.domeUntil = Math.max(state.domeUntil, now + 6000);
      if (now >= state.ridingMotorcycleUntil) {
        state.ridingMotorcycleUntil = now + 15000;
        state.rescueMountType = state.preferredRig === 'cycle' ? 'cycle' : 'zokito';
      }
      state.lastHullValue = 0;
    } else if (hullNow !== null && hullNow > 0) {
      if (hullNow <= 15 && state.lastHullValue > 15) {
        triggerZokitoRescueAssist(px, py, width, height, now);
      }
      if (state.carWrecked) {
        state.carWrecked = false;
        state.ridingMotorcycleUntil = 0;
        state.zokitoRescueGraceUntil = 0;
        state.rearDetonationActive = false;
      }
      state.lastHullValue = hullNow;
    }
  }

  function draw26691EdgeSilhouettes(ctx, width, height, horizonY) {
    const scroll = state.roadScrollPx % 52;
    ctx.save();

    // Repeating red outer border pods marching along both angled rails (center kept completely clear)
    for (let i = 0; i < 8; i++) {
      const rawT = ((i / 8) + scroll / 52) % 1;
      const t = Math.pow(rawT, 1.32);
      const y = horizonY + (height - horizonY) * t;
      const b = getRoadBoundsAtY(y, width, height);
      const podW = 10 + t * 22;
      const podH = 14 + t * 28;
      const alpha = 0.28 + t * 0.55;

      const lx = Math.max(2, b.left - podW * 0.65);
      ctx.fillStyle = 'rgba(127, 29, 29, ' + alpha.toFixed(2) + ')';
      ctx.strokeStyle = 'rgba(239, 68, 68, ' + Math.min(0.95, alpha + 0.15).toFixed(2) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(lx, y - podH * 0.5, podW, podH, 5);
      ctx.fill();
      ctx.stroke();

      const rx = Math.min(width - podW - 2, b.right - podW * 0.35);
      ctx.beginPath();
      ctx.roundRect(rx, y - podH * 0.5, podW, podH, 5);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawSkyAndRainWeather(ctx, width, height, horizonY, weather) {
    ctx.save();

    // Dynamic Sky Gradient (Midnight -> Dawn -> Daylight -> Dusk Storm)
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 8);
    skyGrad.addColorStop(0, weather.skyTop);
    skyGrad.addColorStop(1, weather.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, horizonY + 8);

    // Stars at night/dawn/dusk
    if (weather.stars > 0.05) {
      ctx.fillStyle = 'rgba(248, 250, 252, ' + (weather.stars * 0.85).toFixed(2) + ')';
      for (let s = 0; s < 18; s++) {
        const sx = ((s * 67 + 19) % Math.max(1, width - 12)) + 6;
        const sy = ((s * 29 + 7) % Math.max(1, Math.floor(horizonY * 0.72))) + 4;
        ctx.fillRect(sx, sy, (s % 3 === 0) ? 2 : 1.3, (s % 3 === 0) ? 2 : 1.3);
      }
    }

    // Subtle Ambassador Bridge / Detroit skyline silhouette on the horizon
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.6;
    [width * 0.28, width * 0.72].forEach(function (tx) {
      ctx.beginPath();
      ctx.moveTo(tx - 4, horizonY);
      ctx.lineTo(tx - 2, horizonY - 22);
      ctx.moveTo(tx + 4, horizonY);
      ctx.lineTo(tx + 2, horizonY - 22);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(width * 0.14, horizonY - 4);
    ctx.quadraticCurveTo(width * 0.28, horizonY - 18, width * 0.50, horizonY - 6);
    ctx.quadraticCurveTo(width * 0.72, horizonY - 18, width * 0.86, horizonY - 4);
    ctx.stroke();

    // Weather badge in top-right corner
    ctx.font = '800 8px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.78)';
    ctx.fillText(weather.name, width - 8, 13);

    ctx.restore();
  }

  function renderRainOverlay(ctx, width, height, weather) {
    if (weather.rain <= 0.05) return;
    if (state.rainDrops.length < 28) {
      for (let i = state.rainDrops.length; i < 28; i++) {
        state.rainDrops.push({
          x: Math.random() * width,
          y: Math.random() * height,
          len: 8 + Math.random() * 10,
          vy: 7 + Math.random() * 5
        });
      }
    }
    ctx.save();
    ctx.strokeStyle = 'rgba(186, 230, 253, ' + (weather.rain * 0.38).toFixed(2) + ')';
    ctx.lineWidth = 1.1;
    state.rainDrops.forEach(function (d) {
      d.x -= 1.2;
      d.y += d.vy * state.turboMultiplier;
      if (d.y > height) { d.y = -12; d.x = Math.random() * width; }
      if (d.x < 0) d.x += width;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 1.5, d.y + d.len);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawCleanWoodwardStreet(ctx, width, height, now, weather) {
    const horizonY = height * 0.22;
    const isBoosting = state.turboMultiplier > 1.25;
    const topLeft = width * 0.34;
    const topRight = width * 0.66;
    const botLeft = width * 0.08;
    const botRight = width * 0.92;

    ctx.save();

    // Lower roadside backdrop synced with weather
    const sideGrad = ctx.createLinearGradient(0, horizonY, 0, height);
    sideGrad.addColorStop(0, weather.skyBot);
    sideGrad.addColorStop(0.25, '#081122');
    sideGrad.addColorStop(1, '#050b16');
    ctx.fillStyle = sideGrad;
    ctx.fillRect(0, horizonY, width, height - horizonY);

    // Sky & bridge horizon above road
    drawSkyAndRainWeather(ctx, width, height, horizonY, weather);

    // Wet-street asphalt corridor polygon
    const roadGrad = ctx.createLinearGradient(0, horizonY, 0, height);
    roadGrad.addColorStop(0, weather.roadTop);
    roadGrad.addColorStop(1, weather.roadBot);
    ctx.fillStyle = roadGrad;
    ctx.beginPath();
    ctx.moveTo(topLeft, horizonY);
    ctx.lineTo(topRight, horizonY);
    ctx.lineTo(botRight, height);
    ctx.lineTo(botLeft, height);
    ctx.closePath();
    ctx.fill();

    // Wet-street reflection shimmer lines on the pavement
    ctx.strokeStyle = 'rgba(125, 211, 252, ' + weather.sheen.toFixed(2) + ')';
    ctx.lineWidth = 1.4;
    for (let r = 0; r < 6; r++) {
      const rawT = ((r / 6) + (state.roadScrollPx % 48) / 48) % 1;
      const t = Math.pow(rawT, 1.35);
      const ry = horizonY + (height - horizonY) * t;
      const rb = getRoadBoundsAtY(ry, width, height);
      const span = rb.right - rb.left;
      ctx.beginPath();
      ctx.moveTo(rb.left + span * 0.14, ry);
      ctx.lineTo(rb.left + span * 0.34, ry);
      ctx.moveTo(rb.right - span * 0.34, ry);
      ctx.lineTo(rb.right - span * 0.14, ry);
      ctx.stroke();
    }

    // Red outer border pods along both rails (center kept completely clear)
    draw26691EdgeSilhouettes(ctx, width, height, horizonY);

    // Crisp gold road borders
    ctx.strokeStyle = isBoosting ? '#38bdf8' : '#d97706';
    ctx.lineWidth = isBoosting ? 2.6 : 1.9;
    ctx.beginPath();
    ctx.moveTo(topLeft, horizonY);
    ctx.lineTo(botLeft, height);
    ctx.moveTo(topRight, horizonY);
    ctx.lineTo(botRight, height);
    ctx.stroke();

    // Lane dividers
    [-0.25, 0.25].forEach(function (offset) {
      for (let seg = 0; seg < 6; seg++) {
        const rawT = ((seg / 6) + (state.roadScrollPx % 60) / 60) % 1;
        const t1 = Math.pow(rawT, 1.45);
        const t2 = Math.min(1, Math.pow(rawT + 0.09, 1.45));
        const y1 = horizonY + (height - horizonY) * t1;
        const y2 = horizonY + (height - horizonY) * t2;
        const b1 = getRoadBoundsAtY(y1, width, height);
        const b2 = getRoadBoundsAtY(y2, width, height);
        const c1 = width * 0.5 + offset * (b1.right - b1.left);
        const c2 = width * 0.5 + offset * (b2.right - b2.left);

        ctx.strokeStyle = isBoosting ? 'rgba(125, 211, 252, 0.78)' : 'rgba(250, 204, 21, 0.45)';
        ctx.lineWidth = 1.1 + t2 * 2.0;
        ctx.beginPath();
        ctx.moveTo(c1, y1);
        ctx.lineTo(c2, y2);
        ctx.stroke();
      }
    });

    if (isBoosting) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 2;
      for (let s = 0; s < 10; s++) {
        const sx = s < 5 ? 6 + s * 8 : width - 6 - (s - 5) * 8;
        const sy = ((now * 0.65 + s * 47) % height);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, Math.min(height, sy + 28));
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawExpandedBridgeFreeway(ctx, width, height, now, weather) {
    const horizonY = height * CONFIG.detroit.bridgeHorizonRatio;
    const roadTop = height * CONFIG.detroit.bridgeRoadTopRatio;
    const roadBot = height * CONFIG.detroit.bridgeRoadBotRatio;
    const roadScroll = state.roadScrollPx % 120;

    ctx.save();
    drawSkyAndRainWeather(ctx, width, height, horizonY, weather);

    [width * 0.30, width * 0.70].forEach(function (tx) {
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(tx - 5, roadTop);
      ctx.lineTo(tx - 3, 8);
      ctx.moveTo(tx + 5, roadTop);
      ctx.lineTo(tx + 3, 8);
      ctx.stroke();
    });

    ctx.fillStyle = '#0369a1';
    ctx.fillRect(0, horizonY, width, roadTop - horizonY);

    ctx.fillStyle = weather.roadBot;
    ctx.fillRect(0, roadTop, width, height - roadTop);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, roadTop);
    ctx.lineTo(width, roadTop);
    ctx.moveTo(0, roadBot);
    ctx.lineTo(width, roadBot);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(250, 204, 21, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([20, 14]);
    ctx.lineDashOffset = roadScroll;
    [0.425, 0.555, 0.685, 0.815].forEach(function (ratio) {
      const y = height * ratio;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawVectorMuscleInterceptor(ctx, strokeCol) {
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = strokeCol || '#38bdf8';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.roundRect(-13, -24, 26, 48, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.roundRect(-9, -9, 18, 13, 3);
    ctx.fill();

    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-4, -22);
    ctx.lineTo(-4, -10);
    ctx.moveTo(4, -22);
    ctx.lineTo(4, -10);
    ctx.stroke();

    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(-10, -24, 5, 2.5);
    ctx.fillRect(5, -24, 5, 2.5);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-10, 21.5, 6, 2.5);
    ctx.fillRect(4, 21.5, 6, 2.5);
  }

  function drawGroundedSprite(ctx, img, cx, cy, scale, isSideScroll, maxW, maxH, tierNum, fallbackColor, hoverLift) {
    const suspensionBob = hoverLift ? Math.sin(state.helixPhase * 2.2) * 2.5 : Math.sin(state.helixPhase * 3.0) * 1.1;
    const glowSpec = TIER_UNDERGLOW[tierNum] || TIER_UNDERGLOW[1];

    ctx.save();
    ctx.translate(cx, cy + (hoverLift ? 8 : 3));
    ctx.scale(scale, scale);
    if (isSideScroll) ctx.rotate(Math.PI / 2);

    ctx.fillStyle = 'rgba(2, 6, 23, 0.62)';
    ctx.beginPath();
    ctx.ellipse(0, 4, hoverLift ? 23 : 20, hoverLift ? 15 : 28, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = glowSpec.core;
    ctx.strokeStyle = glowSpec.ring;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 2, hoverLift ? 20 : 17, hoverLift ? 12 : 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(cx, cy - (hoverLift || 0) + suspensionBob);
    ctx.scale(scale, scale);
    if (isSideScroll) ctx.rotate(Math.PI / 2);

    if (isSpriteReady(img)) {
      drawSpriteFitted(ctx, img, 0, 0, maxW || 52, maxH || 66);
    } else {
      drawVectorMuscleInterceptor(ctx, fallbackColor || glowSpec.ring);
    }
    ctx.restore();
  }

  function drawActiveVehicle(ctx, px, py, isSideScroll, rescueActive) {
    const useCycle = rescueActive ? state.rescueMountType === 'cycle' : state.preferredRig === 'cycle';
    const img = rescueActive
      ? (state.rescueMountType === 'zokito' ? state.sprites.zokitoInterceptor : state.sprites.marcusCycleHelix)
      : (useCycle ? state.sprites.marcusCycleHelix : state.sprites.marcusCarHelix);

    const scale = isSideScroll
      ? CONFIG.detroit.sideScrollScale
      : getRoadBoundsAtY(py, ctx.canvas.width, ctx.canvas.height).scale * CONFIG.detroit.topDownScale;

    drawGroundedSprite(
      ctx,
      img,
      px,
      py,
      scale,
      isSideScroll,
      rescueActive ? 54 : 54,
      rescueActive ? 66 : 68,
      getSectorTier('detroit'),
      rescueActive ? '#facc15' : '#38bdf8',
      rescueActive && state.rescueMountType === 'zokito' ? 4 : 0
    );
  }

  function stepAndRenderSyndicatePursuit(ctx, width, height, px, py, isSideScroll, now) {
    if (state.nightCruiseMode) return;
    const spawnGap = Math.max(1350, 2400 - state.detroitLap * 65);
    if (now - state.lastEnemySpawnAt > spawnGap && state.syndicateCars.length < 3) {
      state.lastEnemySpawnAt = now;
      if (isSideScroll) {
        const lanes = CONFIG.detroit.sideScrollLanes;
        const laneY = height * lanes[Math.floor(Math.random() * lanes.length)];
        state.syndicateCars.push({ x: width + 24, y: laneY, hp: 2 });
      } else {
        const startY = height * 0.25;
        const b = getRoadBoundsAtY(startY + 12, width, height);
        const laneSlots = [-0.28, 0, 0.28];
        const slot = laneSlots[Math.floor(Math.random() * laneSlots.length)];
        state.syndicateCars.push({
          x: width * 0.5 + slot * (b.right - b.left),
          y: startY,
          hp: 2
        });
      }
    }

    const firingNow = now < state.playerShotUntil || (now % 1500 < 240);

    for (let i = state.syndicateCars.length - 1; i >= 0; i--) {
      const sc = state.syndicateCars[i];
      let scale = 1.25;
      if (isSideScroll) {
        sc.x -= 2.8 * state.turboMultiplier;
      } else {
        const b = getRoadBoundsAtY(sc.y, width, height);
        scale = Math.max(0.65, b.scale * 1.28);
        sc.y += (1.7 + b.t * 2.1) * state.turboMultiplier;
        sc.x = clampToRoadX(sc.x, sc.y, width, height, 24);
      }

      if (sc.y > height + 36 || sc.x < -36) {
        state.syndicateCars.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(sc.x, sc.y);
      ctx.scale(scale, scale);
      if (isSideScroll) ctx.rotate(Math.PI / 2);

      ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 16, 23, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#18181b';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.roundRect(-11, -20, 22, 40, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-8, 17, 5, 2.5);
      ctx.fillRect(3, 17, 5, 2.5);
      ctx.restore();

      if (firingNow && now - state.lastEnemyHitAt > 260) {
        const aligned = isSideScroll ? Math.abs(sc.y - py) < 28 : Math.abs(sc.x - px) < 34;
        if (aligned) {
          state.lastEnemyHitAt = now;
          sc.hp -= 1;
          addSparks(sc.x, sc.y, '#38bdf8', 7);
          if (sc.hp <= 0) {
            state.syndicateCars.splice(i, 1);
            addSparks(sc.x, sc.y, '#fb923c', 16);
            awardPoints(125, 6);
            addPopup(sc.x, sc.y - 12, '+125 PURSUIT INTERCEPTED!', '#facc15');
            continue;
          }
        }
      }

      if (Math.hypot(sc.x - px, sc.y - py) < 34) {
        state.syndicateCars.splice(i, 1);
        addSparks(sc.x, sc.y, '#fb923c', 14);
        if (now < state.domeUntil || state.turboMultiplier > 1.3) {
          awardPoints(110, 5);
          addPopup(px, py - 24, '⚡ SHIELD SMASH +110!', '#38bdf8');
        } else {
          applyHullDamage(8);
          addPopup(px, py - 24, '⚠ SYNDICATE IMPACT -8% HULL', '#f87171');
        }
      }
    }
  }

  function renderWingmenAndFireSupport(ctx, width, height, px, py, isSideScroll, now) {
    if (!state.threatsActive) return;

    const horizonY = isSideScroll ? height * CONFIG.detroit.bridgeRoadTopRatio : height * 0.22;
    const b = getRoadBoundsAtY(py, width, height);
    const wingScale = isSideScroll ? 1.15 : Math.max(0.62, b.scale * 0.88);
    const detroitTier = getSectorTier('detroit');

    const cycleX = isSideScroll
      ? Math.max(28, px - 36)
      : clampToRoadX(b.left + (b.right - b.left) * 0.20, py - 14, width, height, 18);
    const cycleY = isSideScroll ? Math.max(horizonY + 18, py - 34) : py - 12;

    const zokitoX = isSideScroll
      ? Math.max(28, px - 20)
      : clampToRoadX(b.right - (b.right - b.left) * 0.20, py - 22, width, height, 18);
    const zokitoY = isSideScroll ? Math.min(height - 24, py + 34) : py - 20;

    if (!isSideScroll || Math.abs(cycleY - py) > 14) {
      drawGroundedSprite(
        ctx,
        state.sprites.marcusCycleHelix,
        cycleX,
        cycleY,
        wingScale,
        isSideScroll,
        36,
        46,
        detroitTier,
        '#38bdf8',
        0
      );
    }

    drawGroundedSprite(
      ctx,
      state.sprites.zokitoInterceptor,
      zokitoX,
      zokitoY,
      wingScale,
      isSideScroll,
      40,
      48,
      detroitTier,
      '#facc15',
      5
    );

    if (now - state.lastWingmanShotAt > 1150) {
      state.lastWingmanShotAt = now;
      if (Math.random() < 0.45) {
        addSparks(cycleX, cycleY - 18, '#38bdf8', 4);
        addSparks(zokitoX, zokitoY - 22, '#facc15', 4);
      }
    }

    const firingActive = now < state.playerShotUntil || (now % 1500 < 240);
    if (firingActive) {
      const target = state.syndicateCars[0];
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.90)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      if (isSideScroll) {
        const tx = target ? target.x : width - 16;
        const ty = target ? target.y : py - 6;
        ctx.moveTo(px + 22, py - 6);
        ctx.lineTo(tx, ty);
        ctx.moveTo(cycleX + 18, cycleY);
        ctx.lineTo(tx, ty);
      } else {
        const tx = target ? target.x : width * 0.5;
        const ty = target ? target.y : horizonY + 14;
        ctx.moveTo(px - 10, py - 24);
        ctx.lineTo(tx - 6, ty);
        ctx.moveTo(px + 10, py - 24);
        ctx.lineTo(tx + 6, ty);
        ctx.moveTo(zokitoX, zokitoY - 18);
        ctx.lineTo(tx, ty);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  function renderRearCarDetonation(ctx, now) {
    if (!state.rearDetonationActive || state.rearDetonationX === null || state.rearDetonationY === null) return;
    const elapsed = now - state.rearDetonationStartAt;
    if (elapsed > 1500) {
      state.rearDetonationActive = false;
      return;
    }
    const progress = elapsed / 1500;
    const r = 10 + progress * 46;
    const alpha = Math.max(0, 1 - progress);

    ctx.save();
    ctx.globalAlpha = alpha;
    const grad = ctx.createRadialGradient(state.rearDetonationX, state.rearDetonationY, 2, state.rearDetonationX, state.rearDetonationY, r);
    grad.addColorStop(0, '#fef08a');
    grad.addColorStop(0.5, '#fb923c');
    grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(state.rearDetonationX, state.rearDetonationY, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderDetroitLayer(ctx, width, height, playerRect, now, opts) {
    preloadCampaignSprites();
    syncFleetButtonLabels(false);
    unstickDetroitCountdownIfStalled(now);

    if (now >= state.turboUntil) state.turboMultiplier = 1.0;

    const threatsNow = detectActiveThreats(opts);
    if (threatsNow && !state.threatsActive) {
      state.squadDeployedAt = now;
      addPopup(width * 0.5, height * 0.34, '🛡 CYCLE & ZOKITO ASSIST ONLINE!', '#38bdf8');
    }
    state.threatsActive = threatsNow;

    const stepScroll = (state.nightCruiseMode ? 2.2 : 4.2) * state.turboMultiplier;
    state.roadScrollPx += stepScroll;
    state.detroitMeters += stepScroll * 0.85;

    const weather = getBlendedWeather(now);
    const isSideScroll = getDetroitStageMode(state.detroitLap) === 'freeway';
    state.perspective = isSideScroll ? 'side-scroll' : 'top-down';

    if (isSideScroll) drawExpandedBridgeFreeway(ctx, width, height, now, weather);
    else drawCleanWoodwardStreet(ctx, width, height, now, weather);

    const carPos = resolveLiveCarPosition(width, height, playerRect);
    const px = carPos.x;
    const py = carPos.y;

    checkCarBlowUpAndMotorcyclePickup(px, py, width, height, now);
    const rescueActive = isZokitoRescueActive(now);

    stepAndRenderSectorOrbs(ctx, 'detroit', width, height, px, py, now);
    stepAndRenderSyndicatePursuit(ctx, width, height, px, py, isSideScroll, now);
    renderWingmenAndFireSupport(ctx, width, height, px, py, isSideScroll, now);

    if (!state.carWrecked || rescueActive) {
      drawActiveVehicle(ctx, px, py, isSideScroll, rescueActive);
    }

    renderRearCarDetonation(ctx, now);

    if (now < state.domeUntil) {
      const r = 44 * (0.94 + 0.06 * Math.sin(now * 0.022));
      ctx.save();
      ctx.strokeStyle = rescueActive ? '#facc15' : '#38bdf8';
      ctx.fillStyle = rescueActive ? 'rgba(250, 204, 21, 0.16)' : 'rgba(56, 189, 248, 0.15)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(px, py - (rescueActive && state.rescueMountType === 'zokito' ? 4 : 0), r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    renderRainOverlay(ctx, width, height, weather);
    stepAndDrawEffects(ctx);
  }

  // ============================================================================
  // 2. WAKAND TRENCH (STORM TITAN): CLEAR SHALLOWS-TO-DEEP, BOROS RIGS & PUMPS
  // ============================================================================

  function equalizeWakanHullPressure(reasonLabel) {
    const prev = state.hullPressure;
    state.hullPressure += (50 - state.hullPressure) * 0.72;
    if (Math.abs(50 - state.hullPressure) < 3) state.hullPressure = 50;
    state.sonarPulseActive = true;
    state.sonarPulseRadius = 16;
    state.wakanHydroPumps.forEach(function (p) { p.sabotaged = false; });

    const c = document.getElementById('subCanvas') || document.querySelector('canvas');
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 260;
    if (Math.abs(prev - 50) > 14) {
      awardPoints(150, 8);
      addPopup(w * 0.5, h * 0.56, reasonLabel || 'STORM BALLAST EQUALIZED +150', '#38bdf8');
    } else {
      addPopup(w * 0.5, h * 0.56, 'SONAR & HYDRO GRID STABILIZED', '#7dd3fc');
    }
  }

  function renderWakanLayer(ctx, width, height, playerRect, now) {
    preloadCampaignSprites();
    syncFleetButtonLabels(false);

    if (state.wakanBubbles.length < 14) {
      for (let i = state.wakanBubbles.length; i < 14; i++) {
        state.wakanBubbles.push({
          x: 24 + Math.random() * (width - 48),
          y: Math.random() * height,
          r: 1.2 + Math.random() * 2.0,
          vy: 1.1 + Math.random() * 1.5
        });
      }
    }
    if (state.wakanHydroPumps.length < 2) {
      state.wakanHydroPumps = [
        { side: 'left', y: height * 0.36, sabotaged: true },
        { side: 'right', y: height * 0.64, sabotaged: false }
      ];
    }
    if (state.wakanDrillRigs.length < 3) {
      state.wakanDrillRigs = [
        { x: width * 0.24, y: height - 20, active: true },
        { x: width * 0.50, y: height - 18, active: true },
        { x: width * 0.76, y: height - 20, active: true }
      ];
    }

    const wave = Math.max(1, Math.min(CONFIG.wakan.totalWaves, state.wakanWave));
    const progress = (wave - 1) / (CONFIG.wakan.totalWaves - 1);
    const targetDepth = Math.round(200 + progress * (CONFIG.wakan.maxDepthMeters - 200));
    state.wakanDepthMeters += (targetDepth - state.wakanDepthMeters) * 0.08;

    const subX = (playerRect && typeof playerRect.x === 'number') ? playerRect.x + (playerRect.w || 36) * 0.5 : width * 0.5;
    const subY = (playerRect && typeof playerRect.y === 'number') ? playerRect.y + (playerRect.h || 36) * 0.5 : height * 0.62;

    if (now - state.lastPressureTickAt > 240) {
      state.lastPressureTickAt = now;
      state.hullPressure = Math.min(100, Math.max(0, state.hullPressure + (0.16 + progress * 0.52)));
    }

    const isCriticalPressure = state.hullPressure >= 88 || state.hullPressure <= 12;
    if (isCriticalPressure && now - state.lastPressureStressDmgAt > 2800) {
      state.lastPressureStressDmgAt = now;
      applyHullDamage(4);
      addPopup(subX, subY - 22, '⚠ TRENCH PRESSURE — EQUALIZE!', '#f87171');
    }

    ctx.save();
    if (progress >= 0.32) {
      ctx.fillStyle = 'rgba(2, 12, 27, ' + Math.min(0.62, 0.12 + (progress - 0.32) * 0.68).toFixed(2) + ')';
      ctx.fillRect(0, 0, width, height);
    }

    state.wakanDrillRigs.forEach(function (rig, idx) {
      const pulse = 0.75 + 0.25 * Math.sin(now * 0.01 + idx);
      ctx.fillStyle = 'rgba(239, 68, 68, ' + (0.24 * pulse).toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(rig.x, rig.y - 6, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 1.5;
      ctx.fillRect(rig.x - 10, rig.y - 12, 20, 12);
      ctx.strokeRect(rig.x - 10, rig.y - 12, 20, 12);
    });

    state.wakanHydroPumps.forEach(function (pump) {
      const px = pump.side === 'left' ? 16 : width - 16;
      ctx.fillStyle = pump.sabotaged ? 'rgba(248, 113, 113, 0.85)' : 'rgba(56, 189, 248, 0.85)';
      ctx.beginPath();
      ctx.arc(px, pump.y, 7, 0, Math.PI * 2);
      ctx.fill();
    });

    const wakanGlow = TIER_UNDERGLOW[getSectorTier('wakan')] || TIER_UNDERGLOW[1];
    ctx.fillStyle = wakanGlow.core;
    ctx.beginPath();
    ctx.ellipse(subX, subY + 8, 30, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
    state.wakanBubbles.forEach(function (b) {
      b.y -= b.vy;
      if (b.y < -8) { b.y = height + 8; b.x = 24 + Math.random() * (width - 48); }
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });

    if (progress >= 0.28) {
      const coneGrad = ctx.createLinearGradient(subX, subY - 10, subX, Math.max(12, subY - 125));
      coneGrad.addColorStop(0, 'rgba(125, 211, 252, 0.34)');
      coneGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(subX - 10, subY - 12);
      ctx.lineTo(subX + 10, subY - 12);
      ctx.lineTo(subX + 54, Math.max(12, subY - 125));
      ctx.lineTo(subX - 54, Math.max(12, subY - 125));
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

    const zoneName = progress < 0.32 ? 'CLEAR STORM SHALLOWS' : (progress < 0.70 ? 'WAKAND TRENCH' : 'ABYSSAL CORE');
    const barW = 104;
    const barH = 6;
    const barX = width - barW - 10;
    const barY = 10;

    ctx.fillStyle = 'rgba(9, 13, 22, 0.72)';
    ctx.fillRect(6, 5, width - 12, 18);
    ctx.font = '800 8.5px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText(Math.round(state.wakanDepthMeters) + 'M • ' + zoneName, 10, 17);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = 'rgba(34, 197, 94, 0.45)';
    ctx.fillRect(barX + barW * 0.30, barY, barW * 0.40, barH);
    ctx.fillStyle = (state.hullPressure > 70 || state.hullPressure < 30) ? '#f87171' : '#facc15';
    ctx.fillRect(barX + (state.hullPressure / 100) * barW - 2, barY - 2, 4, barH + 4);
    ctx.restore();

    stepAndRenderSectorOrbs(ctx, 'wakan', width, height, subX, subY, now);
    stepAndDrawEffects(ctx);
  }

  // ============================================================================
  // 3. AMINA ZAZZAU & STARFLEET: SISTERS TRI-BEAM & CRIPPLED FLAGSHIP FALL-OUT
  // ============================================================================

  function triggerCrippledFlagshipFall(originX, originY, isSideScroll, now) {
    if (state.crippledFlagship && state.crippledFlagship.active) return;
    state.crippledFlagship = {
      active: true,
      startedAt: now,
      x: originX,
      y: isSideScroll ? originY : 44,
      vx: isSideScroll ? -0.45 : (Math.random() > 0.5 ? 0.55 : -0.55),
      vy: 0.75,
      angle: 0,
      spin: (Math.random() > 0.5 ? 1 : -1) * 0.022,
      lastSparkAt: 0
    };
    awardPoints(450, 25);
    addPopup(originX, isSideScroll ? originY - 18 : 66, '💥 FLAGSHIP CRIPPLED — FALLING OUT OF ORBIT!', '#fb923c');
  }

  function renderCrippledFlagshipFallout(ctx, width, height, now) {
    const ship = state.crippledFlagship;
    if (!ship || !ship.active) return;

    ship.x += ship.vx;
    ship.y += ship.vy;
    ship.vy += 0.032;
    ship.angle += ship.spin;

    if (now - ship.lastSparkAt > 110) {
      ship.lastSparkAt = now;
      addSmoke(ship.x, ship.y, 2);
      addSparks(ship.x, ship.y, Math.random() > 0.5 ? '#fb923c' : '#fde047', 5);
    }

    if (ship.y > height + 44) {
      ship.active = false;
      addSparks(Math.max(30, Math.min(width - 30, ship.x)), height - 12, '#facc15', 16);
      return;
    }

    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle);

    ctx.fillStyle = '#1c1917';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(24, 6);
    ctx.lineTo(14, 22);
    ctx.lineTo(-14, 22);
    ctx.lineTo(-24, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(-6, 4, 4.5, 0, Math.PI * 2);
    ctx.arc(8, -4, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderUnitedBloodlineBeam(ctx, shipPositions, width, height, now) {
    const ts = now || Date.now();
    const w = width || (ctx.canvas && ctx.canvas.width) || 360;
    const h = height || (ctx.canvas && ctx.canvas.height) || 260;
    const isSideScroll = state.perspective === 'side-scroll';
    syncFleetButtonLabels(isSideScroll);

    const originX = isSideScroll
      ? Math.max(36, w * 0.18)
      : Math.max(24, Math.min(w - 24, w * 0.50 + state.fleetBankOffsetPx));
    const originY = isSideScroll ? h * state.fleetSideLaneYRatio : h * 0.72;

    const fleetGlow = TIER_UNDERGLOW[getSectorTier('fleet')] || TIER_UNDERGLOW[1];
    ctx.save();
    ctx.fillStyle = fleetGlow.core;
    ctx.beginPath();
    ctx.arc(originX, originY + 4, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    renderCrippledFlagshipFallout(ctx, w, h, ts);
    stepAndRenderSectorOrbs(ctx, 'fleet', w, h, originX, originY, ts);

    if (ts >= state.trinityBeamUntil) {
      state.fleetSurgeAccumMs = 0;
      return;
    }

    state.helixPhase += 0.22;
    state.fleetSurgeAccumMs += 16;

    const wingA = isSideScroll ? { x: originX - 8, y: originY - 28 } : { x: originX - 34, y: originY + 12 };
    const wingB = isSideScroll ? { x: originX - 8, y: originY + 28 } : { x: originX + 34, y: originY + 12 };
    const targetX = isSideScroll ? w - 34 : originX;
    const targetY = isSideScroll ? originY : 36;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    [
      { sx: wingA.x, sy: wingA.y, col: '#f472b6' },
      { sx: originX, sy: originY, col: '#fde047' },
      { sx: wingB.x, sy: wingB.y, col: '#38bdf8' }
    ].forEach(function (strand) {
      ctx.strokeStyle = strand.col;
      ctx.lineWidth = state.trinityBeamIsSurge ? 3.2 : 2.2;
      ctx.beginPath();
      ctx.moveTo(strand.sx, strand.sy);
      ctx.lineTo(targetX, targetY);
      ctx.stroke();
    });

    ctx.strokeStyle = 'rgba(254, 240, 138, 0.96)';
    ctx.lineWidth = state.trinityBeamIsSurge ? 7.0 : 5.0;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(targetX, targetY);
    ctx.stroke();

    ctx.fillStyle = 'rgba(251, 146, 60, 0.72)';
    ctx.beginPath();
    ctx.arc(targetX, targetY, state.trinityBeamIsSurge ? 16 : 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (ts - state.lastFleetHitAt >= 180) {
      state.lastFleetHitAt = ts;
      awardPoints(state.trinityBeamIsSurge ? 135 : 75, 6);
      addSparks(targetX, targetY, '#fde047', 6);
    }

    if (state.trinityBeamIsSurge && state.fleetSurgeAccumMs >= 950) {
      triggerCrippledFlagshipFall(targetX, targetY, isSideScroll, ts);
    }
  }

  function renderTranswarpEffect(ctx, width, height, now) {
    if (now >= state.transwarpUntil) return;
    const remain = (state.transwarpUntil - now) / 1600;
    ctx.save();
    ctx.fillStyle = 'rgba(6, 12, 28, ' + (0.48 * remain).toFixed(2) + ')';
    ctx.fillRect(0, 0, width, height);
    ctx.font = '900 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.fillText(
      state.transwarpTargetMode === 'side-scroll'
        ? '⚡ DEEP-SPACE WARP -> SIDE-BRAWLER DOGFIGHT'
        : '⚡ DEEP-SPACE WARP -> ORBITAL COMMAND',
      width * 0.5,
      height * 0.5
    );
    ctx.restore();
  }

  // ============================================================================
  // 4. INPUT BINDINGS & MAIN HOOK
  // ============================================================================

  function bindCampaignControlsOnce() {
    if (window._rflCampaignInputBound) return;
    window._rflCampaignInputBound = true;

    window.addEventListener('keydown', function (ev) {
      state.countdownStallSince = 0;
      if (ev.key === 'v' || ev.key === 'V') { togglePreferredRig(); return; }
      if (ev.key === 'm' || ev.key === 'M') { toggleNightCruiseRadio(); return; }

      if (state.activeSector === 'detroit') {
        const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
        const w = (c && c.width) || 360;
        const h = (c && c.height) || 260;
        if (state.perspective === 'side-scroll') {
          if (ev.key === 'ArrowUp' || ev.key === 'w' || ev.key === 'W') stepSideScrollLane(-1);
          else if (ev.key === 'ArrowDown' || ev.key === 's' || ev.key === 'S') stepSideScrollLane(1);
        } else if (typeof state.currentCarX === 'number') {
          if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
            state.currentCarX = clampToRoadX(state.currentCarX - 28, state.currentCarY || h * CONFIG.detroit.carBaselineYRatio, w, h, 28);
          } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
            state.currentCarX = clampToRoadX(state.currentCarX + 28, state.currentCarY || h * CONFIG.detroit.carBaselineYRatio, w, h, 28);
          }
        }
      } else if (state.activeSector === 'wakan') {
        if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') equalizeWakanHullPressure('STORM BALLAST EQUALIZED +150');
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
      state.countdownStallSince = 0;
      const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
      if (!c || ev.target !== c) return;
      const rect = c.getBoundingClientRect();
      const w = c.width || 360;
      const h = c.height || 260;
      const relX = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * w;
      const relY = (ev.clientY - rect.top) / Math.max(1, rect.height);

      state.swipeStartX = ev.clientX;
      state.swipeStartY = ev.clientY;
      state.swipeHandled = false;

      if (state.activeSector === 'detroit' && state.perspective !== 'side-scroll') {
        state.currentCarX = clampToRoadX(relX, h * CONFIG.detroit.carBaselineYRatio, w, h, 28);
      } else if (state.activeSector === 'wakan' && relY <= 0.14) {
        equalizeWakanHullPressure('TRENCH PRESSURE EQUALIZED +150');
      } else if (state.activeSector === 'detroit' && state.perspective === 'side-scroll') {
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

    document.addEventListener('pointermove', function (ev) {
      if (state.swipeStartX === null || state.swipeHandled) return;
      const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
      if (!c) return;
      const dx = ev.clientX - state.swipeStartX;
      const dy = ev.clientY - state.swipeStartY;
      if (Math.abs(dx) < 22 && Math.abs(dy) < 22) return;

      const w = c.width || 360;
      const h = c.height || 260;
      if (state.activeSector === 'detroit') {
        if (state.perspective === 'side-scroll') {
          if (Math.abs(dy) >= Math.abs(dx)) {
            stepSideScrollLane(dy < 0 ? -1 : 1);
            state.swipeHandled = true;
          }
        } else if (Math.abs(dx) >= Math.abs(dy)) {
          const curX = typeof state.currentCarX === 'number' ? state.currentCarX : w * 0.5;
          state.currentCarX = clampToRoadX(curX + (dx > 0 ? 36 : -36), h * CONFIG.detroit.carBaselineYRatio, w, h, 28);
          state.swipeStartX = ev.clientX;
        }
      }
    }, true);

    document.addEventListener('pointerup', function () {
      state.swipeStartX = null;
      state.swipeStartY = null;
      state.swipeHandled = false;
    }, true);

    document.addEventListener('click', function (ev) {
      state.countdownStallSince = 0;
      const btn = ev.target && ev.target.closest ? ev.target.closest('button,[role="button"],.btn') : null;
      if (!btn) return;
      const lbl = ((btn.textContent || '') + ' ' + (btn.id || '')).toLowerCase();

      if (lbl.indexOf('cycle') !== -1 || lbl.indexOf('switch rig') !== -1 || lbl.indexOf('bike') !== -1) togglePreferredRig();
      if (lbl.indexOf('cruise') !== -1 || lbl.indexOf('radio') !== -1) toggleNightCruiseRadio();

      if (state.activeSector === 'detroit') {
        const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
        const w = (c && c.width) || 360;
        const h = (c && c.height) || 260;
        if (state.perspective === 'side-scroll') {
          if (lbl.indexOf('up') !== -1 || lbl.indexOf('steer left') !== -1) stepSideScrollLane(-1);
          else if (lbl.indexOf('down') !== -1 || lbl.indexOf('steer right') !== -1) stepSideScrollLane(1);
        } else if (typeof state.currentCarX === 'number') {
          if (lbl.indexOf('steer left') !== -1) {
            state.currentCarX = clampToRoadX(state.currentCarX - 28, state.currentCarY || h * CONFIG.detroit.carBaselineYRatio, w, h, 28);
          } else if (lbl.indexOf('steer right') !== -1) {
            state.currentCarX = clampToRoadX(state.currentCarX + 28, state.currentCarY || h * CONFIG.detroit.carBaselineYRatio, w, h, 28);
          }
        }
        if (lbl.indexOf('turbo') !== -1 || lbl.indexOf('boost') !== -1) triggerTurboBoost(1800);
        if (lbl.indexOf('shockwave') !== -1 || lbl.indexOf('shield') !== -1 || lbl.indexOf('dome') !== -1) {
          activateKineticDome(5000);
        }
        if (lbl.indexOf('beam') !== -1 || lbl.indexOf('seeker') !== -1 || lbl.indexOf('fire') !== -1 || lbl.indexOf('volt') !== -1) {
          state.playerShotUntil = Math.max(state.playerShotUntil, Date.now() + 900);
          state.threatsActive = true;
        }
      }

      if (state.activeSector === 'wakan') {
        if (lbl.indexOf('sonar') !== -1 || lbl.indexOf('pulse') !== -1 || lbl.indexOf('shield') !== -1 || lbl.indexOf('equaliz') !== -1 || lbl.indexOf('ballast') !== -1) {
          equalizeWakanHullPressure('STORM BALLAST EQUALIZED +150');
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
        if (lbl.indexOf('3-ship surge') !== -1 || lbl.indexOf('companion surge') !== -1 || lbl.indexOf('trinity surge') !== -1 || lbl.indexOf('matriarch') !== -1) {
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
      renderDetroitLayer(ctx, width, height, o.playerRect, now, o);
    } else if (state.activeSector === 'wakan') {
      renderWakanLayer(ctx, width, height, o.playerRect, now);
    } else if (state.activeSector === 'fleet') {
      const fleetStageNum = typeof o.enemyIndex === 'number' ? o.enemyIndex : (typeof o.lap === 'number' ? o.lap : state.fleetCycle);
      const nextMode = getFleetStageMode(fleetStageNum);
      if (fleetStageNum !== state.lastFleetStageNum) {
        state.lastFleetStageNum = fleetStageNum;
        state.activeBossName = getBossForStage(fleetStageNum);
        state.transwarpTargetMode = nextMode;
        state.transwarpUntil = now + 1600;
      }
      state.perspective = nextMode;
      renderUnitedBloodlineBeam(ctx, o.shipPositions, width, height, now);
      renderTranswarpEffect(ctx, width, height, now);
      stepAndDrawEffects(ctx);
    }
  }

  window.RFLCampaigns = {
    version: '2.45',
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
    setSector: function (sector) {
      state.activeSector = sector;
      syncFleetButtonLabels(false);
      state.popups = [];
      state.sparks = [];
      state.smokePuffs = [];
      state.syndicateCars = [];
      state.hullPressure = 50;
      state.threatsActive = false;
      state.rearDetonationActive = false;
      state.crippledFlagship = null;
      state.countdownStallSince = 0;
    }
  };

  if (window.RFLBridge) {
    window.RFLBridge.campaigns = window.RFLCampaigns;
    if (typeof window.RFLBridge.linkModules === 'function') window.RFLBridge.linkModules();
  }
})();
