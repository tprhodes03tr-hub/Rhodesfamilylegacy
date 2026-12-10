/**
 * rfl-vanguard-campaigns.js (v2.87 - Wired exact uploaded filenames:
 * Screenshot_20261210_125859_Chrome.png, Screenshot_20261209_224635_Chrome.png,
 * and 1796936787369.png into Detroit '313 Grid)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded && window.RFLCampaignsVersion === '2.87') return;
  window.RFLCampaignsLoaded = true;
  window.RFLCampaignsVersion = '2.87';

  const REPO_PAGES_BASE = 'https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/';

  const UPLOADED_DETROIT_FILES = {
    slot1: 'Screenshot_20261210_125859_Chrome.png',
    slot2: 'Screenshot_20261209_224635_Chrome.png',
    slot3: '1796936787369.png'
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
      topDownCarW: 52,
      topDownCarH: 76,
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
    beams: [],
    lastHazardSpawnAt: 0,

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
    popups: [],
    sparks: [],
    sprites: {}
  };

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
    loadSprite('uploadedVehicle1', UPLOADED_DETROIT_FILES.slot1);
    loadSprite('uploadedVehicle2', UPLOADED_DETROIT_FILES.slot2);
    loadSprite('uploadedVehicle3', UPLOADED_DETROIT_FILES.slot3);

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

  function pickDetroitUploadedSprite(kind, facing, isBoss) {
    if (isBoss) {
      return [state.sprites.uploadedVehicle3, state.sprites.uploadedVehicle2, state.sprites.uploadedVehicle1].find(isSpriteReady) || null;
    }
    if (kind === 'truck') {
      return (facing === 'front'
        ? [state.sprites.uploadedVehicle2, state.sprites.uploadedVehicle3, state.sprites.uploadedVehicle1]
        : [state.sprites.uploadedVehicle3, state.sprites.uploadedVehicle2, state.sprites.uploadedVehicle1]
      ).find(isSpriteReady) || null;
    }
    return (facing === 'front'
      ? [state.sprites.uploadedVehicle1, state.sprites.uploadedVehicle2, state.sprites.uploadedVehicle3]
      : [state.sprites.uploadedVehicle2, state.sprites.uploadedVehicle1, state.sprites.uploadedVehicle3]
    ).find(isSpriteReady) || null;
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
    state.popups.push({ x, y, vy: -1.0, text, color: color || '#fde047', alpha: 1 });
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

  function activateKineticDome(durationMs) {
    const now = Date.now();
    state.domeUntil = Math.max(state.domeUntil, now + (typeof durationMs === 'number' ? durationMs : 4500));

    if (state.activeSector === 'detroit') {
      for (let d = state.droids.length - 1; d >= 0; d--) {
        state.droids.splice(d, 1);
        state.detroitStreetKills += 1;
      }
      for (let t = state.monsterTrucks.length - 1; t >= 0; t--) {
        const mt = state.monsterTrucks[t];
        mt.hp = (mt.hp || 2) - 2;
        if (mt.hp <= 0) {
          state.monsterTrucks.splice(t, 1);
          state.detroitStreetKills += 1;
          awardPoints(150, 8);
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
    const x1 = typeof px === 'number' ? px : cw * 0.5;
    const y1 = typeof py === 'number' ? py : ch * 0.72;

    if (state.activeSector === 'detroit') {
      state.beams.push({ x1, y1, x2: x1, y2: 12, color: '#38bdf8', width: 2.5, life: 1 });
      for (let d = state.droids.length - 1; d >= 0; d--) {
        const dr = state.droids[d];
        if (Math.abs(dr.x - x1) < 42) {
          state.droids.splice(d, 1);
          state.detroitStreetKills += 1;
          awardPoints(100, 5);
          addPopup(dr.x, dr.y - 10, '+100', '#38bdf8');
        }
      }
      for (let t = state.monsterTrucks.length - 1; t >= 0; t--) {
        const mt = state.monsterTrucks[t];
        if (Math.abs(mt.x - x1) < 48) {
          mt.hp = (mt.hp || 2) - 1;
          addPopup(mt.x, mt.y - 12, 'HIT', '#fde047');
          if (mt.hp <= 0) {
            state.monsterTrucks.splice(t, 1);
            state.detroitStreetKills += 1;
            awardPoints(180, 10);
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
          r: kind === 'gold' ? 7 : 8.5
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

      if (Math.hypot(orb.x - anchorX, orb.y - anchorY) <= orb.r + 22) {
        if (orb.kind === 'gold') {
          state.orbStreakCount += 1;
          awardPoints(85, 5);
          addPopup(orb.x, orb.y - 12, '+85 ORB', '#fde047');
        } else {
          state.turboUntil = Math.max(state.turboUntil, now + 1500);
          state.domeUntil = Math.max(state.domeUntil, now + 2200);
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
      ctx.lineWidth = bm.width || 2.2;
      ctx.beginPath();
      ctx.moveTo(bm.x1, bm.y1);
      ctx.lineTo(bm.x2, bm.y2);
      ctx.stroke();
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

  function drawSyndicateVehicle(ctx, x, y, w, h, spr) {
    if (!isSpriteReady(spr)) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.drawImage(spr, -w * 0.5, -h * 0.5, w, h);
    ctx.restore();
  }

  function updateRoadHazards(width, height, now) {
    const laneCols = [0.24, 0.50, 0.76];

    if (!state.detroitBossActive && state.detroitStreetKills >= CONFIG.detroit.streetKillsForBoss) {
      state.detroitBossActive = true;
      state.monsterTrucks.push({
        x: width * 0.50,
        y: 34,
        vx: 0,
        vy: 1.0,
        facing: 'front',
        hp: 4,
        maxHp: 4,
        isBoss: true
      });
    }

    const activeEnemies = state.droids.length + state.monsterTrucks.length;
    if (now - state.lastHazardSpawnAt > 1950 && activeEnemies < 3) {
      state.lastHazardSpawnAt = now;
      const colRatio = laneCols[Math.floor(Math.random() * laneCols.length)];
      const spawnOncoming = Math.random() < 0.55;
      const facing = spawnOncoming ? 'front' : 'rear';

      if (Math.random() < 0.45) {
        state.monsterTrucks.push({
          x: width * colRatio,
          y: spawnOncoming ? 24 : height - 24,
          vx: 0,
          vy: spawnOncoming ? 2.0 : -1.4,
          facing: facing,
          hp: 2,
          maxHp: 2
        });
      } else {
        state.droids.push({
          x: width * colRatio,
          y: spawnOncoming ? 24 : height - 24,
          vx: 0,
          vy: spawnOncoming ? 2.4 : -1.7,
          facing: facing
        });
      }
    }

    for (let d = state.droids.length - 1; d >= 0; d--) {
      const dr = state.droids[d];
      dr.x += dr.vx;
      dr.y += dr.vy;
      if (dr.x < -44 || dr.x > width + 44 || dr.y < -44 || dr.y > height + 44) {
        state.droids.splice(d, 1);
      }
    }

    for (let t = state.monsterTrucks.length - 1; t >= 0; t--) {
      const mt = state.monsterTrucks[t];
      mt.x += mt.vx;
      mt.y += mt.vy;
      if (mt.isBoss && mt.y > height * 0.24) {
        mt.vy = 0;
        mt.x += Math.sin(now * 0.002) * 1.2;
      }
      if (mt.x < -58 || mt.x > width + 58 || mt.y < -58 || mt.y > height + 58) {
        state.monsterTrucks.splice(t, 1);
      }
    }
  }

  function drawRoadHazards(ctx) {
    ctx.save();
    state.droids.forEach(function (dr) {
      const upSpr = pickDetroitUploadedSprite('car', dr.facing, false);
      const carSpr = upSpr || (dr.facing === 'front' ? state.sprites.ouroborosCarFront : state.sprites.ouroborosCarRear);
      drawSyndicateVehicle(ctx, dr.x, dr.y, CONFIG.detroit.topDownCarW, CONFIG.detroit.topDownCarH, carSpr);
    });

    state.monsterTrucks.forEach(function (mt) {
      const upSpr = pickDetroitUploadedSprite('truck', mt.facing, Boolean(mt.isBoss));
      const truckSpr = upSpr || (mt.facing === 'front' ? state.sprites.ouroborosTruckFront : state.sprites.ouroborosTruckRear);
      const scale = mt.isBoss ? 1.16 : 1.0;
      drawSyndicateVehicle(
        ctx,
        mt.x,
        mt.y,
        Math.round(58 * scale),
        Math.round(80 * scale),
        truckSpr
      );
    });
    ctx.restore();
  }

  function renderDetroitLayer(ctx, width, height, playerRect, now, opts) {
    preloadCampaignSprites();
    if (typeof opts?.lap === 'number') state.detroitLap = Math.max(1, Math.min(CONFIG.detroit.totalLaps, opts.lap));
    state.perspective = 'top-down';

    updateRoadHazards(width, height, now);

    const anchorX = (playerRect && typeof playerRect.x === 'number')
      ? playerRect.x + (playerRect.w || 36) * 0.5
      : (state.currentCarX || width * 0.5);
    const anchorY = (playerRect && typeof playerRect.y === 'number')
      ? playerRect.y + (playerRect.h || 36) * 0.5
      : (state.currentCarY || height * 0.72);

    updateAndDrawSectorOrbs(ctx, 'detroit', width, height, anchorX, anchorY, now < state.turboUntil, now);
    drawRoadHazards(ctx);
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
    version: '2.87',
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
      state.wakanDroids = [];
      state.wakanBossUnlocked = false;
      state.lastAnnouncedWakanWave = 0;
      state.detroitStreetKills = 0;
      state.detroitBossActive = false;
      state.beams = [];
    }
  };

  if (window.RFLBridge) {
    window.RFLBridge.campaigns = window.RFLCampaigns;
    if (typeof window.RFLBridge.linkModules === 'function') window.RFLBridge.linkModules();
  }
})();
