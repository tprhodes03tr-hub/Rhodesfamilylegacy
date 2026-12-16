/**
 * RHODES FAMILY LEGACY — DETROIT '313 GRID (WOODWARD AVENUE PURSUIT)
 * File: rfl-detroit-313.js
 * Features:
 * - Mobile viewport-clamped container & full-visibility asphalt canvas
 * - Golden Double-Helix Tree of Life + 3-2-1-GO Intro
 * - Bannerless floating call-and-response radio (Wakan, Marcus Prime, Zokito, Mother Luetta)
 * - Solid collision physics (knockback, screen shake, weight classes, SHOCK dome counter-burst)
 * - Round 1-4+ escalation (Syndicate rammers, oncoming trucks, heavy tanks, Apache gunships)
 * - Autonomous 313 Cycle scout/wingman + Hologram Cycle pickups
 * - Zokito Star Interceptor online assists + Tractor-Beam Hull Rescue & Nanobot Rebuild
 */

(function () {
  'use strict';

  const CONFIG = {
    totalLaps: 15,
    lapDistance: 4200,
    lanes: 4,
    baseSpeed: 360,
    turboMultiplier: 1.55,
    rebuildDuration: 15.0,
    heroSpritePath: '1796960817572.png', // Marcus Prime 313 Helix Jeep/SUV
    storageWalletKey: 'rhodes_legacy_wallet'
  };

  // --- CSS INJECTION (CLAMPED MOBILE FIT & CLEAN CONTROLS) ---
  function injectStyles() {
    if (document.getElementById('rfl-313-styles')) return;
    const style = document.createElement('style');
    style.id = 'rfl-313-styles';
    style.textContent = `
      * { box-sizing: border-box; user-select: none; -webkit-user-select: none; }
      html, body {
        margin: 0; padding: 0; width: 100%; height: 100%;
        background: #060b14; overflow: hidden;
        font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      }
      #rfl-313-root {
        position: fixed; inset: 0;
        width: 100vw; max-width: 100%;
        height: 100dvh; max-height: 100dvh;
        display: flex; flex-direction: column;
        background: #08101e; overflow: hidden;
      }
      #rfl-313-stage {
        position: relative; flex: 1 1 auto;
        width: 100%; min-height: 0; overflow: hidden;
      }
      #rfl-313-canvas {
        display: block; width: 100%; height: 100%;
      }
      #rfl-313-controls {
        flex: 0 0 auto; width: 100%; max-width: 100%;
        background: #070d19; border-top: 1px solid #1e3356;
        padding: 6px 6px calc(6px + env(safe-area-inset-bottom));
        display: grid; grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 5px; z-index: 20;
      }
      .rfl-btn {
        min-width: 0; height: 42px; border-radius: 7px;
        border: 1px solid #2b4570; background: #101b2e;
        color: #e6f0ff; font-size: 11px; font-weight: 800;
        letter-spacing: 0.3px; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        padding: 0 2px; white-space: nowrap; overflow: hidden;
        text-overflow: ellipsis; touch-action: manipulation;
      }
      .rfl-btn:active, .rfl-btn.active {
        transform: scale(0.96); filter: brightness(1.25);
      }
      .rfl-btn-deck { border-color: #d4a438; color: #ffd470; }
      .rfl-btn-zokito { background: #3b1d6e; border-color: #9b5cff; color: #f3e8ff; }
      .rfl-btn-volt { background: #143678; border-color: #4d94ff; color: #dbeafe; }
      .rfl-btn-shock { background: #0f4c6e; border-color: #38bdf8; color: #e0f2fe; }
      .rfl-btn-turbo { background: #8a4308; border-color: #f59e0b; color: #fef3c7; }
      .rfl-btn-mode { background: #18263d; border-color: #64748b; color: #f8fafc; }
    `;
    document.head.appendChild(style);
  }

  // --- BANTER BANK (WAKAN, MARCUS PRIME, ZOKITO, MOTHER LUETTA) ---
  const BANTER = {
    round1: [
      { who: 'WAKAN', color: '#34d399', text: 'How you doing, cousin? Looking smooth on Woodward—you still got that 313 touch?' },
      { who: 'MARCUS PRIME', color: '#fbbf24', text: 'Man, you already know—Detroit vs. Everybody. Watch me clear this lane.' }
    ],
    recon: [
      { who: 'WAKAN', color: '#34d399', text: 'Your 313 Cycle just buzzed my sonar from the river—heavy Syndicate rigs rolling up!' },
      { who: 'MARCUS PRIME', color: '#fbbf24', text: 'Good looking out, cuz. Tell ’em the bloodline owns this concrete.' }
    ],
    shockCounter: [
      { who: 'MARCUS PRIME', color: '#fbbf24', text: 'Appreciate the bumper tap, Syndicate—sending that kinetic energy right back!' },
      { who: 'WAKAN', color: '#34d399', text: 'Ha! Now that’s how you bounce ’em off I-75!' }
    ],
    round2: [
      { who: 'MOTHER LUETTA', color: '#f59e0b', text: 'Do not yield an inch of Detroit soil, Marcus. Your Cycle is flanking left!' },
      { who: 'MARCUS PRIME', color: '#fbbf24', text: 'Loud and clear, Mother Luetta. Let’s show ’em how the Vanguard rides.' }
    ],
    round4: [
      { who: 'WAKAN', color: '#34d399', text: 'Ouroboros brought tanks and choppers to a street fight—need me to flood the Lodge?' },
      { who: 'MARCUS PRIME', color: '#fbbf24', text: 'Stay on your trench post, cousin—me, Zokito, and the holograms got the city locked.' }
    ],
    rescue: [
      { who: 'ZOKITO', color: '#c084fc', text: 'Hold tight, Marcus—tractor beam locked! Pulling you aboard while nanobots rebuild!' },
      { who: 'WAKAN', color: '#34d399', text: 'Take care of my cousin up there, Zokito—he owes me a coney dog after this lap!' }
    ],
    restored: [
      { who: 'ZOKITO', color: '#c084fc', text: 'Chassis at 100%—dropping you back onto Woodward. Give ’em hell!' },
      { who: 'MARCUS PRIME', color: '#fbbf24', text: 'Fresh armor and full aura. Let’s finish this run!' }
    ],
    ambient: [
      [
        { who: 'WAKAN', color: '#34d399', text: 'Signals clear from Belle Isle to Eight Mile—keep that aura stacked!' },
        { who: 'MARCUS PRIME', color: '#fbbf24', text: 'One family, one grid. Nobody breaking this line.' }
      ],
      [
        { who: 'WAKAN', color: '#34d399', text: 'You’re pushing 175 down Woodward—save some asphalt for the rest of us!' },
        { who: 'MARCUS PRIME', color: '#fbbf24', text: 'Can’t help it, cuz—the 313 engine loves open concrete.' }
      ]
    ]
  };

  // --- GAME STATE ---
  const state = {
    phase: 'INTRO', // INTRO | PLAYING | RESCUE_FLIGHT
    introTimer: 3.4,
    time: 0,
    dt: 0,
    lastFrame: 0,
    shake: 0,
    roadScroll: 0,
    lap: 1,
    lapProgress: 0,
    round: 1,
    score: 0,
    aura: 40,
    hull: 100,
    maxHull: 100,
    rebuildTimer: 0,
    vehicleType: 'CAR', // CAR | CYCLE | RIG
    player: {
      lane: 1,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      w: 44,
      h: 76,
      gas: true,
      turbo: false,
      hoverTimer: 0,
      shockTimer: 0,
      shockCharge: 0,
      invuln: 0
    },
    cycleWingman: {
      active: false,
      mode: 'SCOUT', // SCOUT | FIGHT
      x: 0,
      y: 0,
      timer: 6,
      fireCd: 0
    },
    holograms: [], // Left/right hologram motorcycles
    zokito: {
      active: false,
      mode: 'ASSIST', // ASSIST | RESCUE
      x: 0,
      y: -120,
      timer: 0,
      fireCd: 0
    },
    enemies: [],
    projectiles: [],
    pickups: [],
    particles: [],
    radioQueue: [],
    activeRadio: null,
    radioCooldown: 0,
    spawnTimer: 1.0,
    ambientTimer: 16
  };

  let canvas, ctx, width = 360, height = 640;
  const heroImg = new Image();
  let heroImgLoaded = false;
  heroImg.onload = () => { heroImgLoaded = true; };
  heroImg.src = CONFIG.heroSpritePath;

  // --- RADIO SYSTEM (BANNERLESS CALL & RESPONSE) ---
  function queueBanter(pair) {
    if (!pair || !pair.length) return;
    pair.forEach((line, idx) => {
      state.radioQueue.push({
        who: line.who,
        color: line.color,
        text: line.text,
        delay: idx === 0 ? 0 : 0.4,
        duration: 3.8
      });
    });
  }

  function updateRadio(dt) {
    if (state.radioCooldown > 0) state.radioCooldown -= dt;
    if (state.activeRadio) {
      state.activeRadio.timer -= dt;
      if (state.activeRadio.timer <= 0) {
        state.activeRadio = null;
      }
      return;
    }
    if (state.radioQueue.length > 0) {
      const next = state.radioQueue[0];
      if (next.delay > 0) {
        next.delay -= dt;
      } else {
        state.radioQueue.shift();
        state.activeRadio = {
          who: next.who,
          color: next.color,
          text: next.text,
          timer: next.duration,
          maxTimer: next.duration
        };
      }
    }
  }

  // --- GEOMETRY HELPERS ---
  function getRoadBounds() {
    const margin = Math.max(16, width * 0.06);
    const left = margin;
    const right = width - margin;
    const roadW = right - left;
    const laneW = roadW / CONFIG.lanes;
    return { left, right, roadW, laneW };
  }

  function getLaneCenterX(laneIdx) {
    const { left, laneW } = getRoadBounds();
    const clamped = Math.max(0, Math.min(CONFIG.lanes - 1, laneIdx));
    return left + laneW * (clamped + 0.5);
  }

  function rectsOverlap(a, b) {
    return (
      Math.abs(a.x - b.x) * 2 < (a.w + b.w) &&
      Math.abs(a.y - b.y) * 2 < (a.h + b.h)
    );
  }

  function addParticles(x, y, color, count, speed = 160) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * speed;
      state.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        size: 2 + Math.random() * 3.5,
        color
      });
    }
  }

  // --- VEHICLE SPECS & SWAPPING ---
  function setVehicle(type) {
    state.vehicleType = type;
    if (type === 'CYCLE') {
      state.player.w = 26;
      state.player.h = 58;
    } else if (type === 'RIG') {
      state.player.w = 54;
      state.player.h = 92;
    } else {
      state.player.w = 42;
      state.player.h = 74;
    }
    const modeBtn = document.getElementById('btn-mode');
    if (modeBtn) modeBtn.textContent = `⇄ ${type}`;
  }

  function cycleVehicle() {
    if (state.phase === 'RESCUE_FLIGHT') return;
    const order = ['CAR', 'CYCLE', 'RIG'];
    const next = order[(order.indexOf(state.vehicleType) + 1) % order.length];
    setVehicle(next);
    addParticles(state.player.x, state.player.y, '#38bdf8', 14, 140);
  }

  // --- POWERS & ASSISTS ---
  function fireVolt() {
    const p = state.player;
    const isRig = state.vehicleType === 'RIG' && state.phase !== 'RESCUE_FLIGHT';
    const spread = isRig ? [-14, 0, 14] : state.phase === 'RESCUE_FLIGHT' ? [-18, 18] : [0];
    spread.forEach(ox => {
      state.projectiles.push({
        from: 'PLAYER',
        x: p.x + ox,
        y: p.y - p.h * 0.5,
        vx: ox * 1.4,
        vy: -740,
        w: 7,
        h: 22,
        dmg: isRig ? 30 : 24,
        color: '#38bdf8'
      });
    });
    // Hologram cycles also fire with Marcus!
    state.holograms.forEach(h => {
      state.projectiles.push({
        from: 'PLAYER',
        x: h.x,
        y: h.y - 28,
        vx: 0,
        vy: -720,
        w: 5,
        h: 18,
        dmg: 14,
        color: '#a855f7'
      });
    });
  }

  function triggerShock() {
    if (state.player.shockTimer > 0) return;
    state.player.shockTimer = 3.2;
    state.player.shockCharge = 0;
    addParticles(state.player.x, state.player.y, '#38bdf8', 22, 200);
  }

  function triggerHover() {
    if (state.player.hoverTimer > 0) return;
    state.player.hoverTimer = 3.0;
    addParticles(state.player.x, state.player.y, '#22d3ee', 16, 150);
  }

  function callZokito() {
    if (state.phase === 'RESCUE_FLIGHT') return;
    state.zokito.active = true;
    state.zokito.mode = 'ASSIST';
    state.zokito.timer = 9.0;
    state.zokito.x = state.player.x;
    state.zokito.y = height + 60;
    addParticles(state.player.x, state.player.y, '#c084fc', 18, 180);
  }

  function triggerRecon() {
    state.cycleWingman.active = true;
    state.cycleWingman.mode = state.round >= 2 ? 'FIGHT' : 'SCOUT';
    state.cycleWingman.timer = 10.0;
    state.cycleWingman.x = getLaneCenterX((state.player.lane + 1) % CONFIG.lanes);
    state.cycleWingman.y = height + 40;
    if (state.radioCooldown <= 0) {
      queueBanter(BANTER.recon);
      state.radioCooldown = 14;
    }
  }

  function spawnHologramSquad() {
    state.holograms = [
      { offset: -54, x: state.player.x - 54, y: state.player.y + 8, timer: 11.0 },
      { offset: 54, x: state.player.x + 54, y: state.player.y + 8, timer: 11.0 }
    ];
    addParticles(state.player.x, state.player.y, '#c084fc', 24, 190);
  }

  // --- ZOKITO TRACTOR-BEAM RESCUE & NANOBOT REBUILD ---
  function startRescueSequence() {
    if (state.phase === 'RESCUE_FLIGHT') return;
    state.phase = 'RESCUE_FLIGHT';
    state.rebuildTimer = CONFIG.rebuildDuration;
    state.shake = 18;

    // Damaged car floats back & unleashes sacrificial EMP clearing current wave
    addParticles(state.player.x, state.player.y, '#f59e0b', 45, 280);
    addParticles(state.player.x, state.player.y, '#38bdf8', 35, 320);
    state.enemies.forEach(e => {
      state.score += 150;
      addParticles(e.x, e.y, '#ef4444', 18, 200);
    });
    state.enemies = [];
    state.projectiles = state.projectiles.filter(pr => pr.from === 'PLAYER');

    // Zokito Star Interceptor locks tractor beam
    state.zokito.active = true;
    state.zokito.mode = 'RESCUE';
    state.zokito.x = state.player.x;
    state.zokito.y = state.player.y - 24;
    state.player.invuln = 2.0;

    queueBanter(BANTER.rescue);
    state.radioCooldown = 12;
  }

  function completeRebuildSequence() {
    state.phase = 'PLAYING';
    state.hull = state.maxHull;
    state.player.invuln = 2.5;
    state.player.shockTimer = 2.0;
    state.zokito.active = false;
    state.zokito.mode = 'ASSIST';
    addParticles(state.player.x, state.player.y, '#fbbf24', 36, 240);
    queueBanter(BANTER.restored);
  }

  // --- ENEMY SPAWNER (ROUND 1 -> ROUND 4+ ESCALATION) ---
  function spawnWaveEntity() {
    const lane = Math.floor(Math.random() * CONFIG.lanes);
    const x = getLaneCenterX(lane);
    const r = state.round;

    // Spawn Hologram or Aura pickup periodically
    if (Math.random() < 0.22) {
      const isHolo = Math.random() < 0.45;
      state.pickups.push({
        type: isHolo ? 'HOLOGRAM' : 'AURA',
        x,
        y: -30,
        r: 14,
        vy: 210
      });
      return;
    }

    const roll = Math.random();

    // Round 4+: Heavy Tanks & Ouroboros Apache Gunships enter
    if (r >= 4 && roll < 0.24) {
      state.enemies.push({
        kind: 'GUNSHIP',
        lane,
        x,
        y: -60,
        w: 58,
        h: 58,
        hp: 95,
        maxHp: 95,
        vy: 95,
        vx: 70,
        fireCd: 1.6,
        telegraph: 0
      });
      return;
    }

    if (r >= 4 && roll < 0.44) {
      state.enemies.push({
        kind: 'TANK',
        lane,
        x,
        y: -80,
        w: 56,
        h: 88,
        hp: 130,
        maxHp: 130,
        vy: 155,
        vx: 0,
        fireCd: 1.8,
        telegraph: 0
      });
      return;
    }

    // Round 1+: Oncoming Front-Facing Trucks actively charging down at Marcus
    if (roll < 0.56) {
      const heavy = r >= 3 && Math.random() < 0.4;
      state.enemies.push({
        kind: heavy ? 'HEAVY_TRUCK' : 'TRUCK',
        lane,
        x,
        y: -75,
        w: heavy ? 50 : 44,
        h: heavy ? 86 : 78,
        hp: heavy ? 85 : 50,
        maxHp: heavy ? 85 : 50,
        vy: heavy ? 310 : 285, // Faster downward rush toward player
        vx: 0,
        fireCd: heavy ? 2.1 : 99,
        telegraph: 1.2
      });
      return;
    }

    // Round 1+: Syndicate Pursuit Cars (come from behind/flanks and try to ram!)
    const fromBehind = Math.random() < 0.65;
    state.enemies.push({
      kind: 'PURSUIT_CAR',
      lane,
      x,
      y: fromBehind ? height + 50 : -55,
      w: 38,
      h: 68,
      hp: 36,
      maxHp: 36,
      vy: fromBehind ? -210 : 220,
      vx: 0,
      ramTimer: 1.1 + Math.random() * 0.8,
      fromBehind
    });
  }

  // --- MAIN UPDATE LOOP ---
  function update(dt) {
    state.time += dt;
    updateRadio(dt);

    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 38);

    // Phase 0: Golden Double-Helix Tree + Countdown Intro
    if (state.phase === 'INTRO') {
      state.introTimer -= dt;
      state.player.x = getLaneCenterX(state.player.lane);
      state.player.y = height * 0.76;
      if (state.introTimer <= 0) {
        state.phase = 'PLAYING';
        queueBanter(BANTER.round1);
        state.radioCooldown = 12;
      }
      return;
    }

    // Speed & Road Scroll
    const speedMult = (state.player.gas ? 1.0 : 0.65) * (state.player.turbo ? CONFIG.turboMultiplier : 1.0);
    const currentSpeed = CONFIG.baseSpeed * speedMult;
    state.roadScroll = (state.roadScroll + currentSpeed * dt) % 80;

    // Lap & Round Progression
    state.lapProgress += currentSpeed * dt;
    if (state.lapProgress >= CONFIG.lapDistance) {
      state.lapProgress -= CONFIG.lapDistance;
      state.lap = Math.min(CONFIG.totalLaps, state.lap + 1);
      const prevRound = state.round;
      state.round = state.lap; // Round scales smoothly with laps
      if (state.round === 2 && prevRound < 2) {
        queueBanter(BANTER.round2);
        triggerRecon();
      } else if (state.round === 4 && prevRound < 4) {
        queueBanter(BANTER.round4);
        callZokito();
      }
    }

    // Ambient Wakan / Marcus chatter when quiet
    state.ambientTimer -= dt;
    if (state.ambientTimer <= 0 && state.radioCooldown <= 0 && !state.activeRadio && state.radioQueue.length === 0) {
      const pick = BANTER.ambient[Math.floor(Math.random() * BANTER.ambient.length)];
      queueBanter(pick);
      state.radioCooldown = 16;
      state.ambientTimer = 22;
    }

    // Rescue Rebuild Countdown
    if (state.phase === 'RESCUE_FLIGHT') {
      state.rebuildTimer -= dt;
      if (state.rebuildTimer <= 0) {
        completeRebuildSequence();
      }
    }

    // Player Movement & Timers
    const p = state.player;
    if (p.hoverTimer > 0) p.hoverTimer -= dt;
    if (p.shockTimer > 0) p.shockTimer -= dt;
    if (p.invuln > 0) p.invuln -= dt;

    const targetX = getLaneCenterX(p.lane);
    p.x += (targetX - p.x) * Math.min(1, dt * 14);
    const targetY = height * 0.76 + (p.turbo ? -26 : 0);
    p.y += (targetY - p.y) * Math.min(1, dt * 8);

    // Hologram Flanking Cycles
    state.holograms = state.holograms.filter(h => {
      h.timer -= dt;
      h.x = p.x + h.offset;
      h.y = p.y + 8;
      return h.timer > 0;
    });

    // Autonomous 313 Cycle Scout & Combat Wingman
    const cw = state.cycleWingman;
    if (cw.active) {
      cw.timer -= dt;
      if (cw.mode === 'SCOUT') {
        cw.y -= 480 * dt;
        if (cw.y < -60) cw.active = false;
      } else {
        // Combat wingman weaves lanes and fires bursts
        const targetLane = (p.lane + 2) % CONFIG.lanes;
        cw.x += (getLaneCenterX(targetLane) - cw.x) * Math.min(1, dt * 6);
        cw.y += (height * 0.62 - cw.y) * Math.min(1, dt * 5);
        cw.fireCd -= dt;
        if (cw.fireCd <= 0) {
          cw.fireCd = 0.55;
          state.projectiles.push({
            from: 'PLAYER', x: cw.x, y: cw.y - 26, vx: 0, vy: -700, w: 5, h: 16, dmg: 16, color: '#38bdf8'
          });
        }
        if (cw.timer <= 0) cw.active = false;
      }
    }

    // Zokito Star Interceptor (Assist Passes or Rescue Carrier)
    const z = state.zokito;
    if (z.active) {
      if (z.mode === 'RESCUE') {
        z.x = p.x;
        z.y = p.y;
      } else {
        z.timer -= dt;
        z.x = width * 0.5 + Math.sin(state.time * 2.4) * (width * 0.34);
        z.y += (height * 0.28 - z.y) * Math.min(1, dt * 4);
        z.fireCd -= dt;
        if (z.fireCd <= 0 && state.enemies.length > 0) {
          z.fireCd = 0.45;
          const target = state.enemies[0];
          const ang = Math.atan2(target.y - z.y, target.x - z.x);
          state.projectiles.push({
            from: 'PLAYER', x: z.x, y: z.y + 18,
            vx: Math.cos(ang) * 520, vy: Math.sin(ang) * 520,
            w: 7, h: 16, dmg: 26, color: '#c084fc'
          });
        }
        if (z.timer <= 0) z.active = false;
      }
    }

    // Spawn Enemies
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnWaveEntity();
      state.spawnTimer = Math.max(0.65, 1.65 - state.round * 0.14);
    }

    // Update Pickups
    state.pickups = state.pickups.filter(pk => {
      pk.y += pk.vy * dt;
      if (Math.hypot(pk.x - p.x, pk.y - p.y) < pk.r + p.w * 0.55) {
        if (pk.type === 'HOLOGRAM') {
          spawnHologramSquad();
          state.score += 250;
        } else {
          state.aura = Math.min(100, state.aura + 15);
          state.hull = Math.min(state.maxHull, state.hull + 10);
          state.score += 100;
          addParticles(pk.x, pk.y, '#fbbf24', 12, 130);
        }
        return false;
      }
      return pk.y < height + 40;
    });

    // Update Enemies & Solid Collisions
    state.enemies = state.enemies.filter(e => {
      if (e.telegraph > 0) e.telegraph -= dt;

      if (e.kind === 'PURSUIT_CAR') {
        // Pulls alongside player then lunges sideways to ram!
        if (e.fromBehind && e.y > p.y + 10) {
          e.y += e.vy * dt;
        } else {
          e.fromBehind = false;
          e.y += (p.y - 12 - e.y) * Math.min(1, dt * 2.2) + 65 * dt;
          e.ramTimer -= dt;
          if (e.ramTimer <= 0) {
            e.x += (p.x - e.x) * Math.min(1, dt * 5.5);
          }
        }
      } else if (e.kind === 'GUNSHIP') {
        e.y = Math.min(height * 0.22, e.y + e.vy * dt);
        e.x += e.vx * dt;
        const { left, right } = getRoadBounds();
        if (e.x < left + 35 || e.x > right - 35) e.vx *= -1;
        e.fireCd -= dt;
        if (e.fireCd <= 0) {
          e.fireCd = 2.1;
          const ang = Math.atan2(p.y - e.y, p.x - e.x);
          state.projectiles.push({
            from: 'ENEMY', x: e.x, y: e.y + 24,
            vx: Math.cos(ang) * 320, vy: Math.sin(ang) * 320,
            w: 8, h: 14, dmg: 16, color: '#ef4444'
          });
        }
      } else {
        // Oncoming Trucks & Tanks charging downward
        e.y += e.vy * dt;
        if (e.kind === 'TANK' || e.kind === 'HEAVY_TRUCK') {
          e.fireCd -= dt;
          if (e.fireCd <= 0 && e.y > 40 && e.y < p.y - 80) {
            e.fireCd = 2.2;
            state.projectiles.push({
              from: 'ENEMY', x: e.x, y: e.y + e.h * 0.5,
              vx: 0, vy: 430, w: 8, h: 16, dmg: 18, color: '#f97316'
            });
          }
        }
      }

      // Hologram Cycle Ramming Clears Enemies
      for (const h of state.holograms) {
        if (Math.abs(h.x - e.x) < 34 && Math.abs(h.y - e.y) < 46 && e.kind !== 'GUNSHIP') {
          e.hp -= 60;
          addParticles(e.x, e.y, '#c084fc', 16, 180);
        }
      }

      // SOLID VEHICLE COLLISION WITH PLAYER
      const isAirborne = state.phase === 'RESCUE_FLIGHT' || (p.hoverTimer > 0 && e.kind === 'PURSUIT_CAR');
      if (!isAirborne && e.kind !== 'GUNSHIP' && rectsOverlap(p, e)) {
        if (p.shockTimer > 0) {
          // SHOCK KINETIC DOME ABSORBS & BLASTS ENEMY AWAY!
          e.hp -= 90;
          e.y -= 110;
          e.x += (e.x >= p.x ? 65 : -65);
          state.shake = 10;
          state.aura = Math.min(100, state.aura + 12);
          addParticles(e.x, e.y, '#38bdf8', 26, 260);
          if (state.radioCooldown <= 0) {
            queueBanter(BANTER.shockCounter);
            state.radioCooldown = 14;
          }
        } else if (state.vehicleType === 'RIG' && e.kind === 'PURSUIT_CAR') {
          // Semi Rig plows straight through small Syndicate cars
          e.hp = 0;
          state.shake = 7;
          state.score += 150;
          addParticles(e.x, e.y, '#f59e0b', 20, 210);
        } else if (p.invuln <= 0) {
          // Real physical collision: hull drop, screen shake, knockback!
          const dmg = e.kind === 'TANK' ? 32 : e.kind.includes('TRUCK') ? 24 : 16;
          state.hull = Math.max(0, state.hull - dmg);
          p.invuln = 0.85;
          state.shake = 14;
          // Push enemy & shift player
          e.y -= 55;
          p.lane = Math.max(0, Math.min(CONFIG.lanes - 1, p.lane + (p.x < e.x ? -1 : 1)));
          addParticles((p.x + e.x) * 0.5, (p.y + e.y) * 0.5, '#ef4444', 22, 220);

          if (state.hull <= 0) {
            startRescueSequence();
          }
        }
      }

      if (e.hp <= 0) {
        state.score += e.kind === 'TANK' || e.kind === 'GUNSHIP' ? 400 : 175;
        state.aura = Math.min(100, state.aura + 8);
        addParticles(e.x, e.y, '#f97316', 24, 220);
        return false;
      }
      return e.y < height + 120 && e.y > -160;
    });

    // Update Projectiles
    state.projectiles = state.projectiles.filter(pr => {
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      if (pr.from === 'PLAYER') {
        for (const e of state.enemies) {
          if (rectsOverlap(pr, e)) {
            e.hp -= pr.dmg;
            addParticles(pr.x, pr.y, pr.color, 8, 120);
            return false;
          }
        }
      } else {
        if (rectsOverlap(pr, p)) {
          if (p.shockTimer > 0) {
            state.aura = Math.min(100, state.aura + 8);
            addParticles(pr.x, pr.y, '#38bdf8', 10, 140);
          } else if (p.invuln <= 0) {
            state.hull = Math.max(0, state.hull - pr.dmg);
            p.invuln = 0.5;
            state.shake = 9;
            addParticles(pr.x, pr.y, '#ef4444', 12, 160);
            if (state.hull <= 0) startRescueSequence();
          }
          return false;
        }
      }
      return pr.y > -40 && pr.y < height + 40;
    });

    // Update Particles
    state.particles = state.particles.filter(pt => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      return pt.life > 0;
    });
  }

  // --- RENDERING ---
  function drawDoubleHelixTree(cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Outer Golden Aura Ring
    const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, 95);
    grad.addColorStop(0, 'rgba(251, 191, 36, 0.35)');
    grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 95, 0, Math.PI * 2);
    ctx.fill();

    // Double-Helix Trunk
    for (let i = -38; i <= 38; i += 3) {
      const wave = Math.sin(i * 0.14 + state.time * 3) * 14;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(wave, i, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(-wave, i, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Golden Crown Canopy
    ctx.strokeStyle = '#fcd34d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -42, 42, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();

    ctx.restore();
  }

  function drawRoad() {
    const { left, right, roadW, laneW } = getRoadBounds();

    // Shoulder / Detroit Grid Asphalt
    ctx.fillStyle = '#091224';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = '#111d35';
    ctx.fillRect(left, 0, roadW, height);

    // Golden Edge Rails
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(left, 0); ctx.lineTo(left, height);
    ctx.moveTo(right, 0); ctx.lineTo(right, height);
    ctx.stroke();

    // Dashed Lane Dividers
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([24, 26]);
    ctx.lineDashOffset = -state.roadScroll;
    for (let i = 1; i < CONFIG.lanes; i++) {
      const lx = left + laneW * i;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, height);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  function drawPlayerAndAllies() {
    const p = state.player;

    // Hologram Flanking Cycles
    state.holograms.forEach(h => {
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = '#a855f7';
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = 12;
      ctx.fillRect(h.x - 10, h.y - 24, 20, 48);
      ctx.restore();
    });

    // Autonomous 313 Cycle Wingman
    if (state.cycleWingman.active) {
      const cw = state.cycleWingman;
      ctx.save();
      ctx.fillStyle = '#38bdf8';
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 10;
      ctx.fillRect(cw.x - 11, cw.y - 26, 22, 52);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(cw.x - 4, cw.y - 14, 8, 22);
      ctx.restore();
    }

    // Player Vehicle (or Zokito Star Interceptor during Rescue Flight)
    ctx.save();
    if (p.invuln > 0 && Math.floor(state.time * 16) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }

    if (state.phase === 'RESCUE_FLIGHT') {
      // Zokito's Star Interceptor carrying Marcus Prime
      ctx.fillStyle = '#7e22ce';
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - 42);
      ctx.lineTo(p.x + 38, p.y + 18);
      ctx.lineTo(p.x + 14, p.y + 32);
      ctx.lineTo(p.x - 14, p.y + 32);
      ctx.lineTo(p.x - 38, p.y + 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (state.vehicleType === 'CAR' && heroImgLoaded) {
      ctx.drawImage(heroImg, p.x - p.w * 0.65, p.y - p.h * 0.65, p.w * 1.3, p.h * 1.3);
    } else {
      // Crisp Stylized Chassis for 313 Car / Cycle / Semi Rig
      ctx.fillStyle = state.vehicleType === 'RIG' ? '#1e293b' : '#0f172a';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(p.x - p.w * 0.5, p.y - p.h * 0.5, p.w, p.h, 8);
      ctx.fill();
      ctx.stroke();

      // Golden Helix Stripe
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(p.x - 4, p.y - p.h * 0.35, 8, p.h * 0.7);
    }

    // Twin Cyan Thrusters
    ctx.fillStyle = p.turbo ? '#f59e0b' : '#38bdf8';
    ctx.fillRect(p.x - p.w * 0.32, p.y + p.h * 0.48, 7, p.turbo ? 18 : 10);
    ctx.fillRect(p.x + p.w * 0.32 - 7, p.y + p.h * 0.48, 7, p.turbo ? 18 : 10);

    // Single Clean Kinetic Shield Dome (SHOCK)
    if (p.shockTimer > 0) {
      ctx.strokeStyle = '#38bdf8';
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(p.w, p.h) * 0.68, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Hover Lift Ring
    if (p.hoverTimer > 0) {
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 6, p.w * 0.75, p.h * 0.6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();

    // Zokito Assist Craft (when on air support pass)
    if (state.zokito.active && state.zokito.mode === 'ASSIST') {
      const z = state.zokito;
      ctx.save();
      ctx.fillStyle = '#9333ea';
      ctx.strokeStyle = '#f0abfc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(z.x, z.y - 26);
      ctx.lineTo(z.x + 28, z.y + 14);
      ctx.lineTo(z.x - 28, z.y + 14);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawEnemiesAndPickups() {
    // Pickups
    state.pickups.forEach(pk => {
      ctx.save();
      const isHolo = pk.type === 'HOLOGRAM';
      ctx.fillStyle = isHolo ? 'rgba(168, 85, 247, 0.35)' : 'rgba(251, 191, 36, 0.35)';
      ctx.strokeStyle = isHolo ? '#c084fc' : '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(pk.x, pk.y, pk.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Enemies
    state.enemies.forEach(e => {
      ctx.save();
      if (e.kind === 'GUNSHIP') {
        // Ouroboros Apache Gunship
        ctx.fillStyle = '#3f1d1d';
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(e.x, e.y, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Spinning Rotor Blades
        const rot = state.time * 18;
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
        ctx.beginPath();
        ctx.moveTo(e.x + Math.cos(rot) * 36, e.y + Math.sin(rot) * 36);
        ctx.lineTo(e.x - Math.cos(rot) * 36, e.y - Math.sin(rot) * 36);
        ctx.stroke();
      } else if (e.kind === 'TANK') {
        ctx.fillStyle = '#14532d';
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 2.5;
        ctx.fillRect(e.x - e.w * 0.5, e.y - e.h * 0.5, e.w, e.h);
        ctx.strokeRect(e.x - e.w * 0.5, e.y - e.h * 0.5, e.w, e.h);
        // Twin Forward Cannons
        ctx.fillStyle = '#86efac';
        ctx.fillRect(e.x - 10, e.y + e.h * 0.4, 5, 16);
        ctx.fillRect(e.x + 5, e.y + e.h * 0.4, 5, 16);
      } else {
        // Front-facing oncoming Trucks & Pursuit Cars
        const isTruck = e.kind.includes('TRUCK');
        ctx.fillStyle = isTruck ? '#7f1d1d' : '#991b1b';
        ctx.strokeStyle = '#f87171';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(e.x - e.w * 0.5, e.y - e.h * 0.5, e.w, e.h, 6);
        ctx.fill();
        ctx.stroke();

        // Forward Headlights facing Marcus so oncoming intent is unmistakable
        ctx.fillStyle = '#fef08a';
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 10;
        ctx.fillRect(e.x - e.w * 0.36, e.y + e.h * 0.42, 7, 5);
        ctx.fillRect(e.x + e.w * 0.36 - 7, e.y + e.h * 0.42, 7, 5);
      }

      // Compact HP Bar on damaged heavy enemies
      if (e.hp < e.maxHp) {
        const bw = e.w;
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        ctx.fillRect(e.x - bw * 0.5, e.y - e.h * 0.5 - 8, bw, 4);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(e.x - bw * 0.5, e.y - e.h * 0.5 - 8, bw * Math.max(0, e.hp / e.maxHp), 4);
      }
      ctx.restore();
    });

    // Projectiles
    state.projectiles.forEach(pr => {
      ctx.save();
      ctx.fillStyle = pr.color;
      ctx.shadowColor = pr.color;
      ctx.shadowBlur = 8;
      ctx.fillRect(pr.x - pr.w * 0.5, pr.y - pr.h * 0.5, pr.w, pr.h);
      ctx.restore();
    });

    // Particles
    state.particles.forEach(pt => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawMinimalHUDAndRadio() {
    ctx.save();

    // 1. Ultra-Slim Single-Line Top Telemetry (No Boxes Blocking View)
    ctx.font = '700 12px "Segoe UI", sans-serif';
    ctx.textBaseline = 'top';
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 4;

    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'left';
    ctx.fillText(`LAP ${state.lap}/${CONFIG.totalLaps} • RD ${state.round}`, 12, 10);

    ctx.fillStyle = state.hull > 35 ? '#38bdf8' : '#ef4444';
    ctx.textAlign = 'center';
    ctx.fillText(`HULL ${Math.ceil(state.hull)}%`, width * 0.5, 10);

    ctx.fillStyle = '#fbbf24';
    ctx.textAlign = 'right';
    ctx.fillText(`AURA ${Math.floor(state.aura)}%`, width - 12, 10);

    // 2. Nanobot Rebuild Progress Bar (Only visible during Zokito Rescue Flight)
    if (state.phase === 'RESCUE_FLIGHT') {
      const pct = Math.max(0, Math.min(1, 1 - state.rebuildTimer / CONFIG.rebuildDuration));
      const barW = Math.min(260, width * 0.72);
      const bx = (width - barW) * 0.5;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.fillRect(bx, 30, barW, 8);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(bx, 30, barW * pct, 8);
      ctx.fillStyle = '#f3e8ff';
      ctx.font = '700 11px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`ZOKITO INTERCEPTOR • NANOBOT REBUILD ${Math.floor(pct * 100)}%`, width * 0.5, 42);
    }

    // 3. Bannerless Floating Radio Subtitle (Fades away completely when silent)
    if (state.activeRadio) {
      const r = state.activeRadio;
      const alpha = Math.min(1, r.timer * 2.2, (r.maxTimer - r.timer + 0.3) * 3);
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
      ctx.shadowBlur = 6;

      const baseY = state.phase === 'RESCUE_FLIGHT' ? 62 : 32;
      ctx.font = '800 11px "Segoe UI", sans-serif';
      ctx.fillStyle = r.color;
      ctx.fillText(`${r.who}:`, width * 0.5, baseY);

      ctx.font = '600 12px "Segoe UI", sans-serif';
      ctx.fillStyle = '#f8fafc';
      wrapText(r.text, width * 0.5, baseY + 15, width - 32, 15);
    }

    // 4. Intro Golden Double-Helix Tree + Countdown Overlay
    if (state.phase === 'INTRO') {
      ctx.fillStyle = 'rgba(6, 11, 20, 0.62)';
      ctx.fillRect(0, 0, width, height);

      drawDoubleHelixTree(width * 0.5, height * 0.38, 1.15);

      const countNum = Math.ceil(state.introTimer);
      const label = countNum > 1 ? String(countNum - 1) : '313 GO!';
      ctx.fillStyle = '#fbbf24';
      ctx.font = '900 34px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(label, width * 0.5, height * 0.56);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 13px "Segoe UI", sans-serif';
      ctx.fillText('DETROIT ’313 GRID • WOODWARD PURSUIT', width * 0.5, height * 0.63);
    }

    ctx.restore();
  }

  function wrapText(text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let curY = y;
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      if (ctx.measureText(testLine).width > maxWidth && n > 0) {
        ctx.fillText(line.trim(), x, curY);
        line = words[n] + ' ';
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line.trim(), x, curY);
  }

  function render() {
    ctx.save();
    if (state.shake > 0) {
      const sx = (Math.random() - 0.5) * state.shake;
      const sy = (Math.random() - 0.5) * state.shake;
      ctx.translate(sx, sy);
    }

    drawRoad();
    drawEnemiesAndPickups();
    drawPlayerAndAllies();
    drawMinimalHUDAndRadio();

    ctx.restore();
  }

  function loop(ts) {
    if (!state.lastFrame) state.lastFrame = ts;
    state.dt = Math.min(0.05, (ts - state.lastFrame) / 1000);
    state.lastFrame = ts;

    update(state.dt);
    render();
    requestAnimationFrame(loop);
  }

  // --- DOM MOUNT & CONTROLS ---
  function mount() {
    injectStyles();

    const existing = document.getElementById('rfl-313-root');
    if (existing) existing.remove();

    const root = document.createElement('div');
    root.id = 'rfl-313-root';
    root.innerHTML = `
      <div id="rfl-313-stage">
        <canvas id="rfl-313-canvas"></canvas>
      </div>
      <div id="rfl-313-controls">
        <button class="rfl-btn rfl-btn-deck" id="btn-deck">← DECK</button>
        <button class="rfl-btn active" id="btn-gas">▲ GAS</button>
        <button class="rfl-btn rfl-btn-zokito" id="btn-zokito">ZOKITO</button>
        <button class="rfl-btn" id="btn-hover">HOVER</button>
        <button class="rfl-btn rfl-btn-volt" id="btn-volt">⚡ VOLT</button>
        <button class="rfl-btn rfl-btn-shock" id="btn-shock">🛡 SHOCK</button>

        <button class="rfl-btn" id="btn-left">◀</button>
        <button class="rfl-btn" id="btn-brake">▼</button>
        <button class="rfl-btn" id="btn-right">▶</button>
        <button class="rfl-btn rfl-btn-turbo" id="btn-turbo">🔥 TURBO</button>
        <button class="rfl-btn rfl-btn-mode" id="btn-mode">⇄ CAR</button>
        <button class="rfl-btn" id="btn-recon">🏍 RECON</button>
      </div>
    `;
    document.body.appendChild(root);

    canvas = document.getElementById('rfl-313-canvas');
    ctx = canvas.getContext('2d');

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(280, rect.width);
      height = Math.max(320, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      state.player.x = getLaneCenterX(state.player.lane);
      state.player.y = height * 0.76;
    }
    window.addEventListener('resize', resize);
    resize();

    // Button Bindings
    const bindTap = (id, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        fn(el);
      });
    };

    bindTap('btn-deck', () => {
      window.location.href = 'Games.html';
    });
    bindTap('btn-gas', (el) => {
      state.player.gas = !state.player.gas;
      el.classList.toggle('active', state.player.gas);
    });
    bindTap('btn-zokito', () => callZokito());
    bindTap('btn-hover', () => triggerHover());
    bindTap('btn-volt', () => fireVolt());
    bindTap('btn-shock', () => triggerShock());
    bindTap('btn-left', () => {
      state.player.lane = Math.max(0, state.player.lane - 1);
    });
    bindTap('btn-right', () => {
      state.player.lane = Math.min(CONFIG.lanes - 1, state.player.lane + 1);
    });
    bindTap('btn-brake', () => {
      state.player.turbo = false;
      const tBtn = document.getElementById('btn-turbo');
      if (tBtn) tBtn.classList.remove('active');
    });
    bindTap('btn-turbo', (el) => {
      state.player.turbo = !state.player.turbo;
      el.classList.toggle('active', state.player.turbo);
    });
    bindTap('btn-mode', () => cycleVehicle());
    bindTap('btn-recon', () => triggerRecon());

    // Keyboard Support (Chromebook / Desktop Testing)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') state.player.lane = Math.max(0, state.player.lane - 1);
      if (e.key === 'ArrowRight' || e.key === 'd') state.player.lane = Math.min(CONFIG.lanes - 1, state.player.lane + 1);
      if (e.key === ' ') { e.preventDefault(); fireVolt(); }
      if (e.key === 'Shift') state.player.turbo = !state.player.turbo;
      if (e.key === 's' || e.key === 'S') triggerShock();
      if (e.key === 'h' || e.key === 'H') triggerHover();
      if (e.key === 'z' || e.key === 'Z') callZokito();
      if (e.key === 'c' || e.key === 'C') cycleVehicle();
      if (e.key === 'r' || e.key === 'R') triggerRecon();
    });

    // Swipe Touch Steering on Canvas
    let touchStartX = null;
    canvas.addEventListener('pointerdown', (e) => {
      touchStartX = e.clientX;
    });
    canvas.addEventListener('pointerup', (e) => {
      if (touchStartX === null) return;
      const dx = e.clientX - touchStartX;
      if (Math.abs(dx) > 24) {
        state.player.lane = Math.max(0, Math.min(CONFIG.lanes - 1, state.player.lane + (dx > 0 ? 1 : -1)));
      } else {
        fireVolt();
      }
      touchStartX = null;
    });

    setVehicle('CAR');
    requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
