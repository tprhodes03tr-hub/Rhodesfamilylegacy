/**
 * rfl-vanguard-campaigns.js (v2.67 - Explicit facing locks: Chrono Lock top-down
 * ship faces down/south toward the squadron and side-scroll ship faces left/west,
 * paired with Ouroboros ground vehicles in Marcus Prime and submersibles/magma
 * vessels in Wakan Trench)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded) return;
  window.RFLCampaignsLoaded = true;

  const REPO_PAGES_BASE = 'https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/';
  const BOSS_ROSTER = ['Chrono Lock', 'Apex Volt', 'Magma Weaver', 'Prism Ghost'];

  const WAKAN_BOSS_ROSTER = [
    {
      id: 'dread_harmonic',
      name: 'DREAD HARMONIC',
      spriteKey: 'dreadHarmonicSub',
      fallbackKey: 'magmaWeaver',
      shape: 'sonic_wings',
      powerName: 'SONIC RING PULSE',
      hull: '#1e0936',
      trim: '#c084fc',
      core: '#f43f5e',
      boltColor: '#e879f9',
      banter: "Wakan (Trench): 'Dread Harmonic is guarding the drill rigs with dread-harmonic-sub—twin sonic fins & ring pulses incoming!'"
    },
    {
      id: 'gnawbite_saw',
      name: 'GNAWBITE',
      spriteKey: 'gnawbiteSub',
      fallbackKey: 'magmaWeaver',
      shape: 'saw_driller',
      powerName: 'MAGMA SAW-SURGE',
      hull: '#2b0902',
      trim: '#f97316',
      core: '#fde047',
      boltColor: '#fb923c',
      banter: "Wakan (Trench): 'Gnawbite's magma-saw sub is defending the trench pumps—hit the rigs and watch his saw-surge!'"
    },
    {
      id: 'magma_weaver',
      name: 'MAGMA WEAVER',
      spriteKey: 'magmaWeaver',
      fallbackKey: 'gnawbiteSub',
      shape: 'hex_saboteur',
      powerName: 'MOLTEN WEAVE VOLLEY',
      hull: '#2a0818',
      trim: '#fb7185',
      core: '#fbbf24',
      boltColor: '#fb7185',
      banter: "Marcus Prime (313): 'Magma Weaver is running her molten vessel around the rigs—keep pressure balanced, Wakan!'"
    }
  ];

  const TIER_UNDERGLOW = {
    1: { core: 'rgba(125, 211, 252, 0.34)', ring: '#7dd3fc', label: 'ICE CYAN' },
    2: { core: 'rgba(59, 130, 246, 0.38)', ring: '#3b82f6', label: 'COBALT GRID' },
    3: { core: 'rgba(168, 85, 247, 0.42)', ring: '#c084fc', label: 'BIO-VIOLET' },
    4: { core: 'rgba(16, 185, 129, 0.44)', ring: '#34d399', label: 'MARROW EMERALD' },
    5: { core: 'rgba(245, 158, 11, 0.46)', ring: '#fbbf24', label: 'SOLAR AMBER' },
    6: { core: 'rgba(253, 224, 71, 0.52)', ring: '#fde047', label: 'LIVING NEXUS' }
  };

  const CONFIG = {
    detroit: {
      totalLaps: 15,
      freewayStartLap: 2,
      sideScrollLanes: [0.34, 0.52, 0.70, 0.85],
      bridgeHorizonRatio: 0.18,
      bridgeRoadTopRatio: 0.23,
      bridgeRoadBotRatio: 0.91,
      carSpriteW: 96,
      carSpriteH: 126,
      bikeSpriteSize: 88,
      zokitoSpriteSize: 86,
      ironcladHeight: 112,
      freewayBuildupMs: 4200,
      comboDurationMs: 1850
    },
    wakan: {
      totalWaves: 15,
      maxDepthMeters: 5000,
      safePressureMin: 30,
      safePressureMax: 70,
      torpedoSalvoCount: 2,
      escortPulseDurationMs: 1500,
      playerSubW: 116,
      playerSubH: 50,
      enemySubW: 102,
      enemySubH: 46,
      bossSubW: 140,
      bossSubH: 60
    },
    fleet: {
      totalCycles: 5,
      sideScrollLanes: [0.24, 0.42, 0.60, 0.78],
      beamBaseDmg: 340,
      beamSurgeDmg: 680,
      chronolockMultiplier: 2.35,
      chronolockPowerScale: 0.65,
      chronolockMaxHp: 2400,
      fallTriggerMs: 750,
      transwarpDurationMs: 1650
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

  function getWakanDepthMode(waveNum) {
    const w = Math.max(1, Number(waveNum || 1));
    if (w <= 5) return 'pincer_sweep';
    if (w <= 10) return 'wave_rider';
    return 'depth_charge_cross';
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
    detroitMeters: 0,
    freewayForced: false,
    freewayEnteredAt: 0,
    lastAnnouncedFreewayLap: 0,

    turboUntil: 0,
    turboMultiplier: 1.0,
    roadScrollPx: 0,
    sideScrollLaneIdx: 1,
    sideScrollLaneYRatio: 0.52,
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
    droids: [],
    monsterTrucks: [],
    villainAttacks: [],
    lastVillainAttackAt: 0,
    beams: [],
    missiles: [],
    lastHazardSpawnAt: 0,
    lastBikeShotAt: 0,
    shakeUntil: 0,
    shakeMag: 2.5,
    flashUntil: 0,
    flashColor: 'rgba(251, 191, 36, 0.24)',

    streetCombo: {
      active: false,
      startedAt: 0,
      durationMs: CONFIG.detroit.comboDurationMs,
      targetMech: null,
      missilesFired: false,
      smashLanded: false
    },

    lastEnemySpawnAt: 0,
    lastEnemyHitAt: 0,
    rearDetonationActive: false,
    rearDetonationStartAt: 0,
    rearDetonationX: null,
    rearDetonationY: null,
    sectorOrbs: { detroit: [], wakan: [], fleet: [] },
    lastOrbSpawnAt: { detroit: 0, wakan: 0, fleet: 0 },
    orbStreakCount: 0,

    bikeSidekick: {
      phase: 'scout',
      phaseStartedAt: 0,
      x: 130,
      y: 160,
      laneOffset: -1,
      sweepBeamUntil: 0
    },

    ridingMotorcycleUntil: 0,
    zokitoRescueGraceUntil: 0,
    lastZokitoRescueAt: 0,
    lastHullValue: 100,

    swipeStartX: null,
    swipeStartY: null,
    swipeHandled: false,

    wakanWave: 1,
    lastAnnouncedWakanWave: 0,
    wakanActiveBoss: WAKAN_BOSS_ROSTER[0],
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
    wakanGuardSubs: [],
    lastWakanGuardSpawnAt: 0,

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
    fleetSurgeAccumMs: 0,
    crippledFlagship: null,
    fleetEscorts: [],
    lastFleetEscortSpawnAt: 0,

    chronoBoss: {
      active: false,
      hp: 2400,
      maxHp: 2400,
      xRatio: 0.76,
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

  function preloadCampaignSprites() {
    loadSprite('ouroborosCarRear', 'ouroboros-car-rear.png');
    loadSprite('ouroborosCarFront', 'ouroboros-car-front.png');
    loadSprite('ouroborosCarSide', 'ouroboros-car-side.png');
    loadSprite('ouroborosTruckRear', 'ouroboros-truck-rear.png');
    loadSprite('ouroborosTruckFront', 'ouroboros-truck-front.png');
    loadSprite('ouroborosTruckSide', 'ouroboros-truck-side.png');
    loadSprite('marcusCycleHelix', 'marcus-prime-313-cycle-helix.png', '25749.png');
    loadSprite('zokitoInterceptor', 'zokito-star-interceptor-helix.png');
    loadSprite('ironcladMech', 'ironclad.png');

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

  function getMarcusVehicleSprite(isSideScroll, facing) {
    if (state.preferredRig === 'cycle' && isSpriteReady(state.sprites.marcusCycleHelix)) {
      return state.sprites.marcusCycleHelix;
    }
    if (isSideScroll) {
      return state.sprites.ouroborosCarSide;
    }
    if (facing === 'front') {
      return state.sprites.ouroborosCarFront;
    }
    return state.sprites.ouroborosCarRear;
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

  function launchBikeSupersonicLoop(now) {
    const bk = state.bikeSidekick;
    if (!bk || bk.phase === 'sprint_out' || bk.phase === 'away' || bk.phase === 'flank_back') return;
    bk.phase = 'sprint_out';
    bk.phaseStartedAt = now;
  }

  function updateAndDrawVillainAttacks(ctx, width, height, targetX, targetY, isSideScroll, now) {
    if (!ctx) return;

    if (now - state.lastVillainAttackAt > 2150 && state.villainAttacks.length < 4) {
      state.lastVillainAttackAt = now;

      if (state.activeSector === 'detroit') {
        const srcTruck = state.monsterTrucks[0];
        const srcCar = state.droids[0];
        if (srcTruck) {
          const ang = Math.atan2(targetY - srcTruck.y, targetX - srcTruck.x);
          state.villainAttacks.push({
            type: 'tremor_bolt',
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
            type: 'emp_arc',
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
        const guard = state.wakanGuardSubs[0];
        const bx = guard ? guard.x : width * 0.74;
        const by = guard ? guard.y : Math.max(54, height * 0.28);

        if (boss.id === 'dread_harmonic') {
          state.villainAttacks.push({
            type: 'sonic_ring',
            x: bx,
            y: by,
            r: 12,
            maxR: Math.max(width, height) * 0.64,
            color: boss.trim || '#c084fc',
            dmg: 4
          });
        } else if (boss.id === 'gnawbite_saw') {
          const ang = Math.atan2(targetY - by, targetX - bx);
          state.villainAttacks.push({
            type: 'magma_bolt',
            x: bx,
            y: by,
            vx: Math.cos(ang) * 4.7,
            vy: Math.sin(ang) * 4.7,
            r: 6.5,
            color: '#fb923c',
            dmg: 6
          });
        } else {
          const ang = Math.atan2(targetY - by, targetX - bx);
          state.villainAttacks.push({
            type: 'hex_packet',
            x: bx,
            y: by,
            vx: Math.cos(ang) * 4.4,
            vy: Math.sin(ang) * 4.4,
            r: 6,
            color: '#fb7185',
            dmg: 5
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
        ctx.lineWidth = 2.5;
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
      if (atk.x < -25 || atk.x > width + 25 || atk.y < -25 || atk.y > height + 25) {
        state.villainAttacks.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = 0.92;
      ctx.fillStyle = atk.color;
      ctx.beginPath();
      ctx.arc(atk.x, atk.y, atk.r, 0, Math.PI * 2);
      ctx.fill();

      if (Math.hypot(atk.x - targetX, atk.y - targetY) <= atk.r + 24) {
        if (now < state.domeUntil || now < state.turboUntil) {
          awardPoints(90, 4);
          addSparks(atk.x, atk.y, '#38bdf8', 9);
          addPopup(targetX, targetY - 16, 'DEFLECTED +90', '#7dd3fc');
        } else {
          applyHullDamage(atk.dmg);
          triggerShake(120, 2.2);
          addSparks(atk.x, atk.y, atk.color, 9);
          addPopup(targetX, targetY - 16, 'VILLAIN HIT -' + atk.dmg + '%', '#f87171');
        }
        state.villainAttacks.splice(i, 1);
      }
    }
    ctx.restore();
  }

  function updateAndDrawSectorOrbs(ctx, sectorKey, width, height, anchorX, anchorY, isSideScroll, isTurbo, now) {
    const pool = state.sectorOrbs[sectorKey] || (state.sectorOrbs[sectorKey] = []);
    const lastSpawn = state.lastOrbSpawnAt[sectorKey] || 0;

    if (now - lastSpawn > 1650 && pool.length < 4) {
      state.lastOrbSpawnAt[sectorKey] = now;
      const roll = Math.random();
      const kind = roll < 0.56 ? 'gold' : (roll < 0.84 ? 'turbo' : 'hazard');
      const lanes = CONFIG.detroit.sideScrollLanes;
      const ssY = height * lanes[Math.floor(Math.random() * lanes.length)];
      const tdX = width * (0.28 + Math.random() * 0.44);

      pool.push({
        kind: kind,
        x: isSideScroll ? width + 22 : tdX,
        y: isSideScroll ? ssY : 16,
        vx: isSideScroll ? -(isTurbo ? 8.5 : 4.2) : 0,
        vy: isSideScroll ? 0 : (isTurbo ? 7.2 : 3.4),
        r: kind === 'gold' ? 7 : 9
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

      const hitDist = Math.hypot(orb.x - anchorX, orb.y - anchorY);
      if (hitDist <= orb.r + 24) {
        if (orb.kind === 'gold') {
          state.orbStreakCount += 1;
          awardPoints(75, 4);
          addSparks(orb.x, orb.y, '#fde047', 7);
          if (state.orbStreakCount % 5 === 0) {
            spawnMicroMissileSalvo(anchorX, anchorY, isSideScroll, 2);
            addPopup(orb.x, orb.y - 14, 'SEEKER SALVO +75', '#fde047');
          } else {
            addPopup(orb.x, orb.y - 12, '+75 LEGACY ORB', '#fde047');
          }
        } else if (orb.kind === 'turbo') {
          state.turboUntil = Math.max(state.turboUntil, now + 1500);
          state.turboMultiplier = 2.2;
          state.domeUntil = Math.max(state.domeUntil, now + 2200);
          applyHullHeal(4);
          awardPoints(110, 6);
          addSparks(orb.x, orb.y, '#38bdf8', 9);
          addPopup(orb.x, orb.y - 14, '⚡ TURBO & SHIELD +110', '#38bdf8');
        } else if (orb.kind === 'hazard') {
          if (isTurbo || now < state.domeUntil) {
            awardPoints(130, 7);
            addSparks(orb.x, orb.y, '#fbbf24', 10);
            addPopup(orb.x, orb.y - 14, 'SMASHED HAZARD +130', '#fde047');
          } else {
            applyHullDamage(5);
            triggerShake(120, 2.2);
            addSparks(orb.x, orb.y, '#f87171', 9);
            addPopup(orb.x, orb.y - 14, '⚠ MINE HIT -5% HULL', '#f87171');
          }
        }
        pool.splice(i, 1);
        continue;
      }

      if (ctx) {
        ctx.save();
        if (orb.kind === 'gold') {
          ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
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
        } else if (orb.kind === 'turbo') {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#7dd3fc';
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, 3.8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#450a0a';
          ctx.strokeStyle = '#f87171';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fde047';
          ctx.fillRect(orb.x - 2, orb.y - 2, 4, 4);
        }
        ctx.restore();
      }
    }
  }

  function findNearestTarget(x, y, isSide) {
    if (state.activeSector === 'fleet' && state.chronoBoss.active && state.chronoBoss.hp > 0) {
      const c = getActiveFleetCanvas();
      const cw = (c && c.width) || 360;
      const ch = (c && c.height) || 260;
      return {
        kind: 'chronoBoss',
        ref: {
          x: cw * state.chronoBoss.xRatio,
          y: ch * state.chronoBoss.yRatio
        }
      };
    }

    if (state.activeSector === 'fleet' && state.fleetEscorts.length > 0) {
      return { kind: 'fleetEscort', ref: state.fleetEscorts[0] };
    }

    if (state.streetCombo && state.streetCombo.active && state.streetCombo.targetMech) {
      return { kind: 'ironcladMech', ref: state.streetCombo.targetMech };
    }

    if (state.activeSector === 'wakan') {
      if (state.wakanGuardSubs.length > 0) {
        return { kind: 'wakanSubEnemy', ref: state.wakanGuardSubs[0] };
      }
      const activeRig = state.wakanDrillRigs.find(function (r) { return r.active; });
      if (activeRig) return { kind: 'wakanRig', ref: activeRig };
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
        ref: {
          x: isSide ? x + 185 : x,
          y: isSide ? y : Math.max(24, y - 175)
        }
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

  function isFreewayBuildupActive(now) {
    if (!state.freewayEnteredAt) return false;
    return (now - state.freewayEnteredAt) < CONFIG.detroit.freewayBuildupMs;
  }

  function triggerDetroitStreetCombo(now, width, height) {
    const ts = now || Date.now();
    const w = width || 360;
    const h = height || 260;

    if (isFreewayBuildupActive(ts)) {
      const remSec = Math.max(1, Math.ceil((CONFIG.detroit.freewayBuildupMs - (ts - state.freewayEnteredAt)) / 1000));
      fireVolleyAtRoadThreats(ts);
      addPopup(w * 0.5, h * 0.34, '🛣 FREEWAY TRAFFIC CLEARANCE (' + remSec + 's TO IRONCLAD)', '#38bdf8');
      return;
    }

    const laneY = h * CONFIG.detroit.sideScrollLanes[state.sideScrollLaneIdx] || h * 0.54;

    const bigMech = {
      x: Math.min(w * 0.72, Math.max(w * 0.58, (state.currentCarX || 90) + 150)),
      y: Math.min(h * 0.72, Math.max(h * 0.42, laneY)),
      tiltAngle: 0,
      staggerX: 0,
      lastGatlingAt: 0
    };

    state.streetCombo = {
      active: true,
      startedAt: ts,
      durationMs: CONFIG.detroit.comboDurationMs,
      targetMech: bigMech,
      missilesFired: false,
      smashLanded: false
    };
    state.threatsActive = true;
    state.playerShotUntil = Math.max(state.playerShotUntil, ts + 1850);
    addPopup(bigMech.x, bigMech.y - 54, '⚔ IRONCLAD SIEGE LOCK!', '#fde047');
  }

  function drawScaledIroncladMech(ctx, mech) {
    const spr = state.sprites.ironcladMech;
    const h = CONFIG.detroit.ironcladHeight;
    const w = Math.round(h * 0.84);
    const x = mech.x + (mech.staggerX || 0);
    const y = mech.y;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(mech.tiltAngle || 0);

    ctx.fillStyle = 'rgba(9, 13, 22, 0.55)';
    ctx.beginPath();
    ctx.ellipse(0, h * 0.46, w * 0.46, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isSpriteReady(spr)) {
      ctx.drawImage(spr, -w * 0.5, -h * 0.5, w, h);
    } else {
      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-w * 0.36, -h * 0.44, w * 0.72, h * 0.88, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-w * 0.54, -4, 24, 10);
    }

    ctx.restore();
  }

  function renderDetroitStreetCombo(ctx, width, height, carX, carY, now) {
    const sc = state.streetCombo;
    if (!sc || !sc.active || !sc.targetMech) return;

    const elapsed = now - sc.startedAt;
    const progress = elapsed / sc.durationMs;
    if (progress >= 1) {
      sc.active = false;
      sc.targetMech = null;
      return;
    }

    const mech = sc.targetMech;
    const dx = mech.x;
    const dy = mech.y;

    if (progress < 0.38) {
      if (now - mech.lastGatlingAt > 95) {
        mech.lastGatlingAt = now;
        const spreadY = (Math.random() - 0.5) * 24;
        state.beams.push({
          x1: dx - 28,
          y1: dy + spreadY,
          x2: dx - 92,
          y2: dy + spreadY + (Math.random() - 0.5) * 10,
          color: '#fb923c',
          life: 0.7,
          width: 2.0
        });
      }

      const ang = (progress / 0.38) * Math.PI * 4;
      const orbitR = 52;
      const bx = dx + Math.cos(ang) * orbitR;
      const by = dy + Math.sin(ang) * (orbitR * 0.75);

      ctx.save();
      ctx.strokeStyle = 'rgba(249, 115, 22, 0.85)';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.ellipse(dx, dy + 8, orbitR, orbitR * 0.75, 0, 0, Math.PI * 2);
      ctx.stroke();

      for (let f = 0; f < 8; f++) {
        const fa = ang + (f / 8) * Math.PI * 2;
        const fx = dx + Math.cos(fa) * orbitR;
        const fy = dy + Math.sin(fa) * (orbitR * 0.75);
        const flameH = 12 + Math.sin(now * 0.03 + f) * 7;
        ctx.fillStyle = f % 2 === 0 ? 'rgba(251, 146, 60, 0.88)' : 'rgba(253, 224, 71, 0.88)';
        ctx.beginPath();
        ctx.moveTo(fx - 5.5, fy);
        ctx.lineTo(fx, fy - flameH);
        ctx.lineTo(fx + 5.5, fy);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      drawScaledIroncladMech(ctx, mech);
      drawEnlargedBikeGraphic(ctx, bx, by, true, false);
      return;
    }

    if (progress >= 0.38 && progress < 0.66) {
      const zokitoSprite = state.sprites.zokitoInterceptor;
      const zx = Math.min(width * 0.44, carX + 70);
      const zy = Math.max(height * 0.25, dy - 56);
      const size = CONFIG.detroit.zokitoSpriteSize;

      drawScaledIroncladMech(ctx, mech);

      if (isSpriteReady(zokitoSprite)) {
        ctx.save();
        ctx.translate(zx, zy);
        ctx.rotate(Math.atan2(dy - zy, dx - zx) + Math.PI * 0.5);
        ctx.drawImage(zokitoSprite, -size * 0.5, -size * 0.5, size, size);
        ctx.restore();
      }

      if (!sc.missilesFired) {
        sc.missilesFired = true;
        spawnMicroMissileSalvo(zx, zy, true, 3);
        playImpactDrumHit(140, 65);
      }
      return;
    }

    const smashT = Math.min(1, (progress - 0.66) / 0.34);
    if (smashT < 0.55) {
      const ramX = carX + (smashT / 0.55) * Math.max(40, (dx - carX) - 10);
      const ramY = carY + (dy - carY) * Math.min(1, (smashT / 0.55) * 1.3);
      const cw = CONFIG.detroit.carSpriteW;
      const ch = CONFIG.detroit.carSpriteH;
      const rigSprite = getMarcusVehicleSprite(true, 'side');
      if (isSpriteReady(rigSprite)) {
        ctx.save();
        ctx.translate(ramX, ramY);
        ctx.drawImage(rigSprite, -cw * 0.5, -ch * 0.36, cw, ch * 0.72);
        ctx.restore();
      }
    } else if (!sc.smashLanded) {
      sc.smashLanded = true;
      mech.tiltAngle = 0.28;
      mech.staggerX = 16;
      triggerShake(240, 3.8);
      triggerScreenFlash('rgba(251, 191, 36, 0.28)', 180);
      playImpactDrumHit(115, 38);
      addSparks(dx, dy, '#fde047', 18);
      addSmoke(dx, dy, 4);
      awardPoints(350, 18);
      addPopup(dx, dy - 56, '💥 KNOCKED OFF BALANCE +350!', '#fde047');
    }

    if (sc.smashLanded) {
      mech.tiltAngle = 0.28 - (smashT - 0.55) * 0.14;
      mech.staggerX = 16 + (smashT - 0.55) * 14;
      drawScaledIroncladMech(ctx, mech);
    } else {
      drawScaledIroncladMech(ctx, mech);
    }
  }

  function fireVolleyAtRoadThreats(now) {
    state.playerShotUntil = Math.max(state.playerShotUntil, now + 900);
    state.threatsActive = true;
    const isSide = state.perspective === 'side-scroll';
    const sx = state.currentCarX || 180;
    const sy = state.currentCarY || 170;

    if (state.activeSector === 'detroit' && isSide && !isFreewayBuildupActive(now)) {
      const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
      triggerDetroitStreetCombo(now, (c && c.width) || 360, (c && c.height) || 260);
      return;
    }

    state.beams.push({
      x1: sx,
      y1: sy,
      x2: isSide ? sx + 155 : sx,
      y2: isSide ? sy : Math.max(24, sy - 145),
      color: '#38bdf8',
      life: 1,
      width: 2.8
    });

    const bk = state.bikeSidekick;
    if (isSide && bk && bk.phase !== 'away') {
      bk.sweepBeamUntil = now + 500;
      spawnMicroMissileSalvo(bk.x, bk.y, true, 2);
    } else {
      spawnMicroMissileSalvo(sx, sy, isSide, 2);
    }
  }

  function triggerTurboBoost(durationMs) {
    const now = Date.now();
    state.countdownStallSince = 0;
    state.turboUntil = Math.max(state.turboUntil, now + (durationMs || 1800));
    state.turboMultiplier = 2.45;
    state.playerShotUntil = Math.max(state.playerShotUntil, now + 900);
    if (state.perspective === 'side-scroll') launchBikeSupersonicLoop(now);
    const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
    addPopup(((c && c.width) || 360) * 0.5, ((c && c.height) || 260) * 0.48, '⚡ SUPERSONIC TURBO!', '#38bdf8');
  }

  function activateKineticDome(durationMs) {
    state.countdownStallSince = 0;
    state.domeUntil = Math.max(state.domeUntil, Date.now() + (durationMs || 5500));
    state.playerShotUntil = Math.max(state.playerShotUntil, Date.now() + 1000);
    triggerShake(140, 2.2);
    state.droids = [];
    for (let t = state.monsterTrucks.length - 1; t >= 0; t--) {
      const mt = state.monsterTrucks[t];
      addSparks(mt.x, mt.y, '#38bdf8', 12);
      awardPoints(140, 6);
      state.monsterTrucks.splice(t, 1);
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
    addPopup(180, 120, state.preferredRig === 'cycle' ? '🏍 VOLT CYCLE ACTIVE' : '🚗 OUROBOROS / 313 CAR ACTIVE', '#38bdf8');
  }

  function isFreewayChapter2Active() {
    return state.freewayForced || state.detroitLap >= CONFIG.detroit.freewayStartLap;
  }

  function syncFreewayButtonLabel() {
    const btn = document.getElementById('rfl-freeway-ch2-btn');
    if (!btn) return;
    const active = isFreewayChapter2Active();
    btn.textContent = active ? '🛣️ BRIDGE FREEWAY CH.2: ON' : '🛣️ FREEWAY CH.2';
    btn.style.background = active ? '#d97706' : '#1e293b';
    btn.style.color = active ? '#090d16' : '#fde047';
  }

  function toggleFreewayMode() {
    const wasActive = isFreewayChapter2Active();
    state.freewayForced = !state.freewayForced;
    const active = isFreewayChapter2Active();
    if (!wasActive && active) {
      state.freewayEnteredAt = Date.now();
      state.streetCombo.active = false;
    } else if (!active) {
      state.freewayEnteredAt = 0;
    }
    announceWalkieDispatch(
      active
        ? "Marcus Prime (313): 'Ambassador Bridge Ch.2 engaged—weaving traffic first before Ironclad arrives!'"
        : "Marcus Prime (313): 'Back to Woodward Avenue street patrol.'"
    );
    syncFreewayButtonLabel();
  }

  function ensureFreewayButton() {
    if (document.getElementById('rfl-freeway-ch2-btn')) {
      syncFreewayButtonLabel();
      return;
    }
    const runnerCanvas = document.getElementById('runnerCanvas') || document.querySelector('canvas');
    if (!runnerCanvas || !runnerCanvas.parentElement) return;
    const bar = document.createElement('div');
    bar.id = 'rfl-freeway-quick-bar';
    bar.style.cssText = 'display:flex;justify-content:flex-end;gap:6px;margin:4px 0 4px';
    const btn = document.createElement('button');
    btn.id = 'rfl-freeway-ch2-btn';
    btn.type = 'button';
    btn.style.cssText = 'border:1px solid #f59e0b;border-radius:7px;padding:4px 9px;font:800 9.5px/1.1 system-ui,sans-serif;cursor:pointer';
    btn.onclick = toggleFreewayMode;
    bar.appendChild(btn);
    runnerCanvas.parentElement.insertBefore(bar, runnerCanvas);
    syncFreewayButtonLabel();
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
      state.chronoBoss.active = true;
      state.chronoBoss.maxHp = CONFIG.fleet.chronolockMaxHp;
      state.chronoBoss.hp = CONFIG.fleet.chronolockMaxHp;
      state.chronoBoss.xRatio = 0.76;
      state.chronoBoss.yRatio = 0.46;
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

      if (state.activeSector === 'fleet' && state.chronoBoss.active && state.chronoBoss.hp > 0) {
        const bx = width * state.chronoBoss.xRatio;
        const by = height * state.chronoBoss.yRatio;
        if (Math.hypot(bx - m.x, by - m.y) < 46) {
          addSparks(m.x, m.y, '#38bdf8', 12);
          applyRealFleetBossDamage(260, false, Date.now());
          awardPoints(140, 7);
          addPopup(bx, by - 36, 'TRIAD MISSILE +140', '#7dd3fc');
          detonated = true;
        }
      }

      if (!detonated && state.activeSector === 'fleet') {
        for (let fe = state.fleetEscorts.length - 1; fe >= 0; fe--) {
          const esc = state.fleetEscorts[fe];
          if (Math.hypot(esc.x - m.x, esc.y - m.y) < 34) {
            esc.hp -= 1;
            addSparks(m.x, m.y, '#fbbf24', 10);
            if (esc.hp <= 0) {
              awardPoints(180, 9);
              addPopup(esc.x, esc.y - 16, 'ESCORT CRUISER DOWN +180', '#fde047');
              state.fleetEscorts.splice(fe, 1);
            }
            detonated = true;
            break;
          }
        }
      }

      if (!detonated && state.activeSector === 'wakan') {
        for (let gs = state.wakanGuardSubs.length - 1; gs >= 0; gs--) {
          const gSub = state.wakanGuardSubs[gs];
          if (Math.hypot(gSub.x - m.x, gSub.y - m.y) < 44) {
            gSub.hp -= 1;
            addSparks(m.x, m.y, '#c084fc', 11);
            if (gSub.hp <= 0) {
              awardPoints(220, 11);
              addPopup(gSub.x, gSub.y - 18, 'GUARD SUB SUNK +220', '#fde047');
              state.wakanGuardSubs.splice(gs, 1);
            }
            detonated = true;
            break;
          }
        }
        if (!detonated) {
          for (let rg = 0; rg < state.wakanDrillRigs.length; rg++) {
            const rig = state.wakanDrillRigs[rg];
            if (rig.active && Math.hypot(rig.x - m.x, rig.y - m.y) < 34) {
              rig.hp -= 1;
              addSparks(rig.x, rig.y, '#fb923c', 12);
              if (rig.hp <= 0) {
                rig.active = false;
                addSmoke(rig.x, rig.y, 4);
                awardPoints(320, 16);
                addPopup(rig.x, rig.y - 22, '💥 DRILL RIG DESTROYED +320!', '#fde047');
              } else {
                addPopup(rig.x, rig.y - 16, 'RIG BREACH (' + rig.hp + ')', '#fb923c');
              }
              detonated = true;
              break;
            }
          }
        }
      }

      if (!detonated && m.target && m.target.kind === 'ironcladMech' && state.streetCombo.active && state.streetCombo.targetMech) {
        const mech = state.streetCombo.targetMech;
        if (Math.hypot((mech.x + (mech.staggerX || 0)) - m.x, mech.y - m.y) < 44) {
          mech.tiltAngle = 0.14;
          mech.staggerX = (mech.staggerX || 0) + 7;
          addSparks(m.x, m.y, '#fbbf24', 12);
          awardPoints(150, 8);
          addPopup(mech.x, mech.y - 52, 'SIEGE HIT +150', '#fde047');
          detonated = true;
        }
      }

      if (!detonated) {
        for (let d = state.droids.length - 1; d >= 0; d--) {
          const dr = state.droids[d];
          if (Math.hypot(dr.x - m.x, dr.y - m.y) < 28) {
            addSparks(dr.x, dr.y, '#38bdf8', 10);
            awardPoints(120, 6);
            addPopup(dr.x, dr.y - 12, 'SYNDICATE CAR DOWN +120', '#7dd3fc');
            state.droids.splice(d, 1);
            detonated = true;
            break;
          }
        }
      }

      if (!detonated) {
        for (let k = state.monsterTrucks.length - 1; k >= 0; k--) {
          const mt = state.monsterTrucks[k];
          if (Math.hypot(mt.x - m.x, mt.y - m.y) < 34) {
            mt.hp -= 1;
            addSparks(m.x, m.y, '#fbbf24', 10);
            if (mt.hp <= 0) {
              triggerShake(150, 2.8);
              addSmoke(mt.x, mt.y, 4);
              awardPoints(240, 12);
              addPopup(mt.x, mt.y - 14, 'TRUCK BLASTED +240', '#fde047');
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

  function checkCarBlowUpAndMotorcyclePickup(now) {
    if (state.activeSector !== 'detroit') return;
    const bodyTxt = document.body ? document.body.innerText || '' : '';
    const hullMatch = bodyTxt.match(/Hull:\s*(\d+)%/i);
    const hullNow = hullMatch ? parseInt(hullMatch[1], 10) : null;
    const wrecked = bodyTxt.toUpperCase().indexOf('INTERCEPTOR DESTROYED') !== -1 || (hullNow !== null && hullNow <= 0);

    if (wrecked) {
      state.carWrecked = true;
      state.domeUntil = Math.max(state.domeUntil, now + 6000);
      if (now >= state.ridingMotorcycleUntil) {
        state.ridingMotorcycleUntil = now + 15000;
        state.rescueMountType = state.preferredRig === 'cycle' ? 'cycle' : 'zokito';
      }
      state.lastHullValue = 0;
    } else if (hullNow !== null && hullNow > 0) {
      if (hullNow <= 15 && state.lastHullValue > 15 && now - state.lastZokitoRescueAt > 5000) {
        state.lastZokitoRescueAt = now;
        state.zokitoRescueGraceUntil = now + 6000;
        state.domeUntil = Math.max(state.domeUntil, now + 6000);
        state.threatsActive = true;
        state.squadDeployedAt = now;
        applyHullHeal(22);
      }
      if (state.carWrecked) {
        state.carWrecked = false;
        state.ridingMotorcycleUntil = 0;
        state.zokitoRescueGraceUntil = 0;
      }
      state.lastHullValue = hullNow;
    }
  }

  function updateRoadHazards(width, height, isSideScroll, isFreeway, now) {
    const inBuildup = isFreeway && isFreewayBuildupActive(now);
    const interval = inBuildup ? 1350 : (isFreeway ? 2400 : 3200);
    const maxUnits = inBuildup ? 5 : 3;

    if (now - state.lastHazardSpawnAt > interval && (state.droids.length + state.monsterTrucks.length) < maxUnits) {
      state.lastHazardSpawnAt = now;
      const laneCols = [0.28, 0.50, 0.72];
      const colRatio = laneCols[Math.floor(Math.random() * laneCols.length)];
      const ssLanes = CONFIG.detroit.sideScrollLanes;
      const rowRatio = ssLanes[Math.floor(Math.random() * ssLanes.length)];

      const isFrontAmbush = !isSideScroll && Math.random() < 0.52;
      const topDownFacing = isFrontAmbush ? 'front' : 'rear';
      const topDownVy = isSideScroll
        ? Math.sin(now * 0.005) * 0.6
        : (isFrontAmbush ? (isFreeway ? 3.5 : 2.7) : (isFreeway ? 1.9 : 1.35));

      const spawnTruck = inBuildup ? (Math.random() < 0.62) : (Math.random() < 0.52);

      if (!spawnTruck) {
        state.droids.push({
          x: isSideScroll ? width + 28 : width * colRatio,
          y: isSideScroll ? height * rowRatio : (isFrontAmbush ? 20 : height - 22),
          vx: isSideScroll ? -(isFreeway ? 3.6 : 2.4) : (Math.random() - 0.5) * 0.9,
          vy: isSideScroll ? topDownVy : (isFrontAmbush ? topDownVy : -topDownVy),
          facing: isSideScroll ? 'side' : topDownFacing,
          phase: Math.random() * Math.PI * 2
        });
      } else {
        state.monsterTrucks.push({
          x: isSideScroll ? width + 36 : width * colRatio,
          y: isSideScroll ? height * rowRatio : (isFrontAmbush ? 18 : height - 20),
          vx: isSideScroll ? -(isFreeway ? 2.5 : 1.7) : 0,
          vy: isSideScroll ? 0 : (isFrontAmbush ? (isFreeway ? 2.4 : 1.8) : -(isFreeway ? 1.5 : 1.15)),
          facing: isSideScroll ? 'side' : topDownFacing,
          hp: isFreeway ? 3 : 2
        });
      }
    }

    for (let d = state.droids.length - 1; d >= 0; d--) {
      const dr = state.droids[d];
      dr.phase += 0.12;
      dr.x += dr.vx;
      dr.y += dr.vy + (isSideScroll ? Math.sin(dr.phase) * 0.65 : 0);
      if (dr.x < -42 || dr.x > width + 42 || dr.y < -42 || dr.y > height + 42) {
        state.droids.splice(d, 1);
      }
    }

    for (let t = state.monsterTrucks.length - 1; t >= 0; t--) {
      const mt = state.monsterTrucks[t];
      mt.x += mt.vx;
      mt.y += mt.vy;
      if (mt.x < -56 || mt.x > width + 56 || mt.y < -56 || mt.y > height + 56) {
        state.monsterTrucks.splice(t, 1);
      }
    }
  }

  function drawRoadHazards(ctx, isSideScroll) {
    ctx.save();

    state.droids.forEach(function (dr) {
      const facing = isSideScroll ? 'side' : (dr.facing || 'rear');
      const carSpr = facing === 'side'
        ? state.sprites.ouroborosCarSide
        : (facing === 'front' ? state.sprites.ouroborosCarFront : state.sprites.ouroborosCarRear);

      const drawW = isSideScroll ? 78 : 46;
      const drawH = isSideScroll ? 44 : 68;

      ctx.save();
      ctx.translate(dr.x, dr.y);
      if (isSpriteReady(carSpr)) {
        ctx.drawImage(carSpr, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
      } else {
        ctx.fillStyle = '#090d16';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.roundRect(-drawW * 0.42, -drawH * 0.42, drawW * 0.84, drawH * 0.84, 6);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    });

    state.monsterTrucks.forEach(function (mt) {
      const facing = isSideScroll ? 'side' : (mt.facing || 'rear');
      const truckSpr = facing === 'side'
        ? state.sprites.ouroborosTruckSide
        : (facing === 'front' ? state.sprites.ouroborosTruckFront : state.sprites.ouroborosTruckRear);

      const drawW = isSideScroll ? 88 : 56;
      const drawH = isSideScroll ? 56 : 78;

      ctx.save();
      ctx.translate(mt.x, mt.y);
      if (isSpriteReady(truckSpr)) {
        ctx.drawImage(truckSpr, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
      } else {
        ctx.fillStyle = '#450a0a';
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(-drawW * 0.42, -drawH * 0.42, drawW * 0.84, drawH * 0.84, 7);
        ctx.fill();
        ctx.stroke();
      }

      for (let p = 0; p < mt.hp; p++) {
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-12 + p * 9, -drawH * 0.58, 7, 4);
      }
      ctx.restore();
    });

    ctx.restore();
  }

  function drawZokitoFlanker(ctx, width, height, carX, carY, isSideScroll, now) {
    if (!ctx || !isSideScroll) return;
    const zokitoSprite = state.sprites.zokitoInterceptor;
    const showFlanker = state.threatsActive || now < state.zokitoRescueGraceUntil || state.droids.length > 0 || state.monsterTrucks.length > 0;
    if (!showFlanker) return;

    const zx = Math.max(58, carX - 70);
    const zy = Math.min(height * 0.83, carY + 40);
    const size = CONFIG.detroit.zokitoSpriteSize;

    ctx.save();
    ctx.fillStyle = 'rgba(56, 189, 248, 0.30)';
    ctx.beginPath();
    ctx.ellipse(zx, zy + 6, size * 0.48, size * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isSpriteReady(zokitoSprite)) {
      ctx.translate(zx, zy);
      ctx.rotate(Math.PI * 0.5);
      ctx.drawImage(zokitoSprite, -size * 0.5, -size * 0.5, size, size);
    } else {
      ctx.fillStyle = '#082f49';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(zx + size * 0.44, zy);
      ctx.lineTo(zx - size * 0.38, zy + size * 0.38);
      ctx.lineTo(zx - size * 0.18, zy);
      ctx.lineTo(zx - size * 0.38, zy - size * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawEnlargedBikeGraphic(ctx, x, y, isSideScroll, isHoloPhase) {
    const bikeSprite = state.sprites.marcusCycleHelix;
    const size = CONFIG.detroit.bikeSpriteSize;

    ctx.save();
    if (isHoloPhase) {
      ctx.globalAlpha = 0.38;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(x - 18, y, size * 0.55, size * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.94;
    }

    ctx.fillStyle = 'rgba(56, 189, 248, 0.36)';
    ctx.beginPath();
    ctx.ellipse(x, y + size * 0.25, size * 0.50, size * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();

    if (isSpriteReady(bikeSprite)) {
      ctx.translate(x, y);
      if (isSideScroll) ctx.rotate(Math.PI * 0.5);
      ctx.drawImage(bikeSprite, -size * 0.5, -size * 0.5, size, size);
    } else {
      ctx.translate(x, y);
      ctx.fillStyle = '#090d16';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(-26, 12, 12.5, 0, Math.PI * 2);
      ctx.arc(26, 12, 12.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function updateAndDrawBikeSidekick(ctx, width, height, carX, carY, isSideScroll, now) {
    const bk = state.bikeSidekick;
    if (!bk || !ctx || !isSideScroll) return;
    if (state.streetCombo && state.streetCombo.active) return;

    const elapsed = now - bk.phaseStartedAt;
    if (bk.phase === 'scout') {
      const targetX = Math.min(width - 82, carX + 86);
      const targetY = Math.max(height * 0.31, carY - 38);
      bk.x += (targetX - bk.x) * 0.12;
      bk.y += (targetY - bk.y) * 0.12;

      if (now - state.lastBikeShotAt > 1750 && (state.droids.length > 0 || state.monsterTrucks.length > 0)) {
        state.lastBikeShotAt = now;
        spawnMicroMissileSalvo(bk.x, bk.y, true, 2);
      }

      if (elapsed > 5400) {
        bk.phase = 'sprint_out';
        bk.phaseStartedAt = now;
        addPopup(bk.x, bk.y - 24, '⚡ SUPERSONIC SPRINT!', '#7dd3fc');
      }
    } else if (bk.phase === 'sprint_out') {
      bk.x += 12.5;

      ctx.save();
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.78)';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(bk.x, bk.y);
      ctx.lineTo(bk.x - 64, bk.y);
      ctx.stroke();
      ctx.restore();

      if (bk.x > width + 58) {
        bk.phase = 'away';
        bk.phaseStartedAt = now;
      }
    } else if (bk.phase === 'away') {
      if (elapsed > 1500) {
        bk.phase = 'flank_back';
        bk.phaseStartedAt = now;
        bk.x = 18;
        bk.y = Math.min(height * 0.83, carY + 38);
        spawnMicroMissileSalvo(bk.x, bk.y, true, 2);
        addPopup(86, bk.y - 24, '🏍 BACK FROM THE BLOCK!', '#fde047');
      }
      return;
    } else if (bk.phase === 'flank_back') {
      const flankX = Math.max(64, carX - 60);
      const flankY = Math.min(height * 0.83, carY + 36);
      bk.x += (flankX - bk.x) * 0.14;
      bk.y += (flankY - bk.y) * 0.14;

      if (elapsed > 1450) {
        bk.phase = 'scout';
        bk.phaseStartedAt = now;
      }
    }

    const isHoloPhase = bk.phase === 'sprint_out' || bk.phase === 'flank_back';
    drawEnlargedBikeGraphic(ctx, bk.x, bk.y, true, isHoloPhase);
  }

  function renderWoodwardOption1Edges(ctx, width, height, scrollPx) {
    const curbW = Math.max(16, Math.min(26, Math.round(width * 0.08)));
    const blockH = 54;
    const gap = 14;
    const step = blockH + gap;

    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(0, 0, curbW, height);
    ctx.fillRect(width - curbW, 0, curbW, height);

    for (let y = -step + (scrollPx % step); y < height + step; y += step) {
      const idx = Math.floor((y + scrollPx) / step);
      const warmGlow = idx % 2 === 0 ? 'rgba(251, 191, 36, 0.45)' : 'rgba(56, 189, 248, 0.35)';

      [0, width - curbW].forEach(function (sx) {
        ctx.fillStyle = 'rgba(20, 28, 46, 0.92)';
        ctx.fillRect(sx + 2, y + 3, curbW - 4, blockH - 6);

        ctx.fillStyle = warmGlow;
        ctx.fillRect(sx + 5, y + 10, Math.max(4, curbW - 10), 6);
        ctx.fillRect(sx + 5, y + 23, Math.max(4, curbW - 10), 6);
        ctx.fillRect(sx + 5, y + 36, Math.max(4, curbW - 10), 5);
      });

      ctx.fillStyle = 'rgba(253, 224, 71, 0.16)';
      ctx.beginPath();
      ctx.arc(curbW, y + blockH * 0.5, 11, 0, Math.PI * 2);
      ctx.arc(width - curbW, y + blockH * 0.5, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(curbW, 0);
    ctx.lineTo(curbW, height);
    ctx.moveTo(width - curbW, 0);
    ctx.lineTo(width - curbW, height);
    ctx.stroke();
    ctx.restore();
  }

  function renderSideScrollFreewayStage(ctx, width, height, scrollPx, lapNum, now) {
    const horizonY = Math.round(height * CONFIG.detroit.bridgeHorizonRatio);
    const roadTopY = Math.round(height * CONFIG.detroit.bridgeRoadTopRatio);
    const roadBotY = Math.round(height * CONFIG.detroit.bridgeRoadBotRatio);
    const roadH = Math.max(54, roadBotY - roadTopY);
    const waterTopY = roadBotY + 2;
    const waterH = Math.max(12, height - waterTopY);
    const isTurbo = now < state.turboUntil;
    const speed = isTurbo ? 14 : 6.5;
    const hScroll = (scrollPx * speed * 0.35) % 96;

    ctx.save();

    const skyGrad = ctx.createLinearGradient(0, 0, 0, roadTopY);
    skyGrad.addColorStop(0, '#070d1f');
    skyGrad.addColorStop(0.65, '#13213f');
    skyGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, roadTopY);

    const skylineX = width * 0.62 - (hScroll * 0.25);
    ctx.fillStyle = 'rgba(30, 41, 59, 0.78)';
    ctx.fillRect(skylineX, horizonY - 14, 10, 26);
    ctx.fillRect(skylineX + 13, horizonY - 22, 12, 34);
    ctx.fillRect(skylineX + 28, horizonY - 16, 10, 28);

    const towerSpacing = 170;
    for (let tx = -towerSpacing - (hScroll % towerSpacing); tx < width + towerSpacing; tx += towerSpacing) {
      const towerTop = Math.max(12, horizonY - 28);
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.4;
      ctx.fillRect(tx, towerTop, 8, roadTopY - towerTop);
      ctx.strokeRect(tx, towerTop, 8, roadTopY - towerTop);
      ctx.fillRect(tx + 22, towerTop, 8, roadTopY - towerTop);
      ctx.strokeRect(tx + 22, towerTop, 8, roadTopY - towerTop);

      ctx.strokeStyle = 'rgba(125, 211, 252, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tx - 58, roadTopY);
      ctx.quadraticCurveTo(tx + 15, towerTop + 6, tx + 88, roadTopY);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(125, 211, 252, 0.18)';
      ctx.lineWidth = 1;
      for (let cx = tx - 36; cx <= tx + 66; cx += 14) {
        ctx.beginPath();
        ctx.moveTo(cx, roadTopY);
        ctx.lineTo(cx, towerTop + 14);
        ctx.stroke();
      }
    }

    const roadGrad = ctx.createLinearGradient(0, roadTopY, 0, roadBotY);
    roadGrad.addColorStop(0, '#111827');
    roadGrad.addColorStop(0.5, '#1e293b');
    roadGrad.addColorStop(1, '#0f172a');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, roadTopY, width, roadH);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, roadTopY);
    ctx.lineTo(width, roadTopY);
    ctx.moveTo(0, roadBotY);
    ctx.lineTo(width, roadBotY);
    ctx.stroke();

    const lanes = CONFIG.detroit.sideScrollLanes;
    for (let i = 1; i < lanes.length; i++) {
      const ly = Math.round(height * lanes[i]);
      if (ly >= roadBotY - 4) continue;
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([18, 14]);
      ctx.lineDashOffset = hScroll;
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(width, ly);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    const waterGrad = ctx.createLinearGradient(0, waterTopY, 0, height);
    waterGrad.addColorStop(0, '#07294a');
    waterGrad.addColorStop(1, '#031224');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, waterTopY, width, waterH);

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.30)';
    ctx.lineWidth = 1.2;
    for (let wIdx = 0; wIdx < 6; wIdx++) {
      const wx = width - (((hScroll * 1.4 + wIdx * 68) % (width + 40)) - 20);
      const wy = waterTopY + 5 + ((wIdx * 7) % Math.max(8, waterH - 6));
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + 16, wy);
      ctx.stroke();
    }

    const carX = Math.round(width * 0.24);
    const carY = Math.round(height * state.sideScrollLaneYRatio);
    state.currentCarX = carX;
    state.currentCarY = carY;

    const glow = TIER_UNDERGLOW[getSectorTier('detroit')] || TIER_UNDERGLOW[1];
    ctx.fillStyle = glow.core;
    ctx.beginPath();
    ctx.ellipse(carX, carY + 15, 52, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    const smashActive = state.streetCombo.active && ((now - state.streetCombo.startedAt) / state.streetCombo.durationMs) >= 0.66;
    if (!smashActive) {
      const cw = CONFIG.detroit.carSpriteW;
      const ch = CONFIG.detroit.carSpriteH;
      const rigSprite = getMarcusVehicleSprite(true, 'side');
      if (isSpriteReady(rigSprite)) {
        ctx.save();
        ctx.translate(carX, carY);
        if (rigSprite === state.sprites.marcusCycleHelix) {
          ctx.rotate(Math.PI * 0.5);
          ctx.drawImage(rigSprite, -cw * 0.5, -ch * 0.5, cw, ch);
        } else {
          ctx.drawImage(rigSprite, -cw * 0.5, -ch * 0.36, cw, ch * 0.72);
        }
        ctx.restore();
      } else {
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = glow.ring;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(carX - 50, carY - 22, 100, 44, 10);
        ctx.fill();
        ctx.stroke();
      }
    }

    const buildupLeft = isFreewayBuildupActive(now) ? Math.max(1, Math.ceil((CONFIG.detroit.freewayBuildupMs - (now - state.freewayEnteredAt)) / 1000)) : 0;
    const badgeW = buildupLeft > 0 ? 228 : 178;

    ctx.fillStyle = 'rgba(9, 13, 22, 0.86)';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(10, 8, badgeW, 18, 6);
    ctx.fill();
    ctx.stroke();

    ctx.font = '900 8.5px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#fde047';
    ctx.fillText(
      buildupLeft > 0
        ? 'FREEWAY CH.2 • LAP ' + lapNum + ' • IRONCLAD IN ' + buildupLeft + 'S'
        : 'AMBASSADOR BRIDGE CH.2 • LAP ' + lapNum,
      16,
      20
    );

    ctx.restore();
  }

  function renderDetroitLayer(ctx, width, height, playerRect, now, opts) {
    preloadCampaignSprites();
    ensureFreewayButton();
    if (now >= state.turboUntil) state.turboMultiplier = 1.0;

    if (typeof opts?.lap === 'number') state.detroitLap = Math.max(1, Math.min(CONFIG.detroit.totalLaps, opts.lap));
    if (typeof opts?.pursuitLeft === 'number') state.threatsActive = opts.pursuitLeft > 0;
    checkCarBlowUpAndMotorcyclePickup(now);

    const isTurbo = now < state.turboUntil;
    state.roadScrollPx = (state.roadScrollPx + (isTurbo ? 12 : 5)) % 256;

    const isFreewayCh2 = Boolean(opts && opts.freewayChapter2) || isFreewayChapter2Active();
    if (isFreewayCh2 && !state.freewayEnteredAt) {
      state.freewayEnteredAt = now;
    } else if (!isFreewayCh2) {
      state.freewayEnteredAt = 0;
    }

    const isSideScroll = isFreewayCh2;
    state.perspective = isSideScroll ? 'side-scroll' : 'top-down';
    syncFleetButtonLabels(isSideScroll);
    syncFreewayButtonLabel();

    updateRoadHazards(width, height, isSideScroll, isFreewayCh2, now);

    if (ctx) {
      ctx.save();
      if (now < state.shakeUntil) {
        const dx = (Math.random() - 0.5) * state.shakeMag * 2;
        const dy = (Math.random() - 0.5) * state.shakeMag * 2;
        ctx.translate(dx, dy);
      }

      if (isFreewayCh2) {
        if (state.lastAnnouncedFreewayLap !== state.detroitLap) {
          state.lastAnnouncedFreewayLap = state.detroitLap;
          announceWalkieDispatch(
            "Marcus Prime (313): 'Crossing the Ambassador Bridge on Lap " +
              state.detroitLap +
              "—weaving traffic before Ironclad rolls in!'"
          );
        }
        renderSideScrollFreewayStage(ctx, width, height, state.roadScrollPx, state.detroitLap, now);
      } else {
        renderWoodwardOption1Edges(ctx, width, height, state.roadScrollPx);
      }

      const anchorX = isSideScroll
        ? (state.currentCarX || width * 0.24)
        : ((playerRect && typeof playerRect.x === 'number') ? playerRect.x + (playerRect.w || 36) * 0.5 : (state.currentCarX || width * 0.5));
      const anchorY = isSideScroll
        ? (state.currentCarY || height * state.sideScrollLaneYRatio)
        : ((playerRect && typeof playerRect.y === 'number') ? playerRect.y + (playerRect.h || 36) * 0.5 : (state.currentCarY || height * 0.72));

      updateAndDrawSectorOrbs(ctx, 'detroit', width, height, anchorX, anchorY, isSideScroll, isTurbo, now);
      drawZokitoFlanker(ctx, width, height, anchorX, anchorY, isSideScroll, now);
      drawRoadHazards(ctx, isSideScroll);
      updateAndDrawVillainAttacks(ctx, width, height, anchorX, anchorY, isSideScroll, now);
      updateAndDrawBikeSidekick(ctx, width, height, anchorX, anchorY, isSideScroll, now);
      if (isSideScroll) {
        renderDetroitStreetCombo(ctx, width, height, anchorX, anchorY, now);
      }

      stepAndDrawMissiles(ctx, width, height);
      stepAndDrawEffects(ctx);
      ctx.restore();
    }
  }

  function drawWakanBossVariant(ctx, boss, x, y, now) {
    const bob = Math.sin(now * 0.006) * 3;
    const primarySpr = boss.spriteKey ? state.sprites[boss.spriteKey] : null;
    const fallbackSpr = boss.fallbackKey ? state.sprites[boss.fallbackKey] : null;
    const bossSpr = isSpriteReady(primarySpr) ? primarySpr : fallbackSpr;
    const w = CONFIG.wakan.bossSubW;
    const h = CONFIG.wakan.bossSubH;

    ctx.save();
    ctx.translate(x, y + bob);

    if (isSpriteReady(bossSpr)) {
      ctx.drawImage(bossSpr, -w * 0.5, -h * 0.5, w, h);
    } else {
      ctx.fillStyle = boss.hull || '#1e0936';
      ctx.strokeStyle = boss.trim || '#c084fc';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-w * 0.5, -h * 0.5, w, h, 10);
      ctx.fill();
      ctx.stroke();
    }

    ctx.font = '800 8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = boss.trim || '#fde047';
    ctx.fillText(boss.name + (boss.powerName ? ' • ' + boss.powerName : ''), 0, -h * 0.56);
    ctx.restore();
  }

  function updateAndDrawWakanGuardSubs(ctx, width, height, subX, subY, now) {
    if (now - state.lastWakanGuardSpawnAt > 2800 && state.wakanGuardSubs.length < 2) {
      state.lastWakanGuardSpawnAt = now;
      const poolKeys = ['gnawbiteSub', 'dreadHarmonicSub', 'magmaWeaver'];
      const key = poolKeys[Math.floor(Math.random() * poolKeys.length)];
      const rig = state.wakanDrillRigs[Math.floor(Math.random() * state.wakanDrillRigs.length)];
      state.wakanGuardSubs.push({
        spriteKey: key,
        x: width + 55,
        y: rig ? Math.max(48, rig.y - 36 - Math.random() * 45) : (48 + Math.random() * (height * 0.42)),
        vx: -1.65,
        phase: Math.random() * Math.PI * 2,
        hp: 2
      });
    }

    for (let i = state.wakanGuardSubs.length - 1; i >= 0; i--) {
      const gs = state.wakanGuardSubs[i];
      gs.phase += 0.05;
      gs.x += gs.vx;
      gs.y += Math.sin(gs.phase) * 0.85;
      if (gs.x < -65) {
        state.wakanGuardSubs.splice(i, 1);
        continue;
      }

      const spr = isSpriteReady(state.sprites[gs.spriteKey]) ? state.sprites[gs.spriteKey] : state.sprites.magmaWeaver;
      const ew = CONFIG.wakan.enemySubW;
      const eh = CONFIG.wakan.enemySubH;

      ctx.save();
      ctx.translate(gs.x, gs.y);
      if (isSpriteReady(spr)) {
        ctx.drawImage(spr, -ew * 0.5, -eh * 0.5, ew, eh);
      } else {
        ctx.fillStyle = '#2b0902';
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-ew * 0.5, -eh * 0.5, ew, eh, 8);
        ctx.fill();
        ctx.stroke();
      }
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

        ctx.font = '800 7px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fdba74';
        ctx.fillText('RIG #' + (idx + 1) + ' (' + rig.hp + ')', 0, -12);
      } else {
        ctx.fillStyle = 'rgba(30, 41, 59, 0.55)';
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.4;
        ctx.fillRect(-14, -4, 28, 10);
        ctx.strokeRect(-14, -4, 28, 10);
      }
      ctx.restore();
    });
    ctx.restore();
  }

  function renderWakanFlankingSubs(ctx, width, height, subX, subY, waveNum, now) {
    const subSpr = state.sprites.wakanSub;
    const mode = getWakanDepthMode(waveNum);
    const activePulse = now < state.wakanEscortActiveUntil;
    const pulseT = activePulse ? Math.min(1, Math.max(0, (now - state.wakanEscortStartedAt) / CONFIG.wakan.escortPulseDurationMs)) : 0;

    let leftX = Math.max(46, subX - 72);
    let leftY = Math.min(height - 34, subY + 14);
    let rightX = Math.min(width - 46, subX + 72);
    let rightY = Math.min(height - 34, subY + 14);

    if (activePulse) {
      if (mode === 'pincer_sweep') {
        leftX = Math.max(44, subX - 78);
        leftY = Math.max(36, subY - Math.sin(pulseT * Math.PI) * 34);
        rightX = Math.min(width - 44, subX + 78 + Math.sin(pulseT * Math.PI) * 18);
        rightY = Math.min(height - 30, subY + Math.sin(pulseT * Math.PI) * 16);
      } else if (mode === 'wave_rider') {
        const waveOff = Math.sin(pulseT * Math.PI * 2) * 18;
        leftX = Math.max(46, subX - 74);
        leftY = Math.max(36, Math.min(height - 30, subY + waveOff));
        rightX = Math.min(width - 46, subX + 74);
        rightY = Math.max(36, Math.min(height - 30, subY - waveOff));
      } else {
        leftX = Math.max(44, subX - 76);
        leftY = Math.min(height - 26, subY + Math.sin(pulseT * Math.PI) * 24);
        rightX = Math.min(width - 44, subX + 76);
        rightY = Math.max(34, subY - Math.sin(pulseT * Math.PI) * 36);

        if (pulseT >= 0.45 && !state.wakanDepthChargeDropped) {
          state.wakanDepthChargeDropped = true;
          addSparks(leftX, leftY + 12, '#38bdf8', 10);
          addPopup(leftX, leftY - 12, 'DEPTH CHARGE!', '#7dd3fc');
        }
      }
    }

    const ew = 72;
    const eh = 32;
    const drawEscortSub = function (sx, sy, accentColor, isLeft) {
      ctx.save();
      ctx.translate(sx, sy);
      if (isSpriteReady(subSpr)) {
        if (!isLeft) ctx.scale(-1, 1);
        ctx.drawImage(subSpr, -ew * 0.5, -eh * 0.5, ew, eh);
      } else {
        ctx.fillStyle = '#082f49';
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.ellipse(0, 0, ew * 0.46, eh * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    };

    drawEscortSub(leftX, leftY, '#38bdf8', true);
    drawEscortSub(rightX, rightY, '#fde047', false);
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

    const c = document.getElementById('subCanvas') || document.querySelector('canvas');
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 260;

    spawnMicroMissileSalvo(w * 0.5, h * 0.62, false, CONFIG.wakan.torpedoSalvoCount);
    playImpactDrumHit(95, 44);
    triggerScreenFlash('rgba(56, 189, 248, 0.20)', 160);

    if (Math.abs(prev - 50) > 14) {
      awardPoints(150, 8);
      addPopup(w * 0.5, h * 0.56, reasonLabel || 'SONAR SURGE + TWIN TORPEDOES +150', '#38bdf8');
    } else {
      addPopup(w * 0.5, h * 0.56, 'SONAR PULSE & TWIN TORPEDOES FIRED', '#7dd3fc');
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
        { x: width * 0.24, y: height - 20, active: true, hp: 3 },
        { x: width * 0.50, y: height - 18, active: true, hp: 3 },
        { x: width * 0.76, y: height - 20, active: true, hp: 3 }
      ];
    }

    const wave = Math.max(1, Math.min(CONFIG.wakan.totalWaves, state.wakanWave));
    const currentBoss = getWakanBossForWave(wave);
    state.wakanActiveBoss = currentBoss;
    if (state.lastAnnouncedWakanWave !== wave) {
      state.lastAnnouncedWakanWave = wave;
      if (wave > 1) {
        announceWalkieDispatch(currentBoss.banter);
        addPopup(width * 0.5, 42, '⚠ NEW TRENCH BOSS: ' + currentBoss.name, currentBoss.trim);
      }
    }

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

    drawWakanDrillRigs(ctx, now);
    drawWakanBossVariant(ctx, currentBoss, width * 0.74, Math.max(52, height * 0.25), now);
    updateAndDrawWakanGuardSubs(ctx, width, height, subX, subY, now);
    renderWakanFlankingSubs(ctx, width, height, subX, subY, wave, now);
    updateAndDrawVillainAttacks(ctx, width, height, subX, subY, false, now);
    updateAndDrawSectorOrbs(ctx, 'wakan', width, height, subX, subY, false, now < state.turboUntil, now);

    const wakanGlow = TIER_UNDERGLOW[getSectorTier('wakan')] || TIER_UNDERGLOW[1];
    ctx.fillStyle = wakanGlow.core;
    ctx.beginPath();
    ctx.ellipse(subX, subY + 10, 44, 14, 0, 0, Math.PI * 2);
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
    wa.nextManeuverIndex = (wa.maneuverIndex + 1) % 3;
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

  function drawWingmanCraft(ctx, x, y, angleRad, size, spriteKey, primaryColor, trimColor) {
    const spr = state.sprites[spriteKey];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angleRad);
    if (isSpriteReady(spr)) {
      ctx.rotate(Math.PI * 0.5);
      ctx.drawImage(spr, -size * 0.5, -size * 0.5, size, size);
    } else {
      ctx.fillStyle = primaryColor;
      ctx.strokeStyle = trimColor;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(size * 0.45, 0);
      ctx.lineTo(-size * 0.36, size * 0.34);
      ctx.lineTo(-size * 0.16, 0);
      ctx.lineTo(-size * 0.36, -size * 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderWingmanAerialTriad(ctx, width, height, shipX, shipY, targetX, targetY, now) {
    const wa = state.wingmanAerial;
    const isSideScroll = state.perspective === 'side-scroll';
    const wingSize = 54;

    if (!wa.active) {
      const ax = isSideScroll ? shipX - 18 : shipX - width * 0.16;
      const ay = isSideScroll ? Math.max(30, shipY - 40) : shipY + 6;
      const zx = isSideScroll ? shipX - 18 : shipX + width * 0.16;
      const zy = isSideScroll ? Math.min(height - 30, shipY + 40) : shipY + 6;
      const baseAng = isSideScroll ? 0 : -Math.PI * 0.5;
      drawWingmanCraft(ctx, ax, ay, baseAng, wingSize, 'vanguardShip', '#1e1b4b', '#fbbf24');
      drawWingmanCraft(ctx, zx, zy, baseAng, wingSize, 'vanguardShip', '#082f49', '#38bdf8');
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
      const crossOffset = Math.cos(t * Math.PI) * 62;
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
      const radiusY = Math.sin(t * Math.PI) * 56;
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
      ay = Math.max(24, shipY - Math.sin(t * Math.PI) * (height * 0.36));
      aAng = Math.atan2(targetY - ay, targetX - ax);

      if (t < 0.48) {
        zx = shipX + (t / 0.48) * (width * 0.92);
        zy = Math.min(height - 26, shipY + 38);
        zAng = 0;
      } else {
        const backT = (t - 0.48) / 0.52;
        zx = 14 + backT * (shipX - 24);
        zy = Math.min(height - 26, shipY + 34);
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

    drawWingmanCraft(ctx, ax, ay, aAng, wingSize + 6, 'vanguardShip', '#1e1b4b', '#fbbf24');
    drawWingmanCraft(ctx, zx, zy, zAng, wingSize + 6, 'vanguardShip', '#082f49', '#38bdf8');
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

  function updateAndDrawFleetEscorts(ctx, width, height, shipX, shipY, isSideScroll, now) {
    if (now - state.lastFleetEscortSpawnAt > 2600 && state.fleetEscorts.length < 2) {
      state.lastFleetEscortSpawnAt = now;
      state.fleetEscorts.push({
        x: isSideScroll ? width + 40 : width * (0.25 + Math.random() * 0.5),
        y: isSideScroll ? height * CONFIG.fleet.sideScrollLanes[Math.floor(Math.random() * CONFIG.fleet.sideScrollLanes.length)] : 28,
        vx: isSideScroll ? -2.2 : (Math.random() - 0.5) * 1.1,
        vy: isSideScroll ? 0 : 1.55,
        hp: 2
      });
    }

    ctx.save();
    for (let i = state.fleetEscorts.length - 1; i >= 0; i--) {
      const esc = state.fleetEscorts[i];
      esc.x += esc.vx;
      esc.y += esc.vy;
      if (esc.x < -50 || esc.x > width + 50 || esc.y < -50 || esc.y > height + 50) {
        state.fleetEscorts.splice(i, 1);
        continue;
      }

      const spr = isSideScroll ? state.sprites.chronolockShipSide : state.sprites.chronolockShipDown;
      ctx.save();
      ctx.translate(esc.x, esc.y);
      if (isSpriteReady(spr)) {
        // chronolock-ship-down.png faces down (South) and chronolock-ship-side.png faces left (West)
        ctx.drawImage(spr, -30, -24, 60, 48);
      } else {
        if (!isSideScroll) ctx.rotate(Math.PI);
        ctx.fillStyle = '#3f1d1d';
        ctx.strokeStyle = '#f87171';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(22, 16);
        ctx.lineTo(-22, 16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // Top-down mode: Chrono Lock faces down (South) toward the upward-facing squadron
  function renderTopDownChronoLockBoss(ctx, width, height, now) {
    if (state.perspective === 'side-scroll' || now < state.transwarpUntil) return;
    const downSpr = state.sprites.chronolockShipDown;
    const bx = width * 0.5 + Math.sin(now * 0.0014) * (width * 0.18);
    const by = Math.max(52, height * 0.24);
    const w = 104;
    const h = 104;

    ctx.save();
    ctx.translate(bx, by);
    if (isSpriteReady(downSpr)) {
      ctx.drawImage(downSpr, -w * 0.5, -h * 0.5, w, h);
    } else {
      ctx.rotate(Math.PI);
      ctx.fillStyle = '#1e1b4b';
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -h * 0.44);
      ctx.lineTo(-w * 0.42, h * 0.36);
      ctx.lineTo(w * 0.42, h * 0.36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Side-scroller mode: Chrono Lock faces left (West) toward the advancing squadron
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

    const shipX = Math.max(44, width * 0.19);
    const shipY = height * state.fleetSideLaneYRatio;
    const shipSpr = state.sprites.vanguardShip;
    ctx.save();
    ctx.translate(shipX, shipY);
    if (isSpriteReady(shipSpr)) {
      ctx.rotate(Math.PI * 0.5);
      ctx.drawImage(shipSpr, -38, -38, 76, 76);
    } else {
      ctx.fillStyle = '#1e1b4b';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(34, 0);
      ctx.lineTo(-26, 24);
      ctx.lineTo(-14, 0);
      ctx.lineTo(-26, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    const cb = state.chronoBoss;
    if (cb.active && cb.hp > 0) {
      cb.phase += 0.026;
      cb.yRatio = 0.48 + Math.sin(cb.phase) * 0.14;
      const bx = width * cb.xRatio;
      const by = height * cb.yRatio;
      const shipW = 122;
      const shipH = 78;
      const sideSpr = state.sprites.chronolockShipSide;

      ctx.save();
      ctx.translate(bx, by);
      if (isSpriteReady(sideSpr)) {
        // chronolock-ship-side.png faces left (West)
        ctx.drawImage(sideSpr, -shipW * 0.5, -shipH * 0.5, shipW, shipH);
      } else {
        ctx.fillStyle = '#18181b';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(-shipW * 0.52, 0);
        ctx.lineTo(-shipW * 0.10, -shipH * 0.50);
        ctx.lineTo(shipW * 0.48, -shipH * 0.36);
        ctx.lineTo(shipW * 0.32, 0);
        ctx.lineTo(shipW * 0.48, shipH * 0.36);
        ctx.lineTo(-shipW * 0.10, shipH * 0.50);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      const barW = 94;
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
          if (e.hp === 0) {
            addSparks(e.x || 180, e.y || 70, '#fde047', 12);
          }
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
    awardPoints(450, 25);
    addPopup(originX, isSideScroll ? originY - 18 : 66, '💥 ' + state.activeBossName.toUpperCase() + ' CRIPPLED — FALLING OUT OF ORBIT!', '#fb923c');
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

    ctx.save();
    ctx.translate(ship.x, ship.y);
    ctx.rotate(ship.angle);

    const sideSpr = state.sprites.chronolockShipSide;
    if (isSpriteReady(sideSpr)) {
      ctx.drawImage(sideSpr, -48, -32, 96, 64);
    } else {
      ctx.fillStyle = '#1c1917';
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -30);
      ctx.lineTo(30, 8);
      ctx.lineTo(18, 28);
      ctx.lineTo(-18, 28);
      ctx.lineTo(-30, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.arc(-8, 4, 5.5, 0, Math.PI * 2);
    ctx.arc(10, -5, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderUnitedBloodlineBeam(ctx, shipPositions, width, height, now) {
    const ts = now || Date.now();
    const dt = state.lastFleetFrameAt ? Math.max(0, Math.min(120, ts - state.lastFleetFrameAt)) : 16.67;
    state.lastFleetFrameAt = ts;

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
      ? Math.max(54, w * 0.19 + 26)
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

    updateAndDrawFleetEscorts(ctx, w, h, originX, originY, isSideScroll, ts);

    if (isSideScroll) {
      renderWingmanAerialTriad(ctx, w, h, Math.max(44, w * 0.19), originY, targetX, targetY, ts);
    }

    const fleetGlow = TIER_UNDERGLOW[getSectorTier('fleet')] || TIER_UNDERGLOW[1];
    ctx.save();
    ctx.fillStyle = fleetGlow.core;
    ctx.beginPath();
    ctx.arc(originX, originY + 4, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    renderCrippledFlagshipFallout(ctx, w, h, ts, dt);

    if (ts >= state.trinityBeamUntil) {
      state.fleetSurgeAccumMs = 0;
      return;
    }

    state.fleetSurgeAccumMs += dt;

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

    if (ts - state.lastFleetHitAt >= 180) {
      state.lastFleetHitAt = ts;
      const tierMult = 1 + (getSectorTier('fleet') - 1) * 0.25;
      const baseDmg = state.trinityBeamIsSurge ? CONFIG.fleet.beamSurgeDmg : CONFIG.fleet.beamBaseDmg;
      const tickDmg = Math.round(baseDmg * tierMult);
      applyRealFleetBossDamage(tickDmg, state.trinityBeamIsSurge, ts);
      awardPoints(state.trinityBeamIsSurge ? 160 : 90, 8);
      addSparks(targetX, targetY, '#7dd3fc', 7);
    }

    if (state.trinityBeamIsSurge && state.fleetSurgeAccumMs >= CONFIG.fleet.fallTriggerMs) {
      triggerCrippledFlagshipFall(targetX, targetY, isSideScroll, ts);
    }
  }

  function installFleetRenderPulseOnce() {
    if (window._rflCampaignFleetPulseInstalled) return;
    window._rflCampaignFleetPulseInstalled = true;
    window.setInterval(function () {
      const now = Date.now();
      const isSideScroll = state.fleetSideScrollForced || state.perspective === 'side-scroll';
      const hasWarp = now < state.transwarpUntil;
      const hasSurge = now < state.trinityBeamUntil;
      const hasTriad = state.wingmanAerial.active;
      const hasFall = Boolean(state.crippledFlagship && state.crippledFlagship.active);
      const hasSparks = state.sparks.length > 0 || state.smokePuffs.length > 0 || state.missiles.length > 0 || now < state.flashUntil;
      if (!isSideScroll && !hasWarp && !hasSurge && !hasTriad && !hasFall && !hasSparks) return;

      const canvas = getActiveFleetCanvas();
      if (!canvas || typeof canvas.getContext !== 'function') return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      state.activeSector = 'fleet';
      if (isSideScroll) state.perspective = 'side-scroll';
      ensureFleetTranswarpButton();
      renderUnitedBloodlineBeam(ctx, null, canvas.width || 360, canvas.height || 240, now);
      stepAndDrawMissiles(ctx, canvas.width || 360, canvas.height || 240);
      renderTranswarpEffect(ctx, canvas.width || 360, canvas.height || 240, now);
      stepAndDrawEffects(ctx);
    }, 40);
  }

  function bindCampaignControlsOnce() {
    if (window._rflCampaignInputBound) return;
    window._rflCampaignInputBound = true;

    window.addEventListener('keydown', function (ev) {
      state.countdownStallSince = 0;
      if (ev.key === 'v' || ev.key === 'V') { togglePreferredRig(); return; }
      if (ev.key === 'm' || ev.key === 'M') { toggleNightCruiseRadio(); return; }

      if (state.activeSector === 'detroit' && state.perspective === 'side-scroll') {
        if (ev.key === 'ArrowUp' || ev.key === 'w' || ev.key === 'W') stepSideScrollLane(-1);
        else if (ev.key === 'ArrowDown' || ev.key === 's' || ev.key === 'S') stepSideScrollLane(1);
      } else if (state.activeSector === 'wakan') {
        if (ev.key === 'e' || ev.key === 'E' || ev.key === ' ') equalizeWakanHullPressure('SONAR SURGE + TWIN TORPEDOES +150');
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
      state.countdownStallSince = 0;
      const c = document.getElementById('runnerCanvas') || getActiveFleetCanvas() || document.querySelector('canvas');
      if (!c || ev.target !== c) return;
      const rect = c.getBoundingClientRect();
      const relY = (ev.clientY - rect.top) / Math.max(1, rect.height);

      if (state.activeSector === 'wakan' && relY <= 0.14) {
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
      state.countdownStallSince = 0;
      const btn = ev.target && ev.target.closest ? ev.target.closest('button,[role="button"],.btn') : null;
      if (!btn) return;
      const lbl = ((btn.textContent || '') + ' ' + (btn.id || '')).toLowerCase();

      if (lbl.indexOf('cycle') !== -1 || lbl.indexOf('switch rig') !== -1 || lbl.indexOf('bike') !== -1) togglePreferredRig();
      if (lbl.indexOf('cruise') !== -1 || lbl.indexOf('radio') !== -1) toggleNightCruiseRadio();

      if (state.activeSector === 'detroit') {
        if (state.perspective === 'side-scroll') {
          if (lbl.indexOf('steer left') !== -1) stepSideScrollLane(-1);
          else if (lbl.indexOf('steer right') !== -1) stepSideScrollLane(1);
        }
        if (lbl.indexOf('turbo') !== -1 || lbl.indexOf('boost') !== -1) triggerTurboBoost(1800);
        if (lbl.indexOf('shockwave') !== -1 || lbl.indexOf('shield') !== -1 || lbl.indexOf('dome') !== -1) {
          activateKineticDome(5000);
        }
        if (lbl.indexOf('beam') !== -1 || lbl.indexOf('seeker') !== -1 || lbl.indexOf('fire') !== -1 || lbl.indexOf('volt') !== -1) {
          fireVolleyAtRoadThreats(now);
        }
      }

      if (state.activeSector === 'wakan') {
        if (lbl.indexOf('sonar') !== -1 || lbl.indexOf('pulse') !== -1 || lbl.indexOf('shield') !== -1 || lbl.indexOf('equaliz') !== -1 || lbl.indexOf('ballast') !== -1) {
          equalizeWakanHullPressure('SONAR SURGE + TWIN TORPEDOES +150');
        } else if (lbl.indexOf('fire') !== -1 || lbl.indexOf('torpedo') !== -1) {
          const c = document.getElementById('subCanvas') || document.querySelector('canvas');
          spawnMicroMissileSalvo(((c && c.width) || 360) * 0.5, ((c && c.height) || 260) * 0.62, false, CONFIG.wakan.torpedoSalvoCount);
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
      ensureFleetTranswarpButton();
      const fleetStageNum = typeof o.enemyIndex === 'number' ? o.enemyIndex : (typeof o.lap === 'number' ? o.lap : state.fleetCycle);
      const nextMode = state.fleetSideScrollForced ? 'side-scroll' : (fleetStageNum === 1 && !state.transwarpUntil ? 'top-down' : getFleetStageMode(fleetStageNum));
      if (fleetStageNum !== state.lastFleetStageNum) {
        state.lastFleetStageNum = fleetStageNum;
        state.activeBossName = getBossForStage(fleetStageNum);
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

  bindCampaignControlsOnce();
  installFleetRenderPulseOnce();

  window.RFLCampaigns = {
    version: '2.67',
    config: CONFIG,
    state,
    updateAndRender,
    renderUnitedBloodlineBeam,
    equalizeWakanHullPressure,
    triggerDetroitStreetCombo,
    preloadCampaignSprites,
    setSideScrollLane,
    stepSideScrollLane,
    setFleetSideLane,
    stepFleetSideLane,
    togglePreferredRig,
    toggleFreewayMode,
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
      syncFleetButtonLabels(false);
      syncTranswarpButtonLabel();
      state.popups = [];
      state.sparks = [];
      state.smokePuffs = [];
      state.syndicateCars = [];
      state.droids = [];
      state.monsterTrucks = [];
      state.villainAttacks = [];
      state.wakanGuardSubs = [];
      state.fleetEscorts = [];
      state.freewayEnteredAt = 0;
      state.beams = [];
      state.missiles = [];
      state.hullPressure = 50;
      state.threatsActive = false;
      state.rearDetonationActive = false;
      state.crippledFlagship = null;
      state.fleetSurgeAccumMs = 0;
      state.lastFleetFrameAt = 0;
      state.countdownStallSince = 0;
      syncFreewayButtonLabel();
    }
  };

  if (window.RFLBridge) {
    window.RFLBridge.campaigns = window.RFLCampaigns;
    if (typeof window.RFLBridge.linkModules === 'function') window.RFLBridge.linkModules();
  }
})();
ll
