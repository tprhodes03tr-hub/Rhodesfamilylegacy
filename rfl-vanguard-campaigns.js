/**
 * rfl-vanguard-campaigns.js (v2.25 - Main Helix Car Lead, Forward Scout Bike Patrol,
 * and Zokito Rescue Flanker across Detroit '313 & Freeway)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded) return;
  window.RFLCampaignsLoaded = true;

  const REPO_PAGES_BASE = 'https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/';

  const CONFIG = {
    detroit: {
      totalLaps: 15,
      freewayStartLap: 2,
      apacheRespawnMs: 12000,
      sideScrollLanes: [0.50, 0.58, 0.66, 0.74, 0.82],
      helixGlowRadius: 12,
      topDownScale: 1.18,
      sideScrollScale: 1.42,
      scoutLeadOffset: 48,
      flankerTrailOffset: 28,
      orbs: {
        green: { pts: 200, ore: 6,  healPct: 18, charge: 12, fill: '#22c55e', core: '#dcfce7', ring: '#86efac' },
        gold:  { pts: 500, ore: 15, healPct: 0,  charge: 35, fill: '#facc15', core: '#fef9c3', ring: '#fef08a' },
        blue:  { pts: 150, ore: 5,  healPct: 0,  charge: 25, fill: '#38bdf8', core: '#e0f2fe', ring: '#7dd3fc' }
      }
    },
    wakan: { totalWaves: 15 },
    fleet: {
      totalCycles: 5,
      sideScrollStartCycle: 2,
      sideScrollLanes: [0.24, 0.42, 0.60, 0.78],
      beamBaseDmg: 95,
      beamSurgeDmg: 185,
      chronolockMultiplier: 1.9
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

  const state = {
    enabled: true,
    activeSector: 'detroit',
    perspective: 'top-down',
    detroitLap: 1,
    sideScrollLaneIdx: 2,
    sideScrollLaneYRatio: 0.66,
    currentCarX: null,
    currentCarY: null,
    carWrecked: false,
    upgradeTierActive: true,
    ridingMotorcycleUntil: 0,
    zokitoRescueGraceUntil: 0,
    lastZokitoRescueAt: 0,
    lastHullValue: 100,
    wakanWave: 1,
    fleetCycle: 1,
    fleetEnemyIndex: 1,
    fleetBankOffsetPx: 0,
    fleetSideLaneIdx: 1,
    fleetSideLaneYRatio: 0.42,
    trinityBeamUntil: 0,
    trinityBeamIsSurge: false,
    lastFleetHitAt: 0,
    orbs: [],
    popups: [],
    apaches: [],
    nextApacheSpawnAt: 0,
    enemyShots: [],
    droidCars: [],
    domeUntil: 0,
    kineticEnergy: 40,
    bolts: [],
    sparks: [],
    sprites: {},
    helixPhase: 0
  };

  function getSpriteCandidates(fileName) {
    const prefix = (window.RFLBridge && typeof window.RFLBridge.getRootPrefix === 'function')
      ? window.RFLBridge.getRootPrefix()
      : './';
    const list = [
      REPO_PAGES_BASE + fileName,
      prefix + fileName,
      './' + fileName
    ];
    return Array.from(new Set(list));
  }

  function loadSprite(key, primaryFile, fallbackFile) {
    if (state.sprites[key]) return state.sprites[key];
    const candidates = getSpriteCandidates(primaryFile);
    if (fallbackFile) {
      candidates.push.apply(candidates, getSpriteCandidates(fallbackFile));
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    let idx = 0;

    img.onload = function () {
      img._rflLoaded = true;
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

  function isSpriteReady(img) {
    return !!(img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0 && !img._rflFailed);
  }

  function drawSpriteFitted(ctx, img, cx, cy, maxW, maxH) {
    const natW = img.naturalWidth || 1;
    const natH = img.naturalHeight || 1;
    const ratio = Math.min(maxW / natW, maxH / natH);
    const drawW = natW * ratio;
    const drawH = natH * ratio;
    ctx.drawImage(img, cx - drawW * 0.5, cy - drawH * 0.5, drawW, drawH);
  }

  function getCarHelixSprite() {
    return loadSprite('marcusCarHelix', 'marcus-prime-313-helix.png');
  }

  function getCycleSprite() {
    return loadSprite('marcusCycleHelix', 'marcus-prime-313-cycle-helix.png', '25749.png');
  }

  function getZokitoFlankerSprite() {
    return loadSprite('zokitoInterceptor', 'zokito-star-interceptor-helix.png');
  }

  function preloadCampaignSprites() {
    getCarHelixSprite();
    getCycleSprite();
    getZokitoFlankerSprite();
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
        if (btn.dataset.rflOrigLabel.toUpperCase().indexOf('BANK LEFT') !== -1) {
          btn.textContent = '▲ UP LANE';
        } else if (btn.dataset.rflOrigLabel.toUpperCase().indexOf('BANK RIGHT') !== -1) {
          btn.textContent = '▼ DOWN LANE';
        }
      } else {
        btn.textContent = btn.dataset.rflOrigLabel;
      }
    });
  }

  function applyHullHeal(healPct) {
    if (!healPct) return;
    const objs = [window.gameState, window.state, window.nexusState, window.RFLState];
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (!o || typeof o !== 'object') continue;
      if (typeof o.hull === 'number') o.hull = Math.min(o.maxHull || 100, o.hull + healPct);
      else if (typeof o.hp === 'number') o.hp = Math.min(o.maxHp || 100, o.hp + healPct);
    }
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
      ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.font = '900 9.5px system-ui, sans-serif';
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

  function resolveLiveCarPosition(width, height, playerRect) {
    const isSide = state.perspective === 'side-scroll';
    const targetY = isSide ? height * state.sideScrollLaneYRatio : height * 0.78;
    let px = typeof state.currentCarX === 'number' ? state.currentCarX : (isSide ? width * 0.25 : width * 0.5);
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
    }

    state.currentCarX = px;
    state.currentCarY = py;
    return { x: px, y: py };
  }

  function triggerZokitoRescueAssist(px, py, now) {
    if (now - state.lastZokitoRescueAt < 5500) return;
    state.lastZokitoRescueAt = now;
    state.zokitoRescueGraceUntil = now + 4500;
    state.domeUntil = Math.max(state.domeUntil, now + 4500);
    applyHullHeal(15);
    addSparks(px, py, '#38bdf8', 14);
    addPopup(px, py - 18, 'ZOKITO FLANK RESCUE!', '#38bdf8');
  }

  function checkCarBlowUpAndMotorcyclePickup(now) {
    if (state.activeSector !== 'detroit') return;
    const bodyTxt = document.body ? document.body.innerText || '' : '';
    const hullMatch = bodyTxt.match(/Hull:\s*(\d+)%/i);
    const hullNow = hullMatch ? parseInt(hullMatch[1], 10) : null;
    const wrecked = bodyTxt.toUpperCase().indexOf('INTERCEPTOR DESTROYED') !== -1 || (hullNow !== null && hullNow <= 0);

    if (wrecked) {
      state.carWrecked = true;
      state.domeUntil = 0;
      triggerZokitoRescueAssist(state.currentCarX || 180, state.currentCarY || 200, now);
      if (now >= state.ridingMotorcycleUntil && now >= state.zokitoRescueGraceUntil) {
        state.ridingMotorcycleUntil = now + 15000;
        state.domeUntil = now + 8000;
        addSparks(state.currentCarX || 180, state.currentCarY || 200, '#38bdf8', 16);
        addPopup(state.currentCarX || 180, (state.currentCarY || 200) - 16, '🏍 SCOUT BIKE ACTIVE!', '#38bdf8');
        awardPoints(350, 15);
      }
      state.lastHullValue = 0;
    } else if (hullNow !== null && hullNow > 0) {
      if (hullNow <= 25 && state.lastHullValue > 25) {
        triggerZokitoRescueAssist(state.currentCarX || 180, state.currentCarY || 200, now);
      }
      if (state.carWrecked && state.lastHullValue === 0) state.carWrecked = false;
      state.lastHullValue = hullNow;
    }
  }

  // Main vehicle: Marcus Prime Helix Car (compact glow + car sprite, no lingering boxes)
  function drawMarcus313Interceptor(ctx, px, py, now, isSideScroll) {
    if (state.carWrecked || now < state.ridingMotorcycleUntil) return;

    const scale = isSideScroll ? CONFIG.detroit.sideScrollScale : CONFIG.detroit.topDownScale;
    const glowR = CONFIG.detroit.helixGlowRadius;
    const carImg = getCarHelixSprite();

    ctx.save();
    const grad = ctx.createRadialGradient(px, py, 2, px, py, glowR);
    grad.addColorStop(0, 'rgba(250, 204, 21, 0.85)');
    grad.addColorStop(0.65, 'rgba(56, 189, 248, 0.32)');
    grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, glowR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(scale, scale);
    if (isSideScroll) ctx.rotate(Math.PI / 2);

    const flame = 9 + Math.sin(now * 0.035) * 3;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-6, 20);
    ctx.lineTo(-6, 20 + flame);
    ctx.moveTo(6, 20);
    ctx.lineTo(6, 20 + flame);
    ctx.stroke();

    if (isSpriteReady(carImg)) {
      drawSpriteFitted(ctx, carImg, 0, 0, 34, 48);
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(-14, -22, 28, 44, 6);
      ctx.fill();

      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.roundRect(-11, -18, 22, 36, 5);
      ctx.fill();

      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-5, -16);
      ctx.lineTo(-5, 16);
      ctx.moveTo(5, -16);
      ctx.lineTo(5, 16);
      ctx.stroke();

      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.roundRect(-7, -7, 14, 12, 3);
      ctx.fill();

      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(-8, -20, 4, 3);
      ctx.fillRect(4, -20, 4, 3);
    }
    ctx.restore();
  }

  // Forward scout patrol: Marcus Prime Cycle scouting ahead of the main car
  function drawScoutMotorcyclePatrol(ctx, x, y, now, isSideScroll, scaleMul) {
    const img = getCycleSprite();
    const sc = scaleMul || 1.28;
    const bob = Math.sin(now * 0.012) * 2.5;
    ctx.save();
    ctx.translate(x, y + (isSideScroll ? bob : 0));
    ctx.scale(sc, sc);
    if (isSideScroll) ctx.rotate(Math.PI / 2);

    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.lineTo(0, 28);
    ctx.stroke();

    if (isSpriteReady(img)) {
      drawSpriteFitted(ctx, img, 0, 0, 32, 46);
    } else {
      ctx.fillStyle = '#7e22ce';
      ctx.beginPath();
      ctx.roundRect(-8, -18, 16, 36, 5);
      ctx.fill();
    }
    ctx.restore();
  }

  // Rescue flanker: Zokito riding flank to intercept threats & rescue
  function drawZokitoRescueFlanker(ctx, x, y, now, isSideScroll, tint) {
    const flankerImg = getZokitoFlankerSprite();
    const bob = Math.cos(now * 0.011) * 2.5;
    ctx.save();
    ctx.translate(x, y + (isSideScroll ? bob : 0));
    ctx.scale(CONFIG.detroit.sideScrollScale, CONFIG.detroit.sideScrollScale);
    if (isSideScroll) ctx.rotate(Math.PI / 2);

    ctx.strokeStyle = tint || '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, 18);
    ctx.lineTo(-6, 27);
    ctx.moveTo(6, 18);
    ctx.lineTo(6, 27);
    ctx.stroke();

    if (isSpriteReady(flankerImg)) {
      drawSpriteFitted(ctx, flankerImg, 0, 0, 30, 44);
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.moveTo(-11, -20);
      ctx.lineTo(11, -20);
      ctx.lineTo(14, 0);
      ctx.lineTo(10, 19);
      ctx.lineTo(-10, 19);
      ctx.lineTo(-14, 0);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = tint || '#38bdf8';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-7, -14, 14, 28);

      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.roundRect(-7, -8, 14, 12, 3);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawAmbassadorBridgeScene(ctx, width, height, now) {
    const horizonY = height * 0.36;
    const riverTop = height * 0.36;
    const roadTop = height * 0.45;
    const roadBot = height * 0.90;
    const roadScroll = (now * 0.45) % 120;
    const waterScroll = (now * 0.14) % 90;

    ctx.save();

    ctx.fillStyle = '#060a13';
    ctx.fillRect(0, 0, width, horizonY);

    const towers = [
      { x: width * 0.14, w: 22, h: 34 },
      { x: width * 0.22, w: 28, h: 46 },
      { x: width * 0.30, w: 22, h: 36 },
      { x: width * 0.68, w: 20, h: 30 },
      { x: width * 0.76, w: 26, h: 42 },
      { x: width * 0.84, w: 20, h: 28 }
    ];
    towers.forEach(function (tw, idx) {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(tw.x - tw.w * 0.5, horizonY - tw.h, tw.w, tw.h);
      ctx.fillStyle = idx % 2 === 0 ? '#38bdf8' : '#facc15';
      ctx.fillRect(tw.x - tw.w * 0.5 + 2, horizonY - tw.h, tw.w - 4, 2);
    });

    const towerXs = [width * 0.34, width * 0.66];
    const peakY = 14;
    towerXs.forEach(function (tx) {
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(tx - 6, roadTop);
      ctx.lineTo(tx - 4, peakY);
      ctx.moveTo(tx + 6, roadTop);
      ctx.lineTo(tx + 4, peakY);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)';
      ctx.lineWidth = 1;
      for (let c = -3; c <= 3; c++) {
        ctx.beginPath();
        ctx.moveTo(tx, peakY + 4);
        ctx.lineTo(tx + c * 28, roadTop);
        ctx.stroke();
      }
    });

    ctx.fillStyle = '#0369a1';
    ctx.fillRect(0, riverTop, width, roadTop - riverTop);
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
    ctx.lineWidth = 1.2;
    for (let wx = -90 + waterScroll; wx < width + 90; wx += 45) {
      ctx.beginPath();
      ctx.moveTo(wx, riverTop + 8);
      ctx.lineTo(wx + 22, riverTop + 8);
      ctx.moveTo(wx + 12, riverTop + 16);
      ctx.lineTo(wx + 34, riverTop + 16);
      ctx.stroke();
    }

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, roadTop, width, height - roadTop);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, roadTop);
    ctx.lineTo(width, roadTop);
    ctx.moveTo(0, roadBot);
    ctx.lineTo(width, roadBot);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(250, 204, 21, 0.48)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([18, 14]);
    ctx.lineDashOffset = roadScroll;
    const laneDividers = [0.54, 0.62, 0.70, 0.78];
    laneDividers.forEach(function (ratio) {
      const y = height * ratio;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    ctx.restore();
  }

  function activateKineticDome(durationMs) {
    if (state.carWrecked && Date.now() >= state.ridingMotorcycleUntil) return;
    state.domeUntil = Math.max(state.domeUntil, Date.now() + (durationMs || 5500));
    state.kineticEnergy = Math.min(100, state.kineticEnergy + 25);
  }

  function fireKineticMissilesAndProjectiles(originX, originY) {
    const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 260;
    const isSide = state.perspective === 'side-scroll';
    const px = typeof originX === 'number' ? originX : (state.currentCarX || (isSide ? w * 0.25 : w * 0.5));
    const py = typeof originY === 'number' ? originY : (state.currentCarY || (isSide ? h * state.sideScrollLaneYRatio : h * 0.78));

    if (isSide) {
      const lanes = CONFIG.detroit.sideScrollLanes;
      const topIdx = Math.max(0, state.sideScrollLaneIdx - 1);
      const botIdx = Math.min(lanes.length - 1, state.sideScrollLaneIdx + 1);
      [h * lanes[topIdx], py, h * lanes[botIdx]].forEach(function (ly) {
        state.bolts.push({ x: px + 24, y: ly, vx: 8.2, vy: 0, life: 65 });
      });
    } else {
      [-1, 1].forEach(function (side) {
        state.bolts.push({
          x: px + side * 10,
          y: py - 14,
          vx: side * 2.0,
          vy: -8.0,
          life: 65
        });
      });
    }
  }

  function ensureTimedApaches(width, now) {
    if (state.apaches.length > 0) return;
    if (now < state.nextApacheSpawnAt) return;

    state.apaches = [
      { x: width * 0.28, y: 34, vx: 1.9, hp: 3, rotor: 0, lastShotAt: now + 700, crashing: false, spin: 0 },
      { x: width * 0.72, y: 46, vx: -1.9, hp: 3, rotor: 1.5, lastShotAt: now + 1300, crashing: false, spin: 0 }
    ];
  }

  function drawApache(ctx, heli, now) {
    ctx.save();
    ctx.translate(heli.x, heli.y);
    ctx.scale(1.32, 1.32);
    if (heli.crashing) ctx.rotate(heli.spin);
    if (heli.vx < 0) ctx.scale(-1, 1);

    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.lineTo(-28, -5);
    ctx.lineTo(-28, 1);
    ctx.lineTo(-8, 3);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(2, 1, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    const blade = 26 * Math.abs(Math.cos(heli.rotor)) + 6;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-blade, -9);
    ctx.lineTo(blade, -9);
    ctx.stroke();
    ctx.restore();
  }

  function drawRaiderCar(ctx, car, isSideScroll) {
    const sc = isSideScroll ? CONFIG.detroit.sideScrollScale : 1.42;
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.scale(sc, sc);
    if (isSideScroll) ctx.rotate(Math.PI / 2);

    ctx.fillStyle = car.bodyColor;
    ctx.beginPath();
    ctx.roundRect(-13, -22, 26, 44, 5);
    ctx.fill();

    ctx.fillStyle = '#090d16';
    ctx.fillRect(-9, -9, 18, 12);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-7, -22, 14, 3);
    ctx.restore();
  }

  function ensureBridgeTraffic(width, height, isSideScroll) {
    if (!isSideScroll) return;
    if (state.droidCars.length < 3) {
      const palette = ['#dc2626', '#15803d', '#1d4ed8'];
      const idx = state.droidCars.length;
      const laneRatio = CONFIG.detroit.sideScrollLanes[(idx + 1) % CONFIG.detroit.sideScrollLanes.length];
      state.droidCars.push({
        x: width + 40 + idx * 78,
        y: height * laneRatio,
        bodyColor: palette[idx % palette.length],
        hp: 2,
        lastShotAt: Date.now() + 900
      });
    }
  }

  function renderDetroitLayer(ctx, width, height, playerRect, now) {
    preloadCampaignSprites();
    syncFleetButtonLabels(false);
    checkCarBlowUpAndMotorcyclePickup(now);

    const stageMode = getDetroitStageMode(state.detroitLap);
    const isSideScroll = stageMode === 'freeway';
    state.perspective = isSideScroll ? 'side-scroll' : 'top-down';

    if (isSideScroll) {
      drawAmbassadorBridgeScene(ctx, width, height, now);
      ensureBridgeTraffic(width, height, isSideScroll);
    }

    if (Math.random() < 0.015 && state.orbs.length < 2) {
      const r = Math.random();
      const type = r < 0.25 ? 'gold' : (r < 0.58 ? 'green' : 'blue');
      const laneRatio = CONFIG.detroit.sideScrollLanes[Math.floor(Math.random() * CONFIG.detroit.sideScrollLanes.length)];
      state.orbs.push({
        type,
        x: isSideScroll ? width + 24 : width * (0.28 + Math.floor(Math.random() * 3) * 0.22),
        y: isSideScroll ? height * laneRatio : -22,
        r: type === 'gold' ? 10.5 : 8.5
      });
    }

    if (state.droidCars.length < 2 && Math.random() < 0.016) {
      const palette = ['#dc2626', '#15803d', '#1d4ed8'];
      const color = palette[Math.floor(Math.random() * palette.length)];
      const laneRatio = CONFIG.detroit.sideScrollLanes[Math.floor(Math.random() * CONFIG.detroit.sideScrollLanes.length)];
      state.droidCars.push({
        x: isSideScroll ? width + 52 : width * (0.25 + Math.floor(Math.random() * 3) * 0.25),
        y: isSideScroll ? height * laneRatio : -48,
        bodyColor: color,
        hp: 2,
        lastShotAt: now + 900
      });
    }

    ensureTimedApaches(width, now);

    const carPos = resolveLiveCarPosition(width, height, playerRect);
    const px = carPos.x;
    const py = carPos.y;

    // Position scout bike ahead of Marcus Prime's Helix car and Zokito on flank rescue
    const lanes = CONFIG.detroit.sideScrollLanes;
    const flankLaneIdx = state.sideScrollLaneIdx > 0 ? state.sideScrollLaneIdx - 1 : 1;
    const scoutLaneIdx = state.sideScrollLaneIdx < lanes.length - 1 ? state.sideScrollLaneIdx + 1 : lanes.length - 2;

    const scoutX = isSideScroll
      ? Math.min(width - 28, px + CONFIG.detroit.scoutLeadOffset)
      : px;
    const scoutY = isSideScroll
      ? height * lanes[scoutLaneIdx]
      : Math.max(58, py - CONFIG.detroit.scoutLeadOffset);

    const flankerX = isSideScroll
      ? Math.max(28, px - CONFIG.detroit.flankerTrailOffset)
      : Math.min(width - 28, px + 34);
    const flankerY = isSideScroll
      ? height * lanes[flankLaneIdx]
      : py + 8;

    drawZokitoRescueFlanker(ctx, flankerX, flankerY, now, isSideScroll, '#38bdf8');
    if (now < state.ridingMotorcycleUntil) {
      drawScoutMotorcyclePatrol(ctx, px, py, now, isSideScroll, 1.48);
    } else {
      drawScoutMotorcyclePatrol(ctx, scoutX, scoutY, now, isSideScroll, 1.18);
      if (!state.carWrecked) {
        drawMarcus313Interceptor(ctx, px, py, now, isSideScroll);
      }
    }

    if ((!state.carWrecked || now < state.ridingMotorcycleUntil) && now < state.domeUntil) {
      const r = 38 * (0.94 + 0.06 * Math.sin(now * 0.022));
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    for (let i = state.orbs.length - 1; i >= 0; i--) {
      const orb = state.orbs[i];
      const spec = CONFIG.detroit.orbs[orb.type];
      if (!isSideScroll) orb.y += 3.5;
      else orb.x -= 4.5;

      ctx.save();
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
      ctx.fillStyle = spec.fill;
      ctx.fill();
      if (orb.type === 'gold') {
        ctx.strokeStyle = spec.ring;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r + 3, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      const hitMain = isSideScroll
        ? (Math.abs(orb.x - px) < orb.r + 28 && Math.abs(orb.y - py) < 28)
        : (Math.hypot(orb.x - px, orb.y - py) < orb.r + 26);
      const hitScout = Math.hypot(orb.x - scoutX, orb.y - scoutY) < orb.r + 24;
      const hitFlanker = Math.hypot(orb.x - flankerX, orb.y - flankerY) < orb.r + 24;

      if (hitMain || hitScout || hitFlanker) {
        if (spec.healPct > 0) {
          applyHullHeal(spec.healPct);
          addPopup(orb.x, orb.y - 12, '+' + spec.healPct + '% HULL', '#4ade80');
        } else if (orb.type === 'gold') {
          state.kineticEnergy = Math.min(100, state.kineticEnergy + spec.charge);
          activateKineticDome(4000);
          addPopup(orb.x, orb.y - 12, '★ GOLD +' + spec.pts, '#fde047');
        } else {
          state.kineticEnergy = Math.min(100, state.kineticEnergy + spec.charge);
          addPopup(orb.x, orb.y - 12, (hitScout ? '🏍 SCOUT ' : '⚡ ') + '+' + spec.charge + '%', '#38bdf8');
        }
        awardPoints(spec.pts, spec.ore);
        state.orbs.splice(i, 1);
      } else if (orb.y > height + 36 || orb.x < -36) {
        state.orbs.splice(i, 1);
      }
    }

    for (let i = state.droidCars.length - 1; i >= 0; i--) {
      const car = state.droidCars[i];
      if (!isSideScroll) car.y += 3.5;
      else car.x -= 4.5;

      if (now - car.lastShotAt > 2100 && car.y > 10 && car.y < height - 40) {
        car.lastShotAt = now;
        const ang = Math.atan2(py - car.y, px - car.x);
        state.enemyShots.push({ x: car.x, y: car.y, vx: Math.cos(ang) * 3.5, vy: Math.sin(ang) * 3.5, color: '#ef4444' });
      }
      drawRaiderCar(ctx, car, isSideScroll);
      if (car.y > height + 54 || car.x < -54) state.droidCars.splice(i, 1);
    }

    for (let i = state.apaches.length - 1; i >= 0; i--) {
      const heli = state.apaches[i];
      heli.rotor += 0.45;
      if (heli.crashing) {
        heli.y += 3.6;
        heli.x += heli.vx * 1.2;
        heli.spin += 0.25;
        drawApache(ctx, heli, now);
        if (heli.y > height + 48) {
          state.apaches.splice(i, 1);
          if (state.apaches.length === 0) {
            state.nextApacheSpawnAt = now + CONFIG.detroit.apacheRespawnMs;
          }
        }
        continue;
      }

      heli.x += heli.vx;
      if (heli.x < 54 || heli.x > width - 54) heli.vx *= -1;
      heli.y = (i === 0 ? 34 : 46) + Math.sin(now * 0.004 + i) * 3;

      if (now - heli.lastShotAt > 1750) {
        heli.lastShotAt = now;
        const ang = Math.atan2(py - heli.y, px - heli.x);
        state.enemyShots.push({ x: heli.x, y: heli.y + 10, vx: Math.cos(ang) * 3.5, vy: Math.sin(ang) * 3.5, color: '#ef4444' });
      }
      drawApache(ctx, heli, now);
    }

    for (let b = state.bolts.length - 1; b >= 0; b--) {
      const bolt = state.bolts[b];
      bolt.x += bolt.vx;
      bolt.y += bolt.vy;
      bolt.life -= 1;

      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(bolt.x, bolt.y);
      ctx.lineTo(bolt.x - bolt.vx * 1.8, bolt.y - bolt.vy * 1.8);
      ctx.stroke();
      ctx.restore();

      let hit = false;
      for (let a = 0; a < state.apaches.length; a++) {
        const heli = state.apaches[a];
        if (!heli.crashing && Math.hypot(bolt.x - heli.x, bolt.y - heli.y) < 30) {
          heli.hp -= 1;
          addSparks(heli.x, heli.y, '#fde047', 10);
          if (heli.hp <= 0) {
            heli.crashing = true;
            awardPoints(350, 15);
            addPopup(heli.x, heli.y, 'APACHE DOWN! +350', '#fde047');
          }
          hit = true;
          break;
        }
      }
      if (!hit) {
        for (let c = state.droidCars.length - 1; c >= 0; c--) {
          const car = state.droidCars[c];
          if (Math.hypot(bolt.x - car.x, bolt.y - car.y) < 30) {
            car.hp -= 1;
            addSparks(car.x, car.y, '#fb923c', 8);
            if (car.hp <= 0) {
              state.droidCars.splice(c, 1);
              awardPoints(200, 8);
            }
            hit = true;
            break;
          }
        }
      }
      if (hit || bolt.life <= 0 || bolt.y < -20 || bolt.x < 0 || bolt.x > width) {
        state.bolts.splice(b, 1);
      }
    }

    for (let s = state.enemyShots.length - 1; s >= 0; s--) {
      const shot = state.enemyShots[s];
      shot.x += shot.vx;
      shot.y += shot.vy;

      // Zokito flanker intercepts incoming shots near flank or rescues main vehicle
      if (Math.hypot(shot.x - flankerX, shot.y - flankerY) < 24) {
        addSparks(shot.x, shot.y, '#38bdf8', 7);
        addPopup(flankerX, flankerY - 12, 'ZOKITO INTERCEPT', '#38bdf8');
        state.enemyShots.splice(s, 1);
        continue;
      }

      if (Math.hypot(shot.x - px, shot.y - py) < (now < state.domeUntil ? 42 : 24)) {
        if (now < state.domeUntil) {
          state.kineticEnergy = Math.min(100, state.kineticEnergy + 20);
        } else {
          triggerZokitoRescueAssist(px, py, now);
        }
        addSparks(shot.x, shot.y, now < state.domeUntil ? '#fde047' : '#ef4444', 8);
        state.enemyShots.splice(s, 1);
        continue;
      }
      ctx.save();
      ctx.fillStyle = shot.color;
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (shot.y > height + 20 || shot.x < 0 || shot.x > width) state.enemyShots.splice(s, 1);
    }

    stepAndDrawEffects(ctx);
  }

  function resolveLiveFleetShipNose(shipPositions, w, h, isSideScroll) {
    if (Array.isArray(shipPositions) && shipPositions.length >= 1) {
      const sorted = shipPositions.slice().sort(function (a, b) { return a.x - b.x; });
      const mid = sorted[Math.floor(sorted.length / 2)];
      return {
        x: Math.max(24, Math.min(w - 24, mid.x)),
        y: isSideScroll
          ? Math.max(24, Math.min(h - 24, h * state.fleetSideLaneYRatio))
          : Math.max(24, Math.min(h - 24, mid.y - 20))
      };
    }

    const objs = [window.gameState, window.state, window.nexusState, window.RFLState, window];
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (!o || typeof o !== 'object') continue;
      for (const pKey of ['playerShip', 'flagshipPlayer', 'player', 'ship', 'hero']) {
        const pObj = o[pKey];
        if (pObj && typeof pObj === 'object') {
          const px = typeof pObj.x === 'number' ? pObj.x : typeof pObj.cx === 'number' ? pObj.cx : null;
          const py = typeof pObj.y === 'number' ? pObj.y : typeof pObj.cy === 'number' ? pObj.cy : null;
          if (px !== null && py !== null && px > 10 && px < w - 10) {
            return {
              x: px,
              y: isSideScroll ? h * state.fleetSideLaneYRatio : py - 20
            };
          }
        }
      }
      if (typeof o.playerX === 'number' && o.playerX > 10 && o.playerX < w - 10) {
        return {
          x: o.playerX,
          y: isSideScroll ? h * state.fleetSideLaneYRatio : (typeof o.playerY === 'number' ? o.playerY - 20 : h * 0.72)
        };
      }
    }

    return {
      x: isSideScroll ? Math.max(36, w * 0.18) : Math.max(24, Math.min(w - 24, w * 0.50 + state.fleetBankOffsetPx)),
      y: isSideScroll ? h * state.fleetSideLaneYRatio : h * 0.72
    };
  }

  function findFleetTarget(w, h, isSideScroll) {
    const objs = [window.gameState, window.state, window.nexusState, window.RFLState, window];
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (!o || typeof o !== 'object') continue;
      for (const bKey of ['boss', 'activeBoss', 'currentBoss', 'flagship', 'chronoLock', 'chronolock', 'enemyBoss']) {
        const bObj = o[bKey];
        if (bObj && typeof bObj === 'object' && bObj.alive !== false && bObj.destroyed !== true) {
          const bx = typeof bObj.x === 'number' ? bObj.x : typeof bObj.cx === 'number' ? bObj.cx : null;
          const by = typeof bObj.y === 'number' ? bObj.y : typeof bObj.cy === 'number' ? bObj.cy : null;
          if (bx !== null && by !== null) {
            return { x: bx, y: by, targetObj: bObj, isChronolock: true };
          }
        }
      }
      for (const key of ['enemies', 'raiders', 'hostiles', 'fleetEnemies', 'bosses', 'targets']) {
        const arr = o[key];
        if (!Array.isArray(arr) || arr.length === 0) continue;
        const e = arr[0];
        if (e && typeof e === 'object' && e.alive !== false && e.destroyed !== true) {
          const ex = typeof e.x === 'number' ? e.x : typeof e.cx === 'number' ? e.cx : null;
          const ey = typeof e.y === 'number' ? e.y : typeof e.cy === 'number' ? e.cy : null;
          if (ex !== null && ey !== null) {
            const label = String(e.name || e.id || e.type || '');
            return { x: ex, y: ey, targetObj: e, isChronolock: /chrono/i.test(label) };
          }
        }
      }
    }

    return {
      x: isSideScroll ? w * 0.78 : w * 0.5,
      y: isSideScroll ? h * state.fleetSideLaneYRatio : h * 0.22,
      targetObj: null,
      isChronolock: true
    };
  }

  function applyFleetBeamDamage(targetInfo, beamX, yTop) {
    const isSurge = !!state.trinityBeamIsSurge;
    const baseHit = isSurge ? CONFIG.fleet.beamSurgeDmg : CONFIG.fleet.beamBaseDmg;
    const mult = targetInfo.isChronolock ? CONFIG.fleet.chronolockMultiplier : 1.0;
    const dmg = Math.round(baseHit * mult);

    addSparks(beamX, yTop + 14, '#fde047', isSurge ? 16 : 11);

    const tObj = targetInfo.targetObj;
    if (tObj && typeof tObj === 'object') {
      for (const hpProp of ['hp', 'bossHp', 'health', 'hull']) {
        if (typeof tObj[hpProp] === 'number' && tObj[hpProp] > 0) {
          tObj[hpProp] = Math.max(0, tObj[hpProp] - dmg);
          if (tObj[hpProp] <= 0) {
            tObj.alive = false;
            tObj.destroyed = true;
            awardPoints(900, 40);
            addPopup(beamX, yTop + 8, 'CHRONO-LOCK DESTROYED! +900', '#fde047');
          } else {
            addPopup(beamX, yTop + 8, '-' + dmg, '#facc15');
          }
          return;
        }
      }
    }

    const objs = [window.gameState, window.state, window.nexusState, window.RFLState, window];
    for (let oIdx = 0; oIdx < objs.length; oIdx++) {
      const o = objs[oIdx];
      if (!o || typeof o !== 'object') continue;
      for (const key of ['enemies', 'raiders', 'hostiles', 'fleetEnemies', 'bosses', 'targets']) {
        const arr = o[key];
        if (!Array.isArray(arr)) continue;
        for (let j = arr.length - 1; j >= 0; j--) {
          const e = arr[j];
          if (!e || typeof e !== 'object' || typeof e.x !== 'number') continue;
          const ey = typeof e.y === 'number' ? e.y : yTop + 14;
          if (Math.abs(e.x - beamX) < 76) {
            addSparks(e.x, ey, '#fde047', 12);
            if (typeof e.hp === 'number') {
              e.hp = Math.max(0, e.hp - dmg);
              if (e.hp <= 0) {
                arr.splice(j, 1);
                awardPoints(450, 20);
                addPopup(e.x, ey - 8, 'TARGET DOWN! +450', '#fde047');
              } else {
                addPopup(e.x, ey - 8, '-' + dmg, '#facc15');
              }
            } else {
              arr.splice(j, 1);
              awardPoints(450, 20);
            }
          }
        }
      }
    }
  }

  function renderUnitedBloodlineBeam(ctx, shipPositions, width, height, now) {
    const ts = now || Date.now();
    if (ts >= state.trinityBeamUntil) return;

    const w = width || (ctx.canvas && ctx.canvas.width) || 360;
    const h = height || (ctx.canvas && ctx.canvas.height) || 260;
    const isSideScroll = state.perspective === 'side-scroll';
    syncFleetButtonLabels(isSideScroll);

    const origin = resolveLiveFleetShipNose(shipPositions, w, h, isSideScroll);
    const targetInfo = findFleetTarget(w, h, isSideScroll);
    state.helixPhase += 0.18;

    const beamX = Math.max(24, Math.min(w - 24, origin.x));
    const yBottom = Math.max(24, Math.min(h - 24, origin.y));
    const yTop = 14;

    ctx.save();
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.98)';
    ctx.lineWidth = state.trinityBeamIsSurge ? 6.5 : 5.0;
    ctx.beginPath();
    ctx.moveTo(beamX, yBottom);
    ctx.lineTo(beamX, yTop);
    ctx.stroke();

    [-1, 1].forEach(function (strand) {
      ctx.beginPath();
      const steps = 22;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const py = yBottom + (yTop - yBottom) * t;
        const px = beamX + Math.sin(state.helixPhase + s * 0.65) * 8.5 * strand;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = strand > 0 ? '#ffd54f' : '#ff80ab';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    });
    ctx.restore();

    if (ts - state.lastFleetHitAt >= 140) {
      state.lastFleetHitAt = ts;
      applyFleetBeamDamage(targetInfo, beamX, yTop);
    }
  }

  function bindCampaignControlsOnce() {
    if (window._rflCampaignInputBound) return;
    window._rflCampaignInputBound = true;

    window.addEventListener('keydown', function (ev) {
      if (state.activeSector === 'detroit') {
        if (state.perspective === 'side-scroll') {
          if (ev.key === 'ArrowUp' || ev.key === 'w' || ev.key === 'W') {
            stepSideScrollLane(-1);
          } else if (ev.key === 'ArrowDown' || ev.key === 's' || ev.key === 'S') {
            stepSideScrollLane(1);
          }
        } else if (typeof state.currentCarX === 'number') {
          if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') state.currentCarX = Math.max(48, state.currentCarX - 26);
          else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') state.currentCarX = Math.min(312, state.currentCarX + 26);
        }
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
      if (state.activeSector !== 'detroit' || state.perspective !== 'side-scroll') return;
      const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
      if (!c || ev.target !== c) return;
      const rect = c.getBoundingClientRect();
      const relY = (ev.clientY - rect.top) / Math.max(1, rect.height);
      if (relY >= 0.45 && relY <= 0.90) {
        const lanes = CONFIG.detroit.sideScrollLanes;
        let bestIdx = 0;
        let bestDist = Infinity;
        for (let i = 0; i < lanes.length; i++) {
          const d = Math.abs(relY - lanes[i]);
          if (d < bestDist) { bestDist = d; bestIdx = i; }
        }
        setSideScrollLane(bestIdx);
      }
    }, true);

    document.addEventListener('click', function (ev) {
      const btn = ev.target && ev.target.closest ? ev.target.closest('button,[role="button"],.btn') : null;
      if (!btn) return;
      const lbl = ((btn.textContent || '') + ' ' + (btn.id || '')).toLowerCase();

      if (state.activeSector === 'detroit') {
        if (state.perspective === 'side-scroll') {
          if (lbl.indexOf('up') !== -1 || lbl.indexOf('steer left') !== -1) stepSideScrollLane(-1);
          else if (lbl.indexOf('down') !== -1 || lbl.indexOf('steer right') !== -1) stepSideScrollLane(1);
        } else if (typeof state.currentCarX === 'number') {
          if (lbl.indexOf('steer left') !== -1) state.currentCarX = Math.max(48, state.currentCarX - 26);
          else if (lbl.indexOf('steer right') !== -1) state.currentCarX = Math.min(312, state.currentCarX + 26);
        }
        if (lbl.indexOf('shield') !== -1 || lbl.indexOf('dome') !== -1) activateKineticDome(5500);
        if (lbl.indexOf('fire') !== -1 || lbl.indexOf('missile') !== -1 || lbl.indexOf('seeker') !== -1 || lbl.indexOf('volt') !== -1 || lbl.indexOf('shockwave') !== -1) {
          fireKineticMissilesAndProjectiles();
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
    } else if (state.activeSector === 'fleet') {
      const fleetStageNum = typeof o.enemyIndex === 'number'
        ? o.enemyIndex
        : (typeof o.lap === 'number' ? o.lap : state.fleetCycle);
      state.perspective = getFleetStageMode(fleetStageNum);
      renderUnitedBloodlineBeam(ctx, o.shipPositions, width, height, now);
      stepAndDrawEffects(ctx);
    }
  }

  window.RFLCampaigns = {
    version: '2.25',
    config: CONFIG,
    state,
    updateAndRender,
    renderUnitedBloodlineBeam,
    preloadCampaignSprites,
    setSideScrollLane,
    stepSideScrollLane,
    setFleetSideLane,
    stepFleetSideLane,
    triggerWomenTrinitySurge: function (ms) {
      state.trinityBeamIsSurge = true;
      state.trinityBeamUntil = Date.now() + (ms || 3800);
      state.lastFleetHitAt = 0;
    },
    activateKineticDome,
    fireKineticMissilesAndProjectiles,
    setSector: function (sector) {
      state.activeSector = sector;
      syncFleetButtonLabels(false);
      state.orbs = [];
      state.popups = [];
      state.apaches = [];
      state.enemyShots = [];
      state.droidCars = [];
      state.bolts = [];
    }
  };

  if (window.RFLBridge) {
    window.RFLBridge.campaigns = window.RFLCampaigns;
    if (typeof window.RFLBridge.linkModules === 'function') window.RFLBridge.linkModules();
  }
})();
