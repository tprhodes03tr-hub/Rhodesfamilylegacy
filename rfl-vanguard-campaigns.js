/**
 * rfl-vanguard-campaigns.js (v2.5 - Clean Fixes: Car-Aligned Shots, Ghost Motorcycle Silhouette,
 * Active-Only Fleet Trinity Beam, Middle-Ship Tracking & Wakan Cleanup)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded) return;
  window.RFLCampaignsLoaded = true;

  const CONFIG = {
    detroit: {
      totalLaps: 15,
      freewayStartLap: 2,
      sideScrollStartLap: 6,
      orbs: {
        gold:   { pts: 500, ore: 15, label: 'GOLD MARROW',   fill: '#ffd54f', glow: 'rgba(255, 213, 79, 0.75)',  core: '#fff8e1' },
        orange: { pts: 250, ore: 8,  label: 'ORANGE MARROW', fill: '#ff8a3d', glow: 'rgba(255, 138, 61, 0.75)',  core: '#fff3e0' },
        blue:   { pts: 150, ore: 5,  label: 'DEEP BLUE',     fill: '#2979ff', glow: 'rgba(41, 121, 255, 0.75)',  core: '#e3f2fd' }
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
      sideScrollStartCycle: 4
    }
  };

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
      { lap: 1,  speaker: 'MARCUS PRIME (313)', text: 'Pact in the Marrow pulse awake on Woodward! Every Gold, Orange & Blue ball on the street carries ancestral memory—I got your back, cousins!' },
      { lap: 2,  speaker: 'MARCUS PRIME (313)', text: 'Merging onto Fisher Freeway! Multi-lane highway opened—ghost motorcycle decoys & kinetic dome ready!' },
      { lap: 3,  speaker: 'MOTHER LUETTA',      text: 'Remember the Pact in the Marrow, Marcus: our bloodline was built to endure storms that try to scatter kin.' },
      { lap: 4,  speaker: 'WAKAN (TRENCH)',     text: 'Copy Marcus—trench sonar echoes the same Marrow rhythm. Apache choppers & red Syndicate cars closing in—watch your six!' },
      { lap: 6,  speaker: 'MARCUS PRIME (313)', text: 'LAP 6 FISHER FREEWAY SIDE-SCROLL! Open highway lanes—weave between traffic & Apaches and fire missiles!' },
      { lap: 9,  speaker: 'AMINA ZAZZAU',       text: 'The Golden Tree double helix binds every Vanguard line—keep pushing down Fisher Freeway!' },
      { lap: 12, speaker: 'MOTHER LUETTA',      text: 'Deep into the Fisher Freeway run—every cousin and ancestor rides with you into the final laps!' },
      { lap: 14, speaker: 'SYMBIOTIC PRIME',    text: 'One lap past this, Marcus—let the bloodline roar down the final mile!' }
    ],
    wakan: [
      { wave: 1,  speaker: 'WAKAN (SUB-1)',      text: '165m Continental Shelf: Beneath the surface lies the oldest Pact in the Marrow—assisting sub & torpedoes armed!' },
      { wave: 3,  speaker: 'MOTHER LUETTA',      text: 'The waters remember every hand that worked the soil and timber—listen to the depth, Wakan.' },
      { wave: 4,  speaker: 'MARCUS PRIME (313)', text: '420m Abyssal Rift reached! Four drill rigs guarding sunken Syndicate relays—keep cracking those shields!' },
      { wave: 7,  speaker: 'NNAMDI PRIME',       text: '890m Tectonox Core: Five drill rigs & ancient resonance vents! The Marrow runs hottest where the earth breathes.' },
      { wave: 10, speaker: 'SYMBIOTIC PRIME',    text: '1,550m Hadal Marrow Trench: Six heavy rigs in the dark—ancestral memory lights the path when instruments fail.' },
      { wave: 13, speaker: 'MOTHER LUETTA',      text: '2,400m Sovereign Abyssal Vault: Up to 8 drill rigs & deep trench leviathans—the full Marrow vault is before you!' }
    ],
    fleet: [
      { cycle: 1, speaker: 'NNAMDI PRIME',      text: 'Three-ship Vanguard wing formed! Trigger 3-Ship Surge to fire the Golden Tree & double-helix beam from the middle ship!' },
      { cycle: 2, speaker: 'SYMBIOTIC PRIME',   text: 'Syndicate raiders on the flank—our bloodline is an unbroken chain from the deep earth to the stars!' },
      { cycle: 4, speaker: 'AMINA ZAZZAU',      text: 'VECTOR SHIFT: Squadron converted into SIDE-BRAWLER Space Odyssey! Extra Marrow orbs & heavy bosses ahead!' },
      { cycle: 5, speaker: 'MOTHER LUETTA',     text: 'Final cycle! Every name, every river, every cousin in the Marrow stands in this beam!' }
    ]
  };

  const BOSS_INTROS = {
    detroit: [
      { lap: 5,  speaker: 'BOSS INTRO • CHRONO-LOCK',    text: 'CHRONO-LOCK warps onto Woodward! "Your timeline ends in gridlock, Marcus Prime!"' },
      { lap: 10, speaker: 'BOSS INTRO • MAGMA-WEAVER',   text: 'MAGMA-WEAVER tears open the Fisher Freeway! "Molten asphalt & Syndicate gunships—burn through the heat!"' },
      { lap: 15, speaker: 'BOSS INTRO • DREAD HARMONIC', text: 'DREAD HARMONIC enters for the 15th-lap finale! "No static breaks the Marrow—unleash the full 313 overdrive!"' }
    ],
    wakan: {
      1:  'SHELF WARDEN blocks the upper rig line! "No trespasser breaches the Continental Shelf!"',
      2:  'SONAR CRUSHER pulses deep mines! "Every ping reveals your hull in the dark!"',
      3:  'TIDAL DREDGER churns the shelf floor! "Crushing sunken hulls before you reach the rift!"',
      4:  'RIFT STALKER emerges from the Abyssal Rift! "The rift swallows unshielded subs!"',
      5:  'PRESSURE MAW locks onto your ballast! "Feel the crushing weight of the deep!"',
      6:  'ABYSSAL GOLIATH fortifies the 4-rig trench! "Four rigs stand between you and the core!"',
      7:  'TECTONOX IRONCLAD guards the thermal vents! "Five rigs burning—only the Marrow withstands this heat!"',
      8:  'MAGMA VENT TITAN erupts from Tectonox Core! "Volcanic pressure rising—strike the core!"',
      9:  'CHRONO-LOCK distorts the trench current! "Time slows in the abyss, Wakan—hold your line!"',
      10: 'HADAL REAPER stalks the 1,550m trench! "Six rigs deep—where light dies, the Pact endures!"',
      11: 'MARROW SCOURGE challenges the bloodline! "Surrender the Marrow resonance to the Syndicate!"',
      12: 'DREAD HARMONIC echoes through the trench! "Sonic shockwaves shattering the deep!"',
      13: 'MAGMA-WEAVER Leviathan rises in the vault! "Eight heavy rigs & molten fury in the dark!"',
      14: 'ABYSSAL SOVEREIGN commands the final trench wall! "None pass the Sovereign guard!"',
      15: 'GRAND MARROW LEVIATHAN awakens at 2,400m! "Final wave—the ancient Leviathan of the Marrow stands in your path!"'
    },
    fleet: {
      1: 'CHRONO-LOCK Flagship locks onto the orbital lane! "Your Vanguard formation cannot outrun time!"',
      2: 'PRISM-GHOST splits across the star-chart! "Strike the true hull before the mirage closes in!"',
      3: 'APEX VOLT FLEET charges orbital arc-cannons! "High-voltage barrage across the fleet!"',
      4: 'SIDE-BRAWLER WARDEN intercepts the horizontal shift! "Deep-space brawler engagement—collect the orbs & break the line!"',
      5: 'DREAD HARMONIC & CHRONO-LOCK Vanguard lead the final assault! "United Women\'s Bloodline Beam—fire at will!"'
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
    holoDecoysActive: true,
    lisaShieldActive: true,
    cycleRescueActive: false,
    cycleRescueTimer: 0,
    wakanWave: 1,
    wakanZoneIdx: 0,
    wakanRigsCleared: 0,
    wakanShieldBroken: false,
    wakanWingmanY: 0.65,
    wakanWingmanTimer: 0,
    fleetCycle: 1,
    fleetBossesCleared: 0,
    trinityBeamUntil: 0,
    lastFleetHitAt: 0,
    aminaRescueActive: false,
    aminaRescueTimer: 0,
    aminaRescueCooldown: 0,
    orbs: [],
    apaches: [],
    droidCars: [],
    brawlerEnemies: [],
    domeUntil: 0,
    kineticEnergy: 35,
    missiles: [],
    projectiles: [],
    sparks: [],
    helixPhase: 0,
    lastCommsKey: '',
    lastBossKey: '',
    bannerText: '',
    bannerTimer: 0
  };

  function awardPoints(pts, reason, oreBonus) {
    const safePts = Number(pts || 0);
    const safeOre = Number(oreBonus || Math.max(1, Math.round(safePts / 40)));
    try {
      if (window.RFLBridge && typeof window.RFLBridge.syncWallet === 'function') {
        window.RFLBridge.syncWallet(safePts, safeOre, safePts);
        return;
      }
      if (window.RFLBridge && typeof window.RFLBridge.addPoints === 'function') {
        window.RFLBridge.addPoints(safePts, reason);
        return;
      }
      if (typeof window.addLegacyPoints === 'function') {
        window.addLegacyPoints(safePts);
      }
    } catch (_) {}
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

  // Track live car position from game state/DOM so shots always fire from the actual car
  function resolveLiveCarPosition(width, height, playerRect) {
    const isSide = state.perspective === 'side-scroll';
    let px = typeof state.currentCarX === 'number' ? state.currentCarX : (isSide ? width * 0.24 : width * 0.5);
    let py = typeof state.currentCarY === 'number' ? state.currentCarY : (isSide ? height * state.sideScrollLaneYRatio : height * 0.78);

    if (playerRect && typeof playerRect.x === 'number' && typeof playerRect.w === 'number') {
      const candX = playerRect.x + playerRect.w * 0.5;
      const candY = typeof playerRect.y === 'number' && typeof playerRect.h === 'number'
        ? playerRect.y + playerRect.h * 0.5
        : py;
      if (candX > 10 && candX < width - 10) px = candX;
      if (candY > 10 && candY < height - 10) py = candY;
    }

    const objs = [window.gameState, window.state, window.nexusState, window.RFLState];
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (!o || typeof o !== 'object') continue;
      if (typeof o.playerX === 'number' && o.playerX > 10 && o.playerX < width - 10) px = o.playerX;
      if (typeof o.carX === 'number' && o.carX > 10 && o.carX < width - 10) px = o.carX;
      if (o.player && typeof o.player.x === 'number' && o.player.x > 10 && o.player.x < width - 10) px = o.player.x;
      if (o.car && typeof o.car.x === 'number' && o.car.x > 10 && o.car.x < width - 10) px = o.car.x;
    }

    state.currentCarX = px;
    state.currentCarY = py;
    return { x: px, y: py };
  }

  // Faded shadow-ghost motorcycle silhouette (wheels, angled fork, seat/tank, rider, no box)
  function drawGhostMotorcycleSilhouette(ctx, x, y, now, sideSign) {
    const alpha = 0.36 + 0.08 * Math.sin(now * 0.016 + (sideSign < 0 ? 0 : 1.5));
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = '#7dd3fc';
    ctx.fillStyle = 'rgba(125, 211, 252, 0.10)';
    ctx.lineWidth = 1.4;

    // Front & rear tires
    ctx.beginPath();
    ctx.arc(0, -11, 3.6, 0, Math.PI * 2);
    ctx.arc(0, 11, 3.6, 0, Math.PI * 2);
    ctx.stroke();

    // Angled front forks & rear swingarm
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(0, -5);
    ctx.moveTo(0, 11);
    ctx.lineTo(0, 4);
    ctx.stroke();

    // Fuel tank & seat spine
    ctx.beginPath();
    ctx.moveTo(-2.5, -5);
    ctx.lineTo(2.5, -5);
    ctx.lineTo(3, 4);
    ctx.lineTo(-3, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Handlebars & rider helmet/shoulders silhouette
    ctx.beginPath();
    ctx.moveTo(-7, -5);
    ctx.lineTo(7, -5);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -1.5, 3.0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-5.5, 2.5);
    ctx.lineTo(5.5, 2.5);
    ctx.stroke();

    ctx.restore();
  }

  function activateKineticDome(durationMs) {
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
      targets.push({ kind: 'apache', ref: heli, x: heli.x, y: heli.y });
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
    const domeActive = now < state.domeUntil;
    if (domeActive) {
      const pulse = 0.92 + 0.08 * Math.sin(now * 0.022);
      ctx.save();
      ctx.strokeStyle = state.kineticEnergy >= 35 ? '#fde047' : '#38bdf8';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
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
        if (idx !== -1) {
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
        if (Math.hypot(m.x - heli.x, m.y - heli.y) < 24) {
          heli.hp = (heli.hp || 2) - m.dmg;
          addSparks(heli.x, heli.y, '#fde047', 10);
          if (heli.hp <= 0) {
            state.apaches.splice(a, 1);
            awardPoints(350, 'APACHE SHOT DOWN', 15);
          }
          hit = true;
          break;
        }
      }
      if (!hit) {
        for (let c = state.droidCars.length - 1; c >= 0; c--) {
          const car = state.droidCars[c];
          if (Math.hypot(m.x - car.x, m.y - car.y) < 24) {
            car.hp = (car.hp || 2) - m.dmg;
            addSparks(car.x, car.y, '#fb923c', 10);
            if (car.hp <= 0) {
              state.droidCars.splice(c, 1);
              awardPoints(200, 'SYNDICATE CAR DESTROYED', 8);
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
        if (Math.hypot(p.x - heli.x, p.y - heli.y) < 22) {
          heli.hp = (heli.hp || 2) - p.dmg;
          addSparks(heli.x, heli.y, '#38bdf8', 8);
          if (heli.hp <= 0) {
            state.apaches.splice(a, 1);
            awardPoints(350, 'APACHE SHOT DOWN', 15);
          }
          hitP = true;
          break;
        }
      }
      if (!hitP) {
        for (let c = state.droidCars.length - 1; c >= 0; c--) {
          const car = state.droidCars[c];
          if (Math.hypot(p.x - car.x, p.y - car.y) < 22) {
            car.hp = (car.hp || 2) - p.dmg;
            addSparks(car.x, car.y, '#38bdf8', 8);
            if (car.hp <= 0) {
              state.droidCars.splice(c, 1);
              awardPoints(200, 'SYNDICATE CAR DESTROYED', 8);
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
    const type = r < 0.25 ? 'gold' : (r < 0.75 ? 'orange' : 'blue');
    const laneX = width * (0.28 + Math.floor(Math.random() * 3) * 0.22);
    const sideY = height * (0.54 + Math.floor(Math.random() * 3) * 0.11);
    state.orbs.push({
      type,
      x: state.perspective === 'top-down' ? laneX : width + 28,
      y: state.perspective === 'top-down' ? -24 : sideY,
      r: type === 'gold' ? 10 : 8,
      pulse: Math.random() * Math.PI * 2
    });
  }

  function spawnDetroitEnemy(width, height) {
    if (Math.random() < 0.5) {
      state.apaches.push({
        x: state.perspective === 'top-down' ? width * (0.25 + Math.random() * 0.5) : width + 48,
        y: state.perspective === 'top-down' ? 28 : height * (0.22 + Math.random() * 0.22),
        hp: 2,
        rotor: 0
      });
    } else {
      state.droidCars.push({
        x: state.perspective === 'top-down' ? width * (0.28 + Math.floor(Math.random() * 3) * 0.22) : width + 48,
        y: state.perspective === 'top-down' ? -44 : height * (0.56 + Math.floor(Math.random() * 2) * 0.14),
        hp: 2
      });
    }
  }

  function triggerCycleRescueWithLisaShield() {
    state.cycleRescueActive = true;
    state.cycleRescueTimer = 180;
    state.lisaShieldActive = true;
    state.holoDecoysActive = true;
    activateKineticDome(5500);
    state.apaches = [];
    awardPoints(450, 'VOLT CYCLE RESCUE & NANOBOT REBUILD', 20);
    postComms(
      'VOLT CYCLE (MARROW RESCUE)',
      'Zokito could not reach in time—Volt Cycle picked Marcus up while 313 blast clears raiders & nanobots rebuild with kinetic dome!'
    );
  }

  function renderDetroitLayer(ctx, width, height, playerRect, now) {
    const isFreeway = state.detroitLap >= CONFIG.detroit.freewayStartLap;
    const isSideScroll = state.perspective === 'side-scroll';

    if (isSideScroll) {
      const roadTop = height * 0.44;
      const roadBot = height * 0.86;
      const scrollX = (now * 0.42) % 120;

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(0, roadTop, width, roadBot - roadTop);

      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, roadTop);
      ctx.lineTo(width, roadTop);
      ctx.moveTo(0, roadBot);
      ctx.lineTo(width, roadBot);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([18, 18]);
      ctx.lineDashOffset = scrollX;
      ctx.beginPath();
      ctx.moveTo(0, (roadTop + roadBot) * 0.5);
      ctx.lineTo(width, (roadTop + roadBot) * 0.5);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#065f46';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(width * 0.5 - 105, roadTop - 24, 210, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 8.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('FISHER FREEWAY • SIDE-SCROLL RUN', width * 0.5, roadTop - 12);
      ctx.restore();
    } else if (isFreeway) {
      ctx.save();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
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
    }

    if (Math.random() < 0.022 && state.orbs.length < 3) spawnDetroitOrb(width, height);
    if (Math.random() < 0.026 && (state.apaches.length + state.droidCars.length) < 5) spawnDetroitEnemy(width, height);

    const carPos = resolveLiveCarPosition(width, height, playerRect);
    const px = carPos.x;
    const py = carPos.y;

    if (isSideScroll) {
      ctx.save();
      ctx.translate(px, py);
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-22, -10, 44, 20, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(4, -6, 10, 12);
      ctx.restore();
    }

    if (state.holoDecoysActive || state.cycleRescueActive) {
      const scoutX = isSideScroll ? Math.max(36, px + 44) : Math.max(46, Math.min(width - 46, px + Math.sin(state.helixPhase * 1.4) * 18));
      const scoutY = isSideScroll ? py : Math.max(54, py - 66);
      [-1, 1].forEach(function (side) {
        const hx = isSideScroll ? scoutX : Math.max(34, Math.min(width - 34, scoutX + side * 48));
        const hy = isSideScroll ? Math.max(height * 0.48, Math.min(height * 0.82, scoutY + side * 26)) : scoutY;
        drawGhostMotorcycleSilhouette(ctx, hx, hy, now, side);
      });
    }

    if (state.cycleRescueTimer > 0) {
      state.cycleRescueTimer--;
      if (state.cycleRescueTimer <= 0) state.cycleRescueActive = false;
    }

    for (let i = state.orbs.length - 1; i >= 0; i--) {
      const orb = state.orbs[i];
      const spec = CONFIG.detroit.orbs[orb.type];
      orb.pulse += 0.12;
      if (!isSideScroll) orb.y += 3.5;
      else orb.x -= 4.6;

      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
      ctx.beginPath();
      ctx.ellipse(orb.x, orb.y + 3.5, orb.r * 1.05, orb.r * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
      ctx.fillStyle = spec.fill;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(orb.x - 2.5, orb.y - 2.5, orb.r * 0.34, 0, Math.PI * 2);
      ctx.fillStyle = spec.core;
      ctx.fill();
      ctx.restore();

      const dx = orb.x - px;
      const dy = orb.y - py;
      if (Math.hypot(dx, dy) < orb.r + 24) {
        awardPoints(spec.pts, spec.label, spec.ore);
        state.orbs.splice(i, 1);
        continue;
      }
      if (orb.y > height + 40 || orb.x < -40) state.orbs.splice(i, 1);
    }

    for (let i = state.droidCars.length - 1; i >= 0; i--) {
      const car = state.droidCars[i];
      if (!isSideScroll) car.y += 4.2;
      else car.x -= 5.2;

      ctx.save();
      ctx.translate(car.x, car.y);
      if (isSideScroll) ctx.rotate(-Math.PI / 2);

      ctx.fillStyle = '#111';
      ctx.fillRect(-15, -14, 5, 9);
      ctx.fillRect(10, -14, 5, 9);
      ctx.fillRect(-15, 6, 5, 9);
      ctx.fillRect(10, 6, 5, 9);

      ctx.fillStyle = '#d50000';
      ctx.beginPath();
      ctx.roundRect(-12, -20, 24, 40, 6);
      ctx.fill();

      ctx.fillStyle = '#263238';
      ctx.fillRect(-9, -8, 18, 10);
      ctx.fillStyle = '#ff5252';
      ctx.fillRect(-9, 17, 5, 3);
      ctx.fillRect(4, 17, 5, 3);
      ctx.restore();

      if (Math.hypot(car.x - px, car.y - py) < 28 && now < state.domeUntil) {
        state.kineticEnergy = Math.min(100, state.kineticEnergy + 20);
        addSparks(car.x, car.y, '#fde047', 8);
        state.droidCars.splice(i, 1);
        continue;
      }

      if (car.y > height + 50 || car.x < -50) state.droidCars.splice(i, 1);
    }

    for (let i = state.apaches.length - 1; i >= 0; i--) {
      const heli = state.apaches[i];
      heli.rotor += 0.45;
      if (!isSideScroll) {
        heli.x += Math.sin(now * 0.003 + i) * 1.4;
        heli.y = 28 + i * 8;
      } else {
        heli.x -= 3.8;
        heli.y += Math.sin(now * 0.004 + i) * 0.8;
      }

      ctx.save();
      ctx.translate(heli.x, heli.y);
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(-4, -22, 8, 14);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.ellipse(0, 2, 11, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#991b1b';
      ctx.fillRect(-20, -2, 40, 5);
      ctx.fillStyle = '#ff3d00';
      ctx.fillRect(-19, 3, 4, 5);
      ctx.fillRect(15, 3, 4, 5);

      const span = Math.cos(heli.rotor) * 26;
      ctx.strokeStyle = 'rgba(255, 213, 79, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-span, 0);
      ctx.lineTo(span, 0);
      ctx.stroke();
      ctx.restore();

      if (heli.y > height + 60 || heli.x < -60) state.apaches.splice(i, 1);
    }

    drawKineticDomeAndWeapons(ctx, width, height, px, py, now);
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

  // Clean Wakan trench rendering without extra idle sub or stray blue beacon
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

  function applyFleetBeamDamage(beamX, beamTopY, beamBotY, width, height, now) {
    if (now - state.lastFleetHitAt < 180) return;
    state.lastFleetHitAt = now;

    // Damage enemies in state.brawlerEnemies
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

    // Damage enemy objects in known game state arrays when aligned under the beam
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
          if (Math.abs(ex - beamX) < 36 && ey <= beamBotY && ey >= beamTopY - 24) {
            addSparks(ex, ey, '#fde047', 10);
            if (typeof e.hp === 'number') {
              e.hp -= 25;
              if (e.hp <= 0) {
                e.hp = 0;
                e.alive = false;
                e.destroyed = true;
                arr.splice(j, 1);
                awardPoints(300, 'FLEET RAIDER DESTROYED', 12);
              }
            } else {
              e.alive = false;
              e.destroyed = true;
              arr.splice(j, 1);
              awardPoints(300, 'FLEET RAIDER DESTROYED', 12);
            }
          }
        }
      }
    }
  }

  // Only renders when triggered; anchored to the live middle ship (no stationary center dots)
  function renderUnitedBloodlineBeam(ctx, shipPositions, width, height, now) {
    const ts = now || Date.now();
    if (ts >= state.trinityBeamUntil) return;

    const w = width || (ctx.canvas && ctx.canvas.width) || 360;
    const h = height || (ctx.canvas && ctx.canvas.height) || 260;

    let ships = Array.isArray(shipPositions) && shipPositions.length >= 3
      ? shipPositions.slice(0, 3)
      : [
          { x: w * 0.34, y: h * 0.74 },
          { x: w * 0.50, y: h * 0.72 },
          { x: w * 0.66, y: h * 0.74 }
        ];

    // Sort left-to-right so index 1 is always the live middle ship
    ships = ships.slice().sort(function (a, b) { return a.x - b.x; });
    const mid = ships[1];

    state.helixPhase += 0.14;
    const pulse = 0.85 + 0.22 * Math.sin(state.helixPhase * 1.5);
    const x1 = mid.x;
    const y1 = mid.y - 18;
    const y2 = 24;
    const steps = 22;

    ctx.save();
    // Pulsating aura on each of the 3 ships as they move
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

    // Golden Tree & Double-Helix beam firing upward from live middle ship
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

    applyFleetBeamDamage(x1, y2, y1, w, h, ts);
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

    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.moveTo(x + 34, 40);
    ctx.lineTo(x - 28, 25);
    ctx.lineTo(x - 18, 40);
    ctx.lineTo(x - 28, 55);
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
            state.sideScrollLaneYRatio = Math.max(0.50, state.sideScrollLaneYRatio - 0.06);
          } else if (ev.key === 'ArrowDown' || ev.key === 's' || ev.key === 'S') {
            state.sideScrollLaneYRatio = Math.min(0.80, state.sideScrollLaneYRatio + 0.06);
          }
        } else if (typeof state.currentCarX === 'number') {
          if (ev.key === 'ArrowLeft' || ev.key === 'a' || ev.key === 'A') state.currentCarX = Math.max(48, state.currentCarX - 24);
          else if (ev.key === 'ArrowRight' || ev.key === 'd' || ev.key === 'D') state.currentCarX = Math.min(312, state.currentCarX + 24);
        }
      }
    }, true);

    document.addEventListener('click', function (ev) {
      const btn = ev.target && ev.target.closest ? ev.target.closest('button,[role="button"],.btn') : null;
      if (!btn) return;
      const lbl = ((btn.textContent || '') + ' ' + (btn.id || '')).toLowerCase();

      if (state.activeSector === 'detroit') {
        if (lbl.indexOf('steer left') !== -1 && typeof state.currentCarX === 'number') {
          state.currentCarX = Math.max(48, state.currentCarX - 24);
        } else if (lbl.indexOf('steer right') !== -1 && typeof state.currentCarX === 'number') {
          state.currentCarX = Math.min(312, state.currentCarX + 24);
        }
        if (lbl.indexOf('shield') !== -1 || lbl.indexOf('dome') !== -1) {
          activateKineticDome(5500);
        }
        if (lbl.indexOf('fire') !== -1 || lbl.indexOf('missile') !== -1 || lbl.indexOf('seeker') !== -1 || lbl.indexOf('volt') !== -1 || lbl.indexOf('shockwave') !== -1) {
          fireKineticMissilesAndProjectiles();
        }
      }

      if (lbl.indexOf('3-ship surge') !== -1 || lbl.indexOf('companion surge') !== -1 || lbl.indexOf('trinity surge') !== -1 || lbl.indexOf('women') !== -1) {
        triggerWomenTrinitySurge(3600);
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
      state.perspective = state.detroitLap >= CONFIG.detroit.sideScrollStartLap ? 'side-scroll' : 'top-down';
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
      drawAndStepSparks(ctx);
    }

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
          : state.perspective === 'side-scroll'
            ? 'SIDE-SCROLL FREEWAY'
            : 'TOP-DOWN GRID';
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
    version: '2.5',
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
      state.apaches = [];
      state.droidCars = [];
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
