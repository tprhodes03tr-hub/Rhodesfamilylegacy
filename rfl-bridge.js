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

  // --- DUAL-CHARACTER SPRITE SHEET LOCK (1796254253193.png / .jpg: Row 0 = T.P. Mitchell, Row 1 = Uncle James Wright) ---
  const TP_JAMES_SHEET_FILE = "1796254253193.png";
  const TP_JAMES_SHEET_FALLBACK = "1796254253193.jpg";
  const FAMILY_SHEET_OVERRIDES = {
    "T.P. Mitchell": {
      file: TP_JAMES_SHEET_FILE,
      fallbackFile: TP_JAMES_SHEET_FALLBACK,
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
      fallbackFile: TP_JAMES_SHEET_FALLBACK,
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
      fallbackFile: "1796253778518.png",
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
      fallbackFile: "1796253806427.png",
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
      fallbackFile: "1796253824199.png",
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
      fallbackFile: "1796253840432.png",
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
        banter: "Marcus Prime (313): 'Magma-Weaver just rolled onto Fisher Freeway with Apache gunships overhead—watch them molten lanes, cousin!'"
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
        banter: "Amina Zazzau (Orbit): 'Chrono-Lock's flagship is locking onto the relay—form unified aura with Mother Luetta and Xochitl!'"
      },
      {
        id: "prism_ghost",
        name: "PRISM-GHOST",
        title: "Ouroboros Refractive Flagship",
        threat: "Phase Mirage & Split-Beam Volleys",
        hull: "#0f172a",
        trim: "#e2e8f0",
        core: "#38bdf8",
        banter: "Xochitl (Orbit): 'Prism-Ghost is refracting off scanners—trigger Women's 3-Ship Trinity Surge for the Bloodline Beam!'"
      },
      {
        id: "dread_harmonic",
        name: "DREAD HARMONIC",
        title: "Ouroboros Orbital Siege Flagship",
        threat: "Full-Fleet Harmonic Barrage & Drone Swarm",
        hull: "#1e0936",
        trim: "#c084fc",
        core: "#f43f5e",
        banter: "Mother Luetta (Comms): 'Dread Harmonic brought the full siege fleet—channel the United Women's Bloodline Beam!'"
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

  function getRootPrefix() {
    const pathLower = window.location.pathname.toLowerCase();
    const inSubfolder = pathLower.indexOf("/vanguard/") !== -1 || pathLower.endsWith("/vanguard");
    return inSubfolder ? "../" : "./";
  }

  function isBrawlerPageContext() {
    if (document.getElementById("skyCanvas")) return false;
    const p = window.location.pathname.toLowerCase();
    const txt = (document.body && document.body.innerText ? document.body.innerText : "").toLowerCase();
    return (
      p.indexOf("vanguard") !== -1 ||
      txt.indexOf("unified combat portal") !== -1 ||
      txt.indexOf("side brawler") !== -1 ||
      txt.indexOf("hero vs. villain") !== -1 ||
      txt.indexOf("apex finale") !== -1 ||
      txt.indexOf("citadel interior") !== -1 ||
      txt.indexOf("three primes trinity surge") !== -1 ||
      txt.indexOf("tag: sundiata") !== -1
    );
  }

  function detectActiveArcadeSector() {
    if (isBrawlerPageContext()) return null;
    const bodyTxt = (document.body && document.body.innerText ? document.body.innerText : "").toLowerCase();
    if (bodyTxt.indexOf("woodward avenue") !== -1 || bodyTxt.indexOf("detroit '313") !== -1 || bodyTxt.indexOf("supersonic pursuit") !== -1) {
      return "detroit";
    }
    if (bodyTxt.indexOf("wakan trench") !== -1 || bodyTxt.indexOf("abyssal drill") !== -1) {
      return "wakan";
    }
    if (bodyTxt.indexOf("crimson star cluster") !== -1 || bodyTxt.indexOf("orbital relay") !== -1 || bodyTxt.indexOf("sos defense") !== -1) {
      return "fleet";
    }
    return null;
  }

  function getActiveGameCanvas() {
    const sky = document.getElementById("skyCanvas");
    if (sky && sky.width > 120 && sky.height > 120) return sky;
    const canvases = Array.from(document.querySelectorAll("canvas")).filter(function (c) {
      return (
        c.id !== "rfl-fleet-surge-canvas" &&
        c.id !== "rfl-sector-tactical-canvas" &&
        c.width > 120 &&
        c.height > 120 &&
        c.offsetParent !== null
      );
    });
    return canvases[canvases.length - 1] || null;
  }

  function removeFleetSurgeOverlayIfAny() {
    const existing = document.getElementById("rfl-fleet-surge-canvas");
    if (existing && existing.parentElement) existing.parentElement.removeChild(existing);
  }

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
    lastShieldClickAt: 0,
    lastX: null,
    lastY: null,
    activeBossBySector: {},
    bossIndexBySector: { detroit: 0, wakan: 0, fleet: 0 },
    lastBossAnnounceAt: { detroit: 0, wakan: 0, fleet: 0 },
    wakanStage: "rigs_1"
  };

  const fleetSurgeState = {
    active: false,
    startedAt: 0,
    durationMs: 4200,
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
  let rflBridgeAudioCtx = null;
  let rflBridgeNoiseBuf = null;

  function playDynamicSurgeNoiseRoar(durationSec) {
    if (isBrawlerPageContext()) return;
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
      const dur = Math.max(0.6, Number(durationSec || 3.6));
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
    } catch (e) {}
  }

  function nudgeFleetShipPosition(deltaRatio) {
    fleetTargetBankOffsetPx = Math.max(
      -120,
      Math.min(120, fleetTargetBankOffsetPx + deltaRatio * 260)
    );
    if (typeof fleetSurgeState.liveMiddleShipX === "number") {
      fleetSurgeState.liveMiddleShipX = Math.max(
        36,
        Math.min(364, fleetSurgeState.liveMiddleShipX + deltaRatio * 260)
      );
    }
    fleetSurgeState.targetCenterXRatio = Math.max(
      0.15,
      Math.min(0.85, 0.5 + fleetTargetBankOffsetPx / 360)
    );
  }

  // --- RESTORED APACHE GUNSHIPS, MOTORCYCLE HOLOGRAMS & ESCORT WINGMEN LAYER ---
  function drawApacheHelicopter(ctx, x, y, scale, rotorAngle, spotlightOn) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (spotlightOn) {
      const cone = ctx.createLinearGradient(0, 8, 0, 120);
      cone.addColorStop(0, "rgba(254, 240, 138, 0.36)");
      cone.addColorStop(1, "rgba(254, 240, 138, 0)");
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.moveTo(-6, 8);
      ctx.lineTo(6, 8);
      ctx.lineTo(34, 120);
      ctx.lineTo(-34, 120);
      ctx.closePath();
      ctx.fill();
    }

    // Tail boom & stabilizer
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, -10);
    ctx.lineTo(4, -10);
    ctx.lineTo(2, -34);
    ctx.lineTo(-2, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Stub weapon wings + missile pods
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-24, -3, 48, 6);
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(-22, -5, 4, 9);
    ctx.fillRect(18, -5, 4, 9);

    // Armored fuselage
    ctx.fillStyle = "#090d16";
    ctx.strokeStyle = "#fb923c";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 2, 9, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cockpit canopy
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.ellipse(0, 8, 5.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Spinning main rotor disc & blades
    ctx.strokeStyle = "rgba(226, 232, 240, 0.35)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 2.2;
    for (let b = 0; b < 4; b++) {
      const a = rotorAngle + (b * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 30, Math.sin(a) * 30);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawMotorcycleHologram(ctx, x, y, pulse) {
    ctx.save();
    ctx.translate(x, y);
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 24);
    glow.addColorStop(0, "rgba(56, 189, 248, 0.65)");
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();

    // Light trail
    ctx.strokeStyle = "rgba(125, 211, 252, " + (0.45 + 0.35 * pulse).toFixed(2) + ")";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(0, 44);
    ctx.stroke();

    // Hologram cycle chassis
    ctx.fillStyle = "rgba(14, 165, 233, 0.85)";
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(7, 6);
    ctx.lineTo(0, 12);
    ctx.lineTo(-7, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function renderSectorTacticalOverlay() {
    const sector = detectActiveArcadeSector();
    const targetCanvas = getActiveGameCanvas();
    let layer = document.getElementById("rfl-sector-tactical-canvas");

    if (!sector || !targetCanvas) {
      if (layer && layer.parentElement) layer.parentElement.removeChild(layer);
      requestAnimationFrame(renderSectorTacticalOverlay);
      return;
    }

    const rect = targetCanvas.getBoundingClientRect();
    if (rect.width < 80 || rect.height < 80) {
      requestAnimationFrame(renderSectorTacticalOverlay);
      return;
    }

    if (!layer) {
      layer = document.createElement("canvas");
      layer.id = "rfl-sector-tactical-canvas";
      layer.style.cssText = "position:fixed;pointer-events:none;z-index:9994";
      document.body.appendChild(layer);
    }

    layer.style.left = rect.left + "px";
    layer.style.top = rect.top + "px";
    layer.style.width = rect.width + "px";
    layer.style.height = rect.height + "px";

    const w = Math.round(rect.width);
    const h = Math.round(rect.height);
    if (layer.width !== w || layer.height !== h) {
      layer.width = w;
      layer.height = h;
    }

    const ctx = layer.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    const now = Date.now();
    const t = now * 0.001;
    const pulse = 0.5 + 0.5 * Math.sin(now * 0.012);

    if (sector === "detroit") {
      // Twin Pursuit Apache Gunships patrolling upper Woodward airspace
      const h1x = w * 0.28 + Math.sin(t * 1.4) * (w * 0.14);
      const h1y = h * 0.22 + Math.cos(t * 1.9) * 14;
      const h2x = w * 0.72 + Math.cos(t * 1.3) * (w * 0.14);
      const h2y = h * 0.27 + Math.sin(t * 1.7) * 14;

      drawApacheHelicopter(ctx, h1x, h1y, 0.92, now * 0.045, true);
      drawApacheHelicopter(ctx, h2x, h2y, 0.88, -now * 0.045, true);

      // Left & Right Lane-Clearing Motorcycle Holograms flanking Marcus Prime '313
      const playerY = h * 0.76;
      drawMotorcycleHologram(ctx, w * 0.24, playerY + Math.sin(t * 4) * 5, pulse);
      drawMotorcycleHologram(ctx, w * 0.76, playerY - Math.sin(t * 4) * 5, pulse);
    } else if (sector === "wakan") {
      // Flanking Trench Escort Drones + Active Sonar Sweep
      const e1x = w * 0.22;
      const e1y = h * 0.68 + Math.sin(t * 2.2) * 8;
      const e2x = w * 0.78;
      const e2y = h * 0.68 - Math.sin(t * 2.2) * 8;

      [
        { x: e1x, y: e1y, lbl: "SONAR WING L" },
        { x: e2x, y: e2y, lbl: "SONAR WING R" }
      ].forEach(function (sub) {
        ctx.save();
        ctx.fillStyle = "#042f2e";
        ctx.strokeStyle = "#2dd4bf";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(sub.x, sub.y, 18, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#99f6e4";
        ctx.font = "800 8px system-ui,sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(sub.lbl, sub.x, sub.y + 18);
        ctx.restore();
      });

      if (now < marcusShieldState.sonarPulseUntil) {
        const ringR = ((now % 900) / 900) * (w * 0.48);
        ctx.save();
        ctx.strokeStyle = "rgba(45, 212, 191, " + (1 - ringR / (w * 0.48)).toFixed(2) + ")";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.66, ringR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    } else if (sector === "fleet" && !fleetSurgeState.active) {
      // Standard Flanking Wingmen (Zokito & Amina Zazzau) when 3-Ship Surge isn't overriding
      const baseY = h * 0.72;
      const wingSpread = Math.min(92, w * 0.27);
      [
        { dx: -wingSpread, color: "#38bdf8", name: "ZOKITO" },
        { dx: wingSpread, color: "#f43f5e", name: "AMINA" }
      ].forEach(function (wShip, idx) {
        const sx = w * 0.5 + fleetLiveBankOffsetPx + wShip.dx;
        const sy = baseY + 14 + Math.sin(t * 3 + idx) * 4;
        ctx.save();
        ctx.fillStyle = "#0f172a";
        ctx.strokeStyle = wShip.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 14);
        ctx.lineTo(sx + 13, sy + 11);
        ctx.lineTo(sx, sy + 6);
        ctx.lineTo(sx - 13, sy + 11);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    }

    requestAnimationFrame(renderSectorTacticalOverlay);
  }

  // --- RESTORED UNITED VANGUARD WOMEN'S 3-SHIP TRINITY SURGE ---
  function renderFleet3ShipSurgeOverlay() {
    if (isBrawlerPageContext() || !fleetSurgeState.active) {
      fleetSurgeState.active = false;
      removeFleetSurgeOverlayIfAny();
      return;
    }

    const elapsed = Date.now() - fleetSurgeState.startedAt;
    if (elapsed > fleetSurgeState.durationMs) {
      fleetSurgeState.active = false;
      removeFleetSurgeOverlayIfAny();
      return;
    }

    const targetCanvas = getActiveGameCanvas();
    if (!targetCanvas) return;
    const rect = targetCanvas.getBoundingClientRect();
    if (rect.width < 80 || rect.height < 80) return;

    let overlay = document.getElementById("rfl-fleet-surge-canvas");
    if (!overlay) {
      overlay = document.createElement("canvas");
      overlay.id = "rfl-fleet-surge-canvas";
      overlay.style.cssText = "position:fixed;pointer-events:none;z-index:9996";
      document.body.appendChild(overlay);
    }

    overlay.style.left = rect.left + "px";
    overlay.style.top = rect.top + "px";
    overlay.style.width = rect.width + "px";
    overlay.style.height = rect.height + "px";

    const vw = Math.round(rect.width);
    const vh = Math.round(rect.height);
    if (overlay.width !== vw || overlay.height !== vh) {
      overlay.width = vw;
      overlay.height = vh;
    }

    const octx = overlay.getContext("2d");
    octx.clearRect(0, 0, vw, vh);

    fleetLiveBankOffsetPx += (fleetTargetBankOffsetPx - fleetLiveBankOffsetPx) * 0.22;
    const centerX = Math.max(55, Math.min(vw - 55, vw * 0.5 + fleetLiveBankOffsetPx));
    const baseY = vh * 0.70;
    const spread = Math.min(96, vw * 0.28);
    const pulse = 0.8 + 0.2 * Math.sin(Date.now() * 0.025);
    const topTargetY = vh * 0.14;

    const womenTriad = [
      { dx: -spread, dy: 20, label: "AMINA ZAZZAU", color: "#f43f5e", beam: "rgba(244, 63, 94, 0.78)" },
      { dx: 0, dy: 0, label: "MOTHER LUETTA", color: "#fbbf24", beam: "rgba(251, 191, 36, 0.88)" },
      { dx: spread, dy: 20, label: "XOCHITL", color: "#fb7185", beam: "rgba(251, 113, 133, 0.78)" }
    ];

    octx.save();

    // Central United Bloodline Trinity Mega-Beam
    const megaGrad = octx.createLinearGradient(centerX, baseY - 14, centerX, topTargetY);
    megaGrad.addColorStop(0, "rgba(254, 240, 138, 0.92)");
    megaGrad.addColorStop(0.45, "rgba(244, 63, 94, 0.82)");
    megaGrad.addColorStop(1, "rgba(251, 191, 36, 0.18)");

    octx.fillStyle = megaGrad;
    octx.beginPath();
    octx.moveTo(centerX - 16 * pulse, baseY - 12);
    octx.lineTo(centerX + 16 * pulse, baseY - 12);
    octx.lineTo(centerX + 36 * pulse, topTargetY);
    octx.lineTo(centerX - 36 * pulse, topTargetY);
    octx.closePath();
    octx.fill();

    // Converging wing beams + 3 Vanguard Women Ships
    womenTriad.forEach(function (w) {
      const sx = centerX + w.dx;
      const sy = baseY + w.dy;

      // Converging wing laser into apex
      octx.strokeStyle = w.beam;
      octx.lineWidth = w.dx === 0 ? 7 * pulse : 4.5 * pulse;
      octx.beginPath();
      octx.moveTo(sx, sy - 16);
      octx.lineTo(centerX, topTargetY + 12);
      octx.stroke();

      // Golden-rose resonance aura
      const aura = octx.createRadialGradient(sx, sy, 4, sx, sy, 38);
      aura.addColorStop(0, w.color + "99");
      aura.addColorStop(1, "transparent");
      octx.fillStyle = aura;
      octx.beginPath();
      octx.arc(sx, sy, 38, 0, Math.PI * 2);
      octx.fill();

      // Ship silhouette
      octx.fillStyle = "#0f172a";
      octx.strokeStyle = w.color;
      octx.lineWidth = 2.4;
      octx.beginPath();
      octx.moveTo(sx, sy - 20);
      octx.lineTo(sx + 18, sy + 14);
      octx.lineTo(sx, sy + 8);
      octx.lineTo(sx - 18, sy + 14);
      octx.closePath();
      octx.fill();
      octx.stroke();

      octx.fillStyle = "#fef08a";
      octx.font = "800 8.5px system-ui, -apple-system, sans-serif";
      octx.textAlign = "center";
      octx.fillText(w.label, sx, sy + 27);
    });

    // Top banner badge inside canvas
    octx.fillStyle = "rgba(9, 13, 22, 0.86)";
    octx.beginPath();
    octx.roundRect(vw * 0.5 - 128, 10, 256, 22, 8);
    octx.fill();
    octx.strokeStyle = "#fbbf24";
    octx.lineWidth = 1.4;
    octx.stroke();
    octx.fillStyle = "#fde047";
    octx.font = "900 10px system-ui, sans-serif";
    octx.textAlign = "center";
    octx.fillText("✨ WOMEN'S 3-SHIP TRINITY SURGE ACTIVE", vw * 0.5, 24);

    octx.restore();
    requestAnimationFrame(renderFleet3ShipSurgeOverlay);
  }

  function triggerFleet3ShipSurge(options) {
    if (isBrawlerPageContext()) {
      triggerTrinityVortexSurge(options);
      return;
    }
    const now = Date.now();
    const opts = options || {};
    fleetSurgeState.active = true;
    fleetSurgeState.startedAt = now;
    fleetSurgeState.durationMs = typeof opts.durationMs === "number" ? opts.durationMs : 4200;
    fleetSurgeState.knockbackApplied = false;
    fleetSurgeState.lastNativeFireAt = 0;
    marcusShieldState.aegisUntil = Math.max(marcusShieldState.aegisUntil, now + fleetSurgeState.durationMs);

    playDynamicSurgeNoiseRoar(fleetSurgeState.durationMs / 1000);
    injectSlickBanterIntoWalkieBox(
      "Amina Zazzau, Mother Luetta & Xochitl (Orbit): 'WOMEN'S 3-SHIP TRINITY SURGE LOCKED! Firing United Vanguard Women's Bloodline Beam!'"
    );

    if (window.RFLGameTweaks) {
      if (typeof window.RFLGameTweaks.triggerCompanionSurge === "function") {
        window.RFLGameTweaks.triggerCompanionSurge("fleet");
      } else if (typeof window.RFLGameTweaks.triggerTrinitySurge === "function") {
        window.RFLGameTweaks.triggerTrinitySurge("fleet");
      }
    }

    renderFleet3ShipSurgeOverlay();

    try {
      window.dispatchEvent(
        new CustomEvent("rfl:fleet3ShipSurgeTriggered", {
          detail: { startedAt: now, durationMs: fleetSurgeState.durationMs }
        })
      );
    } catch (e) {}
  }

  const trinityVortexState = {
    active: false,
    startedAt: 0,
    durationMs: 3600,
    originXRatio: 0.24,
    originYRatio: 0.62,
    vortexOnlyUntil: 0
  };

  function triggerTrinityVortexSurge(options) {
    const now = Date.now();
    const opts = options || {};
    fleetSurgeState.active = false;
    removeFleetSurgeOverlayIfAny();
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

  const goldenClockState = {
    rawImg: null,
    cleanedCanvas: null,
    ready: false,
    activePoseCol: 0,
    actionTimer: null,
    offsetsPx: [0, 0, 0],
    walkPoseUntil: [0, 0, 0],
    activeSisterIdx: 0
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
      if (key.indexOf("lou") !== -1 || key.indexOf("lue") !== -1) row = 0;
      else if (key.indexOf("inez") !== -1 || key.indexOf("anais") !== -1) row = 1;
      else if (key.indexOf("tweet") !== -1 || key.indexOf("tweeet") !== -1 || key.indexOf("sweet") !== -1) row = 2;
      else {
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
    ["rfl-golden-clock-sprite-layer", "rfl-golden-clock-control-pad"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el && el.parentElement) el.parentElement.removeChild(el);
    });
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
      const fx = w * (0.08 + ((i * 0.17) % 0.86)) + Math.sin(now * 0.9 + i * 1.7) * 14;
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

  function syncFamilyTrueSpritesConfig() {
    if (typeof window.FAMILY_TRUE_SPRITES !== "object" || !window.FAMILY_TRUE_SPRITES) return;
    Object.keys(FAMILY_SHEET_OVERRIDES).forEach(function (charKey) {
      const spec = FAMILY_SHEET_OVERRIDES[charKey];
      const existing = window.FAMILY_TRUE_SPRITES[charKey] || {};
      window.FAMILY_TRUE_SPRITES[charKey] = Object.assign({}, existing, spec);
    });
  }

  function normalizeLabelName(rawLabel) {
    return String(rawLabel || "").replace(/^👑\s*/, "").trim();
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
    if (portal === "FANNIE" && isTPMitchellLabel(cleanName)) return false;
    if (portal === "HOMESTEAD" && isUncleJamesLabel(cleanName) && !yazooReunionState.active) return false;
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
      if (!isCharacterAllowedInCurrentPortal(cleanName)) return;

      bumpFrameIfNeeded();
      const dedupeKey = cleanName.toLowerCase();
      if (dedupeKey && frameDedupe.seenKeys[dedupeKey]) return;
      if (dedupeKey) frameDedupe.seenKeys[dedupeKey] = true;

      const c = typeof window.ctx === "object" && window.ctx ? window.ctx : null;
      if (c) {
        const clipHalfW = isUncleJamesLabel(cleanName) || isTPMitchellLabel(cleanName) ? 34 : 46;
        const clipTop = y - 82;
        const clipHeight = 126;
        const now = performance.now() * 0.005;
        const namePhase = cleanName.length * 0.7;
        const isLead = cleanName.toLowerCase() === (fannieBridgeState.leaderName || "Fannie May").toLowerCase();
        const bobOffset = walking
          ? -Math.abs(Math.sin(now * 2.4 + namePhase)) * 3.2
          : Math.sin(now * 0.9 + namePhase) * 1.1;

        c.save();
        c.fillStyle = "rgba(2, 6, 23, 0.34)";
        c.beginPath();
        c.ellipse(x, y + 31, isLead ? 19 : 16, 5.5, 0, 0, Math.PI * 2);
        c.fill();

        if (isLead) {
          const leadGlow = c.createRadialGradient(x, y - 6, 4, x, y - 6, 34);
          leadGlow.addColorStop(0, "rgba(253, 224, 71, 0.26)");
          leadGlow.addColorStop(1, "transparent");
          c.fillStyle = leadGlow;
          c.beginPath();
          c.arc(x, y - 6, 34, 0, Math.PI * 2);
          c.fill();
        }

        c.beginPath();
        c.rect(x - clipHalfW, clipTop, clipHalfW * 2, clipHeight);
        c.clip();

        c.translate(x, y + bobOffset);
        if (SPRITE_SCALE_BOOST !== 1) c.scale(SPRITE_SCALE_BOOST, SPRITE_SCALE_BOOST);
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

  function drawScaledAvatar(ctx, x, y, walking, label, outfit, facing) {
    if (!ctx || typeof window.drawAfricanAmericanAvatar !== "function") return;
    window.drawAfricanAmericanAvatar(x, y, walking, label, outfit, facing);
  }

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
    yazooReunionState.leadName = sourcePortal === "CLOCK" ? "Luetta" : "Fannie May";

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
        window.setDialogue("🌳✨ Golden Tree Time-Warp Complete! " + member.story + " (+30 🪵, +30 🌾, +75 🪙, +25 📚)");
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
    renderYazooReunionBar();
  }

  function toggleYazooReunionActive() {
    yazooReunionState.active = !yazooReunionState.active;
    if (!yazooReunionState.active) yazooReunionState.leadName = "T.P. Mitchell";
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
    renderYazooReunionBar();
  }

  function injectGoldenTreeWarpButtons() {
    try {
      const fanniePanel = document.getElementById("panel-FANNIE");
      if (fanniePanel && !document.getElementById("rfl-fannie-warp-yazoo-btn")) {
        const btnRow = fanniePanel.querySelector(".flex.flex-wrap.gap-2") || fanniePanel.querySelector("[class*='flex'][class*='gap']");
        if (btnRow) {
          const warpBtn = document.createElement("button");
          warpBtn.id = "rfl-fannie-warp-yazoo-btn";
          warpBtn.type = "button";
          warpBtn.className = "bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3.5 py-1.5 rounded-xl text-xs";
          warpBtn.textContent = "🌳 Magic Button Warp → Yazoo Reunion";
          warpBtn.onclick = function () { warpToYazooFamilyReunion("FANNIE"); };
          btnRow.appendChild(warpBtn);
        }
      }

      const clockPanel = document.getElementById("panel-CLOCK");
      if (clockPanel && !document.getElementById("rfl-clock-warp-yazoo-btn")) {
        const btnRow = clockPanel.querySelector(".flex.flex-wrap.gap-2") || clockPanel.querySelector("[class*='flex'][class*='gap']");
        if (btnRow) {
          const warpBtn = document.createElement("button");
          warpBtn.id = "rfl-clock-warp-yazoo-btn";
          warpBtn.type = "button";
          warpBtn.className = "bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3.5 py-1.5 rounded-xl text-xs";
          warpBtn.textContent = "🌳 Golden Clock Warp → Yazoo Reunion";
          warpBtn.onclick = function () { warpToYazooFamilyReunion("CLOCK"); };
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
        bar.className = "bg-slate-950/90 border border-pink-500/40 rounded-xl p-2 flex flex-col gap-1.5";
        builderPanel.insertBefore(bar, builderPanel.firstChild);
      }

      const chips = YAZOO_REUNION_ROSTER.map(function (m) {
        const active = yazooReunionState.leadName === m.name;
        const cls = active
          ? "bg-amber-500 border border-amber-200 text-slate-950 font-bold px-2 py-0.5 rounded-md text-[10px]"
          : "bg-slate-800 border border-slate-600 text-slate-200 hover:bg-slate-700 font-bold px-2 py-0.5 rounded-md text-[10px]";
        const safeName = m.name.replace(/'/g, "\\'");
        return '<button type="button" onclick="window.RFLBridge.setYazooLead(\'' + safeName + '\')" class="' + cls + '">' + (active ? "👑 " : "") + m.name + "</button>";
      }).join("");

      bar.innerHTML =
        '<div class="flex flex-wrap justify-between items-center gap-1.5">' +
        '<span class="font-bold text-pink-300 text-[11px]">🎉 YAZOO CITY FAMILY REUNION &amp; ERA PORTAL</span>' +
        '<div class="flex gap-1.5 flex-wrap">' +
        '<button type="button" id="rfl-toggle-reunion-btn" class="' +
        (yazooReunionState.active ? "bg-pink-600 text-white border border-pink-300" : "bg-slate-800 text-pink-200 border border-pink-500/40") +
        ' font-bold px-2.5 py-1 rounded-lg text-[10px]">' +
        (yazooReunionState.active ? "🎉 Family Reunion: ON" : "🎉 Start Family Reunion") +
        "</button>" +
        '<button type="button" id="rfl-toggle-modern-btn" class="' +
        (yazooReunionState.modernEra ? "bg-sky-600 text-white border border-sky-300" : "bg-slate-800 text-sky-200 border border-sky-500/40") +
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
          if (typeof window.game !== "object" || !window.game || typeof window.ctx !== "object" || !window.ctx) {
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

            if (yazooReunionState.active && (window.game.state === "OVERWORLD" || window.game.state === "FARM")) {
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
                if (entry.type === "clock" && typeof window.goldenClockSheet === "object" && window.goldenClockSheet) {
                  window.goldenClockSheet.drawSisterSprite(c, entry.sisterKey, "idle", spot.x, spot.y + 26, false, false, SPRITE_SCALE_BOOST);
                } else {
                  drawScaledAvatar(c, spot.x, spot.y, false, spot.name, entry.outfit, 1);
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
      setTimeout(function () { clearInterval(iv); }, 8000);
    }
  }

  function getFannieRosterEntry(charName) {
    const cleanName = String(charName || "").trim();
    if (!cleanName || isTPMitchellLabel(cleanName)) return FANNIE_FULL_ROSTER[0];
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
        window.fannieState.activeBrothers = [entry.name].concat(window.fannieState.activeBrothers.slice(0, 2));
        window.fannieState.brotherOutfits = [entry.outfit].concat(window.fannieState.brotherOutfits || ["#2563eb", "#059669"]);
      }

      window.fannieState.dialogue = entry.line;
      const dlgBox = document.getElementById("fannie-dialogue-box");
      if (dlgBox) dlgBox.innerText = entry.line;
    }

    if (speakChoice !== false && typeof window.sayVoice === "function") {
      try { window.sayVoice(entry.name + " selected to lead!"); } catch (e) {}
    }

    renderFannieLeadBar();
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
        bar.className = "flex items-center justify-between gap-1.5 bg-slate-950/90 border border-pink-500/35 rounded-lg p-1.5 flex-wrap";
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
        return '<button type="button" onclick="window.RFLBridge.setFannieLeader(\'' + safeArg + '\')" class="' + cls + '">' + (isSelected ? "👑 " : "") + member.name + "</button>";
      }).join("");

      bar.innerHTML =
        '<span class="text-[10px] font-bold text-pink-300 px-1">🧍 Lead Avatar:</span>' +
        '<div class="flex gap-1 flex-wrap items-center">' +
        buttonsHtml +
        '<button type="button" id="rfl-fannie-solo-btn" class="bg-purple-900 hover:bg-purple-800 border border-purple-400/50 text-purple-100 font-bold px-2 py-1 rounded-lg text-[10px] transition-all">' +
        (fannieBridgeState.soloControl ? "🧍 Control: Independent" : "👯 Control: Group Follow") +
        "</button>" +
        "</div>";

      const soloBtn = document.getElementById("rfl-fannie-solo-btn");
      if (soloBtn) soloBtn.onclick = toggleFannieLeadMode;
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
      injectSlickBanterIntoWalkieBox("Wakan (Trench): 'Three rigs down—small Syndicate subs swarming in! Clear 'em before the next rig wave!'");
    } else if (next === "rigs_2") {
      injectSlickBanterIntoWalkieBox("Marcus Prime (313): 'Three more heavy rigs incoming in the trench, cousin—lock torpedoes!'");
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
    banner._hideTimer = setTimeout(function () { banner.style.opacity = "0"; }, 4600);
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
    banner._hideTimer = setTimeout(function () { banner.style.opacity = "0"; }, 4800);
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
    if (chosen && chosen.banter) injectSlickBanterIntoWalkieBox(chosen.banter);
    return chosen;
  }

  function drawSyndicateBossCraft(ctx, sector, bossIdOrObj, x, y, width, height) {
    if (!ctx) return false;
    const sec = sector || "detroit";
    const list = OUROBOROS_SYNDICATE_BOSSES[sec] || OUROBOROS_SYNDICATE_BOSSES.detroit;
    let boss = null;
    if (bossIdOrObj && typeof bossIdOrObj === "object") boss = bossIdOrObj;
    else if (typeof bossIdOrObj === "string") boss = list.find(function (b) { return b.id === bossIdOrObj; }) || getActiveSyndicateBoss(sec);
    else boss = getActiveSyndicateBoss(sec);

    const w = Math.min(54, Math.max(34, width || 42));
    const h = Math.min(72, Math.max(52, height || 62));
    const pulse = 0.72 + 0.28 * Math.sin(Date.now() * 0.008);

    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    ctx.fillStyle = boss.hull || "#1e1b4b";
    ctx.strokeStyle = boss.trim || "#f87171";
    ctx.lineWidth = 2.2;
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

    ctx.fillStyle = boss.trim || "#ef4444";
    ctx.fillRect(x - w * 0.54, y - h * 0.08, w * 0.12, h * 0.34);
    ctx.fillRect(x + w * 0.42, y - h * 0.08, w * 0.12, h * 0.34);

    ctx.fillStyle = "#090d16";
    ctx.strokeStyle = boss.core || "#fde047";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.22, y - h * 0.26);
    ctx.lineTo(x + w * 0.22, y - h * 0.26);
    ctx.lineTo(x + w * 0.14, y - h * 0.08);
    ctx.lineTo(x - w * 0.14, y - h * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const coreGlow = ctx.createRadialGradient(x, y + h * 0.14, 1, x, y + h * 0.14, w * 0.28);
    coreGlow.addColorStop(0, boss.core || "#fde047");
    coreGlow.addColorStop(1, "transparent");
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(x, y + h * 0.14, w * 0.28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = boss.core || "#fde047";
    ctx.beginPath();
    ctx.arc(x, y + h * 0.14, w * 0.11 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = boss.trim || "#f97316";
    ctx.fillRect(x - w * 0.26, y + h * 0.47, w * 0.14, h * 0.12 * pulse);
    ctx.fillRect(x + w * 0.12, y + h * 0.47, w * 0.14, h * 0.12 * pulse);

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
    if (now - marcusShieldState.lastShieldClickAt < 250) {
      return { sector: "detroit", activeUntil: marcusShieldState.activeUntil, debounced: true };
    }
    marcusShieldState.lastShieldClickAt = now;
    const up = loadUpgrades();
    const tier = Math.min(6, Math.max(1, up.detroitTier || 1));
    const dur = typeof customDurationMs === "number" ? customDurationMs : 3200 + tier * 350;
    marcusShieldState.activeUntil = Math.max(marcusShieldState.activeUntil, now + dur);
    marcusShieldState.shockwaveStartedAt = now;
    if (window.RFLGameTweaks && typeof window.RFLGameTweaks.handleKineticShieldButton === "function") {
      window.RFLGameTweaks.handleKineticShieldButton();
    }
    return { sector: "detroit", tier: tier, activeUntil: marcusShieldState.activeUntil };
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
    const domeRx = Math.max(drawW, drawH) * (0.64 + t * 0.025);
    const domeRy = Math.max(drawW, drawH) * (0.60 + t * 0.025);

    ctx.save();
    if (active) {
      ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
      ctx.beginPath();
      ctx.ellipse(x, y, domeRx, domeRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(125, 211, 252, 0.85)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(x, y, domeRx, domeRy, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (waveActive) {
      const progress = waveElapsed / marcusShieldState.shockwaveDurationMs;
      const waveR = domeRx * (1 + progress * 1.4);
      ctx.strokeStyle = "rgba(251, 191, 36, " + (1 - progress).toFixed(2) + ")";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, waveR, 0, Math.PI * 2);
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
          label.indexOf("3-ship surge") !== -1 ||
          label.indexOf("companion surge") !== -1 ||
          label.indexOf("matriarch surge") !== -1 ||
          label.indexOf("bloodline beam") !== -1 ||
          label.indexOf("women") !== -1
        ) {
          if (!isBrawlerPageContext()) triggerFleet3ShipSurge();
        }
        if (label.indexOf("bank left") !== -1) nudgeFleetShipPosition(-0.085);
        if (label.indexOf("bank right") !== -1) nudgeFleetShipPosition(0.085);
        if (label.indexOf("trinity surge") !== -1 || label.indexOf("lion war") !== -1 || label.indexOf("intensify") !== -1) {
          if (isBrawlerPageContext()) triggerTrinityVortexSurge();
          else triggerFleet3ShipSurge();
        }
        if (label.indexOf("juracán vortex") !== -1 || label.indexOf("juracan vortex") !== -1) {
          triggerJuracanVortexBuildup(1600);
        }
        if ((label.indexOf("shockwave") !== -1 || label.indexOf("shield") !== -1) && !target.dataset.rflTweaksHandled) {
          triggerMarcusShield();
        }
        if (label.indexOf("aegis") !== -1) {
          marcusShieldState.aegisUntil = Math.max(marcusShieldState.aegisUntil, Date.now() + 3600);
        }
        if (label.indexOf("turbo") !== -1 || label.indexOf("boost") !== -1) {
          triggerTurboBoost(1600);
        }
        if (label.indexOf("torpedo") !== -1 || label.indexOf("sonar") !== -1) {
          marcusShieldState.sonarPulseUntil = Math.max(marcusShieldState.sonarPulseUntil, Date.now() + 1800);
        }
      },
      true
    );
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
        if (attemptIdx < candidates.length) img.src = candidates[attemptIdx];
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
      return Object.assign({}, DEFAULT_UPGRADES, parsed, {
        unlockedParts: Array.isArray(parsed.unlockedParts) ? parsed.unlockedParts.slice() : DEFAULT_UPGRADES.unlockedParts.slice(),
        characterPowerLevels: Object.assign({}, DEFAULT_UPGRADES.characterPowerLevels, parsed.characterPowerLevels || {}),
        customSkins: Object.assign({}, DEFAULT_UPGRADES.customSkins, parsed.customSkins || {}),
        customFighter: Object.assign({}, DEFAULT_UPGRADES.customFighter, parsed.customFighter || {}),
        streaks: Object.assign({}, DEFAULT_UPGRADES.streaks, parsed.streaks || {})
      });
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
        window.dispatchEvent(new CustomEvent("rfl:forgeUpdated", { detail: { upgrades: upgrades } }));
      } catch (evtErr) {}
    } catch (e) {}
  }

  function syncBridgeWallet(deltaHubPts, deltaOre, deltaLegacyPts) {
    try {
      const state = loadSaveState();
      const wallet = loadWalletState();

      let legacyScore = typeof state.points === "number" ? state.points : typeof wallet.legacyScore === "number" ? wallet.legacyScore : 0;
      let hubPoints = typeof state.hubPoints === "number" ? state.hubPoints : typeof wallet.hubPoints === "number" ? wallet.hubPoints : 0;
      let larimarOre = typeof state.larimarOre === "number" ? state.larimarOre : typeof wallet.larimarOre === "number" ? wallet.larimarOre : 0;

      if (typeof deltaLegacyPts === "number" && deltaLegacyPts !== 0) legacyScore = Math.max(0, legacyScore + deltaLegacyPts);
      if (typeof deltaHubPts === "number" && deltaHubPts !== 0) hubPoints = Math.max(0, hubPoints + deltaHubPts);
      if (typeof deltaOre === "number" && deltaOre !== 0) larimarOre = Math.max(0, larimarOre + deltaOre);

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
    const targetAnchor = document.querySelector(".rfl-up-stats") || document.querySelector("header") || document.body.firstElementChild;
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
        window.parent.postMessage({ source: "rfl-bridge", type: "NAVIGATE_HUB", route: routeKey, view: cfg.view, url: cfg.url }, "*");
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

  function drawCraft(ctx, sector, x, y, width, height, overrideTier) {
    if (!ctx || !SPRITE_ATLAS[sector]) return false;
    const upgrades = loadUpgrades();
    const tierKey = sector === "detroit" ? upgrades.detroitTier : sector === "wakan" ? upgrades.wakanTier : upgrades.fleetTier;
    const tier = Math.min(6, Math.max(1, overrideTier || tierKey || 1));
    const customImg = CUSTOM_SPRITES[sector];
    const hasCustom = customImg && customImg.complete && customImg.naturalWidth > 0;
    const drawW = width || 68;
    const drawH = height || 68;

    if (hasCustom) {
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(customImg, x - drawW / 2, y - drawH / 2, drawW, drawH);
      ctx.restore();
      if (sector === "detroit") drawMarcusShieldDome(ctx, x, y, drawW, drawH, tier);
      return true;
    }
    return false;
  }

  SPRITE_ATLAS.drawCraft = drawCraft;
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

    function wrapWT() {
      if (!window.RFLWalkieTalkie || typeof window.RFLWalkieTalkie.transmit !== "function") return false;
      if (window.RFLWalkieTalkie._rflBridgePaced) return true;

      const origTransmit = window.RFLWalkieTalkie.transmit;
      window.RFLWalkieTalkie.transmit = function (sector, mood, speakNow) {
        const now = Date.now();
        if (!speakNow) {
          if (mood === "chatter" && now - lastAutoAt < 45000) return;
          if (mood === "lowHull" && now - lastLowHullAt < 50000) return;
          if (mood === "chatter") {
            lastAutoAt = now;
            getNextCousinJokeLine();
          }
          if (mood === "lowHull") {
            lastLowHullAt = now;
            injectSlickBanterIntoWalkieBox("Wakan (Trench): 'Haha, hull's taking heat, cousin—stay out of danger! We got your back.'");
          }
        } else {
          getNextCousinJokeLine();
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

    ctx.save();
    ctx.fillStyle = pal.primary;
    ctx.strokeStyle = pal.trim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - w * 0.22, y + h * 0.28 + pulse * 0.4, w * 0.44, h * 0.34, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = pal.glow;
    ctx.beginPath();
    ctx.arc(cx, y + h * 0.16 + pulse * 0.5, w * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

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
    });
  }

  function applyBrawlerLayoutPolish() {
    if (!document.getElementById("rfl-global-fab-safe-style")) {
      const globalStyle = document.createElement("style");
      globalStyle.id = "rfl-global-fab-safe-style";
      globalStyle.textContent = "#rfl-bridge-fab{top:6px !important;right:8px !important;bottom:auto !important;padding:4px 8px !important;font-size:8.5px !important;opacity:0.94}";
      document.head.appendChild(globalStyle);
    }
    if (!isBrawlerPageContext() || document.getElementById("rfl-brawler-layout-style")) return;
    removeFleetSurgeOverlayIfAny();
    const s = document.createElement("style");
    s.id = "rfl-brawler-layout-style";
    s.textContent = "html,body{height:auto !important;min-height:100% !important;overflow-y:auto !important;padding-bottom:calc(96px + env(safe-area-inset-bottom, 20px)) !important}";
    document.head.appendChild(s);
  }

  function mountBrawlerFighterBar() {
    if (!isBrawlerPageContext() || document.getElementById("rfl-brawler-fighter-bar")) return;
    const canvas = document.querySelector("canvas");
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
      left.innerHTML = !unlocked
        ? '<div style="color:#fbbf24">2D Brawler Custom Slot Locked</div><div style="color:#94a3b8;font-size:10px">Build & level up in ⚡ NEXUS & FORGE, then unlock for 15K PTS + 500T Ore.</div>'
        : '<div style="color:#fbbf24">' + cf.name + " (" + cf.faction + " • Lv." + lv + "/5 " + rankTitle + ") • " + (active ? "DEPLOYED" : "STANDBY") + '</div><div style="color:#38bdf8;font-size:10px">' + (cf.powerStack || "") + " (" + getPowerMultiplier(lv) + "x PWR)</div>";

      const rightBtn = document.createElement("button");
      rightBtn.type = "button";
      rightBtn.style.cssText = "background:#f59e0b;color:#090d16;border:none;border-radius:7px;padding:6px 9px;font:800 10px/1 system-ui,sans-serif;cursor:pointer;white-space:nowrap";
      if (!unlocked) {
        rightBtn.textContent = "UNLOCK (15K+500T)";
        rightBtn.onclick = function () { deployCustomFighterToBrawler(); refreshBar(); };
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

  function getCraftTierCost(sector, curTier) {
    if (sector === "detroit") {
      const costs = { 1: { pts: 10000, ore: 0 }, 2: { pts: 25000, ore: 1200 }, 3: { pts: 45000, ore: 2500 }, 4: { pts: 70000, ore: 4000 }, 5: { pts: 100000, ore: 6000 } };
      return costs[curTier] || { pts: 120000, ore: 8000 };
    }
    if (sector === "wakan") {
      const costs = { 1: { pts: 20000, ore: 500 }, 2: { pts: 40000, ore: 2000 }, 3: { pts: 65000, ore: 3500 }, 4: { pts: 95000, ore: 5000 }, 5: { pts: 130000, ore: 7500 } };
      return costs[curTier] || { pts: 160000, ore: 10000 };
    }
    const costs = { 1: { pts: 35000, ore: 1000 }, 2: { pts: 75000, ore: 3000 }, 3: { pts: 110000, ore: 5000 }, 4: { pts: 150000, ore: 7500 }, 5: { pts: 200000, ore: 10000 } };
    return costs[curTier] || { pts: 250000, ore: 12500 };
  }

  function injectUpgradeShopUI() {
    if (document.getElementById("rfl-bridge-upgrade-root")) return;

    const style = document.createElement("style");
    style.textContent = [
      "#rfl-bridge-fab{position:fixed;top:6px;right:8px;bottom:auto;z-index:9998;background:linear-gradient(135deg,#0f172a,#1e1b4b);color:#fbbf24;border:1.5px solid #f59e0b;border-radius:999px;padding:4px 8px;font:800 8.5px/1 system-ui,-apple-system,sans-serif;letter-spacing:.4px;box-shadow:0 3px 12px rgba(0,0,0,.65);cursor:pointer;display:flex;align-items:center;gap:4px}",
      "#rfl-bridge-modal{position:fixed;inset:0;z-index:9999;background:rgba(2,6,23,.88);display:none;align-items:center;justify-content:center;padding:12px}",
      "#rfl-bridge-panel{width:100%;max-width:460px;max-height:88vh;overflow-y:auto;background:#0b1120;border:1.5px solid #f59e0b;border-radius:14px;padding:14px;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif}",
      ".rfl-up-head{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;padding-bottom:8px;margin-bottom:10px}",
      ".rfl-tabs{display:flex;gap:6px;margin-bottom:10px}",
      ".rfl-tab{flex:1;padding:7px 8px;border-radius:8px;border:1px solid #334155;background:#111827;color:#cbd5e1;font:800 10px/1.1 system-ui,sans-serif;cursor:pointer;text-transform:uppercase}",
      ".rfl-tab.active{background:#f59e0b;color:#090d16;border-color:#fbbf24}",
      ".rfl-up-stats{display:flex;gap:8px;flex-wrap:wrap;font-size:11px;font-weight:700;color:#38bdf8;background:#0f172a;padding:7px 10px;border-radius:8px;margin-bottom:10px}",
      ".rfl-up-card{background:#111827;border:1px solid #334155;border-radius:10px;padding:9px 10px;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;gap:10px}",
      ".rfl-up-btn{background:linear-gradient(180deg,#f59e0b,#b45309);color:#000;border:none;border-radius:7px;padding:6px 10px;font:800 10px/1.2 system-ui,sans-serif;cursor:pointer;white-space:nowrap}",
      ".rfl-up-btn.alt{background:#1e293b;color:#fbbf24;border:1px solid #f59e0b}",
      ".rfl-up-btn.pwr{background:linear-gradient(180deg,#38bdf8,#0284c7);color:#020617}",
      ".rfl-up-btn:disabled{background:#1e293b;color:#64748b;border-color:#334155;cursor:default}",
      ".rfl-forge-box{background:#111827;border:1px solid #334155;border-radius:10px;padding:10px;margin-bottom:10px}",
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
        { key: "detroitTier", sector: "detroit", title: "Marcus Prime '313 Interceptor", sub: "Tier " + up.detroitTier + "/6 • True Helix Interceptor Active", cur: up.detroitTier, max: 6, ptsCost: cDetroit.pts, oreCost: cDetroit.ore },
        { key: "wakanTier", sector: "wakan", title: "Wakan Sub • Trench Rig", sub: "Tier " + up.wakanTier + "/6 • True Helix Sub Active", cur: up.wakanTier, max: 6, ptsCost: cWakan.pts, oreCost: cWakan.ore },
        { key: "fleetTier", sector: "fleet", title: "Vanguard Starfleet Wing", sub: "Tier " + up.fleetTier + "/6 • True Helix Flagship Active", cur: up.fleetTier, max: 6, ptsCost: cFleet.pts, oreCost: cFleet.ore },
        { key: "nanobotSlots", sector: null, title: "Repair Nanobot Capacity", sub: "Active emergency hull charges: " + up.nanobotSlots + " / 5", cur: up.nanobotSlots, max: 5, ptsCost: 15000, oreCost: 800 },
        { key: "trinitySpeed", sector: null, title: "Trinity & Women's 3-Ship Surge Calibration", sub: "Convergence charge multiplier: Level " + up.trinitySpeed + " / 3", cur: up.trinitySpeed, max: 3, ptsCost: 30000, oreCost: 1500 }
      ];

      items.forEach(function (item) {
        const maxed = item.cur >= item.max;
        const canAfford = bal.hubPoints >= item.ptsCost && bal.larimarOre >= item.oreCost;
        const row = document.createElement("div");
        row.className = "rfl-up-card";
        row.innerHTML =
          '<div style="flex:1"><div style="font-size:12px;font-weight:800;color:#f8fafc">' + item.title + '</div><div style="font-size:10px;color:#94a3b8;margin-top:2px">' + item.sub + "</div></div>";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rfl-up-btn";
        if (maxed) {
          btn.textContent = "MAX 6/6";
          btn.disabled = true;
        } else {
          btn.textContent = Math.round(item.ptsCost / 1000) + "K PTS" + (item.oreCost > 0 ? " + " + item.oreCost + "T" : "");
          btn.disabled = !canAfford;
          btn.onclick = function () {
            if (!spendHubAndOre(item.ptsCost, item.oreCost)) return;
            const nextUp = loadUpgrades();
            const prevTier = nextUp[item.key] || 1;
            const nextTier = Math.min(item.max, prevTier + 1);
            nextUp[item.key] = nextTier;
            saveUpgrades(nextUp);
            if (item.sector && prevTier < 2 && nextTier >= 2) showTrueSpriteUnlockBanner(item.sector, nextTier);
            renderShop();
          };
        }
        row.appendChild(btn);
        bodyEl.appendChild(row);
      });
    }

    function renderSkinsTab(bodyEl, bal, up) {
      const preset = ROSTER_PRESETS.find(function (p) { return p.id === selectedRosterId; }) || ROSTER_PRESETS[0];
      const existingSkin = up.customSkins[preset.id] || { suitId: "tactical_striker", auraId: "none", paletteKey: "electric_violet" };
      const curPowerLv = getCharacterPowerLevel(preset.id);
      const nextPwrCost = getPowerLevelCost(curPowerLv);
      const rankTitle = POWER_RANK_TITLES[curPowerLv] || "Initiate";

      const box = document.createElement("div");
      box.className = "rfl-forge-box";
      box.innerHTML =
        '<div style="font-size:12px;font-weight:800;color:#fbbf24">' + preset.name + " (" + preset.faction + ")</div>" +
        '<div style="font-size:10px;color:#38bdf8;margin-top:2px">Lv.' + curPowerLv + "/5 • " + rankTitle + " (" + getPowerMultiplier(curPowerLv) + "x PWR)</div>";

      const heroSelect = document.createElement("select");
      heroSelect.className = "rfl-select";
      heroSelect.style.marginTop = "8px";
      ROSTER_PRESETS.forEach(function (r) {
        const opt = document.createElement("option");
        opt.value = r.id;
        opt.textContent = r.name + " [" + r.faction + " • Lv." + getCharacterPowerLevel(r.id) + "/5]";
        if (r.id === preset.id) opt.selected = true;
        heroSelect.appendChild(opt);
      });
      heroSelect.onchange = function () { selectedRosterId = heroSelect.value; renderShop(); };
      box.appendChild(heroSelect);

      const palLbl = document.createElement("span");
      palLbl.className = "rfl-field-lbl";
      palLbl.textContent = "Color Palette";
      box.appendChild(palLbl);

      const palSel = document.createElement("select");
      palSel.className = "rfl-select";
      Object.keys(PALETTES).forEach(function (pk) {
        const opt = document.createElement("option");
        opt.value = pk;
        opt.textContent = PALETTES[pk].label;
        if (pk === existingSkin.paletteKey) opt.selected = true;
        palSel.appendChild(opt);
      });
      box.appendChild(palSel);

      const suitLbl = document.createElement("span");
      suitLbl.className = "rfl-field-lbl";
      suitLbl.textContent = "Suit Style";
      box.appendChild(suitLbl);

      const suitSel = document.createElement("select");
      suitSel.className = "rfl-select";
      SUIT_STYLES.forEach(function (s) {
        const opt = document.createElement("option");
        opt.value = s.id;
        opt.textContent = s.label + (s.costPts > 0 ? " (" + Math.round(s.costPts / 1000) + "K+" + s.costOre + "T)" : " (Free)");
        if (s.id === existingSkin.suitId) opt.selected = true;
        suitSel.appendChild(opt);
      });
      box.appendChild(suitSel);

      const auraLbl = document.createElement("span");
      auraLbl.className = "rfl-field-lbl";
      auraLbl.textContent = "Aura Effect";
      box.appendChild(auraLbl);

      const auraSel = document.createElement("select");
      auraSel.className = "rfl-select";
      AURA_STYLES.forEach(function (a) {
        const opt = document.createElement("option");
        opt.value = a.id;
        opt.textContent = a.label + (a.costPts > 0 ? " (" + Math.round(a.costPts / 1000) + "K+" + a.costOre + "T)" : " (Free)");
        if (a.id === existingSkin.auraId) opt.selected = true;
        auraSel.appendChild(opt);
      });
      box.appendChild(auraSel);

      const applySkinBtn = document.createElement("button");
      applySkinBtn.type = "button";
      applySkinBtn.className = "rfl-up-btn alt";
      applySkinBtn.style.marginTop = "8px";
      applySkinBtn.style.width = "100%";
      applySkinBtn.textContent = "SAVE SKIN LOADOUT";
      applySkinBtn.onclick = function () {
        const nextUp = loadUpgrades();
        nextUp.customSkins[preset.id] = {
          paletteKey: palSel.value,
          suitId: suitSel.value,
          auraId: auraSel.value
        };
        saveUpgrades(nextUp);
        renderShop();
      };
      box.appendChild(applySkinBtn);

      const pwrBtn = document.createElement("button");
      pwrBtn.type = "button";
      pwrBtn.className = "rfl-up-btn pwr";
      pwrBtn.style.marginTop = "8px";
      pwrBtn.style.width = "100%";
      if (curPowerLv >= 5) {
        pwrBtn.textContent = "MAX POWER LV.5";
        pwrBtn.disabled = true;
      } else {
        pwrBtn.textContent = "UPGRADE POWER (" + Math.round(nextPwrCost.pts / 1000) + "K+" + nextPwrCost.ore + "T)";
        pwrBtn.disabled = bal.hubPoints < nextPwrCost.pts || bal.larimarOre < nextPwrCost.ore;
        pwrBtn.onclick = function () {
          if (!spendHubAndOre(nextPwrCost.pts, nextPwrCost.ore)) return;
          const nextUp = loadUpgrades();
          nextUp.characterPowerLevels[preset.id] = Math.min(5, curPowerLv + 1);
          saveUpgrades(nextUp);
          renderShop();
        };
      }
      box.appendChild(pwrBtn);
      bodyEl.appendChild(box);
    }

    function renderCustomFighterTab(bodyEl, bal, up) {
      const cf = Object.assign({}, DEFAULT_UPGRADES.customFighter, up.customFighter || {});
      const unlockedForBrawler = isBrawlerUnlockedForFighter(cf);
      const activeForBrawler = isBrawlerActiveForFighter(cf);
      const canAffordDeploy = bal.hubPoints >= BRAWLER_DEPLOY_COST_PTS && bal.larimarOre >= BRAWLER_DEPLOY_COST_ORE;

      const box = document.createElement("div");
      box.className = "rfl-forge-box";

      const nameLbl = document.createElement("span");
      nameLbl.className = "rfl-field-lbl";
      nameLbl.textContent = "Fighter Name";
      box.appendChild(nameLbl);

      const nameInput = document.createElement("input");
      nameInput.className = "rfl-input";
      nameInput.value = cf.name || "Sovereign Custom";
      box.appendChild(nameInput);

      const palLbl = document.createElement("span");
      palLbl.className = "rfl-field-lbl";
      palLbl.textContent = "Color Palette";
      box.appendChild(palLbl);

      const palSel = document.createElement("select");
      palSel.className = "rfl-select";
      Object.keys(PALETTES).forEach(function (pk) {
        const opt = document.createElement("option");
        opt.value = pk;
        opt.textContent = PALETTES[pk].label;
        if (pk === cf.paletteKey) opt.selected = true;
        palSel.appendChild(opt);
      });
      box.appendChild(palSel);

      const pwrLbl = document.createElement("span");
      pwrLbl.className = "rfl-field-lbl";
      pwrLbl.textContent = "Power Stack";
      box.appendChild(pwrLbl);

      const pwrSel = document.createElement("select");
      pwrSel.className = "rfl-select";
      POWER_STACKS.forEach(function (ps) {
        const opt = document.createElement("option");
        opt.value = ps;
        opt.textContent = ps;
        if (ps === cf.powerStack) opt.selected = true;
        pwrSel.appendChild(opt);
      });
      box.appendChild(pwrSel);

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "rfl-up-btn";
      saveBtn.style.marginTop = "8px";
      saveBtn.style.width = "100%";
      saveBtn.textContent = "SAVE FORGED FIGHTER";
      saveBtn.onclick = function () {
        const nextUp = loadUpgrades();
        nextUp.customFighter = Object.assign({}, DEFAULT_UPGRADES.customFighter, nextUp.customFighter || {}, {
          enabled: true,
          name: (nameInput.value || "Sovereign Custom").trim(),
          paletteKey: palSel.value,
          powerStack: pwrSel.value,
          updatedAt: Date.now()
        });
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
        deployBtn.textContent = activeForBrawler ? "2D BRAWLER DEPLOYED • TAP FOR STANDBY" : "2D BRAWLER UNLOCKED • TAP TO DEPLOY";
      }
      deployBtn.onclick = function () {
        deployCustomFighterToBrawler();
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
        "<span>💎 Spendable Marrow PTS: <strong>" + bal.hubPoints.toLocaleString() + "</strong></span>" +
        "<span>• 🪨 Larimar Ore: <strong>" + bal.larimarOre.toLocaleString() + "T</strong></span>" +
        "<span>• 🏆 Career Legacy: <strong>" + bal.legacyScore.toLocaleString() + "</strong></span>";

      document.getElementById("rfl-tab-tiers").classList.toggle("active", activeTab === "tiers");
      document.getElementById("rfl-tab-skins").classList.toggle("active", activeTab === "skins");
      document.getElementById("rfl-tab-custom").classList.toggle("active", activeTab === "custom");

      bodyEl.innerHTML = "";
      if (activeTab === "tiers") renderTiersTab(bodyEl, bal, up);
      else if (activeTab === "skins") renderSkinsTab(bodyEl, bal, up);
      else renderCustomFighterTab(bodyEl, bal, up);
    }

    document.getElementById("rfl-tab-tiers").onclick = function () { activeTab = "tiers"; renderShop(); };
    document.getElementById("rfl-tab-skins").onclick = function () { activeTab = "skins"; renderShop(); };
    document.getElementById("rfl-tab-custom").onclick = function () { activeTab = "custom"; renderShop(); };
    document.getElementById("rfl-bridge-fab").onclick = function () { renderShop(); document.getElementById("rfl-bridge-modal").style.display = "flex"; };
    document.getElementById("rfl-bridge-close").onclick = function () { document.getElementById("rfl-bridge-modal").style.display = "none"; };
  }

  function bootBridgeEnhancements() {
    syncBridgeWallet(0, 0, 0);
    syncFamilyTrueSpritesConfig();
    installAvatarDrawInterceptor();
    installGoldenClockSpriteHook();
    installFannieLeadAvatarBridge();
    installUnifiedPortalCanvasGuard();
    mountBrawlerFighterBar();
    injectUpgradeShopUI();
    injectPointsClarityBar();
    applyBrawlerLayoutPolish();
    installBridgeWalkieTalkieGuard();
    installDetroitAndShieldListeners();
    renderSectorTacticalOverlay();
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
    version: "3.42.0",
    tweaks: window.RFLGameTweaks || null,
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
    getPowerMultiplier: function (characterId) { return getPowerMultiplier(getCharacterPowerLevel(characterId)); },
    getPowerRankTitle: function (characterId) { return POWER_RANK_TITLES[getCharacterPowerLevel(characterId)] || "Initiate"; },
    getCustomFighter: function () { return loadUpgrades().customFighter; },
    getCustomSkin: function (characterId) { return loadUpgrades().customSkins[characterId] || null; },
    isBrawlerUnlocked: function () { return isBrawlerUnlockedForFighter(loadUpgrades().customFighter); },
    deployToBrawler: deployCustomFighterToBrawler,
    liftGround: liftBrawlerGround,
    drawBrawlerFighter: drawBrawlerFighter,
    mountBrawlerHook: mountBrawlerFighterBar,
    renderFighterPortrait: renderFighterPortraitCanvas,
    triggerShield: triggerMarcusShield,
    triggerTurbo: triggerTurboBoost,
    triggerFleetSurge: triggerFleet3ShipSurge,
    triggerWomensTrinitySurge: triggerFleet3ShipSurge,
    nudgeFleetShip: nudgeFleetShipPosition,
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
    getFannieLeader: function () { return fannieBridgeState.leaderName; },
    refreshFannieLeaderBar: renderFannieLeadBar,
    warpToYazooReunion: warpToYazooFamilyReunion,
    setYazooLead: setYazooReunionLead,
    toggleYazooReunion: toggleYazooReunionActive,
    toggleYazooModernEra: toggleYazooModernEra,
    getGoldenClockSpriteSheet: function () { initGoldenClockSprites(); return goldenClockState.cleanedCanvas || goldenClockState.rawImg; },
    isGoldenClockSpriteReady: function () { return goldenClockState.ready; },
    drawGoldenClockSprite: drawGoldenClockSprite,
    drawGoldenClockSister: drawGoldenClockSister,
    triggerGoldenClockPose: triggerGoldenClockPose,
    nudgeGoldenClockSister: nudgeGoldenClockSister,
    refreshGoldenClockSprites: renderGoldenClockRosterOverlay,
    sprites: SPRITE_ATLAS,
    drawCraft: drawCraft
  };

  // --- LOADER SNIPPET 1: GAME TWEAK BRIDGE (rfl-game-tweaks.js v4.9.19) ---
  (function loadRFLGameTweaks() {
    if (document.getElementById("rfl-game-tweaks-script")) return;
    const s = document.createElement("script");
    s.id = "rfl-game-tweaks-script";
    s.src = getRootPrefix() + "rfl-game-tweaks.js?v=4.9.19";
    s.defer = true;
    s.onload = function () {
      if (window.RFLGameTweaks && window.RFLBridge) {
        window.RFLBridge.tweaks = window.RFLGameTweaks;
      }
    };
    s.onerror = function () {
      if (s.src.indexOf("../") !== -1) {
        s.src = "./rfl-game-tweaks.js?v=4.9.19";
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
