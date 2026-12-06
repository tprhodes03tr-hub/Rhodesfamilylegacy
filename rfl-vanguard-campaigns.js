/**
 * rfl-vanguard-campaigns.js (v2.0 - Unified Campaign & Lore Layer)
 * Houses:
 *  1. Detroit '313 Grid (15-Lap Extended Pursuit -> Side-Scroll Renaissance Run, Gold/Orange/Blue Marrow Orbs,
 *     Red Chasing Droid Cars, Apache War Helicopters, Cousin Comms)
 *  2. Wakan Trench (3-Zone Abyssal Campaign, Assisting Submersible Wingman, Drill-Shield Breaker & Nanobot Boost)
 *  3. Vanguard Fleet (5-Cycle Top-Down -> Side-Scrolling Space Odyssey Transition, United Golden Tree /
 *     Double-Helix Women's Bloodline Beam across the 3 Squadron Ships, Amina Zazzau Ship-Transport Rescue)
 *  4. Cross-Sector Cousin Synergy & Safe Non-Destructive Wallet Bridge Hook
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded) return;
  window.RFLCampaignsLoaded = true;

  const CONFIG = {
    detroit: {
      totalLaps: 15,
      sideScrollStartLap: 11,
      orbs: {
        gold:   { pts: 500, label: 'GOLD MARROW',   fill: '#ffd54f', glow: 'rgba(255, 213, 79, 0.85)',  core: '#fff8e1' },
        orange: { pts: 250, label: 'ORANGE MARROW', fill: '#ff8a3d', glow: 'rgba(255, 138, 61, 0.85)',  core: '#fff3e0' },
        blue:   { pts: 150, label: 'DEEP BLUE',     fill: '#2979ff', glow: 'rgba(41, 121, 255, 0.85)',  core: '#e3f2fd' }
      }
    },
    wakan: {
      zones: [
        { zone: 1, depth: '165m', name: 'Continental Shelf', rigs: 3, shieldStrength: 100, wingmanTorps: 6 },
        { zone: 2, depth: '420m', name: 'Abyssal Rift',      rigs: 4, shieldStrength: 150, wingmanTorps: 9 },
        { zone: 3, depth: '890m', name: 'Tectonox Core',     rigs: 5, shieldStrength: 220, wingmanTorps: 12 }
      ]
    },
    fleet: {
      totalCycles: 5,
      sideScrollStartCycle: 4
    }
  };

  const COMMS = {
    detroit: [
      { lap: 1,  speaker: 'MARCUS PRIME (313)', text: 'Woodward Grid live! Gold, Orange, and Deep Blue Marrow orbs are on the asphalt—I got your back, cousins!' },
      { lap: 4,  speaker: 'WAKAN (TRENCH)',     text: 'Copy Marcus—sonar flagged extra Apache war choppers and red Syndicate interceptors ahead. Stay sharp!' },
      { lap: 8,  speaker: 'AMINA ZAZZAU',       text: 'Star-Chart sensors tracking your run, cousin. Weave those lanes and stack that Marrow energy!' },
      { lap: 11, speaker: 'MOTHER LUETTA',      text: 'VECTOR SHIFT: Side-scrolling corridor engaged! Five laps left to lock down Detroit!' },
      { lap: 14, speaker: 'SYMBIOTIC PRIME',    text: 'One lap after this, Marcus—bring it home for the bloodline!' }
    ],
    wakan: [
      { zone: 1, speaker: 'WAKAN (SUB-1)',      text: 'At 165m with my assisting submersible on wing. Cracking drill shields and launching torpedoes!' },
      { zone: 2, speaker: 'MARCUS PRIME (313)', text: 'Good copy, Wakan! Every drill rig you drop down there eases the Syndicate pressure up here!' },
      { zone: 3, speaker: 'NNAMDI PRIME',       text: '890m Abyssal Core reached! Wingman sub loaded with extra torpedoes and hull nanobots—I got your back!' }
    ],
    fleet: [
      { cycle: 1, speaker: 'NNAMDI PRIME',      text: 'Three-ship Vanguard formation locked! Golden Tree & double-helix bloodline beam online!' },
      { cycle: 2, speaker: 'SYMBIOTIC PRIME',   text: 'Raiders incoming on the flanks—keep the bloodline beam steady across all three hulls!' },
      { cycle: 4, speaker: 'AMINA ZAZZAU',      text: 'VECTOR SHIFT: Squadron rotated into horizontal Space Odyssey flight! Pushing straight for Chrono-Lock!' },
      { cycle: 5, speaker: 'MOTHER LUETTA',     text: 'Final cycle! Our ancestors and cousins stand with every ship in the line!' }
    ]
  };

  const state = {
    enabled: true,
    activeSector: 'detroit',      // 'detroit' | 'wakan' | 'fleet'
    perspective: 'top-down',      // 'top-down' | 'side-scroll'
    detroitLap: 1,
    wakanZoneIdx: 0,
    wakanShieldBroken: false,
    wakanWingmanY: 0.65,
    wakanWingmanTimer: 0,
    fleetCycle: 1,
    aminaRescueActive: false,
    aminaRescueTimer: 0,
    aminaRescueCooldown: 0,
    orbs: [],
    apaches: [],
    droidCars: [],
    helixPhase: 0,
    lastCommsKey: '',
    bannerText: '',
    bannerTimer: 0
  };

  // Safe non-destructive wallet/points payout helper (never mutates core bridge internals)
  function awardPoints(pts, reason) {
    try {
      if (window.RFLBridge && typeof window.RFLBridge.addPoints === 'function') {
        window.RFLBridge.addPoints(pts, reason);
      } else if (typeof window.addLegacyPoints === 'function') {
        window.addLegacyPoints(pts);
      }
    } catch (_) {
      // Keep gameplay running safely even if bridge isn't present
    }
  }

  function postComms(speaker, text) {
    state.bannerText = `${speaker}: "${text}"`;
    state.bannerTimer = 360;
    const el = document.querySelector('[data-rfl-walkie], .walkie-text, #walkie-text');
    if (el) el.textContent = state.bannerText;
  }

  function checkSectorComms() {
    let entry = null;
    let key = '';
    if (state.activeSector === 'detroit') {
      key = `detroit-${state.detroitLap}`;
      entry = COMMS.detroit.find(c => c.lap === state.detroitLap);
    } else if (state.activeSector === 'wakan') {
      const z = CONFIG.wakan.zones[state.wakanZoneIdx] || CONFIG.wakan.zones[0];
      key = `wakan-${z.zone}`;
      entry = COMMS.wakan.find(c => c.zone === z.zone);
    } else if (state.activeSector === 'fleet') {
      key = `fleet-${state.fleetCycle}`;
      entry = COMMS.fleet.find(c => c.cycle === state.fleetCycle);
    }
    if (entry && state.lastCommsKey !== key) {
      state.lastCommsKey = key;
      postComms(entry.speaker, entry.text);
    }
  }

  // --- DETROIT '313 GRID: GOLD, ORANGE & DEEP BLUE MARROW ORBS + APACHES + RED DROID CARS ---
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

  function renderDetroitLayer(ctx, width, height, playerRect) {
    if (Math.random() < 0.036 && state.orbs.length < 7) spawnDetroitOrb(width, height);
    if (Math.random() < 0.030 && (state.apaches.length + state.droidCars.length) < 6) spawnDetroitEnemy(width, height);

    // Marrow Orbs (Gold, Orange, Deep Blue)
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

      if (playerRect) {
        const dx = orb.x - (playerRect.x + playerRect.w * 0.5);
        const dy = orb.y - (playerRect.y + playerRect.h * 0.5);
        if (Math.hypot(dx, dy) < orb.r + 24) {
          awardPoints(spec.pts, spec.label);
          state.orbs.splice(i, 1);
          continue;
        }
      }
      if (orb.y > height + 40 || orb.x < -40) state.orbs.splice(i, 1);
    }

    // Red Chasing Droid Cars (always car silhouette)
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

    // Apache War Helicopters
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

  // --- WAKAN TRENCH: ASSISTING SUBMERSIBLE WINGMAN & DRILL-SHIELD BREAKER ---
  function triggerWakanWingmanSalvo() {
    state.wakanWingmanTimer = 150;
    state.wakanShieldBroken = true;
    awardPoints(200, 'WAKAN DRILL SHIELD BREACH');
    postComms('WAKAN WINGMAN SUB', 'Assisting sub firing homing torpedoes—drill shields cracked and hull nanobots deployed!');
  }

  function renderWakanLayer(ctx, width, height) {
    const zone = CONFIG.wakan.zones[state.wakanZoneIdx] || CONFIG.wakan.zones[0];
    const wingX = width * 0.18;
    const wingY = height * state.wakanWingmanY + Math.sin(state.helixPhase * 1.4) * 8;

    ctx.save();
    // Assisting sub silhouette + sonar pulse
    ctx.fillStyle = '#00bcd4';
    ctx.beginPath();
    ctx.ellipse(wingX, wingY, 24, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd54f';
    ctx.fillRect(wingX - 6, wingY - 15, 10, 6);

    if (state.wakanWingmanTimer > 0) {
      state.wakanWingmanTimer--;
      // Homing torpedo volley streak
      ctx.strokeStyle = '#ffd54f';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(wingX + 24, wingY);
      ctx.lineTo(width * 0.72, height * 0.75);
      ctx.stroke();
    }

    ctx.fillStyle = '#80deea';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(`ZONE ${zone.zone}/3 • ${zone.depth} • WINGMAN TORPS: ${zone.wingmanTorps}`, 18, height - 16);
    ctx.restore();
  }

  // --- VANGUARD FLEET: UNITED GOLDEN TREE / DOUBLE-HELIX BLOODLINE BEAM & AMINA RESCUE ---
  function renderUnitedBloodlineBeam(ctx, shipPositions) {
    if (!Array.isArray(shipPositions) || shipPositions.length < 2) return;
    state.helixPhase += 0.14;

    ctx.save();
    for (let i = 0; i < shipPositions.length - 1; i++) {
      const a = shipPositions[i];
      const b = shipPositions[i + 1];
      const steps = 16;

      // Golden Tree & Double-Helix intertwined strands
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
    postComms(
      'AMINA ZAZZAU',
      'I got your back, cousin! Star-Chart flagship locking tractor beam—extracting damaged ship and warping in a fresh hull!'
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
    if (typeof o.lap === 'number') state.detroitLap = o.lap;
    if (typeof o.cycle === 'number') state.fleetCycle = o.cycle;
    if (state.aminaRescueCooldown > 0) state.aminaRescueCooldown--;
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
      if (Array.isArray(o.shipPositions)) {
        renderUnitedBloodlineBeam(ctx, o.shipPositions);
      }
      renderAminaRescue(ctx, width, height);
    }

    // Status Pill
    ctx.save();
    ctx.fillStyle = 'rgba(10, 18, 32, 0.8)';
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(10, 10, 248, 26, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd54f';
    ctx.font = 'bold 11px monospace';
    const modeLabel = state.perspective === 'side-scroll' ? 'SIDE-SCROLL ODYSSEY' : 'TOP-DOWN GRID';
    const progressLabel = state.activeSector === 'detroit'
      ? `LAP ${state.detroitLap}/${CONFIG.detroit.totalLaps}`
      : state.activeSector === 'fleet'
        ? `CYCLE ${state.fleetCycle}/${CONFIG.fleet.totalCycles}`
        : `ZONE ${state.wakanZoneIdx + 1}/3`;
    ctx.fillText(`${progressLabel} • ${modeLabel}`, 18, 27);
    ctx.restore();
  }

  window.RFLCampaigns = {
    config: CONFIG,
    state,
    updateAndRender,
    drawRotatedSpaceSprite,
    renderUnitedBloodlineBeam,
    triggerAminaShipRescue,
    triggerWakanWingmanSalvo,
    advanceWakanZone: function () {
      state.wakanZoneIdx = (state.wakanZoneIdx + 1) % CONFIG.wakan.zones.length;
      state.wakanShieldBroken = false;
      return CONFIG.wakan.zones[state.wakanZoneIdx];
    },
    setSector: function (sector) {
      state.activeSector = sector;
      state.orbs = [];
      state.apaches = [];
      state.droidCars = [];
    }
  };
})();
