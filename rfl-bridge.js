(function initRFLBridge() {
  "use strict";

  const SHARED_WALLET_KEY = "rfl_legacy_save_v1";
  const LEGACY_WALLET_KEY = "rhodes_legacy_wallet";
  const BRIDGE_UPGRADES_KEY = "rfl_bridge_upgrades_v1";
  const BRAWLER_DEPLOY_COST_PTS = 15000;
  const BRAWLER_DEPLOY_COST_ORE = 500;

  const CUSTOM_SPRITE_FILES = {
    detroit: "marcus-prime-313-helix.png",
    wakan: "wakan-sub-side-helix.png",
    fleet: "vanguard-starship-top-helix.png"
  };

  const POWER_RANK_TITLES = {
    1: "Initiate",
    2: "Grid Operative",
    3: "Sovereign Conduit",
    4: "Prime Ascendant",
    5: "Living Nexus"
  };

  const ROSTER_PRESETS = [
    { id: "marcus_prime", name: "Marcus Prime", faction: "Vanguard", role: "Living Nexus • Bio-Electric Dynamo", accent: "#a855f7", power: "Electric Bolt & Marrow Globe Convergence" },
    { id: "nenambi_prime", name: "Nénambi Prime", faction: "Vanguard", role: "Frequency Sovereign • Bronze Bell Strategist", accent: "#f59e0b", power: "Solar Sovereign Resonance (Marrow Flash)" },
    { id: "simeonic_prime", name: "Simeonic Prime", faction: "Vanguard", role: "Sovereign Vanguard • Heavy Tactician", accent: "#38bdf8", power: "Kinetic Vanguard Overdrive" },
    { id: "wakan", name: "Wakan", faction: "Vanguard", role: "Trench & Orbital Commander", accent: "#2dd4bf", power: "Abyssal Sonar & Interceptor Grid" },
    { id: "mother_luetta", name: "Mother Luetta", faction: "Vanguard", role: "Ancestral Matriarch • Restoration Conduit", accent: "#fbbf24", power: "Marrow Renewal & Sanctum Ward" },
    { id: "xochitl", name: "Xochitl", faction: "Vanguard", role: "Solar Flame Operative", accent: "#fb7185", power: "Solar Flare Barrage" },
    { id: "chrono_lock", name: "Chrono-Lock", faction: "Syndicate", role: "Temporal Citadel Warden", accent: "#eab308", power: "Temporal Stasis & Phase Shift" },
    { id: "prism_ghost", name: "Prism-Ghost", faction: "Syndicate", role: "Refractive Phantom", accent: "#e2e8f0", power: "Prismatic Mirage & Phase Strike" },
    { id: "magma_weaver", name: "Magma-Weaver", faction: "Syndicate", role: "Tectonic Pyromancer", accent: "#f97316", power: "Molten Conduit & Magma Surge" },
    { id: "dread_harmonic", name: "Dread Harmonic", faction: "Syndicate", role: "Sonic Disruptor", accent: "#c084fc", power: "Sub-Bass Shockwave" },
    { id: "null_byte", name: "Null-Byte", faction: "Syndicate", role: "Signal Saboteur", accent: "#22d3ee", power: "Grid Scramble & Void Pulse" }
  ];

  const PALETTES = {
    solar_gold: { label: "Solar Gold", primary: "#451a03", trim: "#f59e0b", glow: "#fde047" },
    marrow_emerald: { label: "Marrow Emerald", primary: "#064e3b", trim: "#10b981", glow: "#6ee7b7" },
    electric_violet: { label: "Bio-Electric Violet", primary: "#2e1065", trim: "#a855f7", glow: "#e879f9" },
    syndicate_crimson: { label: "Syndicate Crimson", primary: "#450a0a", trim: "#ef4444", glow: "#fca5a5" },
    cyber_cyan: { label: "Cyber Cyan", primary: "#082f49", trim: "#0ea5e9", glow: "#7dd3fc" },
    obsidian_stealth: { label: "Stealth Obsidian", primary: "#090d16", trim: "#64748b", glow: "#cbd5e1" }
  };

  const SUIT_STYLES = [
    { id: "tactical_striker", label: "Tactical Striker Suit", costPts: 0, costOre: 0 },
    { id: "vanguard_titan", label: "Vanguard Heavy Plate", costPts: 12000, costOre: 400 },
    { id: "sovereign_mantle", label: "Sovereign Resonance Mantle", costPts: 25000, costOre: 900 },
    { id: "syndicate_wraith", label: "Syndicate Wraith Armor", costPts: 25000, costOre: 900 }
  ];

  const AURA_STYLES = [
    { id: "none", label: "Standard Pulse", costPts: 0, costOre: 0 },
    { id: "arc_lightning", label: "Bio-Electric Arc", costPts: 10000, costOre: 300 },
    { id: "solar_lion", label: "Solar Lion Halo", costPts: 22000, costOre: 800 },
    { id: "void_rift", label: "Rift Distortion Ring", costPts: 22000, costOre: 800 }
  ];

  const POWER_STACKS = [
    "Electric Bolt + Marrow Globe Convergence",
    "Solar Sovereign Resonance + Sonic Bell Pulse",
    "Temporal Stasis + Phase Strike",
    "Molten Conduit + Kinetic Shield",
    "Abyssal Sonar + Twin Rail Burst",
    "Trinity Surge + Sovereign Adaptation"
  ];

  const DEFAULT_UPGRADES = {
    detroitTier: 1,
    wakanTier: 1,
    fleetTier: 1,
    nanobotSlots: 2,
    aegisDuration: 1,
    trinitySpeed: 1,
    unlockedParts: ["suit:tactical_striker", "aura:none", "palette:solar_gold", "palette:electric_violet"],
    characterPowerLevels: {},
    customSkins: {},
    customFighter: {
      enabled: false,
      brawlerUnlocked: false,
      brawlerActive: false,
      powerLevel: 1,
      name: "Sovereign Custom",
      faction: "Vanguard",
      suitId: "tactical_striker",
      auraId: "none",
      paletteKey: "solar_gold",
      powerStack: POWER_STACKS[0]
    },
    streaks: {
      bestCycleScore: 0,
      bossesDefeated: 0,
      flawlessRuns: 0
    }
  };

  const marcusShieldState = {
    activeUntil: 0,
    shockwaveStartedAt: 0,
    shockwaveDurationMs: 650,
    turboUntil: 0,
    lastX: null,
    lastY: null,
    lastFrameTime: 0,
    barrierY: -120,
    gapLane: 1,
    buildingsScroll: 0
  };

  function triggerTurboBoost(durationMs) {
    const now = Date.now();
    const dur = typeof durationMs === "number" ? durationMs : 1500;
    marcusShieldState.turboUntil = Math.max(marcusShieldState.turboUntil, now + dur);
    try {
      window.dispatchEvent(
        new CustomEvent("rfl:marcusTurboSurge", {
          detail: { activeUntil: marcusShieldState.turboUntil, speedMultiplier: 1.85 }
        })
      );
    } catch (e) {}
  }

  function isTurboActive() {
    return Date.now() < marcusShieldState.turboUntil;
  }

  function triggerMarcusShield(customDurationMs) {
    const now = Date.now();
    const up = loadUpgrades();
    const tier = Math.min(6, Math.max(1, up.detroitTier || 1));
    const dur = typeof customDurationMs === "number" ? customDurationMs : 3200 + tier * 350;

    marcusShieldState.activeUntil = Math.max(marcusShieldState.activeUntil, now + dur);
    marcusShieldState.shockwaveStartedAt = now;

    const detail = {
      sector: "detroit",
      tier: tier,
      activeUntil: marcusShieldState.activeUntil,
      blastRadius: 110 + tier * 24,
      sideKnockback: 18 + tier * 6,
      x: marcusShieldState.lastX,
      y: marcusShieldState.lastY
    };

    try {
      window.dispatchEvent(new CustomEvent("rfl:marcusShieldShockwave", { detail: detail }));
    } catch (e) {}

    return detail;
  }

  function isMarcusShieldActive() {
    return Date.now() < marcusShieldState.activeUntil;
  }

  function drawMarcusShieldDome(ctx, x, y, drawW, drawH, tier) {
    const now = Date.now();
    const active = now < marcusShieldState.activeUntil;
    const turbo = now < marcusShieldState.turboUntil;
    const waveElapsed = now - marcusShieldState.shockwaveStartedAt;
    const waveActive = waveElapsed >= 0 && waveElapsed <= marcusShieldState.shockwaveDurationMs;

    marcusShieldState.lastX = x;
    marcusShieldState.lastY = y;

    const t = Math.min(6, Math.max(1, tier || 1));
    const tSec = now * 0.008;

    ctx.save();

    if (turbo) {
      const slipLen = 28 + t * 5;
      ctx.strokeStyle = "rgba(125, 211, 252, 0.72)";
      ctx.lineWidth = 2;
      [-1.15, -0.65, 0.65, 1.15].forEach(function (laneFactor) {
        const lx = x + laneFactor * drawW * 0.55;
        ctx.beginPath();
        ctx.moveTo(lx, y - drawH * 0.45);
        ctx.lineTo(lx, y + drawH * 0.45 + slipLen);
        ctx.stroke();
      });
    }

    if (!active && !waveActive) {
      ctx.restore();
      return;
    }

    const domeRx = Math.max(drawW, drawH) * (0.66 + t * 0.03);
    const domeRy = Math.max(drawW, drawH) * (0.62 + t * 0.03);

    if (waveActive) {
      const progress = waveElapsed / marcusShieldState.shockwaveDurationMs;
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const alpha = Math.max(0, 1 - progress);
      const ringRadius = Math.max(drawW, drawH) * (0.55 + easeOut * (1.25 + t * 0.14));

      const waveGrad = ctx.createRadialGradient(x, y, ringRadius * 0.65, x, y, ringRadius);
      waveGrad.addColorStop(0, "transparent");
      waveGrad.addColorStop(0.75, "rgba(56, 189, 248, " + (alpha * 0.28).toFixed(3) + ")");
      waveGrad.addColorStop(1, "rgba(253, 224, 71, " + (alpha * 0.55).toFixed(3) + ")");
      ctx.fillStyle = waveGrad;
      ctx.beginPath();
      ctx.arc(x, y, ringRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(125, 211, 252, " + (alpha * 0.9).toFixed(3) + ")";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, ringRadius, 0, Math.PI * 2);
      ctx.stroke();

      [-1, 1].forEach(function (side) {
        const startX = x + side * (drawW * 0.42);
        const endX = x + side * (drawW * (0.85 + easeOut * (1.35 + t * 0.15)));
        const midX = (startX + endX) * 0.5;

        ctx.strokeStyle = "rgba(254, 240, 138, " + (alpha * 0.95).toFixed(3) + ")";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(startX, y - 6);
        ctx.lineTo(midX, y - 16 + Math.sin(tSec * 2) * 6);
        ctx.lineTo(endX, y - 4);
        ctx.moveTo(startX, y + 6);
        ctx.lineTo(midX, y + 16 - Math.cos(tSec * 2) * 6);
        ctx.lineTo(endX, y + 4);
        ctx.stroke();
      });
    }

    if (active) {
      const remainingMs = marcusShieldState.activeUntil - now;
      const flicker = remainingMs < 700 ? 0.5 + 0.5 * Math.sin(now * 0.04) : 1;

      const domeGrad = ctx.createRadialGradient(
        x,
        y - domeRy * 0.15,
        domeRx * 0.15,
        x,
        y,
        domeRx
      );
      domeGrad.addColorStop(0, "rgba(125, 211, 252, " + (0.06 * flicker).toFixed(3) + ")");
      domeGrad.addColorStop(0.7, "rgba(56, 189, 248, " + (0.22 * flicker).toFixed(3) + ")");
      domeGrad.addColorStop(1, "rgba(251, 191, 36, " + (0.42 * flicker).toFixed(3) + ")");

      ctx.fillStyle = domeGrad;
      ctx.beginPath();
      ctx.ellipse(x, y, domeRx, domeRy, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(125, 211, 252, " + (0.88 * flicker).toFixed(3) + ")";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(x, y, domeRx, domeRy, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(254, 240, 138, " + (0.85 * flicker).toFixed(3) + ")";
      ctx.lineWidth = 1.6;
      for (let a = 0; a < 4; a++) {
        const baseAngle = tSec + (a * Math.PI) / 2;
        const x1 = x + Math.cos(baseAngle) * (domeRx * 0.85);
        const y1 = y + Math.sin(baseAngle) * (domeRy * 0.85);
        const x2 = x + Math.cos(baseAngle + 0.35) * domeRx;
        const y2 = y + Math.sin(baseAngle + 0.35) * domeRy;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo((x1 + x2) * 0.5 + Math.sin(tSec * 3 + a) * 4, (y1 + y2) * 0.5);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  // =========================================================================
  // DETROIT GRID UPGRADE: WAR RIG, PURSUIT CARS, STREET GRID & SIDE BUILDINGS
  // =========================================================================
  function drawSyndicateWarRigOverlay(ctx, x, y, w, h) {
    if (!ctx || w < 24 || h < 18) return;
    const now = Date.now() * 0.008;
    const cx = x + w / 2;
    const cy = y + h / 2;

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Heavy Syndicate War Rig armored body
    const hullGrad = ctx.createLinearGradient(x, y, x, y + h);
    hullGrad.addColorStop(0, "#19070b");
    hullGrad.addColorStop(0.5, "#380b14");
    hullGrad.addColorStop(1, "#140408");

    ctx.fillStyle = hullGrad;
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x + 5, y);
    ctx.lineTo(x + w - 5, y);
    ctx.lineTo(x + w + 2, y + h * 0.28);
    ctx.lineTo(x + w - 2, y + h - 3);
    ctx.lineTo(x + 2, y + h - 3);
    ctx.lineTo(x - 2, y + h * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Twin heavy side turbine / missile pods
    [-1, 1].forEach(function (side) {
      const podW = Math.max(7, w * 0.14);
      const podH = Math.max(14, h * 0.52);
      const px = side < 0 ? x - podW * 0.65 : x + w - podW * 0.35;
      const py = cy - podH / 2;
      ctx.fillStyle = "#090d16";
      ctx.strokeStyle = "#fb923c";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(px, py, podW, podH, 2.5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ef4444";
      ctx.fillRect(px + 1.5, py + podH - 4, podW - 3, 3);
    });

    // Armored front ram prongs
    ctx.fillStyle = "#7f1d1d";
    ctx.strokeStyle = "#fca5a5";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + 4, y + h - 2);
    ctx.lineTo(x + w * 0.22, y + h + 5);
    ctx.lineTo(x + w * 0.36, y + h - 2);
    ctx.moveTo(x + w - 4, y + h - 2);
    ctx.lineTo(x + w * 0.78, y + h + 5);
    ctx.lineTo(x + w * 0.64, y + h - 2);
    ctx.fill();
    ctx.stroke();

    // Glowing Syndicate core & hazard bar
    const pulse = 0.72 + 0.28 * Math.sin(now * 1.5);
    ctx.fillStyle = "rgba(239, 68, 68, " + (0.38 * pulse).toFixed(2) + ")";
    ctx.beginPath();
    ctx.arc(cx, cy, Math.min(w, h) * 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(x + w * 0.18, y + h * 0.58, w * 0.64, Math.max(5, h * 0.16));

    ctx.restore();
  }

  function drawSyndicatePursuitCarOverlay(ctx, x, y, w, h) {
    if (!ctx || w < 14 || h < 18) return;
    const cx = x + w / 2;

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Sleek dark-crimson pursuit interceptor silhouette
    ctx.fillStyle = "#24070d";
    ctx.strokeStyle = "#f87171";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx, y + h + 2);
    ctx.lineTo(x + w - 2, y + h * 0.7);
    ctx.lineTo(x + w - 3, y + 3);
    ctx.lineTo(x + 3, y + 3);
    ctx.lineTo(x + 2, y + h * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dark armored canopy
    ctx.fillStyle = "#090d16";
    ctx.beginPath();
    ctx.roundRect(x + w * 0.22, y + h * 0.22, w * 0.56, h * 0.34, 3);
    ctx.fill();

    // Glowing crimson rear lights & amber grille strip
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(x + 3, y + 2, Math.max(4, w * 0.22), 3);
    ctx.fillRect(x + w - 3 - Math.max(4, w * 0.22), y + 2, Math.max(4, w * 0.22), 3);

    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(cx - w * 0.2, y + h - 4, w * 0.4, 2.5);

    ctx.restore();
  }

  function drawDetroitCityEdgeAndGrid(ctx, cw, ch, dt, turbo) {
    const speedMult = turbo ? 2.2 : 1.0;
    marcusShieldState.buildingsScroll =
      (marcusShieldState.buildingsScroll + 95 * speedMult * dt) % 160;
    const scroll = marcusShieldState.buildingsScroll;

    ctx.save();

    // Subtle city grid horizontal cross-ticks along Woodward Avenue
    ctx.strokeStyle = turbo ? "rgba(56, 189, 248, 0.22)" : "rgba(148, 163, 184, 0.09)";
    ctx.lineWidth = 1;
    const roadLeft = cw * 0.14;
    const roadRight = cw * 0.86;
    const stepY = 56;
    const offsetY = (scroll * 1.4) % stepY;
    for (let gy = offsetY; gy < ch; gy += stepY) {
      ctx.beginPath();
      ctx.moveTo(roadLeft, gy);
      ctx.lineTo(roadRight, gy);
      ctx.stroke();
    }

    // Slim architectural buildings along left & right edges (framed cleanly outside lanes)
    const sideW = Math.max(12, cw * 0.11);
    const leftSpecs = [
      { h: 78, w: sideW * 0.92, winColor: "rgba(56, 189, 248, 0.32)" },
      { h: 112, w: sideW, winColor: "rgba(251, 191, 36, 0.28)" },
      { h: 64, w: sideW * 0.85, winColor: "rgba(168, 85, 247, 0.30)" }
    ];
    const rightSpecs = [
      { h: 96, w: sideW, winColor: "rgba(251, 191, 36, 0.28)" },
      { h: 70, w: sideW * 0.88, winColor: "rgba(56, 189, 248, 0.32)" },
      { h: 118, w: sideW * 0.95, winColor: "rgba(45, 212, 191, 0.28)" }
    ];

    for (let b = -1; b < 4; b++) {
      const baseY = b * 160 + scroll;

      // Left edge building
      const lSpec = leftSpecs[Math.abs(b) % leftSpecs.length];
      ctx.fillStyle = "rgba(9, 13, 22, 0.86)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.24)";
      ctx.lineWidth = 1;
      ctx.fillRect(2, baseY, lSpec.w, lSpec.h);
      ctx.strokeRect(2, baseY, lSpec.w, lSpec.h);

      ctx.fillStyle = lSpec.winColor;
      for (let wy = baseY + 10; wy < baseY + lSpec.h - 10; wy += 14) {
        ctx.fillRect(6, wy, 3, 5);
        if (lSpec.w > 18) ctx.fillRect(lSpec.w - 6, wy, 3, 5);
      }

      // Right edge building
      const rSpec = rightSpecs[Math.abs(b) % rightSpecs.length];
      const rx = cw - rSpec.w - 2;
      ctx.fillStyle = "rgba(9, 13, 22, 0.86)";
      ctx.strokeStyle = "rgba(251, 191, 36, 0.24)";
      ctx.lineWidth = 1;
      ctx.fillRect(rx, baseY, rSpec.w, rSpec.h);
      ctx.strokeRect(rx, baseY, rSpec.w, rSpec.h);

      ctx.fillStyle = rSpec.winColor;
      for (let wy = baseY + 12; wy < baseY + rSpec.h - 10; wy += 14) {
        ctx.fillRect(rx + 4, wy, 3, 5);
        if (rSpec.w > 18) ctx.fillRect(rx + rSpec.w - 7, wy, 3, 5);
      }
    }

    ctx.restore();
  }

  function renderDetroitGridEnhancements(canvas) {
    if (!canvas || canvas.id === "skyCanvas") return;
    const ctx = canvas.getContext("2d");
    if (!ctx || !canvas.width || !canvas.height) return;

    const now = Date.now();
    const dt = marcusShieldState.lastFrameTime
      ? Math.min(0.05, (now - marcusShieldState.lastFrameTime) / 1000)
      : 0.016;
    marcusShieldState.lastFrameTime = now;

    const turbo = now < marcusShieldState.turboUntil;
    const speedFactor = turbo ? 2.15 : 1.0;

    // 1. Detroit grid lines + slim edge buildings
    drawDetroitCityEdgeAndGrid(ctx, canvas.width, canvas.height, dt, turbo);

    // 2. Turbo speed streaks along Woodward Avenue
    if (turbo) {
      ctx.save();
      const cw = canvas.width;
      const ch = canvas.height;
      ctx.strokeStyle = "rgba(125, 211, 252, 0.36)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 14; i++) {
        const laneX = cw * (0.16 + ((i * 37) % 68) / 100);
        const streakY = ((now * 0.68 + i * 95) % (ch + 80)) - 40;
        ctx.beginPath();
        ctx.moveTo(laneX, streakY);
        ctx.lineTo(laneX, streakY + 34);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Red glowing barrier walls with shifting dodge gap
    marcusShieldState.barrierY += 135 * speedFactor * dt;
    if (marcusShieldState.barrierY > canvas.height + 40) {
      marcusShieldState.barrierY = -36;
      marcusShieldState.gapLane = (marcusShieldState.gapLane + 1 + (Math.floor(now / 1000) % 2)) % 3;
    }

    const by = marcusShieldState.barrierY;
    if (by > -20 && by < canvas.height + 20) {
      const roadLeft = canvas.width * 0.15;
      const roadW = canvas.width * 0.7;
      const laneW = roadW / 3;
      const gap = marcusShieldState.gapLane;

      ctx.save();
      ctx.shadowColor = "#ef4444";
      ctx.shadowBlur = 12;
      ctx.fillStyle = "rgba(239, 68, 68, 0.85)";
      ctx.strokeStyle = "#fecaca";
      ctx.lineWidth = 1.5;

      for (let l = 0; l < 3; l++) {
        if (l === gap) continue;
        const segX = roadLeft + l * laneW + 4;
        const segW = Math.max(12, laneW - 8);
        ctx.beginPath();
        ctx.roundRect(segX, by - 4, segW, 8, 3);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Upgrade plain red rectangular war rig & generic red pursuit cars on canvas
    try {
      const cw = canvas.width;
      const ch = canvas.height;
      const sampleW = Math.min(cw, 480);
      const sampleH = Math.min(ch, 520);
      const imgData = ctx.getImageData(0, 0, sampleW, sampleH).data;

      for (let row = 36; row < sampleH * 0.82; row += 10) {
        let runStart = -1;
        let runLen = 0;
        for (let col = 24; col < sampleW - 24; col += 4) {
          const idx = (row * sampleW + col) * 4;
          const r = imgData[idx];
          const g = imgData[idx + 1];
          const b = imgData[idx + 2];
          const isRedRim = r > 155 && g < 95 && b < 95;
          if (isRedRim) {
            if (runStart === -1) runStart = col;
            runLen += 4;
          } else {
            if (runLen >= 52 && runLen <= 200) {
              // Wide Syndicate War Rig ahead
              drawSyndicateWarRigOverlay(ctx, runStart, row - 6, runLen, 44);
              row += 34;
              break;
            } else if (runLen >= 18 && runLen < 52) {
              // Generic red pursuit car chasing you
              drawSyndicatePursuitCarOverlay(ctx, runStart, row - 6, runLen, Math.max(26, runLen * 1.15));
              row += 22;
              break;
            }
            runStart = -1;
            runLen = 0;
          }
        }
      }
    } catch (e) {}
  }

  function startDetroitOverlayPulse() {
    if (window._rflDetroitPulseStarted) return;
    window._rflDetroitPulseStarted = true;

    function tick() {
      const txt = (document.body && document.body.innerText ? document.body.innerText : "").toLowerCase();
      const onDetroit = txt.indexOf("detroit '313 grid") !== -1 || txt.indexOf("woodward avenue") !== -1;
      if (onDetroit) {
        const canvases = document.querySelectorAll("canvas");
        canvases.forEach(function (c) {
          if (c.id !== "skyCanvas" && c.width > 120 && c.height > 120) {
            renderDetroitGridEnhancements(c);
          }
        });
      }
      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  function installDetroitAndShieldListeners() {
    if (window._rflShieldControlBound) return;
    window._rflShieldControlBound = true;

    document.addEventListener(
      "click",
      function (ev) {
        const target = ev.target && ev.target.closest ? ev.target.closest("button,[role='button'],.btn") : ev.target;
        if (!target) return;
        const label = ((target.textContent || "") + " " + (target.id || "")).toLowerCase();
        if (label.indexOf("shockwave") !== -1 || label.indexOf("shield") !== -1) {
          triggerMarcusShield();
        }
        if (label.indexOf("turbo") !== -1 || label.indexOf("boost") !== -1) {
          triggerTurboBoost(1600);
        }
      },
      true
    );

    window.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowUp" || ev.key === "w" || ev.key === "W" || ev.code === "Space") {
        triggerTurboBoost(1100);
      }
    });
  }

  function getRootPrefix() {
    const pathLower = window.location.pathname.toLowerCase();
    const inSubfolder =
      pathLower.indexOf("/vanguard/") !== -1 || pathLower.endsWith("/vanguard");
    return inSubfolder ? "../" : "./";
  }

  function loadCustomSpriteImages() {
    const prefix = getRootPrefix();
    const loaded = {};
    Object.keys(CUSTOM_SPRITE_FILES).forEach(function (sector) {
      const img = new Image();
      img.src = prefix + CUSTOM_SPRITE_FILES[sector];
      loaded[sector] = img;
    });
    return loaded;
  }

  const CUSTOM_SPRITES = loadCustomSpriteImages();

  function loadSaveState() {
    try {
      const raw = localStorage.getItem(SHARED_WALLET_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function loadWalletState() {
    try {
      const raw = localStorage.getItem(LEGACY_WALLET_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function loadUpgrades() {
    try {
      const raw = localStorage.getItem(BRIDGE_UPGRADES_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      const merged = Object.assign({}, DEFAULT_UPGRADES, parsed, {
        unlockedParts: Array.isArray(parsed.unlockedParts)
          ? parsed.unlockedParts.slice()
          : DEFAULT_UPGRADES.unlockedParts.slice(),
        characterPowerLevels: Object.assign(
          {},
          DEFAULT_UPGRADES.characterPowerLevels,
          parsed.characterPowerLevels || {}
        ),
        customSkins: Object.assign({}, DEFAULT_UPGRADES.customSkins, parsed.customSkins || {}),
        customFighter: Object.assign(
          {},
          DEFAULT_UPGRADES.customFighter,
          parsed.customFighter || {}
        ),
        streaks: Object.assign({}, DEFAULT_UPGRADES.streaks, parsed.streaks || {})
      });
      return merged;
    } catch (e) {
      return Object.assign({}, DEFAULT_UPGRADES);
    }
  }

  function saveUpgrades(upgrades) {
    try {
      localStorage.setItem(BRIDGE_UPGRADES_KEY, JSON.stringify(upgrades));
      const state = loadSaveState();
      state.upgrades = upgrades;
      state.customFighter = upgrades.customFighter;
      state.customSkins = upgrades.customSkins;
      state.characterPowerLevels = upgrades.characterPowerLevels;
      localStorage.setItem(SHARED_WALLET_KEY, JSON.stringify(state));

      try {
        window.dispatchEvent(
          new CustomEvent("rfl:forgeUpdated", { detail: { upgrades: upgrades } })
        );
      } catch (evtErr) {}
    } catch (e) {}
  }

  function syncBridgeWallet(deltaHubPts, deltaOre, deltaLegacyPts) {
    try {
      const state = loadSaveState();
      const wallet = loadWalletState();

      let legacyScore =
        typeof state.points === "number"
          ? state.points
          : typeof wallet.legacyScore === "number"
          ? wallet.legacyScore
          : 0;
      let hubPoints =
        typeof state.hubPoints === "number"
          ? state.hubPoints
          : typeof wallet.hubPoints === "number"
          ? wallet.hubPoints
          : 0;
      let larimarOre =
        typeof state.larimarOre === "number"
          ? state.larimarOre
          : typeof wallet.larimarOre === "number"
          ? wallet.larimarOre
          : 0;

      if (typeof deltaLegacyPts === "number" && deltaLegacyPts !== 0) {
        legacyScore = Math.max(0, legacyScore + deltaLegacyPts);
      }
      if (typeof deltaHubPts === "number" && deltaHubPts !== 0) {
        hubPoints = Math.max(0, hubPoints + deltaHubPts);
      }
      if (typeof deltaOre === "number" && deltaOre !== 0) {
        larimarOre = Math.max(0, larimarOre + deltaOre);
      }

      state.points = legacyScore;
      state.hubPoints = hubPoints;
      state.larimarOre = larimarOre;
      state.upgrades = loadUpgrades();
      state.updatedAt = Date.now();

      wallet.legacyScore = legacyScore;
      wallet.hubPoints = hubPoints;
      wallet.larimarOre = larimarOre;
      wallet.upgrades = state.upgrades;
      wallet.updatedAt = Date.now();

      localStorage.setItem(SHARED_WALLET_KEY, JSON.stringify(state));
      localStorage.setItem(LEGACY_WALLET_KEY, JSON.stringify(wallet));

      return { legacyScore: legacyScore, hubPoints: hubPoints, larimarOre: larimarOre };
    } catch (e) {
      return { legacyScore: 0, hubPoints: 0, larimarOre: 0 };
    }
  }

  function spendHubAndOre(ptsCost, oreCost) {
    const latest = syncBridgeWallet(0, 0, 0);
    if (latest.hubPoints < ptsCost || latest.larimarOre < oreCost) return false;
    syncBridgeWallet(-ptsCost, -oreCost, 0);
    return true;
  }

  function getPowerLevelCost(curLevel) {
    const costs = {
      1: { pts: 8000, ore: 200 },
      2: { pts: 18000, ore: 600 },
      3: { pts: 35000, ore: 1400 },
      4: { pts: 60000, ore: 2500 }
    };
    return costs[curLevel] || { pts: 60000, ore: 2500 };
  }

  function getCharacterPowerLevel(characterId) {
    const up = loadUpgrades();
    if (characterId === "custom_fighter") {
      return Math.min(5, Math.max(1, (up.customFighter && up.customFighter.powerLevel) || 1));
    }
    return Math.min(5, Math.max(1, (up.characterPowerLevels && up.characterPowerLevels[characterId]) || 1));
  }

  function getPowerMultiplier(level) {
    const lv = Math.min(5, Math.max(1, level || 1));
    return Number((1 + (lv - 1) * 0.2).toFixed(2));
  }

  function navigateHubRoute(routeKey) {
    if (typeof window.persistPrefs === "function") {
      try { window.persistPrefs(); } catch (e) {}
    }
    if (typeof window.syncUnifiedWallet === "function") {
      try { window.syncUnifiedWallet(0, null, 0); } catch (e) {}
    } else {
      syncBridgeWallet(0, 0, 0);
    }

    const prefix = getRootPrefix();
    const routeMap = {
      hub: { url: prefix + "index.html", view: "marrow_matrix" },
      resonance: { url: prefix + "vanguard.html", view: "resonance_hub" },
      command_deck: { url: prefix + "Games.html?from=combat_portal", view: "command_deck" }
    };

    const cfg = routeMap[routeKey] || routeMap.hub;

    if (window.parent && window.parent !== window) {
      try {
        window.parent.postMessage(
          {
            source: "rfl-bridge",
            type: "NAVIGATE_HUB",
            route: routeKey,
            view: cfg.view,
            url: cfg.url
          },
          "*"
        );
        return;
      } catch (e) {}
    }

    window.location.href = cfg.url;
  }

  // =========================================================================
  // 1. 6-TIER PROCEDURAL SPRITE ATLAS + CUSTOM HELIX SPRITE EVOLUTION
  // =========================================================================
  function createSpriteCanvas(w, h, drawFn) {
    const c = document.createElement("canvas");
    c.width = w * 2;
    c.height = h * 2;
    const ctx = c.getContext("2d");
    ctx.scale(2, 2);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    drawFn(ctx, w, h);
    return c;
  }

  function getSixTierPalette(sector, tier) {
    if (sector === "detroit") {
      const table = {
        1: { label: "Cyber Cyan", primary: "#1e293b", trim: "#38bdf8", glow: "#7dd3fc" },
        2: { label: "Bio-Electric Violet", primary: "#311042", trim: "#a855f7", glow: "#e879f9" },
        3: { label: "Solar Gold", primary: "#18181b", trim: "#f59e0b", glow: "#fde047" },
        4: { label: "Marrow Emerald", primary: "#064e3b", trim: "#34d399", glow: "#a7f3d0" },
        5: { label: "Syndicate Crimson", primary: "#450a0a", trim: "#f87171", glow: "#fecaca" },
        6: { label: "Sovereign Prime", primary: "#1e1b4b", trim: "#fbbf24", glow: "#fef08a" }
      };
      return table[tier] || table[1];
    }
    if (sector === "wakan") {
      const table = {
        1: { label: "Abyssal Teal", hull: "#0f766e", plate: "#2dd4bf", larimar: "#67e8f9", trim: "#2dd4bf", glow: "#67e8f9" },
        2: { label: "Trench Cobalt", hull: "#0369a1", plate: "#38bdf8", larimar: "#bae6fd", trim: "#38bdf8", glow: "#bae6fd" },
        3: { label: "Solar Gold", hull: "#1e1b4b", plate: "#f59e0b", larimar: "#fde047", trim: "#f59e0b", glow: "#fde047" },
        4: { label: "Marrow Emerald", hull: "#134e4a", plate: "#34d399", larimar: "#6ee7b7", trim: "#34d399", glow: "#6ee7b7" },
        5: { label: "Nebula Violet", hull: "#311042", plate: "#e879f9", larimar: "#f5d0fe", trim: "#e879f9", glow: "#f5d0fe" },
        6: { label: "Sovereign Prime", hull: "#451a03", plate: "#fbbf24", larimar: "#fef08a", trim: "#fbbf24", glow: "#fef08a" }
      };
      return table[tier] || table[1];
    }
    const table = {
      1: { label: "Starlight Cyan", body: "#1e293b", edge: "#38bdf8", core: "#38bdf8", trim: "#38bdf8", glow: "#7dd3fc" },
      2: { label: "Solar Amber", body: "#172554", edge: "#f59e0b", core: "#67e8f9", trim: "#f59e0b", glow: "#fde047" },
      3: { label: "Royal Gold", body: "#27143b", edge: "#fbbf24", core: "#fde047", trim: "#fbbf24", glow: "#fef08a" },
      4: { label: "Marrow Emerald", body: "#064e3b", edge: "#10b981", core: "#a7f3d0", trim: "#10b981", glow: "#6ee7b7" },
      5: { label: "Crimson Nova", body: "#450a0a", edge: "#f43f5e", core: "#fda4af", trim: "#f43f5e", glow: "#fecdd3" },
      6: { label: "Living Nexus", body: "#2e1065", edge: "#f59e0b", core: "#fef08a", trim: "#fbbf24", glow: "#fef08a" }
    };
    return table[tier] || table[1];
  }

  function buildSixTierSpriteAtlas() {
    const atlas = { detroit: {}, wakan: {}, fleet: {} };

    for (let t = 1; t <= 6; t++) {
      const tier = t;
      atlas.detroit[tier] = createSpriteCanvas(68, 102, function (ctx, w, h) {
        const cx = w / 2;
        const pal = getSixTierPalette("detroit", tier);
        const overTier = Math.max(0, tier - 3);

        const beamGrad = ctx.createLinearGradient(cx, 24, cx, 0);
        beamGrad.addColorStop(0, tier >= 3 ? "rgba(254, 240, 138, 0.34)" : pal.glow + "48");
        beamGrad.addColorStop(1, "transparent");
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(cx - 12, 24);
        ctx.lineTo(cx - 26, 0);
        ctx.lineTo(cx - 4, 0);
        ctx.moveTo(cx + 12, 24);
        ctx.lineTo(cx + 4, 0);
        ctx.lineTo(cx + 26, 0);
        ctx.fill();

        ctx.fillStyle = pal.glow;
        const plumeLen = Math.min(16, 8 + tier * 1.4);
        ctx.beginPath();
        ctx.moveTo(cx - 11, h - 10);
        ctx.lineTo(cx - 7, h - 10 + plumeLen);
        ctx.lineTo(cx - 3, h - 10);
        ctx.moveTo(cx + 3, h - 10);
        ctx.lineTo(cx + 7, h - 10 + plumeLen);
        ctx.lineTo(cx + 11, h - 10);
        ctx.fill();

        ctx.fillStyle = "#090d16";
        [
          [11, 24],
          [w - 17, 24],
          [10, h - 36],
          [w - 16, h - 36]
        ].forEach(function (pos) {
          ctx.fillRect(pos[0], pos[1], 6, 14);
          ctx.fillStyle = pal.trim;
          ctx.fillRect(pos[0] + 2, pos[1] + 3, 2, 8);
          ctx.fillStyle = "#090d16";
        });

        if (tier >= 2) {
          ctx.fillStyle = pal.trim;
          ctx.beginPath();
          ctx.moveTo(15, 36);
          ctx.lineTo(6 - overTier, 52);
          ctx.lineTo(15, 68);
          ctx.moveTo(w - 15, 36);
          ctx.lineTo(w - 6 + overTier, 52);
          ctx.lineTo(w - 15, 68);
          ctx.fill();
        }

        ctx.fillStyle = pal.primary;
        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = tier >= 4 ? 2.6 : 2.2;
        ctx.beginPath();
        ctx.moveTo(cx, 7);
        ctx.lineTo(cx + 18, 27);
        ctx.lineTo(cx + 20, h - 13);
        ctx.lineTo(cx - 20, h - 13);
        ctx.lineTo(cx - 18, 27);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#020617";
        ctx.beginPath();
        ctx.moveTo(cx - 12, 35);
        ctx.lineTo(cx + 12, 35);
        ctx.lineTo(cx + 10, 49);
        ctx.lineTo(cx - 10, 49);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = pal.glow;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.strokeStyle = pal.glow;
        ctx.lineWidth = tier >= 3 ? 2.5 : 1.8;
        ctx.beginPath();
        ctx.moveTo(cx - 4, 13);
        ctx.lineTo(cx - 4, h - 17);
        ctx.moveTo(cx + 4, 13);
        ctx.lineTo(cx + 4, h - 17);
        ctx.stroke();

        if (tier >= 3) {
          ctx.fillStyle = pal.trim;
          ctx.fillRect(cx - 22, h - 17, 44, 5);
          ctx.beginPath();
          ctx.arc(cx, 61, 4.5 + overTier * 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    for (let t = 1; t <= 6; t++) {
      const tier = t;
      atlas.wakan[tier] = createSpriteCanvas(104, 60, function (ctx, w, h) {
        const cy = h / 2;
        const pal = getSixTierPalette("wakan", tier);
        const overTier = Math.max(0, tier - 3);

        ctx.strokeStyle = pal.larimar + "77";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w - 14, cy, 12 + tier * 2.5, -0.75, 0.75);
        ctx.stroke();

        ctx.fillStyle = pal.plate;
        ctx.beginPath();
        ctx.moveTo(18, cy - 10 - overTier);
        ctx.lineTo(6, cy - 18 - overTier);
        ctx.lineTo(12, cy);
        ctx.lineTo(6, cy + 18 + overTier);
        ctx.lineTo(18, cy + 10 + overTier);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = pal.larimar;
        ctx.fillRect(2, cy - 3, 7, 6);

        ctx.fillStyle = pal.hull;
        ctx.strokeStyle = pal.plate;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(38, cy - 22, 24 + Math.min(12, tier * 2), 12, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pal.hull;
        ctx.beginPath();
        ctx.ellipse(54, cy, 38 + Math.min(6, tier), 13 + Math.min(4, tier), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = pal.larimar;
        ctx.lineWidth = 1.5;
        for (let i = 0; i < Math.min(5, tier + 1); i++) {
          const rx = 34 + i * 11;
          ctx.beginPath();
          ctx.moveTo(rx, cy - 10);
          ctx.lineTo(rx, cy + 10);
          ctx.stroke();
        }

        ctx.fillStyle = "#bae6fd";
        ctx.beginPath();
        ctx.arc(82, cy - 2, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = pal.plate;
        ctx.fillRect(74, cy + 6, 12, 3);
        if (tier >= 2) ctx.fillRect(70, cy - 10, 12, 3);
        if (tier >= 3) ctx.fillRect(78, cy + 11, 12, 3);
        if (tier >= 4) {
          ctx.strokeStyle = pal.larimar;
          ctx.beginPath();
          ctx.ellipse(54, cy, 45, 21, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      });
    }

    for (let t = 1; t <= 6; t++) {
      const tier = t;
      atlas.fleet[tier] = createSpriteCanvas(84, 84, function (ctx, w, h) {
        const cx = w / 2;
        const pal = getSixTierPalette("fleet", tier);
        const overTier = Math.max(0, tier - 3);
        const wingSpread = 28 + Math.min(12, tier * 2.5);

        ctx.fillStyle = pal.core;
        const thrusters = tier === 1 ? [cx] : tier === 2 ? [cx - 12, cx + 12] : [cx - 16, cx, cx + 16];
        thrusters.forEach(function (tx) {
          ctx.beginPath();
          ctx.moveTo(tx - 4, h - 16);
          ctx.lineTo(tx, h - 16 + Math.min(16, 8 + tier * 1.5));
          ctx.lineTo(tx + 4, h - 16);
          ctx.fill();
        });

        ctx.fillStyle = pal.body;
        ctx.strokeStyle = pal.edge;
        ctx.lineWidth = tier >= 4 ? 2.5 : 2;
        ctx.beginPath();
        ctx.moveTo(cx, 10);
        ctx.lineTo(cx + 14, 34);
        ctx.lineTo(cx + wingSpread, 54);
        ctx.lineTo(cx + 22, 66);
        ctx.lineTo(cx + 10, 62);
        ctx.lineTo(cx - 10, 62);
        ctx.lineTo(cx - 22, 66);
        ctx.lineTo(cx - wingSpread, 54);
        ctx.lineTo(cx - 14, 34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        if (tier >= 2) {
          ctx.fillStyle = pal.edge;
          ctx.beginPath();
          ctx.moveTo(cx - 9, 26);
          ctx.lineTo(cx - 22 - overTier, 34);
          ctx.lineTo(cx - 10, 38);
          ctx.moveTo(cx + 9, 26);
          ctx.lineTo(cx + 22 + overTier, 34);
          ctx.lineTo(cx + 10, 38);
          ctx.fill();
        }

        ctx.fillStyle = "#020617";
        ctx.beginPath();
        ctx.ellipse(cx, 36, 5, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = pal.core;
        ctx.stroke();

        ctx.fillStyle = pal.core;
        ctx.fillRect(cx - wingSpread + 2, 44, 3, 12);
        ctx.fillRect(cx + wingSpread - 5, 44, 3, 12);
      });
    }

    return atlas;
  }

  const SPRITE_ATLAS = buildSixTierSpriteAtlas();

  function drawTierAuraAndMods(ctx, sector, tier, x, y, drawW, drawH) {
    const pal = getSixTierPalette(sector, tier);
    const now = Date.now() * 0.006;
    const pulse = 0.88 + Math.sin(now * 1.4) * 0.12;
    const radius = Math.max(drawW, drawH) * (0.58 + tier * 0.035);

    ctx.save();

    const aura = ctx.createRadialGradient(x, y, radius * 0.18, x, y, radius * pulse);
    aura.addColorStop(0, pal.glow + "44");
    aura.addColorStop(0.55, pal.trim + "33");
    aura.addColorStop(1, "transparent");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y, radius * 1.15, 0, Math.PI * 2);
    ctx.fill();

    if (tier >= 2) {
      ctx.strokeStyle = pal.trim + (tier >= 4 ? "bb" : "77");
      ctx.lineWidth = tier >= 5 ? 2.4 : 1.5;
      ctx.setLineDash(tier >= 4 ? [8, 4] : [5, 5]);
      ctx.lineDashOffset = -now * 8;
      ctx.beginPath();
      ctx.ellipse(x, y, drawW * 0.56, drawH * 0.54, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    if (sector === "detroit") {
      if (tier >= 2) {
        const podScale = 1 + (tier - 2) * 0.22;
        const podW = 7 * podScale;
        const podH = 22 * podScale;
        const podOffsetX = drawW * 0.37;
        const podY = y - podH * 0.45;

        [-1, 1].forEach(function (side) {
          const px = x + side * podOffsetX - (side > 0 ? 0 : podW);
          ctx.fillStyle = "#090d16";
          ctx.strokeStyle = pal.trim;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(px, podY, podW, podH, 2.5);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = pal.glow;
          ctx.fillRect(px + 1.5, podY - 3, podW - 3, 3.5);

          if (tier >= 4) {
            ctx.strokeStyle = pal.glow;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(px + podW * 0.5, podY + 3);
            ctx.lineTo(px + podW * 0.5, podY + podH - 3);
            ctx.stroke();
          }
        });
      }

      if (tier >= 2) {
        const sparkCount = 2 + tier;
        const wheelAnchors = [
          [x - drawW * 0.31, y - drawH * 0.18],
          [x + drawW * 0.31, y - drawH * 0.18],
          [x - drawW * 0.33, y + drawH * 0.22],
          [x + drawW * 0.33, y + drawH * 0.22]
        ];

        wheelAnchors.forEach(function (wp, wIdx) {
          const dirX = wIdx % 2 === 0 ? -1 : 1;
          for (let s = 0; s < sparkCount; s++) {
            const phase = (now * 2.4 + wIdx * 1.3 + s * 0.7) % 1;
            const sx = wp[0] + dirX * (3 + phase * (8 + tier * 2.2));
            const sy = wp[1] + phase * (10 + tier * 2.5) + Math.sin(now * 5 + s) * 2;
            const sparkSize = Math.max(1.2, (1 - phase) * (2 + tier * 0.35));

            ctx.fillStyle = s % 2 === 0 ? pal.glow : "#fef08a";
            ctx.beginPath();
            ctx.arc(sx, sy, sparkSize, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      }

      if (tier >= 3 || isTurboActive()) {
        const turboBoost = isTurboActive() ? 1.55 : 1;
        const flameLen = (10 + tier * 3.5 + Math.sin(now * 9) * 3) * turboBoost;
        [-drawW * 0.13, drawW * 0.13].forEach(function (ox) {
          const grad = ctx.createLinearGradient(x + ox, y + drawH * 0.42, x + ox, y + drawH * 0.42 + flameLen);
          grad.addColorStop(0, isTurboActive() ? "#7dd3fc" : pal.glow);
          grad.addColorStop(0.6, pal.trim + "aa");
          grad.addColorStop(1, "transparent");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(x + ox - 4, y + drawH * 0.42);
          ctx.lineTo(x + ox, y + drawH * 0.42 + flameLen);
          ctx.lineTo(x + ox + 4, y + drawH * 0.42);
          ctx.fill();
        });
      }
    }

    if (sector === "wakan" && tier >= 2) {
      ctx.strokeStyle = pal.glow + "88";
      ctx.lineWidth = 1.6;
      for (let r = 0; r < Math.min(3, tier - 1); r++) {
        const waveR = drawW * (0.38 + r * 0.1) + ((now * 10) % 10);
        ctx.beginPath();
        ctx.arc(x + drawW * 0.28, y, waveR, -0.55, 0.55);
        ctx.stroke();
      }
      if (tier >= 3) {
        ctx.fillStyle = pal.trim;
        ctx.fillRect(x - drawW * 0.18, y + drawH * 0.24, drawW * 0.36, 4);
      }
    }

    if (sector === "fleet" && tier >= 2) {
      [-1, 1].forEach(function (side) {
        const wx = x + side * drawW * 0.42;
        ctx.fillStyle = pal.glow;
        ctx.beginPath();
        ctx.arc(wx, y - drawH * 0.05, 2.5 + tier * 0.45, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    ctx.restore();
  }

  function drawCraft(ctx, sector, x, y, width, height, overrideTier) {
    if (!ctx || !SPRITE_ATLAS[sector]) return false;
    const upgrades = loadUpgrades();
    const tierKey =
      sector === "detroit"
        ? upgrades.detroitTier
        : sector === "wakan"
        ? upgrades.wakanTier
        : upgrades.fleetTier;
    const tier = Math.min(6, Math.max(1, overrideTier || tierKey || 1));
    const fallbackSprite = SPRITE_ATLAS[sector][tier];
    const customImg = CUSTOM_SPRITES[sector];
    const hasCustom = customImg && customImg.complete && customImg.naturalWidth > 0;

    const drawW = width || (fallbackSprite ? fallbackSprite.width / 2 : 68);
    const drawH = height || (fallbackSprite ? fallbackSprite.height / 2 : 68);

    if (sector === "detroit") {
      marcusShieldState.lastX = x;
      marcusShieldState.lastY = y;
      if (ctx.canvas) {
        renderDetroitGridEnhancements(ctx.canvas);
      }
    }

    if (hasCustom) {
      drawTierAuraAndMods(ctx, sector, tier, x, y, drawW, drawH);

      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(customImg, x - drawW / 2, y - drawH / 2, drawW, drawH);
      ctx.restore();

      if (sector === "detroit") {
        drawMarcusShieldDome(ctx, x, y, drawW, drawH, tier);
      }
      return true;
    }

    if (!fallbackSprite) return false;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(fallbackSprite, x - drawW / 2, y - drawH / 2, drawW, drawH);
    ctx.restore();

    if (sector === "detroit") {
      drawMarcusShieldDome(ctx, x, y, drawW, drawH, tier);
    }
    return true;
  }

  SPRITE_ATLAS.drawCraft = function (ctx, sector, x, y, width, height, tier) {
    return drawCraft(ctx, sector, x, y, width, height, tier);
  };
  window.RFLSprites = SPRITE_ATLAS;

  // =========================================================================
  // 2. PACED WALKIE-TALKIE GUARD
  // =========================================================================
  function installBridgeWalkieTalkieGuard() {
    let lastAutoAt = 0;
    let lastLowHullAt = 0;

    function wrapWT() {
      if (!window.RFLWalkieTalkie || typeof window.RFLWalkieTalkie.transmit !== "function") {
        return false;
      }
      if (window.RFLWalkieTalkie._rflBridgePaced) return true;

      const origTransmit = window.RFLWalkieTalkie.transmit;
      window.RFLWalkieTalkie.transmit = function (sector, mood, speakNow) {
        const now = Date.now();
        if (!speakNow) {
          if (mood === "chatter" && now - lastAutoAt < 18000) return;
          if (mood === "lowHull" && now - lastLowHullAt < 24000) return;
          if (mood === "chatter") lastAutoAt = now;
          if (mood === "lowHull") lastLowHullAt = now;
        }
        return origTransmit.call(window.RFLWalkieTalkie, sector, mood, speakNow);
      };
      window.RFLWalkieTalkie._rflBridgePaced = true;
      return true;
    }

    if (!wrapWT()) {
      const iv = setInterval(function () {
        if (wrapWT()) clearInterval(iv);
      }, 250);
      setTimeout(function () { clearInterval(iv); }, 8000);
    }
  }

  // =========================================================================
  // 3. 2D BRAWLER DEPLOYMENT, GROUND VISIBILITY & COMBAT CANVAS HOOK
  // =========================================================================
  function isBrawlerUnlockedForFighter(cf) {
    return Boolean(cf && cf.brawlerUnlocked);
  }

  function isBrawlerActiveForFighter(cf) {
    return Boolean(cf && cf.brawlerUnlocked && cf.brawlerActive !== false);
  }

  function deployCustomFighterToBrawler() {
    const up = loadUpgrades();
    const cf = Object.assign({}, DEFAULT_UPGRADES.customFighter, up.customFighter || {});
    if (cf.brawlerUnlocked) {
      cf.brawlerActive = !cf.brawlerActive;
      up.customFighter = cf;
      saveUpgrades(up);
      return { ok: true, unlocked: true, active: cf.brawlerActive, fighter: cf };
    }

    if (!spendHubAndOre(BRAWLER_DEPLOY_COST_PTS, BRAWLER_DEPLOY_COST_ORE)) {
      return { ok: false, reason: "INSUFFICIENT_FUNDS", fighter: cf };
    }

    cf.enabled = true;
    cf.brawlerUnlocked = true;
    cf.brawlerActive = true;
    cf.deployedAt = Date.now();
    up.customFighter = cf;
    saveUpgrades(up);
    return { ok: true, unlocked: true, active: true, fighter: cf };
  }

  function liftBrawlerGround(ctx, canvasWidth, canvasHeight, liftPx) {
    if (!ctx || !canvasWidth || !canvasHeight) return;
    const pad = typeof liftPx === "number" ? liftPx : 26;
    const floorY = Math.max(24, canvasHeight - pad);

    ctx.save();
    const floorGrad = ctx.createLinearGradient(0, floorY - 8, 0, canvasHeight);
    floorGrad.addColorStop(0, "rgba(15, 23, 42, 0.25)");
    floorGrad.addColorStop(1, "rgba(2, 6, 23, 0.92)");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY - 8, canvasWidth, canvasHeight - floorY + 8);

    ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(canvasWidth, floorY);
    ctx.stroke();
    ctx.restore();
  }

  function drawBrawlerFighter(ctx, config, x, y, width, height, animTime) {
    if (!ctx || !config) return false;
    const pal = PALETTES[config.paletteKey] || PALETTES.solar_gold;
    const lv = Math.min(5, Math.max(1, config.powerLevel || 1));
    const pulse = Math.sin((animTime || Date.now() * 0.005) * 2.5) * 2;
    const w = width || 56;
    const h = height || 68;
    const cx = x + w / 2;
    const baseY = y + h;

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    if ((config.auraId && config.auraId !== "none") || lv >= 3) {
      const auraGrad = ctx.createRadialGradient(cx, y + h * 0.48, 4, cx, y + h * 0.48, w * (0.6 + lv * 0.05));
      auraGrad.addColorStop(0, pal.glow + "77");
      auraGrad.addColorStop(1, "transparent");
      ctx.fillStyle = auraGrad;
      ctx.fillRect(x - w * 0.25, y - h * 0.15, w * 1.5, h * 1.3);
    }

    if (config.suitId === "sovereign_mantle" || config.suitId === "syndicate_wraith") {
      ctx.fillStyle = pal.primary;
      ctx.beginPath();
      ctx.moveTo(cx - w * 0.26, y + h * 0.34);
      ctx.lineTo(cx + w * 0.26, y + h * 0.34);
      ctx.lineTo(cx + w * 0.38, baseY - 10 + pulse);
      ctx.lineTo(cx - w * 0.38, baseY - 10 + pulse);
      ctx.closePath();
      ctx.fill();
    }

    const legH = h * 0.32;
    const legTop = y + h * 0.56;
    ctx.fillStyle = pal.primary;
    ctx.strokeStyle = pal.trim;
    ctx.lineWidth = 2;
    ctx.fillRect(cx - w * 0.18, legTop, w * 0.13, legH);
    ctx.strokeRect(cx - w * 0.18, legTop, w * 0.13, legH);
    ctx.fillRect(cx + w * 0.05, legTop, w * 0.13, legH);
    ctx.strokeRect(cx + w * 0.05, legTop, w * 0.13, legH);

    ctx.fillStyle = pal.trim;
    ctx.fillRect(cx - w * 0.2, legTop + legH - 5, w * 0.16, 6);
    ctx.fillRect(cx + w * 0.04, legTop + legH - 5, w * 0.16, 6);

    const torsoW = config.suitId === "vanguard_titan" ? w * 0.52 : w * 0.4;
    ctx.fillStyle = pal.primary;
    ctx.beginPath();
    ctx.roundRect(cx - torsoW / 2, y + h * 0.26 + pulse * 0.4, torsoW, h * 0.32, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = pal.glow;
    ctx.beginPath();
    ctx.arc(cx, y + h * 0.15 + pulse * 0.5, w * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.glow;
    ctx.fillRect(cx - w * 0.1, y + h * 0.13 + pulse * 0.5, w * 0.2, 3);

    if (config.name) {
      ctx.font = "800 10px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = pal.glow;
      ctx.fillText(config.name + " [Lv." + lv + "]", cx, y + 4);
    }

    ctx.restore();
    return true;
  }

  function renderFighterPortraitCanvas(config, powerLevel) {
    return createSpriteCanvas(64, 64, function (ctx, w, h) {
      const pal = PALETTES[(config && config.paletteKey) || "solar_gold"] || PALETTES.solar_gold;
      const lv = Math.min(5, Math.max(1, powerLevel || (config && config.powerLevel) || 1));

      ctx.fillStyle = "#020617";
      ctx.fillRect(0, 0, w, h);

      const aura = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, 28 + lv * 1.5);
      aura.addColorStop(0, pal.glow + "66");
      aura.addColorStop(1, "transparent");
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = pal.primary;
      ctx.strokeStyle = pal.trim;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(14, 34, 36, 22, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = pal.glow;
      ctx.beginPath();
      ctx.arc(w / 2, 22, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pal.glow;
      ctx.fillRect(23, 20, 18, 4);
    });
  }

  function isBrawlerPageContext() {
    if (document.getElementById("skyCanvas")) return false;
    const p = window.location.pathname.toLowerCase();
    const txt = (document.body && document.body.innerText ? document.body.innerText : "").toLowerCase();
    return (
      p.indexOf("vanguard") !== -1 ||
      txt.indexOf("unified combat portal") !== -1 ||
      txt.indexOf("side brawler") !== -1 ||
      txt.indexOf("hero vs. villain") !== -1
    );
  }

  function applyBrawlerLayoutPolish() {
    if (!isBrawlerPageContext()) return;
    if (!document.getElementById("rfl-brawler-layout-style")) {
      const s = document.createElement("style");
      s.id = "rfl-brawler-layout-style";
      s.textContent = [
        "body{padding-bottom:28px !important}",
        ".brawler-wrapper,.portal-section{padding-bottom:20px !important}",
        "canvas{display:block;max-width:100%;width:100%;height:auto;max-height:45vh;object-fit:contain;margin-bottom:6px}",
        "button{min-height:36px;overflow:visible}",
        "#rfl-bridge-fab{top:68px !important;right:10px !important;bottom:auto !important;padding:5px 10px !important;font-size:10px !important}"
      ].join("");
      document.head.appendChild(s);
    }
  }

  function frameBrawlerCanvasForGroundAndFeet(canvas) {
    applyBrawlerLayoutPolish();
    if (!canvas) return;
    if (!canvas.dataset.rflGroundFramed) {
      canvas.dataset.rflGroundFramed = "1";
      canvas.style.display = "block";
      canvas.style.maxWidth = "100%";
      canvas.style.width = "100%";
      canvas.style.height = "auto";
      canvas.style.maxHeight = "45vh";
      canvas.style.objectFit = "contain";

      if (canvas.parentElement) {
        canvas.parentElement.style.overflow = "visible";
        canvas.parentElement.style.paddingBottom = "8px";
      }
    }
  }

  function mountBrawlerFighterBar() {
    if (!isBrawlerPageContext()) return;

    const canvas = document.querySelector("canvas");
    if (canvas) {
      frameBrawlerCanvasForGroundAndFeet(canvas);
    }

    if (document.getElementById("rfl-brawler-fighter-bar")) return;
    if (!canvas || !canvas.parentElement) return;

    const bar = document.createElement("div");
    bar.id = "rfl-brawler-fighter-bar";
    bar.style.cssText =
      "margin:6px auto;max-width:460px;background:#0b1120;border:1px solid #f59e0b;border-radius:10px;padding:7px 10px;color:#f8fafc;font:700 11px/1.25 system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:space-between;gap:8px";

    function refreshBar() {
      const up = loadUpgrades();
      const cf = up.customFighter || DEFAULT_UPGRADES.customFighter;
      const unlocked = isBrawlerUnlockedForFighter(cf);
      const active = isBrawlerActiveForFighter(cf);
      const lv = Math.min(5, Math.max(1, cf.powerLevel || 1));
      const rankTitle = POWER_RANK_TITLES[lv] || "Initiate";

      bar.innerHTML = "";
      const left = document.createElement("div");
      left.style.flex = "1";

      if (!unlocked) {
        left.innerHTML =
          '<div style="color:#fbbf24">2D Brawler Custom Slot Locked</div>' +
          '<div style="color:#94a3b8;font-size:10px">Build & level up in ⚡ NEXUS & FORGE, then unlock for 15K PTS + 500T Ore.</div>';
      } else {
        left.innerHTML =
          '<div style="color:#fbbf24">' +
          cf.name +
          " (" +
          cf.faction +
          " • Lv." +
          lv +
          " " +
          rankTitle +
          ") • " +
          (active ? "DEPLOYED" : "STANDBY") +
          "</div>" +
          '<div style="color:#38bdf8;font-size:10px">' +
          (cf.powerStack || "") +
          " (" +
          getPowerMultiplier(lv) +
          "x PWR)</div>";
      }

      const rightBtn = document.createElement("button");
      rightBtn.type = "button";
      rightBtn.style.cssText =
        "background:#f59e0b;color:#090d16;border:none;border-radius:7px;padding:6px 9px;font:800 10px/1 system-ui,sans-serif;cursor:pointer;white-space:nowrap";

      if (!unlocked) {
        rightBtn.textContent = "UNLOCK (15K+500T)";
        rightBtn.onclick = function () {
          deployCustomFighterToBrawler();
          refreshBar();
        };
      } else {
        rightBtn.textContent = active ? "SET STANDBY" : "DEPLOY";
        rightBtn.onclick = function () {
          const nextUp = loadUpgrades();
          nextUp.customFighter.brawlerActive = !active;
          saveUpgrades(nextUp);
          refreshBar();
        };
      }

      bar.appendChild(left);
      bar.appendChild(rightBtn);
    }

    refreshBar();
    canvas.parentElement.insertBefore(bar, canvas);
    window.addEventListener("rfl:forgeUpdated", refreshBar);
  }

  // =========================================================================
  // 4. DIRECT CANVAS TOUCH / DRAG STEERING ENHANCER
  // =========================================================================
  function attachCanvasTouchSteering(canvas) {
    if (!canvas || canvas.id === "skyCanvas" || canvas.dataset.rflTouchBound === "1") return;
    canvas.dataset.rflTouchBound = "1";
    canvas.style.touchAction = "none";

    let dragging = false;
    let lastClientX = 0;

    function dispatchKey(code, key, type) {
      try {
        window.dispatchEvent(
          new KeyboardEvent(type, { key: key, code: code, bubbles: true })
        );
      } catch (e) {}
    }

    canvas.addEventListener(
      "pointerdown",
      function (e) {
        dragging = true;
        lastClientX = e.clientX;
      },
      { passive: true }
    );

    canvas.addEventListener(
      "pointermove",
      function (e) {
        if (!dragging) return;
        const dx = e.clientX - lastClientX;
        if (Math.abs(dx) < 6) return;
        lastClientX = e.clientX;
        if (dx < 0) {
          dispatchKey("ArrowLeft", "ArrowLeft", "keydown");
          setTimeout(function () {
            dispatchKey("ArrowLeft", "ArrowLeft", "keyup");
          }, 60);
        } else {
          dispatchKey("ArrowRight", "ArrowRight", "keydown");
          setTimeout(function () {
            dispatchKey("ArrowRight", "ArrowRight", "keyup");
          }, 60);
        }
      },
      { passive: true }
    );

    ["pointerup", "pointercancel"].forEach(function (evtName) {
      canvas.addEventListener(
        evtName,
        function () {
          dragging = false;
        },
        { passive: true }
      );
    });
  }

  function scanAndEnhanceCanvases() {
    if (!isBrawlerPageContext()) return;
    const canvases = document.querySelectorAll("canvas");
    canvases.forEach(function (c) {
      attachCanvasTouchSteering(c);
    });
    mountBrawlerFighterBar();
  }

  // =========================================================================
  // 5. NEXUS TIERS (6-TIER CRAFT) + CUSTOM FORGE (POWER TIERS, SKINS & FIGHTER)
  // =========================================================================
  function getCraftTierCost(sector, curTier) {
    if (sector === "detroit") {
      const costs = {
        1: { pts: 10000, ore: 0 },
        2: { pts: 25000, ore: 1200 },
        3: { pts: 45000, ore: 2500 },
        4: { pts: 70000, ore: 4000 },
        5: { pts: 100000, ore: 6000 }
      };
      return costs[curTier] || { pts: 120000, ore: 8000 };
    }
    if (sector === "wakan") {
      const costs = {
        1: { pts: 20000, ore: 500 },
        2: { pts: 40000, ore: 2000 },
        3: { pts: 65000, ore: 3500 },
        4: { pts: 95000, ore: 5000 },
        5: { pts: 130000, ore: 7500 }
      };
      return costs[curTier] || { pts: 160000, ore: 10000 };
    }
    const costs = {
      1: { pts: 35000, ore: 1000 },
      2: { pts: 75000, ore: 3000 },
      3: { pts: 110000, ore: 5000 },
      4: { pts: 150000, ore: 7500 },
      5: { pts: 200000, ore: 10000 }
    };
    return costs[curTier] || { pts: 250000, ore: 12500 };
  }

  function injectUpgradeShopUI() {
    if (document.getElementById("rfl-bridge-upgrade-root")) return;

    const style = document.createElement("style");
    style.textContent = [
      "#rfl-bridge-fab{position:fixed;bottom:78px;right:12px;z-index:9998;background:linear-gradient(135deg,#0f172a,#1e1b4b);color:#fbbf24;border:1.5px solid #f59e0b;border-radius:999px;padding:6px 11px;font:800 10px/1 system-ui,-apple-system,sans-serif;letter-spacing:.5px;box-shadow:0 4px 16px rgba(0,0,0,.65);cursor:pointer;display:flex;align-items:center;gap:5px}",
      "#rfl-bridge-fab:active{transform:scale(.96)}",
      "#rfl-bridge-modal{position:fixed;inset:0;z-index:9999;background:rgba(2,6,23,.88);display:none;align-items:center;justify-content:center;padding:12px}",
      "#rfl-bridge-panel{width:100%;max-width:460px;max-height:88vh;overflow-y:auto;background:#0b1120;border:1.5px solid #f59e0b;border-radius:14px;padding:14px;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif}",
      ".rfl-up-head{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;padding-bottom:8px;margin-bottom:10px}",
      ".rfl-tabs{display:flex;gap:6px;margin-bottom:10px}",
      ".rfl-tab{flex:1;padding:7px 8px;border-radius:8px;border:1px solid #334155;background:#111827;color:#cbd5e1;font:800 10px/1.1 system-ui,sans-serif;cursor:pointer;text-transform:uppercase}",
      ".rfl-tab.active{background:#f59e0b;color:#090d16;border-color:#fbbf24}",
      ".rfl-up-stats{display:flex;gap:8px;flex-wrap:wrap;font-size:11px;font-weight:700;color:#38bdf8;background:#0f172a;padding:7px 10px;border-radius:8px;margin-bottom:10px}",
      ".rfl-up-card{background:#111827;border:1px solid #334155;border-radius:10px;padding:9px 10px;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;gap:10px}",
      ".rfl-up-preview{width:48px;height:48px;background:#020617;border:1px solid #334155;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;overflow:hidden}",
      ".rfl-up-btn{background:linear-gradient(180deg,#f59e0b,#b45309);color:#000;border:none;border-radius:7px;padding:6px 10px;font:800 10px/1.2 system-ui,sans-serif;cursor:pointer;white-space:nowrap}",
      ".rfl-up-btn.alt{background:#1e293b;color:#fbbf24;border:1px solid #f59e0b}",
      ".rfl-up-btn.pwr{background:linear-gradient(180deg,#38bdf8,#0284c7);color:#020617}",
      ".rfl-up-btn:disabled{background:#1e293b;color:#64748b;border-color:#334155;cursor:default}",
      ".rfl-forge-box{background:#111827;border:1px solid #334155;border-radius:10px;padding:10px;margin-bottom:10px}",
      ".rfl-pwr-banner{background:#0f172a;border:1px solid #0284c7;border-radius:8px;padding:8px 9px;margin:8px 0;display:flex;align-items:center;justify-content:space-between;gap:8px}",
      ".rfl-field-lbl{display:block;font-size:10px;font-weight:800;color:#94a3b8;text-transform:uppercase;margin:8px 0 4px}",
      ".rfl-input,.rfl-select{width:100%;background:#020617;color:#f8fafc;border:1px solid #334155;border-radius:7px;padding:7px 9px;font-size:12px}"
    ].join("");
    document.head.appendChild(style);

    const root = document.createElement("div");
    root.id = "rfl-bridge-upgrade-root";
    root.innerHTML =
      '<button id="rfl-bridge-fab" type="button">⚡ NEXUS & FORGE</button>' +
      '<div id="rfl-bridge-modal">' +
      '  <div id="rfl-bridge-panel">' +
      '    <div class="rfl-up-head">' +
      '      <strong style="color:#fbbf24;font-size:13px;letter-spacing:.7px">MARROW NEXUS • TIERS & CUSTOM FORGE</strong>' +
      '      <button id="rfl-bridge-close" type="button" style="background:#1e293b;color:#cbd5e1;border:1px solid #334155;border-radius:6px;padding:4px 9px;font-weight:800;cursor:pointer">✕</button>' +
      "    </div>" +
      '    <div id="rfl-bridge-balances" class="rfl-up-stats"></div>' +
      '    <div class="rfl-tabs">' +
      '      <button id="rfl-tab-tiers" class="rfl-tab active" type="button">6-Tier Craft & Systems</button>' +
      '      <button id="rfl-tab-skins" class="rfl-tab" type="button">Hero/Villain Powers & Skins</button>' +
      '      <button id="rfl-tab-custom" class="rfl-tab" type="button">Create Fighter</button>' +
      "    </div>" +
      '    <div id="rfl-bridge-body"></div>' +
      "  </div>" +
      "</div>";
    document.body.appendChild(root);

    let activeTab = "tiers";
    let selectedRosterId = ROSTER_PRESETS[0].id;

    function renderTiersTab(bodyEl, bal, up) {
      const cDetroit = getCraftTierCost("detroit", up.detroitTier);
      const cWakan = getCraftTierCost("wakan", up.wakanTier);
      const cFleet = getCraftTierCost("fleet", up.fleetTier);

      const items = [
        {
          key: "detroitTier",
          sector: "detroit",
          title: "Marcus Prime '313 Interceptor",
          sub: "Tier " + up.detroitTier + "/6 • " + getSixTierPalette("detroit", up.detroitTier).label + " + Heavy Torpedo Pods",
          cur: up.detroitTier,
          max: 6,
          ptsCost: cDetroit.pts,
          oreCost: cDetroit.ore
        },
        {
          key: "wakanTier",
          sector: "wakan",
          title: "Wakan Sub • Trench Rig",
          sub: "Tier " + up.wakanTier + "/6 • " + getSixTierPalette("wakan", up.wakanTier).label + " Hull",
          cur: up.wakanTier,
          max: 6,
          ptsCost: cWakan.pts,
          oreCost: cWakan.ore
        },
        {
          key: "fleetTier",
          sector: "fleet",
          title: "Vanguard Starfleet Wing",
          sub: "Tier " + up.fleetTier + "/6 • " + getSixTierPalette("fleet", up.fleetTier).label + " Wing",
          cur: up.fleetTier,
          max: 6,
          ptsCost: cFleet.pts,
          oreCost: cFleet.ore
        },
        {
          key: "nanobotSlots",
          sector: null,
          title: "Repair Nanobot Capacity",
          sub: "Active emergency hull charges: " + up.nanobotSlots + " / 5",
          cur: up.nanobotSlots,
          max: 5,
          ptsCost: 15000,
          oreCost: 800
        },
        {
          key: "trinitySpeed",
          sector: null,
          title: "Trinity Surge Calibration",
          sub: "Three Primes charge multiplier: Level " + up.trinitySpeed + " / 3",
          cur: up.trinitySpeed,
          max: 3,
          ptsCost: 30000,
          oreCost: 1500
        }
      ];

      items.forEach(function (item) {
        const maxed = item.cur >= item.max;
        const canAfford = bal.hubPoints >= item.ptsCost && bal.larimarOre >= item.oreCost;
        const row = document.createElement("div");
        row.className = "rfl-up-card";

        const preview = document.createElement("div");
        preview.className = "rfl-up-preview";
        if (item.sector) {
          const pal = getSixTierPalette(item.sector, item.cur);
          preview.style.borderColor = pal.trim;
          preview.style.boxShadow = "inset 0 0 10px " + pal.trim + "55";
          const customImg = CUSTOM_SPRITES[item.sector];
          const img = document.createElement("img");
          if (customImg && customImg.complete && customImg.naturalWidth > 0) {
            img.src = customImg.src;
          } else if (SPRITE_ATLAS[item.sector][item.cur]) {
            img.src = SPRITE_ATLAS[item.sector][item.cur].toDataURL();
          }
          if (img.src) {
            img.style.maxWidth = "42px";
            img.style.maxHeight = "42px";
            img.style.objectFit = "contain";
            preview.appendChild(img);
          }
        } else {
          preview.innerHTML = '<span style="font-size:18px">⚡</span>';
        }

        const info = document.createElement("div");
        info.style.flex = "1";
        info.innerHTML =
          '<div style="font-size:12px;font-weight:800;color:#f8fafc">' +
          item.title +
          "</div>" +
          '<div style="font-size:10px;color:#94a3b8;margin-top:2px">' +
          item.sub +
          "</div>";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rfl-up-btn";
        if (maxed) {
          btn.textContent = "MAX 6/6";
          btn.disabled = true;
        } else {
          btn.textContent =
            Math.round(item.ptsCost / 1000) +
            "K PTS" +
            (item.oreCost > 0 ? " + " + item.oreCost + "T" : "");
          btn.disabled = !canAfford;
          btn.onclick = function () {
            if (!spendHubAndOre(item.ptsCost, item.oreCost)) return;
            const nextUp = loadUpgrades();
            nextUp[item.key] = Math.min(item.max, (nextUp[item.key] || 1) + 1);
            saveUpgrades(nextUp);
            renderShop();
          };
        }

        row.appendChild(preview);
        row.appendChild(info);
        row.appendChild(btn);
        bodyEl.appendChild(row);
      });
    }

    function renderSkinsTab(bodyEl, bal, up) {
      const preset =
        ROSTER_PRESETS.find(function (p) { return p.id === selectedRosterId; }) || ROSTER_PRESETS[0];
      const existingSkin = up.customSkins[preset.id] || {
        suitId: "tactical_striker",
        auraId: "none",
        paletteKey: "electric_violet"
      };
      const curPowerLv = getCharacterPowerLevel(preset.id);
      const nextPwrCost = getPowerLevelCost(curPowerLv);
      const rankTitle = POWER_RANK_TITLES[curPowerLv] || "Initiate";

      const box = document.createElement("div");
      box.className = "rfl-forge-box";

      const portraitCanvas = renderFighterPortraitCanvas(existingSkin, curPowerLv);
      const topRow = document.createElement("div");
      topRow.style.display = "flex";
      topRow.style.gap = "10px";
      topRow.style.alignItems = "center";

      const pWrap = document.createElement("div");
      pWrap.className = "rfl-up-preview";
      pWrap.style.width = "64px";
      pWrap.style.height = "64px";
      const pImg = document.createElement("img");
      pImg.src = portraitCanvas.toDataURL();
      pImg.style.width = "58px";
      pImg.style.height = "58px";
      pWrap.appendChild(pImg);

      const meta = document.createElement("div");
      meta.style.flex = "1";
      meta.innerHTML =
        '<div style="font-size:12px;font-weight:800;color:#fbbf24">' +
        preset.name +
        " (" +
        preset.faction +
        ")</div>" +
        '<div style="font-size:10px;color:#cbd5e1">' +
        preset.role +
        "</div>" +
        '<div style="font-size:10px;color:#38bdf8;margin-top:2px">Lv.' +
        curPowerLv +
        "/5 • " +
        rankTitle +
        " (" +
        getPowerMultiplier(curPowerLv) +
        "x PWR)</div>";

      topRow.appendChild(pWrap);
      topRow.appendChild(meta);
      box.appendChild(topRow);

      const heroSelect = document.createElement("select");
      heroSelect.className = "rfl-select";
      heroSelect.style.marginTop = "8px";
      ROSTER_PRESETS.forEach(function (r) {
        const lv = getCharacterPowerLevel(r.id);
        const opt = document.createElement("option");
        opt.value = r.id;
        opt.textContent = r.name + " [" + r.faction + " • Lv." + lv + "/5]";
        if (r.id === preset.id) opt.selected = true;
        heroSelect.appendChild(opt);
      });
      heroSelect.onchange = function () {
        selectedRosterId = heroSelect.value;
        renderShop();
      };
      box.appendChild(heroSelect);

      const pwrBanner = document.createElement("div");
      pwrBanner.className = "rfl-pwr-banner";
      const pwrInfo = document.createElement("div");
      pwrInfo.innerHTML =
        '<div style="font-size:11px;font-weight:800;color:#7dd3fc">POWER TIER: LV.' +
        curPowerLv +
        "/5 (" +
        rankTitle +
        ")</div>" +
        '<div style="font-size:10px;color:#94a3b8">' +
        preset.power +
        "</div>";

      const pwrBtn = document.createElement("button");
      pwrBtn.type = "button";
      pwrBtn.className = "rfl-up-btn pwr";
      if (curPowerLv >= 5) {
        pwrBtn.textContent = "MAX LV.5";
        pwrBtn.disabled = true;
      } else {
        pwrBtn.textContent =
          "UPGRADE (" + Math.round(nextPwrCost.pts / 1000) + "K+" + nextPwrCost.ore + "T)";
        pwrBtn.disabled = bal.hubPoints < nextPwrCost.pts || bal.larimarOre < nextPwrCost.ore;
        pwrBtn.onclick = function () {
          if (!spendHubAndOre(nextPwrCost.pts, nextPwrCost.ore)) return;
          const nextUp = loadUpgrades();
          nextUp.characterPowerLevels[preset.id] = Math.min(5, curPowerLv + 1);
          saveUpgrades(nextUp);
          renderShop();
        };
      }
      pwrBanner.appendChild(pwrInfo);
      pwrBanner.appendChild(pwrBtn);
      box.appendChild(pwrBanner);

      const suitLbl = document.createElement("span");
      suitLbl.className = "rfl-field-lbl";
      suitLbl.textContent = "Tactical Suit, Paint & Aura";
      box.appendChild(suitLbl);

      const suitSelect = document.createElement("select");
      suitSelect.className = "rfl-select";
      SUIT_STYLES.forEach(function (s) {
        const unlocked = up.unlockedParts.indexOf("suit:" + s.id) !== -1;
        const opt = document.createElement("option");
        opt.value = s.id;
        opt.textContent =
          s.label +
          (unlocked ? " (Unlocked)" : " — " + Math.round(s.costPts / 1000) + "K PTS + " + s.costOre + "T");
        if (s.id === existingSkin.suitId) opt.selected = true;
        suitSelect.appendChild(opt);
      });
      box.appendChild(suitSelect);

      const palSelect = document.createElement("select");
      palSelect.className = "rfl-select";
      palSelect.style.marginTop = "6px";
      Object.keys(PALETTES).forEach(function (k) {
        const opt = document.createElement("option");
        opt.value = k;
        opt.textContent = "Color Paint: " + PALETTES[k].label;
        if (k === existingSkin.paletteKey) opt.selected = true;
        palSelect.appendChild(opt);
      });
      box.appendChild(palSelect);

      const auraSelect = document.createElement("select");
      auraSelect.className = "rfl-select";
      auraSelect.style.marginTop = "6px";
      AURA_STYLES.forEach(function (a) {
        const unlocked = up.unlockedParts.indexOf("aura:" + a.id) !== -1;
        const opt = document.createElement("option");
        opt.value = a.id;
        opt.textContent =
          "Aura: " +
          a.label +
          (unlocked ? " (Unlocked)" : " — " + Math.round(a.costPts / 1000) + "K PTS + " + a.costOre + "T");
        if (a.id === existingSkin.auraId) opt.selected = true;
        auraSelect.appendChild(opt);
      });
      box.appendChild(auraSelect);

      const saveSkinBtn = document.createElement("button");
      saveSkinBtn.type = "button";
      saveSkinBtn.className = "rfl-up-btn";
      saveSkinBtn.style.marginTop = "10px";
      saveSkinBtn.style.width = "100%";
      saveSkinBtn.textContent = "UNLOCK & APPLY SKIN TO " + preset.name.toUpperCase();
      saveSkinBtn.onclick = function () {
        const nextUp = loadUpgrades();
        const chosenSuit = SUIT_STYLES.find(function (s) { return s.id === suitSelect.value; }) || SUIT_STYLES[0];
        const chosenAura = AURA_STYLES.find(function (a) { return a.id === auraSelect.value; }) || AURA_STYLES[0];

        let neededPts = 0;
        let neededOre = 0;
        const suitKey = "suit:" + chosenSuit.id;
        const auraKey = "aura:" + chosenAura.id;

        if (nextUp.unlockedParts.indexOf(suitKey) === -1) {
          neededPts += chosenSuit.costPts;
          neededOre += chosenSuit.costOre;
        }
        if (nextUp.unlockedParts.indexOf(auraKey) === -1) {
          neededPts += chosenAura.costPts;
          neededOre += chosenAura.costOre;
        }

        if (neededPts > 0 || neededOre > 0) {
          if (!spendHubAndOre(neededPts, neededOre)) {
            saveSkinBtn.textContent = "NEED MORE HUB PTS / ORE";
            return;
          }
          if (nextUp.unlockedParts.indexOf(suitKey) === -1) nextUp.unlockedParts.push(suitKey);
          if (nextUp.unlockedParts.indexOf(auraKey) === -1) nextUp.unlockedParts.push(auraKey);
        }

        nextUp.customSkins[preset.id] = {
          suitId: chosenSuit.id,
          auraId: chosenAura.id,
          paletteKey: palSelect.value,
          updatedAt: Date.now()
        };
        saveUpgrades(nextUp);
        renderShop();
      };

      box.appendChild(saveSkinBtn);
      bodyEl.appendChild(box);
    }

    function renderCustomFighterTab(bodyEl, bal, up) {
      const cf = Object.assign({}, DEFAULT_UPGRADES.customFighter, up.customFighter || {});
      const curPowerLv = Math.min(5, Math.max(1, cf.powerLevel || 1));
      const nextPwrCost = getPowerLevelCost(curPowerLv);
      const rankTitle = POWER_RANK_TITLES[curPowerLv] || "Initiate";
      const unlockedForBrawler = isBrawlerUnlockedForFighter(cf);
      const activeForBrawler = isBrawlerActiveForFighter(cf);
      const canAffordDeploy =
        bal.hubPoints >= BRAWLER_DEPLOY_COST_PTS && bal.larimarOre >= BRAWLER_DEPLOY_COST_ORE;

      const box = document.createElement("div");
      box.className = "rfl-forge-box";

      const pCanvas = renderFighterPortraitCanvas(cf, curPowerLv);
      const header = document.createElement("div");
      header.style.display = "flex";
      header.style.gap = "10px";
      header.style.alignItems = "center";

      const pWrap = document.createElement("div");
      pWrap.className = "rfl-up-preview";
      pWrap.style.width = "64px";
      pWrap.style.height = "64px";
      const img = document.createElement("img");
      img.src = pCanvas.toDataURL();
      img.style.width = "58px";
      img.style.height = "58px";
      pWrap.appendChild(img);

      const statusText = !unlockedForBrawler
        ? "Forge Ready • Deploy Gate Locked"
        : activeForBrawler
        ? "2D Brawler Deployed"
        : "2D Brawler Standby";

      const info = document.createElement("div");
      info.innerHTML =
        '<div style="font-size:12px;font-weight:800;color:#fbbf24">' +
        (cf.name || "Custom Operative") +
        "</div>" +
        '<div style="font-size:10px;color:#38bdf8">' +
        (cf.faction || "Vanguard") +
        " • Lv." +
        curPowerLv +
        "/5 " +
        rankTitle +
        " (" +
        getPowerMultiplier(curPowerLv) +
        "x)</div>" +
        '<div style="font-size:10px;color:#cbd5e1;margin-top:2px">' +
        statusText +
        "</div>";

      header.appendChild(pWrap);
      header.appendChild(info);
      box.appendChild(header);

      const pwrBanner = document.createElement("div");
      pwrBanner.className = "rfl-pwr-banner";
      const pwrInfo = document.createElement("div");
      pwrInfo.innerHTML =
        '<div style="font-size:11px;font-weight:800;color:#7dd3fc">CUSTOM POWER TIER: LV.' +
        curPowerLv +
        "/5</div>" +
        '<div style="font-size:10px;color:#94a3b8">Rank: ' +
        rankTitle +
        " • " +
        getPowerMultiplier(curPowerLv) +
        "x Combat Output</div>";

      const pwrBtn = document.createElement("button");
      pwrBtn.type = "button";
      pwrBtn.className = "rfl-up-btn pwr";
      if (curPowerLv >= 5) {
        pwrBtn.textContent = "MAX LV.5";
        pwrBtn.disabled = true;
      } else {
        pwrBtn.textContent =
          "UPGRADE (" + Math.round(nextPwrCost.pts / 1000) + "K+" + nextPwrCost.ore + "T)";
        pwrBtn.disabled = bal.hubPoints < nextPwrCost.pts || bal.larimarOre < nextPwrCost.ore;
        pwrBtn.onclick = function () {
          if (!spendHubAndOre(nextPwrCost.pts, nextPwrCost.ore)) return;
          const nextUp = loadUpgrades();
          nextUp.customFighter = Object.assign({}, DEFAULT_UPGRADES.customFighter, nextUp.customFighter || {});
          nextUp.customFighter.powerLevel = Math.min(5, curPowerLv + 1);
          saveUpgrades(nextUp);
          renderShop();
        };
      }
      pwrBanner.appendChild(pwrInfo);
      pwrBanner.appendChild(pwrBtn);
      box.appendChild(pwrBanner);

      const nameLbl = document.createElement("span");
      nameLbl.className = "rfl-field-lbl";
      nameLbl.textContent = "Custom Hero / Villain Name";
      box.appendChild(nameLbl);

      const nameInput = document.createElement("input");
      nameInput.className = "rfl-input";
      nameInput.value = cf.name || "";
      box.appendChild(nameInput);

      const facSelect = document.createElement("select");
      facSelect.className = "rfl-select";
      facSelect.style.marginTop = "6px";
      ["Vanguard", "Syndicate"].forEach(function (fac) {
        const opt = document.createElement("option");
        opt.value = fac;
        opt.textContent = fac + " Operative";
        if (cf.faction === fac) opt.selected = true;
        facSelect.appendChild(opt);
      });
      box.appendChild(facSelect);

      const powSelect = document.createElement("select");
      powSelect.className = "rfl-select";
      powSelect.style.marginTop = "6px";
      POWER_STACKS.forEach(function (ps) {
        const opt = document.createElement("option");
        opt.value = ps;
        opt.textContent = "Power Stack: " + ps;
        if (cf.powerStack === ps) opt.selected = true;
        powSelect.appendChild(opt);
      });
      box.appendChild(powSelect);

      const suitSelect = document.createElement("select");
      suitSelect.className = "rfl-select";
      suitSelect.style.marginTop = "6px";
      SUIT_STYLES.forEach(function (s) {
        const unlocked = up.unlockedParts.indexOf("suit:" + s.id) !== -1;
        const opt = document.createElement("option");
        opt.value = s.id;
        opt.textContent =
          s.label +
          (unlocked ? " (Unlocked)" : " — " + Math.round(s.costPts / 1000) + "K PTS + " + s.costOre + "T");
        if (s.id === cf.suitId) opt.selected = true;
        suitSelect.appendChild(opt);
      });
      box.appendChild(suitSelect);

      const palSelect = document.createElement("select");
      palSelect.className = "rfl-select";
      palSelect.style.marginTop = "6px";
      Object.keys(PALETTES).forEach(function (k) {
        const opt = document.createElement("option");
        opt.value = k;
        opt.textContent = "Color Paint: " + PALETTES[k].label;
        if (k === cf.paletteKey) opt.selected = true;
        palSelect.appendChild(opt);
      });
      box.appendChild(palSelect);

      const auraSelect = document.createElement("select");
      auraSelect.className = "rfl-select";
      auraSelect.style.marginTop = "6px";
      AURA_STYLES.forEach(function (a) {
        const unlocked = up.unlockedParts.indexOf("aura:" + a.id) !== -1;
        const opt = document.createElement("option");
        opt.value = a.id;
        opt.textContent =
          "Aura: " +
          a.label +
          (unlocked ? " (Unlocked)" : " — " + Math.round(a.costPts / 1000) + "K PTS + " + a.costOre + "T");
        if (a.id === cf.auraId) opt.selected = true;
        auraSelect.appendChild(opt);
      });
      box.appendChild(auraSelect);

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "rfl-up-btn";
      saveBtn.style.marginTop = "10px";
      saveBtn.style.width = "100%";
      saveBtn.textContent = "UNLOCK PARTS & SAVE FORGED FIGHTER";
      saveBtn.onclick = function () {
        const nextUp = loadUpgrades();
        const chosenSuit = SUIT_STYLES.find(function (s) { return s.id === suitSelect.value; }) || SUIT_STYLES[0];
        const chosenAura = AURA_STYLES.find(function (a) { return a.id === auraSelect.value; }) || AURA_STYLES[0];

        let neededPts = 0;
        let neededOre = 0;
        const suitKey = "suit:" + chosenSuit.id;
        const auraKey = "aura:" + chosenAura.id;

        if (nextUp.unlockedParts.indexOf(suitKey) === -1) {
          neededPts += chosenSuit.costPts;
          neededOre += chosenSuit.costOre;
        }
        if (nextUp.unlockedParts.indexOf(auraKey) === -1) {
          neededPts += chosenAura.costPts;
          neededOre += chosenAura.costOre;
        }

        if (neededPts > 0 || neededOre > 0) {
          if (!spendHubAndOre(neededPts, neededOre)) {
            saveBtn.textContent = "NEED MORE HUB PTS / ORE";
            return;
          }
          if (nextUp.unlockedParts.indexOf(suitKey) === -1) nextUp.unlockedParts.push(suitKey);
          if (nextUp.unlockedParts.indexOf(auraKey) === -1) nextUp.unlockedParts.push(auraKey);
        }

        const prevFighter = Object.assign({}, DEFAULT_UPGRADES.customFighter, nextUp.customFighter || {});
        nextUp.customFighter = {
          enabled: true,
          brawlerUnlocked: Boolean(prevFighter.brawlerUnlocked),
          brawlerActive: Boolean(prevFighter.brawlerActive),
          powerLevel: Math.min(5, Math.max(1, prevFighter.powerLevel || 1)),
          name: (nameInput.value || "Custom Operative").trim(),
          faction: facSelect.value,
          suitId: chosenSuit.id,
          auraId: chosenAura.id,
          paletteKey: palSelect.value,
          powerStack: powSelect.value,
          updatedAt: Date.now()
        };
        saveUpgrades(nextUp);
        renderShop();
      };
      box.appendChild(saveBtn);

      const deployBtn = document.createElement("button");
      deployBtn.type = "button";
      deployBtn.className = unlockedForBrawler ? "rfl-up-btn alt" : "rfl-up-btn";
      deployBtn.style.marginTop = "7px";
      deployBtn.style.width = "100%";

      if (!unlockedForBrawler) {
        deployBtn.textContent = "DEPLOY TO 2D BRAWLER (15K PTS + 500T ORE)";
        deployBtn.disabled = !canAffordDeploy;
      } else {
        deployBtn.textContent = activeForBrawler
          ? "2D BRAWLER DEPLOYED • TAP FOR STANDBY"
          : "2D BRAWLER UNLOCKED • TAP TO DEPLOY";
      }

      deployBtn.onclick = function () {
        const res = deployCustomFighterToBrawler();
        if (!res.ok) {
          deployBtn.textContent = "NEED 15K PTS + 500T ORE TO DEPLOY";
          return;
        }
        renderShop();
      };
      box.appendChild(deployBtn);

      bodyEl.appendChild(box);
    }

    function renderShop() {
      const bal = syncBridgeWallet(0, 0, 0);
      const up = loadUpgrades();
      const balEl = document.getElementById("rfl-bridge-balances");
      const bodyEl = document.getElementById("rfl-bridge-body");
      if (!balEl || !bodyEl) return;

      balEl.innerHTML =
        "<span>Legacy: " +
        bal.legacyScore.toLocaleString() +
        "</span>" +
        "<span>• Hub PTS: " +
        bal.hubPoints.toLocaleString() +
        "</span>" +
        "<span>• Larimar Ore: " +
        bal.larimarOre.toLocaleString() +
        "T</span>";

      document.getElementById("rfl-tab-tiers").classList.toggle("active", activeTab === "tiers");
      document.getElementById("rfl-tab-skins").classList.toggle("active", activeTab === "skins");
      document.getElementById("rfl-tab-custom").classList.toggle("active", activeTab === "custom");

      bodyEl.innerHTML = "";
      if (activeTab === "tiers") {
        renderTiersTab(bodyEl, bal, up);
      } else if (activeTab === "skins") {
        renderSkinsTab(bodyEl, bal, up);
      } else {
        renderCustomFighterTab(bodyEl, bal, up);
      }
    }

    document.getElementById("rfl-tab-tiers").onclick = function () {
      activeTab = "tiers";
      renderShop();
    };
    document.getElementById("rfl-tab-skins").onclick = function () {
      activeTab = "skins";
      renderShop();
    };
    document.getElementById("rfl-tab-custom").onclick = function () {
      activeTab = "custom";
      renderShop();
    };

    document.getElementById("rfl-bridge-fab").onclick = function () {
      renderShop();
      document.getElementById("rfl-bridge-modal").style.display = "flex";
    };
    document.getElementById("rfl-bridge-close").onclick = function () {
      document.getElementById("rfl-bridge-modal").style.display = "none";
    };
  }

  function bootBridgeEnhancements() {
    syncBridgeWallet(0, 0, 0);
    scanAndEnhanceCanvases();
    injectUpgradeShopUI();
    applyBrawlerLayoutPolish();
    installBridgeWalkieTalkieGuard();
    installDetroitAndShieldListeners();
    startDetroitOverlayPulse();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootBridgeEnhancements);
  } else {
    bootBridgeEnhancements();
  }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      const swPath = getRootPrefix() + "sw.js";
      navigator.serviceWorker.register(swPath).catch(function () {});
    });
  }

  window.navigateHubRoute = navigateHubRoute;
  window.RFLBridge = {
    version: "3.10.0",
    getRootPrefix: getRootPrefix,
    navigate: navigateHubRoute,
    syncWallet: syncBridgeWallet,
    getUpgrades: loadUpgrades,
    getTier: function (sector) {
      const up = loadUpgrades();
      if (sector === "detroit") return up.detroitTier;
      if (sector === "wakan") return up.wakanTier;
      if (sector === "fleet") return up.fleetTier;
      return 1;
    },
    getPowerLevel: getCharacterPowerLevel,
    getPowerMultiplier: function (characterId) {
      return getPowerMultiplier(getCharacterPowerLevel(characterId));
    },
    getPowerRankTitle: function (characterId) {
      return POWER_RANK_TITLES[getCharacterPowerLevel(characterId)] || "Initiate";
    },
    getCustomFighter: function () {
      return loadUpgrades().customFighter;
    },
    getCustomSkin: function (characterId) {
      return loadUpgrades().customSkins[characterId] || null;
    },
    isBrawlerUnlocked: function () {
      return isBrawlerUnlockedForFighter(loadUpgrades().customFighter);
    },
    deployToBrawler: deployCustomFighterToBrawler,
    liftGround: liftBrawlerGround,
    drawBrawlerFighter: drawBrawlerFighter,
    mountBrawlerHook: mountBrawlerFighterBar,
    renderFighterPortrait: renderFighterPortraitCanvas,
    triggerShield: triggerMarcusShield,
    triggerTurbo: triggerTurboBoost,
    isShieldActive: isMarcusShieldActive,
    isTurboActive: isTurboActive,
    drawShieldDome: drawMarcusShieldDome,
    sprites: SPRITE_ATLAS,
    drawCraft: drawCraft
  };
})();
