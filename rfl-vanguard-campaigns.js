/**
 * rfl-vanguard-campaigns.js (v2.11 - Locked Base Car Scale & Clean Blow-Up Cutoff,
 * Lap 2 Freeway / Lap 3 Side-Scroll Shift, Up/Down Lane Controls, Cleaner Orb/Raider Spacing,
 * Green Hull / Gold Boost / Blue Charge Orbs, Sweeping Apaches & Live-Tracking Fleet Beam)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded) return;
  window.RFLCampaignsLoaded = true;

  const CONFIG = {
    detroit: {
      totalLaps: 15,
      freewayStartLap: 2,
      sideScrollStartLap: 3,
      orbs: {
        green: { pts: 200, ore: 6,  healPct: 18, charge: 12, label: 'GREEN HULL REPAIR',   fill: '#22c55e', core: '#dcfce7', ring: '#86efac' },
        gold:  { pts: 500, ore: 15, healPct: 0,  charge: 35, label: 'GOLD JACKPOT BOOST',  fill: '#facc15', core: '#fef9c3', ring: '#fef08a' },
        blue:  { pts: 150, ore: 5,  healPct: 0,  charge: 25, label: 'BLUE KINETIC CHARGE', fill: '#38bdf8', core: '#e0f2fe', ring: '#7dd3fc' }
      }
    },
    wakan: {
      totalWaves: 15,
      zones: [
        { zone: 1, minWave: 1,  maxWave: 3,  depth: '165m',   name: 'Continental Shelf',       baseRigs: 3, shieldStrength: 100, wingmanTorps: 6 },
        { zone: 2, minWave: 4,  maxWave: 6,  depth: '420m',   name: 'Abyssal Rift',            baseRigs: 4, shieldStrength: 150, wingmanTorps: 9 },
        { zone: 3, minWave: 7,  maxWave: 9,  depth: '890m',   name: 'Tectonox Core',           baseRigs: 5, shieldStrength: 220, wingmanTorps: 12 },
        { zone: 4, minWave: 10, maxWave: 12, depth: '1,550m', name: 'Hadal Marrow Trench',     baseRigs: 6, shieldStrength: 280, wingmanTorps: 15 },
        { zone: 5, minWave: 13, maxWave: 15, depth: '2,400m', name: 'Sovereign Abyssal Vault', baseRigs: 8, shieldStrength: 360, wingmanTorps: 20 }
      ]
    },
    fleet: {
      totalCycles: 5,
      sideScrollStartCycle: 2
    }
  };

  function getDetroitStageMode(lap) {
    const l = Math.max(1, Math.min(15, Number(lap || 1)));
    if (l === 15) return 'finale';
    if (l === 1) return 'woodward';
    const mod = ((l - 2) % 3) + 1;
    if (mod === 1) return 'freeway';
    if (mod === 2) return 'sidescroll';
    return 'circle';
  }

  function getWakanZoneForWave(wave) {
    const w = Math.max(1, Math.min(CONFIG.wakan.totalWaves, Number(wave || 1)));
    return (
      CONFIG.wakan.zones.find(function (z) {
        return w >= z.minWave && w <= z.maxWave;
      }) || CONFIG.wakan.zones[CONFIG.wakan.zones.length - 1]
    );
  }

  function getWakanRigsForWave(wave) {
    const w = Math.max(1, Math.min(CONFIG.wakan.totalWaves, Number(wave || 1)));
    if (w <= 3) return 3;
    if (w <= 6) return 4;
    if (w <= 9) return 5;
    if (w <= 12) return 6;
    if (w <= 14) return 7;
    return 8;
  }

  const COMMS = {
    detroit: [
      { lap: 1,  speaker: 'MARCUS PRIME (313)', text: 'Green = Hull Repair, Gold = Big Boost & Points, Blue = Kinetic Charge! Dome tracks your ride—absorb & fire!' },
      { lap: 2,  speaker: 'MARCUS PRIME (313)', text: 'LAP 2 MERGE: I-75 Fisher Freeway! Watch for green & blue Syndicate raiders shooting in the lanes!' },
      { lap: 3,  speaker: 'MOTHER LUETTA',      text: 'LAP 3 VECTOR SHIFT: Fisher Freeway Side-Scroll Corridor! Use Up/Down to switch lanes and fire missiles!' },
      { lap: 4,  speaker: 'WAKAN (TRENCH)',     text: 'LAP 4 GRAND CIRCUS CIRCLE: Entering the curved highway loop—keep your dome up against cross-fire!' },
      { lap: 6,  speaker: 'MARCUS PRIME (313)', text: 'Back onto high-speed Fisher Freeway! If Zokito misses the pickup when your car blows, take the motorcycle!' },
      { lap: 15, speaker: 'MOTHER LUETTA',      text: 'LAP 15 SOVEREIGN FINALE: Full 313 overdrive—unleash everything on Dread Harmonic!' }
    ],
    wakan: [
      { wave: 1,  speaker: 'WAKAN (SUB-1)',      text: '165m Continental Shelf: Beneath the surface lies the oldest Pact in the Marrow—torpedoes armed!' },
      { wave: 4,  speaker: 'MARCUS PRIME (313)', text: '420m Abyssal Rift reached! Four drill rigs guarding sunken Syndicate relays—keep cracking those shields!' },
      { wave: 7,  speaker: 'NNAMDI PRIME',       text: '890m Tectonox Core: Five drill rigs & ancient resonance vents!' },
      { wave: 10, speaker: 'SYMBIOTIC PRIME',    text: '1,550m Hadal Marrow Trench: Six heavy rigs in the dark!' },
      { wave: 13, speaker: 'MOTHER LUETTA',      text: '2,400m Sovereign Abyssal Vault: Up to 8 drill rigs & deep trench leviathans!' }
    ],
    fleet: [
      { cycle: 1, speaker: 'NNAMDI PRIME',      text: 'Three-ship Vanguard wing formed! Trigger 3-Ship Surge to fire the Golden Tree & double-helix beam from the middle ship!' },
      { cycle: 2, speaker: 'AMINA ZAZZAU',      text: 'CYCLE 2 VECTOR SHIFT: Squadron shifted into SIDE-BRAWLER Space Odyssey with extra orbs & raiders!' },
      { cycle: 5, speaker: 'MOTHER LUETTA',     text: 'Final cycle! Every cousin in the Marrow stands in this beam!' }
    ]
  };

  const BOSS_INTROS = {
    detroit: [
      { lap: 5,  speaker: 'BOSS INTRO • CHRONO-LOCK',    text: 'CHRONO-LOCK warps onto Woodward! "Your timeline ends in gridlock, Marcus Prime!"' },
      { lap: 10, speaker: 'BOSS INTRO • MAGMA-WEAVER',   text: 'MAGMA-WEAVER tears open Fisher Freeway! "Molten asphalt & Syndicate gunships—burn through the heat!"' },
      { lap: 15, speaker: 'BOSS INTRO • DREAD HARMONIC', text: 'DREAD HARMONIC enters for the 15th-lap finale! "No static breaks the Marrow—unleash the full 313 overdrive!"' }
    ],
    wakan: {
      1:  'SHELF WARDEN blocks the upper rig line!',
      5:  'PRESSURE MAW locks onto your ballast!',
      10: 'HADAL REAPER stalks the 1,550m trench!',
      15: 'GRAND MARROW LEVIATHAN awakens at 2,400m!'
    },
    fleet: {
      1: 'CHRONO-LOCK Flagship locks onto the orbital lane!',
      3: 'APEX VOLT FLEET charges orbital arc-cannons!',
      5: 'DREAD HARMONIC leads the final assault!'
    }
  };

  const state = {
    enabled: true,
    activeSector: 'detroit',
    perspective: 'top-down',
    detroitLap: 1,
    sideScrollLaneYRatio: 0.68,
    currentCarX: null,
    currentCarY: null,
    carWrecked: false,
    lisaShieldActive: true,
    ridingMotorcycleUntil: 0,
    zokitoRescueGraceUntil: 0,
    lastHullValue: 100,
    wakanWave: 1,
    wakanZoneIdx: 0,
    wakanRigsCleared: 0,
    wakanShieldBroken: false,
    wakanWingmanY: 0.65,
    wakanWingmanTimer: 0,
    fleetCycle: 1,
    fleetBankOffsetPx: 0,
    trinityBeamUntil: 0,
    lastFleetHitAt: 0,
    aminaRescueActive: false,
    aminaRescueTimer: 0,
    aminaRescueCooldown: 0,
    orbs: [],
    popups: [],
    apaches: [],
    enemyShots: [],
    droidCars: [],
    policeCars: [],
    lastPoliceSpawnAt: 0,
    brawlerEnemies: [],
    domeUntil: 0,
    kineticEnergy: 40,
    missiles: [],
    projectiles: [],
    sparks: [],
    cycleSprite: null,
    helixPhase: 0,
    lastCommsKey: '',
    lastBossKey: '',
    bannerText: '',
    bannerTimer: 0
  };

  function getCycleSprite() {
    if (state.cycleSprite) return state.cycleSprite;
    if (window.RFLGameTweaks && window.RFLGameTweaks.sprites && window.RFLGameTweaks.sprites.cycle) {
      state.cycleSprite = window.RFLGameTweaks.sprites.cycle;
      return state.cycleSprite;
    }
    const prefix = (window.RFLBridge && typeof window.RFLBridge.getRootPrefix === 'function')
      ? window.RFLBridge.getRootPrefix()
      : './';
    const img = new Image();
    img.onerror = function () {
      if (img.src.indexOf('25749.png') === -1) img.src = prefix + '25749.png';
    };
    img.src = prefix + 'marcus-prime-313-cycle-helix.png';
    state.cycleSprite = img;
    return img;
  }

  function applyHullHeal(healPct) {
    if (!healPct || healPct <= 0) return;
    const objs = [window.gameState, window.state, window.nexusState, window.RFLState];
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (!o || typeof o !== 'object') continue;
      if (typeof o.hull === 'number') {
        const maxH = typeof o.maxHull === 'number' ? o.maxHull : 100;
        o.hull = Math.min(maxH, o.hull + healPct);
      } else if (typeof o.hp === 'number') {
        const maxHp = typeof o.maxHp === 'number' ? o.maxHp : 100;
        o.hp = Math.min(maxHp, o.hp + healPct);
      }
    }
    try {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const txt = node.nodeValue || '';
        const m = txt.match(/Hull:\s*(\d+)%/i);
        if (m) {
          const cur = parseInt(m[1], 10);
          const next = Math.min(100, cur + healPct);
          node.nodeValue = txt.replace(/Hull:\s*\d+%/i, 'Hull: ' + next + '%');
          state.lastHullValue = next;
          break;
        }
      }
    } catch (_) {}
  }

  function awardPoints(pts, reason, oreBonus) {
    const safePts = Number(pts || 0);
    const safeOre = Number(oreBonus || Math.max(1, Math.round(safePts / 40)));
    try {
      if (window.RFLBridge && typeof window.RFLBridge.syncWallet === 'function') {
        window.RFLBridge.syncWallet(safePts, safeOre, safePts);
        return;
      }
      if (typeof window.addLegacyPoints === 'function') {
        window.addLegacyPoints(safePts);
      }
    } catch (_) {}
  }

  function spawnPopup(x, y, text, color) {
    state.popups.push({ x: x, y: y, vy: -1.1, text: text, color: color || '#fde047', alpha: 1 });
  }

  function drawAndStepPopups(ctx) {
    if (!state.popups.length) return;
    ctx.save();
    ctx.font = '900 9.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (let i = state.popups.length - 1; i >= 0; i--) {
      const p = state.popups[i];
      p.y += p.vy;
      p.alpha -= 0.025;
      if (p.alpha <= 0) {
        state.popups.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = '#090d16';
      ctx.fillText(p.text, p.x + 1, p.y + 1);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.restore();
  }

  function postComms(speaker, text) {
    state.bannerText = `${speaker}: "${text}"`;
    state.bannerTimer = 420;
    const el = document.querySelector('[data-rfl-walkie], .walkie-text, #walkie-text');
    if (el) el.textContent = state.bannerText;
  }

  function announceBossIntro(sector, keyOverride) {
    if (sector === 'detroit') {
      const b = BOSS_INTROS.detroit.find(function (item) {
        return item.lap === state.detroitLap;
      });
      const bKey = `detroit-boss-${state.detroitLap}`;
      if (b && state.lastBossKey !== bKey) {
        state.lastBossKey = bKey;
        postComms(b.speaker, b.text);
      }
    } else if (sector === 'wakan') {
      const w = keyOverride || state.wakanWave;
      const line = BOSS_INTROS.wakan[w];
      const bKey = `wakan-boss-${w}`;
      if (line && state.lastBossKey !== bKey) {
        state.lastBossKey = bKey;
        postComms(`BOSS INTRO (WAVE ${w}/15)`, line);
      }
    } else if (sector === 'fleet') {
      const cyc = keyOverride || state.fleetCycle;
      const line = BOSS_INTROS.fleet[cyc];
      const bKey = `fleet-boss-${cyc}`;
      if (line && state.lastBossKey !== bKey) {
        state.lastBossKey = bKey;
        postComms(`BOSS INTRO (CYCLE ${cyc}/5)`, line);
      }
    }
  }

  function checkSectorComms() {
    let entry = null;
    let key = '';
    if (state.activeSector === 'detroit') {
      key = `detroit-${state.detroitLap}`;
      entry = COMMS.detroit.slice().reverse().find(function (c) {
        return c.lap <= state.detroitLap;
      });
      announceBossIntro('detroit');
    } else if (state.activeSector === 'wakan') {
      key = `wakan-wave-${state.wakanWave}`;
      entry = COMMS.wakan.slice().reverse().find(function (c) {
        return c.wave <= state.wakanWave;
      });
    } else if (state.activeSector === 'fleet') {
      key = `fleet-${state.fleetCycle}`;
      entry = COMMS.fleet.slice().reverse().find(function (c) {
        return c.cycle <= state.fleetCycle;
      });
      if (state.fleetCycle >= CONFIG.fleet.sideScrollStartCycle) {
        announceBossIntro('fleet', state.fleetCycle);
      }
    }
    if (entry && state.lastCommsKey !== key) {
      state.lastCommsKey = key;
      postComms(entry.speaker, entry.text);
    }
  }

  function addSparks(x, y, color, count) {
    for (let i = 0; i < (count || 8); i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * 4.2;
      state.sparks.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1,
        color: color || '#fde047'
      });
    }
  }

  function drawAndStepSparks(ctx) {
    if (!state.sparks.length) return;
    ctx.save();
    for (let i = state.sparks.length - 1; i >= 0; i--) {
      const p = state.sparks[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.04;
      if (p.life <= 0) {
        state.sparks.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function resolveLiveCarPosition(width, height, playerRect) {
    const isSide = state.perspective === 'side-scroll';
    let px = typeof state.currentCarX === 'number' ? state.currentCarX : (isSide ? width * 0.24 : width * 0.5);
    let py = typeof state.currentCarY === 'number' ? state.currentCarY : (isSide ? height * state.sideScrollLaneYRatio : height * 0.78);

    if (playerRect && typeof playerRect.x === 'number' && typeof playerRect.w === 'number') {
      const candX = playerRect.x + playerRect.w * 0.5;
      const candY = typeof playerRect.y === 'number' && typeof playerRect.h === 'number'
        ? playerRect.y + playerRect.h * 0.5
        : py;
      if (!isSide && candX > 10 && candX < width - 10) px = candX;
      if (isSide && candY > height * 0.5 && candY < height * 0.85) py = candY;
    }

    const objs = [window.gameState, window.state, window.nexusState, window.RFLState];
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (!o || typeof o !== 'object') continue;
      if (!isSide) {
        if (typeof o.playerX === 'number' && o.playerX > 10 && o.playerX < width - 10) px = o.playerX;
        if (typeof o.carX === 'number' && o.carX > 10 && o.carX < width - 10) px = o.carX;
        if (o.player && typeof o.player.x === 'number' && o.player.x > 10 && o.player.x < width - 10) px = o.player.x;
        if (o.car && typeof o.car.x === 'number' && o.car.x > 10 && o.car.x < width - 10) px = o.car.x;
      }
    }

    state.currentCarX = px;
    state.currentCarY = py;
    return { x: px, y: py };
  }

  function engageMotorcyclePickupMode(now) {
    state.carWrecked = true;
    state.domeUntil = 0;
    state.ridingMotorcycleUntil = now + 15000;
    state.lisaShieldActive = true;
    state.kineticEnergy = Math.max(state.kineticEnergy, 55);
    addSparks(state.currentCarX || 180, state.currentCarY || 200, '#38bdf8', 16);
    awardPoints(350, 'MOTORCYCLE PICKUP & RIDE', 15);
    spawnPopup(state.currentCarX || 180, (state.currentCarY || 200) - 18, '🏍 BIKE PICKUP!', '#38bdf8');
    postComms(
      'MOTORCYCLE PICKUP (YOU RIDE)',
      'Zokito couldn\'t reach in time—you\'re on the ' + '313 motorcycle! Weave & fire while nanobots rebuild the car!'
    );
  }

  function checkCarBlowUpAndMotorcyclePickup(now) {
    if (state.activeSector !== 'detroit') return;
    let hullNow = null;
    const bodyTxt = document.body ? document.body.innerText || '' : '';
    const hullMatch = bodyTxt.match(/Hull:\s*(\d+)%/i);
    if (hullMatch) hullNow = parseInt(hullMatch[1], 10);

    const wreckedVisible = bodyTxt.toUpperCase().indexOf('INTERCEPTOR DESTROYED') !== -1;

    if (wreckedVisible) {
      state.carWrecked = true;
      state.domeUntil = 0;
      if (now >= state.ridingMotorcycleUntil && now >= state.zokitoRescueGraceUntil) {
        engageMotorcyclePickupMode(now);
      }
      return;
    }

    if (hullNow !== null && hullNow <= 0) {
      state.carWrecked = true;
      state.domeUntil = 0;
      if (state.lastHullValue > 0 && now >= state.zokitoRescueGraceUntil) {
        engageMotorcyclePickupMode(now);
      }
      state.lastHullValue = 0;
      return;
    }

    if (hullNow !== null && hullNow > 0) {
      if (state.carWrecked && state.lastHullValue === 0) {
        // Car rebuilt for new run/wave
        state.carWrecked = false;
      }
      state.lastHullValue = hullNow;
    }
  }

  // Locked base car scale (never shrinks on upgrade) and hidden when wrecked
  function drawMarcus313Interceptor(ctx, px, py, now, isSideScroll) {
    if (state.carWrecked || now < state.ridingMotorcycleUntil) return;

    ctx.save();
    ctx.translate(px, py);
    if (!isSideScroll) ctx.rotate(-Math.PI / 2);

    // Rear exhaust glow only drawn while car is intact and active
    const flame = 8 + Math.sin(now * 0.035) * 3;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(-22, -6);
    ctx.lineTo(-22 - flame, -4);
    ctx.lineTo(-22, -2);
    ctx.moveTo(-22, 2);
    ctx.lineTo(-22 - flame, 4);
    ctx.lineTo(-22, 6);
    ctx.fill();

    // Fixed base chassis dimensions (44x22) so upgrades never shrink the car
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-22, -11, 44, 22, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.fillRect(-18, -2, 36, 4);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.roundRect(-4, -7, 14, 14, 3);
    ctx.fill();

    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(19, -8, 3, 4);
    ctx.fillRect(19, 4, 3, 4);

    ctx.restore();
  }

  function drawActiveRiddenMotorcycle(ctx, px, py, now, isSideScroll) {
    if (now >= state.ridingMotorcycleUntil) return;
    const img = getCycleSprite();

    ctx.save();
    ctx.translate(px, py);
    if (isSideScroll) ctx.rotate(Math.PI / 2);

    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;

    if (img && img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, -16, -24, 32, 48);
    } else {
      ctx.fillStyle = '#0284c7';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-8, -18, 16, 36, 5);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawTrueSideScrollFreeway(ctx, width, height, now) {
    const horizonY = height * 0.44;
    const roadTop = height * 0.48;
    const roadBot = height * 0.90;
    const skyScroll = (now * 0.08) % 180;
    const roadScroll = (now * 0.45) % 120;

    ctx.save();

    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, width, horizonY);

    ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
    for (let bx = -180 + skyScroll; bx < width + 180; bx += 60) {
      const bh = 16 + ((Math.abs(Math.floor(bx)) * 13) % 24);
      ctx.fillRect(bx, horizonY - bh, 34, bh);
    }

    const archX = width - ((now * 0.22) % (width + 140)) + 70;
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(archX - 24, roadTop);
    ctx.lineTo(archX - 24, horizonY - 26);
    ctx.lineTo(archX + 24, horizonY - 26);
    ctx.lineTo(archX + 24, roadTop);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, roadTop, width, roadBot - roadTop);

    ctx.fillStyle = '#334155';
    ctx.fillRect(0, roadTop - 3, width, 5);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, roadBot);
    ctx.lineTo(width, roadBot);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([20, 16]);
    ctx.lineDashOffset = roadScroll;
    [0.62, 0.76].forEach(function (ratio) {
      const ly = height * ratio;
      ctx.beginPath();
      ctx.moveTo(0, ly);
      ctx.lineTo(width, ly);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(6, 95, 70, 0.9)';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(width * 0.5 - 92, 6, 184, 16, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('I-75 FISHER FREEWAY • SIDE-SCROLL', width * 0.5, 17);

    ctx.restore();
  }

  function activateKineticDome(durationMs) {
    if (state.carWrecked && Date.now() >= state.ridingMotorcycleUntil) return;
    state.domeUntil = Math.max(state.domeUntil, Date.now() + (typeof durationMs === 'number' ? durationMs : 5500));
    state.kineticEnergy = Math.min(100, state.kineticEnergy + 25);
  }

  function fireKineticMissilesAndProjectiles(originX, originY) {
    const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 260;
    const isSide = state.perspective === 'side-scroll';
    const px = typeof originX === 'number' ? originX : (typeof state.currentCarX === 'number' ? state.currentCarX : (isSide ? w * 0.24 : w * 0.5));
    const py = typeof originY === 'number' ? originY : (typeof state.currentCarY === 'number' ? state.currentCarY : (isSide ? h * state.sideScrollLaneYRatio : h * 0.78));
    const charged = state.kineticEnergy >= 35;
    const dmg = charged ? 2 : 1;

    const targets = [];
    state.apaches.forEach(function (heli) {
      if (!heli.crashing) targets.push({ kind: 'apache', ref: heli, x: heli.x, y: heli.y });
    });
    state.droidCars.forEach(function (car) {
      targets.push({ kind: 'car', ref: car, x: car.x, y: car.y });
    });

    const mCount = charged ? 4 : 2;
    for (let m = 0; m < mCount; m++) {
      const t = targets.length > 0 ? targets[m % targets.length] : null;
      state.missiles.push({
        x: isSide ? px + 14 : px + (m - (mCount - 1) * 0.5) * 14,
        y: isSide ? py + (m - (mCount - 1) * 0.5) * 12 : py - 16,
        vx: isSide ? 6.8 : (m - (mCount - 1) * 0.5) * 1.4,
        vy: isSide ? (m - (mCount - 1) * 0.5) * 1.4 : -7.2,
        target: t,
        dmg: dmg,
        life: 95
      });
    }

    const pCount = charged ? 5 : 3;
    for (let p = 0; p < pCount; p++) {
      const spread = (p - (pCount - 1) * 0.5) * 0.16;
      state.projectiles.push({
        x: isSide ? px + 18 : px,
        y: isSide ? py : py - 18,
        vx: isSide ? Math.cos(spread) * 8.4 : Math.sin(spread) * 6.2,
        vy: isSide ? Math.sin(spread) * 6.0 : -Math.cos(spread) * 8.6,
        dmg: dmg,
        life: 70
      });
    }

    if (charged) state.kineticEnergy = Math.max(0, state.kineticEnergy - 35);
  }

  function drawKineticDomeAndWeapons(ctx, width, height, px, py, now) {
    const domeActive = (!state.carWrecked || now < state.ridingMotorcycleUntil) && now < state.domeUntil;
    if (domeActive) {
      const pulse = 0.93 + 0.07 * Math.sin(now * 0.022);
      ctx.save();
      ctx.strokeStyle = state.kineticEnergy >= 35 ? '#fde047' : '#38bdf8';
      ctx.fillStyle = state.lisaShieldActive
        ? 'rgba(192, 132, 252, 0.16)'
        : 'rgba(56, 189, 248, 0.15)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(px, py, 32 * pulse, 38 * pulse, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    for (let i = state.missiles.length - 1; i >= 0; i--) {
      const m = state.missiles[i];
      m.life -= 1;

      if (m.target && m.target.ref) {
        const ref = m.target.ref;
        const idx = m.target.kind === 'apache' ? state.apaches.indexOf(ref) : state.droidCars.indexOf(ref);
        if (idx !== -1 && !ref.crashing) {
          const ang = Math.atan2(ref.y - m.y, ref.x - m.x);
          m.vx = m.vx * 0.72 + Math.cos(ang) * 7.4 * 0.28;
          m.vy = m.vy * 0.72 + Math.sin(ang) * 7.4 * 0.28;
        }
      }

      m.x += m.vx;
      m.y += m.vy;

      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * 2, m.y - m.vy * 2);
      ctx.stroke();

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(m.x, m.y, 3.5, 0, Math.PI * 2);
      ctx.fill();

      let hit = false;
      for (let a = state.apaches.length - 1; a >= 0; a--) {
        const heli = state.apaches[a];
        if (!heli.crashing && Math.hypot(m.x - heli.x, m.y - heli.y) < 28) {
          heli.hp = (heli.hp || 3) - m.dmg;
          addSparks(heli.x, heli.y, '#fde047', 10);
          if (heli.hp <= 0) {
            heli.crashing = true;
            awardPoints(350, 'APACHE SHOT DOWN', 15);
          }
          hit = true;
          break;
        }
      }
      if (!hit) {
        for (let c = state.droidCars.length - 1; c >= 0; c--) {
          const car = state.droidCars[c];
          if (Math.hypot(m.x - car.x, m.y - car.y) < 26) {
            car.hp = (car.hp || 2) - m.dmg;
            addSparks(car.x, car.y, '#fb923c', 10);
            if (car.hp <= 0) {
              state.droidCars.splice(c, 1);
              awardPoints(200, 'ENEMY RAIDER DESTROYED', 8);
            }
            hit = true;
            break;
          }
        }
      }

      if (hit || m.life <= 0 || m.x < -30 || m.x > width + 30 || m.y < -25 || m.y > height + 25) {
        state.missiles.splice(i, 1);
      }
    }

    for (let j = state.projectiles.length - 1; j >= 0; j--) {
      const p = state.projectiles[j];
      p.life -= 1;
      p.x += p.vx;
      p.y += p.vy;

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * 1.8, p.y - p.vy * 1.8);
      ctx.stroke();

      let hitP = false;
      for (let a = state.apaches.length - 1; a >= 0; a--) {
        const heli = state.apaches[a];
        if (!heli.crashing && Math.hypot(p.x - heli.x, p.y - heli.y) < 26) {
          heli.hp = (heli.hp || 3) - p.dmg;
          addSparks(heli.x, heli.y, '#38bdf8', 8);
          if (heli.hp <= 0) {
            heli.crashing = true;
            awardPoints(350, 'APACHE SHOT DOWN', 15);
          }
          hitP = true;
          break;
        }
      }
      if (!hitP) {
        for (let c = state.droidCars.length - 1; c >= 0; c--) {
          const car = state.droidCars[c];
          if (Math.hypot(p.x - car.x, p.y - car.y) < 25) {
            car.hp = (car.hp || 2) - p.dmg;
            addSparks(car.x, car.y, '#38bdf8', 8);
            if (car.hp <= 0) {
              state.droidCars.splice(c, 1);
              awardPoints(200, 'ENEMY RAIDER DESTROYED', 8);
            }
            hitP = true;
            break;
          }
        }
      }

      if (hitP || p.life <= 0 || p.y < -25 || p.x < -25 || p.x > width + 25) {
        state.projectiles.splice(j, 1);
      }
    }
    ctx.restore();
  }

  function spawnDetroitOrb(width, height) {
    const r = Math.random();
    const type = r < 0.25 ? 'gold' : (r < 0.58 ? 'green' : 'blue');
    const laneX = width * (0.28 + Math.floor(Math.random() * 3) * 0.22);
    const sideY = height * (0.54 + Math.floor(Math.random() * 3) * 0.14);
    state.orbs.push({
      type,
      x: state.perspective === 'top-down' ? laneX : width + 28,
      y: state.perspective === 'top-down' ? -24 : sideY,
      r: type === 'gold' ? 11 : 8.5,
      pulse: Math.random() * Math.PI * 2
    });
  }

  function spawnDetroitTraffic(width, height, now) {
    const isSide = state.perspective === 'side-scroll';

    if (state.droidCars.length < 2 && Math.random() < 0.015) {
      const isGreen = Math.random() < 0.5;
      state.droidCars.push({
        x: isSide ? width + 52 : width * (0.25 + Math.floor(Math.random() * 3) * 0.25),
        y: isSide ? height * (0.54 + Math.floor(Math.random() * 2) * 0.18) : -52,
        bodyColor: isGreen ? '#15803d' : '#1d4ed8',
        grilleColor: isGreen ? '#4ade80' : '#38bdf8',
        hp: 2,
        lastShotAt: now + 900
      });
    }

    if (state.policeCars.length === 0 && now - state.lastPoliceSpawnAt > 10500) {
      state.lastPoliceSpawnAt = now;
      const goingUp = Math.random() < 0.5;
      state.policeCars.push({
        x: isSide ? width + 48 : width * (goingUp ? 0.34 : 0.66),
        y: isSide ? height * 0.62 : (goingUp ? height + 44 : -44),
        vy: isSide ? 0 : (goingUp ? -5.6 : 5.4),
        vx: isSide ? -6.2 : 0
      });
    }
  }

  function ensureSweepingApaches(width, now) {
    const active = state.apaches.filter(function (a) { return !a.crashing; });
    if (active.length > 0) return;

    state.apaches = [
      { x: width * 0.28, y: 34, vx: 2.0, hp: 3, maxHp: 3, rotor: 0, lastShotAt: now + 700, crashing: false, spin: 0 },
      { x: width * 0.72, y: 48, vx: -2.0, hp: 3, maxHp: 3, rotor: 1.5, lastShotAt: now + 1300, crashing: false, spin: 0 }
    ];
  }

  function drawEnemyRaiderCar(ctx, car, isSideScroll) {
    ctx.save();
    ctx.translate(car.x, car.y);
    if (isSideScroll) ctx.rotate(-Math.PI / 2);

    ctx.fillStyle = '#090d16';
    ctx.fillRect(-16, -15, 5, 10);
    ctx.fillRect(11, -15, 5, 10);
    ctx.fillRect(-16, 6, 5, 10);
    ctx.fillRect(11, 6, 5, 10);

    ctx.fillStyle = car.bodyColor;
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-13, -22, 26, 44, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-14, -24, 28, 5);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-8, -22, 16, 3);

    ctx.fillStyle = '#090d16';
    ctx.fillRect(-10, -9, 20, 12);
    ctx.fillStyle = car.grilleColor;
    ctx.fillRect(-4, -5, 8, 5);

    ctx.restore();
  }

  function drawPoliceCruiser(ctx, cruiser, now, isSideScroll) {
    ctx.save();
    ctx.translate(cruiser.x, cruiser.y);
    if (isSideScroll) ctx.rotate(-Math.PI / 2);

    ctx.fillStyle = '#090d16';
    ctx.fillRect(-16, -15, 5, 10);
    ctx.fillRect(11, -15, 5, 10);
    ctx.fillRect(-16, 6, 5, 10);
    ctx.fillRect(11, 6, 5, 10);

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-13, -22, 26, 44, 6);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-12, -8, 24, 18);

    const flashRed = Math.floor(now / 120) % 2 === 0;
    ctx.fillStyle = flashRed ? '#ef4444' : '#3b82f6';
    ctx.fillRect(-9, -2, 8, 4);
    ctx.fillStyle = flashRed ? '#3b82f6' : '#ef4444';
    ctx.fillRect(1, -2, 8, 4);

    ctx.restore();
  }

  function drawDetailedApacheHelicopter(ctx, heli, now) {
    ctx.save();
    ctx.translate(heli.x, heli.y);
    ctx.scale(1.3, 1.3);
    if (heli.crashing) ctx.rotate(heli.spin);

    const facingRight = heli.vx >= 0;
    if (!facingRight) ctx.scale(-1, 1);

    ctx.fillStyle = '#7f1d1d';
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.lineTo(-30, -5);
    ctx.lineTo(-30, 1);
    ctx.lineTo(-8, 3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.6;
    const tailSpin = Math.sin(now * 0.16) * 6;
    ctx.beginPath();
    ctx.moveTo(-30, -3 - tailSpin);
    ctx.lineTo(-30, -3 + tailSpin);
    ctx.stroke();

    ctx.fillStyle = '#b91c1c';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(2, 1, 17, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(8, -1, 7, 3.8, -0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#450a0a';
    ctx.fillRect(-4, 3, 12, 4);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(-2, 7, 8, 3);

    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-1, -10, 3, 4);
    const bladeHalf = 28 * Math.abs(Math.cos(heli.rotor)) + 6;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-bladeHalf, -10);
    ctx.lineTo(bladeHalf, -10);
    ctx.stroke();

    ctx.restore();
  }

  function triggerCycleRescueWithLisaShield() {
    const now = Date.now();
    state.zokitoRescueGraceUntil = now + 2200;
    state.lisaShieldActive = true;
    activateKineticDome(6000);
    awardPoints(450, 'VOLT CYCLE RESCUE & LISA SHIELD', 20);
    postComms(
      'VOLT CYCLE (RESCUE)',
      'Volt Cycle covered the flank with Lisa\'s shield—if your car blows before Zokito arrives, hop right onto the bike!'
    );
  }

  function renderDetroitLayer(ctx, width, height, playerRect, now) {
    checkCarBlowUpAndMotorcyclePickup(now);

    const stageMode = getDetroitStageMode(state.detroitLap);
    const isSideScroll = stageMode === 'sidescroll';
    state.perspective = isSideScroll ? 'side-scroll' : 'top-down';

    if (isSideScroll) {
      drawTrueSideScrollFreeway(ctx, width, height, now);
    } else if (stageMode === 'freeway' || stageMode === 'finale') {
      ctx.save();
      ctx.strokeStyle = stageMode === 'finale' ? 'rgba(232, 121, 249, 0.45)' : 'rgba(250, 204, 21, 0.38)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([14, 14]);
      for (let ln = 1; ln <= 4; ln++) {
        const lx = width * (0.16 + ln * 0.14);
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, height);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();
    } else if (stageMode === 'circle') {
      const curveShift = Math.sin(now * 0.0025) * 26;
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(width * 0.22, 0);
      ctx.quadraticCurveTo(width * 0.22 + curveShift, height * 0.5, width * 0.22, height);
      ctx.moveTo(width * 0.78, 0);
      ctx.quadraticCurveTo(width * 0.78 + curveShift, height * 0.5, width * 0.78, height);
      ctx.stroke();
      ctx.restore();
    }

    if (Math.random() < 0.018 && state.orbs.length < 2) spawnDetroitOrb(width, height);
    spawnDetroitTraffic(width, height, now);
    ensureSweepingApaches(width, now);

    const carPos = resolveLiveCarPosition(width, height, playerRect);
    const px = carPos.x;
    const py = carPos.y;

    if (now < state.ridingMotorcycleUntil) {
      drawActiveRiddenMotorcycle(ctx, px, py, now, isSideScroll);
    } else if (!state.carWrecked) {
      drawMarcus313Interceptor(ctx, px, py, now, isSideScroll);
    }

    for (let i = state.orbs.length - 1; i >= 0; i--) {
      const orb = state.orbs[i];
      const spec = CONFIG.detroit.orbs[orb.type] || CONFIG.detroit.orbs.blue;
      orb.pulse += 0.14;
      if (!isSideScroll) orb.y += 3.5;
      else orb.x -= 4.6;

      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
      ctx.beginPath();
      ctx.ellipse(orb.x, orb.y + 3.5, orb.r * 1.05, orb.r * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();

      if (orb.type === 'gold') {
        ctx.strokeStyle = spec.ring;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r + 3 + Math.sin(orb.pulse) * 1.5, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
      ctx.fillStyle = spec.fill;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(orb.x - 2.5, orb.y - 2.5, orb.r * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = spec.core;
      ctx.fill();
      ctx.restore();

      if (Math.hypot(orb.x - px, orb.y - py) < orb.r + 24) {
        if (spec.healPct > 0) {
          applyHullHeal(spec.healPct);
          spawnPopup(orb.x, orb.y - 12, '+' + spec.healPct + '% HULL', '#4ade80');
        } else if (orb.type === 'gold') {
          state.kineticEnergy = Math.min(100, state.kineticEnergy + spec.charge);
          activateKineticDome(4000);
          spawnPopup(orb.x, orb.y - 12, '★ GOLD BOOST +' + spec.pts, '#fde047');
        } else {
          state.kineticEnergy = Math.min(100, state.kineticEnergy + spec.charge);
          spawnPopup(orb.x, orb.y - 12, '⚡ +' + spec.charge + '% CHARGE', '#38bdf8');
        }
        awardPoints(spec.pts, spec.label, spec.ore);
        state.orbs.splice(i, 1);
        continue;
      }
      if (orb.y > height + 40 || orb.x < -40) state.orbs.splice(i, 1);
    }

    for (let i = state.droidCars.length - 1; i >= 0; i--) {
      const car = state.droidCars[i];
      if (!isSideScroll) car.y += 3.6;
      else car.x -= 4.6;

      if (now - car.lastShotAt > 2100 && car.y > 10 && car.y < height - 40) {
        car.lastShotAt = now;
        const ang = Math.atan2(py - car.y, px - car.x);
        state.enemyShots.push({
          x: car.x,
          y: car.y + (isSideScroll ? 0 : 18),
          vx: Math.cos(ang) * 3.5,
          vy: Math.sin(ang) * 3.5,
          color: car.grilleColor
        });
      }

      drawEnemyRaiderCar(ctx, car, isSideScroll);

      if (Math.hypot(car.x - px, car.y - py) < 28 && now < state.domeUntil) {
        state.kineticEnergy = Math.min(100, state.kineticEnergy + 20);
        addSparks(car.x, car.y, '#fde047', 8);
        state.droidCars.splice(i, 1);
        continue;
      }
      if (car.y > height + 50 || car.x < -50) state.droidCars.splice(i, 1);
    }

    for (let pIdx = state.policeCars.length - 1; pIdx >= 0; pIdx--) {
      const pc = state.policeCars[pIdx];
      pc.x += pc.vx;
      pc.y += pc.vy;
      drawPoliceCruiser(ctx, pc, now, isSideScroll);
      if (pc.y < -60 || pc.y > height + 60 || pc.x < -60) {
        state.policeCars.splice(pIdx, 1);
      }
    }

    for (let i = state.apaches.length - 1; i >= 0; i--) {
      const heli = state.apaches[i];
      heli.rotor += 0.45;

      if (heli.crashing) {
        heli.y += 3.6;
        heli.x += heli.vx * 1.2;
        heli.spin += 0.26;
        if (Math.random() < 0.6) addSparks(heli.x, heli.y, '#94a3b8', 2);
        drawDetailedApacheHelicopter(ctx, heli, now);
        if (heli.y > height + 50) state.apaches.splice(i, 1);
        continue;
      }

      heli.x += heli.vx;
      if (heli.x < 56 || heli.x > width - 56) heli.vx *= -1;
      heli.y = (i === 0 ? 34 : 50) + Math.sin(now * 0.004 + i) * 3;

      if (now - heli.lastShotAt > 1700) {
        heli.lastShotAt = now;
        const ang = Math.atan2(py - heli.y, px - heli.x);
        state.enemyShots.push({
          x: heli.x,
          y: heli.y + 10,
          vx: Math.cos(ang) * 3.6,
          vy: Math.sin(ang) * 3.6,
          color: '#ef4444'
        });
      }

      drawDetailedApacheHelicopter(ctx, heli, now);
    }

    for (let s = state.enemyShots.length - 1; s >= 0; s--) {
      const shot = state.enemyShots[s];
      shot.x += shot.vx;
      shot.y += shot.vy;

      if (Math.hypot(shot.x - px, shot.y - py) < (now < state.domeUntil ? 36 : 20)) {
        if (now < state.domeUntil) {
          state.kineticEnergy = Math.min(100, state.kineticEnergy + 22);
          addSparks(shot.x, shot.y, '#fde047', 10);
        } else {
          addSparks(shot.x, shot.y, '#ef4444', 8);
        }
        state.enemyShots.splice(s, 1);
        continue;
      }

      ctx.save();
      ctx.fillStyle = shot.color || '#ef4444';
      ctx.beginPath();
      ctx.arc(shot.x, shot.y, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (shot.y > height + 20 || shot.x < 0 || shot.x > width) state.enemyShots.splice(s, 1);
    }

    drawKineticDomeAndWeapons(ctx, width, height, px, py, now);
    drawAndStepPopups(ctx);
    drawAndStepSparks(ctx);
  }

  function triggerWakanWingmanSalvo() {
    state.wakanWingmanTimer = 150;
    state.wakanShieldBroken = true;
    const reqRigs = getWakanRigsForWave(state.wakanWave);
    state.wakanRigsCleared += 1;
    awardPoints(220, 'WAKAN DRILL SHIELD BREACH', 12);

    if (state.wakanRigsCleared >= reqRigs) {
      announceBossIntro('wakan', state.wakanWave);
      state.wakanRigsCleared = 0;
      state.wakanShieldBroken = false;
      state.wakanWave = (state.wakanWave % CONFIG.wakan.totalWaves) + 1;
      const z = getWakanZoneForWave(state.wakanWave);
      state.wakanZoneIdx = z.zone - 1;
    } else {
      postComms(
        'WAKAN WINGMAN SUB',
        `Drill rig breached (${state.wakanRigsCleared}/${reqRigs}) on Wave ${state.wakanWave}/15—Marrow resonance & torpedoes active!`
      );
    }
  }

  function renderWakanLayer(ctx, width, height) {
    const zone = getWakanZoneForWave(state.wakanWave);
    const reqRigs = getWakanRigsForWave(state.wakanWave);
    const wingX = width * 0.18;
    const wingY = height * state.wakanWingmanY + Math.sin(state.helixPhase * 1.4) * 8;

    ctx.save();
    if (state.wakanWingmanTimer > 0) {
      state.wakanWingmanTimer--;
      ctx.strokeStyle = '#ffd54f';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(wingX + 24, wingY);
      ctx.lineTo(width * 0.72, height * 0.75);
      ctx.stroke();
    }

    ctx.fillStyle = '#80deea';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(
      `WAVE ${state.wakanWave}/15 • ${zone.depth} • RIGS ${state.wakanRigsCleared}/${reqRigs} • TORPS ${zone.wingmanTorps}`,
      14,
      height - 14
    );
    ctx.restore();
  }

  function renderSpaceBrawlerLayer(ctx, width, height, playerRect) {
    if (state.perspective !== 'side-scroll') return;
    if (Math.random() < 0.035 && state.orbs.length < 7) {
      state.orbs.push({
        type: Math.random() < 0.35 ? 'gold' : 'blue',
        x: width + 24,
        y: height * (0.2 + Math.random() * 0.62),
        r: 12,
        pulse: Math.random() * Math.PI * 2
      });
    }
    if (Math.random() < 0.025 && state.brawlerEnemies.length < 5) {
      state.brawlerEnemies.push({
        x: width + 36,
        y: height * (0.22 + Math.random() * 0.58),
        hp: 2 + Math.floor(state.fleetCycle * 0.5),
        isBoss: state.fleetCycle >= 5 && state.brawlerEnemies.length === 0
      });
    }

    const px = playerRect ? playerRect.x + playerRect.w * 0.5 : width * 0.25;
    const py = playerRect ? playerRect.y + playerRect.h * 0.5 : height * 0.6;

    for (let i = state.orbs.length - 1; i >= 0; i--) {
      const orb = state.orbs[i];
      const spec = CONFIG.detroit.orbs[orb.type] || CONFIG.detroit.orbs.blue;
      orb.x -= 4.0;
      ctx.save();
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
      ctx.fillStyle = spec.fill;
      ctx.fill();
      ctx.restore();

      if (Math.hypot(orb.x - px, orb.y - py) < orb.r + 24) {
        awardPoints(spec.pts, 'DEEP FLEET BRAWLER ORB', spec.ore);
        state.orbs.splice(i, 1);
      } else if (orb.x < -30) {
        state.orbs.splice(i, 1);
      }
    }

    for (let j = state.brawlerEnemies.length - 1; j >= 0; j--) {
      const en = state.brawlerEnemies[j];
      en.x -= en.isBoss ? 1.6 : 3.2;
      const rad = en.isBoss ? 24 : 15;
      ctx.save();
      ctx.fillStyle = en.isBoss ? '#f43f5e' : '#a855f7';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(en.x, en.y, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (en.x < -40) {
        state.brawlerEnemies.splice(j, 1);
      }
    }
  }

  function applyFleetBeamDamage(beamX, beamTopY, beamBotY, now) {
    if (now - state.lastFleetHitAt < 180) return;
    state.lastFleetHitAt = now;

    for (let i = state.brawlerEnemies.length - 1; i >= 0; i--) {
      const en = state.brawlerEnemies[i];
      if (Math.abs(en.x - beamX) < 34 && en.y >= beamTopY - 20 && en.y <= beamBotY) {
        en.hp = (en.hp || 2) - 2;
        addSparks(en.x, en.y, '#fde047', 10);
        if (en.hp <= 0) {
          state.brawlerEnemies.splice(i, 1);
          awardPoints(250, 'TRINITY BEAM HIT', 10);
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
          if (!e || typeof e !== 'object' || e.alive === false || e.destroyed === true) continue;
          const ex = typeof e.x === 'number' ? e.x : typeof e.cx === 'number' ? e.cx : null;
          const ey = typeof e.y === 'number' ? e.y : typeof e.cy === 'number' ? e.cy : null;
          if (ex === null || ey === null) continue;
          if (Math.abs(ex - beamX) < 42 && ey <= beamBotY && ey >= beamTopY - 24) {
            addSparks(ex, ey, '#fde047', 10);
            if (typeof e.hp === 'number') {
              e.hp -= 35;
              if (e.hp <= 0) {
                e.hp = 0;
                e.alive = false;
                e.destroyed = true;
                arr.splice(j, 1);
                awardPoints(350, 'FLEET BOSS / RAIDER DESTROYED', 15);
              }
            } else {
              e.alive = false;
              e.destroyed = true;
              arr.splice(j, 1);
              awardPoints(350, 'FLEET BOSS / RAIDER DESTROYED', 15);
            }
          }
        }
      }
    }
  }

  function resolveLiveFleetShips(shipPositions, w, h) {
    if (Array.isArray(shipPositions) && shipPositions.length >= 3) {
      return shipPositions.slice(0, 3).map(function (s) {
        return {
          x: Math.max(24, Math.min(w - 24, s.x + state.fleetBankOffsetPx)),
          y: s.y
        };
      });
    }

    const objs = [window.gameState, window.state, window.nexusState, window.RFLState];
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (!o || typeof o !== 'object') continue;
      for (const key of ['fleetShips', 'ships', 'squad', 'allies']) {
        const arr = o[key];
        if (Array.isArray(arr) && arr.length >= 3) {
          const pts = arr.slice(0, 3).map(function (s) {
            return {
              x: typeof s.x === 'number' ? s.x : w * 0.5,
              y: typeof s.y === 'number' ? s.y : h * 0.72
            };
          });
          if (pts.every(function (p) { return typeof p.x === 'number'; })) return pts;
        }
      }
    }

    return [
      { x: w * 0.34 + state.fleetBankOffsetPx, y: h * 0.74 },
      { x: w * 0.50 + state.fleetBankOffsetPx, y: h * 0.72 },
      { x: w * 0.66 + state.fleetBankOffsetPx, y: h * 0.74 }
    ];
  }

  function renderUnitedBloodlineBeam(ctx, shipPositions, width, height, now) {
    const ts = now || Date.now();
    if (ts >= state.trinityBeamUntil) return;

    const w = width || (ctx.canvas && ctx.canvas.width) || 360;
    const h = height || (ctx.canvas && ctx.canvas.height) || 260;

    let ships = resolveLiveFleetShips(shipPositions, w, h);
    ships = ships.slice().sort(function (a, b) { return a.x - b.x; });
    const mid = ships[1];

    state.helixPhase += 0.14;
    const pulse = 0.85 + 0.22 * Math.sin(state.helixPhase * 1.5);
    const x1 = mid.x;
    const y1 = mid.y - 18;
    const y2 = 24;
    const steps = 22;

    ctx.save();
    ships.forEach(function (sh, idx) {
      const r = (idx === 1 ? 24 : 19) * pulse;
      const g = ctx.createRadialGradient(sh.x, sh.y, 3, sh.x, sh.y, r);
      g.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
      g.addColorStop(0.6, 'rgba(251, 146, 60, 0.35)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(sh.x, sh.y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.strokeStyle = 'rgba(253, 224, 71, 0.95)';
    ctx.lineWidth = 5 * pulse;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1, y2);
    ctx.stroke();

    [-1, 1].forEach(function (strand) {
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const y = y1 + (y2 - y1) * t;
        const wave = Math.sin(state.helixPhase + s * 0.65) * 10 * strand * pulse;
        if (s === 0) ctx.moveTo(x1 + wave, y);
        else ctx.lineTo(x1 + wave, y);
      }
      ctx.strokeStyle = strand > 0 ? '#ffd54f' : '#ff80ab';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    });
    ctx.restore();

    applyFleetBeamDamage(x1, y2, y1, ts);
  }

  function triggerWomenTrinitySurge(durationMs) {
    state.trinityBeamUntil = Date.now() + (typeof durationMs === 'number' ? durationMs : 3600);
    state.lastFleetHitAt = 0;
  }

  function triggerAminaShipRescue() {
    if (state.aminaRescueCooldown > 0) return false;
    state.aminaRescueActive = true;
    state.aminaRescueTimer = 180;
    state.aminaRescueCooldown = 900;
    awardPoints(400, 'AMINA ZAZZAU FLEET RESCUE', 18);
    postComms(
      'AMINA ZAZZAU',
      'The Marrow holds us together, cousin! Star-Chart flagship locking tractor beam—extracting damaged ship and warping in a fresh hull!'
    );
    return true;
  }

  function renderAminaRescue(ctx, width, height) {
    if (!state.aminaRescueActive) return;
    state.aminaRescueTimer--;
    if (state.aminaRescueTimer <= 0) {
      state.aminaRescueActive = false;
      return;
    }

    const x = width * 0.24;
    const y = height * 0.56;
    ctx.save();
    const grad = ctx.createLinearGradient(x, 42, x, y);
    grad.addColorStop(0, 'rgba(0, 229, 255, 0.75)');
    grad.addColorStop(1, 'rgba(255, 213, 79, 0.14)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x - 18, 44);
    ctx.lineTo(x + 18, 44);
    ctx.lineTo(x + 48, y);
    ctx.lineTo(x - 48, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawRotatedSpaceSprite(ctx, img, x, y, w, h, vy, isSideScroll) {
    ctx.save();
    ctx.translate(x + w * 0.5, y + h * 0.5);
    if (isSideScroll) {
      const tilt = Math.max(-0.24, Math.min(0.24, (vy || 0) * 0.04));
      ctx.rotate(Math.PI / 2 + tilt);
    }
    ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
    ctx.restore();
  }

  function bindCampaignControlsOnce() {
    if (window._rflCampaignInputBound) return;
    window._rflCampaignInputBound = true;

    window.addEventListener('keydown', function (ev) {
      if (state.activeSector === 'detroit') {
        if (state.perspective === 'side-scroll') {
          if (ev.key === 'ArrowUp' || ev.key === 'w' || ev.key === 'W') {
            state.sideScrollLaneYRatio = Math.max(0.54, state.sideScrollLaneYRatio - 0.07);
          } else if (ev.key === 'ArrowDown' || ev.key === 's' || ev.key === 'S') {
            state.sideScrollLaneYRatio = Math.min(0.84, state.sideScrollLaneYRatio + 0.07);
          }
        } else if (typeof state.currentCarX === 'number') {
          if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') state.currentCarX = Math.max(48, state.currentCarX - 26);
          else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') state.currentCarX = Math.min(312, state.currentCarX + 26);
        }
      } else if (state.activeSector === 'fleet') {
        if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') {
          state.fleetBankOffsetPx = Math.max(-96, state.fleetBankOffsetPx - 24);
        } else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') {
          state.fleetBankOffsetPx = Math.min(96, state.fleetBankOffsetPx + 24);
        }
      }
    }, true);

    document.addEventListener('pointerdown', function (ev) {
      if (state.activeSector !== 'detroit' || state.perspective !== 'side-scroll') return;
      const c = document.getElementById('runnerCanvas') || document.querySelector('canvas');
      if (!c || ev.target !== c) return;
      const rect = c.getBoundingClientRect();
      const relY = (ev.clientY - rect.top) / Math.max(1, rect.height);
      if (relY >= 0.48 && relY <= 0.90) {
        state.sideScrollLaneYRatio = Math.max(0.54, Math.min(0.84, relY));
      }
    }, true);

    document.addEventListener('click', function (ev) {
      const btn = ev.target && ev.target.closest ? ev.target.closest('button,[role="button"],.btn') : null;
      if (!btn) return;
      const lbl = ((btn.textContent || '') + ' ' + (btn.id || '')).toLowerCase();

      if (state.activeSector === 'detroit') {
        if (state.perspective === 'side-scroll') {
          if (lbl.indexOf('steer left') !== -1 || lbl.indexOf('up') !== -1) {
            state.sideScrollLaneYRatio = Math.max(0.54, state.sideScrollLaneYRatio - 0.07);
          } else if (lbl.indexOf('steer right') !== -1 || lbl.indexOf('down') !== -1) {
            state.sideScrollLaneYRatio = Math.min(0.84, state.sideScrollLaneYRatio + 0.07);
          }
        } else {
          if (lbl.indexOf('steer left') !== -1 && typeof state.currentCarX === 'number') {
            state.currentCarX = Math.max(48, state.currentCarX - 26);
          } else if (lbl.indexOf('steer right') !== -1 && typeof state.currentCarX === 'number') {
            state.currentCarX = Math.min(312, state.currentCarX + 26);
          }
        }
        if (lbl.indexOf('shield') !== -1 || lbl.indexOf('dome') !== -1) {
          activateKineticDome(5500);
        }
        if (lbl.indexOf('fire') !== -1 || lbl.indexOf('missile') !== -1 || lbl.indexOf('seeker') !== -1 || lbl.indexOf('volt') !== -1 || lbl.indexOf('shockwave') !== -1) {
          fireKineticMissilesAndProjectiles();
        }
      }

      if (state.activeSector === 'fleet') {
        if (lbl.indexOf('bank left') !== -1) state.fleetBankOffsetPx = Math.max(-96, state.fleetBankOffsetPx - 24);
        else if (lbl.indexOf('bank right') !== -1) state.fleetBankOffsetPx = Math.min(96, state.fleetBankOffsetPx + 24);
        if (lbl.indexOf('3-ship surge') !== -1 || lbl.indexOf('companion surge') !== -1 || lbl.indexOf('trinity surge') !== -1 || lbl.indexOf('fire weapons') !== -1) {
          triggerWomenTrinitySurge(3600);
        }
      }
    }, true);
  }

  function updateAndRender(ctx, opts) {
    if (!state.enabled || !ctx) return;
    bindCampaignControlsOnce();

    const now = Date.now();
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;
    const o = opts || {};

    if (o.sector) state.activeSector = o.sector;
    if (typeof o.lap === 'number') state.detroitLap = Math.max(1, Math.min(CONFIG.detroit.totalLaps, o.lap));
    if (typeof o.cycle === 'number') state.fleetCycle = Math.max(1, Math.min(CONFIG.fleet.totalCycles, o.cycle));
    if (typeof o.wave === 'number') {
      state.wakanWave = Math.max(1, Math.min(CONFIG.wakan.totalWaves, o.wave));
      state.wakanZoneIdx = getWakanZoneForWave(state.wakanWave).zone - 1;
    }
    if (state.aminaRescueCooldown > 0) state.aminaRescueCooldown--;
    if (state.bannerTimer > 0) state.bannerTimer--;
    state.helixPhase += 0.06;

    if (state.activeSector === 'detroit') {
      checkSectorComms();
      renderDetroitLayer(ctx, width, height, o.playerRect, now);
    } else if (state.activeSector === 'wakan') {
      state.perspective = 'side-scroll';
      checkSectorComms();
      renderWakanLayer(ctx, width, height);
    } else if (state.activeSector === 'fleet') {
      state.perspective = state.fleetCycle >= CONFIG.fleet.sideScrollStartCycle ? 'side-scroll' : 'top-down';
      checkSectorComms();
      renderSpaceBrawlerLayer(ctx, width, height, o.playerRect);
      renderUnitedBloodlineBeam(ctx, o.shipPositions, width, height, now);
      renderAminaRescue(ctx, width, height);
      drawAndStepPopups(ctx);
      drawAndStepSparks(ctx);
    }

    const stageMode = getDetroitStageMode(state.detroitLap);
    ctx.save();
    ctx.fillStyle = 'rgba(10, 18, 32, 0.82)';
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(10, 10, 260, 26, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd54f';
    ctx.font = 'bold 11px monospace';
    const modeLabel =
      state.activeSector === 'fleet' && state.perspective === 'side-scroll'
        ? 'SIDE-BRAWLER FLEET'
        : state.activeSector === 'wakan'
          ? 'SIDE-SCROLL TRENCH'
          : now < state.ridingMotorcycleUntil
            ? '313 BIKE RIDE'
            : stageMode === 'sidescroll'
              ? 'SIDE-SCROLL FREEWAY'
              : stageMode === 'circle'
                ? 'GRAND CIRCUS LOOP'
                : stageMode === 'freeway'
                  ? 'I-75 FISHER FREEWAY'
                  : 'TOP-DOWN WOODWARD';
    const progressLabel =
      state.activeSector === 'detroit'
        ? `LAP ${state.detroitLap}/${CONFIG.detroit.totalLaps}`
        : state.activeSector === 'fleet'
          ? `CYCLE ${state.fleetCycle}/${CONFIG.fleet.totalCycles}`
          : `WAVE ${state.wakanWave}/${CONFIG.wakan.totalWaves}`;
    ctx.fillText(`${progressLabel} • ${modeLabel}`, 18, 27);

    if (state.bannerTimer > 0 && state.bannerText) {
      ctx.fillStyle = 'rgba(9, 13, 22, 0.88)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(10, 42, Math.min(width - 20, 340), 22, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 9.5px monospace';
      ctx.fillText(state.bannerText.slice(0, 62), 16, 56);
    }
    ctx.restore();
  }

  window.RFLCampaigns = {
    version: '2.11',
    config: CONFIG,
    comms: COMMS,
    bossIntros: BOSS_INTROS,
    state,
    updateAndRender,
    announceBossIntro,
    drawRotatedSpaceSprite,
    renderUnitedBloodlineBeam,
    triggerWomenTrinitySurge,
    activateKineticDome,
    fireKineticMissilesAndProjectiles,
    engageMotorcyclePickupMode,
    triggerAminaShipRescue,
    triggerWakanWingmanSalvo,
    triggerCycleRescueWithLisaShield,
    getWakanRigsForWave,
    getWakanZoneForWave,
    advanceWakanZone: function () {
      state.wakanWave = (state.wakanWave % CONFIG.wakan.totalWaves) + 1;
      const z = getWakanZoneForWave(state.wakanWave);
      state.wakanZoneIdx = z.zone - 1;
      state.wakanRigsCleared = 0;
      state.wakanShieldBroken = false;
      return z;
    },
    setSector: function (sector) {
      state.activeSector = sector;
      state.orbs = [];
      state.popups = [];
      state.apaches = [];
      state.enemyShots = [];
      state.droidCars = [];
      state.policeCars = [];
      state.brawlerEnemies = [];
    }
  };

  if (window.RFLBridge) {
    window.RFLBridge.campaigns = window.RFLCampaigns;
    if (typeof window.RFLBridge.linkModules === 'function') {
      window.RFLBridge.linkModules();
    }
  }
})();
