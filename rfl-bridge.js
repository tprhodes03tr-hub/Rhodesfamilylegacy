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

  const TRUE_SPRITE_LABELS = {
    detroit: "MARCUS PRIME '313 HELIX INTERCEPTOR",
    wakan: "WAKAN TRENCH HELIX SUBMERSIBLE",
    fleet: "VANGUARD STARFLEET HELIX FLAGSHIP"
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
        threat: "Molten Grid Slag, Apache Gunships & Chase Cars",
        hull: "#2b0902",
        trim: "#f97316",
        core: "#fde047",
        banter: "Marcus Prime (313): 'Magma-Weaver just rolled onto Woodward with Apache gunships overhead—watch them molten lanes, cousin!'"
      },
      {
        id: "apex_volt",
        name: "APEX VOLT",
        title: "Ouroboros High-Voltage Enforcer",
        threat: "Twin Arc-Lightning Pursuit & Apache Air Support",
        hull: "#0f172a",
        trim: "#eab308",
        core: "#38bdf8",
        banter: "Wakan (Trench): 'Haha, Apex Volt thinks his cars and choppers can box in the '313? Light him up, cousin!'"
      },
      {
        id: "dread_harmonic",
        name: "DREAD HARMONIC",
        title: "Ouroboros Sonic Disruptor",
        threat: "Sub-Bass Shockwave & Gunship Spotlight Lock",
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
        banter: "Amina Zazzau (Orbit): 'Chrono-Lock's flagship is locking onto the relay—form unified aura with Flagship and Zokito!'"
      },
      {
        id: "prism_ghost",
        name: "PRISM-GHOST",
        title: "Ouroboros Refractive Flagship",
        threat: "Phase Mirage & Split-Beam Volleys",
        hull: "#0f172a",
        trim: "#e2e8f0",
        core: "#38bdf8",
        banter: "Zokito (Orbit): 'Prism-Ghost is refracting off scanners—trigger 3-Ship Surge for the United Bloodline Beam!'"
      },
      {
        id: "dread_harmonic",
        name: "DREAD HARMONIC",
        title: "Ouroboros Orbital Siege Flagship",
        threat: "Full-Fleet Harmonic Barrage & Drone Swarm",
        hull: "#1e0936",
        trim: "#c084fc",
        core: "#f43f5e",
        banter: "Mother Luetta (Comms): 'Dread Harmonic brought the full siege fleet—channel the Ancestral Bloodline Beam!'"
      }
    ]
  };

  const ROSTER_PRESETS = [
    { id: "marcus_prime", name: "Marcus Prime", faction: "Vanguard", role: "Living Nexus • Bio-Electric Dynamo", accent: "#a855f7", power: "Electric Bolt & Marrow Globe Convergence" },
    { id: "nenambi_prime", name: "Nénambi Prime", faction: "Vanguard", role: "Frequency Sovereign • Bronze Bell Strategist", accent: "#f59e0b", power: "Solar Sovereign Resonance (Marrow Flash)" },
    { id: "simeonic_prime", name: "Simeonic Prime", faction: "Vanguard", role: "Sovereign Vanguard • Heavy Tactician", accent: "#38bdf8", power: "Solar Lion Surge & Kinetic Overdrive" },
    { id: "wakan", name: "Wakan", faction: "Vanguard", role: "Trench & Orbital Commander", accent: "#2dd4bf", power: "Abyssal Sonar & Interceptor Grid" },
    { id: "zokito", name: "Zokito", faction: "Vanguard", role: "Orbital Interceptor & Extraction Ace", accent: "#38bdf8", power: "Orbital Rail-Cannon & Wingman Triad" },
    { id: "amina_zazzau", name: "Amina Zazzau", faction: "Vanguard", role: "Sovereign Warrior Queen • Orbital Wing", accent: "#f43f5e", power: "United Vanguard Women's Bloodline Beam" },
    { id: "mother_luetta", name: "Mother Luetta", faction: "Vanguard", role: "Ancestral Matriarch • Restoration Conduit", accent: "#fbbf24", power: "Golden Tree Renewal & Bloodline Sanctum" },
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
    { id: "solar_lion", label: "Solar Lion Halo (Symbiote Prime)", costPts: 22000, costOre: 800 },
    { id: "void_rift", label: "Rift Distortion Ring", costPts: 22000, costOre: 800 }
  ];

  const POWER_STACKS = [
    "Electric Bolt + Marrow Globe Convergence",
    "Solar Sovereign Resonance + Sonic Bell Pulse",
    "Temporal Stasis + Phase Strike",
    "Molten Conduit + Kinetic Shield",
    "Abyssal Sonar + Twin Rail Burst",
    "United Vanguard Bloodline Beam + Golden Helix"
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

  // --- VANGUARD FLEET 3-SHIP FORMATION, MEDIAN MIDDLE-SHIP TRACKER, UNIFIED AURA & BOSS DAMAGE ---
  const fleetSurgeState = {
    active: false,
    startedAt: 0,
    durationMs: 3600,
    shipCenterXRatio: 0.5,
    targetCenterXRatio: 0.5,
    shipYRatio: 0.72,
    shipSpanRatio: 0.22,
    sparks: [],
    knockbackApplied: false,
    liveMiddleShipX: null,
    liveMiddleShipY: null,
    liveBossX: null,
    liveBossY: null,
    lastNativeFireAt: 0,
    bossHitFlashUntil: 0
  };

  let fleetLiveBankOffsetPx = 0;
  let fleetTargetBankOffsetPx = 0;
  let fleetHoldDir = 0;
  let fleetFrameShipXs = [];
  let fleetFrameBucket = 0;
  let rflBridgeAudioCtx = null;
  let rflBridgeNoiseBuf = null;

  (function installLiveCanvasSpriteTracker() {
    if (window._rflDrawImageTrackerInstalled) return;
    window._rflDrawImageTrackerInstalled = true;
    const origDrawImage = CanvasRenderingContext2D.prototype.drawImage;

    CanvasRenderingContext2D.prototype.drawImage = function (img) {
      try {
        const c = this.canvas;
        if (c && c.width >= 200 && c.height >= 150) {
          let dx = null;
          let dy = null;
          let dw = 40;
          let dh = 40;
          if (arguments.length === 3) {
            dx = arguments[1];
            dy = arguments[2];
            dw = (img && (img.width || img.naturalWidth)) || 40;
            dh = (img && (img.height || img.naturalHeight)) || 40;
          } else if (arguments.length === 5) {
            dx = arguments[1];
            dy = arguments[2];
            dw = arguments[3];
            dh = arguments[4];
          } else if (arguments.length >= 9) {
            dx = arguments[5];
            dy = arguments[6];
            dw = arguments[7];
            dh = arguments[8];
          }

          if (typeof dx === "number" && typeof dy === "number") {
            const m = typeof this.getTransform === "function" ? this.getTransform() : null;
            const worldX = (m ? m.e : 0) + dx + dw * 0.5;
            const worldY = (m ? m.f : 0) + dy + dh * 0.5;
            const src = img && img.src ? String(img.src).toLowerCase() : "";

            if (isVanguardFleetCanvas(c)) {
              const bucket = Math.floor(performance.now() / 14);
              if (bucket !== fleetFrameBucket) {
                fleetFrameBucket = bucket;
                fleetFrameShipXs = [];
              }

              if (worldY > c.height * 0.55 && worldY < c.height * 0.94 && dw >= 22) {
                if (fleetFrameShipXs.indexOf(worldX) === -1) {
                  fleetFrameShipXs.push(worldX);
                }
                if (fleetFrameShipXs.length >= 3) {
                  const sorted = fleetFrameShipXs.slice().sort(function (a, b) {
                    return a - b;
                  });
                  fleetSurgeState.liveMiddleShipX = sorted[Math.floor(sorted.length / 2)];
                  fleetSurgeState.liveMiddleShipY = worldY;
                } else if (
                  src.indexOf("vanguard-starship-top-helix") !== -1 ||
                  src.indexOf("1796360523044") !== -1 ||
                  src.indexOf("amina-zazzau") !== -1
                ) {
                  fleetSurgeState.liveMiddleShipX = worldX;
                  fleetSurgeState.liveMiddleShipY = worldY;
                }
              }

              if (worldY > 18 && worldY < c.height * 0.42 && dw >= 32) {
                fleetSurgeState.liveBossX = worldX;
                fleetSurgeState.liveBossY = worldY;
              }
            } else if (isDetroit313PursuitCanvas(c)) {
              if (
                src.indexOf("marcus-prime-313") !== -1 ||
                src.indexOf("25749") !== -1 ||
                (worldY > c.height * 0.6 && worldY < c.height * 0.92 && dw >= 24)
              ) {
                marcusShieldState.lastX = worldX;
                marcusShieldState.lastY = worldY;
              }
            }
          }
        }
      } catch (e) {}
      return origDrawImage.apply(this, arguments);
    };
  })();

  function playDynamicSurgeNoiseRoar(durationSec) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!rflBridgeAudioCtx) rflBridgeAudioCtx = new AC();
      if (rflBridgeAudioCtx.state === "suspended") {
        rflBridgeAudioCtx.resume().catch(function () {});
      }
      if (!rflBridgeNoiseBuf) {
        const len = Math.floor(rflBridgeAudioCtx.sampleRate * 2.4);
        rflBridgeNoiseBuf = rflBridgeAudioCtx.createBuffer(1, len, rflBridgeAudioCtx.sampleRate);
        const data = rflBridgeNoiseBuf.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + w * 0.099046;
          b1 = 0.96300 * b1 + w * 0.2965164;
          b2 = 0.57000 * b2 + w * 1.0526913;
          data[i] = (b0 + b1 + b2 + w * 0.1848) * 0.22;
        }
      }

      const t0 = rflBridgeAudioCtx.currentTime;
      const dur = Math.max(0.6, Number(durationSec || 3.2));

      const noise = rflBridgeAudioCtx.createBufferSource();
      noise.buffer = rflBridgeNoiseBuf;
      noise.loop = true;

      const filter = rflBridgeAudioCtx.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.setValueAtTime(2.3, t0);
      filter.frequency.setValueAtTime(140, t0);
      filter.frequency.exponentialRampToValueAtTime(880, t0 + dur * 0.34);
      filter.frequency.exponentialRampToValueAtTime(190, t0 + dur);

      const nGain = rflBridgeAudioCtx.createGain();
      nGain.gain.setValueAtTime(0.001, t0);
      nGain.gain.linearRampToValueAtTime(0.36, t0 + dur * 0.24);
      nGain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(rflBridgeAudioCtx.destination);
      noise.start(t0);
      noise.stop(t0 + dur + 0.05);

      const sub = rflBridgeAudioCtx.createOscillator();
      sub.type = "sawtooth";
      sub.frequency.setValueAtTime(68, t0);
      sub.frequency.exponentialRampToValueAtTime(145, t0 + dur * 0.28);
      sub.frequency.exponentialRampToValueAtTime(38, t0 + dur);

      const lp = rflBridgeAudioCtx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(220, t0);

      const sGain = rflBridgeAudioCtx.createGain();
      sGain.gain.setValueAtTime(0.001, t0);
      sGain.gain.linearRampToValueAtTime(0.26, t0 + 0.08);
      sGain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

      sub.connect(lp);
      lp.connect(sGain);
      sGain.connect(rflBridgeAudioCtx.destination);
      sub.start(t0);
      sub.stop(t0 + dur + 0.05);
    } catch (e) {}
  }

  function spawnFleetSparks(x, y, count) {
    const palette = ["#fef08a", "#fbbf24", "#f43f5e", "#38bdf8", "#ffffff"];
    const n = count || 18;
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 2.0 + Math.random() * 5.8;
      fleetSurgeState.sparks.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.5,
        life: 1,
        decay: 0.028 + Math.random() * 0.03,
        size: 2 + Math.random() * 3.4,
        color: palette[i % palette.length]
      });
    }
  }

  function getFleetMiddleShipX(canvas) {
    const w = (canvas && canvas.width) || 400;
    if (typeof fleetSurgeState.liveMiddleShipX === "number" && fleetSurgeState.liveMiddleShipX > 10) {
      return Math.max(36, Math.min(w - 36, fleetSurgeState.liveMiddleShipX));
    }
    return Math.max(44, Math.min(w - 44, w * 0.5 + fleetLiveBankOffsetPx));
  }

  function pulseNativeFleetWeaponsForBeamDamage(now) {
    if (now - fleetSurgeState.lastNativeFireAt < 32) return;
    fleetSurgeState.lastNativeFireAt = now;

    try {
      const buttons = document.querySelectorAll("button, [role='button']");
      for (let i = 0; i < buttons.length; i++) {
        const btn = buttons[i];
        const txt = (btn.textContent || "").toUpperCase();
        if (txt.indexOf("FIRE WEAPON") !== -1) {
          btn.click();
          btn.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
          btn.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
          break;
        }
      }
      window.dispatchEvent(new KeyboardEvent("keydown", { key: " ", code: "Space", bubbles: true }));
    } catch (e) {}
  }

  function applyFleetSurgeImpactAndKnockback(beamX, beamHalfW, canvasH, now) {
    const ts = now || Date.now();
    pulseNativeFleetWeaponsForBeamDamage(ts);
    fleetSurgeState.lastNativeFireAt = 0;
    pulseNativeFleetWeaponsForBeamDamage(ts);

    const bossX = typeof fleetSurgeState.liveBossX === "number" ? fleetSurgeState.liveBossX : beamX;
    const bossY = typeof fleetSurgeState.liveBossY === "number" ? fleetSurgeState.liveBossY : canvasH * 0.22;
    const beamHitsBoss = Math.abs(bossX - beamX) <= beamHalfW + 58;

    if (beamHitsBoss) {
      fleetSurgeState.bossHitFlashUntil = ts + 180;
      spawnFleetSparks(bossX + (Math.random() - 0.5) * 30, bossY + 12, 16);
    }

    const pools = [];
    const roots = [window.gameState, window.state, window.nexusState, window.RFLState, window];
    for (let i = 0; i < roots.length; i++) {
      const r = roots[i];
      if (!r || typeof r !== "object") continue;

      ["enemyBullets", "enemyShots", "torpedoes", "projectiles", "enemyProjectiles", "hazards"].forEach(function (pk) {
        if (Array.isArray(r[pk]) && r[pk].length > 0) {
          r[pk].length = 0;
        }
      });

      ["enemies", "raiders", "hostiles", "fleetEnemies", "miniStarships", "targets"].forEach(function (k) {
        if (Array.isArray(r[k]) && pools.indexOf(r[k]) === -1) pools.push(r[k]);
      });

      if (beamHitsBoss && r.boss && typeof r.boss.hp === "number" && r.boss.hp > 0) {
        r.boss.hp = Math.max(0, r.boss.hp - Math.max(650, Math.round((r.boss.maxHp || r.boss.hp) * 0.75)));
      }
      if (beamHitsBoss && typeof r.bossHp === "number" && r.bossHp > 0) {
        r.bossHp = Math.max(0, r.bossHp - 650);
      }
    }

    for (let p = 0; p < pools.length; p++) {
      const list = pools[p];
      for (let i = list.length - 1; i >= 0; i--) {
        const e = list[i];
        if (!e || typeof e !== "object") continue;
        const ex = typeof e.x === "number" ? e.x : typeof e.cx === "number" ? e.cx : null;
        const ey = typeof e.y === "number" ? e.y : typeof e.cy === "number" ? e.cy : null;
        if (ex === null || ey === null) continue;

        if (Math.abs(ex - beamX) <= beamHalfW + 46 && ey <= canvasH * 0.9) {
          spawnFleetSparks(ex, ey, 20);
          if (typeof e.hp === "number") {
            e.hp -= 99999;
            if (e.hp <= 0) list.splice(i, 1);
          } else if (typeof e.health === "number") {
            e.health -= 99999;
            if (e.health <= 0) list.splice(i, 1);
          } else {
            list.splice(i, 1);
          }
        }
      }
    }

    if (beamHitsBoss && !fleetSurgeState.knockbackApplied) {
      fleetSurgeState.knockbackApplied = true;
      try {
        document.querySelectorAll(".bar-fill-enemy, [id*='enemy-hp'], [id*='boss-hp']").forEach(function (bar) {
          const cur = parseFloat(bar.style.width) || 100;
          bar.style.width = Math.max(0, cur - 90) + "%";
        });
      } catch (e) {}
    }
  }

  function nudgeFleetShipPosition(deltaRatio) {
    fleetTargetBankOffsetPx = Math.max(
      -135,
      Math.min(135, fleetTargetBankOffsetPx + deltaRatio * 300)
    );
    if (typeof fleetSurgeState.liveMiddleShipX === "number") {
      fleetSurgeState.liveMiddleShipX = Math.max(
        36,
        Math.min(364, fleetSurgeState.liveMiddleShipX + deltaRatio * 300)
      );
    }
    fleetSurgeState.targetCenterXRatio = Math.max(
      0.15,
      Math.min(0.85, 0.5 + fleetTargetBankOffsetPx / 400)
    );
  }

  function triggerFleet3ShipSurge(options) {
    const now = Date.now();
    const opts = options || {};
    fleetSurgeState.active = true;
    fleetSurgeState.startedAt = now;
    fleetSurgeState.durationMs = typeof opts.durationMs === "number" ? opts.durationMs : 3600;
    fleetSurgeState.knockbackApplied = false;
    fleetSurgeState.lastNativeFireAt = 0;
    marcusShieldState.aegisUntil = Math.max(marcusShieldState.aegisUntil, now + fleetSurgeState.durationMs);

    playDynamicSurgeNoiseRoar(fleetSurgeState.durationMs / 1000);

    injectSlickBanterIntoWalkieBox(
      "Amina Zazzau, Zokito & Xochitl (Orbit): '3-SHIP UNIFIED AURA LOCKED! Firing United Vanguard Women's Bloodline Beam!'"
    );

    try {
      window.dispatchEvent(
        new CustomEvent("rfl:fleet3ShipSurgeTriggered", {
          detail: { startedAt: now, durationMs: fleetSurgeState.durationMs }
        })
      );
    } catch (e) {}
  }

  // --- VORTEX -> BEAM -> GOLDEN LION TRINITY SURGE STATE (SYMBIOTE PRIME BRAWLER EXCLUSIVE) ---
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

  // --- VANGUARD FLEET CANVAS DETECTION & MIDDLE-SHIP UNIFIED SURGE AURA + BLOODLINE BEAM ---
  function isVanguardFleetCanvas(canvas) {
    if (!canvas || isGlobeOrNonStreetCanvas(canvas)) return false;
    const cid = (canvas.id || "").toLowerCase();
    if (cid.indexOf("fleet") !== -1 || cid.indexOf("star") !== -1 || cid.indexOf("orbital") !== -1) {
      return true;
    }

    let parent = canvas.parentElement;
    for (let depth = 0; depth < 4 && parent; depth++) {
      const localTxt = (parent.innerText || "").toUpperCase();
      if (
        localTxt.indexOf("ORBITAL RELAY STATION") !== -1 ||
        localTxt.indexOf("VANGUARD FLEET") !== -1 ||
        localTxt.indexOf("CHRONOLOCK FLAGSHIP") !== -1 ||
        localTxt.indexOf("3-SHIP COMPANION SURGE") !== -1
      ) {
        return true;
      }
      parent = parent.parentElement;
    }
    return false;
  }

  function renderVanguardFleetAuraAndBeam(ctx, canvas) {
    if (!ctx || !canvas || !isVanguardFleetCanvas(canvas)) return;
    const now = Date.now();
    const tSec = now * 0.005;
    const w = canvas.width || 400;
    const h = canvas.height || 260;

    if (fleetHoldDir !== 0) {
      nudgeFleetShipPosition(fleetHoldDir * 0.028);
    }
    fleetLiveBankOffsetPx += (fleetTargetBankOffsetPx - fleetLiveBankOffsetPx) * 0.35;
    fleetSurgeState.shipCenterXRatio = Math.max(0.15, Math.min(0.85, 0.5 + fleetLiveBankOffsetPx / w));

    if (fleetSurgeState.sparks.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = fleetSurgeState.sparks.length - 1; i >= 0; i--) {
        const p = fleetSurgeState.sparks[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.life -= p.decay;
        if (p.life <= 0) {
          fleetSurgeState.sparks.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    const elapsed = fleetSurgeState.active ? now - fleetSurgeState.startedAt : -1;
    if (fleetSurgeState.active && elapsed > fleetSurgeState.durationMs) {
      fleetSurgeState.active = false;
    }

    if (!fleetSurgeState.active) return;

    const surgeT = elapsed / fleetSurgeState.durationMs;
    const pull = Math.min(1, surgeT / 0.24);
    const cx = getFleetMiddleShipX(canvas);
    fleetSurgeState.shipCenterXRatio = cx / w;
    const cy =
      typeof fleetSurgeState.liveMiddleShipY === "number" && fleetSurgeState.liveMiddleShipY > 80
        ? fleetSurgeState.liveMiddleShipY
        : h * fleetSurgeState.shipYRatio;
    const halfSpan = w * 0.14 * (1 - pull * 0.65);
    const leftX = cx - halfSpan;
    const rightX = cx + halfSpan;
    const bossY = typeof fleetSurgeState.liveBossY === "number" ? fleetSurgeState.liveBossY : h * 0.18;
    const fade = surgeT > 0.84 ? Math.max(0, 1 - (surgeT - 0.84) / 0.16) : 1;

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalCompositeOperation = "lighter";

    const auraRx = Math.max(64, halfSpan + 48) * (0.96 + Math.sin(tSec * 4) * 0.05);
    const auraRy = (32 + pull * 10) * (0.96 + Math.cos(tSec * 4) * 0.05);

    const unifiedAura = ctx.createRadialGradient(cx, cy, 8, cx, cy, auraRx);
    unifiedAura.addColorStop(0, "rgba(255, 255, 255, " + (0.40 * fade).toFixed(3) + ")");
    unifiedAura.addColorStop(0.45, "rgba(253, 224, 71, " + (0.46 * fade).toFixed(3) + ")");
    unifiedAura.addColorStop(0.78, "rgba(244, 63, 94, " + (0.28 * fade).toFixed(3) + ")");
    unifiedAura.addColorStop(1, "transparent");

    ctx.fillStyle = unifiedAura;
    ctx.beginPath();
    ctx.ellipse(cx, cy, auraRx, auraRy, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(254, 240, 138, " + (0.90 * fade).toFixed(3) + ")";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, auraRx, auraRy, 0, 0, Math.PI * 2);
    ctx.stroke();

    [leftX, cx, rightX].forEach(function (sx, i) {
      ctx.fillStyle = i === 1 ? "rgba(255, 255, 255, " + (0.95 * fade).toFixed(3) + ")" : "rgba(254, 240, 138, " + (0.8 * fade).toFixed(3) + ")";
      ctx.beginPath();
      ctx.arc(sx, cy, (i === 1 ? 7 : 5) + pull * 3, 0, Math.PI * 2);
      ctx.fill();
    });

    if (surgeT >= 0.2) {
      const beamW = (32 + Math.sin(now * 0.045) * 6) * fade;
      const vertGrad = ctx.createLinearGradient(cx, cy - 18, cx, bossY);
      vertGrad.addColorStop(0, "rgba(255, 255, 255, " + (0.98 * fade).toFixed(3) + ")");
      vertGrad.addColorStop(0.3, "rgba(253, 224, 71, " + (0.94 * fade).toFixed(3) + ")");
      vertGrad.addColorStop(0.68, "rgba(244, 63, 94, " + (0.90 * fade).toFixed(3) + ")");
      vertGrad.addColorStop(1, "rgba(56, 189, 248, " + (0.88 * fade).toFixed(3) + ")");

      ctx.fillStyle = vertGrad;
      ctx.fillRect(cx - beamW / 2, bossY, beamW, Math.max(20, cy - 18 - bossY));

      ctx.fillStyle = "rgba(255, 255, 255, " + (0.95 * fade).toFixed(3) + ")";
      ctx.fillRect(cx - beamW * 0.24, bossY, beamW * 0.48, Math.max(20, cy - 18 - bossY));

      if (now < fleetSurgeState.bossHitFlashUntil) {
        const hitGrad = ctx.createRadialGradient(cx, bossY + 10, 4, cx, bossY + 10, 44);
        hitGrad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
        hitGrad.addColorStop(0.5, "rgba(253, 224, 71, 0.75)");
        hitGrad.addColorStop(1, "transparent");
        ctx.fillStyle = hitGrad;
        ctx.beginPath();
        ctx.arc(cx, bossY + 10, 44, 0, Math.PI * 2);
        ctx.fill();
      }

      if (now % 90 < 25) {
        applyFleetSurgeImpactAndKnockback(cx, beamW * 1.2, h, now);
        spawnFleetSparks(cx + (Math.random() - 0.5) * beamW, bossY + 14, 7);
      }
    }

    ctx.restore();
  }

  // --- STRICT DETROIT '313 PURSUIT CANVAS DETECTION, 2.5D CITY SKYLINE & APACHE HELICOPTERS ---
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

  function draw25DCityTower(ctx, x, y, w, h, styleIdx, side, signText) {
    ctx.save();

    const depthW = Math.min(12, Math.max(7, Math.floor(w * 0.24)));
    const roofW = w - depthW;
    const roofX = side < 0 ? x : x + depthW;
    const wallX = side < 0 ? x + roofW : x;

    const edgeColor =
      styleIdx % 3 === 0
        ? "rgba(56, 189, 248, 0.78)"
        : styleIdx % 3 === 1
        ? "rgba(192, 132, 252, 0.78)"
        : "rgba(251, 191, 36, 0.75)";

    ctx.fillStyle = "rgba(9, 13, 22, 0.94)";
    ctx.strokeStyle = edgeColor;
    ctx.lineWidth = 1.1;
    ctx.fillRect(roofX, y + 6, roofW, h - 6);
    ctx.strokeRect(roofX, y + 6, roofW, h - 6);

    ctx.fillStyle = "rgba(30, 41, 59, 0.9)";
    ctx.fillRect(roofX + 4, y + 14, Math.max(8, roofW - 8), Math.min(18, (h - 20) * 0.28));

    if (styleIdx % 2 === 0) {
      const spireX = roofX + roofW * 0.5;
      ctx.fillStyle = styleIdx % 4 === 0 ? "#fde047" : "#38bdf8";
      ctx.beginPath();
      ctx.arc(spireX, y + 23, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    const wallGrad = ctx.createLinearGradient(wallX, y, wallX + depthW, y + h);
    if (styleIdx % 3 === 0) {
      wallGrad.addColorStop(0, "rgba(14, 165, 233, 0.42)");
      wallGrad.addColorStop(1, "rgba(15, 23, 42, 0.88)");
    } else if (styleIdx % 3 === 1) {
      wallGrad.addColorStop(0, "rgba(168, 85, 247, 0.42)");
      wallGrad.addColorStop(1, "rgba(15, 23, 42, 0.88)");
    } else {
      wallGrad.addColorStop(0, "rgba(245, 158, 11, 0.38)");
      wallGrad.addColorStop(1, "rgba(15, 23, 42, 0.88)");
    }

    ctx.fillStyle = wallGrad;
    ctx.beginPath();
    if (side < 0) {
      ctx.moveTo(wallX, y + 6);
      ctx.lineTo(wallX + depthW, y + 12);
      ctx.lineTo(wallX + depthW, y + h);
      ctx.lineTo(wallX, y + h);
    } else {
      ctx.moveTo(wallX + depthW, y + 6);
      ctx.lineTo(wallX, y + 12);
      ctx.lineTo(wallX, y + h);
      ctx.lineTo(wallX + depthW, y + h);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    let rowIdx = 0;
    for (let wy = y + 16; wy < y + h - 8; wy += 8) {
      const lit = (styleIdx * 5 + rowIdx * 3) % 4 !== 0;
      if (lit) {
        ctx.fillStyle =
          (styleIdx + rowIdx) % 3 === 0
            ? "rgba(253, 224, 71, 0.85)"
            : "rgba(125, 211, 252, 0.82)";
        ctx.fillRect(wallX + 2, wy, Math.max(3, depthW - 4), 4);
      }
      rowIdx++;
    }

    if (signText) {
      const signY = y + h - 20;
      ctx.fillStyle = "rgba(2, 6, 23, 0.94)";
      ctx.fillRect(x + 2, signY, w - 4, 12);
      ctx.strokeStyle = edgeColor;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 2, signY, w - 4, 12);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "800 6.5px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(signText, x + w * 0.5, signY + 8.5);
    }

    ctx.restore();
  }

  // --- APACHE WAR HELICOPTERS (LANE-TARGETED VOLT SEEKERS, REAL EXPLOSION + SMOKE TRAIL & RETURN FIRE) ---
  const detroitApacheSquad = [
    { id: 1, hp: 3, maxHp: 3, x: 0, y: 0, vx: 0, vy: 0, spin: 0, spinVel: 0, crashing: false, hitFlashUntil: 0, respawnAt: 0, nextShotAt: 0, phase: 0 },
    { id: 2, hp: 3, maxHp: 3, x: 0, y: 0, vx: 0, vy: 0, spin: 0, spinVel: 0, crashing: false, hitFlashUntil: 0, respawnAt: 0, nextShotAt: 0, phase: 2.2 }
  ];
  const detroitCrashParticles = [];
  const detroitEnemyShots = [];
  const detroitPlayerSeekers = [];

  function drawApacheWarHelicopter(ctx, hx, hy, scale, facingDir, nowMs) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(scale * (facingDir >= 0 ? 1 : -1), scale);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    ctx.fillStyle = "rgba(2, 6, 23, 0.42)";
    ctx.beginPath();
    ctx.ellipse(0, 24, 26, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    const beamGrad = ctx.createLinearGradient(14, 6, 38, 48);
    beamGrad.addColorStop(0, "rgba(239, 68, 68, 0.36)");
    beamGrad.addColorStop(1, "rgba(239, 68, 68, 0)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(12, 5);
    ctx.lineTo(44, 46);
    ctx.lineTo(14, 52);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#18181b";
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.lineTo(-34, -4);
    ctx.lineTo(-38, -13);
    ctx.lineTo(-32, -13);
    ctx.lineTo(-28, -4);
    ctx.lineTo(-28, 3);
    ctx.lineTo(-8, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const tailSpin = Math.sin(nowMs * 0.06) * 6;
    ctx.strokeStyle = "rgba(248, 113, 113, 0.85)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-35, -9 - tailSpin);
    ctx.lineTo(-35, -9 + tailSpin);
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, -6);
    ctx.lineTo(6, -7);
    ctx.lineTo(22, -1);
    ctx.lineTo(24, 4);
    ctx.lineTo(10, 7);
    ctx.lineTo(-10, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.moveTo(3, -6);
    ctx.lineTo(18, -2);
    ctx.lineTo(16, 2);
    ctx.lineTo(2, 1);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#334155";
    ctx.fillRect(-4, 1, 12, 4);
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(0, 4, 8, 3.5);

    ctx.fillStyle = "#fbbf24";
    ctx.beginPath();
    ctx.arc(23, 2, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(10, 7);
    ctx.lineTo(18, 11);
    ctx.stroke();

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(0, -12);
    ctx.stroke();

    const bladeSpan = 26 + Math.cos(nowMs * 0.055) * 14;
    ctx.strokeStyle = "rgba(254, 240, 138, 0.92)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-bladeSpan, -12);
    ctx.lineTo(bladeSpan, -12);
    ctx.stroke();

    ctx.fillStyle = "rgba(248, 250, 252, 0.14)";
    ctx.beginPath();
    ctx.ellipse(0, -12, 36, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function spawnApacheFireAndSmoke(x, y, heavyExplosion) {
    const count = heavyExplosion ? 34 : 6;
    for (let i = 0; i < count; i++) {
      const isFire = heavyExplosion ? i % 2 === 0 : Math.random() < 0.52;
      detroitCrashParticles.push({
        x: x + (Math.random() - 0.5) * 18,
        y: y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * (heavyExplosion ? 6.4 : 1.8),
        vy: isFire ? -(0.8 + Math.random() * 2.1) : -(1.3 + Math.random() * 2.4),
        size: isFire ? 4.2 + Math.random() * 5.0 : 6.0 + Math.random() * 7.0,
        life: 1,
        decay: heavyExplosion ? 0.022 + Math.random() * 0.018 : 0.018 + Math.random() * 0.016,
        isFire: isFire
      });
    }
  }

  function applyDirectApacheHit(target, damageAmt, now) {
    if (!target || target.crashing || target.hp <= 0) return;
    target.hp = Math.max(0, target.hp - (damageAmt || 1));
    target.hitFlashUntil = now + 260;
    spawnApacheFireAndSmoke(target.x, target.y, false);

    if (target.hp <= 0) {
      target.crashing = true;
      const spinDir = target.id === 1 ? -1 : 1;
      target.spinVel = spinDir * (0.24 + Math.random() * 0.08);
      target.vx = spinDir * (2.6 + Math.random() * 1.1);
      target.vy = 2.4 + Math.random() * 0.8;
      spawnApacheFireAndSmoke(target.x, target.y, true);
      syncBridgeWallet(350, 18, 350);
      injectSlickBanterIntoWalkieBox(
        "Marcus Prime (313): 'DIRECT HIT! Apache #" + target.id + " blown out of the sky—smoking & spiraling down! (+350 PTS)'"
      );
    } else {
      injectSlickBanterIntoWalkieBox(
        "Marcus Prime (313): 'Volt Seeker hit Apache #" + target.id + " (" + target.hp + "/" + target.maxHp + " HP left)!'"
      );
    }
  }

  function damageDetroitApacheChoppers(damageAmt, isShockwave) {
    const now = Date.now();
    const activeHelis = detroitApacheSquad.filter(function (h) {
      return h.respawnAt <= now && !h.crashing && h.hp > 0 && h.x > 0;
    });
    if (activeHelis.length === 0) return false;

    const playerX = typeof marcusShieldState.lastX === "number" ? marcusShieldState.lastX : 200;
    const playerY = typeof marcusShieldState.lastY === "number" ? marcusShieldState.lastY : 230;

    if (isShockwave) {
      activeHelis.forEach(function (h) {
        applyDirectApacheHit(h, damageAmt || 2, now);
      });
      return true;
    }

    let nearest = null;
    let bestDx = Infinity;
    for (let i = 0; i < activeHelis.length; i++) {
      const dx = Math.abs(activeHelis[i].x - playerX);
      if (dx < bestDx) {
        bestDx = dx;
        nearest = activeHelis[i];
      }
    }

    if (nearest) {
      detroitPlayerSeekers.push({
        x: playerX,
        y: playerY - 16,
        targetId: nearest.id,
        speed: 11.5,
        damage: damageAmt || 1,
        life: 60
      });
      return true;
    }
    return false;
  }

  function updateAndDrawPlayerSeekers(ctx, now) {
    if (detroitPlayerSeekers.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = detroitPlayerSeekers.length - 1; i >= 0; i--) {
      const s = detroitPlayerSeekers[i];
      s.life -= 1;
      const target = detroitApacheSquad.find(function (h) {
        return h.id === s.targetId && !h.crashing && h.hp > 0;
      });
      const tx = target ? target.x : s.x;
      const ty = target ? target.y : s.y - 30;
      const dx = tx - s.x;
      const dy = ty - s.y;
      const dist = Math.hypot(dx, dy) || 1;

      if (dist <= s.speed + 10) {
        if (target) {
          applyDirectApacheHit(target, s.damage, now);
        }
        detroitPlayerSeekers.splice(i, 1);
        continue;
      }

      s.x += (dx / dist) * s.speed;
      s.y += (dy / dist) * s.speed;

      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - (dx / dist) * 14, s.y - (dy / dist) * 14);
      ctx.stroke();

      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(s.x, s.y, 3.2, 0, Math.PI * 2);
      ctx.fill();

      if (s.life <= 0) {
        detroitPlayerSeekers.splice(i, 1);
      }
    }
    ctx.restore();
  }

  function updateAndDrawApacheReturnFire(ctx, canvas, now) {
    const w = canvas.width || 400;
    const h = canvas.height || 300;
    const playerX = typeof marcusShieldState.lastX === "number" ? marcusShieldState.lastX : w * 0.5;
    const playerY = typeof marcusShieldState.lastY === "number" ? marcusShieldState.lastY : h * 0.78;

    detroitApacheSquad.forEach(function (heli, idx) {
      if (heli.respawnAt > now || heli.crashing || heli.hp <= 0) return;
      heli.nextShotAt = heli.nextShotAt || now + 1800 + idx * 900;
      if (now >= heli.nextShotAt) {
        heli.nextShotAt = now + 2400 + Math.random() * 1000;
        const dx = playerX - heli.x;
        const dy = Math.max(40, playerY - heli.y);
        const dist = Math.hypot(dx, dy) || 1;
        const spd = 3.2;
        detroitEnemyShots.push({
          x: heli.x,
          y: heli.y + 10,
          vx: (dx / dist) * spd,
          vy: (dy / dist) * spd,
          life: 140
        });
      }
    });

    ctx.save();
    for (let i = detroitEnemyShots.length - 1; i >= 0; i--) {
      const b = detroitEnemyShots[i];
      b.x += b.vx;
      b.y += b.vy;
      b.life -= 1;

      const hitDist = Math.hypot(b.x - playerX, b.y - playerY);
      if (hitDist < 24) {
        spawnApacheFireAndSmoke(b.x, b.y, false);
        if (!isMarcusShieldActive()) {
          injectSlickBanterIntoWalkieBox(
            "Marcus Prime (313): 'Taking chopper tracer fire—pop GRID SHOCKWAVE or weave out of the lane!'"
          );
        }
        detroitEnemyShots.splice(i, 1);
        continue;
      }

      if (b.life <= 0 || b.x < -16 || b.x > w + 16 || b.y > h + 16) {
        detroitEnemyShots.splice(i, 1);
        continue;
      }

      ctx.strokeStyle = "#f87171";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x - b.vx * 2.5, b.y - b.vy * 2.5);
      ctx.stroke();

      ctx.fillStyle = "#fde047";
      ctx.beginPath();
      ctx.arc(b.x, b.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function renderDetroitApacheHelicopters(ctx, canvas) {
    if (!ctx || !canvas || !isDetroit313PursuitCanvas(canvas)) return;
    const w = canvas.width || 400;
    const h = canvas.height || 300;
    const now = Date.now();
    const t = now * 0.0014;

    detroitApacheSquad.forEach(function (heli, idx) {
      if (heli.respawnAt > 0) {
        if (now < heli.respawnAt) return;
        heli.respawnAt = 0;
        heli.crashing = false;
        heli.hp = heli.maxHp;
        heli.spin = 0;
        heli.spinVel = 0;
        heli.vx = 0;
        heli.vy = 0;
      }

      if (!heli.crashing) {
        const baseX = idx === 0 ? w * 0.28 + Math.sin(t + heli.phase) * (w * 0.14) : w * 0.72 + Math.cos(t * 0.9 + heli.phase) * (w * 0.14);
        const baseY = (idx === 0 ? h * 0.16 : h * 0.23) + Math.cos(t * 1.6 + idx) * 8;
        heli.vx = 0;
        heli.vy = 0;
        heli.spin = 0;
        heli.x = baseX;
        heli.y = baseY;
      } else {
        heli.x += heli.vx;
        heli.y += heli.vy;
        heli.vy += 0.34;
        heli.spin += heli.spinVel;
        if (now % 35 < 20) {
          spawnApacheFireAndSmoke(heli.x, heli.y, false);
        }
        if (heli.x < -28 || heli.x > w + 28 || heli.y >= h - 18) {
          spawnApacheFireAndSmoke(Math.max(10, Math.min(w - 10, heli.x)), Math.min(h - 14, heli.y), true);
          heli.crashing = false;
          heli.respawnAt = now + 5000;
          return;
        }
      }

      const dir = idx === 0 ? (Math.cos(t + heli.phase) >= 0 ? 1 : -1) : (-Math.sin(t * 0.9 + heli.phase) >= 0 ? 1 : -1);
      const scaleUp = idx === 0 ? 1.12 : 1.06;

      ctx.save();
      ctx.translate(heli.x, heli.y);
      if (heli.crashing) {
        ctx.rotate(heli.spin);
      }
      drawApacheWarHelicopter(ctx, 0, 0, scaleUp, dir, now);

      if (now < heli.hitFlashUntil) {
        ctx.fillStyle = "rgba(254, 240, 138, 0.42)";
        ctx.beginPath();
        ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(239, 68, 68, 0.95)";
        ctx.lineWidth = 2.6;
        ctx.stroke();
      }
      if (!heli.crashing && heli.hp < heli.maxHp) {
        ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
        ctx.fillRect(-17, -24, 34, 4);
        ctx.fillStyle = heli.hp === 1 ? "#ef4444" : "#f59e0b";
        ctx.fillRect(-17, -24, (34 * heli.hp) / heli.maxHp, 4);
      }
      ctx.restore();
    });

    updateAndDrawPlayerSeekers(ctx, now);
    updateAndDrawApacheReturnFire(ctx, canvas, now);

    if (detroitCrashParticles.length > 0) {
      ctx.save();
      for (let i = detroitCrashParticles.length - 1; i >= 0; i--) {
        const pt = detroitCrashParticles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.size += 0.13;
        pt.life -= pt.decay;
        if (pt.life <= 0) {
          detroitCrashParticles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, pt.life * 0.88);
        ctx.fillStyle = pt.isFire ? (pt.life > 0.5 ? "#fde047" : "#f97316") : "#334155";
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function renderDetroitHologramStreets(ctx, canvas) {
    if (!ctx || !canvas || !isDetroit313PursuitCanvas(canvas)) return;
    const w = canvas.width || 400;
    const h = canvas.height || 300;
    const sidewalkW = Math.max(46, Math.floor(w * 0.165));
    const speed = isTurboActive() ? 0.36 : 0.16;
    const blockCycle = 138;
    const scroll = (Date.now() * speed) % blockCycle;

    ctx.save();

    ctx.fillStyle = "rgba(9, 13, 22, 0.58)";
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

      const lWidth = sidewalkW - (idx % 2 === 0 ? 5 : 9);
      const lHeight = idx % 2 === 0 ? 118 : 102;
      draw25DCityTower(
        ctx,
        2,
        yBase + (blockCycle - lHeight),
        lWidth,
        lHeight,
        idx,
        -1,
        idx % 2 === 0 ? leftSigns[idx % leftSigns.length] : null
      );

      const rWidth = sidewalkW - (idx % 2 === 1 ? 5 : 9);
      const rHeight = idx % 2 === 1 ? 120 : 104;
      const rX = w - sidewalkW + (sidewalkW - rWidth - 2);
      draw25DCityTower(
        ctx,
        rX,
        yBase + (blockCycle - rHeight),
        rWidth,
        rHeight,
        idx + 1,
        1,
        idx % 2 === 1 ? rightSigns[idx % rightSigns.length] : null
      );

      const lampY = yBase + blockCycle - 4;
      ctx.fillStyle = "rgba(254, 240, 138, 0.9)";
      ctx.beginPath();
      ctx.arc(sidewalkW - 2, lampY, 2.2, 0, Math.PI * 2);
      ctx.arc(w - sidewalkW + 2, lampY, 2.2, 0, Math.PI * 2);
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
              renderDetroitApacheHelicopters(ctx, c);
            } else if (isVanguardFleetCanvas(c)) {
              renderVanguardFleetAuraAndBeam(ctx, c);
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

  // --- STORYBOOK GOLDEN-HOUR ATMOSPHERE & CHARACTER ANIMATION POLISH ---
  function renderFannieStorybookAtmosphere(c) {
    if (!c || !c.canvas) return;
    const w = c.canvas.width || 480;
    const h = c.canvas.height || 280;
    const now = Date.now() * 0.001;

    c.save();

    const skyWash = c.createLinearGradient(0, 0, 0, h * 0.68);
    skyWash.addColorStop(0, "rgba(251, 191, 36, 0.16)");
    skyWash.addColorStop(0.55, "rgba(244, 114, 182, 0.08)");
    skyWash.addColorStop(1, "rgba(253, 224, 71, 0.14)");
    c.fillStyle = skyWash;
    c.fillRect(0, 0, w, h * 0.68);

    const sunX = w * 0.84;
    const sunY = h * 0.18;
    const sunHalo = c.createRadialGradient(sunX, sunY, 6, sunX, sunY, w * 0.45);
    sunHalo.addColorStop(0, "rgba(254, 240, 138, 0.34)");
    sunHalo.addColorStop(0.5, "rgba(251, 191, 36, 0.12)");
    sunHalo.addColorStop(1, "transparent");
    c.fillStyle = sunHalo;
    c.beginPath();
    c.arc(sunX, sunY, w * 0.45, 0, Math.PI * 2);
    c.fill();

    const groundTop = h * 0.62;
    const meadowGrad = c.createLinearGradient(0, groundTop, 0, h);
    meadowGrad.addColorStop(0, "rgba(253, 224, 71, 0.10)");
    meadowGrad.addColorStop(1, "rgba(6, 78, 59, 0.24)");
    c.fillStyle = meadowGrad;
    c.fillRect(0, groundTop, w, h - groundTop);

    c.strokeStyle = "rgba(254, 243, 199, 0.24)";
    c.lineWidth = 18;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(w * 0.05, h * 0.84);
    c.quadraticCurveTo(w * 0.48, h * 0.72, w * 0.95, h * 0.85);
    c.stroke();

    for (let i = 0; i < 16; i++) {
      const fx = ((w * (0.08 + ((i * 0.17) % 0.86))) + Math.sin(now * 0.9 + i * 1.7) * 14);
      const fy = h * (0.28 + ((i * 0.13) % 0.62)) + Math.cos(now * 1.2 + i * 2.1) * 8;
      const pulse = 0.45 + 0.55 * Math.sin(now * 2.6 + i * 1.9);
      const radius = 1.6 + (i % 3) * 0.7;

      const moteGlow = c.createRadialGradient(fx, fy, 0.5, fx, fy, radius * 3.6);
      moteGlow.addColorStop(0, "rgba(254, 240, 138, " + (0.85 * pulse).toFixed(3) + ")");
      moteGlow.addColorStop(1, "transparent");
      c.fillStyle = moteGlow;
      c.beginPath();
      c.arc(fx, fy, radius * 3.6, 0, Math.PI * 2);
      c.fill();
    }

    c.restore();
  }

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
        const clipTop = y - 64;
        const clipHeight = 100;
        const now = performance.now() * 0.005;
        const namePhase = cleanName.length * 0.7;
        const isLead =
          cleanName.toLowerCase() === (fannieBridgeState.leaderName || "Fannie May").toLowerCase();

        const bobOffset = walking
          ? -Math.abs(Math.sin(now * 2.4 + namePhase)) * 3.2
          : Math.sin(now * 0.9 + namePhase) * 1.1;

        c.save();

        c.fillStyle = "rgba(2, 6, 23, 0.34)";
        c.beginPath();
        c.ellipse(x, y + 29, isLead ? 18 : 15, 5, 0, 0, Math.PI * 2);
        c.fill();

        if (isLead) {
          const leadGlow = c.createRadialGradient(x, y - 6, 4, x, y - 6, 32);
          leadGlow.addColorStop(0, "rgba(253, 224, 71, 0.26)");
          leadGlow.addColorStop(1, "transparent");
          c.fillStyle = leadGlow;
          c.beginPath();
          c.arc(x, y - 6, 32, 0, Math.PI * 2);
          c.fill();
        }

        c.beginPath();
        c.rect(x - clipHalfW, clipTop, clipHalfW * 2, clipHeight);
        c.clip();

        c.translate(x, y + bobOffset);
        if (SPRITE_SCALE_BOOST !== 1) {
          c.scale(SPRITE_SCALE_BOOST, SPRITE_SCALE_BOOST);
        }
        c.translate(-x, -y);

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

        try {
          if (
            typeof window.game === "object" &&
            window.game &&
            typeof window.ctx === "object" &&
            window.ctx &&
            (window.game.portal === "FANNIE" || window.game.portal === "CLOCK")
          ) {
            renderFannieStorybookAtmosphere(window.ctx);
          }
        } catch (e) {}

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
        "position:fixed;top:248px;left:50%;transform:translateX(-50%);z-index:9997;width:90%;max-width:410px;background:rgba(9,13,22,0.94);border:1.5px solid #ef4444;border-radius:10px;padding:7px 12px;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;text-align:center;box-shadow:0 6px 22px rgba(0,0,0,0.75);pointer-events:none;transition:opacity 0.3s ease;opacity:0";
      document.body.appendChild(banner);
    }

    banner.style.top = "248px";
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

  function showTrueSpriteUnlockBanner(sector, newTier) {
    const title = TRUE_SPRITE_LABELS[sector] || "TRUE HELIX CRAFT";
    let banner = document.getElementById("rfl-syndicate-boss-banner");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "rfl-syndicate-boss-banner";
      banner.style.cssText =
        "position:fixed;top:248px;left:50%;transform:translateX(-50%);z-index:9997;width:90%;max-width:410px;background:rgba(9,13,22,0.95);border:1.5px solid #fbbf24;border-radius:10px;padding:8px 12px;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;text-align:center;box-shadow:0 6px 22px rgba(0,0,0,0.78);pointer-events:none;transition:opacity 0.3s ease;opacity:0";
      document.body.appendChild(banner);
    }
    banner.style.top = "248px";
    banner.style.borderColor = "#fbbf24";
    banner.innerHTML =
      '<div style="font-size:9px;font-weight:800;letter-spacing:1.1px;color:#38bdf8;text-transform:uppercase">✨ TRUE HELIX SPRITE UPGRADED • TIER ' +
      newTier +
      "/6</div>" +
      '<div style="font-size:13px;font-weight:900;letter-spacing:0.6px;color:#fde047;margin:2px 0">' +
      title +
      "</div>" +
      '<div style="font-size:10px;color:#cbd5e1">Custom Helix Hull, Aura &amp; Tactical Systems Active!</div>';

    banner.style.opacity = "1";
    clearTimeout(banner._hideTimer);
    banner._hideTimer = setTimeout(function () {
      banner.style.opacity = "0";
    }, 4800);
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

    const w = Math.min(54, Math.max(34, width || 42));
    const h = Math.min(72, Math.max(52, height || 62));

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    ctx.fillStyle = boss.hull || "#1e1b4b";
    ctx.strokeStyle = boss.trim || "#f87171";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.34, y - h * 0.46);
    ctx.lineTo(x + w * 0.34, y - h * 0.46);
    ctx.lineTo(x + w * 0.46, y - h * 0.24);
    ctx.lineTo(x + w * 0.46, y + h * 0.36);
    ctx.lineTo(x + w * 0.36, y + h * 0.48);
    ctx.lineTo(x - w * 0.36, y + h * 0.48);
    ctx.lineTo(x - w * 0.46, y + h * 0.36);
    ctx.lineTo(x - w * 0.46, y - h * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#090d16";
    ctx.beginPath();
    ctx.moveTo(x - w * 0.28, y - h * 0.14);
    ctx.lineTo(x + w * 0.28, y - h * 0.14);
    ctx.lineTo(x + w * 0.23, y + h * 0.22);
    ctx.lineTo(x - w * 0.23, y + h * 0.22);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fef08a";
    ctx.fillRect(x - w * 0.3, y - h * 0.47, w * 0.18, 3);
    ctx.fillRect(x + w * 0.12, y - h * 0.47, w * 0.18, 3);

    ctx.fillStyle = "#ef4444";
    ctx.fillRect(x - w * 0.32, y + h * 0.45, w * 0.22, 3);
    ctx.fillRect(x + w * 0.1, y + h * 0.45, w * 0.22, 3);

    ctx.strokeStyle = boss.core || "#fde047";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.4, y + h * 0.38);
    ctx.lineTo(x + w * 0.4, y + h * 0.38);
    ctx.stroke();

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
      "pointerdown",
      function (ev) {
        const target = ev.target && ev.target.closest ? ev.target.closest("button,[role='button'],.btn") : ev.target;
        if (!target) return;
        const label = ((target.textContent || "") + " " + (target.id || "")).toLowerCase();
        if (label.indexOf("bank left") !== -1) fleetHoldDir = -1;
        if (label.indexOf("bank right") !== -1) fleetHoldDir = 1;
      },
      true
    );

    ["pointerup", "pointercancel", "touchend"].forEach(function (evt) {
      window.addEventListener(evt, function () {
        fleetHoldDir = 0;
      });
    });

    document.addEventListener(
      "click",
      function (ev) {
        const target = ev.target && ev.target.closest ? ev.target.closest("button,[role='button'],.btn") : ev.target;
        if (!target) return;
        const label = ((target.textContent || "") + " " + (target.id || "")).toLowerCase();

        if (
          label.indexOf("3-ship surge") !== -1 ||
          label.indexOf("companion surge") !== -1 ||
          label.indexOf("matriarch surge") !== -1 ||
          label.indexOf("bloodline beam") !== -1
        ) {
          triggerFleet3ShipSurge();
        }

        if (label.indexOf("bank left") !== -1) {
          nudgeFleetShipPosition(-0.085);
        }
        if (label.indexOf("bank right") !== -1) {
          nudgeFleetShipPosition(0.085);
        }

        if (
          label.indexOf("trinity surge") !== -1 ||
          label.indexOf("lion war") !== -1 ||
          label.indexOf("intensify") !== -1
        ) {
          if (isBrawlerPageContext()) {
            triggerTrinityVortexSurge();
          } else {
            triggerFleet3ShipSurge();
          }
        }
        if (label.indexOf("juracán vortex") !== -1 || label.indexOf("juracan vortex") !== -1) {
          triggerJuracanVortexBuildup(1600);
        }

        if (
          label.indexOf("volt beam") !== -1 ||
          label.indexOf("seeker") !== -1
        ) {
          damageDetroitApacheChoppers(1, false);
        }

        if (label.indexOf("shockwave") !== -1 || label.indexOf("shield") !== -1) {
          triggerMarcusShield();
          damageDetroitApacheChoppers(2, true);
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
      if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") {
        nudgeFleetShipPosition(-0.06);
      }
      if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") {
        nudgeFleetShipPosition(0.06);
      }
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
      const file = CUSTOM_SPRITE_FILES[sector];
      const candidates = [prefix + file, "./" + file, "../" + file, file];
      let attemptIdx = 0;
      const img = new Image();
      img.onerror = function () {
        attemptIdx++;
        if (attemptIdx < candidates.length) {
          img.src = candidates[attemptIdx];
        }
      };
      img.src = candidates[0];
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
      atlas.detroit[t] = createSpriteCanvas(68, 102, function () {});
      atlas.wakan[t] = createSpriteCanvas(104, 60, function () {});
      atlas.fleet[t] = createSpriteCanvas(84, 84, function () {});
    }
    return atlas;
  }

  const SPRITE_ATLAS = buildSixTierSpriteAtlas();

  function drawTierAuraAndMods(ctx, sector, tier, x, y, drawW, drawH) {
    const pal = getSixTierPalette(sector, tier);
    const now = Date.now() * 0.006;
    const pulse = 0.9 + Math.sin(now * 1.4) * 0.1;
    const radius = Math.max(drawW, drawH) * (0.56 + tier * 0.03);

    ctx.save();

    const aura = ctx.createRadialGradient(x, y, radius * 0.2, x, y, radius * pulse);
    aura.addColorStop(0, pal.glow + "3d");
    aura.addColorStop(0.6, pal.trim + "26");
    aura.addColorStop(1, "transparent");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(x, y, radius * 1.1, 0, Math.PI * 2);
    ctx.fill();

    if (sector === "detroit") {
      if (tier >= 2) {
        const podScale = 1 + (tier - 2) * 0.2;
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
            const sx = wp[0] + dirX * (3 + phase * (8 + tier * 2));
            const sy = wp[1] + phase * (10 + tier * 2.2);
            const sparkSize = Math.max(1.2, (1 - phase) * (2 + tier * 0.3));

            ctx.fillStyle = s % 2 === 0 ? pal.glow : "#fef08a";
            ctx.beginPath();
            ctx.arc(sx, sy, sparkSize, 0, Math.PI * 2);
            ctx.fill();
          }
        });
      }

      if (tier >= 3 || isTurboActive()) {
        const turboBoost = isTurboActive() ? 1.45 : 1;
        const flameLen = (10 + tier * 3) * turboBoost;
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

    if (sector === "wakan") {
      const sonarActive = Date.now() < marcusShieldState.sonarPulseUntil;
      const ringCount = sonarActive ? 3 : Math.min(2, Math.max(1, Math.floor(tier / 2)));
      for (let r = 0; r < ringCount; r++) {
        const waveProgress = ((now * 0.65 + r * 0.38) % 1);
        const arcRadius = drawW * (0.45 + waveProgress * (sonarActive ? 1.45 : 0.75 + tier * 0.08));
        const alpha = Math.max(0, (1 - waveProgress) * (sonarActive ? 0.85 : 0.45));
        ctx.strokeStyle = sonarActive
          ? "rgba(103, 232, 249, " + alpha.toFixed(3) + ")"
          : pal.glow + "66";
        ctx.lineWidth = sonarActive ? 2.2 : 1.5;
        ctx.beginPath();
        ctx.arc(x + drawW * 0.32, y, arcRadius, -0.58, 0.58);
        ctx.stroke();
      }

      if (isTurboActive()) {
        const wakeLen = 14 + tier * 2.5;
        const wakeGrad = ctx.createLinearGradient(x - drawW * 0.45, y, x - drawW * 0.45 - wakeLen, y);
        wakeGrad.addColorStop(0, pal.glow);
        wakeGrad.addColorStop(1, "transparent");
        ctx.fillStyle = wakeGrad;
        ctx.beginPath();
        ctx.moveTo(x - drawW * 0.45, y - 5);
        ctx.lineTo(x - drawW * 0.45 - wakeLen, y);
        ctx.lineTo(x - drawW * 0.45, y + 5);
        ctx.closePath();
        ctx.fill();
      }
    }

    if (sector === "fleet") {
      const aegisActive = Date.now() < marcusShieldState.aegisUntil;
      if (aegisActive) {
        const shieldR = Math.max(drawW, drawH) * 0.66;
        ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
        ctx.beginPath();
        ctx.arc(x, y, shieldR, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "rgba(251, 191, 36, 0.88)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(x, y, shieldR, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (tier >= 2) {
        const flameLen = 10 + tier * 2.6 + Math.sin(now * 8) * 2;
        [-drawW * 0.16, 0, drawW * 0.16].forEach(function (ox) {
          const grad = ctx.createLinearGradient(x + ox, y + drawH * 0.42, x + ox, y + drawH * 0.42 + flameLen);
          grad.addColorStop(0, pal.glow);
          grad.addColorStop(1, "transparent");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(x + ox - 3, y + drawH * 0.42);
          ctx.lineTo(x + ox, y + drawH * 0.42 + flameLen);
          ctx.lineTo(x + ox + 3, y + drawH * 0.42);
          ctx.fill();
        });
      }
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

    if (sector === "detroit" || sector === "wakan" || sector === "fleet") {
      const now = Date.now();
      if (now - (marcusShieldState.lastBossAnnounceAt[sector] || 0) > 55000) {
        announceSyndicateBoss(sector);
      }
    }

    if (sector === "detroit") {
      marcusShieldState.lastX = x;
      marcusShieldState.lastY = y;
    } else if (sector === "fleet") {
      fleetSurgeState.liveMiddleShipX = x;
      fleetSurgeState.liveMiddleShipY = y;
    }

    const fallbackSprite = SPRITE_ATLAS[sector][tier];
    const customImg = CUSTOM_SPRITES[sector];
    const hasCustom = customImg && customImg.complete && customImg.naturalWidth > 0;

    const drawW = width || (fallbackSprite ? fallbackSprite.width / 2 : 68);
    const drawH = height || (fallbackSprite ? fallbackSprite.height / 2 : 68);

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

    if (sector === "detroit" && isMarcusShieldActive()) {
      drawMarcusShieldDome(ctx, x, y, drawW, drawH, tier);
    }
    return false;
  }

  SPRITE_ATLAS.drawCraft = function (ctx, sector, x, y, width, height, tier) {
    return drawCraft(ctx, sector, x, y, width, height, tier);
  };
  SPRITE_ATLAS.goldenClock = goldenClockState;
  SPRITE_ATLAS.drawGoldenClockSprite = drawGoldenClockSprite;
  SPRITE_ATLAS.drawGoldenClockSister = drawGoldenClockSister;
  window.RFLSprites = SPRITE_ATLAS;

  function injectSlickBanterIntoWalkieBox(lineText) {
    const nodes = document.querySelectorAll("div,p,span");
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (
        el.children.length === 0 &&
        el.textContent &&
        (el.textContent.indexOf("WALKIE-TALKIE") !== -1 ||
          el.textContent.indexOf("SOS Relay & Intercom") !== -1 ||
          el.textContent.indexOf("Marcus Prime (313):") !== -1 ||
          el.textContent.indexOf("Wakan (Trench):") !== -1 ||
          el.textContent.indexOf("Amina Zazzau") !== -1)
      ) {
        el.textContent = lineText;
        break;
      }
    }
  }

  function installBridgeWalkieTalkieGuard() {
    let lastAutoAt = 0;
    let lastLowHullAt = 0;

    function nextBanterLine() {
      return getNextCousinJokeLine();
    }

    function wrapWT() {
      if (!window.RFLWalkieTalkie || typeof window.RFLWalkieTalkie.transmit !== "function") {
        return false;
      }
      if (window.RFLWalkieTalkie._rflBridgePaced) return true;

      const origTransmit = window.RFLWalkieTalkie.transmit;
      window.RFLWalkieTalkie.transmit = function (sector, mood, speakNow) {
        const now = Date.now();
        if (!speakNow) {
          if (mood === "chatter" && now - lastAutoAt < 45000) return;
          if (mood === "lowHull" && now - lastLowHullAt < 50000) return;
          if (mood === "chatter") {
            lastAutoAt = now;
            nextBanterLine();
          }
          if (mood === "lowHull") {
            lastLowHullAt = now;
            injectSlickBanterIntoWalkieBox(
              "Wakan (Trench): 'Haha, hull's taking heat, cousin—stay out of danger! We got your back.'"
            );
          }
        } else {
          nextBanterLine();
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
      setTimeout(function () { clearInterval(iv); }, 6000);
    }

    setInterval(function () {
      const now = Date.now();
      if (now - lastAutoAt >= 45000) {
        lastAutoAt = now;
        nextBanterLine();
      }
    }, 45000);
  }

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
    if (!document.getElementById("rfl-global-fab-safe-style")) {
      const globalStyle = document.createElement("style");
      globalStyle.id = "rfl-global-fab-safe-style";
      globalStyle.textContent = [
        "#rfl-bridge-fab{top:6px !important;right:8px !important;bottom:auto !important;padding:4px 8px !important;font-size:8.5px !important;opacity:0.94}"
      ].join("");
      document.head.appendChild(globalStyle);
    }

    if (!isBrawlerPageContext()) return;
    if (!document.getElementById("rfl-brawler-layout-style")) {
      const s = document.createElement("style");
      s.id = "rfl-brawler-layout-style";
      s.textContent = [
        "html,body{height:auto !important;min-height:100% !important;overflow-y:auto !important;padding-bottom:calc(96px + env(safe-area-inset-bottom, 20px)) !important}",
        ".brawler-wrapper,.portal-section,main,.container{padding-bottom:34px !important;overflow:visible !important}",
        "canvas{display:block;max-width:100%;width:100%;height:auto;max-height:42vh !important;object-fit:contain;margin-bottom:8px !important}",
        ".grid,[class*='grid-cols'],.controls,.btn-row,.action-grid{gap:8px !important;row-gap:8px !important;margin-bottom:8px !important;overflow:visible !important}",
        "button,[role='button'],.btn{min-height:38px !important;padding-top:7px !important;padding-bottom:7px !important;line-height:1.15 !important;overflow:visible !important}"
      ].join("");
      document.head.appendChild(s);
    }

    document.querySelectorAll("[id*='touch-circle'],[class*='virtual-dpad']").forEach(function (el) {
      if (el && el.parentElement) el.parentElement.removeChild(el);
    });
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
      canvas.style.maxHeight = "42vh";
      canvas.style.objectFit = "contain";

      if (canvas.parentElement) {
        canvas.parentElement.style.overflow = "visible";
        canvas.parentElement.style.paddingBottom = "16px";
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
          nudgeFleetShipPosition(-0.04);
          dispatchKey("ArrowLeft", "ArrowLeft", "keydown");
          setTimeout(function () {
            dispatchKey("ArrowLeft", "ArrowLeft", "keyup");
          }, 60);
        } else {
          nudgeFleetShipPosition(0.04);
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
      "#rfl-bridge-fab{position:fixed;top:6px;right:8px;bottom:auto;z-index:9998;background:linear-gradient(135deg,#0f172a,#1e1b4b);color:#fbbf24;border:1.5px solid #f59e0b;border-radius:999px;padding:4px 8px;font:800 8.5px/1 system-ui,-apple-system,sans-serif;letter-spacing:.4px;box-shadow:0 3px 12px rgba(0,0,0,.65);cursor:pointer;display:flex;align-items:center;gap:4px}",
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
          sub:
            "Tier " + up.detroitTier + "/6 • True Helix Interceptor Active • " + getSixTierPalette("detroit", up.detroitTier).label,
          cur: up.detroitTier,
          max: 6,
          ptsCost: cDetroit.pts,
          oreCost: cDetroit.ore
        },
        {
          key: "wakanTier",
          sector: "wakan",
          title: "Wakan Sub • Trench Rig",
          sub:
            "Tier " + up.wakanTier + "/6 • True Helix Sub Active • " + getSixTierPalette("wakan", up.wakanTier).label,
          cur: up.wakanTier,
          max: 6,
          ptsCost: cWakan.pts,
          oreCost: cWakan.ore
        },
        {
          key: "fleetTier",
          sector: "fleet",
          title: "Vanguard Starfleet Wing",
          sub:
            "Tier " + up.fleetTier + "/6 • True Helix Flagship Active • " + getSixTierPalette("fleet", up.fleetTier).label,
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
          title: "Trinity & 3-Ship Surge Calibration",
          sub: "Convergence charge multiplier: Level " + up.trinitySpeed + " / 3",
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
            const prevTier = nextUp[item.key] || 1;
            const nextTier = Math.min(item.max, prevTier + 1);
            nextUp[item.key] = nextTier;
            saveUpgrades(nextUp);
            if (item.sector && prevTier < 2 && nextTier >= 2) {
              showTrueSpriteUnlockBanner(item.sector, nextTier);
            }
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
        "<span>💎 Spendable Marrow PTS: <strong>" +
        bal.hubPoints.toLocaleString() +
        "</strong></span>" +
        "<span>• 🪨 Larimar Ore: <strong>" +
        bal.larimarOre.toLocaleString() +
        "T</strong></span>" +
        "<span>• 🏆 Career Legacy: <strong>" +
        bal.legacyScore.toLocaleString() +
        "</strong></span>";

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
    syncFamilyTrueSpritesConfig();
    installAvatarDrawInterceptor();
    installGoldenClockSpriteHook();
    installFannieLeadAvatarBridge();
    installUnifiedPortalCanvasGuard();
    scanAndEnhanceCanvases();
    injectUpgradeShopUI();
    injectPointsClarityBar();
    applyBrawlerLayoutPolish();
    installBridgeWalkieTalkieGuard();
    installDetroitAndShieldListeners();
    installUnifiedCanvasPostRenderer();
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

  const existingTweaks =
    window.RFLBridge && window.RFLBridge.tweaks
      ? window.RFLBridge.tweaks
      : window.RFLGameTweaks || null;

  window.navigateHubRoute = navigateHubRoute;
  window.RFLBridge = {
    version: "3.38.0",
    tweaks: existingTweaks,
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
    triggerFleetSurge: triggerFleet3ShipSurge,
    nudgeFleetShip: nudgeFleetShipPosition,
    damageApacheChoppers: damageDetroitApacheChoppers,
    triggerTrinityVortex: triggerTrinityVortexSurge,
    triggerJuracanVortex: triggerJuracanVortexBuildup,
    isShieldActive: isMarcusShieldActive,
    isTurboActive: isTurboActive,
    drawShieldDome: drawMarcusShieldDome,
    announceBoss: announceSyndicateBoss,
    getActiveBoss: getActiveSyndicateBoss,
    drawSyndicateBoss: drawSyndicateBossCraft,
    getWakanStage: getWakanEscalationStage,
    advanceWakanStage: advanceWakanEscalationStage,
    nextCousinJoke: getNextCousinJokeLine,
    setFannieLeader: setFannieLeadAvatar,
    getFannieLeader: function () {
      return fannieBridgeState.leaderName;
    },
    refreshFannieLeaderBar: renderFannieLeadBar,
    warpToYazooReunion: warpToYazooFamilyReunion,
    setYazooLead: setYazooReunionLead,
    toggleYazooReunion: toggleYazooReunionActive,
    toggleYazooModernEra: toggleYazooModernEra,
    getGoldenClockSpriteSheet: function () {
      initGoldenClockSprites();
      return goldenClockState.cleanedCanvas || goldenClockState.rawImg;
    },
    isGoldenClockSpriteReady: function () {
      return goldenClockState.ready;
    },
    drawGoldenClockSprite: drawGoldenClockSprite,
    drawGoldenClockSister: drawGoldenClockSister,
    triggerGoldenClockPose: triggerGoldenClockPose,
    nudgeGoldenClockSister: nudgeGoldenClockSister,
    refreshGoldenClockSprites: renderGoldenClockRosterOverlay,
    sprites: SPRITE_ATLAS,
    drawCraft: drawCraft
  };

  // --- DIRECT CAMPAIGN UPGRADES (15-LAP 313 HOLO-CYCLE/RESCUE, WAKAN 8 RIGS/15 BOSSES, FLEET SIDE-BRAWLER) ---
  (function installDirectCampaignUpgrades() {
    const campaignState = {
      detroit: {
        lap: 1,
        maxLaps: 15,
        orbs: 0,
        holoUntil: Date.now() + 9000,
        rescueActive: false,
        lisaShieldUntil: Date.now() + 12000
      },
      wakan: {
        wave: 1,
        maxWaves: 15,
        rigsDestroyed: 0,
        rigsRequired: 3,
        depthLabel: "165m • Continental Shelf"
      },
      fleet: {
        cycle: 1,
        maxCycles: 5,
        mode: "top-down",
        orbs: 0
      }
    };

    const WAKAN_15_BOSSES = [
      "SHELF WARDEN", "SONAR CRUSHER", "TIDAL DREDGER",
      "RIFT STALKER", "PRESSURE MAW", "ABYSSAL GOLIATH",
      "TECTONOX IRONCLAD", "MAGMA VENT TITAN", "CHRONO-LOCK",
      "HADAL REAPER", "MARROW SCOURGE", "DREAD HARMONIC",
      "MAGMA-WEAVER", "ABYSSAL SOVEREIGN", "GRAND MARROW LEVIATHAN"
    ];

    function wakanRigsForWave(wave) {
      if (wave <= 3) return 3;
      if (wave <= 6) return 4;
      if (wave <= 9) return 5;
      if (wave <= 12) return 6;
      if (wave <= 14) return 7;
      return 8;
    }

    function wakanDepthForWave(wave) {
      if (wave <= 3) return "165m • Continental Shelf";
      if (wave <= 6) return "420m • Abyssal Rift";
      if (wave <= 9) return "890m • Tectonox Core";
      if (wave <= 12) return "1,550m • Hadal Marrow Trench";
      return "2,400m • Sovereign Abyssal Vault";
    }

    function activateDetroitHoloCycle(durationMs) {
      const d = campaignState.detroit;
      d.holoUntil = Math.max(d.holoUntil, Date.now() + (durationMs || 7500));
      d.orbs += 2;
      syncBridgeWallet(160, 8, 160);
      injectSlickBanterIntoWalkieBox(
        "Volt Cycle (313): 'Left & right 3D hologram projections active—baiting Apache gunships while you sweep Marrow orbs! (Lap " +
          d.lap + "/15)'"
      );
    }

    function triggerDetroitCycleRescue() {
      const d = campaignState.detroit;
      const now = Date.now();
      d.rescueActive = true;
      d.holoUntil = now + 7000;
      d.lisaShieldUntil = now + 14000;
      marcusShieldState.activeUntil = Math.max(marcusShieldState.activeUntil, now + 14000);
      damageDetroitApacheChoppers(3, true);
      syncBridgeWallet(450, 20, 450);
      injectSlickBanterIntoWalkieBox(
        "Volt Cycle (313): 'Zokito delayed—picked Marcus up! Damaged 313 detonated into raiders while nanobots rebuild it with Lisa's shield!'"
      );
      setTimeout(function () {
        d.rescueActive = false;
        d.lisaShieldUntil = Date.now() + 12000;
        injectSlickBanterIntoWalkieBox(
          "Marcus Prime (313): 'Nanobots finished rebuilding the 313—Lisa's protective shield locked onto our hull! (Lap " +
            d.lap + "/15)'"
        );
      }, 2600);
    }

    function recordWakanRigHit() {
      const w = campaignState.wakan;
      w.rigsDestroyed += 1;
      syncBridgeWallet(160, 12, 160);
      if (w.rigsDestroyed >= w.rigsRequired) {
        w.wave = (w.wave % w.maxWaves) + 1;
        w.rigsDestroyed = 0;
        w.rigsRequired = wakanRigsForWave(w.wave);
        w.depthLabel = wakanDepthForWave(w.wave);
        const bossName = WAKAN_15_BOSSES[(w.wave - 1) % WAKAN_15_BOSSES.length];
        showSyndicateBossBanner("wakan", {
          name: "WAVE " + w.wave + "/15 • " + bossName,
          title: w.depthLabel,
          threat: w.rigsRequired + " Heavy Drill Rigs & Trench Guardians",
          trim: "#22d3ee",
          core: "#fde047"
        });
        injectSlickBanterIntoWalkieBox(
          "Wakan (Trench Wave " + w.wave + "/15): 'Descending to " + w.depthLabel + " — " + w.rigsRequired + " Drill Rigs & Boss " + bossName + " ahead!'"
        );
      } else {
        injectSlickBanterIntoWalkieBox(
          "Wakan (Trench Wave " + w.wave + "/15): 'Drill Rig destroyed (" + w.rigsDestroyed + "/" + w.rigsRequired + ") at " + w.depthLabel + "!'"
        );
      }
    }

    function advanceFleetCampaignCycle() {
      const f = campaignState.fleet;
      f.cycle = (f.cycle % f.maxCycles) + 1;
      f.mode = f.cycle >= 4 ? "side-brawler" : "top-down";
      f.orbs += f.mode === "side-brawler" ? 6 : 2;
      syncBridgeWallet(300, 15, 300);
      injectSlickBanterIntoWalkieBox(
        f.mode === "side-brawler"
          ? "Amina Zazzau (Deep Space): 'Cycle " + f.cycle + "/5 — Converting to SIDE-BRAWLER deep fleet sector! Extra Marrow orbs & heavy bosses inbound!'"
          : "Amina Zazzau (Orbit): 'Cycle " + f.cycle + "/5 — Top-down orbital vanguard formation holding!'"
      );
    }

    setInterval(function () {
      const d = campaignState.detroit;
      const detCanvas = Array.from(document.querySelectorAll("canvas")).find(isDetroit313PursuitCanvas);
      if (detCanvas && detCanvas.offsetParent !== null) {
        d.orbs += 1;
        if (d.orbs % 6 === 0 && d.lap < d.maxLaps) {
          d.lap += 1;
          d.holoUntil = Date.now() + 6500;
          injectSlickBanterIntoWalkieBox(
            "Marcus Prime (313): 'Lap " + d.lap + "/15 cleared! Volt Cycle 3D holograms deploying ahead for Marrow orbs!'"
          );
        }
        syncBridgeWallet(75, 2, 75);
      }
    }, 2600);

    document.addEventListener(
      "click",
      function (ev) {
        const target = ev.target && ev.target.closest ? ev.target.closest("button,[role='button'],.btn") : ev.target;
        if (!target) return;
        const txt = ((target.textContent || "") + " " + (target.id || "")).toLowerCase();
        if (txt.indexOf("holo") !== -1 || txt.indexOf("scout") !== -1) {
          activateDetroitHoloCycle(7500);
        } else if (txt.indexOf("rescue") !== -1 || txt.indexOf("extract") !== -1) {
          triggerDetroitCycleRescue();
        } else if (txt.indexOf("torpedo") !== -1 || txt.indexOf("rig") !== -1) {
          recordWakanRigHit();
        } else if (txt.indexOf("spiral") !== -1 || txt.indexOf("flank") !== -1 || txt.indexOf("boss wave") !== -1) {
          advanceFleetCampaignCycle();
        }
      },
      true
    );

    window.RFLBridge.campaignState = campaignState;
    window.RFLBridge.activateDetroitHoloCycle = activateDetroitHoloCycle;
    window.RFLBridge.triggerDetroitCycleRescue = triggerDetroitCycleRescue;
    window.RFLBridge.recordWakanRigHit = recordWakanRigHit;
    window.RFLBridge.advanceFleetCampaignCycle = advanceFleetCampaignCycle;
  })();

  // --- LOADER SNIPPET 1: GAME TWEAK BRIDGE (rfl-game-tweaks.js v4.9.10) ---
  (function loadRFLGameTweaks() {
    if (document.getElementById("rfl-game-tweaks-script")) return;
    const s = document.createElement("script");
    s.id = "rfl-game-tweaks-script";
    s.src = getRootPrefix() + "rfl-game-tweaks.js?v=4.9.10";
    s.defer = true;
    s.onload = function () {
      if (window.RFLGameTweaks && window.RFLBridge) {
        window.RFLBridge.tweaks = window.RFLGameTweaks;
      }
    };
    s.onerror = function () {
      if (s.src.indexOf("../") !== -1) {
        s.src = "./rfl-game-tweaks.js?v=4.9.10";
      }
    };
    (document.head || document.body || document.documentElement).appendChild(s);
  })();

  // --- LOADER SNIPPET 2: VANGUARD CAMPAIGNS & DEEPER LORE (rfl-vanguard-campaigns.js v2.2) ---
  (function loadRFLVanguardCampaigns() {
    if (document.getElementById("rfl-vanguard-campaigns-script")) return;
    const v = document.createElement("script");
    v.id = "rfl-vanguard-campaigns-script";
    v.src = getRootPrefix() + "rfl-vanguard-campaigns.js?v=2.2";
    v.defer = true;
    v.onerror = function () {
      if (v.src.indexOf("../") !== -1) {
        v.src = "./rfl-vanguard-campaigns.js?v=2.2";
      }
    };
    (document.head || document.body || document.documentElement).appendChild(v);
  })();
})();
