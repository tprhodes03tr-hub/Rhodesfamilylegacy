(function initRFLBridge() {
  "use strict";

  const SHARED_WALLET_KEY = "rfl_legacy_save_v1";
  const LEGACY_WALLET_KEY = "rhodes_legacy_wallet";
  const BRIDGE_UPGRADES_KEY = "rfl_bridge_upgrades_v1";
  const BRAWLER_DEPLOY_COST_PTS = 15000;
  const BRAWLER_DEPLOY_COST_ORE = 500;
  const SPRITE_SCALE_BOOST = 1.3;

  const GOLDEN_CLOCK_SPRITE_FILE = "1796235190972(9).png";
  const GOLDEN_CLOCK_COLS = 3;
  const GOLDEN_CLOCK_ROWS = 3;
  const GOLDEN_CLOCK_SISTERS = [
    { id: "louetta", label: "Louetta", row: 0, baseRatio: 0.22 },
    { id: "inez", label: "Inez", row: 1, baseRatio: 0.5 },
    { id: "tweeetMarie", label: "Tweeet Marie", row: 2, baseRatio: 0.78 }
  ];

  // --- DUAL-CHARACTER SPRITE SHEET LOCK (1796254253193.jpg: Row 0 = T.P. Mitchell, Row 1 = Uncle James Wright) ---
  const TP_JAMES_SHEET_FILE = "1796254253193.jpg";
  const FAMILY_SHEET_OVERRIDES = {
    "T.P. Mitchell": {
      file: TP_JAMES_SHEET_FILE,
      rows: 2,
      cols: 4,
      row: 0,
      idleCol: 0,
      walkCols: [1, 2],
      specialCol: 3,
      padXRatio: 0.095,
      padYRatio: 0.035
    },
    "James": {
      file: TP_JAMES_SHEET_FILE,
      rows: 2,
      cols: 4,
      row: 1,
      idleCol: 0,
      walkCols: [1, 2],
      specialCol: 3,
      padXRatio: 0.095,
      padYRatio: 0.035
    },
    "Fannie May": {
      file: "1796253778518.jpg",
      rows: 3,
      cols: 3,
      row: 0,
      idleCol: 0,
      walkCols: [1, 2],
      specialCol: 1,
      padXRatio: 0.06,
      padYRatio: 0.02
    },
    "Aaron": {
      file: "1796253806427.jpg",
      rows: 3,
      cols: 3,
      row: 0,
      idleCol: 0,
      walkCols: [1, 2],
      specialCol: 1,
      padXRatio: 0.06,
      padYRatio: 0.02
    },
    "Johnny": {
      file: "1796253824199.jpg",
      rows: 3,
      cols: 4,
      row: 0,
      idleCol: 0,
      walkCols: [1, 2],
      specialCol: 2,
      padXRatio: 0.06,
      padYRatio: 0.02
    },
    "Little Bit": {
      file: "1796253840432.jpg",
      rows: 3,
      cols: 3,
      row: 0,
      idleCol: 0,
      walkCols: [1, 2],
      specialCol: 1,
      padXRatio: 0.06,
      padYRatio: 0.02
    }
  };

  // --- FANNIE MAY & HER BROTHERS LEAD ROSTER (STRICTLY NO T.P. MITCHELL IN PORTAL 3) ---
  const FANNIE_FULL_ROSTER = [
    {
      name: "Fannie May",
      outfit: "#db2777",
      role: "Lead Explorer",
      line: "Fannie May: 'Stay sharp, brothers—together we keep the Mitchell & Wright trail strong!'"
    },
    {
      name: "Aaron",
      outfit: "#2563eb",
      role: "Keeper of Maps",
      line: "Uncle Aaron: 'I've got the landmarks mapped out, sister—let's gather these supplies steady and true!'"
    },
    {
      name: "James",
      outfit: "#059669",
      role: "Big Brother & Builder",
      line: "Uncle James: 'I'll take the lead on the trail and help you carry the heavy timber, Fannie May!'"
    },
    {
      name: "Johnny",
      outfit: "#d97706",
      role: "Swift Scout",
      line: "Uncle Johnny: 'I'll scout ahead along the creek and gather every bundle for the homestead!'"
    },
    {
      name: "William",
      outfit: "#7c3aed",
      role: "Steady Trail Brother",
      line: "Uncle William: 'Right behind you, sister—when family works together, no chore is too big!'"
    },
    {
      name: "Little Bit",
      outfit: "#db2777",
      role: "Sharp-Eyed Scout",
      line: "Little Bit: 'Nothing gets past my eyes—I'll help spot every supply along the path!'"
    },
    {
      name: "Bear",
      outfit: "#0284c7",
      role: "Trail Protector",
      line: "Uncle Bear: 'I've got the heavy lifting covered—lead the way and we'll get the barn stocked!'"
    }
  ];

  // --- FULL YAZOO CITY FAMILY REUNION CAST (PATERNAL + MATERNAL LINES UNITED) ---
  const YAZOO_REUNION_ROSTER = [
    {
      name: "T.P. Mitchell",
      type: "family",
      outfit: "#1e3a8a",
      story: "T.P. Mitchell: 'Welcome home to Yazoo City! Whether you came from Arkansas, Michigan, Ohio, or California, this soil holds our whole family record.'"
    },
    {
      name: "Fannie May",
      type: "family",
      outfit: "#db2777",
      story: "Fannie May: 'My silver Magic Button and Luetta's Golden Clock brought our cousins right back to Tom Mitchell's land!'"
    },
    {
      name: "Luetta",
      type: "clock",
      sisterKey: "louetta",
      outfit: "#f59e0b",
      story: "Little Luetta: 'From Minnie Johnson to Patience Johnson—our Mississippi and Arkansas branches are one unbroken circle!'"
    },
    {
      name: "Anais",
      type: "clock",
      sisterKey: "inez",
      outfit: "#6366f1",
      story: "Aunt Anais (Inez): 'Let's pitch in at Lucius Timberland and Fred Hatton's Forge so the homestead shines across every era!'"
    },
    {
      name: "Tweet Marie",
      type: "clock",
      sisterKey: "marie",
      outfit: "#ec4899",
      story: "Aunt Tweet Marie: 'When cousins gather at Chapel Hill and Aunt Zelma's table, every generation learns where they come from!'"
    },
    {
      name: "Aaron",
      type: "family",
      outfit: "#2563eb",
      story: "Uncle Aaron: 'From the Wright & Johnson survey lines to Detroit and California—we never lose our bearings!'"
    },
    {
      name: "James",
      type: "family",
      outfit: "#059669",
      story: "Uncle James: 'Ready to haul timber, work the farmland, and help every cousin build up Yazoo City!'"
    },
    {
      name: "Johnny",
      type: "family",
      outfit: "#d97706",
      story: "Uncle Johnny: 'Scouting the bayous and trails—keeping our brothers and cousins linked strong!'"
    },
    {
      name: "Little Bit",
      type: "family",
      outfit: "#db2777",
      story: "Little Bit: 'Sharp eyes on every clue from Cane River to Yazoo City!'"
    },
    {
      name: "William",
      type: "family",
      outfit: "#7c3aed",
      story: "Uncle William: 'Standing steady with our brothers and sisters across every chapter!'"
    },
    {
      name: "Bear",
      type: "family",
      outfit: "#0284c7",
      story: "Uncle Bear: 'Heavy lifting for the homestead and barns—family holds each other steady!'"
    }
  ];

  // --- ENDLESS SEVEN RIVERS & CROSSOVER CHALKBOARD LESSONS ---
  const SEVEN_RIVERS_CHALKBOARD_LESSONS = [
    {
      q: "Seven Rivers Loop: Marie Thérèse Coincoin & Dupré connect into which two family lines?",
      correct: "Mitchell & Johnson",
      wrong: "Only Europe",
      tip: "Yes! Through close-knit Southern endogamy, Coincoin & Dupré loop into both the Mitchells and the Johnsons!"
    },
    {
      q: "Cousin Kinship: Patience Johnson (Fannie May's line) is whose aunt in Little Luetta's line?",
      correct: "Minnie Johnson",
      wrong: "Queen Victoria",
      tip: "Spot on! Patience Johnson is Minnie Johnson's aunt—linking Fannie May and Little Luetta as Mississippi cousins!"
    },
    {
      q: "Seven Rivers Braid: Which sovereign lines braid together with Mack, Mitchell & Johnson?",
      correct: "Colbert & McIntosh",
      wrong: "Romanov",
      tip: "That's right! The Colbert and McIntosh lines braid directly into the Mack, Mitchell, and Johnson streams!"
    },
    {
      q: "Crossover Lore: What heirloom did Little Luetta & her sisters teach Fannie May to use?",
      correct: "Magic Button",
      wrong: "Laser Sword",
      tip: "Yes! Luetta carries the Golden Clock and taught Fannie May how to activate her hand-beaten Silver Magic Button!"
    },
    {
      q: "Migration Trail: Which state did Little Luetta's Thomas branch move to from Mississippi?",
      correct: "Arkansas",
      wrong: "Alaska",
      tip: "Correct! Both branches started in Mississippi, with the Thomas line moving up into Pine Bluff, Arkansas!"
    },
    {
      q: "Great Migration: Where did Yazoo City cousins carry the Mitchell, Wright & Line names?",
      correct: "MI, OH & CA",
      wrong: "Mars",
      tip: "True history! Cousins carried the family legacy from Yazoo City into Michigan, Ohio, and California!"
    }
  ];

  const fannieBridgeState = {
    leaderName: "Fannie May",
    soloControl: true,
    canvasHooked: false,
    avatarGuardHooked: false
  };

  const yazooReunionState = {
    active: false,
    modernEra: false,
    leadName: "T.P. Mitchell",
    reunionRounds: 0,
    homeworkHooked: false
  };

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

  const OUROBOROS_SYNDICATE_BOSSES = {
    detroit: [
      {
        id: "magma_weaver",
        name: "MAGMA-WEAVER",
        title: "Ouroboros Tectonic Pyromancer",
        threat: "Molten Grid Slag & Thermal Wall Surge",
        hull: "#2b0902",
        trim: "#f97316",
        core: "#fde047",
        banter: "Marcus Prime (313): 'Magma-Weaver just rolled onto Woodward—watch them molten lanes, cousin!'"
      },
      {
        id: "apex_volt",
        name: "APEX VOLT",
        title: "Ouroboros High-Voltage Enforcer",
        threat: "Twin Arc-Lightning Pursuit & Overdrive Ram",
        hull: "#0f172a",
        trim: "#eab308",
        core: "#38bdf8",
        banter: "Wakan (Trench): 'Haha, Apex Volt thinks he's faster than the '313? Light him up, cousin!'"
      },
      {
        id: "dread_harmonic",
        name: "DREAD HARMONIC",
        title: "Ouroboros Sonic Disruptor",
        threat: "Sub-Bass Shockwave & Lane Scramble",
        hull: "#1e0936",
        trim: "#c084fc",
        core: "#f43f5e",
        banter: "Marcus Prime (313): 'Dread Harmonic is jamming the grid frequency—hold steady and counter!'"
      }
    ],
    wakan: [
      {
        id: "dread_harmonic",
        name: "DREAD HARMONIC",
        title: "Ouroboros Abyssal Sonic Dreadnought",
        threat: "Deep-Trench Sonar Pulse & Hull Resonance",
        hull: "#1e0936",
        trim: "#c084fc",
        core: "#f43f5e",
        banter: "Wakan (Trench): 'Dread Harmonic just dropped into the trench—ping sonar and lock torpedoes!'"
      },
      {
        id: "null_byte",
        name: "NULL-BYTE",
        title: "Ouroboros Signal Saboteur Sub",
        threat: "Sensor Scramble & Abyssal Drill Overclock",
        hull: "#041e26",
        trim: "#22d3ee",
        core: "#fb7185",
        banter: "Marcus Prime (313): 'Null-Byte is hijacking your trench relays, cousin—shut his rig down!'"
      },
      {
        id: "magma_weaver",
        name: "MAGMA-WEAVER",
        title: "Ouroboros Thermal Vent Leviathan",
        threat: "Magma Plume Eruption & Toxicity Spike",
        hull: "#2b0902",
        trim: "#f97316",
        core: "#fde047",
        banter: "Wakan (Trench): 'Magma-Weaver is superheating the trench floor—stay out of the vents!'"
      }
    ],
    fleet: [
      {
        id: "chrono_lock",
        name: "CHRONO-LOCK",
        title: "Ouroboros Temporal Citadel Warden",
        threat: "Chrono-Stasis Field & Relay Station Barrage",
        hull: "#1c1917",
        trim: "#eab308",
        core: "#38bdf8",
        banter: "Marcus Prime (Orbit): 'Chrono-Lock has appeared—shield the relay station and knock his shots down!'"
      },
      {
        id: "prism_ghost",
        name: "PRISM-GHOST",
        title: "Ouroboros Refractive Flagship",
        threat: "Phase Mirage & Split-Beam Volleys",
        hull: "#0f172a",
        trim: "#e2e8f0",
        core: "#38bdf8",
        banter: "Wakan (Trench): 'Prism-Ghost is refracting off your scanners, cousin—keep the relay station covered!'"
      }
    ]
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

  // --- BACK-AND-FORTH COUSIN JOKES & BANTER (MARCUS PRIME <-> WAKAN) ---
  const COUSIN_JOKE_EXCHANGES = [
    [
      "Wakan (Trench): 'Checking in on you, cousin.'",
      "Marcus Prime (313): 'Yeah, cousin, you know it's Detroit versus everybody—and we still got time to crack jokes while we do it!'"
    ],
    [
      "Marcus Prime (313): 'Aye Wakan, why don't the Syndicate bots ever win a race down Woodward?'",
      "Wakan (Trench): 'Haha, I don't know, cousin—why?'",
      "Marcus Prime (313): 'Because they keep trying to drift on square tires!'"
    ],
    [
      "Wakan (Trench): 'Checking in on you, cousin! How's the heat up on the grid?'",
      "Marcus Prime (313): 'Hotter than Aunt Zelma's Sunday skillet—don't drop no cornbread on my hood!'"
    ],
    [
      "Marcus Prime (313): 'Yo Wakan, what did the submarine say to the deep ocean trench?'",
      "Wakan (Trench): 'Man, here we go... what did it say, cousin?'",
      "Marcus Prime (313): 'Nothing, it just gave it a wave!'"
    ],
    [
      "Wakan (Trench): 'Checking in on you, cousin! Man they chasing ghosts down Woodward—stay out of danger, we got your back.'",
      "Marcus Prime (313): 'Always, cousin—let 'em try to box the '313 in, that dome hits different!'"
    ],
    [
      "Marcus Prime (313): 'Hey Wakan, why did Chrono-Lock bring a ladder to the Citadel?'",
      "Wakan (Trench): 'Haha, why, cousin?'",
      "Marcus Prime (313): 'Because he heard the Marrow points were going through the roof!'"
    ]
  ];

  const SLICK_BANTER_LINES = COUSIN_JOKE_EXCHANGES.reduce(function (acc, pair) {
    return acc.concat(pair);
  }, []);

  let cousinBanterStep = 0;

  function getNextCousinJokeLine() {
    const line = SLICK_BANTER_LINES[cousinBanterStep % SLICK_BANTER_LINES.length];
    cousinBanterStep++;
    injectSlickBanterIntoWalkieBox(line);
    return line;
  }

  const marcusShieldState = {
    activeUntil: 0,
    shockwaveStartedAt: 0,
    shockwaveDurationMs: 650,
    turboUntil: 0,
    sonarPulseUntil: 0,
    aegisUntil: 0,
    lastX: null,
    lastY: null,
    activeBossBySector: {},
    bossIndexBySector: { detroit: 0, wakan: 0, fleet: 0 },
    lastBossAnnounceAt: { detroit: 0, wakan: 0, fleet: 0 },
    wakanStage: "rigs_1"
  };

  // --- VORTEX -> BEAM -> GOLDEN LION TRINITY SURGE STATE ---
  const trinityVortexState = {
    active: false,
    startedAt: 0,
    durationMs: 3600,
    originXRatio: 0.24,
    originYRatio: 0.62,
    vortexOnlyUntil: 0,
    rafInstalled: false
  };

  function triggerTrinityVortexSurge(options) {
    const now = Date.now();
    const opts = options || {};
    trinityVortexState.active = true;
    trinityVortexState.startedAt = now;
    trinityVortexState.durationMs = typeof opts.durationMs === "number" ? opts.durationMs : 3600;
    if (typeof opts.originXRatio === "number") trinityVortexState.originXRatio = opts.originXRatio;
    if (typeof opts.originYRatio === "number") trinityVortexState.originYRatio = opts.originYRatio;

    try {
      window.dispatchEvent(
        new CustomEvent("rfl:trinityVortexTriggered", {
          detail: { startedAt: now, durationMs: trinityVortexState.durationMs }
        })
      );
    } catch (e) {}
  }

  function triggerJuracanVortexBuildup(durationMs) {
    const now = Date.now();
    const dur = typeof durationMs === "number" ? durationMs : 1500;
    trinityVortexState.vortexOnlyUntil = Math.max(trinityVortexState.vortexOnlyUntil, now + dur);
  }

  function renderTrinityVortexSequence(ctx, canvas) {
    if (!ctx || !canvas) return;
    const now = Date.now();
    const w = canvas.width || 400;
    const h = canvas.height || 260;

    if (!trinityVortexState.active && now < trinityVortexState.vortexOnlyUntil) {
      const rem = (trinityVortexState.vortexOnlyUntil - now) / 1500;
      const vx = w * trinityVortexState.originXRatio;
      const vy = h * trinityVortexState.originYRatio;
      ctx.save();
      for (let r = 0; r < 4; r++) {
        const radius = 14 + r * 14 * (0.4 + 0.6 * rem);
        const angleOffset = now * 0.012 + r * 1.1;
        ctx.strokeStyle = r % 2 === 0 ? "rgba(56,189,248,0.85)" : "rgba(168,85,247,0.85)";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(vx, vy, radius, angleOffset, angleOffset + Math.PI * 1.45);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (!trinityVortexState.active) return;

    const elapsed = now - trinityVortexState.startedAt;
    if (elapsed > trinityVortexState.durationMs) {
      trinityVortexState.active = false;
      return;
    }

    const t = elapsed / trinityVortexState.durationMs;
    const ox = w * trinityVortexState.originXRatio;
    const oy = h * trinityVortexState.originYRatio;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // PHASE 1: Inward Vortex Energy Buildup
    if (t < 0.42) {
      const p1 = Math.min(1, t / 0.36);
      const vortexR = 76 * (1 - p1 * 0.55) + 16;

      ctx.fillStyle = "rgba(9, 13, 22, " + (0.28 * p1).toFixed(3) + ")";
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < 6; i++) {
        const spin = now * 0.015 * (i % 2 === 0 ? 1 : -1.2) + i * 1.05;
        const ringR = vortexR * (0.35 + (i / 6) * 0.85);
        ctx.strokeStyle =
          i % 3 === 0
            ? "rgba(250, 204, 21, 0.92)"
            : i % 3 === 1
            ? "rgba(56, 189, 248, 0.88)"
            : "rgba(192, 132, 252, 0.88)";
        ctx.lineWidth = 2.8 - i * 0.25;
        ctx.beginPath();
        ctx.arc(ox, oy, ringR, spin, spin + Math.PI * 1.35);
        ctx.stroke();
      }

      for (let k = 0; k < 14; k++) {
        const ang = (k / 14) * Math.PI * 2 + now * 0.008;
        const dist = (1 - ((now * 0.0022 + k * 0.13) % 1)) * 95;
        const px = ox + Math.cos(ang) * dist;
        const py = oy + Math.sin(ang) * dist;
        ctx.fillStyle = k % 2 === 0 ? "#fef08a" : "#7dd3fc";
        ctx.beginPath();
        ctx.arc(px, py, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }

      const coreR = 8 + p1 * 20;
      const coreGrad = ctx.createRadialGradient(ox, oy, 2, ox, oy, coreR * 1.8);
      coreGrad.addColorStop(0, "#ffffff");
      coreGrad.addColorStop(0.45, "#fde047");
      coreGrad.addColorStop(0.8, "rgba(168, 85, 247, 0.65)");
      coreGrad.addColorStop(1, "transparent");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(ox, oy, coreR * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // PHASE 2: Full-Width Convergence Beam Discharge
    if (t >= 0.34) {
      const p2 = (t - 0.34) / 0.66;
      const beamAlpha = p2 > 0.82 ? Math.max(0, 1 - (p2 - 0.82) / 0.18) : 1;
      const beamH = (28 + Math.sin(now * 0.04) * 5) * (1 - p2 * 0.25);

      const beamGrad = ctx.createLinearGradient(ox, oy, w, oy);
      beamGrad.addColorStop(0, "rgba(255, 255, 255, " + (0.95 * beamAlpha).toFixed(3) + ")");
      beamGrad.addColorStop(0.25, "rgba(253, 224, 71, " + (0.92 * beamAlpha).toFixed(3) + ")");
      beamGrad.addColorStop(0.65, "rgba(56, 189, 248, " + (0.85 * beamAlpha).toFixed(3) + ")");
      beamGrad.addColorStop(1, "rgba(245, 158, 11, " + (0.75 * beamAlpha).toFixed(3) + ")");

      ctx.fillStyle = beamGrad;
      ctx.fillRect(ox, oy - beamH / 2, w - ox, beamH);

      ctx.fillStyle = "rgba(255, 255, 255, " + (0.9 * beamAlpha).toFixed(3) + ")";
      ctx.fillRect(ox, oy - beamH * 0.22, w - ox, beamH * 0.44);

      for (let s = 0; s < 3; s++) {
        const waveT = (p2 * 2.2 + s * 0.33) % 1;
        const rx = ox + waveT * (w - ox);
        ctx.strokeStyle = "rgba(254, 240, 138, " + ((1 - waveT) * 0.9 * beamAlpha).toFixed(3) + ")";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(rx, oy, 11, beamH * 0.95, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // PHASE 3: Surging Radiant Golden / Solar Lion Crest
    if (t >= 0.42) {
      const p3 = (t - 0.42) / 0.58;
      const lionX = ox + 38 + p3 * (w * 0.56);
      const lionY = oy - Math.sin(p3 * Math.PI) * 14;
      const lionAlpha = p3 > 0.85 ? Math.max(0, 1 - (p3 - 0.85) / 0.15) : 0.96;

      ctx.save();
      ctx.translate(lionX, lionY);
      ctx.globalAlpha = lionAlpha;

      const halo = ctx.createRadialGradient(0, 0, 6, 0, 0, 52);
      halo.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      halo.addColorStop(0.42, "rgba(253, 224, 71, 0.88)");
      halo.addColorStop(0.78, "rgba(245, 158, 11, 0.42)");
      halo.addColorStop(1, "transparent");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#f59e0b";
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      const spikes = 12;
      for (let sp = 0; sp < spikes * 2; sp++) {
        const rad = sp % 2 === 0 ? 34 : 21;
        const a = (sp * Math.PI) / spikes + now * 0.004;
        const sx = Math.cos(a) * rad;
        const sy = Math.sin(a) * rad;
        if (sp === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(4, 0, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(11, -5, 4.5, 2.5, -0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#b45309";
      ctx.beginPath();
      ctx.moveTo(12, 3);
      ctx.lineTo(24, 7);
      ctx.lineTo(10, 11);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    ctx.restore();
  }

  // --- STRICT DETROIT '313 PURSUIT CANVAS DETECTION & 2.5D CITY SKYLINE ---
  function isGlobeOrNonStreetCanvas(canvas) {
    if (!canvas) return true;
    const cid = (canvas.id || "").toLowerCase();
    const cls = (canvas.className || "").toLowerCase();
    if (
      cid.indexOf("globe") !== -1 ||
      cid.indexOf("sky") !== -1 ||
      cid.indexOf("nexus") !== -1 ||
      cid.indexOf("brawler") !== -1 ||
      cls.indexOf("globe") !== -1 ||
      cls.indexOf("brawler") !== -1
    ) {
      return true;
    }

    let parent = canvas.parentElement;
    for (let depth = 0; depth < 3 && parent; depth++) {
      const pTxt = (parent.innerText || "").toUpperCase();
      if (
        pTxt.indexOf("MARROW GLOBE NEXUS") !== -1 ||
        pTxt.indexOf("GLOBAL COMMAND DECK") !== -1 ||
        pTxt.indexOf("GLOBAL DNA LINEAGE") !== -1 ||
        pTxt.indexOf("UNIFIED COMBAT PORTAL") !== -1 ||
        pTxt.indexOf("SIDE BRAWLER") !== -1 ||
        pTxt.indexOf("HERO VS. VILLAIN") !== -1 ||
        pTxt.indexOf("APEX FINALE") !== -1
      ) {
        return true;
      }
      parent = parent.parentElement;
    }
    return false;
  }

  function isDetroit313PursuitCanvas(canvas) {
    if (!canvas || isGlobeOrNonStreetCanvas(canvas)) return false;

    const cid = (canvas.id || "").toLowerCase();
    if (cid.indexOf("detroit") !== -1 || cid.indexOf("313") !== -1 || cid.indexOf("race") !== -1) {
      return true;
    }

    let parent = canvas.parentElement;
    for (let depth = 0; depth < 4 && parent; depth++) {
      const localTxt = (parent.innerText || "").toUpperCase();
      if (
        localTxt.indexOf("WOODWARD AVENUE") !== -1 ||
        localTxt.indexOf("SUPERSONIC PURSUIT") !== -1 ||
        localTxt.indexOf("313 GRID • MARCUS") !== -1
      ) {
        return true;
      }
      parent = parent.parentElement;
    }
    return false;
  }

  function draw25DCityBuilding(ctx, x, y, w, h, depthDepth, side, styleIdx, signText) {
    ctx.save();
    ctx.lineJoin = "round";

    const d = depthDepth || 9;
    const roofColor =
      styleIdx % 3 === 0
        ? "rgba(30, 41, 59, 0.94)"
        : styleIdx % 3 === 1
        ? "rgba(49, 16, 66, 0.92)"
        : "rgba(15, 23, 42, 0.95)";
    const wallColor =
      styleIdx % 3 === 0
        ? "rgba(12, 74, 110, 0.88)"
        : styleIdx % 3 === 1
        ? "rgba(88, 28, 135, 0.86)"
        : "rgba(30, 58, 138, 0.86)";
    const trimColor =
      styleIdx % 3 === 0
        ? "rgba(56, 189, 248, 0.82)"
        : styleIdx % 3 === 1
        ? "rgba(232, 121, 249, 0.82)"
        : "rgba(251, 191, 36, 0.82)";

    // Angled 2.5D side wall facing toward the street/viewer
    const sideWallX = side < 0 ? x + w : x - d;
    ctx.fillStyle = wallColor;
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    if (side < 0) {
      ctx.moveTo(x + w, y);
      ctx.lineTo(x + w + d, y + d * 0.6);
      ctx.lineTo(x + w + d, y + h + d * 0.6);
      ctx.lineTo(x + w, y + h);
    } else {
      ctx.moveTo(x, y + d * 0.6);
      ctx.lineTo(x - d, y);
      ctx.lineTo(x - d, y + h);
      ctx.lineTo(x, y + h + d * 0.6);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lit windows on the 2.5D side wall
    for (let wy = y + 10; wy < y + h - 8; wy += 10) {
      const winLit = (styleIdx + Math.floor(wy)) % 2 === 0;
      ctx.fillStyle = winLit ? "rgba(253, 224, 71, 0.82)" : "rgba(125, 211, 252, 0.55)";
      const wx = side < 0 ? x + w + 2.5 : x - d + 2.5;
      ctx.fillRect(wx, wy, Math.max(2.5, d - 5), 4);
    }

    // Elevated rooftop slab
    ctx.fillStyle = roofColor;
    ctx.strokeStyle = trimColor;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 3);
    ctx.fill();
    ctx.stroke();

    // Inner rooftop HVAC / skylight detail
    ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 5, y + 6, Math.max(8, w - 10), Math.max(12, h - 22));

    // Rooftop beacon light
    const bx = side < 0 ? x + w - 6 : x + 6;
    ctx.fillStyle = styleIdx % 2 === 0 ? "#fde047" : "#38bdf8";
    ctx.beginPath();
    ctx.arc(bx, y + 6, 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Neon avenue marquee sign on the building
    if (signText) {
      const signY = y + h - 15;
      ctx.fillStyle = "rgba(2, 6, 23, 0.94)";
      ctx.fillRect(x + 3, signY, w - 6, 11);
      ctx.strokeStyle = trimColor;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 3, signY, w - 6, 11);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 6.5px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(signText, x + w * 0.5, signY + 8);
    }

    ctx.restore();
  }

  function renderDetroitHologramStreets(ctx, canvas) {
    if (!ctx || !canvas || !isDetroit313PursuitCanvas(canvas)) return;
    const w = canvas.width || 400;
    const h = canvas.height || 300;
    const sidewalkW = Math.max(54, Math.floor(w * 0.185));
    const speed = isTurboActive() ? 0.36 : 0.16;
    const blockCycle = 132;
    const scroll = (Date.now() * speed) % blockCycle;

    ctx.save();

    // Sidewalk strip & glowing curb
    ctx.fillStyle = "rgba(9, 13, 22, 0.48)";
    ctx.fillRect(0, 0, sidewalkW, h);
    ctx.fillRect(w - sidewalkW, 0, sidewalkW, h);

    [-1, 1].forEach(function (side) {
      const curbX = side < 0 ? sidewalkW : w - sidewalkW;
      ctx.strokeStyle = side < 0 ? "rgba(56, 189, 248, 0.85)" : "rgba(251, 191, 36, 0.85)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(curbX, 0);
      ctx.lineTo(curbX, h);
      ctx.stroke();
    });

    const leftSigns = ["WOODWARD", "313 GRID", "DETROIT", "NEXUS"];
    const rightSigns = ["RENCEN", "FISHER", "313 AVE", "VANGUARD"];
    const count = Math.ceil(h / blockCycle) + 2;

    for (let i = -1; i < count; i++) {
      const yBase = i * blockCycle + scroll - blockCycle;
      const idx = Math.abs(i + 12);

      // Left 2.5D city tower
      const lW = sidewalkW - (idx % 2 === 0 ? 15 : 21);
      const lH = idx % 2 === 0 ? 104 : 90;
      draw25DCityBuilding(
        ctx,
        3,
        yBase + (blockCycle - lH - 10),
        lW,
        lH,
        8,
        -1,
        idx,
        idx % 2 === 0 ? leftSigns[idx % leftSigns.length] : null
      );

      // Right 2.5D city tower
      const rW = sidewalkW - (idx % 2 === 1 ? 15 : 21);
      const rH = idx % 2 === 1 ? 106 : 92;
      const rX = w - sidewalkW + (sidewalkW - rW - 11);
      draw25DCityBuilding(
        ctx,
        rX,
        yBase + (blockCycle - rH - 10),
        rW,
        rH,
        8,
        1,
        idx + 1,
        idx % 2 === 1 ? rightSigns[idx % rightSigns.length] : null
      );

      // Glowing curb streetlight
      const lampY = yBase + 14;
      ctx.fillStyle = "rgba(253, 224, 71, 0.85)";
      ctx.beginPath();
      ctx.arc(sidewalkW - 3, lampY, 2.2, 0, Math.PI * 2);
      ctx.arc(w - sidewalkW + 3, lampY, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function installUnifiedCanvasPostRenderer() {
    if (trinityVortexState.rafInstalled) return;
    trinityVortexState.rafInstalled = true;

    const origRAF = window.requestAnimationFrame;
    if (typeof origRAF !== "function") return;

    window.requestAnimationFrame = function (cb) {
      return origRAF.call(window, function (ts) {
        const res = cb(ts);
        try {
          const canvases = document.querySelectorAll("canvas");
          for (let i = 0; i < canvases.length; i++) {
            const c = canvases[i];
            if (!c || c.id === "skyCanvas" || c.offsetParent === null) continue;
            const ctx = c.getContext("2d");
            if (!ctx) continue;

            if (isDetroit313PursuitCanvas(c)) {
              renderDetroitHologramStreets(ctx, c);
            } else if (isBrawlerPageContext() && !isGlobeOrNonStreetCanvas(c)) {
              renderTrinityVortexSequence(ctx, c);
            }
          }
        } catch (e) {}
        return res;
      });
    };
  }

  // --- Golden Clock 3x3 Sprite Sheet Loader & Cleaner ---
  const goldenClockState = {
    rawImg: null,
    cleanedCanvas: null,
    ready: false,
    activePoseCol: 0,
    actionTimer: null,
    rafId: null,
    lastFrameAt: 0,
    activeSisterIdx: 0,
    offsetsPx: [0, 0, 0],
    walkPoseUntil: [0, 0, 0],
    heldDir: 0
  };

  function buildTransparentGoldenClockSheet(img) {
    try {
      const off = document.createElement("canvas");
      off.width = img.naturalWidth;
      off.height = img.naturalHeight;
      const octx = off.getContext("2d");
      octx.drawImage(img, 0, 0);

      const imgData = octx.getImageData(0, 0, off.width, off.height);
      const px = imgData.data;

      for (let i = 0; i < px.length; i += 4) {
        if (px[i] > 238 && px[i + 1] > 238 && px[i + 2] > 238) {
          px[i + 3] = 0;
        }
      }

      octx.putImageData(imgData, 0, 0);
      return off;
    } catch (e) {
      return null;
    }
  }

  function initGoldenClockSprites() {
    if (goldenClockState.rawImg) return;
    const prefix = getRootPrefix();
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = prefix + GOLDEN_CLOCK_SPRITE_FILE;

    img.onload = function () {
      goldenClockState.cleanedCanvas = buildTransparentGoldenClockSheet(img);
      goldenClockState.ready = true;
      removeGoldenClockOverlay();
      try {
        window.dispatchEvent(
          new CustomEvent("rfl:goldenClockSpritesReady", {
            detail: { src: img.src, cols: GOLDEN_CLOCK_COLS, rows: GOLDEN_CLOCK_ROWS }
          })
        );
      } catch (e) {}
    };

    img.onerror = function () {
      if (img.src.indexOf("/" + GOLDEN_CLOCK_SPRITE_FILE) === -1) {
        img.src = GOLDEN_CLOCK_SPRITE_FILE;
      }
    };

    goldenClockState.rawImg = img;
  }

  function drawGoldenClockSprite(ctx, row, col, dx, dy, dw, dh) {
    if (!ctx) return false;
    initGoldenClockSprites();
    const src = goldenClockState.cleanedCanvas || goldenClockState.rawImg;
    if (!src) return false;

    const sw = src.width || src.naturalWidth;
    const sh = src.height || src.naturalHeight;
    if (!sw || !sh) return false;

    const r = Math.min(GOLDEN_CLOCK_ROWS - 1, Math.max(0, row || 0));
    const c = Math.min(GOLDEN_CLOCK_COLS - 1, Math.max(0, col || 0));
    const cw = sw / GOLDEN_CLOCK_COLS;
    const ch = sh / GOLDEN_CLOCK_ROWS;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(src, c * cw, r * ch, cw, ch, dx, dy, dw, dh);
    ctx.restore();
    return true;
  }

  function drawGoldenClockSister(ctx, sisterKeyOrRow, poseCol, dx, dy, dw, dh) {
    let row = 0;
    if (typeof sisterKeyOrRow === "number") {
      row = sisterKeyOrRow;
    } else {
      const key = String(sisterKeyOrRow || "").toLowerCase();
      if (key.indexOf("lou") !== -1 || key.indexOf("lue") !== -1) {
        row = 0;
      } else if (key.indexOf("inez") !== -1 || key.indexOf("anais") !== -1) {
        row = 1;
      } else if (key.indexOf("tweet") !== -1 || key.indexOf("tweeet") !== -1 || key.indexOf("sweet") !== -1) {
        row = 2;
      } else {
        const match = GOLDEN_CLOCK_SISTERS.find(function (s) {
          return s.id === sisterKeyOrRow || s.label.toLowerCase() === key;
        });
        row = match ? match.row : 0;
      }
    }
    return drawGoldenClockSprite(ctx, row, poseCol, dx, dy, dw, dh);
  }

  function triggerGoldenClockPose(poseCol, durationMs) {
    goldenClockState.activePoseCol = poseCol;
    clearTimeout(goldenClockState.actionTimer);
    if (poseCol !== 0) {
      goldenClockState.actionTimer = setTimeout(function () {
        goldenClockState.activePoseCol = 0;
      }, durationMs || 1800);
    }
  }

  function nudgeGoldenClockSister(dirSign, sisterIdx) {
    if (!isGoldenClockContextActive()) return;
    const idx =
      typeof sisterIdx === "number"
        ? Math.min(2, Math.max(0, sisterIdx))
        : goldenClockState.activeSisterIdx;
    goldenClockState.activeSisterIdx = idx;
    goldenClockState.offsetsPx[idx] = Math.max(
      -52,
      Math.min(52, (goldenClockState.offsetsPx[idx] || 0) + dirSign * 6)
    );
    goldenClockState.walkPoseUntil[idx] = Date.now() + 360;
  }

  function removeGoldenClockOverlay() {
    const existing = document.getElementById("rfl-golden-clock-sprite-layer");
    if (existing && existing.parentElement) {
      existing.parentElement.removeChild(existing);
    }
    const pad = document.getElementById("rfl-golden-clock-control-pad");
    if (pad && pad.parentElement) {
      pad.parentElement.removeChild(pad);
    }
  }

  function isGoldenClockContextActive() {
    if (typeof window.game === "object" && window.game && window.game.portal) {
      return window.game.portal === "CLOCK";
    }
    const panelClock = document.getElementById("panel-CLOCK");
    return Boolean(panelClock && !panelClock.classList.contains("hidden"));
  }

  function renderGoldenClockRosterOverlay() {
    removeGoldenClockOverlay();
    if (isGoldenClockContextActive()) {
      initGoldenClockSprites();
    }
  }

  function installGoldenClockSpriteHook() {
    initGoldenClockSprites();
    removeGoldenClockOverlay();
  }
  // --- End Golden Clock Sprite Integration ---

  // --- STRICT ROLE SEPARATION, DUAL-SHEET CROP LOCK & TIGHT CANVAS CLIP GUARD ---
  function syncFamilyTrueSpritesConfig() {
    if (typeof window.FAMILY_TRUE_SPRITES !== "object" || !window.FAMILY_TRUE_SPRITES) return;
    Object.keys(FAMILY_SHEET_OVERRIDES).forEach(function (charKey) {
      const spec = FAMILY_SHEET_OVERRIDES[charKey];
      const existing = window.FAMILY_TRUE_SPRITES[charKey] || {};
      window.FAMILY_TRUE_SPRITES[charKey] = Object.assign({}, existing, spec);
    });
  }

  function normalizeLabelName(rawLabel) {
    return String(rawLabel || "")
      .replace(/^👑\s*/, "")
      .trim();
  }

  function isTPMitchellLabel(cleanName) {
    const lower = cleanName.toLowerCase();
    return (
      lower === "t.p. mitchell" ||
      lower === "tp mitchell" ||
      lower === "tommy phillip mitchell" ||
      lower === "grandfather t.p. mitchell"
    );
  }

  function isUncleJamesLabel(cleanName) {
    const lower = cleanName.toLowerCase();
    return (
      lower === "james" ||
      lower === "uncle james" ||
      lower === "james wright" ||
      lower === "uncle james wright"
    );
  }

  function isCharacterAllowedInCurrentPortal(cleanName) {
    const portal = typeof window.game === "object" && window.game ? window.game.portal : "";

    if (portal === "FANNIE") {
      if (isTPMitchellLabel(cleanName)) return false;
      return true;
    }

    if (portal === "HOMESTEAD") {
      if (isUncleJamesLabel(cleanName) && !yazooReunionState.active) {
        return false;
      }
      return true;
    }

    return true;
  }

  function enforceStrictSpriteSeparation() {
    syncFamilyTrueSpritesConfig();

    if (typeof window.fannieState === "object" && window.fannieState) {
      if (isTPMitchellLabel(normalizeLabelName(window.fannieState.leaderName))) {
        window.fannieState.leaderName =
          fannieBridgeState.leaderName && !isTPMitchellLabel(fannieBridgeState.leaderName)
            ? fannieBridgeState.leaderName
            : "Fannie May";
      }
      if (Array.isArray(window.fannieState.activeBrothers)) {
        window.fannieState.activeBrothers = window.fannieState.activeBrothers.filter(function (name) {
          return name && !isTPMitchellLabel(normalizeLabelName(name));
        });
      }
    }

    if (
      typeof window.game === "object" &&
      window.game &&
      window.game.portal === "HOMESTEAD" &&
      !yazooReunionState.active &&
      isUncleJamesLabel(normalizeLabelName(yazooReunionState.leadName))
    ) {
      yazooReunionState.leadName = "T.P. Mitchell";
    }
  }

  function installAvatarDrawInterceptor() {
    if (fannieBridgeState.avatarGuardHooked) return true;
    if (typeof window.drawAfricanAmericanAvatar !== "function") return false;
    if (window.drawAfricanAmericanAvatar._rflGuarded) {
      fannieBridgeState.avatarGuardHooked = true;
      return true;
    }

    const origDrawAvatar = window.drawAfricanAmericanAvatar;
    const frameDedupe = { frameId: 0, seenKeys: {} };

    function bumpFrameIfNeeded() {
      const nowBucket = Math.floor(performance.now() / 12);
      if (frameDedupe.frameId !== nowBucket) {
        frameDedupe.frameId = nowBucket;
        frameDedupe.seenKeys = {};
      }
    }

    window.drawAfricanAmericanAvatar = function (x, y, walking, label, outfit, facing) {
      syncFamilyTrueSpritesConfig();
      const cleanName = normalizeLabelName(label);

      if (!isCharacterAllowedInCurrentPortal(cleanName)) {
        return;
      }

      bumpFrameIfNeeded();
      const dedupeKey = cleanName.toLowerCase();
      if (dedupeKey && frameDedupe.seenKeys[dedupeKey]) {
        return;
      }
      if (dedupeKey) {
        frameDedupe.seenKeys[dedupeKey] = true;
      }

      const c = typeof window.ctx === "object" && window.ctx ? window.ctx : null;
      if (c) {
        const clipHalfW = isUncleJamesLabel(cleanName) || isTPMitchellLabel(cleanName) ? 22 : 34;
        const clipTop = y - 62;
        const clipHeight = 96;

        c.save();
        c.beginPath();
        c.rect(x - clipHalfW, clipTop, clipHalfW * 2, clipHeight);
        c.clip();

        if (SPRITE_SCALE_BOOST !== 1) {
          c.translate(x, y);
          c.scale(SPRITE_SCALE_BOOST, SPRITE_SCALE_BOOST);
          c.translate(-x, -y);
        }

        const out = origDrawAvatar.call(this, x, y, walking, label, outfit, facing);
        c.restore();
        return out;
      }

      return origDrawAvatar.call(this, x, y, walking, label, outfit, facing);
    };

    window.drawAfricanAmericanAvatar._rflGuarded = true;
    fannieBridgeState.avatarGuardHooked = true;
    return true;
  }

  function drawScaledAvatar(ctx, x, y, walking, label, outfit, facing, scaleMult) {
    if (!ctx || typeof window.drawAfricanAmericanAvatar !== "function") return;
    window.drawAfricanAmericanAvatar(x, y, walking, label, outfit, facing);
  }

  // --- GOLDEN TREE TIME-WARP & YAZOO CITY FAMILY REUNION SYSTEM ---
  function getReunionMember(name) {
    return (
      YAZOO_REUNION_ROSTER.find(function (m) {
        return m.name.toLowerCase() === String(name || "").toLowerCase();
      }) || YAZOO_REUNION_ROSTER[0]
    );
  }

  function warpToYazooFamilyReunion(sourcePortal) {
    yazooReunionState.active = true;
    yazooReunionState.reunionRounds += 1;

    const fromClock = sourcePortal === "CLOCK";
    yazooReunionState.leadName = fromClock ? "Luetta" : "Fannie May";

    if (typeof window.game === "object" && window.game) {
      window.game.wood = (window.game.wood || 0) + 30;
      window.game.crops = (window.game.crops || 0) + 30;
      window.game.coins = (window.game.coins || 0) + 75;
      window.game.knowledge = (window.game.knowledge || 0) + 25;
      window.game.moralPoints = (window.game.moralPoints || 0) + 30;
    }

    syncBridgeWallet(45, 25, 45);
    if (typeof window.playSound === "function") {
      try { window.playSound("warp"); } catch (e) {}
    }

    if (typeof window.switchPortal === "function") {
      window.switchPortal("HOMESTEAD");
    }

    setTimeout(function () {
      renderYazooReunionBar();
      const member = getReunionMember(yazooReunionState.leadName);
      if (typeof window.setDialogue === "function") {
        window.setDialogue(
          "🌳✨ Golden Tree Time-Warp Complete! " +
            member.story +
            " (+30 🪵, +30 🌾, +75 🪙, +25 📚)"
        );
      }
      if (typeof window.sayVoice === "function") {
        try {
          window.sayVoice(
            "Time warp complete! Welcome to the Yazoo City Family Reunion!"
          );
        } catch (e) {}
      }
      if (typeof window.updateHUD === "function") {
        try { window.updateHUD(); } catch (e) {}
      }
    }, 100);
  }

  function setYazooReunionLead(name) {
    const member = getReunionMember(name);
    yazooReunionState.leadName = member.name;
    yazooReunionState.active = true;

    if (typeof window.playSound === "function") {
      try { window.playSound("bell"); } catch (e) {}
    }
    if (typeof window.setDialogue === "function") {
      window.setDialogue("👑 " + member.story);
    }
    if (typeof window.sayVoice === "function") {
      try { window.sayVoice(member.name + " is leading in Yazoo City!"); } catch (e) {}
    }
    renderYazooReunionBar();
  }

  function toggleYazooReunionActive() {
    yazooReunionState.active = !yazooReunionState.active;
    if (!yazooReunionState.active) {
      yazooReunionState.leadName = "T.P. Mitchell";
    }
    if (typeof window.playSound === "function") {
      try { window.playSound("coin"); } catch (e) {}
    }
    if (typeof window.setDialogue === "function") {
      window.setDialogue(
        yazooReunionState.active
          ? "🎉 Yazoo City Family Reunion ON! Fannie May, Little Luetta, Aunt Anais, Aunt Tweet Marie & all brothers are gathered at the Homestead!"
          : "🌳 Solo Homestead Mode: T.P. Mitchell is managing Yazoo City."
      );
    }
    renderYazooReunionBar();
  }

  function toggleYazooModernEra() {
    yazooReunionState.modernEra = !yazooReunionState.modernEra;
    if (typeof window.playSound === "function") {
      try { window.playSound("warp"); } catch (e) {}
    }
    if (typeof window.setDialogue === "function") {
      window.setDialogue(
        yazooReunionState.modernEra
          ? "🏙️✨ Golden Clock Era Shift: Modern-Day Yazoo City & Command Plaza activated!"
          : "🌳🕰️ Golden Clock Era Shift: 1936 Yazoo City Heritage Homestead restored!"
      );
    }
    if (typeof window.sayVoice === "function") {
      try {
        window.sayVoice(
          yazooReunionState.modernEra
            ? "Shifted to Modern-Day Yazoo City!"
            : "Shifted back to 1936 Yazoo City!"
        );
      } catch (e) {}
    }
    renderYazooReunionBar();
  }

  function injectGoldenTreeWarpButtons() {
    try {
      const fanniePanel = document.getElementById("panel-FANNIE");
      if (fanniePanel && !document.getElementById("rfl-fannie-warp-yazoo-btn")) {
        const btnRow =
          fanniePanel.querySelector(".flex.flex-wrap.gap-2") ||
          fanniePanel.querySelector("[class*='flex'][class*='gap']");
        if (btnRow) {
          const warpBtn = document.createElement("button");
          warpBtn.id = "rfl-fannie-warp-yazoo-btn";
          warpBtn.type = "button";
          warpBtn.className =
            "bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3.5 py-1.5 rounded-xl text-xs";
          warpBtn.textContent = "🌳 Magic Button Warp → Yazoo Reunion";
          warpBtn.onclick = function () {
            warpToYazooFamilyReunion("FANNIE");
          };
          btnRow.appendChild(warpBtn);
        }
      }

      const clockPanel = document.getElementById("panel-CLOCK");
      if (clockPanel && !document.getElementById("rfl-clock-warp-yazoo-btn")) {
        const btnRow =
          clockPanel.querySelector(".flex.flex-wrap.gap-2") ||
          clockPanel.querySelector("[class*='flex'][class*='gap']");
        if (btnRow) {
          const warpBtn = document.createElement("button");
          warpBtn.id = "rfl-clock-warp-yazoo-btn";
          warpBtn.type = "button";
          warpBtn.className =
            "bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3.5 py-1.5 rounded-xl text-xs";
          warpBtn.textContent = "🌳 Golden Clock Warp → Yazoo Reunion";
          warpBtn.onclick = function () {
            warpToYazooFamilyReunion("CLOCK");
          };
          btnRow.appendChild(warpBtn);
        }
      }
    } catch (e) {}
  }

  function renderYazooReunionBar() {
    try {
      const builderPanel = document.getElementById("panel-HOMESTEAD_BUILDER");
      if (!builderPanel) return;

      let bar = document.getElementById("rfl-yazoo-reunion-bar");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "rfl-yazoo-reunion-bar";
        bar.className =
          "bg-slate-950/90 border border-pink-500/40 rounded-xl p-2 flex flex-col gap-1.5";
        builderPanel.insertBefore(bar, builderPanel.firstChild);
      }

      const chips = YAZOO_REUNION_ROSTER.map(function (m) {
        const active = yazooReunionState.leadName === m.name;
        const cls = active
          ? "bg-amber-500 border border-amber-200 text-slate-950 font-bold px-2 py-0.5 rounded-md text-[10px]"
          : "bg-slate-800 border border-slate-600 text-slate-200 hover:bg-slate-700 font-bold px-2 py-0.5 rounded-md text-[10px]";
        const safeName = m.name.replace(/'/g, "\\'");
        return (
          '<button type="button" onclick="window.RFLBridge.setYazooLead(\'' +
          safeName +
          '\')" class="' +
          cls +
          '">' +
          (active ? "👑 " : "") +
          m.name +
          "</button>"
        );
      }).join("");

      bar.innerHTML =
        '<div class="flex flex-wrap justify-between items-center gap-1.5">' +
        '<span class="font-bold text-pink-300 text-[11px]">🎉 YAZOO CITY FAMILY REUNION &amp; ERA PORTAL</span>' +
        '<div class="flex gap-1.5 flex-wrap">' +
        '<button type="button" id="rfl-toggle-reunion-btn" class="' +
        (yazooReunionState.active
          ? "bg-pink-600 text-white border border-pink-300"
          : "bg-slate-800 text-pink-200 border border-pink-500/40") +
        ' font-bold px-2.5 py-1 rounded-lg text-[10px]">' +
        (yazooReunionState.active ? "🎉 Family Reunion: ON" : "🎉 Start Family Reunion") +
        "</button>" +
        '<button type="button" id="rfl-toggle-modern-btn" class="' +
        (yazooReunionState.modernEra
          ? "bg-sky-600 text-white border border-sky-300"
          : "bg-slate-800 text-sky-200 border border-sky-500/40") +
        ' font-bold px-2.5 py-1 rounded-lg text-[10px]">' +
        (yazooReunionState.modernEra ? "🏙️ Era: Modern Yazoo" : "🕰️ Era: 1936 Heritage") +
        "</button>" +
        "</div>" +
        "</div>" +
        '<div class="flex flex-wrap items-center gap-1">' +
        '<span class="text-[10px] font-bold text-amber-300 mr-1">🧍 Lead in Town:</span>' +
        chips +
        "</div>";

      const rBtn = document.getElementById("rfl-toggle-reunion-btn");
      if (rBtn) rBtn.onclick = toggleYazooReunionActive;
      const mBtn = document.getElementById("rfl-toggle-modern-btn");
      if (mBtn) mBtn.onclick = toggleYazooModernEra;
    } catch (e) {}
  }

  function installUnifiedPortalCanvasGuard() {
    injectGoldenTreeWarpButtons();
    renderYazooReunionBar();
    installAvatarDrawInterceptor();

    function wrapHomeworkList() {
      if (yazooReunionState.homeworkHooked) return true;
      if (typeof window.getHomeworkList !== "function") return false;

      const origHomework = window.getHomeworkList;
      window.getHomeworkList = function () {
        const base = origHomework.apply(this, arguments) || [];
        return base.concat(SEVEN_RIVERS_CHALKBOARD_LESSONS);
      };
      yazooReunionState.homeworkHooked = true;
      return true;
    }

    function wrapFloatingAndCanvas() {
      if (fannieBridgeState.canvasHooked) return true;
      if (typeof window.updateAndDrawFloatingLabels !== "function") return false;

      const origFloating = window.updateAndDrawFloatingLabels;
      window.updateAndDrawFloatingLabels = function () {
        enforceStrictSpriteSeparation();
        installAvatarDrawInterceptor();
        const res = origFloating.apply(this, arguments);

        try {
          if (
            typeof window.game !== "object" ||
            !window.game ||
            typeof window.ctx !== "object" ||
            !window.ctx
          ) {
            return res;
          }
          const c = window.ctx;

          if (window.game.portal === "HOMESTEAD") {
            if (yazooReunionState.modernEra && window.game.state === "OVERWORLD") {
              c.save();
              c.fillStyle = "rgba(15, 23, 42, 0.72)";
              [
                [95, 22], [118, 34], [142, 26], [330, 30], [356, 20], [380, 28]
              ].forEach(function (b) {
                c.fillRect(b[0], 132 - b[1], 18, b[1]);
                c.fillStyle = "#38bdf8";
                c.fillRect(b[0] + 4, 132 - b[1] + 5, 3, 3);
                c.fillRect(b[0] + 11, 132 - b[1] + 5, 3, 3);
                c.fillStyle = "rgba(15, 23, 42, 0.72)";
              });

              c.strokeStyle = "rgba(56, 189, 248, 0.78)";
              c.lineWidth = 2.5;
              c.beginPath();
              c.arc(240, 170, 52, 0, Math.PI * 2);
              c.stroke();

              c.fillStyle = "rgba(2, 6, 23, 0.85)";
              c.beginPath();
              c.roundRect(150, 8, 180, 18, 6);
              c.fill();
              c.fillStyle = "#7dd3fc";
              c.font = "bold 9px sans-serif";
              c.textAlign = "center";
              c.fillText("🏙️ MODERN-DAY YAZOO CITY NEXUS", 240, 20);
              c.restore();
            }

            if (
              yazooReunionState.active &&
              (window.game.state === "OVERWORLD" || window.game.state === "FARM")
            ) {
              const leadName = yazooReunionState.leadName || "T.P. Mitchell";
              const gatheringSpots =
                window.game.state === "FARM"
                  ? [
                      { name: "Fannie May", x: 155, y: 230 },
                      { name: "Luetta", x: 205, y: 230 },
                      { name: "Anais", x: 255, y: 230 },
                      { name: "Tweet Marie", x: 305, y: 230 },
                      { name: "Aaron", x: 350, y: 230 },
                      { name: "James", x: 405, y: 230 }
                    ]
                  : [
                      { name: "Fannie May", x: 175, y: 155 },
                      { name: "Luetta", x: 305, y: 155 },
                      { name: "Anais", x: 175, y: 198 },
                      { name: "Tweet Marie", x: 305, y: 198 },
                      { name: "Aaron", x: 205, y: 214 },
                      { name: "James", x: 275, y: 214 }
                    ];

              gatheringSpots.forEach(function (spot) {
                if (spot.name === leadName) return;
                const entry = getReunionMember(spot.name);
                if (
                  entry.type === "clock" &&
                  typeof window.goldenClockSheet === "object" &&
                  window.goldenClockSheet
                ) {
                  window.goldenClockSheet.drawSisterSprite(
                    c,
                    entry.sisterKey,
                    "idle",
                    spot.x,
                    spot.y + 26,
                    false,
                    false,
                    SPRITE_SCALE_BOOST
                  );
                } else {
                  drawScaledAvatar(
                    c,
                    spot.x,
                    spot.y,
                    false,
                    spot.name,
                    entry.outfit,
                    1,
                    SPRITE_SCALE_BOOST
                  );
                }
              });
            }
          }
        } catch (e) {}

        return res;
      };

      fannieBridgeState.canvasHooked = true;
      return true;
    }

    if (!wrapHomeworkList() || !wrapFloatingAndCanvas() || !installAvatarDrawInterceptor()) {
      const iv = setInterval(function () {
        const hOk = wrapHomeworkList();
        const fOk = wrapFloatingAndCanvas();
        const aOk = installAvatarDrawInterceptor();
        if (hOk && fOk && aOk) clearInterval(iv);
      }, 200);
      setTimeout(function () {
        clearInterval(iv);
      }, 8000);
    }
  }
  // --- End Golden Tree Time-Warp & Yazoo City Family Reunion System ---

  // --- Fannie May & Her Brothers Selectable Lead Avatar Bridge ---
  function getFannieRosterEntry(charName) {
    const cleanName = String(charName || "").trim();
    if (!cleanName || isTPMitchellLabel(cleanName)) {
      return FANNIE_FULL_ROSTER[0];
    }
    return (
      FANNIE_FULL_ROSTER.find(function (c) {
        return c.name.toLowerCase() === cleanName.toLowerCase();
      }) || FANNIE_FULL_ROSTER[0]
    );
  }

  function sanitizeFannieState() {
    if (typeof window.fannieState !== "object" || window.fannieState === null) return;
    if (isTPMitchellLabel(normalizeLabelName(window.fannieState.leaderName))) {
      window.fannieState.leaderName = "Fannie May";
    }
    if (Array.isArray(window.fannieState.activeBrothers)) {
      window.fannieState.activeBrothers = window.fannieState.activeBrothers.filter(function (n) {
        return n && !isTPMitchellLabel(normalizeLabelName(n));
      });
      if (window.fannieState.activeBrothers.length === 0) {
        window.fannieState.activeBrothers = ["Aaron", "James"];
      }
    }
  }

  function setFannieLeadAvatar(charName, speakChoice) {
    const entry = getFannieRosterEntry(charName);
    fannieBridgeState.leaderName = entry.name;

    if (typeof window.fannieState === "object" && window.fannieState !== null) {
      sanitizeFannieState();
      window.fannieState.leaderName = entry.name;
      window.fannieState.soloControl = fannieBridgeState.soloControl;
      window.fannieState.targetX = null;

      if (
        entry.name !== "Fannie May" &&
        Array.isArray(window.fannieState.activeBrothers) &&
        window.fannieState.activeBrothers.indexOf(entry.name) === -1
      ) {
        window.fannieState.activeBrothers = [entry.name].concat(
          window.fannieState.activeBrothers.slice(0, 2)
        );
        window.fannieState.brotherOutfits = [entry.outfit].concat(
          window.fannieState.brotherOutfits || ["#2563eb", "#059669"]
        );
      }

      window.fannieState.dialogue = entry.line;
      const dlgBox = document.getElementById("fannie-dialogue-box");
      if (dlgBox) dlgBox.innerText = entry.line;
    }

    if (speakChoice !== false && typeof window.sayVoice === "function") {
      try {
        window.sayVoice(entry.name + " selected to lead!");
      } catch (e) {}
    }

    renderFannieLeadBar();

    try {
      window.dispatchEvent(
        new CustomEvent("rflFannieLeaderChanged", {
          detail: {
            leader: entry.name,
            role: entry.role,
            soloControl: fannieBridgeState.soloControl
          }
        })
      );
    } catch (e) {}

    return entry;
  }

  function toggleFannieLeadMode() {
    fannieBridgeState.soloControl = !fannieBridgeState.soloControl;
    if (typeof window.fannieState === "object" && window.fannieState !== null) {
      window.fannieState.soloControl = fannieBridgeState.soloControl;
    }
    renderFannieLeadBar();
  }

  function renderFannieLeadBar() {
    try {
      const panel = document.getElementById("panel-FANNIE");
      if (!panel) return;

      sanitizeFannieState();

      let bar = document.getElementById("rfl-fannie-leader-bar");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "rfl-fannie-leader-bar";
        bar.className =
          "flex items-center justify-between gap-1.5 bg-slate-950/90 border border-pink-500/35 rounded-lg p-1.5 flex-wrap";
        const dlg = document.getElementById("fannie-dialogue-box");
        panel.insertBefore(bar, dlg || panel.firstChild || null);
      }

      const activeName =
        fannieBridgeState.leaderName && !isTPMitchellLabel(fannieBridgeState.leaderName)
          ? fannieBridgeState.leaderName
          : "Fannie May";
      fannieBridgeState.leaderName = activeName;

      const buttonsHtml = FANNIE_FULL_ROSTER.map(function (member) {
        const isSelected = member.name === activeName;
        const cls = isSelected
          ? "bg-pink-600 border border-pink-200 text-white font-bold px-2 py-1 rounded-lg text-[10px] transition-all shadow-md"
          : "bg-slate-800 border border-slate-600 text-slate-200 hover:bg-slate-700 font-bold px-2 py-1 rounded-lg text-[10px] transition-all";
        const safeArg = member.name.replace(/'/g, "\\'");
        return (
          '<button type="button" onclick="window.RFLBridge.setFannieLeader(\'' +
          safeArg +
          '\')" class="' +
          cls +
          '">' +
          (isSelected ? "👑 " : "") +
          member.name +
          "</button>"
        );
      }).join("");

      const modeText = fannieBridgeState.soloControl
        ? "🧍 Control: Independent"
        : "👯 Control: Group Follow";

      bar.innerHTML =
        '<span class="text-[10px] font-bold text-pink-300 px-1">🧍 Lead Avatar:</span>' +
        '<div class="flex gap-1 flex-wrap items-center">' +
        buttonsHtml +
        '<button type="button" id="rfl-fannie-solo-btn" class="bg-purple-900 hover:bg-purple-800 border border-purple-400/50 text-purple-100 font-bold px-2 py-1 rounded-lg text-[10px] transition-all">' +
        modeText +
        "</button>" +
        "</div>";

      const soloBtn = document.getElementById("rfl-fannie-solo-btn");
      if (soloBtn) {
        soloBtn.onclick = toggleFannieLeadMode;
      }
    } catch (e) {}
  }

  function installFannieLeadAvatarBridge() {
    sanitizeFannieState();
    renderFannieLeadBar();
    injectGoldenTreeWarpButtons();
  }
  // --- End Fannie May & Her Brothers Selectable Lead Avatar Bridge ---

  function getWakanEscalationStage() {
    return marcusShieldState.wakanStage;
  }

  function advanceWakanEscalationStage() {
    const order = ["rigs_1", "raider_swarms", "rigs_2", "boss_ship"];
    const idx = order.indexOf(marcusShieldState.wakanStage);
    const next = order[(idx + 1) % order.length];
    marcusShieldState.wakanStage = next;

    if (next === "raider_swarms") {
      injectSlickBanterIntoWalkieBox(
        "Wakan (Trench): 'Three rigs down—small Syndicate subs swarming in! Clear 'em before the next rig wave!'"
      );
    } else if (next === "rigs_2") {
      injectSlickBanterIntoWalkieBox(
        "Marcus Prime (313): 'Three more heavy rigs incoming in the trench, cousin—lock torpedoes!'"
      );
    } else if (next === "boss_ship") {
      announceSyndicateBoss("wakan");
    }

    return next;
  }

  function getActiveSyndicateBoss(sector) {
    const sec = sector || "detroit";
    const list = OUROBOROS_SYNDICATE_BOSSES[sec] || OUROBOROS_SYNDICATE_BOSSES.detroit;
    if (!marcusShieldState.activeBossBySector[sec]) {
      marcusShieldState.activeBossBySector[sec] = list[0];
    }
    return marcusShieldState.activeBossBySector[sec];
  }

  function showSyndicateBossBanner(sector, bossObj) {
    if (!bossObj) return;
    let banner = document.getElementById("rfl-syndicate-boss-banner");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "rfl-syndicate-boss-banner";
      banner.style.cssText =
        "position:fixed;top:138px;left:50%;transform:translateX(-50%);z-index:9997;width:90%;max-width:410px;background:rgba(9,13,22,0.94);border:1.5px solid #ef4444;border-radius:10px;padding:7px 12px;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;text-align:center;box-shadow:0 6px 22px rgba(0,0,0,0.75);pointer-events:none;transition:opacity 0.3s ease;opacity:0";
      document.body.appendChild(banner);
    }

    banner.style.borderColor = bossObj.trim || "#ef4444";
    banner.innerHTML =
      '<div style="font-size:9px;font-weight:800;letter-spacing:1.1px;color:#f87171;text-transform:uppercase">⚠ OUROBOROS SYNDICATE INTERCEPT • ' +
      sector.toUpperCase() +
      "</div>" +
      '<div style="font-size:13px;font-weight:900;letter-spacing:0.8px;color:' +
      (bossObj.core || "#fde047") +
      ';margin:1px 0">' +
      bossObj.name +
      " HAS APPEARED!</div>" +
      '<div style="font-size:10px;color:#cbd5e1">' +
      bossObj.title +
      " • " +
      bossObj.threat +
      "</div>";

    banner.style.opacity = "1";
    clearTimeout(banner._hideTimer);
    banner._hideTimer = setTimeout(function () {
      banner.style.opacity = "0";
    }, 4600);
  }

  function announceSyndicateBoss(sector, specificBossId) {
    const sec = sector || "detroit";
    const list = OUROBOROS_SYNDICATE_BOSSES[sec] || OUROBOROS_SYNDICATE_BOSSES.detroit;
    let chosen = null;

    if (specificBossId) {
      chosen = list.find(function (b) { return b.id === specificBossId; }) || null;
    }
    if (!chosen) {
      const idx = marcusShieldState.bossIndexBySector[sec] || 0;
      chosen = list[idx % list.length];
      marcusShieldState.bossIndexBySector[sec] = idx + 1;
    }

    marcusShieldState.activeBossBySector[sec] = chosen;
    marcusShieldState.lastBossAnnounceAt[sec] = Date.now();
    showSyndicateBossBanner(sec, chosen);

    if (chosen && chosen.banter) {
      injectSlickBanterIntoWalkieBox(chosen.banter);
    }

    try {
      window.dispatchEvent(
        new CustomEvent("rfl:syndicateBossAppeared", {
          detail: { sector: sec, boss: chosen }
        })
      );
    } catch (e) {}

    return chosen;
  }

  function drawSyndicateBossCraft(ctx, sector, bossIdOrObj, x, y, width, height) {
    if (!ctx) return false;
    const sec = sector || "detroit";
    const list = OUROBOROS_SYNDICATE_BOSSES[sec] || OUROBOROS_SYNDICATE_BOSSES.detroit;
    let boss = null;
    if (bossIdOrObj && typeof bossIdOrObj === "object") {
      boss = bossIdOrObj;
    } else if (typeof bossIdOrObj === "string") {
      boss = list.find(function (b) { return b.id === bossIdOrObj; }) || getActiveSyndicateBoss(sec);
    } else {
      boss = getActiveSyndicateBoss(sec);
    }

    const w = width || 86;
    const h = height || 54;
    const now = Date.now() * 0.008;
    const pulse = 0.78 + 0.22 * Math.sin(now * 1.6);

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    const aura = ctx.createRadialGradient(x, y, 6, x, y, Math.max(w, h) * 0.72);
    aura.addColorStop(0, boss.core + "55");
    aura.addColorStop(0.65, boss.trim + "33");
    aura.addColorStop(1, "transparent");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(w, h) * 0.75, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = boss.hull;
    ctx.strokeStyle = boss.trim;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.54);
    ctx.lineTo(x + w * 0.48, y + h * 0.16);
    ctx.lineTo(x + w * 0.42, y - h * 0.46);
    ctx.lineTo(x - w * 0.42, y - h * 0.46);
    ctx.lineTo(x - w * 0.48, y + h * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (boss.id === "magma_weaver") {
      [-1, 1].forEach(function (side) {
        ctx.fillStyle = "#f97316";
        ctx.fillRect(x + side * w * 0.24 - 4, y - h * 0.28, 8, h * 0.48);
      });
    } else if (boss.id === "apex_volt") {
      [-1, 1].forEach(function (side) {
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(x + side * w * 0.22, y + h * 0.34);
        ctx.lineTo(x + side * w * 0.3, y + h * 0.62);
        ctx.stroke();
      });
    } else if (boss.id === "dread_harmonic") {
      ctx.strokeStyle = boss.trim;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x, y, Math.min(w, h) * (0.28 + 0.08 * pulse), 0, Math.PI * 2);
      ctx.stroke();
    } else if (boss.id === "null_byte") {
      [-1, 1].forEach(function (side) {
        ctx.fillStyle = "#22d3ee";
        ctx.fillRect(x + side * w * 0.46 - 2, y - h * 0.2, 4, h * 0.4);
      });
    }

    ctx.fillStyle = boss.core;
    ctx.beginPath();
    ctx.arc(x, y - h * 0.04, Math.min(w, h) * 0.14 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = "900 9px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = boss.core;
    ctx.fillText(boss.name, x, y - h * 0.54);

    ctx.restore();
    return true;
  }

  function triggerTurboBoost(durationMs) {
    const now = Date.now();
    const dur = typeof durationMs === "number" ? durationMs : 1500;
    marcusShieldState.turboUntil = Math.max(marcusShieldState.turboUntil, now + dur);
    marcusShieldState.sonarPulseUntil = Math.max(marcusShieldState.sonarPulseUntil, now + dur + 600);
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
    const waveElapsed = now - marcusShieldState.shockwaveStartedAt;
    const waveActive = waveElapsed >= 0 && waveElapsed <= marcusShieldState.shockwaveDurationMs;

    marcusShieldState.lastX = x;
    marcusShieldState.lastY = y;

    if (!active && !waveActive) return;

    const t = Math.min(6, Math.max(1, tier || 1));
    const tSec = now * 0.008;
    const domeRx = Math.max(drawW, drawH) * (0.64 + t * 0.025);
    const domeRy = Math.max(drawW, drawH) * (0.60 + t * 0.025);

    ctx.save();

    if (waveActive) {
      const progress = waveElapsed / marcusShieldState.shockwaveDurationMs;
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const alpha = Math.max(0, 1 - progress);
      const ringRadius = Math.max(drawW, drawH) * (0.55 + easeOut * (1.2 + t * 0.12));

      ctx.strokeStyle = "rgba(125, 211, 252, " + (alpha * 0.88).toFixed(3) + ")";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(x, y, ringRadius, 0, Math.PI * 2);
      ctx.stroke();

      [-1, 1].forEach(function (side) {
        const startX = x + side * (drawW * 0.42);
        const endX = x + side * (drawW * (0.85 + easeOut * (1.3 + t * 0.14)));
        const midX = (startX + endX) * 0.5;

        ctx.strokeStyle = "rgba(254, 240, 138, " + (alpha * 0.92).toFixed(3) + ")";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(startX, y - 5);
        ctx.lineTo(midX, y - 14 + Math.sin(tSec * 2) * 5);
        ctx.lineTo(endX, y - 4);
        ctx.moveTo(startX, y + 5);
        ctx.lineTo(midX, y + 14 - Math.cos(tSec * 2) * 5);
        ctx.lineTo(endX, y + 4);
        ctx.stroke();
      });
    }

    if (active) {
      const remainingMs = marcusShieldState.activeUntil - now;
      const flicker = remainingMs < 700 ? 0.55 + 0.45 * Math.sin(now * 0.04) : 1;

      ctx.fillStyle = "rgba(56, 189, 248, " + (0.14 * flicker).toFixed(3) + ")";
      ctx.beginPath();
      ctx.ellipse(x, y, domeRx, domeRy, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(125, 211, 252, " + (0.85 * flicker).toFixed(3) + ")";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(x, y, domeRx, domeRy, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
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

        if (
          label.indexOf("trinity surge") !== -1 ||
          label.indexOf("lion war") !== -1 ||
          label.indexOf("intensify") !== -1
        ) {
          triggerTrinityVortexSurge();
        }
        if (label.indexOf("juracán vortex") !== -1 || label.indexOf("juracan vortex") !== -1) {
          triggerJuracanVortexBuildup(1600);
        }

        if (label.indexOf("shockwave") !== -1 || label.indexOf("shield") !== -1) {
          triggerMarcusShield();
        }
        if (label.indexOf("aegis") !== -1) {
          marcusShieldState.aegisUntil = Math.max(marcusShieldState.aegisUntil, Date.now() + 3600);
        }
        if (label.indexOf("turbo") !== -1 || label.indexOf("boost") !== -1) {
          triggerTurboBoost(1600);
        }
        if (label.indexOf("torpedo") !== -1 || label.indexOf("sonar") !== -1) {
          marcusShieldState.sonarPulseUntil = Math.max(
            marcusShieldState.sonarPulseUntil,
            Date.now() + 1800
          );
        }
        if (label.indexOf("1. detroit") !== -1) {
          setTimeout(function () { announceSyndicateBoss("detroit"); }, 600);
        }
        if (label.indexOf("2. wakan") !== -1) {
          marcusShieldState.wakanStage = "rigs_1";
          setTimeout(function () { announceSyndicateBoss("wakan"); }, 600);
        }
        if (label.indexOf("3. fleet") !== -1) {
          setTimeout(function () { announceSyndicateBoss("fleet", "chrono_lock"); }, 600);
        }
        if (label.indexOf("fannie may") !== -1) {
          setTimeout(function () {
            syncFamilyTrueSpritesConfig();
            sanitizeFannieState();
            renderFannieLeadBar();
            injectGoldenTreeWarpButtons();
          }, 60);
        }
        if (label.indexOf("golden clock") !== -1) {
          setTimeout(function () {
            initGoldenClockSprites();
            injectGoldenTreeWarpButtons();
          }, 60);
        }
        if (label.indexOf("yazoo town") !== -1) {
          setTimeout(function () {
            syncFamilyTrueSpritesConfig();
            renderYazooReunionBar();
          }, 60);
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

      refreshPlainPointsHud(legacyScore, hubPoints, larimarOre);

      return { legacyScore: legacyScore, hubPoints: hubPoints, larimarOre: larimarOre };
    } catch (e) {
      return { legacyScore: 0, hubPoints: 0, larimarOre: 0 };
    }
  }

  function refreshPlainPointsHud(legacyScore, hubPoints, larimarOre) {
    try {
      const strip = document.getElementById("rfl-points-clarity-strip");
      if (!strip) return;
      strip.innerHTML =
        '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;align-items:center">' +
        '<span title="Spendable currency for Nexus & Forge upgrades">💎 <strong>Spendable Marrow PTS:</strong> ' +
        Number(hubPoints || 0).toLocaleString() +
        "</span>" +
        '<span style="color:#475569">|</span>' +
        '<span title="Crafting resource for tiers and custom suits">🪨 <strong>Larimar Ore:</strong> ' +
        Number(larimarOre || 0).toLocaleString() +
        "T</span>" +
        '<span style="color:#475569">|</span>' +
        '<span title="Total accumulated career rank score">🏆 <strong>Career Legacy:</strong> ' +
        Number(legacyScore || 0).toLocaleString() +
        "</span>" +
        "</div>";
    } catch (e) {}
  }

  function injectPointsClarityBar() {
    if (document.getElementById("rfl-points-clarity-strip")) return;
    const targetAnchor =
      document.querySelector(".rfl-up-stats") ||
      document.querySelector("header") ||
      document.body.firstElementChild;
    if (!targetAnchor || !targetAnchor.parentElement) return;

    const strip = document.createElement("div");
    strip.id = "rfl-points-clarity-strip";
    strip.style.cssText =
      "margin:4px auto 6px;max-width:520px;background:rgba(9,13,22,0.92);border:1px solid rgba(56,189,248,0.42);border-radius:9px;padding:5px 9px;color:#e2e8f0;font:600 10px/1.3 system-ui,-apple-system,sans-serif;text-align:center";

    targetAnchor.parentElement.insertBefore(strip, targetAnchor.nextSibling);
    const bal = syncBridgeWallet(0, 0, 0);
    refreshPlainPointsHud(bal.legacyScore, bal.hubPoints, bal.larimarOre);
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
        2: { label: "Trench Cobalt", hull: "#0369a1", plate: "#38bdf8", larimar: "#bae6fd", trim: "#38bdf8", glow
