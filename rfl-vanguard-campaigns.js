/**
 * rfl-vanguard-campaigns.js (v2.88 - Larger Detroit '313 vehicles & playfield,
 * pursuit car/truck behind firing lasers, green tank ahead firing missiles,
 * and energy dome hit/shield absorption powering up a stronger counterattack)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded && window.RFLCampaignsVersion === '2.88') return;
  window.RFLCampaignsLoaded = true;
  window.RFLCampaignsVersion = '2.88';

  const REPO_PAGES_BASE = 'https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/';

  const UPLOADED_DETROIT_FILES = {
    pursuitCar: 'Screenshot_20261210_125859_Chrome.png',
    pursuitTruck: 'Screenshot_20261209_224635_Chrome.png',
    arboralTank: '1796936787369.png'
  };

  const WAKAN_BOSS_ROSTER = [
    {
      id: 'dread_harmonic',
      name: 'DREAD HARMONIC',
      spriteKey: 'dreadHarmonicSub',
      fallbackKey: 'wakanSub',
      trim: '#c084fc',
      maxHp: 1800,
      banter: "Wakan (Trench): 'Dread Harmonic's sub is locking onto the trench!'"
    },
    {
      id: 'gnawbite_saw',
      name: 'GNAWBITE',
      spriteKey: 'gnawbiteSub',
      fallbackKey: 'wakanSub',
      trim: '#f97316',
      maxHp: 1950,
      banter: "Wakan (Trench): 'Gnawbite's heavy sub surfaced at the end of the trench!'"
    }
  ];

  const CONFIG = {
    detroit: {
      totalLaps: 15,
      topDownCarW: 68,
      topDownCarH: 98,
      truckW: 76,
      truckH: 104,
      tankW: 84,
      tankH: 112,
      streetKillsForBoss: 6
    },
    wakan: {
      totalWaves: 15,
      maxDepthMeters: 5000,
      playerSubW: 96,
      playerSubH: 42,
      droidW: 34,
      droidH: 18,
      bossSubW: 210,
      bossSubH: 92
    },
    fleet: {
      totalCycles: 5,
      chronoLockW: 96,
      chronoLockH: 104
    }
  };

  function getWakanBossForWave(waveNum) {
    return WAKAN_BOSS_ROSTER[(Math.max(1, Number(waveNum || 1)) - 1) % WAKAN_BOSS_ROSTER.length];
  }

  const state = {
    enabled: true,
    activeSector: 'detroit',
    perspective: 'top-down',
    detroitLap: 1,
    detroitStreetKills: 0,
    detroitBossActive: false,

    turboUntil: 0,
    currentCarX: null,
    currentCarY: null,
    preferredRig: 'car',
    nightCruiseMode: false,

    droids: [],
    monsterTrucks: [],
    enemyProjectiles: [],
    beams: [],
    lastHazardSpawnAt: 0,
    lastHitAt: 0,

    sectorOrbs: { detroit: [], wakan: [], fleet: [] },
    lastOrbSpawnAt: { detroit: 0, wakan: 0, fleet: 0 },
    orbStreakCount: 0,

    wakanWave: 1,
    lastAnnouncedWakanWave: 0,
    wakanActiveBoss: WAKAN_BOSS_ROSTER[0],
    wakanBossHp: 1800,
    wakanBossMaxHp: 1800,
    wakanBossUnlocked: false,
    wakanDepthMeters: 200,
    hullPressure: 50,
    lastPressureTickAt: 0,
    wakanDrillRigs: [],
    wakanDroids: [],
    lastWakanDroidSpawnAt: 0,

    fleetCycle: 1,
    fleetBankOffsetPx: 0,
    lastFleetFrameAt: 0,
    lastFleetRenderTs: 0,

    domeUntil: 0,
    domeOverchargeUntil: 0,
    domeOverchargeStacks: 0,
    popups: [],
    sparks: [],
    sprites: {}
  };

  function boostPlayfieldScale() {
    try {
      const canvas = document.getElementById('runnerCanvas');
      if (!canvas) return;
      if (!canvas._rflScaleApplied) {
        canvas._rflScaleApplied = true;
        canvas.style.minHeight = '300px';
        canvas.style.height = '320px';
        canvas.style.maxHeight = '420px';
        canvas.style.width = '100%';
        if (canvas.height < 300) canvas.height = 320;
      }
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

    loadSprite('ouroborosCarRear', 'ouroboros-car-rear.png');
    loadSprite('ouroborosCarFront', 'ouroboros-car-front.png');
    loadSprite('ouroborosTruckRear', 'ouroboros-truck-rear.png');
    loadSprite('ouroborosTruckFront', 'ouroboros-truck-front.png');
    loadSprite('marcusCycleHelix', 'marcus-prime-313-cycle-helix.png', '25749.png');

    loadSprite('wakanSub', 'wakan-sub-side-helix.png');
    loadSprite('dreadHarmonicSub', 'dread-harmonic-sub.png', 'wakan-sub-side-helix.png');
    loadSprite('gnawbiteSub', 'gnawbite-sub.png', 'wakan-sub-side-helix.png');

    loadSprite('chronolockShipDown', 'chronolock-ship-down.png');
    loadSprite('chronolockShipSide', 'chronolock-ship-side.png');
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
            el.textContent.indexOf('Marcus Prime (313):') !== -1 ||
            el.textContent.indexOf('Wakan (Trench):') !== -1)
        ) {
          el.textContent = text;
          break;
        }
      }
    } catch (_) {}
  }

  function triggerDomeOvercharge(x, y, reasonText) {
    const now = Date.now();
    state.domeOverchargeStacks = Math.min(3, state.domeOverchargeStacks + 1);
    state.domeOverchargeUntil = Math.max(state.domeOverchargeUntil, now + 6500);
    addPopup(x, y - 20, reasonText || ('⚡ DOME OVERCHARGE x' + state.domeOverchargeStacks), '#38bdf8');
  }

  function activateKineticDome(durationMs) {
    const now = Date.now();
    state.domeUntil = Math.max(state.domeUntil, now + (typeof durationMs === 'number' ? durationMs : 5000));

    // Absorbing nearby enemy projectiles when activating the dome powers up counterattacks
    let absorbed = 0;
    for (let i = state.enemyProjectiles.length - 1; i >= 0; i--) {
      state.enemyProjectiles.splice(i, 1);
      absorbed += 1;
    }
    if (absorbed > 0 || now - state.lastHitAt < 4000) {
      triggerDomeOvercharge(
        state.currentCarX || 180,
        state.currentCarY || 220,
        '⚡ DOME CHARGED (' + Math.max(1, absorbed) + ' ABSORBED)'
      );
    }

    if (state.activeSector === 'detroit') {
      const powerMult = state.domeOverchargeStacks > 0 ? 2 : 1;
      for (let d = state.droids.length - 1; d >= 0; d--) {
        state.droids.splice(d, 1);
        state.detroitStreetKills += 1;
        awardPoints(120 * powerMult, 6 * powerMult);
      }
      for (let t = state.monsterTrucks.length - 1; t >= 0; t--) {
        const mt = state.monsterTrucks[t];
        mt.hp = (mt.hp || 3) - (2 * powerMult);
        if (mt.hp <= 0) {
          state.monsterTrucks.splice(t, 1);
          state.detroitStreetKills += 1;
          awardPoints(220 * powerMult, 10 * powerMult);
        }
      }
    } else if (state.activeSector === 'wakan') {
      for (let i = state.wakanDroids.length - 1; i >= 0; i--) {
        state.wakanDroids.splice(i, 1);
        awardPoints(90, 5);
      }
    }
  }

  function fireKineticMissilesAndProjectiles(px, py, w, h) {
    const cw = w || 360;
    const ch = h || 260;
    const now = Date.now();
    const x1 = typeof px === 'number' ? px : (state.currentCarX || cw * 0.5);
    const y1 = typeof py === 'number' ? py : (state.currentCarY || ch * 0.74);
    const isOvercharged = now < state.domeOverchargeUntil || state.domeOverchargeStacks > 0;
    const dmg = isOvercharged ? (2 + state.domeOverchargeStacks) : 1;

    if (state.activeSector === 'detroit') {
      // If overcharged, fire dual/wide counter-beams and consume one charge stack
      const offsets = isOvercharged ? [-24, 0, 24] : [0];
      offsets.forEach(function (off) {
        state.beams.push({
          x1: x1 + off,
          y1: y1,
          x2: x1 + off,
          y2: 10,
          color: isOvercharged ? '#f97316' : '#38bdf8',
          width: isOvercharged ? 4.2 : 2.6,
          life: 1
        });
      });

      if (isOvercharged && state.domeOverchargeStacks > 0) {
        state.domeOverchargeStacks = Math.max(0, state.domeOverchargeStacks - 1);
        if (state.domeOverchargeStacks === 0) state.domeOverchargeUntil = 0;
      }

      const hitRadius = isOvercharged ? 64 : 46;
      for (let d = state.droids.length - 1; d >= 0; d--) {
        const dr = state.droids[d];
        if (Math.abs(dr.x - x1) < hitRadius) {
          dr.hp = (dr.hp || 2) - dmg;
          if (dr.hp <= 0) {
            state.droids.splice(d, 1);
            state.detroitStreetKills += 1;
            awardPoints(120 * dmg, 6);
            addPopup(dr.x, dr.y - 12, (isOvercharged ? '⚡ OVERCHARGE ' : '+') + (120 * dmg), isOvercharged ? '#fb923c' : '#38bdf8');
          } else {
            addPopup(dr.x, dr.y - 12, '-' + dmg + ' ARMOR', '#fde047');
          }
        }
      }

      for (let t = state.monsterTrucks.length - 1; t >= 0; t--) {
        const mt = state.monsterTrucks[t];
        if (Math.abs(mt.x - x1) < hitRadius + 10) {
          mt.hp = (mt.hp || 3) - dmg;
          addPopup(mt.x, mt.y - 14, isOvercharged ? ('⚡ BLAST -' + dmg) : 'HIT', isOvercharged ? '#fb923c' : '#fde047');
          if (mt.hp <= 0) {
            state.monsterTrucks.splice(t, 1);
            state.detroitStreetKills += 1;
            awardPoints(220 * dmg, 12);
          }
        }
      }
    } else if (state.activeSector === 'wakan') {
      if (state.wakanDroids.length > 0) {
        const dr = state.wakanDroids.pop();
        state.beams.push({ x1: cw * 0.28, y1: ch * 0.54, x2: dr.x, y2: dr.y, color: '#38bdf8', width: 2.4, life: 1 });
        awardPoints(90, 5);
        addPopup(dr.x, dr.y - 10, 'DROID DOWN +90', '#38bdf8');
        return;
      }

      const activeRig = state.wakanDrillRigs.find(function (r) { return r && r.active; });
      if (activeRig) {
        state.beams.push({ x1: cw * 0.28, y1: ch * 0.54, x2: activeRig.x, y2: activeRig.y - 10, color: '#2dd4bf', width: 2.6, life: 1 });
        if (activeRig.shieldHp > 0) {
          activeRig.shieldHp -= 1;
          addPopup(activeRig.x, activeRig.y - 24, activeRig.shieldHp === 0 ? 'SHIELD BROKEN!' : 'SHIELD HIT', '#38bdf8');
        } else {
          activeRig.hp -= 1;
          if (activeRig.hp <= 0) {
            activeRig.active = false;
            awardPoints(160, 12);
            addPopup(activeRig.x, activeRig.y - 24, 'DRILL RIG DESTROYED +160', '#fde047');
            if (window.RFLGameTweaks && typeof window.RFLGameTweaks.recordWakanRigDestroyed === 'function') {
              window.RFLGameTweaks.recordWakanRigDestroyed(1);
            }
          } else {
            addPopup(activeRig.x, activeRig.y - 24, 'RIG HIT', '#fde047');
          }
        }
        return;
      }

      if (state.wakanBossUnlocked && state.wakanBossHp > 0) {
        state.beams.push({ x1: cw * 0.28, y1: ch * 0.54, x2: cw * 0.72, y2: ch * 0.34, color: '#f97316', width: 3.0, life: 1 });
        state.wakanBossHp = Math.max(0, state.wakanBossHp - 360);
        addPopup(cw * 0.72, ch * 0.28, '-360 BOSS HULL', '#fb923c');
        if (state.wakanBossHp === 0) {
          awardPoints(600, 30);
          addPopup(cw * 0.72, ch * 0.22, '🏆 BOSS SUB DESTROYED +600', '#fde047');
          announceWalkieDispatch("Wakan (Trench): 'Direct hit! Syndicate sub is sinking into the abyss!'");
        }
      }
    }
  }

  function updateAndDrawSectorOrbs(ctx, sectorKey, width, height, anchorX, anchorY, isTurbo, now) {
    if (state.activeSector !== sectorKey) return;

    const pool = state.sectorOrbs[sectorKey] || (state.sectorOrbs[sectorKey] = []);
    const lastSpawn = state.lastOrbSpawnAt[sectorKey] || 0;

    if (now - lastSpawn > 2100 && pool.length < 3) {
      state.lastOrbSpawnAt[sectorKey] = now;
      const kind = Math.random() < 0.72 ? 'gold' : 'turbo';

      if (sectorKey === 'detroit') {
        pool.push({
          kind: kind,
          x: width * (0.24 + Math.random() * 0.52),
          y: 16,
          vx: 0,
          vy: isTurbo ? 5.8 : 2.8,
          r: kind === 'gold' ? 8 : 9.5
        });
      } else if (sectorKey === 'wakan') {
        pool.push({
          kind: kind,
          x: width * (0.35 + Math.random() * 0.45),
          y: height * (0.22 + Math.random() * 0.52),
          vx: -1.4,
          vy: Math.sin(now * 0.003 + pool.length) * 0.6,
          r: kind === 'gold' ? 7 : 8.5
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
      orb.y += orb.vy;

      if (orb.x < -30 || orb.x > width + 30 || orb.y < -30 || orb.y > height + 30) {
        pool.splice(i, 1);
        continue;
      }

      if (Math.hypot(orb.x - anchorX, orb.y - anchorY) <= orb.r + 24) {
        if (orb.kind === 'gold') {
          state.orbStreakCount += 1;
          awardPoints(85, 5);
          addPopup(orb.x, orb.y - 12, '+85 ORB', '#fde047');
        } else {
          state.turboUntil = Math.max(state.turboUntil, now + 1500);
          state.domeUntil = Math.max(state.domeUntil, now + 2600);
          awardPoints(120, 6);
          addPopup(orb.x, orb.y - 14, '⚡ SHIELD +120', '#38bdf8');
        }
        pool.splice(i, 1);
        continue;
      }

      if (ctx) {
        ctx.save();
        ctx.fillStyle = orb.kind === 'gold' ? '#fde047' : '#38bdf8';
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function stepAndDrawEffects(ctx) {
    ctx.save();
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
    ctx.font = '900 11px system-ui, sans-serif';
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

  function drawVehicleSprite(ctx, x, y, w, h, spr) {
    if (!isSpriteReady(spr)) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(spr, -w * 0.5, -h * 0.5, w, h);
    ctx.restore();
  }

  function spawnEnemyAttack(sourceX, sourceY, targetX, targetY, kind, now) {
    const dx = targetX - sourceX;
    const dy = targetY - sourceY;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const speed = kind === 'missile' ? 3.2 : 4.6;
    state.enemyProjectiles.push({
      kind: kind,
      x: sourceX,
      y: sourceY,
      vx: (dx / dist) * speed,
      vy: (dy / dist) * speed,
      r: kind === 'missile' ? 6.5 : 4.2,
      bornAt: now
    });
  }

  function updateRoadHazards(width, height, anchorX, anchorY, now) {
    const laneCols = [0.24, 0.50, 0.76];

    // Keep at most 1 advancing green tank ahead and 1-2 pursuers (car/truck) behind
    const hasTankAhead = state.monsterTrucks.some(function (mt) { return mt.role === 'tank'; });
    const hasPursuitCar = state.droids.some(function (dr) { return dr.role === 'pursuitCar'; });
    const hasPursuitTruck = state.monsterTrucks.some(function (mt) { return mt.role === 'pursuitTruck'; });

    if (!hasTankAhead && now - state.lastHazardSpawnAt > 1400) {
      state.lastHazardSpawnAt = now;
      const colRatio = laneCols[Math.floor(Math.random() * laneCols.length)];
      state.monsterTrucks.push({
        role: 'tank',
        x: width * colRatio,
        y: 34,
        vx: 0,
        vy: 1.25,
        hp: 4,
        lastShotAt: now - 800
      });
    }

    if (!hasPursuitCar && now - state.lastHazardSpawnAt > 1600) {
      state.lastHazardSpawnAt = now;
      const colRatio = laneCols[Math.floor(Math.random() * laneCols.length)];
      state.droids.push({
        role: 'pursuitCar',
        x: width * colRatio,
        y: height - 30,
        vx: 0,
        vy: -1.35,
        hp: 2,
        lastShotAt: now - 700
      });
    }

    if (!hasPursuitTruck && now - state.lastHazardSpawnAt > 1800) {
      state.lastHazardSpawnAt = now;
      const colRatio = laneCols[Math.floor(Math.random() * laneCols.length)];
      state.monsterTrucks.push({
        role: 'pursuitTruck',
        x: width * colRatio,
        y: height - 28,
        vx: 0,
        vy: -1.05,
        hp: 3,
        lastShotAt: now - 900
      });
    }

    // Update advancing tank (moves down from top and fires missiles)
    for (let t = state.monsterTrucks.length - 1; t >= 0; t--) {
      const mt = state.monsterTrucks[t];
      if (mt.role === 'tank') {
        mt.y += mt.vy;
        mt.x += Math.sin(now * 0.002 + t) * 0.9;
        if (now - (mt.lastShotAt || 0) > 2100 && mt.y < height * 0.65) {
          mt.lastShotAt = now;
          spawnEnemyAttack(mt.x, mt.y + CONFIG.detroit.tankH * 0.35, anchorX, anchorY, 'missile', now);
        }
        if (mt.y > height + 65) state.monsterTrucks.splice(t, 1);
      } else {
        // Pursuit truck trails behind and fires lasers/bullets forward toward player
        mt.y += mt.vy;
        mt.x += (anchorX - mt.x) * 0.008;
        if (now - (mt.lastShotAt || 0) > 1850 && mt.y > height * 0.35) {
          mt.lastShotAt = now;
          spawnEnemyAttack(mt.x, mt.y - CONFIG.detroit.truckH * 0.35, anchorX, anchorY, 'laser', now);
        }
        if (mt.y < -65) state.monsterTrucks.splice(t, 1);
      }
    }

    // Update pursuit car trailing behind and firing lasers/bullets forward
    for (let d = state.droids.length - 1; d >= 0; d--) {
      const dr = state.droids[d];
      dr.y += dr.vy;
      dr.x += (anchorX - dr.x) * 0.012;
      if (now - (dr.lastShotAt || 0) > 1550 && dr.y > height * 0.35) {
        dr.lastShotAt = now;
        spawnEnemyAttack(dr.x, dr.y - CONFIG.detroit.topDownCarH * 0.35, anchorX, anchorY, 'laser', now);
      }
      if (dr.y < -65) state.droids.splice(d, 1);
    }

    // Update enemy missiles & lasers and check dome/hit interaction
    const shieldActive = now < state.domeUntil;
    for (let p = state.enemyProjectiles.length - 1; p >= 0; p--) {
      const ep = state.enemyProjectiles[p];
      ep.x += ep.vx;
      ep.y += ep.vy;

      if (ep.x < -25 || ep.x > width + 25 || ep.y < -25 || ep.y > height + 25) {
        state.enemyProjectiles.splice(p, 1);
        continue;
      }

      const hitRadius = shieldActive ? 42 : 24;
      if (Math.hypot(ep.x - anchorX, ep.y - anchorY) <= ep.r + hitRadius) {
        state.enemyProjectiles.splice(p, 1);
        state.lastHitAt = now;
        if (shieldActive) {
          triggerDomeOvercharge(
            anchorX,
            anchorY,
            ep.kind === 'missile' ? '⚡ MISSILE ABSORBED -> OVERCHARGE!' : '⚡ LASER ABSORBED -> OVERCHARGE!'
          );
          awardPoints(75, 4);
        } else {
          // Getting hit powers up dome overcharge so activating shield or firing back hits harder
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
        state.sprites.pursuitCar
      );
    });

    state.monsterTrucks.forEach(function (mt) {
      if (mt.role === 'tank') {
        drawVehicleSprite(
          ctx,
          mt.x,
          mt.y,
          CONFIG.detroit.tankW,
          CONFIG.detroit.tankH,
          state.sprites.arboralTank
        );
      } else {
        drawVehicleSprite(
          ctx,
          mt.x,
          mt.y,
          CONFIG.detroit.truckW,
          CONFIG.detroit.truckH,
          state.sprites.pursuitTruck
        );
      }
    });

    state.enemyProjectiles.forEach(function (ep) {
      ctx.save();
      if (ep.kind === 'missile') {
        ctx.fillStyle = '#f97316';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(ep.x, ep.y, ep.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#f43f5e';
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

  function drawDomeAndOverchargeBadge(ctx, anchorX, anchorY, now) {
    const shieldActive = now < state.domeUntil;
    const overchargeActive = now < state.domeOverchargeUntil || state.domeOverchargeStacks > 0;

    ctx.save();
    if (shieldActive) {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.9)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(anchorX, anchorY, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (overchargeActive) {
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(anchorX, anchorY, 38, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (overchargeActive) {
      ctx.font = '900 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fb923c';
      ctx.fillText('⚡ OVERCHARGE x' + Math.max(1, state.domeOverchargeStacks), anchorX, anchorY + 54);
    }
    ctx.restore();
  }

  function renderDetroitLayer(ctx, width, height, playerRect, now, opts) {
    boostPlayfieldScale();
    preloadCampaignSprites();
    if (typeof opts?.lap === 'number') state.detroitLap = Math.max(1, Math.min(CONFIG.detroit.totalLaps, opts.lap));
    state.perspective = 'top-down';

    const anchorX = (playerRect && typeof playerRect.x === 'number')
      ? playerRect.x + (playerRect.w || 36) * 0.5
      : (state.currentCarX || width * 0.5);
    const anchorY = (playerRect && typeof playerRect.y === 'number')
      ? playerRect.y + (playerRect.h || 36) * 0.5
      : (state.currentCarY || height * 0.72);
    state.currentCarX = anchorX;
    state.currentCarY = anchorY;

    updateRoadHazards(width, height, anchorX, anchorY, now);
    updateAndDrawSectorOrbs(ctx, 'detroit', width, height, anchorX, anchorY, now < state.turboUntil, now);
    drawRoadHazards(ctx, now);
    drawDomeAndOverchargeBadge(ctx, anchorX, anchorY, now);
    stepAndDrawEffects(ctx);
  }

  function drawWakanDrillRigs(ctx) {
    state.wakanDrillRigs.forEach(function (rig) {
      if (!rig || !rig.active) return;
      ctx.save();
      ctx.translate(rig.x, rig.y);

      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-14, 8);
      ctx.lineTo(-8, -12);
      ctx.lineTo(8, -12);
      ctx.lineTo(14, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (rig.shieldHp > 0) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, -2, 20, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function drawWakanBossVariant(ctx, boss, width, height, now) {
    if (!state.wakanBossUnlocked || state.wakanBossHp <= 0 || !boss) return;

    const x = Math.min(width - CONFIG.wakan.bossSubW * 0.52, width * 0.72);
    const y = Math.max(72, height * 0.34);
    const bob = Math.sin(now * 0.005) * 3.0;
    const primarySpr = boss.spriteKey ? state.sprites[boss.spriteKey] : null;
    const fallbackSpr = boss.fallbackKey ? state.sprites[boss.fallbackKey] : null;
    const bossSpr = isSpriteReady(primarySpr)
      ? primarySpr
      : (isSpriteReady(fallbackSpr) ? fallbackSpr : null);

    if (!bossSpr) return;

    const w = CONFIG.wakan.bossSubW;
    const h = CONFIG.wakan.bossSubH;
    const trimColor = boss.trim || '#c084fc';

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.drawImage(bossSpr, -w * 0.5, -h * 0.5, w, h);

    const barW = 148;
    const barH = 8;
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
    ctx.fillStyle = trimColor;
    ctx.fillText(boss.name + ' • ' + Math.round(pct * 100) + '%', 0, -h * 0.70);
    ctx.restore();
  }

  function updateAndDrawWakanDroids(ctx, width, height, now) {
    const allRigsDown = state.wakanDrillRigs.length > 0 && state.wakanDrillRigs.every(function (r) { return !r.active; });
    if (allRigsDown && !state.wakanBossUnlocked) {
      state.wakanBossUnlocked = true;
      state.wakanBossHp = state.wakanActiveBoss.maxHp || 1800;
      state.wakanBossMaxHp = state.wakanBossHp;
      announceWalkieDispatch(state.wakanActiveBoss.banter);
    }

    if (!state.wakanBossUnlocked && now - state.lastWakanDroidSpawnAt > 2500 && state.wakanDroids.length < 2) {
      state.lastWakanDroidSpawnAt = now;
      state.wakanDroids.push({
        x: width + 32,
        y: 56 + Math.random() * (height * 0.38),
        vx: -1.75,
        phase: Math.random() * Math.PI * 2
      });
    }

    for (let i = state.wakanDroids.length - 1; i >= 0; i--) {
      const dr = state.wakanDroids[i];
      dr.phase += 0.06;
      dr.x += dr.vx;
      dr.y += Math.sin(dr.phase) * 0.7;
      if (dr.x < -40) {
        state.wakanDroids.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(dr.x, dr.y);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, CONFIG.wakan.droidW * 0.46, CONFIG.wakan.droidH * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(-4, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function renderWakanLayer(ctx, width, height, playerRect, now) {
    preloadCampaignSprites();
    state.perspective = 'side-scroll';

    if (state.wakanDrillRigs.length < 3) {
      state.wakanDrillRigs = [
        { x: width * 0.26, y: height - 20, active: true, shieldHp: 2, hp: 2 },
        { x: width * 0.52, y: height - 18, active: true, shieldHp: 2, hp: 2 },
        { x: width * 0.78, y: height - 20, active: true, shieldHp: 2, hp: 2 }
      ];
    }

    const wave = Math.max(1, Math.min(CONFIG.wakan.totalWaves, state.wakanWave));
    const currentBoss = getWakanBossForWave(wave);
    state.wakanActiveBoss = currentBoss;
    if (state.lastAnnouncedWakanWave !== wave) {
      state.lastAnnouncedWakanWave = wave;
      state.wakanBossUnlocked = false;
      state.wakanBossHp = currentBoss.maxHp;
      state.wakanBossMaxHp = currentBoss.maxHp;
      state.wakanDrillRigs = [
        { x: width * 0.26, y: height - 20, active: true, shieldHp: 2, hp: 2 },
        { x: width * 0.52, y: height - 18, active: true, shieldHp: 2, hp: 2 },
        { x: width * 0.78, y: height - 20, active: true, shieldHp: 2, hp: 2 }
      ];
    }

    const subX = (playerRect && typeof playerRect.x === 'number') ? playerRect.x + (playerRect.w || 36) * 0.5 : width * 0.28;
    const subY = (playerRect && typeof playerRect.y === 'number') ? playerRect.y + (playerRect.h || 36) * 0.5 : height * 0.54;

    if (now - state.lastPressureTickAt > 260) {
      state.lastPressureTickAt = now;
      state.hullPressure = Math.min(70, Math.max(30, state.hullPressure + Math.sin(now * 0.002) * 0.6));
    }

    ctx.save();
    drawWakanDrillRigs(ctx);
    updateAndDrawWakanDroids(ctx, width, height, now);
    drawWakanBossVariant(ctx, currentBoss, width, height, now);
    updateAndDrawSectorOrbs(ctx, 'wakan', width, height, subX, subY, false, now);
    ctx.restore();

    stepAndDrawEffects(ctx);
  }

  function drawFleetChronoLockInCampaign(ctx, w, h, now) {
    const spr = state.sprites.chronolockShipDown;
    if (!ctx || !isSpriteReady(spr)) return;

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

    const bx = bossObj ? bossObj.x : w * 0.34;
    const by = bossObj ? bossObj.y : h * 0.26 + Math.sin(now * 0.003) * 4;
    const bw = Math.min(116, Math.max(76, (bossObj && (bossObj.width || bossObj.w)) || CONFIG.fleet.chronoLockW));
    const bh = Math.min(124, Math.max(84, (bossObj && (bossObj.height || bossObj.h)) || CONFIG.fleet.chronoLockH));

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(spr, bx - bw * 0.5, by - bh * 0.5, bw, bh);
    ctx.restore();
  }

  function renderUnitedBloodlineBeam(ctx, shipPositions, width, height, now) {
    const ts = now || Date.now();
    const alreadyRenderedThisTick = Math.abs(ts - state.lastFleetRenderTs) < 12;
    if (!alreadyRenderedThisTick) {
      state.lastFleetFrameAt = ts;
      state.lastFleetRenderTs = ts;
    }

    const w = width || (ctx.canvas && ctx.canvas.width) || 360;
    const h = height || (ctx.canvas && ctx.canvas.height) || 260;
    state.perspective = 'top-down';

    const midShip = Array.isArray(shipPositions) && shipPositions.length >= 2 ? shipPositions[1] : null;
    const originX = Math.max(28, Math.min(w - 28, (midShip && typeof midShip.x === 'number' ? midShip.x : (w * 0.50 + state.fleetBankOffsetPx))));
    const originY = (midShip && typeof midShip.y === 'number' ? midShip.y - 24 : h * 0.68);

    drawFleetChronoLockInCampaign(ctx, w, h, ts);

    if (!alreadyRenderedThisTick) {
      updateAndDrawSectorOrbs(ctx, 'fleet', w, h, originX, originY, false, ts);
    }
  }

  function bindCampaignControlsOnce() {
    if (window._rflCampaignInputBound) return;
    window._rflCampaignInputBound = true;

    window.addEventListener('keydown', function (ev) {
      if (state.activeSector === 'fleet') {
        if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
          state.fleetBankOffsetPx = Math.max(-110, state.fleetBankOffsetPx - 26);
        } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
          state.fleetBankOffsetPx = Math.min(110, state.fleetBankOffsetPx + 26);
        }
      }
    }, true);

    document.addEventListener('click', function (ev) {
      const btn = ev.target && ev.target.closest ? ev.target.closest('button,[role="button"],.btn') : null;
      if (!btn) return;
      if (btn.closest('#rfl-sector-squad-bar, #rfl-bridge-modal')) return;
      const lbl = ((btn.textContent || '') + ' ' + (btn.id || '')).toLowerCase();

      if (state.activeSector === 'fleet' || getActiveFleetCanvas()) {
        if (lbl.indexOf('bank left') !== -1) state.fleetBankOffsetPx = Math.max(-110, state.fleetBankOffsetPx - 26);
        else if (lbl.indexOf('bank right') !== -1) state.fleetBankOffsetPx = Math.min(110, state.fleetBankOffsetPx + 26);
      }

      if (state.activeSector === 'detroit') {
        if (lbl.indexOf('shield') !== -1 || lbl.indexOf('dome') !== -1 || lbl.indexOf('shockwave') !== -1) {
          activateKineticDome(5000);
        } else if (lbl.indexOf('volt') !== -1 || lbl.indexOf('beam') !== -1 || lbl.indexOf('seeker') !== -1) {
          fireKineticMissilesAndProjectiles(state.currentCarX, state.currentCarY, 360, 320);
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
    if (resolvedSector) state.activeSector = resolvedSector;
    if (typeof o.lap === 'number') state.detroitLap = Math.max(1, Math.min(CONFIG.detroit.totalLaps, o.lap));
    if (typeof o.cycle === 'number') state.fleetCycle = Math.max(1, Math.min(CONFIG.fleet.totalCycles, o.cycle));
    if (typeof o.wave === 'number') state.wakanWave = Math.max(1, Math.min(CONFIG.wakan.totalWaves, o.wave));

    if (state.activeSector === 'detroit') {
      renderDetroitLayer(ctx, width, height, o.playerRect, now, o);
    } else if (state.activeSector === 'wakan') {
      renderWakanLayer(ctx, width, height, o.playerRect, now);
    } else if (state.activeSector === 'fleet') {
      state.perspective = 'top-down';
      renderUnitedBloodlineBeam(ctx, o.shipPositions, width, height, now);
      stepAndDrawEffects(ctx);
    }
  }

  preloadCampaignSprites();
  bindCampaignControlsOnce();

  window.RFLCampaigns = {
    version: '2.88',
    config: CONFIG,
    state,
    updateAndRender,
    renderUnitedBloodlineBeam,
    preloadCampaignSprites,
    activateKineticDome,
    fireKineticMissilesAndProjectiles,
    setSector: function (sector) {
      state.activeSector = sector;
      state.perspective = sector === 'wakan' ? 'side-scroll' : 'top-down';
      state.sectorOrbs = { detroit: [], wakan: [], fleet: [] };
      state.popups = [];
      state.sparks = [];
      state.droids = [];
      state.monsterTrucks = [];
      state.enemyProjectiles = [];
      state.wakanDroids = [];
      state.wakanBossUnlocked = false;
      state.lastAnnouncedWakanWave = 0;
      state.detroitStreetKills = 0;
      state.detroitBossActive = false;
      state.beams = [];
      state.domeOverchargeStacks = 0;
      state.domeOverchargeUntil = 0;
    }
  };

  if (window.RFLBridge) {
    window.RFLBridge.campaigns = window.RFLCampaigns;
    if (typeof window.RFLBridge.linkModules === 'function') window.RFLBridge.linkModules();
  }
})();
