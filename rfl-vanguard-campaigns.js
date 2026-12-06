/**
 * rfl-vanguard-campaigns.js (v2.2 - Deep Lore, Boss Intros & Campaign Layer)
 * Houses:
 *  1. Detroit '313 Grid -> Fisher Freeway (15-Lap Pursuit -> Side-Scroll Run, Gold/Orange/Blue Marrow Orbs,
 *     Left/Right 3D Motorcycle Hologram Decoys, Cycle Rescue + Nanobot Rebuild with Lisa's Shield,
 *     Red Chasing Droid Cars, Apache War Helicopters, Deep Lore & Boss Intros)
 *  2. Wakan Trench (15-Wave / 5-Zone Abyssal Campaign scaling 3 -> 8 Drill Rigs, Assisting Sub Wingman,
 *     Drill-Shield Breaker, Deeper Marrow Trench Lore & Boss Intros)
 *  3. Vanguard Fleet (5-Cycle Top-Down -> Side-Brawler Space Odyssey Transition, Extra Orbs & Bosses,
 *     United Golden Tree / Double-Helix Women's Bloodline Beam, Amina Zazzau Rescue & Boss Intros)
 *  4. Cross-Sector Cousin Synergy & Direct Wallet Bridge Hook (syncWallet / rfl_legacy_save_v1)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded) return;
  window.RFLCampaignsLoaded = true;

  const CONFIG = {
    detroit: {
      totalLaps: 15,
      freewayStartLap: 6,
      sideScrollStartLap: 11,
      orbs: {
        gold:   { pts: 500, ore: 15, label: 'GOLD MARROW',   fill: '#ffd54f', glow: 'rgba(255, 213, 79, 0.85)',  core: '#fff8e1' },
        orange: { pts: 250, ore: 8,  label: 'ORANGE MARROW', fill: '#ff8a3d', glow: 'rgba(255, 138, 61, 0.85)',  core: '#fff3e0' },
        blue:   { pts: 150, ore: 5,  label: 'DEEP BLUE',     fill: '#2979ff', glow: 'rgba(41, 121, 255, 0.85)',  core: '#e3f2fd' }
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

  // --- DEEPER ANCESTRAL VANGUARD & PACT IN THE MARROW LORE CALLOUTS ---
  const COMMS = {
    detroit: [
      { lap: 1,  speaker: 'MARCUS PRIME (313)', text: 'Pact in the Marrow pulse awake on Woodward! Every Gold, Orange & Blue orb carries ancestral memory—I got your back, cousins!' },
      { lap: 3,  speaker: 'MOTHER LUETTA',      text: 'Remember the Pact in the Marrow, Marcus: our bloodline was built to endure storms that try to scatter kin.' },
      { lap: 4,  speaker: 'WAKAN (TRENCH)',     text: 'Copy Marcus—trench sonar echoes the same Marrow rhythm. Apache choppers & red Syndicate cars closing in—watch your six!' },
      { lap: 6,  speaker: 'MARCUS PRIME (313)', text: 'Merging onto I-75 Fisher Freeway! Five lanes open up—Volt Cycle 3D holograms fanning left & right!' },
      { lap: 8,  speaker: 'AMINA ZAZZAU',       text: 'The Golden Tree double helix binds every Vanguard line—ride those five lanes and stack that Marrow charge!' },
      { lap: 11, speaker: 'MOTHER LUETTA',      text: 'VECTOR SHIFT: Side-scrolling corridor locked! The Marrow calls every cousin forward into the final stretch!' },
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
      { cycle: 1, speaker: 'NNAMDI PRIME',      text: 'Three-ship Vanguard wing formed! Golden Tree & double-helix bloodline beam carrying the Pact in the Marrow into orbit!' },
      { cycle: 2, speaker: 'SYMBIOTIC PRIME',   text: 'Syndicate raiders on the flank—our bloodline is an unbroken chain from the deep earth to the stars!' },
      { cycle: 4, speaker: 'AMINA ZAZZAU',      text: 'VECTOR SHIFT: Squadron converted into SIDE-BRAWLER Space Odyssey! Extra Marrow orbs & heavy bosses ahead!' },
      { cycle: 5, speaker: 'MOTHER LUETTA',     text: 'Final cycle! Every name, every river, every cousin in the Marrow stands in this beam!' }
    ]
  };

  // --- DEDICATED BOSS INTRO LINES BY SECTOR / WAVE / CYCLE ---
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
    activeSector: 'detroit',      // 'detroit' | 'wakan' | 'fleet'
    perspective: 'top-down',      // 'top-down' | 'side-scroll'
    detroitLap: 1,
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
    aminaRescueActive: false,
    aminaRescueTimer: 0,
    aminaRescueCooldown: 0,
    orbs: [],
    apaches: [],
    droidCars: [],
    brawlerEnemies: [],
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

  // --- DETROIT '313 GRID: GOLD, ORANGE & DEEP BLUE MARROW ORBS + HOLO-CYCLE + RESCUE + APACHES + RED CARS ---
  function spawnDetroitOrb(width, height) {
    const r = Math.random();
    const type = r < 0.22 ? 'gold' : (r < 0.62 ? 'orange' : 'blue');
    const laneX = width * (0.22 + Math.floor(Math.random() * 4) * 0.18);
    state.orbs.push({
      type,
      x: state.perspective === 'top-down' ? laneX : width + 28,
      y: state.perspective === 'top-down' ? -24 : height * (0.24 + Math.random() * 0.56),
      r: type === 'gold' ? 13 : 11,
      pulse: Math.random() * Math.PI * 2
    });
  }

  function spawnDetroitEnemy(width, height) {
    if (Math.random() < 0.5) {
      state.apaches.push({
        x: state.perspective === 'top-down' ? width * (0.2 + Math.random() * 0.6) : width + 48,
        y: state.perspective === 'top-down' ? -40 : height * (0.16 + Math.random() * 0.34),
        rotor: 0
      });
    } else {
      state.droidCars.push({
        x: state.perspective === 'top-down' ? width * (0.22 + Math.floor(Math.random() * 4) * 0.18) : width + 48,
        y: state.perspective === 'top-down' ? -44 : height * (0.56 + Math.random() * 0.24)
      });
    }
  }

  function triggerCycleRescueWithLisaShield() {
    state.cycleRescueActive = true;
    state.cycleRescueTimer = 180;
    state.lisaShieldActive = true;
    state.holoDecoysActive = true;
    state.apaches = [];
    awardPoints(450, 'VOLT CYCLE RESCUE & NANOBOT REBUILD', 20);
    postComms(
      'VOLT CYCLE (MARROW RESCUE)',
      'Zokito could not reach in time—Volt Cycle picked Marcus up while 313 blast clears raiders & nanobots rebuild with Lisa\'s shield!'
    );
  }

  function renderDetroitLayer(ctx, width, height, playerRect) {
    if (Math.random() < 0.04 && state.orbs.length < 8) spawnDetroitOrb(width, height);
    if (Math.random() < 0.030 && (state.apaches.length + state.droidCars.length) < 6) spawnDetroitEnemy(width, height);

    const px = playerRect ? playerRect.x + playerRect.w * 0.5 : width * 0.5;
    const py = playerRect ? playerRect.y + playerRect.h * 0.5 : height * 0.78;

    if (state.lisaShieldActive) {
      ctx.save();
      ctx.strokeStyle = 'rgba(216, 180, 254, 0.85)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(px, py, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (state.holoDecoysActive || state.cycleRescueActive) {
      const scoutX = Math.max(46, Math.min(width - 46, px + Math.sin(state.helixPhase * 1.4) * 26));
      const scoutY = Math.max(48, py - 74);
      [-1, 1].forEach(function (side) {
        const hx = Math.max(26, Math.min(width - 26, scoutX + side * 56));
        ctx.save();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.42)';
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(hx - 8, scoutY - 15, 16, 30, 4);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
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
      if (state.perspective === 'top-down') orb.y += 3.5;
      else orb.x -= 4.3;

      ctx.save();
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r + 4 + Math.sin(orb.pulse) * 2.5, 0, Math.PI * 2);
      ctx.fillStyle = spec.glow;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
      ctx.fillStyle = spec.fill;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(orb.x - 3, orb.y - 3, orb.r * 0.36, 0, Math.PI * 2);
      ctx.fillStyle = spec.core;
      ctx.fill();
      ctx.restore();

      const dx = orb.x - px;
      const dy = orb.y - py;
      if (Math.hypot(dx, dy) < orb.r + 26) {
        awardPoints(spec.pts, spec.label, spec.ore);
        state.orbs.splice(i, 1);
        continue;
      }
      if (orb.y > height + 40 || orb.x < -40) state.orbs.splice(i, 1);
    }

    for (let i = state.droidCars.length - 1; i >= 0; i--) {
      const car = state.droidCars[i];
      if (state.perspective === 'top-down') car.y += 4.4;
      else car.x -= 5.1;

      ctx.save();
      ctx.translate(car.x, car.y);
      if (state.perspective === 'side-scroll') ctx.rotate(-Math.PI / 2);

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

      if (car.y > height + 50 || car.x < -50) state.droidCars.splice(i, 1);
    }

    for (let i = state.apaches.length - 1; i >= 0; i--) {
      const heli = state.apaches[i];
      heli.rotor += 0.45;
      if (state.perspective === 'top-down') heli.y += 3.2;
      else heli.x -= 3.9;

      ctx.save();
      ctx.translate(heli.x, heli.y);
      ctx.fillStyle = '#37474f';
      ctx.fillRect(-4, -26, 8, 22);
      ctx.fillStyle = '#263238';
      ctx.beginPath();
      ctx.ellipse(0, 2, 11, 18, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#455a64';
      ctx.fillRect(-20, -2, 40, 6);
      ctx.fillStyle = '#ff3d00';
      ctx.fillRect(-19, 3, 4, 5);
      ctx.fillRect(15, 3, 4, 5);

      const span = Math.cos(heli.rotor) * 28;
      ctx.strokeStyle = 'rgba(255, 213, 79, 0.78)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-span, 0);
      ctx.lineTo(span, 0);
      ctx.stroke();
      ctx.restore();

      if (heli.y > height + 60 || heli.x < -60) state.apaches.splice(i, 1);
    }
  }

  // --- WAKAN TRENCH: 15 WAVES, 3 -> 8 DRILL RIGS, ASSISTING SUB WINGMAN & BOSS INTROS ---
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
    ctx.fillStyle = '#00bcd4';
    ctx.beginPath();
    ctx.ellipse(wingX, wingY, 24, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd54f';
    ctx.fillRect(wingX - 6, wingY - 15, 10, 6);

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

  // --- VANGUARD FLEET: SIDE-BRAWLER CONVERSION, EXTRA ORBS/BOSSES & UNITED BLOODLINE BEAM ---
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

  function renderUnitedBloodlineBeam(ctx, shipPositions, width, height) {
    const w = width || (ctx.canvas && ctx.canvas.width) || 360;
    const h = height || (ctx.canvas && ctx.canvas.height) || 260;
    const ships =
      Array.isArray(shipPositions) && shipPositions.length >= 2
        ? shipPositions
        : [
            { x: w * 0.34, y: h * 0.72 },
            { x: w * 0.5,  y: h * 0.66 },
            { x: w * 0.66, y: h * 0.72 }
          ];

    state.helixPhase += 0.14;

    ctx.save();
    for (let i = 0; i < ships.length - 1; i++) {
      const a = ships[i];
      const b = ships[i + 1];
      const steps = 16;

      for (let strand = 0; strand < 2; strand++) {
        ctx.beginPath();
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const x = a.x + (b.x - a.x) * t;
          const baseY = a.y + (b.y - a.y) * t;
          const offset = Math.sin(state.helixPhase + s * 0.65 + strand * Math.PI) * 9;
          const y = baseY + offset;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = strand === 0 ? '#ffd54f' : '#ff80ab';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    }
    ctx.restore();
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

  function updateAndRender(ctx, opts) {
    if (!state.enabled || !ctx) return;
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
      renderDetroitLayer(ctx, width, height, o.playerRect);
    } else if (state.activeSector === 'wakan') {
      state.perspective = 'side-scroll';
      checkSectorComms();
      renderWakanLayer(ctx, width, height);
    } else if (state.activeSector === 'fleet') {
      state.perspective = state.fleetCycle >= CONFIG.fleet.sideScrollStartCycle ? 'side-scroll' : 'top-down';
      checkSectorComms();
      renderSpaceBrawlerLayer(ctx, width, height, o.playerRect);
      renderUnitedBloodlineBeam(ctx, o.shipPositions, width, height);
      renderAminaRescue(ctx, width, height);
    }

    // Status Pill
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
        : state.perspective === 'side-scroll'
          ? 'SIDE-SCROLL ODYSSEY'
          : 'TOP-DOWN GRID';
    const progressLabel =
      state.activeSector === 'detroit'
        ? `LAP ${state.detroitLap}/${CONFIG.detroit.totalLaps}`
        : state.activeSector === 'fleet'
          ? `CYCLE ${state.fleetCycle}/${CONFIG.fleet.totalCycles}`
          : `WAVE ${state.wakanWave}/${CONFIG.wakan.totalWaves}`;
    ctx.fillText(`${progressLabel} • ${modeLabel}`, 18, 27);

    // Active Lore / Boss Intro Callout Ribbon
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
    version: '2.2',
    config: CONFIG,
    comms: COMMS,
    bossIntros: BOSS_INTROS,
    state,
    updateAndRender,
    announceBossIntro,
    drawRotatedSpaceSprite,
    renderUnitedBloodlineBeam,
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
})();
