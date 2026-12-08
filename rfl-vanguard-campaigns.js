/**
 * rfl-vanguard-campaigns.js (v2.36 - Step 1 Clean Layout Pass:
 * Clean Woodward Street & Expanded Bridge Freeway, Proportioned Chassis,
 * Anchored Shield Dome, Smooth Turbo Speed Feel)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded) return;
  window.RFLCampaignsLoaded = true;

  const REPO_PAGES_BASE = 'https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/';
  const BOSS_ROSTER = ['Chrono Lock', 'Apex Volt', 'Magma Weaver', 'Prism Ghost'];

  const CONFIG = {
    detroit: {
      totalLaps: 15,
      freewayStartLap: 2,
      sideScrollLanes: [0.36, 0.49, 0.62, 0.75, 0.88],
      bridgeHorizonRatio: 0.20,
      bridgeRoadTopRatio: 0.26,
      bridgeRoadBotRatio: 0.96,
      topDownScale: 1.95,
      sideScrollScale: 2.25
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

  const state = {
    enabled: true,
    activeSector: 'detroit',
    perspective: 'top-down',
    detroitLap: 1,
    detroitMeters: 0,
    turboUntil: 0,
    turboMultiplier: 1.0,
    roadScrollPx: 0,
    sideScrollLaneIdx: 2,
    sideScrollLaneYRatio: 0.62,
    currentCarX: null,
    currentCarY: null,
    carWrecked: false,
    preferredRig: 'car',
    nightCruiseMode: false,
    radioAudioCtx: null,
    radioTimer: null,

    ridingMotorcycleUntil: 0,
    zokitoRescueGraceUntil: 0,
    lastZokitoRescueAt: 0,
    lastHullValue: 100,

    wakanWave: 1,
    wakanDepthMeters: 200,
    hullPressure: 50,
    lastPressureTickAt: 0,
    lastPressureStressDmgAt: 0,
    sonarPulseRadius: 0,
    sonarPulseActive: false,
    wakanBubbles: [],
    wakanHydroPumps: [],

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

    domeUntil: 0,
    popups: [],
    sparks: [],
    sprites: {},
    helixPhase: 0
  };

  function getRoadBoundsAtY(y, width, height) {
    const horizonY = height * 0.22;
    const t = Math.max(0, Math.min(1, (y - horizonY) / Math.max(1, height - horizonY)));
    const leftEdge = (width * 0.34) * (1 - t) + (width * 0.06) * t;
    const rightEdge = (width * 0.66) * (1 - t) + (width * 0.94) * t;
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
  }

  function triggerTurboBoost(durationMs) {
    state.turboUntil = Math.max(state.turboUntil, Date.now() + (durationMs || 1800));
    state.turboMultiplier = 2.45;
    const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
    addPopup(((c && c.width) || 360) * 0.5, ((c && c.height) || 260) * 0.52, '⚡ SUPERSONIC TURBO!', '#38bdf8');
  }

  function activateKineticDome(durationMs) {
    state.domeUntil = Math.max(state.domeUntil, Date.now() + (durationMs || 5500));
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

  function stepAndDrawEffects(ctx) {
    ctx.save();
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

  // ============================================================================
  // 1. DETROIT '313: CLEAN STREET & EXPANDED BRIDGE FREEWAY
  // ============================================================================

  function resolveLiveCarPosition(width, height, playerRect) {
    const isSide = state.perspective === 'side-scroll';
    const targetY = isSide ? height * state.sideScrollLaneYRatio : height * 0.78;
    let px = typeof state.currentCarX === 'number' ? state.currentCarX : (isSide ? width * 0.26 : width * 0.5);
    let py = typeof state.currentCarY === 'number' ? state.currentCarY : targetY;

    if (playerRect && typeof playerRect.x === 'number' && typeof playerRect.w === 'number') {
      const candX = playerRect.x + playerRect.w * 0.5;
      if (candX > 24 && candX < width - 24) px = candX;
    }

    if (isSide) {
      py += (targetY - py) * 0.35;
      if (Math.abs(targetY - py) < 0.6) py = targetY;
    } else {
      py = height * 0.78;
      px = clampToRoadX(px, py, width, height, 26);
    }

    state.currentCarX = px;
    state.currentCarY = py;
    return { x: px, y: py };
  }

  function isZokitoRescueActive(now) {
    return now < state.ridingMotorcycleUntil || now < state.zokitoRescueGraceUntil;
  }

  function triggerZokitoRescueAssist(px, py, now) {
    if (now - state.lastZokitoRescueAt < 5000) return;
    state.lastZokitoRescueAt = now;
    state.zokitoRescueGraceUntil = now + 5000;
    state.domeUntil = Math.max(state.domeUntil, now + 5000);
    applyHullHeal(18);
    addSparks(px, py, '#38bdf8', 14);
    addPopup(px, py - 18, 'ZOKITO RESCUE + SHIELD!', '#38bdf8');
  }

  function checkCarBlowUpAndMotorcyclePickup(now) {
    if (state.activeSector !== 'detroit') return;
    const bodyTxt = document.body ? document.body.innerText || '' : '';
    const hullMatch = bodyTxt.match(/Hull:\s*(\d+)%/i);
    const hullNow = hullMatch ? parseInt(hullMatch[1], 10) : null;
    const wrecked = bodyTxt.toUpperCase().indexOf('INTERCEPTOR DESTROYED') !== -1 || (hullNow !== null && hullNow <= 0);

    if (wrecked) {
      state.carWrecked = true;
      state.domeUntil = Math.max(state.domeUntil, now + 5500);
      if (now >= state.ridingMotorcycleUntil) {
        state.ridingMotorcycleUntil = now + 15000;
        addPopup(state.currentCarX || 180, (state.currentCarY || 200) - 16, '🏍 ZOKITO RESCUE RIG!', '#38bdf8');
      }
      state.lastHullValue = 0;
    } else if (hullNow !== null && hullNow > 0) {
      if (hullNow <= 15 && state.lastHullValue > 15) {
        triggerZokitoRescueAssist(state.currentCarX || 180, state.currentCarY || 200, now);
      }
      if (state.carWrecked && state.lastHullValue === 0) state.carWrecked = false;
      state.lastHullValue = hullNow;
    }
  }

  function drawCleanWoodwardStreet(ctx, width, height, now) {
    const horizonY = height * 0.22;
    const isBoosting = state.turboMultiplier > 1.25;
    const topLeft = width * 0.34;
    const topRight = width * 0.66;
    const botLeft = width * 0.06;
    const botRight = width * 0.94;

    ctx.save();
    ctx.fillStyle = '#070c18';
    ctx.fillRect(0, 0, width, horizonY);

    ctx.fillStyle = '#0d1424';
    ctx.beginPath();
    ctx.moveTo(topLeft, horizonY);
    ctx.lineTo(topRight, horizonY);
    ctx.lineTo(botRight, height);
    ctx.lineTo(botLeft, height);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = isBoosting ? '#38bdf8' : '#f59e0b';
    ctx.lineWidth = isBoosting ? 2.8 : 2.0;
    ctx.beginPath();
    ctx.moveTo(topLeft, horizonY);
    ctx.lineTo(botLeft, height);
    ctx.moveTo(topRight, horizonY);
    ctx.lineTo(botRight, height);
    ctx.stroke();

    [-0.25, 0.25].forEach(function (offset) {
      for (let seg = 0; seg < 6; seg++) {
        const rawT = ((seg / 6) + (state.roadScrollPx % 60) / 60) % 1;
        const t1 = Math.pow(rawT, 1.45);
        const t2 = Math.min(1, Math.pow(rawT + 0.09, 1.45));
        const y1 = horizonY + (height - horizonY) * t1;
        const y2 = horizonY + (height - horizonY) * t2;
        const c1 = width * 0.5 + offset * width * (0.28 + 0.88 * t1);
        const c2 = width * 0.5 + offset * width * (0.28 + 0.88 * t2);

        ctx.strokeStyle = isBoosting ? 'rgba(125, 211, 252, 0.78)' : 'rgba(250, 204, 21, 0.52)';
        ctx.lineWidth = 1.2 + t2 * 2.2;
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

  function drawExpandedBridgeFreeway(ctx, width, height, now) {
    const horizonY = height * CONFIG.detroit.bridgeHorizonRatio;
    const roadTop = height * CONFIG.detroit.bridgeRoadTopRatio;
    const roadBot = height * CONFIG.detroit.bridgeRoadBotRatio;
    const roadScroll = state.roadScrollPx % 120;

    ctx.save();
    ctx.fillStyle = '#060a13';
    ctx.fillRect(0, 0, width, horizonY);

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

    ctx.fillStyle = '#0f172a';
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

  function drawActiveVehicle(ctx, px, py, isSideScroll, rescueActive) {
    const img = rescueActive || state.preferredRig === 'cycle'
      ? state.sprites.marcusCycleHelix
      : state.sprites.marcusCarHelix;
    const scale = isSideScroll
      ? CONFIG.detroit.sideScrollScale
      : getRoadBoundsAtY(py, ctx.canvas.width, ctx.canvas.height).scale * CONFIG.detroit.topDownScale;

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(scale, scale);
    if (isSideScroll) ctx.rotate(Math.PI / 2);

    ctx.fillStyle = rescueActive ? 'rgba(250, 204, 21, 0.22)' : 'rgba(56, 189, 248, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 19, 27, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isSpriteReady(img)) {
      drawSpriteFitted(ctx, img, 0, 0, 52, 66);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = rescueActive ? '#facc15' : '#38bdf8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-12, -24);
      ctx.lineTo(12, -24);
      ctx.lineTo(16, -6);
      ctx.lineTo(15, 22);
      ctx.lineTo(-15, 22);
      ctx.lineTo(-16, -6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderDetroitLayer(ctx, width, height, playerRect, now) {
    preloadCampaignSprites();
    syncFleetButtonLabels(false);
    checkCarBlowUpAndMotorcyclePickup(now);

    if (now >= state.turboUntil) state.turboMultiplier = 1.0;

    const stepScroll = (state.nightCruiseMode ? 2.2 : 4.2) * state.turboMultiplier;
    state.roadScrollPx += stepScroll;
    state.detroitMeters += stepScroll * 0.85;

    const isSideScroll = getDetroitStageMode(state.detroitLap) === 'freeway';
    state.perspective = isSideScroll ? 'side-scroll' : 'top-down';

    if (isSideScroll) drawExpandedBridgeFreeway(ctx, width, height, now);
    else drawCleanWoodwardStreet(ctx, width, height, now);

    const carPos = resolveLiveCarPosition(width, height, playerRect);
    const px = carPos.x;
    const py = carPos.y;
    const rescueActive = isZokitoRescueActive(now);

    if (!state.carWrecked || rescueActive) {
      drawActiveVehicle(ctx, px, py, isSideScroll, rescueActive);
    }

    if (now < state.domeUntil) {
      const r = 46 * (0.94 + 0.06 * Math.sin(now * 0.022));
      ctx.save();
      ctx.strokeStyle = rescueActive ? '#facc15' : '#38bdf8';
      ctx.fillStyle = rescueActive ? 'rgba(250, 204, 21, 0.16)' : 'rgba(56, 189, 248, 0.15)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    stepAndDrawEffects(ctx);
  }

  // ============================================================================
  // 2. WAKAN TRENCH: SHALLOW-TO-DEEP & HULL PRESSURE
  // ============================================================================

  function equalizeWakanHullPressure(reasonLabel) {
    const prev = state.hullPressure;
    state.hullPressure += (50 - state.hullPressure) * 0.72;
    if (Math.abs(50 - state.hullPressure) < 3) state.hullPressure = 50;
    state.sonarPulseActive = true;
    state.sonarPulseRadius = 16;
    state.wakanHydroPumps.forEach(function (p) { p.sabotaged = false; });

    const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 260;
    if (Math.abs(prev - 50) > 14) {
      awardPoints(150, 8);
      addPopup(w * 0.5, h * 0.56, reasonLabel || 'HULL EQUALIZED +150', '#38bdf8');
    } else {
      addPopup(w * 0.5, h * 0.56, 'SONAR & HYDRO STABILIZED', '#7dd3fc');
    }
  }

  function renderWakanLayer(ctx, width, height, playerRect, now) {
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

    const wave = Math.max(1, Math.min(CONFIG.wakan.totalWaves, state.wakanWave));
    const progress = (wave - 1) / (CONFIG.wakan.totalWaves - 1);
    const targetDepth = Math.round(200 + progress * (CONFIG.wakan.maxDepthMeters - 200));
    state.wakanDepthMeters += (targetDepth - state.wakanDepthMeters) * 0.08;

    const subX = (playerRect && typeof playerRect.x === 'number') ? playerRect.x + (playerRect.w || 36) * 0.5 : width * 0.5;
    const subY = (playerRect && typeof playerRect.y === 'number') ? playerRect.y + (playerRect.h || 36) * 0.5 : height * 0.68;

    if (now - state.lastPressureTickAt > 200) {
      state.lastPressureTickAt = now;
      state.hullPressure = Math.min(100, Math.max(0, state.hullPressure + (0.2 + progress * 0.65)));
    }

    const isCriticalPressure = state.hullPressure >= 88 || state.hullPressure <= 12;
    if (isCriticalPressure && now - state.lastPressureStressDmgAt > 2600) {
      state.lastPressureStressDmgAt = now;
      applyHullDamage(4);
      addPopup(subX, subY - 22, '⚠ HULL STRESS — EQUALIZE!', '#f87171');
    }

    ctx.save();
    if (progress >= 0.30) {
      ctx.fillStyle = 'rgba(2, 12, 27, ' + Math.min(0.68, 0.14 + (progress - 0.30) * 0.75).toFixed(2) + ')';
      ctx.fillRect(0, 0, width, height);
    }

    ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
    state.wakanBubbles.forEach(function (b) {
      b.y -= b.vy;
      if (b.y < -8) { b.y = height + 8; b.x = 24 + Math.random() * (width - 48); }
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });

    if (progress >= 0.25) {
      const coneGrad = ctx.createLinearGradient(subX, subY - 10, subX, Math.max(12, subY - 120));
      coneGrad.addColorStop(0, 'rgba(125, 211, 252, 0.30)');
      coneGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(subX - 10, subY - 12);
      ctx.lineTo(subX + 10, subY - 12);
      ctx.lineTo(subX + 50, Math.max(12, subY - 120));
      ctx.lineTo(subX - 50, Math.max(12, subY - 120));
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

    const zoneName = progress < 0.30 ? 'CLEAR REEF' : (progress < 0.70 ? 'MIDNIGHT TRENCH' : 'DEEP ABYSS');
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

    stepAndDrawEffects(ctx);
  }

  // ============================================================================
  // 3. STAR FLEET: BLOODLINE BEAM & TRANSWARP
  // ============================================================================

  function renderUnitedBloodlineBeam(ctx, shipPositions, width, height, now) {
    const ts = now || Date.now();
    const w = width || (ctx.canvas && ctx.canvas.width) || 360;
    const h = height || (ctx.canvas && ctx.canvas.height) || 260;
    const isSideScroll = state.perspective === 'side-scroll';
    syncFleetButtonLabels(isSideScroll);

    if (ts >= state.trinityBeamUntil) return;

    const originX = isSideScroll ? Math.max(36, w * 0.18) : Math.max(24, Math.min(w - 24, w * 0.50 + state.fleetBankOffsetPx));
    const originY = isSideScroll ? h * state.fleetSideLaneYRatio : h * 0.72;
    state.helixPhase += 0.18;

    ctx.save();
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.98)';
    ctx.lineWidth = state.trinityBeamIsSurge ? 6.5 : 5.0;
    ctx.beginPath();
    if (isSideScroll) {
      ctx.moveTo(originX + 22, originY);
      ctx.lineTo(w - 20, originY);
    } else {
      ctx.moveTo(originX, originY);
      ctx.lineTo(originX, 14);
    }
    ctx.stroke();

    if (ts - state.lastFleetHitAt >= 180) {
      state.lastFleetHitAt = ts;
      awardPoints(state.trinityBeamIsSurge ? 120 : 70, 5);
    }
    ctx.restore();
  }

  function renderTranswarpEffect(ctx, width, height, now) {
    if (now >= state.transwarpUntil) return;
    const remain = (state.transwarpUntil - now) / 1600;
    ctx.save();
    ctx.fillStyle = 'rgba(6, 12, 28, ' + (0.45 * remain).toFixed(2) + ')';
    ctx.fillRect(0, 0, width, height);
    ctx.font = '900 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.fillText(
      state.transwarpTargetMode === 'side-scroll' ? '⚡ TRANSWARP -> SIDE-BRAWLER' : '⚡ TRANSWARP -> ORBITAL FLEET',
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
            state.currentCarX = clampToRoadX(state.currentCarX - 26, state.currentCarY || h * 0.78, w, h, 26);
          } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
            state.currentCarX = clampToRoadX(state.currentCarX + 26, state.currentCarY || h * 0.78, w, h, 26);
          }
        }
      } else if (state.activeSector === 'wakan') {
        if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') equalizeWakanHullPressure('BALLAST EQUALIZED +150');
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
      const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
      if (!c || ev.target !== c) return;
      const rect = c.getBoundingClientRect();
      const w = c.width || 360;
      const h = c.height || 260;
      const relX = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * w;
      const relY = (ev.clientY - rect.top) / Math.max(1, rect.height);

      if (state.activeSector === 'detroit' && state.perspective !== 'side-scroll') {
        state.currentCarX = clampToRoadX(relX, h * 0.78, w, h, 26);
      } else if (state.activeSector === 'wakan' && relY <= 0.14) {
        equalizeWakanHullPressure('HULL PRESSURE EQUALIZED +150');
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

    document.addEventListener('click', function (ev) {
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
            state.currentCarX = clampToRoadX(state.currentCarX - 26, state.currentCarY || h * 0.78, w, h, 26);
          } else if (lbl.indexOf('steer right') !== -1) {
            state.currentCarX = clampToRoadX(state.currentCarX + 26, state.currentCarY || h * 0.78, w, h, 26);
          }
        }
        if (lbl.indexOf('turbo') !== -1 || lbl.indexOf('boost') !== -1) triggerTurboBoost(1800);
        if (lbl.indexOf('shockwave') !== -1 || lbl.indexOf('shield') !== -1 || lbl.indexOf('dome') !== -1) {
          activateKineticDome(5000);
        }
      }

      if (state.activeSector === 'wakan') {
        if (lbl.indexOf('sonar') !== -1 || lbl.indexOf('pulse') !== -1 || lbl.indexOf('shield') !== -1 || lbl.indexOf('equaliz') !== -1 || lbl.indexOf('ballast') !== -1) {
          equalizeWakanHullPressure('BALLAST EQUALIZED +150');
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
        if (lbl.indexOf('3-ship surge') !== -1 || lbl.indexOf('companion surge') !== -1 || lbl.indexOf('trinity surge') !== -1) {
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
      renderDetroitLayer(ctx, width, height, o.playerRect, now);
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
    version: '2.36',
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
      state.hullPressure = 50;
    }
  };

  if (window.RFLBridge) {
    window.RFLBridge.campaigns = window.RFLCampaigns;
    if (typeof window.RFLBridge.linkModules === 'function') window.RFLBridge.linkModules();
  }
})();
