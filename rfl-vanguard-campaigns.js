/**
 * rfl-vanguard-campaigns.js (v2.75 - Clean baseline with side-scrolling freeway removed,
 * isolated sector orbs, Wakan trench & Star Fleet combat without touching rfl-bridge.js or Games.html)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded && window.RFLCampaignsVersion === '2.75') return;
  window.RFLCampaignsLoaded = true;
  window.RFLCampaignsVersion = '2.75';

  const REPO_PAGES_BASE = 'https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/';
  const BOSS_ROSTER = ['Chrono Lock', 'Apex Volt', 'Magma Weaver', 'Prism Ghost'];

  const WAKAN_BOSS_ROSTER = [
    {
      id: 'dread_harmonic',
      name: 'DREAD HARMONIC',
      spriteKey: 'dreadHarmonicSub',
      fallbackKey: 'magmaWeaver',
      powerName: 'SONIC RING & TORPEDO SALVO',
      trim: '#c084fc',
      boltColor: '#e879f9',
      maxHp: 1800,
      banter: "Wakan (Trench): 'Dread Harmonic's dreadnought sub is locking onto the trio—watch his sonic rings and torpedo salvos!'"
    },
    {
      id: 'gnawbite_saw',
      name: 'GNAWBITE',
      spriteKey: 'gnawbiteSub',
      fallbackKey: 'magmaWeaver',
      powerName: 'MAGMA MISSILE LAUNCHER',
      trim: '#f97316',
      boltColor: '#fb923c',
      maxHp: 1950,
      banter: "Wakan (Trench): 'Gnawbite's magma-saw dreadnought surfaced at the end of the trench—sink him to advance!'"
    },
    {
      id: 'magma_weaver',
      name: 'MAGMA WEAVER',
      spriteKey: 'magmaWeaver',
      fallbackKey: 'gnawbiteSub',
      powerName: 'MOLTEN SEEKER BARRAGE',
      trim: '#fb7185',
      boltColor: '#fb7185',
      maxHp: 2100,
      banter: "Marcus Prime (313): 'Magma Weaver's heavy vessel is guarding the abyssal gate—focus fire on her hull!'"
    }
  ];

  const TIER_UNDERGLOW = {
    1: { core: 'rgba(125, 211, 252, 0.16)', ring: '#7dd3fc', label: 'ICE CYAN' },
    2: { core: 'rgba(59, 130, 246, 0.18)', ring: '#3b82f6', label: 'COBALT GRID' },
    3: { core: 'rgba(168, 85, 247, 0.18)', ring: '#c084fc', label: 'BIO-VIOLET' },
    4: { core: 'rgba(16, 185, 129, 0.20)', ring: '#34d399', label: 'MARROW EMERALD' },
    5: { core: 'rgba(245, 158, 11, 0.22)', ring: '#fbbf24', label: 'SOLAR AMBER' },
    6: { core: 'rgba(253, 224, 71, 0.25)', ring: '#fde047', label: 'LIVING NEXUS' }
  };

  const CONFIG = {
    detroit: {
      totalLaps: 15,
      topDownCarW: 50,
      topDownCarH: 74,
      streetKillsForBoss: 6
    },
    wakan: {
      totalWaves: 15,
      maxDepthMeters: 5000,
      safePressureMin: 30,
      safePressureMax: 70,
      torpedoSalvoCount: 2,
      escortPulseDurationMs: 1500,
      playerSubW: 96,
      playerSubH: 42,
      droidW: 54,
      droidH: 26,
      bossSubW: 156,
      bossSubH: 68
    },
    fleet: {
      totalCycles: 5,
      sideScrollLanes: [0.22, 0.42, 0.62, 0.80],
      topDownWingSpreadRatio: 0.25,
      sideScrollWingOffsetPx: 58,
      beamBaseDmg: 340,
      beamSurgeDmg: 680,
      chronolockMultiplier: 2.35,
      chronolockPowerScale: 0.65,
      chronolockMaxHp: 2400,
      fallTriggerMs: 750,
      transwarpDurationMs: 1650,
      droidsForBoss: 6
    }
  };

  function getFleetStageMode(indexOrCycle) {
    if (state.fleetSideScrollForced) return 'side-scroll';
    const idx = Math.max(1, Number(indexOrCycle || 1));
    return idx % 2 === 0 ? 'side-scroll' : 'top-down';
  }

  function getBossForStage(stageNum) {
    return BOSS_ROSTER[(Math.max(1, Number(stageNum || 1)) - 1) % BOSS_ROSTER.length];
  }

  function getWakanBossForWave(waveNum) {
    return WAKAN_BOSS_ROSTER[(Math.max(1, Number(waveNum || 1)) - 1) % WAKAN_BOSS_ROSTER.length];
  }

  function getSectorTier(sector) {
    try {
      if (window.RFLBridge && typeof window.RFLBridge.getTier === 'function') {
        return Math.min(6, Math.max(1, Number(window.RFLBridge.getTier(sector) || 1)));
      }
    } catch (_) {}
    return 1;
  }

  const state = {
    enabled: true,
    activeSector: 'detroit',
    perspective: 'top-down',
    detroitLap: 1,
    detroitStreetKills: 0,
    detroitBossActive: false,

    turboUntil: 0,
    turboMultiplier: 1.0,
    currentCarX: null,
    currentCarY: null,
    lastTopDownCarX: null,
    lastTopDownCarY: null,
    carWrecked: false,
    preferredRig: 'car',
    nightCruiseMode: false,
    radioAudioCtx: null,
    radioTimer: null,

    threatsActive: false,
    playerShotUntil: 0,
    droids: [],
    monsterTrucks: [],
    villainAttacks: [],
    lastVillainAttackAt: 0,
    beams: [],
    missiles: [],
    lastHazardSpawnAt: 0,
    shakeUntil: 0,
    shakeMag: 2.5,
    flashUntil: 0,
    flashColor: 'rgba(251, 191, 36, 0.24)',

    sectorOrbs: { detroit: [], wakan: [], fleet: [] },
    lastOrbSpawnAt: { detroit: 0, wakan: 0, fleet: 0 },
    orbStreakCount: 0,

    lastHullValue: 100,

    wakanWave: 1,
    lastAnnouncedWakanWave: 0,
    wakanActiveBoss: WAKAN_BOSS_ROSTER[0],
    wakanBossHp: 1800,
    wakanBossMaxHp: 1800,
    wakanBossUnlocked: false,
    wakanChapterClearedUntil: 0,
    wakanDepthMeters: 200,
    hullPressure: 50,
    lastPressureTickAt: 0,
    lastPressureStressDmgAt: 0,
    sonarPulseRadius: 0,
    sonarPulseActive: false,
    wakanEscortActiveUntil: 0,
    wakanEscortStartedAt: 0,
    wakanDepthChargeDropped: false,
    wakanBubbles: [],
    wakanHydroPumps: [],
    wakanDrillRigs: [],
    wakanDroids: [],
    lastWakanDroidSpawnAt: 0,

    fleetCycle: 1,
    fleetEnemyIndex: 1,
    lastFleetStageNum: 1,
    activeBossName: 'Chrono Lock',
    fleetSideScrollForced: false,
    transwarpStartedAt: 0,
    transwarpUntil: 0,
    transwarpTargetMode: 'side-scroll',
    portalFlashFired: false,
    warpStars: [],
    fleetStars: [],
    fleetBankOffsetPx: 0,
    fleetSideLaneIdx: 1,
    fleetSideLaneYRatio: 0.42,
    trinityBeamUntil: 0,
    trinityBeamIsSurge: false,
    lastFleetHitAt: 0,
    lastFleetFrameAt: 0,
    lastFleetRenderTs: 0,
    fleetSurgeAccumMs: 0,
    crippledFlagship: null,
    fleetDroids: [],
    fleetDroidsCleared: 0,
    fleetBossUnlocked: false,
    lastFleetDroidSpawnAt: 0,

    chronoBoss: {
      active: false,
      hp: 2400,
      maxHp: 2400,
      xRatio: 0.77,
      yRatio: 0.46,
      phase: 0,
      lastBoltAt: 0,
      bolts: []
    },

    wingmanAerial: {
      active: false,
      startedAt: 0,
      durationMs: 2400,
      maneuverIndex: 0,
      nextManeuverIndex: 0,
      volleyFired: false,
      aminaTrail: [],
      zokitoTrail: []
    },

    domeUntil: 0,
    popups: [],
    sparks: [],
    smokePuffs: [],
    sprites: {},
    helixPhase: 0
  };

  function getSpriteCandidates(fileName) {
    const prefix = (window.RFLBridge && typeof window.RFLBridge.getRootPrefix === 'function')
      ? window.RFLBridge.getRootPrefix()
      : './';
    return Array.from(new Set(['./' + fileName, prefix + fileName, REPO_PAGES_BASE + fileName]));
  }

  function loadSprite(key, primaryFile, fallbackFile) {
    if (state.sprites[key]) return state.sprites[key];
    const candidates = getSpriteCandidates(primaryFile);
    if (fallbackFile) candidates.push.apply(candidates, getSpriteCandidates(fallbackFile));

    const img = new Image();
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
    loadSprite('ouroborosCarRear', 'ouroboros-car-rear.png');
    loadSprite('ouroborosCarFront', 'ouroboros-car-front.png');
    loadSprite('ouroborosCarSide', 'ouroboros-car-side.png');
    loadSprite('ouroborosTruckRear', 'ouroboros-truck-rear.png');
    loadSprite('ouroborosTruckFront', 'ouroboros-truck-front.png');
    loadSprite('ouroborosTruckSide', 'ouroboros-truck-side.png');
    loadSprite('marcusCycleHelix', 'marcus-prime-313-cycle-helix.png', '25749.png');
    loadSprite('zokitoInterceptor', 'zokito-star-interceptor-helix.png');

    loadSprite('wakanSub', 'wakan-sub-side-helix.png');
    loadSprite('dreadHarmonicSub', 'dread-harmonic-sub.png', 'magma-weaver.png');
    loadSprite('gnawbiteSub', 'gnawbite-sub.png', 'magma-weaver.png');
    loadSprite('magmaWeaver', 'magma-weaver.png', 'gnawbite-sub.png');

    loadSprite('chronolockShipDown', 'chronolock-ship-down.png');
    loadSprite('chronolockShipSide', 'chronolock-ship-side.png');
    loadSprite('vanguardShip', 'vanguard-starship-top-helix.png');
  }

  function isSpriteReady(spr) {
    return Boolean(spr && spr.complete && spr.naturalWidth > 0 && !spr._rflFailed);
  }

  function drawWhiteBackedSprite(ctx, spr, dx, dy, dw, dh) {
    if (!ctx || !isSpriteReady(spr)) return;
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(spr, dx, dy, dw, dh);
    ctx.restore();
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
    if (!/ORBITAL RELAY STATION|VANGUARD FLEET|3-SHIP SURGE|TRANSWARP/i.test(bodyText)) return null;
    const canvases = Array.from(document.querySelectorAll('canvas'));
    return canvases.find(function (c) {
      const r = c.getBoundingClientRect();
      return r.width > 120 && r.height > 80;
    }) || null;
  }

  function triggerShake(ms, mag) {
    state.shakeUntil = Math.max(state.shakeUntil, Date.now() + (ms || 140));
    state.shakeMag = mag || 2.5;
  }

  function triggerScreenFlash(colorRgba, ms) {
    state.flashColor = colorRgba || 'rgba(251, 191, 36, 0.24)';
    state.flashUntil = Math.max(state.flashUntil, Date.now() + (ms || 180));
  }

  function playImpactDrumHit(freqStart, freqEnd) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freqStart || 118, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freqEnd || 42, ctx.currentTime + 0.19);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.21);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
      setTimeout(function () { ctx.close().catch(function () {}); }, 280);
    } catch (_) {}
  }

  function updateAndDrawVillainAttacks(ctx, width, height, targetX, targetY, now) {
    if (!ctx) return;

    if (now - state.lastVillainAttackAt > 2050 && state.villainAttacks.length < 5) {
      state.lastVillainAttackAt = now;

      if (state.activeSector === 'detroit') {
        const srcTruck = state.monsterTrucks[0];
        const srcCar = state.droids[0];
        if (srcTruck) {
          const ang = Math.atan2(targetY - srcTruck.y, targetX - srcTruck.x);
          state.villainAttacks.push({
            type: 'turret_shell',
            x: srcTruck.x,
            y: srcTruck.y,
            vx: Math.cos(ang) * 4.5,
            vy: Math.sin(ang) * 4.5,
            r: 6.5,
            color: '#f97316',
            dmg: 5
          });
        } else if (srcCar) {
          const ang = Math.atan2(targetY - srcCar.y, targetX - srcCar.x);
          state.villainAttacks.push({
            type: 'hood_cannon',
            x: srcCar.x,
            y: srcCar.y,
            vx: Math.cos(ang) * 5.0,
            vy: Math.sin(ang) * 5.0,
            r: 5.5,
            color: '#f43f5e',
            dmg: 4
          });
        }
      } else if (state.activeSector === 'wakan') {
        const boss = state.wakanActiveBoss || WAKAN_BOSS_ROSTER[0];
        const bx = width * 0.75;
        const by = Math.max(66, height * 0.34);

        if (state.wakanBossUnlocked && state.wakanBossHp > 0) {
          if (boss.id === 'dread_harmonic') {
            state.villainAttacks.push({
              type: 'sonic_ring',
              x: bx,
              y: by,
              r: 14,
              maxR: Math.max(width, height) * 0.68,
              color: boss.trim || '#c084fc',
              dmg: 4
            });
            const ang = Math.atan2(targetY - by, targetX - bx);
            state.villainAttacks.push({
              type: 'abyssal_torpedo',
              x: bx - 32,
              y: by + 10,
              vx: Math.cos(ang) * 4.6,
              vy: Math.sin(ang) * 4.6,
              r: 6.5,
              color: '#e879f9',
              dmg: 5
            });
          } else if (boss.id === 'gnawbite_saw') {
            for (let s = -1; s <= 1; s += 2) {
              const ang = Math.atan2((targetY + s * 22) - by, targetX - bx);
              state.villainAttacks.push({
                type: 'abyssal_missile',
                x: bx - 36,
                y: by + s * 12,
                vx: Math.cos(ang) * 4.8,
                vy: Math.sin(ang) * 4.8,
                r: 6.8,
                color: '#fb923c',
                dmg: 6
              });
            }
          } else {
            const ang = Math.atan2(targetY - by, targetX - bx);
            state.villainAttacks.push({
              type: 'abyssal_missile',
              x: bx - 34,
              y: by,
              vx: Math.cos(ang) * 5.0,
              vy: Math.sin(ang) * 5.0,
              r: 6.5,
              color: '#fb7185',
              dmg: 6
            });
          }
        } else if (state.wakanDroids.length > 0) {
          const dr = state.wakanDroids[0];
          const ang = Math.atan2(targetY - dr.y, targetX - dr.x);
          state.villainAttacks.push({
            type: 'abyssal_torpedo',
            x: dr.x,
            y: dr.y,
            vx: Math.cos(ang) * 4.1,
            vy: Math.sin(ang) * 4.1,
            r: 5.5,
            color: '#38bdf8',
            dmg: 4
          });
        }
      }
    }

    ctx.save();
    for (let i = state.villainAttacks.length - 1; i >= 0; i--) {
      const atk = state.villainAttacks[i];
      if (atk.type === 'sonic_ring') {
        atk.r += 3.6;
        const alpha = Math.max(0, 1 - atk.r / atk.maxR);
        ctx.strokeStyle = atk.color;
        ctx.globalAlpha = alpha * 0.78;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(atk.x, atk.y, atk.r, 0, Math.PI * 2);
        ctx.stroke();

        const ringDist = Math.abs(Math.hypot(targetX - atk.x, targetY - atk.y) - atk.r);
        if (ringDist < 14) {
          if (now < state.domeUntil || now < state.turboUntil) {
            addSparks(targetX, targetY, '#c084fc', 7);
            addPopup(targetX, targetY - 14, 'SONIC RING BLOCKED', '#e879f9');
          } else {
            applyHullDamage(atk.dmg);
            addSparks(targetX, targetY, '#f43f5e', 8);
            addPopup(targetX, targetY - 14, 'SONIC HIT -' + atk.dmg + '%', '#f43f5e');
          }
          state.villainAttacks.splice(i, 1);
          continue;
        }
        if (atk.r >= atk.maxR) state.villainAttacks.splice(i, 1);
        continue;
      }

      atk.x += atk.vx;
      atk.y += atk.vy;
      if (atk.x < -28 || atk.x > width + 28 || atk.y < -28 || atk.y > height + 28) {
        state.villainAttacks.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = 0.94;
      if (atk.type === 'abyssal_torpedo' || atk.type === 'abyssal_missile') {
        const ang = Math.atan2(atk.vy, atk.vx);
        ctx.save();
        ctx.translate(atk.x, atk.y);
        ctx.rotate(ang);
        ctx.fillStyle = atk.color;
        ctx.beginPath();
        ctx.roundRect(-9, -3.5, 16, 7, 3);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-12, -2, 4, 4);
        ctx.restore();
      } else {
        ctx.fillStyle = atk.color;
        ctx.beginPath();
        ctx.arc(atk.x, atk.y, atk.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (Math.hypot(atk.x - targetX, atk.y - targetY) <= atk.r + 24) {
        if (now < state.domeUntil || now < state.turboUntil) {
          awardPoints(95, 5);
          addSparks(atk.x, atk.y, '#38bdf8', 9);
          addPopup(targetX, targetY - 16, 'DEFLECTED +95', '#7dd3fc');
        } else {
          applyHullDamage(atk.dmg);
          triggerShake(120, 2.2);
          addSparks(atk.x, atk.y, atk.color, 9);
          addPopup(targetX, targetY - 16, 'HIT -' + atk.dmg + '%', '#f87171');
        }
        state.villainAttacks.splice(i, 1);
      }
    }
    ctx.restore();
  }

  function updateAndDrawSectorOrbs(ctx, sectorKey, width, height, anchorX, anchorY, isSideScroll, isTurbo, now) {
    if (state.activeSector !== sectorKey) return;

    const pool = state.sectorOrbs[sectorKey] || (state.sectorOrbs[sectorKey] = []);
    const lastSpawn = state.lastOrbSpawnAt[sectorKey] || 0;

    if (now - lastSpawn > 1750 && pool.length < 3) {
      state.lastOrbSpawnAt[sectorKey] = now;
      const kind = Math.random() < 0.7 ? 'gold' : 'turbo';

      if (sectorKey === 'detroit') {
        const tdX = width * (0.24 + Math.random() * 0.52);
        pool.push({
          kind: kind,
          x: tdX,
          y: 16,
          vx: 0,
          vy: isTurbo ? 6.2 : 2.9,
          r: kind === 'gold' ? 7.5 : 9
        });
      } else if (sectorKey === 'wakan') {
        pool.push({
          kind: kind,
          x: width * (0.35 + Math.random() * 0.45),
          y: height * (0.22 + Math.random() * 0.52),
          vx: -1.5,
          vy: Math.sin(now * 0.003 + pool.length) * 0.65,
          r: kind === 'gold' ? 7.5 : 9
        });
      } else if (sectorKey === 'fleet') {
        const fleetLanes = CONFIG.fleet.sideScrollLanes;
        const fLaneY = height * fleetLanes[Math.floor(Math.random() * fleetLanes.length)];
        pool.push({
          kind: kind,
          x: isSideScroll ? width + 22 : width * (0.22 + Math.random() * 0.56),
          y: isSideScroll ? fLaneY : 16,
          vx: isSideScroll ? -3.2 : 0,
          vy: isSideScroll ? 0 : 2.6,
          r: kind === 'gold' ? 7.5 : 9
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
          addSparks(orb.x, orb.y, '#fde047', 7);
          if (state.orbStreakCount % 5 === 0) {
            spawnMicroMissileSalvo(anchorX, anchorY, isSideScroll, 2);
            addPopup(orb.x, orb.y - 14, 'SEEKER SALVO +85', '#fde047');
          } else {
            addPopup(orb.x, orb.y - 12, '+85 LEGACY ORB', '#fde047');
          }
        } else {
          state.turboUntil = Math.max(state.turboUntil, now + 1500);
          state.turboMultiplier = 2.0;
          state.domeUntil = Math.max(state.domeUntil, now + 2200);
          applyHullHeal(5);
          awardPoints(120, 6);
          addSparks(orb.x, orb.y, '#38bdf8', 9);
          addPopup(orb.x, orb.y - 14, '⚡ SHIELD +120', '#38bdf8');
        }
        pool.splice(i, 1);
        continue;
      }

      if (ctx) {
        ctx.save();
        if (orb.kind === 'gold') {
          ctx.fillStyle = 'rgba(253, 224, 71, 0.24)';
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, orb.r + 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fde047';
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#7dd3fc';
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  function findNearestTarget(x, y, isSide) {
    if (state.activeSector === 'fleet') {
      if (state.fleetDroids.length > 0) {
        return { kind: 'fleetDroid', ref: state.fleetDroids[0] };
      }
      if (state.chronoBoss.active && state.chronoBoss.hp > 0) {
        const c = getActiveFleetCanvas();
        const cw = (c && c.width) || 360;
        const ch = (c && c.height) || 260;
        return {
          kind: 'chronoBoss',
          ref: { x: cw * state.chronoBoss.xRatio, y: ch * state.chronoBoss.yRatio }
        };
      }
    }

    if (state.activeSector === 'wakan') {
      if (state.wakanDroids.length > 0) {
        return { kind: 'wakanDroid', ref: state.wakanDroids[0] };
      }
      const activeRig = state.wakanDrillRigs.find(function (r) { return r.active; });
      if (activeRig) return { kind: 'wakanRig', ref: activeRig };
      if (state.wakanBossUnlocked && state.wakanBossHp > 0) {
        const c = document.getElementById('subCanvas');
        const cw = (c && c.width) || 360;
        const ch = (c && c.height) || 260;
        return { kind: 'wakanBossSub', ref: { x: cw * 0.75, y: Math.max(66, ch * 0.34) } };
      }
    }

    let best = null;
    let bestDist = Infinity;
    state.monsterTrucks.forEach(function (mt) {
      const d = Math.hypot(mt.x - x, mt.y - y);
      if (d < bestDist) { bestDist = d; best = { kind: 'truck', ref: mt }; }
    });
    state.droids.forEach(function (dr) {
      const d = Math.hypot(dr.x - x, dr.y - y);
      if (d < bestDist) { bestDist = d; best = { kind: 'droid', ref: dr }; }
    });
    if (!best) {
      return {
        kind: 'point',
        ref: { x: isSide ? x + 185 : x, y: isSide ? y : Math.max(24, y - 175) }
      };
    }
    return best;
  }

  function spawnMicroMissileSalvo(originX, originY, isSide, count) {
    const total = count || 2;
    for (let i = 0; i < total; i++) {
      const spread = (i - (total - 1) * 0.5) * 16;
      const sx = isSide ? originX + 24 : originX + spread;
      const sy = isSide ? originY + spread : originY - 20;
      const target = findNearestTarget(sx, sy, isSide);
      state.missiles.push({
        x: sx,
        y: sy,
        vx: isSide ? 7.2 : spread * 0.14,
        vy: isSide ? spread * 0.14 : -7.2,
        target: target,
        trail: [],
        life: 1.0,
        color: i % 2 === 0 ? '#fde047' : '#38bdf8'
      });
    }
  }

  function fireVolleyAtRoadThreats(now) {
    state.playerShotUntil = Math.max(state.playerShotUntil, now + 900);
    state.threatsActive = true;
    const sx = state.currentCarX || 180;
    const sy = state.currentCarY || 170;
    state.beams.push({
      x1: sx,
      y1: sy,
      x2: sx,
      y2: Math.max(24, sy - 145),
      color: '#38bdf8',
      life: 1,
      width: 2.8
    });
    spawnMicroMissileSalvo(sx, sy, false, 2);
  }

  function triggerTurboBoost(durationMs) {
    const now = Date.now();
    state.turboUntil = Math.max(state.turboUntil, now + (durationMs || 1600));
    state.turboMultiplier = 2.0;
    state.playerShotUntil = Math.max(state.playerShotUntil, now + 800);
    const c = document.getElementById('runnerCanvas');
    addPopup(((c && c.width) || 360) * 0.5, ((c && c.height) || 260) * 0.48, '⚡ GRID BOOST!', '#38bdf8');
  }

  function activateKineticDome(durationMs) {
    state.domeUntil = Math.max(state.domeUntil, Date.now() + (durationMs || 4500));
    state.playerShotUntil = Math.max(state.playerShotUntil, Date.now() + 900);
    triggerShake(140, 2.2);
    state.droids = [];
    for (let t = state.monsterTrucks.length - 1; t >= 0; t--) {
      const mt = state.monsterTrucks[t];
      addSparks(mt.x, mt.y, '#38bdf8', 12);
      awardPoints(140, 6);
      state.monsterTrucks.splice(t, 1);
    }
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
    addPopup(180, 120, state.preferredRig === 'cycle' ? '🏍 VOLT CYCLE ACTIVE' : '🚗 OUROBOROS / 313 CAR ACTIVE', '#38bdf8');
  }

  function syncTranswarpButtonLabel() {
    const btn = document.getElementById('rfl-fleet-transwarp-btn');
    if (!btn) return;
    const inSide = state.fleetSideScrollForced || state.perspective === 'side-scroll';
    btn.textContent = inSide ? '🌀 CHRONO-LOCK DOGFIGHT: ON' : '🌀 TRANSWARP → CHRONO-LOCK';
    btn.style.background = inSide ? '#7c3aed' : '#0f172a';
    btn.style.color = inSide ? '#fde047' : '#38bdf8';
  }

  function triggerTranswarpJump(forceToSideScroll) {
    const now = Date.now();
    state.activeSector = 'fleet';
    const nextSide = typeof forceToSideScroll === 'boolean'
      ? forceToSideScroll
      : !(state.fleetSideScrollForced || state.perspective === 'side-scroll');

    state.fleetSideScrollForced = nextSide;
    state.transwarpTargetMode = nextSide ? 'side-scroll' : 'top-down';
    state.transwarpStartedAt = now;
    state.transwarpUntil = now + CONFIG.fleet.transwarpDurationMs;
    state.portalFlashFired = false;
    state.crippledFlagship = null;

    if (nextSide) {
      state.fleetBossUnlocked = true;
      state.chronoBoss.active = true;
      state.chronoBoss.maxHp = CONFIG.fleet.chronolockMaxHp;
      state.chronoBoss.hp = CONFIG.fleet.chronolockMaxHp;
      state.chronoBoss.xRatio = 0.77;
      state.chronoBoss.yRatio = state.fleetSideLaneYRatio;
      state.chronoBoss.bolts = [];
      announceWalkieDispatch("Amina Zazzau (Orbit): 'Transwarp spooling up—punching through the portal into Chrono-Lock's side-scroll sector!'");
    } else {
      state.chronoBoss.active = false;
      announceWalkieDispatch("Zokito (Orbit): 'Warping back to top-down orbital defense!'");
    }

    syncTranswarpButtonLabel();
    syncFleetButtonLabels(nextSide);
  }

  function ensureFleetTranswarpButton() {
    if (document.getElementById('rfl-fleet-transwarp-btn')) {
      syncTranswarpButtonLabel();
      return;
    }
    const fleetCanvas = getActiveFleetCanvas();
    if (!fleetCanvas || !fleetCanvas.parentElement) return;
    const bar = document.createElement('div');
    bar.id = 'rfl-fleet-transwarp-bar';
    bar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:6px;margin:4px 0 4px';

    const triadBtn = document.createElement('button');
    triadBtn.id = 'rfl-fleet-triad-btn';
    triadBtn.type = 'button';
    triadBtn.textContent = '✈️ SISTER TRIAD RAID';
    triadBtn.style.cssText = 'border:1px solid #fbbf24;background:#1e1b4b;color:#fde047;border-radius:7px;padding:4px 9px;font:800 9.5px/1.1 system-ui,sans-serif;cursor:pointer';
    triadBtn.onclick = function () { triggerWingmanAerialTriad(Date.now()); };

    const btn = document.createElement('button');
    btn.id = 'rfl-fleet-transwarp-btn';
    btn.type = 'button';
    btn.style.cssText = 'border:1px solid #38bdf8;border-radius:7px;padding:4px 9px;font:800 9.5px/1.1 system-ui,sans-serif;cursor:pointer';
    btn.onclick = function () { triggerTranswarpJump(); };

    bar.appendChild(triadBtn);
    bar.appendChild(btn);
    fleetCanvas.parentElement.insertBefore(bar, fleetCanvas);
    syncTranswarpButtonLabel();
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
        const m = (node.nodeValue || '').match(/(?:Hull|Ship):\s*(\d+)%/i);
        if (m) {
          const next = Math.min(100, parseInt(m[1], 10) + healPct);
          node.nodeValue = node.nodeValue.replace(/(?:Hull|Ship):\s*\d+%/i, '$1: ' + next + '%');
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
        const m = (node.nodeValue || '').match(/(?:Hull|Ship):\s*(\d+)%/i);
        if (m) {
          const next = Math.max(5, parseInt(m[1], 10) - dmgPct);
          node.nodeValue = node.nodeValue.replace(/(?:Hull|Ship):\s*\d+%/i, '$1: ' + next + '%');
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
            el.textContent.indexOf('Wakan (Trench):') !== -1 ||
            el.textContent.indexOf('Amina Zazzau') !== -1 ||
            el.textContent.indexOf('Zokito (Orbit):') !== -1)
        ) {
          el.textContent = text;
          break;
        }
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

  function stepAndDrawMissiles(ctx, width, height) {
    if (!state.missiles.length) return;
    ctx.save();
    for (let i = state.missiles.length - 1; i >= 0; i--) {
      const m = state.missiles[i];
      m.life -= 0.024;
      if (m.life <= 0 || m.x < -20 || m.x > width + 20 || m.y < -20 || m.y > height + 20) {
        state.missiles.splice(i, 1);
        continue;
      }

      if (m.target && m.target.kind === 'chronoBoss' && state.chronoBoss.active) {
        m.target.ref.x = width * state.chronoBoss.xRatio;
        m.target.ref.y = height * state.chronoBoss.yRatio;
      }

      const tgt = m.target && m.target.ref;
      if (tgt && typeof tgt.x === 'number' && typeof tgt.y === 'number') {
        const dx = tgt.x - m.x;
        const dy = tgt.y - m.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 4) {
          m.vx += (dx / dist) * 0.55;
          m.vy += (dy / dist) * 0.55;
          const spd = Math.hypot(m.vx, m.vy);
          if (spd > 7.8) { m.vx = (m.vx / spd) * 7.8; m.vy = (m.vy / spd) * 7.8; }
        }
      }

      m.trail.push({ x: m.x, y: m.y });
      if (m.trail.length > 7) m.trail.shift();

      m.x += m.vx;
      m.y += m.vy;

      if (m.trail.length > 1) {
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.62)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(m.trail[0].x, m.trail[0].y);
        for (let t = 1; t < m.trail.length; t++) ctx.lineTo(m.trail[t].x, m.trail[t].y);
        ctx.stroke();
      }

      const ang = Math.atan2(m.vy, m.vx);
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(ang);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-8, -3, 12, 6);
      ctx.fillStyle = m.color || '#fde047';
      ctx.beginPath();
      ctx.arc(6, 0, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      let detonated = false;

      if (state.activeSector === 'fleet') {
        for (let fd = state.fleetDroids.length - 1; fd >= 0; fd--) {
          const dr = state.fleetDroids[fd];
          if (Math.hypot(dr.x - m.x, dr.y - m.y) < 28) {
            addSparks(dr.x, dr.y, '#38bdf8', 10);
            awardPoints(120, 6);
            state.fleetDroidsCleared += 1;
            state.fleetDroids.splice(fd, 1);
            if (!state.fleetBossUnlocked && state.fleetDroidsCleared >= CONFIG.fleet.droidsForBoss) {
              state.fleetBossUnlocked = true;
              state.chronoBoss.active = true;
              state.chronoBoss.hp = CONFIG.fleet.chronolockMaxHp;
              addPopup(width * 0.5, 44, '⚠ BOSS WARSHIP INBOUND: ' + state.activeBossName.toUpperCase() + '!', '#fde047');
            } else {
              addPopup(dr.x, dr.y - 12, 'DROID DOWN +120', '#7dd3fc');
            }
            detonated = true;
            break;
          }
        }
        if (!detonated && state.chronoBoss.active && state.chronoBoss.hp > 0) {
          const bx = width * state.chronoBoss.xRatio;
          const by = height * state.chronoBoss.yRatio;
          if (Math.hypot(bx - m.x, by - m.y) < 48) {
            addSparks(m.x, m.y, '#38bdf8', 12);
            applyRealFleetBossDamage(260, false, Date.now());
            awardPoints(150, 8);
            addPopup(bx, by - 36, 'DIRECT HIT -260', '#7dd3fc');
            detonated = true;
          }
        }
      }

      if (!detonated && state.activeSector === 'wakan') {
        for (let wd = state.wakanDroids.length - 1; wd >= 0; wd--) {
          const wDr = state.wakanDroids[wd];
          if (Math.hypot(wDr.x - m.x, wDr.y - m.y) < 30) {
            addSparks(wDr.x, wDr.y, '#38bdf8', 10);
            awardPoints(130, 7);
            addPopup(wDr.x, wDr.y - 14, 'TRENCH DROID DOWN +130', '#7dd3fc');
            state.wakanDroids.splice(wd, 1);
            detonated = true;
            break;
          }
        }
        if (!detonated) {
          for (let rg = 0; rg < state.wakanDrillRigs.length; rg++) {
            const rig = state.wakanDrillRigs[rg];
            if (rig.active && Math.hypot(rig.x - m.x, rig.y - m.y) < 36) {
              if (rig.shieldHp > 0) {
                rig.shieldHp -= 1;
                addSparks(rig.x, rig.y - 8, '#38bdf8', 12);
                awardPoints(90, 4);
                addPopup(rig.x, rig.y - 22, rig.shieldHp > 0 ? '🛡 FORCE FIELD (' + rig.shieldHp + ')' : '⚡ FORCE FIELD BROKEN!', '#38bdf8');
              } else {
                rig.hp -= 1;
                addSparks(rig.x, rig.y, '#fb923c', 12);
                if (rig.hp <= 0) {
                  rig.active = false;
                  addSmoke(rig.x, rig.y, 4);
                  awardPoints(340, 18);
                  addPopup(rig.x, rig.y - 22, '💥 DRILL RIG DESTROYED +340!', '#fde047');
                } else {
                  addPopup(rig.x, rig.y - 18, 'DRILL HULL (' + rig.hp + ')', '#fb923c');
                }
              }
              detonated = true;
              break;
            }
          }
        }
        if (!detonated && state.wakanBossUnlocked && state.wakanBossHp > 0) {
          const bx = width * 0.75;
          const by = Math.max(66, height * 0.34);
          if (Math.hypot(bx - m.x, by - m.y) < 62) {
            const dmg = 260;
            state.wakanBossHp = Math.max(0, state.wakanBossHp - dmg);
            addSparks(bx, by, '#fbbf24', 14);
            awardPoints(180, 9);
            if (state.wakanBossHp === 0) {
              state.wakanChapterClearedUntil = Date.now() + 2400;
              triggerShake(240, 3.6);
              triggerScreenFlash('rgba(251, 191, 36, 0.28)', 180);
              playImpactDrumHit(100, 36);
              addSmoke(bx, by, 6);
              awardPoints(600, 30);
              addPopup(width * 0.5, height * 0.44, '🏆 ' + state.wakanActiveBoss.name + ' DEFEATED — CHAPTER UNLOCKED +600!', '#fde047');
            } else {
              addPopup(bx, by - 36, '-' + dmg + ' HP', '#fde047');
            }
            detonated = true;
          }
        }
      }

      if (!detonated && state.activeSector === 'detroit') {
        for (let d = state.droids.length - 1; d >= 0; d--) {
          const dr = state.droids[d];
          if (Math.hypot(dr.x - m.x, dr.y - m.y) < 28) {
            addSparks(dr.x, dr.y, '#38bdf8', 10);
            awardPoints(130, 6);
            state.detroitStreetKills += 1;
            addPopup(dr.x, dr.y - 12, 'SYNDICATE CAR DOWN +130', '#7dd3fc');
            state.droids.splice(d, 1);
            detonated = true;
            break;
          }
        }
      }

      if (!detonated && state.activeSector === 'detroit') {
        for (let k = state.monsterTrucks.length - 1; k >= 0; k--) {
          const mt = state.monsterTrucks[k];
          if (Math.hypot(mt.x - m.x, mt.y - m.y) < 34) {
            mt.hp -= 1;
            addSparks(m.x, m.y, '#fbbf24', 10);
            if (mt.hp <= 0) {
              triggerShake(150, 2.8);
              addSmoke(mt.x, mt.y, 4);
              awardPoints(260, 14);
              state.detroitStreetKills += 1;
              if (mt.isBoss) {
                state.detroitBossActive = false;
                addPopup(mt.x, mt.y - 18, '🏆 SYNDICATE BOSS DEFEATED +260!', '#fde047');
              } else {
                addPopup(mt.x, mt.y - 14, 'TRUCK BLASTED +260', '#fde047');
              }
              state.monsterTrucks.splice(k, 1);
            } else {
              addPopup(mt.x, mt.y - 12, 'ARMOR -1 (' + mt.hp + ')', '#f97316');
            }
            detonated = true;
            break;
          }
        }
      }

      if (detonated) state.missiles.splice(i, 1);
    }
    ctx.restore();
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
      ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let b = state.beams.length - 1; b >= 0; b--) {
      const bm = state.beams[b];
      bm.life -= 0.12;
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

    if (Date.now() < state.flashUntil) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = state.flashColor;
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }

    ctx.restore();
  }

  function updateRoadHazards(width, height, now) {
    const laneCols = [0.24, 0.50, 0.76];

    if (!state.detroitBossActive && state.detroitStreetKills >= CONFIG.detroit.streetKillsForBoss) {
      state.detroitBossActive = true;
      state.monsterTrucks.push({
        x: width * 0.50,
        y: 26,
        vx: 0,
        vy: 1.05,
        facing: 'front',
        hp: 5,
        maxHp: 5,
        isBoss: true
      });
      addPopup(width * 0.5, 44, '⚠ SYNDICATE BOSS TRUCK AHEAD!', '#fde047');
    }

    const activeEnemies = state.droids.length + state.monsterTrucks.length;
    if (now - state.lastHazardSpawnAt > 1750 && activeEnemies < 5) {
      state.lastHazardSpawnAt = now;
      const colRatio = laneCols[Math.floor(Math.random() * laneCols.length)];
      const oncomingCount = state.droids.filter(function (e) { return e.facing === 'front'; }).length +
        state.monsterTrucks.filter(function (e) { return e.facing === 'front'; }).length;
      const chasingCount = state.droids.filter(function (e) { return e.facing === 'rear'; }).length +
        state.monsterTrucks.filter(function (e) { return e.facing === 'rear'; }).length;

      const spawnOncoming = oncomingCount < 3 && (oncomingCount <= chasingCount || chasingCount >= 2);
      const facing = spawnOncoming ? 'front' : 'rear';
      const spawnTruck = Math.random() < 0.48;

      if (spawnTruck) {
        state.monsterTrucks.push({
          x: width * colRatio,
          y: spawnOncoming ? 20 : height - 20,
          vx: 0,
          vy: spawnOncoming ? 2.15 : -1.45,
          facing: facing,
          hp: 2,
          maxHp: 2
        });
      } else {
        state.droids.push({
          x: width * colRatio,
          y: spawnOncoming ? 20 : height - 20,
          vx: 0,
          vy: spawnOncoming ? 2.65 : -1.75,
          facing: facing,
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    for (let d = state.droids.length - 1; d >= 0; d--) {
      const dr = state.droids[d];
      dr.phase += 0.10;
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
      if (mt.isBoss && mt.y > height * 0.28) {
        mt.vy = 0;
        mt.x += Math.sin(now * 0.002) * 1.4;
      }
      if (mt.x < -58 || mt.x > width + 58 || mt.y < -58 || mt.y > height + 58) {
        state.monsterTrucks.splice(t, 1);
      }
    }
  }

  function drawRoadHazards(ctx) {
    ctx.save();

    state.droids.forEach(function (dr) {
      const facing = dr.facing || 'rear';
      const carSpr = facing === 'front' ? state.sprites.ouroborosCarFront : state.sprites.ouroborosCarRear;
      if (!isSpriteReady(carSpr)) return;

      const drawW = CONFIG.detroit.topDownCarW;
      const drawH = CONFIG.detroit.topDownCarH;
      ctx.save();
      ctx.translate(dr.x, dr.y);
      drawWhiteBackedSprite(ctx, carSpr, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
      ctx.restore();
    });

    state.monsterTrucks.forEach(function (mt) {
      const facing = mt.facing || 'rear';
      const truckSpr = facing === 'front' ? state.sprites.ouroborosTruckFront : state.sprites.ouroborosTruckRear;
      if (!isSpriteReady(truckSpr)) return;

      const scale = mt.isBoss ? 1.22 : 1.0;
      const drawW = Math.round(56 * scale);
      const drawH = Math.round(78 * scale);

      ctx.save();
      ctx.translate(mt.x, mt.y);
      drawWhiteBackedSprite(ctx, truckSpr, -drawW * 0.5, -drawH * 0.5, drawW, drawH);

      if (mt.isBoss) {
        const bw = 64;
        const pct = Math.max(0, Math.min(1, mt.hp / (mt.maxHp || 5)));
        ctx.fillStyle = '#090d16';
        ctx.fillRect(-bw * 0.5, -drawH * 0.62, bw, 6);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-bw * 0.5, -drawH * 0.62, bw * pct, 6);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1;
        ctx.strokeRect(-bw * 0.5, -drawH * 0.62, bw, 6);
      } else {
        for (let p = 0; p < mt.hp; p++) {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(-10 + p * 8, -drawH * 0.58, 6, 3.5);
        }
      }
      ctx.restore();
    });

    ctx.restore();
  }

  function drawTopDownPlayerOuroborosAccent(ctx, playerRect) {
    if (!ctx || !playerRect || typeof playerRect.x !== 'number' || typeof playerRect.y !== 'number') return;
    const spr = state.sprites.ouroborosCarRear;
    if (!isSpriteReady(spr)) return;

    const cx = playerRect.x + (playerRect.w || 36) * 0.5;
    const cy = playerRect.y + (playerRect.h || 36) * 0.5;

    if (typeof state.lastTopDownCarX === 'number' && Math.hypot(cx - state.lastTopDownCarX, cy - state.lastTopDownCarY) < 4) {
      return;
    }
    state.lastTopDownCarX = cx;
    state.lastTopDownCarY = cy;

    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.translate(cx, cy);
    drawWhiteBackedSprite(ctx, spr, -CONFIG.detroit.topDownCarW * 0.5, -CONFIG.detroit.topDownCarH * 0.5, CONFIG.detroit.topDownCarW, CONFIG.detroit.topDownCarH);
    ctx.restore();
  }

  function renderWoodwardOption1Edges(ctx, width, height) {
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(8, height);
    ctx.moveTo(width - 8, 0);
    ctx.lineTo(width - 8, height);
    ctx.stroke();
    ctx.restore();
  }

  function renderDetroitLayer(ctx, width, height, playerRect, now, opts) {
    preloadCampaignSprites();
    if (now >= state.turboUntil) state.turboMultiplier = 1.0;

    if (typeof opts?.lap === 'number') state.detroitLap = Math.max(1, Math.min(CONFIG.detroit.totalLaps, opts.lap));
    if (typeof opts?.pursuitLeft === 'number') state.threatsActive = opts.pursuitLeft > 0;

    const isTurbo = now < state.turboUntil;
    state.perspective = 'top-down';
    syncFleetButtonLabels(false);

    updateRoadHazards(width, height, now);

    if (ctx) {
      ctx.save();
      if (now < state.shakeUntil) {
        ctx.translate((Math.random() - 0.5) * state.shakeMag * 2, (Math.random() - 0.5) * state.shakeMag * 2);
      }

      renderWoodwardOption1Edges(ctx, width, height);
      drawTopDownPlayerOuroborosAccent(ctx, playerRect);

      const anchorX = (playerRect && typeof playerRect.x === 'number')
        ? playerRect.x + (playerRect.w || 36) * 0.5
        : (state.currentCarX || width * 0.5);
      const anchorY = (playerRect && typeof playerRect.y === 'number')
        ? playerRect.y + (playerRect.h || 36) * 0.5
        : (state.currentCarY || height * 0.72);

      updateAndDrawSectorOrbs(ctx, 'detroit', width, height, anchorX, anchorY, false, isTurbo, now);
      drawRoadHazards(ctx);
      updateAndDrawVillainAttacks(ctx, width, height, anchorX, anchorY, now);

      stepAndDrawMissiles(ctx, width, height);
      stepAndDrawEffects(ctx);
      ctx.restore();
    }
  }

  function drawWakanBossVariant(ctx, boss, x, y, now) {
    if (!state.wakanBossUnlocked || state.wakanBossHp <= 0) return;

    const bob = Math.sin(now * 0.005) * 3.5;
    const primarySpr = boss.spriteKey ? state.sprites[boss.spriteKey] : null;
    const fallbackSpr = boss.fallbackKey ? state.sprites[boss.fallbackKey] : null;
    const bossSpr = isSpriteReady(primarySpr) ? primarySpr : fallbackSpr;
    if (!isSpriteReady(bossSpr)) return;

    const w = CONFIG.wakan.bossSubW;
    const h = CONFIG.wakan.bossSubH;

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.drawImage(bossSpr, -w * 0.5, -h * 0.5, w, h);

    const barW = 128;
    const barH = 8;
    const pct = Math.max(0, Math.min(1, state.wakanBossHp / (state.wakanBossMaxHp || boss.maxHp)));
    ctx.fillStyle = '#090d16';
    ctx.fillRect(-barW * 0.5, -h * 0.64, barW, barH);
    ctx.fillStyle = pct > 0.35 ? '#f97316' : '#ef4444';
    ctx.fillRect(-barW * 0.5, -h * 0.64, barW * pct, barH);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-barW * 0.5, -h * 0.64, barW, barH);

    ctx.font = '900 8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = boss.trim || '#fde047';
    ctx.fillText(boss.name + ' • ' + Math.round(pct * 100) + '%', 0, -h * 0.72);
    ctx.restore();
  }

  function updateAndDrawWakanDroids(ctx, width, height, now) {
    const allRigsDown = state.wakanDrillRigs.length > 0 && state.wakanDrillRigs.every(function (r) { return !r.active; });
    if (allRigsDown && !state.wakanBossUnlocked) {
      state.wakanBossUnlocked = true;
      state.wakanBossHp = state.wakanActiveBoss.maxHp || 1800;
      state.wakanBossMaxHp = state.wakanBossHp;
      announceWalkieDispatch(state.wakanActiveBoss.banter);
      addPopup(width * 0.5, 44, '⚠ ALL RIGS CLEARED — ' + state.wakanActiveBoss.name + ' ENGAGED!', '#fde047');
    }

    if (!state.wakanBossUnlocked && now - state.lastWakanDroidSpawnAt > 2400 && state.wakanDroids.length < 3) {
      state.lastWakanDroidSpawnAt = now;
      const rig = state.wakanDrillRigs.find(function (r) { return r.active; }) || state.wakanDrillRigs[0];
      state.wakanDroids.push({
        x: width + 36,
        y: rig ? Math.max(46, rig.y - 44 - Math.random() * 52) : (52 + Math.random() * (height * 0.45)),
        vx: -1.85,
        phase: Math.random() * Math.PI * 2
      });
    }

    const droidSpr = state.sprites.zokitoInterceptor;
    if (!isSpriteReady(droidSpr)) return;

    for (let i = state.wakanDroids.length - 1; i >= 0; i--) {
      const dr = state.wakanDroids[i];
      dr.phase += 0.06;
      dr.x += dr.vx;
      dr.y += Math.sin(dr.phase) * 0.85;
      if (dr.x < -46) {
        state.wakanDroids.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(dr.x, dr.y);
      ctx.rotate(-Math.PI * 0.5);
      ctx.drawImage(droidSpr, -CONFIG.wakan.droidW * 0.5, -CONFIG.wakan.droidW * 0.5, CONFIG.wakan.droidW, CONFIG.wakan.droidW);
      ctx.restore();
    }
  }

  function drawWakanDrillRigs(ctx, now) {
    if (!state.wakanDrillRigs.length) return;
    ctx.save();
    state.wakanDrillRigs.forEach(function (rig, idx) {
      ctx.save();
      ctx.translate(rig.x, rig.y);
      if (rig.active) {
        ctx.fillStyle = '#1e293b';
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 1.8;
        ctx.fillRect(-16, -8, 32, 16);
        ctx.strokeRect(-16, -8, 32, 16);

        const drillOff = Math.sin(now * 0.015 + idx) * 2.5;
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(-7, 8);
        ctx.lineTo(7, 8);
        ctx.lineTo(drillOff, 17);
        ctx.closePath();
        ctx.fill();

        if (rig.shieldHp > 0) {
          const pulse = 24 + Math.sin(now * 0.01 + idx) * 2;
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.88)';
          ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.arc(0, 0, pulse, Math.PI, 0, false);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.font = '800 7px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#7dd3fc';
          ctx.fillText('SHIELD ' + rig.shieldHp, 0, -27);
        } else {
          ctx.font = '800 7px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#fdba74';
          ctx.fillText('DRILL #' + (idx + 1) + ' (' + rig.hp + ')', 0, -13);
        }
      }
      ctx.restore();
    });
    ctx.restore();
  }

  function equalizeWakanHullPressure(reasonLabel) {
    const now = Date.now();
    const prev = state.hullPressure;
    state.hullPressure += (50 - state.hullPressure) * 0.72;
    if (Math.abs(50 - state.hullPressure) < 3) state.hullPressure = 50;
    state.sonarPulseActive = true;
    state.sonarPulseRadius = 16;
    state.wakanEscortActiveUntil = now + CONFIG.wakan.escortPulseDurationMs;
    state.wakanEscortStartedAt = now;
    state.wakanDepthChargeDropped = false;
    state.wakanHydroPumps.forEach(function (p) { p.sabotaged = false; });

    const c = document.getElementById('subCanvas');
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 260;

    spawnMicroMissileSalvo(w * 0.32, h * 0.56, true, 3);
    playImpactDrumHit(95, 44);
    triggerScreenFlash('rgba(56, 189, 248, 0.20)', 160);

    if (Math.abs(prev - 50) > 14) {
      awardPoints(150, 8);
      addPopup(w * 0.5, h * 0.56, reasonLabel || 'SONAR SURGE + TORPEDO SALVO +150', '#38bdf8');
    } else {
      addPopup(w * 0.5, h * 0.56, 'TORPEDO SALVO FIRED', '#7dd3fc');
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
      if (wave > 1) {
        announceWalkieDispatch("Wakan (Trench): 'New sector—crack the drill force fields and clear the trench droids first!'");
      }
    }

    const progress = (wave - 1) / (CONFIG.wakan.totalWaves - 1);
    const targetDepth = Math.round(200 + progress * (CONFIG.wakan.maxDepthMeters - 200));
    state.wakanDepthMeters += (targetDepth - state.wakanDepthMeters) * 0.08;

    const subX = (playerRect && typeof playerRect.x === 'number') ? playerRect.x + (playerRect.w || 36) * 0.5 : width * 0.28;
    const subY = (playerRect && typeof playerRect.y === 'number') ? playerRect.y + (playerRect.h || 36) * 0.5 : height * 0.54;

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

    drawWakanDrillRigs(ctx, now);
    updateAndDrawWakanDroids(ctx, width, height, now);
    drawWakanBossVariant(ctx, currentBoss, width * 0.75, Math.max(66, height * 0.34), now);
    updateAndDrawVillainAttacks(ctx, width, height, subX, subY, now);
    updateAndDrawSectorOrbs(ctx, 'wakan', width, height, subX, subY, false, now < state.turboUntil, now);

    const wakanGlow = TIER_UNDERGLOW[getSectorTier('wakan')] || TIER_UNDERGLOW[1];
    ctx.fillStyle = wakanGlow.core;
    ctx.beginPath();
    ctx.ellipse(subX, subY + 10, 38, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    const mainSubSpr = state.sprites.wakanSub;
    if (isSpriteReady(mainSubSpr)) {
      ctx.save();
      ctx.translate(subX, subY);
      ctx.drawImage(mainSubSpr, -CONFIG.wakan.playerSubW * 0.5, -CONFIG.wakan.playerSubH * 0.5, CONFIG.wakan.playerSubW, CONFIG.wakan.playerSubH);
      ctx.restore();
    }

    ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
    state.wakanBubbles.forEach(function (b) {
      b.y -= b.vy;
      if (b.y < -8) { b.y = height + 8; b.x = 24 + Math.random() * (width - 48); }
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
    });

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

    stepAndDrawMissiles(ctx, width, height);
    stepAndDrawEffects(ctx);
  }

  function triggerWingmanAerialTriad(now) {
    const ts = now || Date.now();
    const wa = state.wingmanAerial;
    wa.maneuverIndex = wa.nextManeuverIndex % 3;
    wa.nextManeuverIndex = (wa.nextManeuverIndex + 1) % 3;
    wa.active = true;
    wa.startedAt = ts;
    wa.volleyFired = false;
    wa.aminaTrail = [];
    wa.zokitoTrail = [];

    const names = [
      'PASS 1: THUNDERBIRD CROSS-OVER & PINCER LOCK!',
      'PASS 2: BARREL-ROLL HELIX & MISSILE BROADSIDE!',
      'PASS 3: SLINGSHOT REAR-FLANK & DIVE-BOMB!'
    ];
    const quotes = [
      "Amina Zazzau (Orbit): 'Thunderbird cross-over with Zokito—locking Chrono-Lock's ship in a pincer!'",
      "Zokito (Orbit): 'Double-helix barrel roll engaged—unloading micro-missiles across his bow!'",
      "Amina & Zokito: 'High-low slingshot ambush—hitting Chrono-Lock's starship from both blind spots!'"
    ];
    const c = getActiveFleetCanvas();
    addPopup(((c && c.width) || 360) * 0.5, 48, '✈️ ' + names[wa.maneuverIndex], '#fde047');
    announceWalkieDispatch(quotes[wa.maneuverIndex]);
  }

  function drawWingmanCraft(ctx, x, y, angleRad, size, spriteKey) {
    const spr = state.sprites[spriteKey];
    if (!isSpriteReady(spr)) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angleRad + Math.PI * 0.5);
    ctx.drawImage(spr, -size * 0.5, -size * 0.5, size, size);
    ctx.restore();
  }

  function renderWingmanAerialTriad(ctx, width, height, shipX, shipY, targetX, targetY, now) {
    const wa = state.wingmanAerial;
    const isSideScroll = state.perspective === 'side-scroll';
    const wingSize = 52;

    if (!wa.active) {
      const topDownSpread = Math.min(width * CONFIG.fleet.topDownWingSpreadRatio, width * 0.34);
      const sideVertOffset = Math.min(CONFIG.fleet.sideScrollWingOffsetPx, height * 0.26);

      const ax = isSideScroll ? Math.max(30, shipX - 28) : Math.max(32, shipX - topDownSpread);
      const ay = isSideScroll ? Math.max(32, shipY - sideVertOffset) : shipY + 14;
      const zx = isSideScroll ? Math.max(30, shipX - 28) : Math.min(width - 32, shipX + topDownSpread);
      const zy = isSideScroll ? Math.min(height - 32, shipY + sideVertOffset) : shipY + 14;
      const baseAng = isSideScroll ? 0 : -Math.PI * 0.5;
      drawWingmanCraft(ctx, ax, ay, baseAng, wingSize, 'vanguardShip');
      drawWingmanCraft(ctx, zx, zy, baseAng, wingSize, 'vanguardShip');
      return;
    }

    const t = Math.min(1, Math.max(0, (now - wa.startedAt) / wa.durationMs));
    if (t >= 1) {
      wa.active = false;
      wa.aminaTrail = [];
      wa.zokitoTrail = [];
      return;
    }

    let ax, ay, zx, zy, aAng, zAng;
    const mIdx = wa.maneuverIndex;

    if (mIdx === 0) {
      const arcX = shipX + Math.sin(t * Math.PI) * (width * 0.44);
      const crossOffset = Math.cos(t * Math.PI) * 72;
      ax = arcX;
      ay = Math.max(26, Math.min(height - 26, shipY - crossOffset));
      zx = arcX;
      zy = Math.max(26, Math.min(height - 26, shipY + crossOffset));
      aAng = Math.atan2(targetY - ay, targetX - ax);
      zAng = Math.atan2(targetY - zy, targetX - zx);

      if (t >= 0.42 && !wa.volleyFired) {
        wa.volleyFired = true;
        state.beams.push({ x1: ax, y1: ay, x2: targetX, y2: targetY, color: '#fbbf24', life: 1, width: 3.0 });
        state.beams.push({ x1: zx, y1: zy, x2: targetX, y2: targetY, color: '#38bdf8', life: 1, width: 3.0 });
        applyRealFleetBossDamage(320, false, now);
        addSparks(targetX, targetY, '#fde047', 12);
      }
    } else if (mIdx === 1) {
      const surgeX = shipX + Math.sin(t * Math.PI) * (width * 0.38);
      const spinAngle = t * Math.PI * 4;
      const radiusY = Math.sin(t * Math.PI) * 64;
      ax = surgeX;
      ay = Math.max(26, Math.min(height - 26, shipY + Math.sin(spinAngle) * radiusY));
      zx = surgeX;
      zy = Math.max(26, Math.min(height - 26, shipY - Math.sin(spinAngle) * radiusY));
      aAng = Math.cos(spinAngle) * 0.35;
      zAng = -Math.cos(spinAngle) * 0.35;

      if (t >= 0.35 && !wa.volleyFired) {
        wa.volleyFired = true;
        spawnMicroMissileSalvo(ax, ay, true, 2);
        spawnMicroMissileSalvo(zx, zy, true, 2);
      }
    } else {
      ax = shipX + t * (width * 0.54);
      ay = Math.max(24, shipY - Math.sin(t * Math.PI) * (height * 0.38));
      aAng = Math.atan2(targetY - ay, targetX - ax);

      if (t < 0.48) {
        zx = shipX + (t / 0.48) * (width * 0.92);
        zy = Math.min(height - 26, shipY + 46);
        zAng = 0;
      } else {
        const backT = (t - 0.48) / 0.52;
        zx = 14 + backT * (shipX - 28);
        zy = Math.min(height - 26, shipY + 42);
        zAng = Math.atan2(targetY - zy, targetX - zx);
      }

      if (t >= 0.55 && !wa.volleyFired) {
        wa.volleyFired = true;
        state.beams.push({ x1: ax, y1: ay, x2: targetX, y2: targetY, color: '#f43f5e', life: 1, width: 3.2 });
        spawnMicroMissileSalvo(zx, zy, true, 2);
        applyRealFleetBossDamage(360, false, now);
        addSparks(targetX, targetY, '#fb923c', 12);
      }
    }

    wa.aminaTrail.push({ x: ax, y: ay });
    wa.zokitoTrail.push({ x: zx, y: zy });
    if (wa.aminaTrail.length > 12) wa.aminaTrail.shift();
    if (wa.zokitoTrail.length > 12) wa.zokitoTrail.shift();

    ctx.save();
    if (wa.aminaTrail.length > 1) {
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.58)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(wa.aminaTrail[0].x, wa.aminaTrail[0].y);
      for (let i = 1; i < wa.aminaTrail.length; i++) ctx.lineTo(wa.aminaTrail[i].x, wa.aminaTrail[i].y);
      ctx.stroke();
    }
    if (wa.zokitoTrail.length > 1) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.58)';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(wa.zokitoTrail[0].x, wa.zokitoTrail[0].y);
      for (let i = 1; i < wa.zokitoTrail.length; i++) ctx.lineTo(wa.zokitoTrail[i].x, wa.zokitoTrail[i].y);
      ctx.stroke();
    }
    ctx.restore();

    drawWingmanCraft(ctx, ax, ay, aAng, wingSize + 6, 'vanguardShip');
    drawWingmanCraft(ctx, zx, zy, zAng, wingSize + 6, 'vanguardShip');
  }

  function renderTranswarpEffect(ctx, width, height, now) {
    if (now >= state.transwarpUntil) return;
    const total = CONFIG.fleet.transwarpDurationMs;
    const elapsed = Math.max(0, total - (state.transwarpUntil - now));
    const progress = Math.min(1, elapsed / total);

    if (state.warpStars.length < 44) {
      state.warpStars = [];
      for (let i = 0; i < 44; i++) {
        state.warpStars.push({
          angle: (i / 44) * Math.PI * 2 + Math.random() * 0.2,
          dist: 10 + Math.random() * (width * 0.50),
          color: i % 3 === 0 ? '#fde047' : (i % 2 === 0 ? '#38bdf8' : '#f8fafc')
        });
      }
    }

    const cx = width * 0.5;
    const cy = height * 0.5;
    const speedCurve = progress < 0.25 ? (progress / 0.25) * 0.14 : Math.pow((progress - 0.25) / 0.75, 2.2);
    const streakLen = 5 + speedCurve * 115;

    ctx.save();
    ctx.fillStyle = '#040814';
    ctx.fillRect(0, 0, width, height);

    state.warpStars.forEach(function (st) {
      st.dist += (1.4 + speedCurve * 18);
      if (st.dist > Math.max(width, height) * 0.68) st.dist = 10 + Math.random() * 24;
      const x1 = cx + Math.cos(st.angle) * st.dist;
      const y1 = cy + Math.sin(st.angle) * st.dist;
      const x2 = cx + Math.cos(st.angle) * (st.dist + streakLen);
      const y2 = cy + Math.sin(st.angle) * (st.dist + streakLen);

      ctx.strokeStyle = st.color;
      ctx.lineWidth = 1.6 + speedCurve * 2.4;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });

    if (progress >= 0.65) {
      if (!state.portalFlashFired) {
        state.portalFlashFired = true;
        triggerScreenFlash('rgba(125, 211, 252, 0.42)', 190);
        triggerShake(180, 3.0);
        playImpactDrumHit(130, 46);
      }
      const portalT = (progress - 0.65) / 0.35;
      const portalR = 18 + portalT * 96;
      const grad = ctx.createRadialGradient(cx, cy, 6, cx, cy, portalR);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
      grad.addColorStop(0.5, 'rgba(56, 189, 248, 0.72)');
      grad.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, portalR, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.arc(cx, cy, portalR * 0.75, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.font = '900 10.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    const label = progress < 0.25
      ? '⚡ WARP SPOOLING...'
      : (progress < 0.65 ? '🚀 WARP SURGE — STREAKING TO PORTAL!' : '🌀 PORTAL BREACH — SIDE-SCROLL ENGAGED!');
    ctx.fillText(label, cx, height * 0.16);
    ctx.restore();
  }

  function updateAndDrawFleetDroids(ctx, width, height, isSideScroll, now) {
    if (!state.fleetBossUnlocked && now - state.lastFleetDroidSpawnAt > 1800 && state.fleetDroids.length < 3) {
      state.lastFleetDroidSpawnAt = now;
      state.fleetDroids.push({
        x: isSideScroll ? width + 32 : width * (0.22 + Math.random() * 0.56),
        y: isSideScroll ? height * CONFIG.fleet.sideScrollLanes[Math.floor(Math.random() * CONFIG.fleet.sideScrollLanes.length)] : 28,
        vx: isSideScroll ? -2.6 : (Math.random() - 0.5) * 1.4,
        vy: isSideScroll ? 0 : 1.75
      });
    }

    const spr = isSideScroll ? state.sprites.chronolockShipSide : state.sprites.chronolockShipDown;
    if (!isSpriteReady(spr)) return;

    ctx.save();
    for (let i = state.fleetDroids.length - 1; i >= 0; i--) {
      const dr = state.fleetDroids[i];
      dr.x += dr.vx;
      dr.y += dr.vy;
      if (dr.x < -44 || dr.x > width + 44 || dr.y < -44 || dr.y > height + 44) {
        state.fleetDroids.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(dr.x, dr.y);
      drawWhiteBackedSprite(ctx, spr, -26, -22, 52, 44);
      ctx.restore();
    }
    ctx.restore();
  }

  function renderTopDownChronoLockBoss(ctx, width, height, now) {
    if (state.perspective === 'side-scroll' || now < state.transwarpUntil) return;
    const downSpr = state.sprites.chronolockShipDown;
    if (!isSpriteReady(downSpr)) return;

    const bx = width * 0.5 + Math.sin(now * 0.0014) * (width * 0.18);
    const by = Math.max(54, height * 0.24);
    const w = 112;
    const h = 112;

    ctx.save();
    ctx.translate(bx, by);
    drawWhiteBackedSprite(ctx, downSpr, -w * 0.5, -h * 0.5, w, h);

    if (state.chronoBoss.active && state.chronoBoss.hp > 0) {
      const barW = 96;
      const barH = 7;
      const pct = Math.max(0, Math.min(1, state.chronoBoss.hp / state.chronoBoss.maxHp));
      ctx.fillStyle = '#090d16';
      ctx.fillRect(-barW * 0.5, -h * 0.58, barW, barH);
      ctx.fillStyle = pct > 0.35 ? '#f59e0b' : '#ef4444';
      ctx.fillRect(-barW * 0.5, -h * 0.58, barW * pct, barH);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1;
      ctx.strokeRect(-barW * 0.5, -h * 0.58, barW, barH);
    }
    ctx.restore();
  }

  function renderSideScrollChronoLockStage(ctx, width, height, now) {
    if (state.fleetStars.length < 28) {
      state.fleetStars = [];
      for (let i = 0; i < 28; i++) {
        state.fleetStars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1 + Math.random() * 1.6,
          vx: 1.8 + Math.random() * 3.4
        });
      }
    }

    ctx.save();
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#040816');
    bgGrad.addColorStop(0.55, '#0b1530');
    bgGrad.addColorStop(1, '#1a1033');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = 'rgba(186, 230, 253, 0.75)';
    state.fleetStars.forEach(function (s) {
      s.x -= s.vx;
      if (s.x < -6) { s.x = width + 6; s.y = Math.random() * height; }
      ctx.fillRect(s.x, s.y, s.r * 2.2, s.r);
    });

    const lanes = CONFIG.fleet.sideScrollLanes;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
    ctx.lineWidth = 1;
    ctx.setLineDash([10, 12]);
    lanes.forEach(function (lyRatio) {
      const ly = height * lyRatio;
      ctx.beginPath();
      ctx.moveTo(16, ly);
      ctx.lineTo(width - 16, ly);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    const shipX = Math.max(58, width * 0.23);
    const shipY = height * state.fleetSideLaneYRatio;
    const shipSpr = state.sprites.vanguardShip;
    if (isSpriteReady(shipSpr)) {
      ctx.save();
      ctx.translate(shipX, shipY);
      ctx.rotate(Math.PI * 0.5);
      ctx.drawImage(shipSpr, -38, -38, 76, 76);
      ctx.restore();
    }

    const cb = state.chronoBoss;
    if (state.fleetSideScrollForced && (!cb.active || cb.hp <= 0)) {
      cb.active = true;
      cb.maxHp = CONFIG.fleet.chronolockMaxHp;
      cb.hp = CONFIG.fleet.chronolockMaxHp;
    }

    const sideSpr = state.sprites.chronolockShipSide;
    if (cb.active && cb.hp > 0 && isSpriteReady(sideSpr)) {
      cb.phase += 0.022;
      cb.xRatio = 0.77;
      cb.yRatio = Math.max(0.24, Math.min(0.76, state.fleetSideLaneYRatio + Math.sin(cb.phase) * 0.12));
      const bx = width * cb.xRatio;
      const by = height * cb.yRatio;
      const shipW = 132;
      const shipH = 84;

      ctx.save();
      ctx.translate(bx, by);
      drawWhiteBackedSprite(ctx, sideSpr, -shipW * 0.5, -shipH * 0.5, shipW, shipH);
      ctx.restore();

      const barW = 104;
      const barH = 7;
      const pct = Math.max(0, Math.min(1, cb.hp / cb.maxHp));
      ctx.fillStyle = '#090d16';
      ctx.fillRect(bx - barW * 0.5, by - shipH * 0.62, barW, barH);
      ctx.fillStyle = pct > 0.35 ? '#f59e0b' : '#ef4444';
      ctx.fillRect(bx - barW * 0.5, by - shipH * 0.62, barW * pct, barH);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx - barW * 0.5, by - shipH * 0.62, barW, barH);

      ctx.font = '900 8px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fde047';
      ctx.fillText(state.activeBossName.toUpperCase() + ' ' + Math.round(pct * 100) + '%', bx, by - shipH * 0.68);

      if (now - cb.lastBoltAt > 2400 && now >= state.transwarpUntil) {
        cb.lastBoltAt = now;
        cb.bolts.push({ x: bx - shipW * 0.52, y: by, vx: -4.2 });
      }
      for (let i = cb.bolts.length - 1; i >= 0; i--) {
        const bt = cb.bolts[i];
        bt.x += bt.vx;
        ctx.fillStyle = '#f87171';
        ctx.beginPath();
        ctx.arc(bt.x, bt.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        if (Math.hypot(bt.x - shipX, bt.y - shipY) < 24) {
          cb.bolts.splice(i, 1);
          addSparks(shipX, shipY, '#f87171', 8);
          applyHullDamage(Math.round(6 * CONFIG.fleet.chronolockPowerScale));
        } else if (bt.x < -12) {
          cb.bolts.splice(i, 1);
        }
      }
    }

    ctx.fillStyle = 'rgba(9, 13, 22, 0.86)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(10, 8, 212, 18, 6);
    ctx.fill();
    ctx.stroke();

    ctx.font = '900 8.5px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText('SIDE-SCROLL INTERCEPT • ' + state.activeBossName.toUpperCase(), 16, 20);

    ctx.restore();
  }

  function applyRealFleetBossDamage(dmgAmount, isSurge, ts) {
    const dmg = Math.max(15, Math.round(Number(dmgAmount || 0)));

    if (state.chronoBoss.active && state.chronoBoss.hp > 0) {
      state.chronoBoss.hp = Math.max(0, state.chronoBoss.hp - dmg);
      if (state.chronoBoss.hp === 0) {
        const c = getActiveFleetCanvas();
        const cw = (c && c.width) || 360;
        const ch = (c && c.height) || 260;
        state.chronoBoss.active = false;
        triggerCrippledFlagshipFall(cw * state.chronoBoss.xRatio, ch * state.chronoBoss.yRatio, true, ts || Date.now());
      }
    }

    const targets = [
      window.spaceBoss,
      window.boss,
      window.activeBoss,
      window.fleetBoss,
      window.gameState && window.gameState.boss,
      window.gameState && window.gameState.spaceBoss,
      window.state && window.state.boss,
      window.nexusState && window.nexusState.boss
    ];

    targets.forEach(function (b) {
      if (!b || typeof b !== 'object') return;
      ['hp', 'health', 'currentHp', 'hull', 'shield'].forEach(function (k) {
        if (typeof b[k] === 'number' && b[k] > 0) {
          b[k] = Math.max(0, b[k] - dmg);
        }
      });
    });

    const pools = [window.spaceEnemies, window.enemies, window.gameState && window.gameState.enemies];
    pools.forEach(function (list) {
      if (!Array.isArray(list)) return;
      for (let i = list.length - 1; i >= 0; i--) {
        const e = list[i];
        if (!e || typeof e !== 'object') continue;
        if (typeof e.hp === 'number' && e.hp > 0) {
          e.hp = Math.max(0, e.hp - dmg);
          if (e.hp === 0) addSparks(e.x || 180, e.y || 70, '#fde047', 12);
        } else if (typeof e.health === 'number' && e.health > 0) {
          e.health = Math.max(0, e.health - dmg);
        }
      }
    });

    try {
      const dropPct = isSurge ? 28 : 14;
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const val = node.nodeValue || '';
        if (/CHRONO-?LOCK/i.test(val) && /(\d+)%/.test(val)) {
          node.nodeValue = val.replace(/(\d+)%/, function (_, pct) {
            return Math.max(0, parseInt(pct, 10) - dropPct) + '%';
          });
        }
      }
    } catch (_) {}

    try {
      window.dispatchEvent(new CustomEvent('rfl:fleetBossDamaged', {
        detail: {
          damage: dmg,
          isSurge: Boolean(isSurge),
          bossName: state.activeBossName,
          chronolockScale: CONFIG.fleet.chronolockPowerScale,
          timestamp: ts || Date.now()
        }
      }));
    } catch (_) {}
  }

  function triggerCrippledFlagshipFall(originX, originY, isSideScroll, now) {
    if (state.crippledFlagship && state.crippledFlagship.active) return;
    state.chronoBoss.active = false;
    state.crippledFlagship = {
      active: true,
      startedAt: now,
      x: originX,
      y: isSideScroll ? originY : 44,
      vx: isSideScroll ? -0.45 : (Math.random() > 0.5 ? 0.55 : -0.55),
      vy: 0.90,
      angle: 0,
      spin: (Math.random() > 0.5 ? 1 : -1) * 0.025,
      lastSparkAt: 0
    };
    triggerShake(220, 3.2);
    triggerScreenFlash('rgba(251, 146, 60, 0.24)', 180);
    playImpactDrumHit(105, 36);
    addSparks(originX, isSideScroll ? originY : 44, '#fb923c', 18);
    awardPoints(550, 28);
    addPopup(originX, isSideScroll ? originY - 18 : 66, '🏆 ' + state.activeBossName.toUpperCase() + ' DEFEATED +550!', '#fb923c');
  }

  function renderCrippledFlagshipFallout(ctx, width, height, now, dt) {
    const ship = state.crippledFlagship;
    if (!ship || !ship.active) return;

    const stepFactor = Math.max(0.25, Math.min(3, (dt || 16.67) / 16.67));
    ship.x += ship.vx * stepFactor;
    ship.y += ship.vy * stepFactor;
    ship.vy += 0.036 * stepFactor;
    ship.angle += ship.spin * stepFactor;

    if (now - ship.lastSparkAt > 95) {
      ship.lastSparkAt = now;
      addSmoke(ship.x, ship.y, 2);
      addSparks(ship.x, ship.y, Math.random() > 0.5 ? '#fb923c' : '#fde047', 6);
    }

    if (ship.y > height + 44) {
      ship.active = false;
      addSparks(Math.max(30, Math.min(width - 30, ship.x)), height - 12, '#facc15', 18);
      return;
    }

    const sideSpr = state.sprites.chronolockShipSide;
    if (!isSpriteReady(sideSpr)) return;

    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle);
    drawWhiteBackedSprite(ctx, sideSpr, -48, -32, 96, 64);
    ctx.restore();
  }

  function renderUnitedBloodlineBeam(ctx, shipPositions, width, height, now) {
    const ts = now || Date.now();
    const alreadyRenderedThisTick = Math.abs(ts - state.lastFleetRenderTs) < 12;
    const dt = state.lastFleetFrameAt ? Math.max(0, Math.min(120, ts - state.lastFleetFrameAt)) : 16.67;
    if (!alreadyRenderedThisTick) {
      state.lastFleetFrameAt = ts;
      state.lastFleetRenderTs = ts;
    }

    const w = width || (ctx.canvas && ctx.canvas.width) || 360;
    const h = height || (ctx.canvas && ctx.canvas.height) || 260;
    const isSideScroll = state.perspective === 'side-scroll';
    syncFleetButtonLabels(isSideScroll);

    if (isSideScroll) {
      renderSideScrollChronoLockStage(ctx, w, h, ts);
    } else {
      renderTopDownChronoLockBoss(ctx, w, h, ts);
    }

    const midShip = Array.isArray(shipPositions) && shipPositions.length >= 2 ? shipPositions[1] : null;
    const originX = isSideScroll
      ? Math.max(66, w * 0.23 + 26)
      : Math.max(28, Math.min(w - 28, (midShip && typeof midShip.x === 'number' ? midShip.x : (w * 0.50 + state.fleetBankOffsetPx))));
    const originY = isSideScroll
      ? h * state.fleetSideLaneYRatio
      : (midShip && typeof midShip.y === 'number' ? midShip.y - 24 : h * 0.68);

    const targetX = isSideScroll
      ? (state.chronoBoss.active ? w * state.chronoBoss.xRatio - 18 : Math.min(w - 24, originX + 210))
      : originX;
    const targetY = isSideScroll
      ? (state.chronoBoss.active ? h * state.chronoBoss.yRatio : originY)
      : 32;

    if (!alreadyRenderedThisTick) {
      updateAndDrawFleetDroids(ctx, w, h, isSideScroll, ts);
      updateAndDrawSectorOrbs(ctx, 'fleet', w, h, originX, originY, isSideScroll, false, ts);
    }

    if (isSideScroll) {
      renderWingmanAerialTriad(ctx, w, h, Math.max(58, w * 0.23), originY, targetX, targetY, ts);
    }

    const fleetGlow = TIER_UNDERGLOW[getSectorTier('fleet')] || TIER_UNDERGLOW[1];
    ctx.save();
    ctx.strokeStyle = fleetGlow.ring;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(originX - (isSideScroll ? 12 : 0), originY + (isSideScroll ? 0 : 10), 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    if (!alreadyRenderedThisTick) {
      renderCrippledFlagshipFallout(ctx, w, h, ts, dt);
    }

    if (ts >= state.trinityBeamUntil) {
      if (!alreadyRenderedThisTick) state.fleetSurgeAccumMs = 0;
      return;
    }

    if (!alreadyRenderedThisTick) state.fleetSurgeAccumMs += dt;

    const dx = targetX - originX;
    const dy = targetY - originY;
    const len = Math.max(12, Math.hypot(dx, dy));
    const ux = dx / len;
    const uy = dy / len;
    const px = -uy;
    const py = ux;

    const baseHalfW = state.trinityBeamIsSurge ? 22 : 15;
    const tipHalfW = state.trinityBeamIsSurge ? 14 : 10;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = baseHalfW * 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(targetX, targetY);
    ctx.stroke();

    const bands = [
      { offset: -0.58, color: 'rgba(251, 191, 36, 0.85)', width: 6.5 },
      { offset: 0.00,  color: 'rgba(56, 189, 248, 0.82)', width: 7.5 },
      { offset: 0.58,  color: 'rgba(192, 132, 252, 0.85)', width: 6.5 }
    ];

    bands.forEach(function (b) {
      const sx = originX + px * (baseHalfW * b.offset);
      const sy = originY + py * (baseHalfW * b.offset);
      const ex = targetX + px * (tipHalfW * b.offset);
      const ey = targetY + py * (tipHalfW * b.offset);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.width * (state.trinityBeamIsSurge ? 1.32 : 1.0);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    });

    const flareR = (state.trinityBeamIsSurge ? 25 : 18) + Math.sin(ts * 0.025) * 3;
    const grad = ctx.createRadialGradient(targetX, targetY, 2, targetX, targetY, flareR);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.90)');
    grad.addColorStop(0.45, 'rgba(56, 189, 248, 0.62)');
    grad.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(targetX, targetY, flareR, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    if (!alreadyRenderedThisTick && ts - state.lastFleetHitAt >= 180) {
      state.lastFleetHitAt = ts;
      const tierMult = 1 + (getSectorTier('fleet') - 1) * 0.25;
      const baseDmg = state.trinityBeamIsSurge ? CONFIG.fleet.beamSurgeDmg : CONFIG.fleet.beamBaseDmg;
      const tickDmg = Math.round(baseDmg * tierMult);
      applyRealFleetBossDamage(tickDmg, state.trinityBeamIsSurge, ts);
      awardPoints(state.trinityBeamIsSurge ? 160 : 90, 8);
      addSparks(targetX, targetY, '#7dd3fc', 7);
    }

    if (!alreadyRenderedThisTick && state.trinityBeamIsSurge && state.fleetSurgeAccumMs >= CONFIG.fleet.fallTriggerMs) {
      triggerCrippledFlagshipFall(targetX, targetY, isSideScroll, ts);
    }
  }

  function installFleetRenderPulseOnce() {
    if (window._rflCampaignFleetPulseInstalled) return;
    window._rflCampaignFleetPulseInstalled = true;
    window.setInterval(function () {
      if (state.activeSector !== 'fleet') return;
      const now = Date.now();
      const hasWarp = now < state.transwarpUntil;
      const hasSurge = now < state.trinityBeamUntil;
      const hasTriad = state.wingmanAerial.active;
      const hasFall = Boolean(state.crippledFlagship && state.crippledFlagship.active);
      const hasSparks = state.sparks.length > 0 || state.smokePuffs.length > 0 || state.missiles.length > 0 || now < state.flashUntil;
      if (!hasWarp && !hasSurge && !hasTriad && !hasFall && !hasSparks) return;

      const canvas = getActiveFleetCanvas();
      if (!canvas || typeof canvas.getContext !== 'function') return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ensureFleetTranswarpButton();
      renderUnitedBloodlineBeam(ctx, null, canvas.width || 360, canvas.height || 240, now);
      stepAndDrawMissiles(ctx, canvas.width || 360, canvas.height || 240);
      renderTranswarpEffect(ctx, canvas.width || 360, canvas.height || 240, now);
      stepAndDrawEffects(ctx);
    }, 45);
  }

  function bindCampaignControlsOnce() {
    if (window._rflCampaignInputBound) return;
    window._rflCampaignInputBound = true;

    window.addEventListener('keydown', function (ev) {
      if (ev.key === 'v' || ev.key === 'V') { togglePreferredRig(); return; }
      if (ev.key === 'm' || ev.key === 'M') { toggleNightCruiseRadio(); return; }

      if (state.activeSector === 'wakan') {
        if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') equalizeWakanHullPressure('SONAR SURGE + TORPEDO SALVO +150');
      } else if (state.activeSector === 'fleet') {
        if (ev.key === 't' || ev.key === 'T') { triggerTranswarpJump(); return; }
        if (state.perspective === 'side-scroll') {
          if (ev.key === 'ArrowUp' || ev.key === 'w' || ev.key === 'W') stepFleetSideLane(-1);
          else if (ev.key === 'ArrowDown' || ev.key === 's' || ev.key === 'S') stepFleetSideLane(1);
        }
        if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') state.fleetBankOffsetPx = Math.max(-110, state.fleetBankOffsetPx - 26);
        else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') state.fleetBankOffsetPx = Math.min(110, state.fleetBankOffsetPx + 26);
      }
    }, true);

    document.addEventListener('pointerdown', function (ev) {
      const c = document.getElementById('runnerCanvas') || getActiveFleetCanvas() || document.getElementById('subCanvas');
      if (!c || ev.target !== c) return;
      const rect = c.getBoundingClientRect();
      const relY = (ev.clientY - rect.top) / Math.max(1, rect.height);

      if (state.activeSector === 'wakan' && relY <= 0.14) {
        equalizeWakanHullPressure('TRENCH PRESSURE EQUALIZED +150');
      } else if (state.activeSector === 'fleet' && state.perspective === 'side-scroll') {
        const lanes = CONFIG.fleet.sideScrollLanes;
        let bestIdx = 0;
        let bestDist = Infinity;
        for (let i = 0; i < lanes.length; i++) {
          const d = Math.abs(relY - lanes[i]);
          if (d < bestDist) { bestDist = d; bestIdx = i; }
        }
        setFleetSideLane(bestIdx);
      }
    }, true);

    document.addEventListener('click', function (ev) {
      const now = Date.now();
      const btn = ev.target && ev.target.closest ? ev.target.closest('button,[role="button"],.btn') : null;
      if (!btn) return;
      if (btn.closest('#rfl-sector-squad-bar, #rfl-bridge-modal')) return;
      const lbl = ((btn.textContent || '') + ' ' + (btn.id || '')).toLowerCase();

      if (lbl.indexOf('cycle') !== -1 || lbl.indexOf('switch rig') !== -1 || lbl.indexOf('bike') !== -1) togglePreferredRig();
      if (lbl.indexOf('cruise') !== -1 || lbl.indexOf('radio') !== -1) toggleNightCruiseRadio();

      if (state.activeSector === 'detroit') {
        if (lbl.indexOf('turbo') !== -1 || lbl.indexOf('boost') !== -1) triggerTurboBoost(1600);
        if (lbl.indexOf('shockwave') !== -1 || lbl.indexOf('shield') !== -1 || lbl.indexOf('dome') !== -1) {
          activateKineticDome(4500);
        }
        if (lbl.indexOf('beam') !== -1 || lbl.indexOf('seeker') !== -1 || lbl.indexOf('fire') !== -1 || lbl.indexOf('volt') !== -1) {
          fireVolleyAtRoadThreats(now);
        }
      }

      if (state.activeSector === 'wakan') {
        if (lbl.indexOf('sonar') !== -1 || lbl.indexOf('pulse') !== -1 || lbl.indexOf('shield') !== -1 || lbl.indexOf('equaliz') !== -1 || lbl.indexOf('ballast') !== -1) {
          equalizeWakanHullPressure('SONAR SURGE + TORPEDO SALVO +150');
        } else if (lbl.indexOf('fire') !== -1 || lbl.indexOf('torpedo') !== -1) {
          const c = document.getElementById('subCanvas');
          spawnMicroMissileSalvo(((c && c.width) || 360) * 0.32, ((c && c.height) || 260) * 0.56, true, 3);
          playImpactDrumHit(105, 48);
        }
      }

      if (state.activeSector === 'fleet' || getActiveFleetCanvas()) {
        if (lbl.indexOf('transwarp') !== -1 || lbl.indexOf('quantum warp') !== -1) {
          triggerTranswarpJump();
          return;
        }
        if (state.perspective === 'side-scroll') {
          if (lbl.indexOf('up lane') !== -1 || lbl.indexOf('bank left') !== -1) stepFleetSideLane(-1);
          else if (lbl.indexOf('down lane') !== -1 || lbl.indexOf('bank right') !== -1) stepFleetSideLane(1);
        } else {
          if (lbl.indexOf('bank left') !== -1) state.fleetBankOffsetPx = Math.max(-110, state.fleetBankOffsetPx - 26);
          else if (lbl.indexOf('bank right') !== -1) state.fleetBankOffsetPx = Math.min(110, state.fleetBankOffsetPx + 26);
        }
        if (lbl.indexOf('3-ship surge') !== -1 || lbl.indexOf('companion surge') !== -1 || lbl.indexOf('trinity surge') !== -1 || lbl.indexOf('matriarch') !== -1) {
          state.activeSector = 'fleet';
          state.trinityBeamIsSurge = true;
          state.trinityBeamUntil = now + 4500;
          state.fleetSurgeAccumMs = 0;
          state.lastFleetFrameAt = now;
          state.lastFleetHitAt = 0;
          triggerWingmanAerialTriad(now);
          applyRealFleetBossDamage(Math.round(CONFIG.fleet.beamSurgeDmg * CONFIG.fleet.chronolockMultiplier), true, now);
        } else if (lbl.indexOf('fire weapons') !== -1) {
          state.activeSector = 'fleet';
          state.trinityBeamIsSurge = false;
          state.trinityBeamUntil = now + 3200;
          state.fleetSurgeAccumMs = 0;
          state.lastFleetFrameAt = now;
          state.lastFleetHitAt = 0;
          triggerWingmanAerialTriad(now);
        }
      }
    }, true);
  }

  function updateAndRender(ctx, opts) {
    if (!state.enabled || !ctx) return;
    preloadCampaignSprites();
    bindCampaignControlsOnce();
    installFleetRenderPulseOnce();

    const now = Date.now();
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;
    const o = opts || {};

    const resolvedSector = inferSectorFromCanvas(ctx, o);
    if (resolvedSector) state.activeSector = resolvedSector;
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
      ensureFleetTranswarpButton();
      const fleetStageNum = typeof o.enemyIndex === 'number' ? o.enemyIndex : (typeof o.lap === 'number' ? o.lap : state.fleetCycle);
      const nextMode = state.fleetSideScrollForced ? 'side-scroll' : (fleetStageNum === 1 && !state.transwarpUntil ? 'top-down' : getFleetStageMode(fleetStageNum));
      if (fleetStageNum !== state.lastFleetStageNum) {
        state.lastFleetStageNum = fleetStageNum;
        state.activeBossName = getBossForStage(fleetStageNum);
        state.fleetDroidsCleared = 0;
        state.fleetBossUnlocked = false;
        state.transwarpTargetMode = nextMode;
        state.transwarpStartedAt = now;
        state.transwarpUntil = now + CONFIG.fleet.transwarpDurationMs;
        state.portalFlashFired = false;
      }
      state.perspective = nextMode;
      syncTranswarpButtonLabel();
      renderUnitedBloodlineBeam(ctx, o.shipPositions, width, height, now);
      stepAndDrawMissiles(ctx, width, height);
      renderTranswarpEffect(ctx, width, height, now);
      stepAndDrawEffects(ctx);
    }
  }

  preloadCampaignSprites();
  bindCampaignControlsOnce();
  installFleetRenderPulseOnce();

  window.RFLCampaigns = {
    version: '2.75',
    config: CONFIG,
    state,
    updateAndRender,
    renderUnitedBloodlineBeam,
    equalizeWakanHullPressure,
    preloadCampaignSprites,
    setFleetSideLane,
    stepFleetSideLane,
    togglePreferredRig,
    toggleNightCruiseRadio,
    triggerTranswarpJump,
    triggerWingmanAerialTriad,
    triggerWomenTrinitySurge: function (ms) {
      const now = Date.now();
      state.activeSector = 'fleet';
      state.trinityBeamIsSurge = true;
      state.trinityBeamUntil = now + (ms || 4500);
      state.fleetSurgeAccumMs = 0;
      state.lastFleetFrameAt = now;
      state.lastFleetHitAt = 0;
      triggerWingmanAerialTriad(now);
    },
    activateKineticDome,
    setSector: function (sector) {
      state.activeSector = sector;
      state.fleetSideScrollForced = false;
      state.perspective = 'top-down';
      state.sectorOrbs = { detroit: [], wakan: [], fleet: [] };
      syncFleetButtonLabels(false);
      syncTranswarpButtonLabel();
      state.popups = [];
      state.sparks = [];
      state.smokePuffs = [];
      state.droids = [];
      state.monsterTrucks = [];
      state.villainAttacks = [];
      state.wakanDroids = [];
      state.wakanBossUnlocked = false;
      state.fleetDroids = [];
      state.fleetDroidsCleared = 0;
      state.fleetBossUnlocked = false;
      state.detroitStreetKills = 0;
      state.detroitBossActive = false;
      state.beams = [];
      state.missiles = [];
      state.hullPressure = 50;
      state.threatsActive = false;
      state.crippledFlagship = null;
      state.fleetSurgeAccumMs = 0;
      state.lastFleetFrameAt = 0;
    }
  };

  if (window.RFLBridge) {
    window.RFLBridge.campaigns = window.RFLCampaigns;
    if (typeof window.RFLBridge.linkModules === 'function') window.RFLBridge.linkModules();
  }
})();
