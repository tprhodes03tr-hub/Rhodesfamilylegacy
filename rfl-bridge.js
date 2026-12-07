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

  const TP_JAMES_SHEET_FILE = "1796254253193.png";
  const TP_JAMES_SHEET_FALLBACK = "1796254253193.jpg";
  const FAMILY_SHEET_OVERRIDES = {
    "T.P. Mitchell": { file: TP_JAMES_SHEET_FILE, fallbackFile: TP_JAMES_SHEET_FALLBACK, rows: 2, cols: 4, row: 0, idleCol: 0, walkCols: [1, 2], specialCol: 3, padXRatio: 0.095, padYRatio: 0.035 },
    "James": { file: TP_JAMES_SHEET_FILE, fallbackFile: TP_JAMES_SHEET_FALLBACK, rows: 2, cols: 4, row: 1, idleCol: 0, walkCols: [1, 2], specialCol: 3, padXRatio: 0.095, padYRatio: 0.035 },
    "Fannie May": { file: "1796253778518.jpg", fallbackFile: "1796253778518.png", rows: 3, cols: 3, row: 0, idleCol: 0, walkCols: [1, 2], specialCol: 1, padXRatio: 0.06, padYRatio: 0.02 },
    "Aaron": { file: "1796253806427.jpg", fallbackFile: "1796253806427.png", rows: 3, cols: 3, row: 0, idleCol: 0, walkCols: [1, 2], specialCol: 1, padXRatio: 0.06, padYRatio: 0.02 },
    "Johnny": { file: "1796253824199.jpg", fallbackFile: "1796253824199.png", rows: 3, cols: 4, row: 0, idleCol: 0, walkCols: [1, 2], specialCol: 2, padXRatio: 0.06, padYRatio: 0.02 },
    "Little Bit": { file: "1796253840432.jpg", fallbackFile: "1796253840432.png", rows: 3, cols: 3, row: 0, idleCol: 0, walkCols: [1, 2], specialCol: 1, padXRatio: 0.06, padYRatio: 0.02 }
  };

  const FANNIE_FULL_ROSTER = [
    { name: "Fannie May", outfit: "#db2777", role: "Lead Explorer", line: "Fannie May: 'Stay sharp, brothers—together we keep the Mitchell & Wright trail strong!'" },
    { name: "Aaron", outfit: "#2563eb", role: "Keeper of Maps", line: "Uncle Aaron: 'I've got the landmarks mapped out, sister—let's gather these supplies steady and true!'" },
    { name: "James", outfit: "#059669", role: "Big Brother & Builder", line: "Uncle James: 'I'll take the lead on the trail and help you carry the heavy timber, Fannie May!'" },
    { name: "Johnny", outfit: "#d97706", role: "Swift Scout", line: "Uncle Johnny: 'I'll scout ahead along the creek and gather every bundle for the homestead!'" },
    { name: "William", outfit: "#7c3aed", role: "Steady Trail Brother", line: "Uncle William: 'Right behind you, sister—when family works together, no chore is too big!'" },
    { name: "Little Bit", outfit: "#db2777", role: "Sharp-Eyed Scout", line: "Little Bit: 'Nothing gets past my eyes—I'll help spot every supply along the path!'" },
    { name: "Bear", outfit: "#0284c7", role: "Trail Protector", line: "Uncle Bear: 'I've got the heavy lifting covered—lead the way and we'll get the barn stocked!'" }
  ];

  const YAZOO_REUNION_ROSTER = [
    { name: "T.P. Mitchell", type: "family", outfit: "#1e3a8a", story: "T.P. Mitchell: 'Welcome home to Yazoo City! Whether you came from Arkansas, Michigan, Ohio, or California, this soil holds our whole family record.'" },
    { name: "Fannie May", type: "family", outfit: "#db2777", story: "Fannie May: 'My silver Magic Button and Luetta's Golden Clock brought our cousins right back to Tom Mitchell's land!'" },
    { name: "Luetta", type: "clock", sisterKey: "louetta", outfit: "#f59e0b", story: "Little Luetta: 'From Minnie Johnson to Patience Johnson—our Mississippi and Arkansas branches are one unbroken circle!'" },
    { name: "Anais", type: "clock", sisterKey: "inez", outfit: "#6366f1", story: "Aunt Anais (Inez): 'Let's pitch in at Lucius Timberland and Fred Hatton's Forge so the homestead shines across every era!'" },
    { name: "Tweet Marie", type: "clock", sisterKey: "marie", outfit: "#ec4899", story: "Aunt Tweet Marie: 'When cousins gather at Chapel Hill and Aunt Zelma's table, every generation learns where they come from!'" },
    { name: "Aaron", type: "family", outfit: "#2563eb", story: "Uncle Aaron: 'From the Wright & Johnson survey lines to Detroit and California—we never lose our bearings!'" },
    { name: "James", type: "family", outfit: "#059669", story: "Uncle James: 'Ready to haul timber, work the farmland, and help every cousin build up Yazoo City!'" },
    { name: "Johnny", type: "family", outfit: "#d97706", story: "Uncle Johnny: 'Scouting the bayous and trails—keeping our brothers and cousins linked strong!'" },
    { name: "Little Bit", type: "family", outfit: "#db2777", story: "Little Bit: 'Sharp eyes on every clue from Cane River to Yazoo City!'" },
    { name: "William", type: "family", outfit: "#7c3aed", story: "Uncle William: 'Standing steady with our brothers and sisters across every chapter!'" },
    { name: "Bear", type: "family", outfit: "#0284c7", story: "Uncle Bear: 'Heavy lifting for the homestead and barns—family holds each other steady!'" }
  ];

  const SEVEN_RIVERS_CHALKBOARD_LESSONS = [
    { q: "Seven Rivers Loop: Marie Thérèse Coincoin & Dupré connect into which two family lines?", correct: "Mitchell & Johnson", wrong: "Only Europe", tip: "Yes! Through close-knit Southern endogamy, Coincoin & Dupré loop into both the Mitchells and the Johnsons!" },
    { q: "Cousin Kinship: Patience Johnson (Fannie May's line) is whose aunt in Little Luetta's line?", correct: "Minnie Johnson", wrong: "Queen Victoria", tip: "Spot on! Patience Johnson is Minnie Johnson's aunt—linking Fannie May and Little Luetta as Mississippi cousins!" },
    { q: "Seven Rivers Braid: Which sovereign lines braid together with Mack, Mitchell & Johnson?", correct: "Colbert & McIntosh", wrong: "Romanov", tip: "That's right! The Colbert and McIntosh lines braid directly into the Mack, Mitchell, and Johnson streams!" },
    { q: "Crossover Lore: What heirloom did Little Luetta & her sisters teach Fannie May to use?", correct: "Magic Button", wrong: "Laser Sword", tip: "Yes! Luetta carries the Golden Clock and taught Fannie May how to activate her hand-beaten Silver Magic Button!" },
    { q: "Migration Trail: Which state did Little Luetta's Thomas branch move to from Mississippi?", correct: "Arkansas", wrong: "Alaska", tip: "Correct! Both branches started in Mississippi, with the Thomas line moving up into Pine Bluff, Arkansas!" },
    { q: "Great Migration: Where did Yazoo City cousins carry the Mitchell, Wright & Line names?", correct: "MI, OH & CA", wrong: "Mars", tip: "True history! Cousins carried the family legacy from Yazoo City into Michigan, Ohio, and California!" }
  ];

  const fannieBridgeState = { leaderName: "Fannie May", soloControl: true, canvasHooked: false, avatarGuardHooked: false };
  const yazooReunionState = { active: false, modernEra: false, leadName: "T.P. Mitchell", reunionRounds: 0, homeworkHooked: false };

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

  const POWER_RANK_TITLES = { 1: "Initiate", 2: "Grid Operative", 3: "Sovereign Conduit", 4: "Prime Ascendant", 5: "Living Nexus" };

  const OUROBOROS_SYNDICATE_BOSSES = {
    detroit: [
      { id: "magma_weaver", name: "MAGMA-WEAVER", title: "Ouroboros Tectonic Pyromancer", threat: "Red Syndicate Gunships & Chase Cars", hull: "#450a0a", trim: "#ef4444", core: "#fde047", banter: "Marcus Prime (313): 'Red Syndicate gunships and cars are boxing us in on Woodward—light 'em up and drop 'em!'" },
      { id: "apex_volt", name: "APEX VOLT", title: "Ouroboros High-Voltage Enforcer", threat: "Twin Arc-Lightning Pursuit & Red Chopper Wing", hull: "#450a0a", trim: "#f87171", core: "#38bdf8", banter: "Wakan (Trench): 'Haha, Apex Volt sent red choppers after the '313? Shoot 'em right out the sky, cousin!'" },
      { id: "dread_harmonic", name: "DREAD HARMONIC", title: "Ouroboros Sonic Disruptor", threat: "Sub-Bass Shockwave & Red Gunship Escort", hull: "#450a0a", trim: "#ef4444", core: "#f43f5e", banter: "Marcus Prime (313): 'Dread Harmonic is jamming the grid frequency—hold steady and blast those red birds!'" }
    ],
    wakan: [
      { id: "dread_harmonic", name: "DREAD HARMONIC", title: "Ouroboros Abyssal Sonic Dreadnought", threat: "Deep-Trench Sonar Pulse & Hull Resonance", hull: "#1e0936", trim: "#c084fc", core: "#f43f5e", banter: "Wakan (Trench): 'Dread Harmonic just dropped into the trench—ping sonar and lock torpedoes!'" },
      { id: "null_byte", name: "NULL-BYTE", title: "Ouroboros Signal Saboteur Sub", threat: "Sensor Scramble & Abyssal Drill Overclock", hull: "#041e26", trim: "#22d3ee", core: "#fb7185", banter: "Marcus Prime (313): 'Null-Byte is hijacking your trench relays, cousin—shut his rig down!'" },
      { id: "magma_weaver", name: "MAGMA-WEAVER", title: "Ouroboros Thermal Vent Leviathan", threat: "Magma Plume Eruption & Toxicity Spike", hull: "#2b0902", trim: "#f97316", core: "#fde047", banter: "Wakan (Trench): 'Magma-Weaver is superheating the trench floor—stay out of the vents!'" }
    ],
    fleet: [
      { id: "chrono_lock", name: "CHRONO-LOCK", title: "Ouroboros Temporal Citadel Warden", threat: "Chrono-Stasis Field & Relay Station Barrage", hull: "#1c1917", trim: "#eab308", core: "#38bdf8", banter: "Amina Zazzau (Orbit): 'Chrono-Lock's flagship is locking onto the relay—form unified aura with Mother Luetta and Xochitl!'" },
      { id: "prism_ghost", name: "PRISM-GHOST", title: "Ouroboros Refractive Flagship", threat: "Phase Mirage & Split-Beam Volleys", hull: "#0f172a", trim: "#e2e8f0", core: "#38bdf8", banter: "Xochitl (Orbit): 'Prism-Ghost is refracting off scanners—trigger Women's 3-Ship Trinity Surge for the Bloodline Beam!'" },
      { id: "dread_harmonic", name: "DREAD HARMONIC", title: "Ouroboros Orbital Siege Flagship", threat: "Full-Fleet Harmonic Barrage & Drone Swarm", hull: "#1e0936", trim: "#c084fc", core: "#f43f5e", banter: "Mother Luetta (Comms): 'Dread Harmonic brought the full siege fleet—channel the United Women's Bloodline Beam!'" }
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
    streaks: { bestCycleScore: 0, bossesDefeated: 0, flawlessRuns: 0 }
  };

  const COUSIN_JOKE_EXCHANGES = [
    ["Wakan (Trench): 'Checking in on you, cousin.'", "Marcus Prime (313): 'Yeah, cousin, you know it's Detroit versus everybody—and we still got time to crack jokes while we do it!'"],
    ["Marcus Prime (313): 'Aye Wakan, why don't the Syndicate bots ever win a race down Woodward?'", "Wakan (Trench): 'Haha, I don't know, cousin—why?'", "Marcus Prime (313): 'Because they keep trying to drift on square tires!'"],
    ["Wakan (Trench): 'Checking in on you, cousin! How's the heat up on the grid?'", "Marcus Prime (313): 'Hotter than Aunt Zelma's Sunday skillet—don't drop no cornbread on my hood!'"],
    ["Marcus Prime (313): 'Yo Wakan, what did the submarine say to the deep ocean trench?'", "Wakan (Trench): 'Man, here we go... what did it say, cousin?'", "Marcus Prime (313): 'Nothing, it just gave it a wave!'"],
    ["Wakan (Trench): 'Checking in on you, cousin! Man they chasing ghosts down Woodward—stay out of danger, we got your back.'", "Marcus Prime (313): 'Always, cousin—let 'em try to box the '313 in, that dome hits different!'"],
    ["Marcus Prime (313): 'Hey Wakan, why did Chrono-Lock bring a ladder to the Citadel?'", "Wakan (Trench): 'Haha, why, cousin?'", "Marcus Prime (313): 'Because he heard the Marrow points were going through the roof!'"]
  ];

  const SLICK_BANTER_LINES = COUSIN_JOKE_EXCHANGES.reduce(function (acc, pair) { return acc.concat(pair); }, []);
  let cousinBanterStep = 0;

  // Shootable red helicopters + crash/smoke state in Detroit '313
  const detroitChoppers = [
    { id: 0, xRatio: 0.28, yRatio: 0.22, hp: 2, maxHp: 2, downUntil: 0, smokeUntil: 0, hitFlashUntil: 0, vx: 0.09 },
    { id: 1, xRatio: 0.72, yRatio: 0.26, hp: 2, maxHp: 2, downUntil: 0, smokeUntil: 0, hitFlashUntil: 0, vx: -0.09 }
  ];
  const tracerShots = [];

  function fireAtDetroitHelicopters() {
    const now = Date.now();
    const targetCanvas = getActiveGameCanvas();
    if (!targetCanvas) return;
    const rect = targetCanvas.getBoundingClientRect();
    const w = Math.max(120, rect.width);
    const h = Math.max(120, rect.height);
    const startX = w * 0.5;
    const startY = h * 0.75;

    let hitAny = false;
    detroitChoppers.forEach(function (ch) {
      if (now < ch.downUntil) return;
      const cx = ch.xRatio * w;
      const cy = ch.yRatio * h;
      tracerShots.push({ x1: startX, y1: startY, x2: cx, y2: cy, until: now + 180 });
      ch.hp -= 1;
      ch.hitFlashUntil = now + 180;
      hitAny = true;
      if (ch.hp <= 0) {
        ch.hp = ch.maxHp;
        ch.downUntil = now + 2600;
        ch.smokeUntil = now + 3200;
        syncBridgeWallet(35, 10, 50);
      }
    });

    if (!hitAny) {
      tracerShots.push({ x1: startX, y1: startY, x2: w * 0.5, y2: h * 0.16, until: now + 160 });
    }
  }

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
      txt.indexOf("syndicate forces") !== -1 ||
      txt.indexOf("juracán vortex") !== -1 ||
      txt.indexOf("juracan vortex") !== -1 ||
      txt.indexOf("unified combat portal") !== -1 ||
      txt.indexOf("side brawler") !== -1 ||
      txt.indexOf("hero vs. villain") !== -1 ||
      txt.indexOf("apex finale") !== -1 ||
      txt.indexOf("citadel interior") !== -1 ||
      txt.indexOf("three primes trinity surge") !== -1 ||
      txt.indexOf("tag: sundiata") !== -1
    );
  }

  function getActiveGameCanvas() {
    const sky = document.getElementById("skyCanvas");
    if (sky && sky.width > 120 && sky.height > 120 && sky.offsetParent !== null) return sky;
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

  function detectActiveArcadeSector() {
    if (isBrawlerPageContext()) return null;
    const canvas = getActiveGameCanvas();
    if (!canvas) return null;

    let cursor = canvas.parentElement;
    let combinedContext = "";
    for (let hop = 0; hop < 6 && cursor; hop++) {
      const prevTexts = [];
      let sib = cursor.previousElementSibling;
      let sCount = 0;
      while (sib && sCount < 4) {
        prevTexts.push(sib.innerText || "");
        sib = sib.previousElementSibling;
        sCount++;
      }
      combinedContext = (prevTexts.join(" ") + " " + (cursor.innerText || "")).toLowerCase();
      if (
        combinedContext.indexOf("marrow globe nexus") !== -1 ||
        combinedContext.indexOf("global dna lineage") !== -1 ||
        combinedContext.indexOf("woodward avenue") !== -1 ||
        combinedContext.indexOf("wakan trench") !== -1 ||
        combinedContext.indexOf("orbital relay station") !== -1
      ) {
        break;
      }
      cursor = cursor.parentElement;
    }

    if (combinedContext.indexOf("marrow globe nexus") !== -1 || combinedContext.indexOf("global dna lineage") !== -1) {
      return null;
    }
    if (combinedContext.indexOf("woodward avenue") !== -1 || combinedContext.indexOf("supersonic pursuit") !== -1) {
      return "detroit";
    }
    if (combinedContext.indexOf("wakan trench") !== -1 || combinedContext.indexOf("abyssal drill") !== -1) {
      return "wakan";
    }
    if (combinedContext.indexOf("orbital relay station") !== -1 || combinedContext.indexOf("crimson star cluster") !== -1) {
      return "fleet";
    }
    return null;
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
  let rflBridgeAudioCtx = null;
  let rflBridgeNoiseBuf = null;

  function playDynamicSurgeNoiseRoar(durationSec) {
    if (isBrawlerPageContext()) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!rflBridgeAudioCtx) rflBridgeAudioCtx = new AC();
      if (rflBridgeAudioCtx.state === "suspended") rflBridgeAudioCtx.resume().catch(function () {});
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
      nGain.gain.linearRampToValueAtTime(0.32, t0 + dur * 0.24);
      nGain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(rflBridgeAudioCtx.destination);
      noise.start(t0);
      noise.stop(t0 + dur + 0.05);
    } catch (e) {}
  }

  function nudgeFleetShipPosition(deltaRatio) {
    fleetTargetBankOffsetPx = Math.max(-110, Math.min(110, fleetTargetBankOffsetPx + deltaRatio * 240));
    fleetSurgeState.targetCenterXRatio = Math.max(0.18, Math.min(0.82, 0.5 + fleetTargetBankOffsetPx / 340));
  }

  // Side buildings along left and right edges of Woodward Avenue
  function drawWoodwardSideBuildings(ctx, w, h, scrollT) {
    ctx.save();
    const sideW = Math.max(24, w * 0.11);
    const buildingColors = ["#111827", "#1e293b", "#0f172a"];
    const step = 46;
    const shift = (scrollT * 55) % step;

    for (let y = -step + shift; y < h + step; y += step) {
      const idx = Math.abs(Math.floor((y - shift) / step));
      const bColor = buildingColors[idx % buildingColors.length];

      // Left side building
      ctx.fillStyle = bColor;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
      ctx.lineWidth = 1;
      ctx.fillRect(0, y, sideW, step - 4);
      ctx.strokeRect(0, y, sideW, step - 4);

      // Right side building
      ctx.fillStyle = bColor;
      ctx.fillRect(w - sideW, y, sideW, step - 4);
      ctx.strokeRect(w - sideW, y, sideW, step - 4);

      // Lit windows
      ctx.fillStyle = "rgba(253, 224, 71, 0.45)";
      for (let wy = y + 8; wy < y + step - 10; wy += 10) {
        ctx.fillRect(6, wy, 4, 5);
        if (sideW > 22) ctx.fillRect(14, wy, 4, 5);
        ctx.fillRect(w - sideW + 6, wy, 4, 5);
        if (sideW > 22) ctx.fillRect(w - sideW + 14, wy, 4, 5);
      }
    }
    ctx.restore();
  }

  // Red Syndicate gunships matching the red cars + shoot-down smoke/crash state
  function drawRedSyndicateHelicopter(ctx, ch, w, h, now, rotorAngle) {
    const cx = ch.xRatio * w;
    const cy = ch.yRatio * h;
    const isDown = now < ch.downUntil;
    const hasSmoke = now < ch.smokeUntil;
    const isHit = now < ch.hitFlashUntil;

    ctx.save();
    if (hasSmoke) {
      for (let s = 0; s < 5; s++) {
        const age = ((now + s * 140) % 700) / 700;
        const sx = cx + Math.sin(s * 2.1 + now * 0.01) * 10;
        const sy = cy + (isDown ? age * 46 : -age * 18);
        ctx.fillStyle = s % 2 === 0 ? "rgba(239, 68, 68, " + (0.65 * (1 - age)).toFixed(2) + ")" : "rgba(148, 163, 184, " + (0.55 * (1 - age)).toFixed(2) + ")";
        ctx.beginPath();
        ctx.arc(sx, sy, 4 + age * 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (isDown) {
      const fallProgress = (now - (ch.downUntil - 2600)) / 2600;
      const crashY = cy + fallProgress * (h * 0.55);
      ctx.translate(cx, crashY);
      ctx.rotate(fallProgress * 2.4);
      ctx.globalAlpha = Math.max(0, 1 - fallProgress);
    } else {
      ctx.translate(cx, cy);
    }

    ctx.scale(0.84, 0.84);

    // Tail boom & stabilizer
    ctx.fillStyle = isHit ? "#fde047" : "#991b1b";
    ctx.strokeStyle = "#fca5a5";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-3.5, -10);
    ctx.lineTo(3.5, -10);
    ctx.lineTo(2, -30);
    ctx.lineTo(-2, -30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Stub weapon wings + pods
    ctx.fillStyle = isHit ? "#fef08a" : "#b91c1c";
    ctx.fillRect(-21, -3, 42, 5.5);

    // Red armored fuselage matching the red cars
    ctx.fillStyle = isHit ? "#ffffff" : "#dc2626";
    ctx.strokeStyle = "#fecaca";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 2, 8.5, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cockpit visor
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.ellipse(0, 8, 5, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Spinning rotor blades
    ctx.strokeStyle = "#fee2e2";
    ctx.lineWidth = 2;
    for (let b = 0; b < 4; b++) {
      const a = rotorAngle + (b * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 26, Math.sin(a) * 26);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawMotorcycleHologram(ctx, x, y, pulse) {
    ctx.save();
    ctx.translate(x, y);
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
    glow.addColorStop(0, "rgba(56, 189, 248, 0.58)");
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(125, 211, 252, " + (0.4 + 0.35 * pulse).toFixed(2) + ")";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(0, 36);
    ctx.stroke();

    ctx.fillStyle = "rgba(14, 165, 233, 0.85)";
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(6.5, 5);
    ctx.lineTo(0, 10);
    ctx.lineTo(-6.5, 5);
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
      drawWoodwardSideBuildings(ctx, w, h, t);

      detroitChoppers[0].xRatio = 0.29 + Math.sin(t * 1.3) * 0.11;
      detroitChoppers[0].yRatio = 0.21 + Math.cos(t * 1.8) * 0.03;
      detroitChoppers[1].xRatio = 0.71 + Math.cos(t * 1.2) * 0.11;
      detroitChoppers[1].yRatio = 0.25 + Math.sin(t * 1.6) * 0.03;

      drawRedSyndicateHelicopter(ctx, detroitChoppers[0], w, h, now, now * 0.045);
      drawRedSyndicateHelicopter(ctx, detroitChoppers[1], w, h, now, -now * 0.045);

      const cycleY = h * 0.76;
      drawMotorcycleHologram(ctx, w * 0.25, cycleY + Math.sin(t * 4) * 4, pulse);
      drawMotorcycleHologram(ctx, w * 0.75, cycleY - Math.sin(t * 4) * 4, pulse);

      for (let i = tracerShots.length - 1; i >= 0; i--) {
        const tr = tracerShots[i];
        if (now > tr.until) {
          tracerShots.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(tr.x1, tr.y1);
        ctx.lineTo(tr.x2, tr.y2);
        ctx.stroke();
        ctx.restore();
      }
    } else if (sector === "wakan" && now < marcusShieldState.sonarPulseUntil) {
      const ringR = ((now % 900) / 900) * (w * 0.45);
      ctx.save();
      ctx.strokeStyle = "rgba(45, 212, 191, " + (1 - ringR / (w * 0.45)).toFixed(2) + ")";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.66, ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    requestAnimationFrame(renderSectorTacticalOverlay);
  }

  function renderFleet3ShipSurgeOverlay() {
    if (isBrawlerPageContext() || !fleetSurgeState.active) {
      fleetSurgeState.active = false;
      removeFleetSurgeOverlayIfAny();
      return;
    }

    const sector = detectActiveArcadeSector();
    if (sector !== "fleet") {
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
    const centerX = Math.max(60, Math.min(vw - 60, vw * 0.5 + fleetLiveBankOffsetPx));
    const shipY = vh * 0.68;
    const wingSpread = Math.min(82, vw * 0.24);
    const pulse = 0.82 + 0.18 * Math.sin(Date.now() * 0.025);
    const topTargetY = vh * 0.10;

    octx.save();
    const beamGrad = octx.createLinearGradient(centerX, shipY - 24, centerX, topTargetY);
    beamGrad.addColorStop(0, "rgba(254, 240, 138, 0.85)");
    beamGrad.addColorStop(0.5, "rgba(244, 63, 94, 0.65)");
    beamGrad.addColorStop(1, "rgba(251, 191, 36, 0.08)");

    octx.fillStyle = beamGrad;
    octx.beginPath();
    octx.moveTo(centerX - 11 * pulse, shipY - 24);
    octx.lineTo(centerX + 11 * pulse, shipY - 24);
    octx.lineTo(centerX + 24 * pulse, topTargetY);
    octx.lineTo(centerX - 24 * pulse, topTargetY);
    octx.closePath();
    octx.fill();

    [
      { x: centerX - wingSpread, y: shipY + 10, color: "rgba(244, 63, 94, 0.55)" },
      { x: centerX + wingSpread, y: shipY + 10, color: "rgba(251, 191, 36, 0.55)" }
    ].forEach(function (w) {
      octx.strokeStyle = w.color;
      octx.lineWidth = 3 * pulse;
      octx.beginPath();
      octx.moveTo(w.x, w.y - 16);
      octx.lineTo(centerX, topTargetY + 18);
      octx.stroke();

      const aura = octx.createRadialGradient(w.x, w.y, 2, w.x, w.y, 26);
      aura.addColorStop(0, w.color);
      aura.addColorStop(1, "transparent");
      octx.fillStyle = aura;
      octx.beginPath();
      octx.arc(w.x, w.y, 26, 0, Math.PI * 2);
      octx.fill();
    });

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
    fleetSurgeState.durationMs = typeof opts.durationMs === "number" ? opts.durationMs : 3600;
    fleetSurgeState.knockbackApplied = false;
    fleetSurgeState.lastNativeFireAt = 0;
    marcusShieldState.aegisUntil = Math.max(marcusShieldState.aegisUntil, now + fleetSurgeState.durationMs);

    playDynamicSurgeNoiseRoar(fleetSurgeState.durationMs / 1000);
    injectSlickBanterIntoWalkieBox("Amina Zazzau, Mother Luetta & Xochitl (Orbit): 'Women's 3-Ship Trinity Surge locked—channeling Bloodline Beam!'");

    if (window.RFLGameTweaks) {
      if (typeof window.RFLGameTweaks.triggerCompanionSurge === "function") {
        window.RFLGameTweaks.triggerCompanionSurge("fleet");
      } else if (typeof window.RFLGameTweaks.triggerTrinitySurge === "function") {
        window.RFLGameTweaks.triggerTrinitySurge("fleet");
      }
    }

    renderFleet3ShipSurgeOverlay();

    try {
      window.dispatchEvent(new CustomEvent("rfl:fleet3ShipSurgeTriggered", { detail: { startedAt: now, durationMs: fleetSurgeState.durationMs } }));
    } catch (e) {}
  }

  const trinityVortexState = { active: false, startedAt: 0, durationMs: 3600, originXRatio: 0.24, originYRatio: 0.62, vortexOnlyUntil: 0 };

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
      window.dispatchEvent(new CustomEvent("rfl:trinityVortexTriggered", { detail: { startedAt: now, durationMs: trinityVortexState.durationMs } }));
    } catch (e) {}
  }

  function triggerJuracanVortexBuildup(durationMs) {
    const now = Date.now();
    trinityVortexState.vortexOnlyUntil = Math.max(trinityVortexState.vortexOnlyUntil, now + (typeof durationMs === "number" ? durationMs : 1500));
  }

  const goldenClockState = { rawImg: null, cleanedCanvas: null, ready: false, activePoseCol: 0, actionTimer: null, offsetsPx: [0, 0, 0], walkPoseUntil: [0, 0, 0], activeSisterIdx: 0 };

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
        if (px[i] > 238 && px[i + 1] > 238 && px[i + 2] > 238) px[i + 3] = 0;
      }
      octx.putImageData(imgData, 0, 0);
      return off;
    } catch (e) { return null; }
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
      try { window.dispatchEvent(new CustomEvent("rfl:goldenClockSpritesReady", { detail: { src: img.src, cols: GOLDEN_CLOCK_COLS, rows: GOLDEN_CLOCK_ROWS } })); } catch (e) {}
    };
    img.onerror = function () {
      if (img.src.indexOf("/" + GOLDEN_CLOCK_SPRITE_FILE) === -1) img.src = GOLDEN_CLOCK_SPRITE_FILE;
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
    if (typeof sisterKeyOrRow === "number") row = sisterKeyOrRow;
    else {
      const key = String(sisterKeyOrRow || "").toLowerCase();
      if (key.indexOf("lou") !== -1 || key.indexOf("lue") !== -1) row = 0;
      else if (key.indexOf("inez") !== -1 || key.indexOf("anais") !== -1) row = 1;
      else if (key.indexOf("tweet") !== -1 || key.indexOf("tweeet") !== -1 || key.indexOf("sweet") !== -1) row = 2;
      else {
        const match = GOLDEN_CLOCK_SISTERS.find(function (s) { return s.id === sisterKeyOrRow || s.label.toLowerCase() === key; });
        row = match ? match.row : 0;
      }
    }
    return drawGoldenClockSprite(ctx, row, poseCol, dx, dy, dw, dh);
  }

  function triggerGoldenClockPose(poseCol, durationMs) {
    goldenClockState.activePoseCol = poseCol;
    clearTimeout(goldenClockState.actionTimer);
    if (poseCol !== 0) goldenClockState.actionTimer = setTimeout(function () { goldenClockState.activePoseCol = 0; }, durationMs || 1800);
  }

  function nudgeGoldenClockSister(dirSign, sisterIdx) {
    if (!isGoldenClockContextActive()) return;
    const idx = typeof sisterIdx === "number" ? Math.min(2, Math.max(0, sisterIdx)) : goldenClockState.activeSisterIdx;
    goldenClockState.activeSisterIdx = idx;
    goldenClockState.offsetsPx[idx] = Math.max(-52, Math.min(52, (goldenClockState.offsetsPx[idx] || 0) + dirSign * 6));
    goldenClockState.walkPoseUntil[idx] = Date.now() + 360;
  }

  function removeGoldenClockOverlay() {
    ["rfl-golden-clock-sprite-layer", "rfl-golden-clock-control-pad"].forEach(function (id) {
      const el = document.getElementById(id);
      if (el && el.parentElement) el.parentElement.removeChild(el);
    });
  }

  function isGoldenClockContextActive() {
    if (typeof window.game === "object" && window.game && window.game.portal) return window.game.portal === "CLOCK";
    const panelClock = document.getElementById("panel-CLOCK");
    return Boolean(panelClock && !panelClock.classList.contains("hidden"));
  }

  function renderGoldenClockRosterOverlay() {
    removeGoldenClockOverlay();
    if (isGoldenClockContextActive()) initGoldenClockSprites();
  }

  function installGoldenClockSpriteHook() {
    initGoldenClockSprites();
    removeGoldenClockOverlay();
  }

  function renderFannieStorybookAtmosphere(c) {
    if (!c || !c.canvas) return;
    const w = c.canvas.width || 480;
    const h = c.canvas.height || 280;
    c.save();
    const skyWash = c.createLinearGradient(0, 0, 0, h * 0.68);
    skyWash.addColorStop(0, "rgba(251, 191, 36, 0.16)");
    skyWash.addColorStop(0.55, "rgba(244, 114, 182, 0.08)");
    skyWash.addColorStop(1, "rgba(253, 224, 71, 0.14)");
    c.fillStyle = skyWash;
    c.fillRect(0, 0, w, h * 0.68);
    c.restore();
  }

  function syncFamilyTrueSpritesConfig() {
    if (typeof window.FAMILY_TRUE_SPRITES !== "object" || !window.FAMILY_TRUE_SPRITES) return;
    Object.keys(FAMILY_SHEET_OVERRIDES).forEach(function (charKey) {
      window.FAMILY_TRUE_SPRITES[charKey] = Object.assign({}, window.FAMILY_TRUE_SPRITES[charKey] || {}, FAMILY_SHEET_OVERRIDES[charKey]);
    });
  }

  function normalizeLabelName(rawLabel) { return String(rawLabel || "").replace(/^👑\s*/, "").trim(); }
  function isTPMitchellLabel(cleanName) {
    const lower = cleanName.toLowerCase();
    return lower === "t.p. mitchell" || lower === "tp mitchell" || lower === "tommy phillip mitchell" || lower === "grandfather t.p. mitchell";
  }
  function isUncleJamesLabel(cleanName) {
    const lower = cleanName.toLowerCase();
    return lower === "james" || lower === "uncle james" || lower === "james wright" || lower === "uncle james wright";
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
        window.fannieState.leaderName = fannieBridgeState.leaderName && !isTPMitchellLabel(fannieBridgeState.leaderName) ? fannieBridgeState.leaderName : "Fannie May";
      }
      if (Array.isArray(window.fannieState.activeBrothers)) {
        window.fannieState.activeBrothers = window.fannieState.activeBrothers.filter(function (name) { return name && !isTPMitchellLabel(normalizeLabelName(name)); });
      }
    }
    if (typeof window.game === "object" && window.game && window.game.portal === "HOMESTEAD" && !yazooReunionState.active && isUncleJamesLabel(normalizeLabelName(yazooReunionState.leadName))) {
      yazooReunionState.leadName = "T.P. Mitchell";
    }
  }

  function installAvatarDrawInterceptor() {
    if (fannieBridgeState.avatarGuardHooked) return true;
    if (typeof window.drawAfricanAmericanAvatar !== "function") return false;
    if (window.drawAfricanAmericanAvatar._rflGuarded) { fannieBridgeState.avatarGuardHooked = true; return true; }
    const origDrawAvatar = window.drawAfricanAmericanAvatar;
    const frameDedupe = { frameId: 0, seenKeys: {} };

    window.drawAfricanAmericanAvatar = function (x, y, walking, label, outfit, facing) {
      syncFamilyTrueSpritesConfig();
      const cleanName = normalizeLabelName(label);
      if (!isCharacterAllowedInCurrentPortal(cleanName)) return;
      const nowBucket = Math.floor(performance.now() / 12);
      if (frameDedupe.frameId !== nowBucket) { frameDedupe.frameId = nowBucket; frameDedupe.seenKeys = {}; }
      const dedupeKey = cleanName.toLowerCase();
      if (dedupeKey && frameDedupe.seenKeys[dedupeKey]) return;
      if (dedupeKey) frameDedupe.seenKeys[dedupeKey] = true;

      const c = typeof window.ctx === "object" && window.ctx ? window.ctx : null;
      if (c) {
        const clipHalfW = isUncleJamesLabel(cleanName) || isTPMitchellLabel(cleanName) ? 34 : 46;
        c.save();
        c.beginPath();
        c.rect(x - clipHalfW, y - 82, clipHalfW * 2, 126);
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

  function drawScaledAvatar(ctx, x, y, walking, label, outfit, facing) {
    if (!ctx || typeof window.drawAfricanAmericanAvatar !== "function") return;
    window.drawAfricanAmericanAvatar(x, y, walking, label, outfit, facing);
  }

  function getReunionMember(name) {
    return YAZOO_REUNION_ROSTER.find(function (m) { return m.name.toLowerCase() === String(name || "").toLowerCase(); }) || YAZOO_REUNION_ROSTER[0];
  }

  function warpToYazooFamilyReunion(sourcePortal) {
    yazooReunionState.active = true;
    yazooReunionState.reunionRounds += 1;
    yazooReunionState.leadName = sourcePortal === "CLOCK" ? "Luetta" : "Fannie May";
    syncBridgeWallet(45, 25, 45);
    if (typeof window.switchPortal === "function") window.switchPortal("HOMESTEAD");
    renderYazooReunionBar();
  }

  function setYazooReunionLead(name) {
    const member = getReunionMember(name);
    yazooReunionState.leadName = member.name;
    yazooReunionState.active = true;
    renderYazooReunionBar();
  }

  function toggleYazooReunionActive() {
    yazooReunionState.active = !yazooReunionState.active;
    if (!yazooReunionState.active) yazooReunionState.leadName = "T.P. Mitchell";
    renderYazooReunionBar();
  }

  function toggleYazooModernEra() {
    yazooReunionState.modernEra = !yazooReunionState.modernEra;
    renderYazooReunionBar();
  }

  function injectGoldenTreeWarpButtons() {
    try {
      const fanniePanel = document.getElementById("panel-FANNIE");
      if (fanniePanel && !document.getElementById("rfl-fannie-warp-yazoo-btn")) {
        const btnRow = fanniePanel.querySelector(".flex.flex-wrap.gap-2");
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
        const btnRow = clockPanel.querySelector(".flex.flex-wrap.gap-2");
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
        const cls = active ? "bg-amber-500 border border-amber-200 text-slate-950 font-bold px-2 py-0.5 rounded-md text-[10px]" : "bg-slate-800 border border-slate-600 text-slate-200 hover:bg-slate-700 font-bold px-2 py-0.5 rounded-md text-[10px]";
        return '<button type="button" onclick="window.RFLBridge.setYazooLead(\'' + m.name.replace(/'/g, "\\'") + '\')" class="' + cls + '">' + (active ? "👑 " : "") + m.name + "</button>";
      }).join("");

      bar.innerHTML =
        '<div class="flex flex-wrap justify-between items-center gap-1.5"><span class="font-bold text-pink-300 text-[11px]">🎉 YAZOO CITY FAMILY REUNION &amp; ERA PORTAL</span><div class="flex gap-1.5 flex-wrap"><button type="button" id="rfl-toggle-reunion-btn" class="bg-pink-600 text-white font-bold px-2.5 py-1 rounded-lg text-[10px]">' +
        (yazooReunionState.active ? "🎉 Family Reunion: ON" : "🎉 Start Family Reunion") +
        '</button><button type="button" id="rfl-toggle-modern-btn" class="bg-sky-600 text-white font-bold px-2.5 py-1 rounded-lg text-[10px]">' +
        (yazooReunionState.modernEra ? "🏙️ Era: Modern Yazoo" : "🕰️ Era: 1936 Heritage") +
        '</button></div></div><div class="flex flex-wrap items-center gap-1"><span class="text-[10px] font-bold text-amber-300 mr-1">🧍 Lead in Town:</span>' + chips + "</div>";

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
      if (yazooReunionState.homeworkHooked || typeof window.getHomeworkList !== "function") return yazooReunionState.homeworkHooked;
      const origHomework = window.getHomeworkList;
      window.getHomeworkList = function () { return (origHomework.apply(this, arguments) || []).concat(SEVEN_RIVERS_CHALKBOARD_LESSONS); };
      yazooReunionState.homeworkHooked = true;
      return true;
    }

    function wrapFloatingAndCanvas() {
      if (fannieBridgeState.canvasHooked || typeof window.updateAndDrawFloatingLabels !== "function") return fannieBridgeState.canvasHooked;
      const origFloating = window.updateAndDrawFloatingLabels;
      window.updateAndDrawFloatingLabels = function () {
        enforceStrictSpriteSeparation();
        installAvatarDrawInterceptor();
        try {
          if (typeof window.game === "object" && window.game && typeof window.ctx === "object" && window.ctx && (window.game.portal === "FANNIE" || window.game.portal === "CLOCK")) {
            renderFannieStorybookAtmosphere(window.ctx);
          }
        } catch (e) {}
        const res = origFloating.apply(this, arguments);
        try {
          if (typeof window.game === "object" && window.game && typeof window.ctx === "object" && window.ctx && window.game.portal === "HOMESTEAD") {
            const c = window.ctx;
            if (yazooReunionState.active && (window.game.state === "OVERWORLD" || window.game.state === "FARM")) {
              const leadName = yazooReunionState.leadName || "T.P. Mitchell";
              const spots = [
                { name: "Fannie May", x: 175, y: 155 },
                { name: "Luetta", x: 305, y: 155 },
                { name: "Anais", x: 175, y: 198 },
                { name: "Tweet Marie", x: 305, y: 198 },
                { name: "Aaron", x: 205, y: 214 },
                { name: "James", x: 275, y: 214 }
              ];
              spots.forEach(function (spot) {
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
        if (wrapHomeworkList() && wrapFloatingAndCanvas() && installAvatarDrawInterceptor()) clearInterval(iv);
      }, 200);
      setTimeout(function () { clearInterval(iv); }, 8000);
    }
  }

  function getFannieRosterEntry(charName) {
    const cleanName = String(charName || "").trim();
    if (!cleanName || isTPMitchellLabel(cleanName)) return FANNIE_FULL_ROSTER[0];
    return FANNIE_FULL_ROSTER.find(function (c) { return c.name.toLowerCase() === cleanName.toLowerCase(); }) || FANNIE_FULL_ROSTER[0];
  }

  function sanitizeFannieState() {
    if (typeof window.fannieState !== "object" || window.fannieState === null) return;
    if (isTPMitchellLabel(normalizeLabelName(window.fannieState.leaderName))) window.fannieState.leaderName = "Fannie May";
  }

  function setFannieLeadAvatar(charName, speakChoice) {
    const entry = getFannieRosterEntry(charName);
    fannieBridgeState.leaderName = entry.name;
    if (typeof window.fannieState === "object" && window.fannieState !== null) {
      sanitizeFannieState();
      window.fannieState.leaderName = entry.name;
      window.fannieState.soloControl = fannieBridgeState.soloControl;
      window.fannieState.targetX = null;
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
    if (typeof window.fannieState === "object" && window.fannieState !== null) window.fannieState.soloControl = fannieBridgeState.soloControl;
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
        panel.insertBefore(bar, document.getElementById("fannie-dialogue-box") || panel.firstChild || null);
      }
      const activeName = fannieBridgeState.leaderName && !isTPMitchellLabel(fannieBridgeState.leaderName) ? fannieBridgeState.leaderName : "Fannie May";
      fannieBridgeState.leaderName = activeName;
      const buttonsHtml = FANNIE_FULL_ROSTER.map(function (member) {
        const isSelected = member.name === activeName;
        const cls = isSelected ? "bg-pink-600 border border-pink-200 text-white font-bold px-2 py-1 rounded-lg text-[10px]" : "bg-slate-800 border border-slate-600 text-slate-200 font-bold px-2 py-1 rounded-lg text-[10px]";
        return '<button type="button" onclick="window.RFLBridge.setFannieLeader(\'' + member.name.replace(/'/g, "\\'") + '\')" class="' + cls + '">' + (isSelected ? "👑 " : "") + member.name + "</button>";
      }).join("");
      bar.innerHTML = '<span class="text-[10px] font-bold text-pink-300 px-1">🧍 Lead Avatar:</span><div class="flex gap-1 flex-wrap items-center">' + buttonsHtml + '<button type="button" id="rfl-fannie-solo-btn" class="bg-purple-900 border border-purple-400/50 text-purple-100 font-bold px-2 py-1 rounded-lg text-[10px]">' + (fannieBridgeState.soloControl ? "🧍 Control: Independent" : "👯 Control: Group Follow") + "</button></div>";
      const soloBtn = document.getElementById("rfl-fannie-solo-btn");
      if (soloBtn) soloBtn.onclick = toggleFannieLeadMode;
    } catch (e) {}
  }

  function installFannieLeadAvatarBridge() { sanitizeFannieState(); renderFannieLeadBar(); injectGoldenTreeWarpButtons(); }
  function getWakanEscalationStage() { return marcusShieldState.wakanStage; }

  function advanceWakanEscalationStage() {
    const order = ["rigs_1", "raider_swarms", "rigs_2", "boss_ship"];
    const next = order[(order.indexOf(marcusShieldState.wakanStage) + 1) % order.length];
    marcusShieldState.wakanStage = next;
    if (next === "raider_swarms") injectSlickBanterIntoWalkieBox("Wakan (Trench): 'Three rigs down—small Syndicate subs swarming in!'");
    else if (next === "rigs_2") injectSlickBanterIntoWalkieBox("Marcus Prime (313): 'Three more heavy rigs incoming in the trench, cousin!'");
    else if (next === "boss_ship") announceSyndicateBoss("wakan");
    return next;
  }

  function getActiveSyndicateBoss(sector) {
    const sec = sector || "detroit";
    const list = OUROBOROS_SYNDICATE_BOSSES[sec] || OUROBOROS_SYNDICATE_BOSSES.detroit;
    if (!marcusShieldState.activeBossBySector[sec]) marcusShieldState.activeBossBySector[sec] = list[0];
    return marcusShieldState.activeBossBySector[sec];
  }

  function showSyndicateBossBanner(sector, bossObj) {
    if (!bossObj) return;
    let banner = document.getElementById("rfl-syndicate-boss-banner");
    if (!banner) {
      banner = document.createElement("div");
      banner.id = "rfl-syndicate-boss-banner";
      banner.style.cssText = "position:fixed;top:248px;left:50%;transform:translateX(-50%);z-index:9997;width:90%;max-width:410px;background:rgba(9,13,22,0.94);border:1.5px solid #ef4444;border-radius:10px;padding:7px 12px;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;text-align:center;pointer-events:none;transition:opacity 0.3s ease;opacity:0";
      document.body.appendChild(banner);
    }
    banner.style.borderColor = bossObj.trim || "#ef4444";
    banner.innerHTML = '<div style="font-size:9px;font-weight:800;letter-spacing:1.1px;color:#f87171;text-transform:uppercase">⚠ OUROBOROS SYNDICATE INTERCEPT • ' + sector.toUpperCase() + '</div><div style="font-size:13px;font-weight:900;color:' + (bossObj.core || "#fde047") + '">' + bossObj.name + ' HAS APPEARED!</div><div style="font-size:10px;color:#cbd5e1">' + bossObj.title + ' • ' + bossObj.threat + "</div>";
    banner.style.opacity = "1";
    clearTimeout(banner._hideTimer);
    banner._hideTimer = setTimeout(function () { banner.style.opacity = "0"; }, 4600);
  }

  function showTrueSpriteUnlockBanner(sector, newTier) {
    showSyndicateBossBanner(sector, { name: TRUE_SPRITE_LABELS[sector] || "TRUE HELIX CRAFT", title: "Tier " + newTier + "/6 Upgraded", threat: "Custom Helix Hull & Systems Active", trim: "#fbbf24", core: "#fde047" });
  }

  function announceSyndicateBoss(sector, specificBossId) {
    const sec = sector || "detroit";
    const list = OUROBOROS_SYNDICATE_BOSSES[sec] || OUROBOROS_SYNDICATE_BOSSES.detroit;
    let chosen = specificBossId ? list.find(function (b) { return b.id === specificBossId; }) : null;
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
    const boss = (bossIdOrObj && typeof bossIdOrObj === "object") ? bossIdOrObj : getActiveSyndicateBoss(sector || "detroit");
    const w = Math.min(54, Math.max(34, width || 42));
    const h = Math.min(72, Math.max(52, height || 62));
    ctx.save();
    ctx.fillStyle = boss.hull || "#1e1b4b";
    ctx.strokeStyle = boss.trim || "#f87171";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(x - w * 0.45, y - h * 0.45, w * 0.9, h * 0.9, 8);
    ctx.fill();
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

  function isTurboActive() { return Date.now() < marcusShieldState.turboUntil; }

  function triggerMarcusShield(customDurationMs) {
    const now = Date.now();
    if (now - marcusShieldState.lastShieldClickAt < 250) return { sector: "detroit", activeUntil: marcusShieldState.activeUntil, debounced: true };
    marcusShieldState.lastShieldClickAt = now;
    const up = loadUpgrades();
    const tier = Math.min(6, Math.max(1, up.detroitTier || 1));
    marcusShieldState.activeUntil = Math.max(marcusShieldState.activeUntil, now + (typeof customDurationMs === "number" ? customDurationMs : 3200 + tier * 350));
    marcusShieldState.shockwaveStartedAt = now;
    if (window.RFLGameTweaks && typeof window.RFLGameTweaks.handleKineticShieldButton === "function") window.RFLGameTweaks.handleKineticShieldButton();
    return { sector: "detroit", tier: tier, activeUntil: marcusShieldState.activeUntil };
  }

  function isMarcusShieldActive() { return Date.now() < marcusShieldState.activeUntil; }

  function drawMarcusShieldDome(ctx, x, y, drawW, drawH, tier) {
    const now = Date.now();
    const active = now < marcusShieldState.activeUntil;
    const waveElapsed = now - marcusShieldState.shockwaveStartedAt;
    const waveActive = waveElapsed >= 0 && waveElapsed <= marcusShieldState.shockwaveDurationMs;
    if (!active && !waveActive) return;
    const domeRx = Math.max(drawW, drawH) * (0.64 + (Math.min(6, Math.max(1, tier || 1))) * 0.025);
    const domeRy = domeRx * 0.94;
    ctx.save();
    if (active) {
      ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
      ctx.strokeStyle = "rgba(125, 211, 252, 0.85)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(x, y, domeRx, domeRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (waveActive) {
      const progress = waveElapsed / marcusShieldState.shockwaveDurationMs;
      ctx.strokeStyle = "rgba(251, 191, 36, " + (1 - progress).toFixed(2) + ")";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(x, y, domeRx * (1 + progress * 1.4), 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function installDetroitAndShieldListeners() {
    if (window._rflShieldControlBound) return;
    window._rflShieldControlBound = true;
    document.addEventListener("click", function (ev) {
      const target = ev.target && ev.target.closest ? ev.target.closest("button,[role='button'],.btn") : ev.target;
      if (!target) return;
      const label = ((target.textContent || "") + " " + (target.id || "")).toLowerCase();

      if (label.indexOf("3-ship surge") !== -1 || label.indexOf("companion surge") !== -1 || label.indexOf("matriarch surge") !== -1 || label.indexOf("bloodline beam") !== -1 || label.indexOf("women") !== -1) {
        if (!isBrawlerPageContext()) triggerFleet3ShipSurge();
      }
      if (label.indexOf("bank left") !== -1) nudgeFleetShipPosition(-0.085);
      if (label.indexOf("bank right") !== -1) nudgeFleetShipPosition(0.085);
      if (label.indexOf("trinity surge") !== -1 || label.indexOf("lion war") !== -1 || label.indexOf("intensify") !== -1) {
        if (isBrawlerPageContext()) triggerTrinityVortexSurge();
        else triggerFleet3ShipSurge();
      }
      if (label.indexOf("juracán vortex") !== -1 || label.indexOf("juracan vortex") !== -1) triggerJuracanVortexBuildup(1600);
      if (label.indexOf("volt beams") !== -1 || label.indexOf("electric bolt") !== -1 || label.indexOf("fire") !== -1) {
        if (detectActiveArcadeSector() === "detroit") fireAtDetroitHelicopters();
      }
      if ((label.indexOf("shockwave") !== -1 || label.indexOf("shield") !== -1) && !target.dataset.rflTweaksHandled) {
        triggerMarcusShield();
        if (detectActiveArcadeSector() === "detroit") fireAtDetroitHelicopters();
      }
      if (label.indexOf("aegis") !== -1) marcusShieldState.aegisUntil = Math.max(marcusShieldState.aegisUntil, Date.now() + 3600);
      if (label.indexOf("turbo") !== -1 || label.indexOf("boost") !== -1) triggerTurboBoost(1600);
      if (label.indexOf("torpedo") !== -1 || label.indexOf("sonar") !== -1) marcusShieldState.sonarPulseUntil = Math.max(marcusShieldState.sonarPulseUntil, Date.now() + 1800);
    }, true);
  }

  function loadCustomSpriteImages() {
    const prefix = getRootPrefix();
    const loaded = {};
    Object.keys(CUSTOM_SPRITE_FILES).forEach(function (sector) {
      const file = CUSTOM_SPRITE_FILES[sector];
      const candidates = [prefix + file, "./" + file, "../" + file, file];
      let attemptIdx = 0;
      const img = new Image();
      img.onerror = function () { attemptIdx++; if (attemptIdx < candidates.length) img.src = candidates[attemptIdx]; };
      img.src = candidates[0];
      loaded[sector] = img;
    });
    return loaded;
  }

  const CUSTOM_SPRITES = loadCustomSpriteImages();

  function loadSaveState() { try { const r = localStorage.getItem(SHARED_WALLET_KEY); return r ? JSON.parse(r) : {}; } catch (e) { return {}; } }
  function loadWalletState() { try { const r = localStorage.getItem(LEGACY_WALLET_KEY); return r ? JSON.parse(r) : {}; } catch (e) { return {}; } }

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
    } catch (e) { return Object.assign({}, DEFAULT_UPGRADES); }
  }

  function saveUpgrades(upgrades) {
    try {
      localStorage.setItem(BRIDGE_UPGRADES_KEY, JSON.stringify(upgrades));
      const state = loadSaveState();
      state.upgrades = upgrades;
      localStorage.setItem(SHARED_WALLET_KEY, JSON.stringify(state));
      try { window.dispatchEvent(new CustomEvent("rfl:forgeUpdated", { detail: { upgrades: upgrades } })); } catch (evtErr) {}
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
      state.points = legacyScore; state.hubPoints = hubPoints; state.larimarOre = larimarOre; state.upgrades = loadUpgrades(); state.updatedAt = Date.now();
      wallet.legacyScore = legacyScore; wallet.hubPoints = hubPoints; wallet.larimarOre = larimarOre; wallet.upgrades = state.upgrades; wallet.updatedAt = Date.now();
      localStorage.setItem(SHARED_WALLET_KEY, JSON.stringify(state));
      localStorage.setItem(LEGACY_WALLET_KEY, JSON.stringify(wallet));
      refreshPlainPointsHud(legacyScore, hubPoints, larimarOre);
      return { legacyScore: legacyScore, hubPoints: hubPoints, larimarOre: larimarOre };
    } catch (e) { return { legacyScore: 0, hubPoints: 0, larimarOre: 0 }; }
  }

  function refreshPlainPointsHud(legacyScore, hubPoints, larimarOre) {
    try {
      const strip = document.getElementById("rfl-points-clarity-strip");
      if (!strip) return;
      strip.innerHTML = '<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;align-items:center"><span>💎 <strong>Spendable Marrow PTS:</strong> ' + Number(hubPoints || 0).toLocaleString() + '</span><span style="color:#475569">|</span><span>🪨 <strong>Larimar Ore:</strong> ' + Number(larimarOre || 0).toLocaleString() + 'T</span><span style="color:#475569">|</span><span>🏆 <strong>Career Legacy:</strong> ' + Number(legacyScore || 0).toLocaleString() + "</span></div>";
    } catch (e) {}
  }

  function injectPointsClarityBar() {
    if (document.getElementById("rfl-points-clarity-strip")) return;
    const targetAnchor = document.querySelector(".rfl-up-stats") || document.querySelector("header") || document.body.firstElementChild;
    if (!targetAnchor || !targetAnchor.parentElement) return;
    const strip = document.createElement("div");
    strip.id = "rfl-points-clarity-strip";
    strip.style.cssText = "margin:4px auto 6px;max-width:520px;background:rgba(9,13,22,0.92);border:1px solid rgba(56,189,248,0.42);border-radius:9px;padding:5px 9px;color:#e2e8f0;font:600 10px/1.3 system-ui,-apple-system,sans-serif;text-align:center";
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
    const costs = { 1: { pts: 8000, ore: 200 }, 2: { pts: 18000, ore: 600 }, 3: { pts: 35000, ore: 1400 }, 4: { pts: 60000, ore: 2500 } };
    return costs[curLevel] || { pts: 60000, ore: 2500 };
  }

  function getCharacterPowerLevel(characterId) {
    const up = loadUpgrades();
    if (characterId === "custom_fighter") return Math.min(5, Math.max(1, (up.customFighter && up.customFighter.powerLevel) || 1));
    return Math.min(5, Math.max(1, (up.characterPowerLevels && up.characterPowerLevels[characterId]) || 1));
  }

  function getPowerMultiplier(level) { return Number((1 + (Math.min(5, Math.max(1, level || 1)) - 1) * 0.2).toFixed(2)); }

  function navigateHubRoute(routeKey) {
    syncBridgeWallet(0, 0, 0);
    const prefix = getRootPrefix();
    const routeMap = {
      hub: { url: prefix + "index.html", view: "marrow_matrix" },
      resonance: { url: prefix + "vanguard.html", view: "resonance_hub" },
      command_deck: { url: prefix + "Games.html?from=combat_portal", view: "command_deck" }
    };
    const cfg = routeMap[routeKey] || routeMap.hub;
    if (window.parent && window.parent !== window) {
      try { window.parent.postMessage({ source: "rfl-bridge", type: "NAVIGATE_HUB", route: routeKey, view: cfg.view, url: cfg.url }, "*"); return; } catch (e) {}
    }
    window.location.href = cfg.url;
  }

  function createSpriteCanvas(w, h, drawFn) {
    const c = document.createElement("canvas");
    c.width = w * 2; c.height = h * 2;
    const ctx = c.getContext("2d");
    ctx.scale(2, 2);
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
    const drawW = width || 68;
    const drawH = height || 68;
    if (customImg && customImg.complete && customImg.naturalWidth > 0) {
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
      if (el.children.length === 0 && el.textContent && (el.textContent.indexOf("WALKIE-TALKIE") !== -1 || el.textContent.indexOf("SOS Relay & Intercom") !== -1 || el.textContent.indexOf("Marcus Prime (313):") !== -1 || el.textContent.indexOf("Wakan (Trench):") !== -1 || el.textContent.indexOf("Amina Zazzau") !== -1)) {
        el.textContent = lineText;
        break;
      }
    }
  }

  function installBridgeWalkieTalkieGuard() {
    let lastAutoAt = 0, lastLowHullAt = 0;
    function wrapWT() {
      if (!window.RFLWalkieTalkie || typeof window.RFLWalkieTalkie.transmit !== "function") return false;
      if (window.RFLWalkieTalkie._rflBridgePaced) return true;
      const origTransmit = window.RFLWalkieTalkie.transmit;
      window.RFLWalkieTalkie.transmit = function (sector, mood, speakNow) {
        const now = Date.now();
        if (!speakNow) {
          if (mood === "chatter" && now - lastAutoAt < 45000) return;
          if (mood === "lowHull" && now - lastLowHullAt < 50000) return;
          if (mood === "chatter") { lastAutoAt = now; getNextCousinJokeLine(); }
          if (mood === "lowHull") { lastLowHullAt = now; injectSlickBanterIntoWalkieBox("Wakan (Trench): 'Haha, hull's taking heat, cousin—stay out of danger! We got your back.'"); }
        } else { getNextCousinJokeLine(); }
        return origTransmit.call(window.RFLWalkieTalkie, sector, mood, speakNow);
      };
      window.RFLWalkieTalkie._rflBridgePaced = true;
      return true;
    }
    if (!wrapWT()) {
      const iv = setInterval(function () { if (wrapWT()) clearInterval(iv); }, 250);
      setTimeout(function () { clearInterval(iv); }, 6000);
    }
  }

  function isBrawlerUnlockedForFighter(cf) { return Boolean(cf && cf.brawlerUnlocked); }
  function isBrawlerActiveForFighter(cf) { return Boolean(cf && cf.brawlerUnlocked && cf.brawlerActive !== false); }

  function deployCustomFighterToBrawler() {
    const up = loadUpgrades();
    const cf = Object.assign({}, DEFAULT_UPGRADES.customFighter, up.customFighter || {});
    if (cf.brawlerUnlocked) { cf.brawlerActive = !cf.brawlerActive; up.customFighter = cf; saveUpgrades(up); return { ok: true, unlocked: true, active: cf.brawlerActive, fighter: cf }; }
    if (!spendHubAndOre(BRAWLER_DEPLOY_COST_PTS, BRAWLER_DEPLOY_COST_ORE)) return { ok: false, reason: "INSUFFICIENT_FUNDS", fighter: cf };
    cf.enabled = true; cf.brawlerUnlocked = true; cf.brawlerActive = true; cf.deployedAt = Date.now();
    up.customFighter = cf; saveUpgrades(up);
    return { ok: true, unlocked: true, active: true, fighter: cf };
  }

  function liftBrawlerGround(ctx, canvasWidth, canvasHeight, liftPx) {
    if (!ctx || !canvasWidth || !canvasHeight) return;
    const floorY = Math.max(24, canvasHeight - (typeof liftPx === "number" ? liftPx : 42));
    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, floorY); ctx.lineTo(canvasWidth, floorY); ctx.stroke();
    ctx.restore();
  }

  function drawBrawlerFighter(ctx, config, x, y, width, height, animTime) {
    if (!ctx || !config) return false;
    const pal = PALETTES[config.paletteKey] || PALETTES.solar_gold;
    const w = width || 56, h = height || 68, cx = x + w / 2;
    ctx.save();
    ctx.fillStyle = pal.primary; ctx.strokeStyle = pal.trim; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(cx - w * 0.22, y + h * 0.28, w * 0.44, h * 0.34, 6); ctx.fill(); ctx.stroke();
    ctx.restore();
    return true;
  }

  function renderFighterPortraitCanvas(config, powerLevel) {
    return createSpriteCanvas(64, 64, function (ctx, w, h) {
      const pal = PALETTES[(config && config.paletteKey) || "solar_gold"] || PALETTES.solar_gold;
      ctx.fillStyle = "#020617"; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = pal.primary; ctx.strokeStyle = pal.trim; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(14, 34, 36, 22, 6); ctx.fill(); ctx.stroke();
    });
  }

  function applyBrawlerLayoutPolish() {
    if (!document.getElementById("rfl-global-fab-safe-style")) {
      const globalStyle = document.createElement("style");
      globalStyle.id = "rfl-global-fab-safe-style";
      globalStyle.textContent = "#rfl-bridge-fab{top:6px !important;right:8px !important;bottom:auto !important;padding:4px 8px !important;font-size:8.5px !important;opacity:0.92}";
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
    bar.style.cssText = "margin:6px auto;max-width:460px;background:#0b1120;border:1px solid #f59e0b;border-radius:10px;padding:7px 10px;color:#f8fafc;font:700 11px/1.25 system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:space-between;gap:8px";
    function refreshBar() {
      const up = loadUpgrades();
      const cf = up.customFighter || DEFAULT_UPGRADES.customFighter;
      const unlocked = isBrawlerUnlockedForFighter(cf);
      const active = isBrawlerActiveForFighter(cf);
      const lv = Math.min(5, Math.max(1, cf.powerLevel || 1));
      bar.innerHTML = "";
      const left = document.createElement("div");
      left.style.flex = "1";
      left.innerHTML = !unlocked ? '<div style="color:#fbbf24">2D Brawler Custom Slot Locked</div><div style="color:#94a3b8;font-size:10px">Build & level up in ⚡ NEXUS & FORGE, then unlock for 15K PTS + 500T Ore.</div>' : '<div style="color:#fbbf24">' + cf.name + " (" + cf.faction + " • Lv." + lv + "/5) • " + (active ? "DEPLOYED" : "STANDBY") + '</div><div style="color:#38bdf8;font-size:10px">' + (cf.powerStack || "") + " (" + getPowerMultiplier(lv) + "x PWR)</div>";
      const rightBtn = document.createElement("button");
      rightBtn.type = "button";
      rightBtn.style.cssText = "background:#f59e0b;color:#090d16;border:none;border-radius:7px;padding:6px 9px;font:800 10px/1 system-ui,sans-serif;cursor:pointer";
      rightBtn.textContent = !unlocked ? "UNLOCK (15K+500T)" : (active ? "SET STANDBY" : "DEPLOY");
      rightBtn.onclick = function () {
        if (!unlocked) deployCustomFighterToBrawler();
        else { const nextUp = loadUpgrades(); nextUp.customFighter.brawlerActive = !active; saveUpgrades(nextUp); }
        refreshBar();
      };
      bar.appendChild(left); bar.appendChild(rightBtn);
    }
    refreshBar();
    canvas.parentElement.insertBefore(bar, canvas);
    window.addEventListener("rfl:forgeUpdated", refreshBar);
  }

  function getCraftTierCost(sector, curTier) {
    if (sector === "detroit") return ({ 1: { pts: 10000, ore: 0 }, 2: { pts: 25000, ore: 1200 }, 3: { pts: 45000, ore: 2500 }, 4: { pts: 70000, ore: 4000 }, 5: { pts: 100000, ore: 6000 } })[curTier] || { pts: 120000, ore: 8000 };
    if (sector === "wakan") return ({ 1: { pts: 20000, ore: 500 }, 2: { pts: 40000, ore: 2000 }, 3: { pts: 65000, ore: 3500 }, 4: { pts: 95000, ore: 5000 }, 5: { pts: 130000, ore: 7500 } })[curTier] || { pts: 160000, ore: 10000 };
    return ({ 1: { pts: 35000, ore: 1000 }, 2: { pts: 75000, ore: 3000 }, 3: { pts: 110000, ore: 5000 }, 4: { pts: 150000, ore: 7500 }, 5: { pts: 200000, ore: 10000 } })[curTier] || { pts: 250000, ore: 12500 };
  }

  function injectUpgradeShopUI() {
    if (document.getElementById("rfl-bridge-upgrade-root")) return;
    const style = document.createElement("style");
    style.textContent = [
      "#rfl-bridge-fab{position:fixed;top:6px;right:8px;bottom:auto;z-index:9998;background:linear-gradient(135deg,#0f172a,#1e1b4b);color:#fbbf24;border:1.5px solid #f59e0b;border-radius:999px;padding:4px 8px;font:800 8.5px/1 system-ui,-apple-system,sans-serif;cursor:pointer}",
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
      '<div id="rfl-bridge-modal"><div id="rfl-bridge-panel"><div class="rfl-up-head"><strong style="color:#fbbf24;font-size:13px">MARROW NEXUS • TIERS & CUSTOM FORGE</strong><button id="rfl-bridge-close" type="button" style="background:#1e293b;color:#cbd5e1;border:1px solid #334155;border-radius:6px;padding:4px 9px;font-weight:800;cursor:pointer">✕</button></div><div id="rfl-bridge-balances" class="rfl-up-stats"></div><div class="rfl-tabs"><button id="rfl-tab-tiers" class="rfl-tab active" type="button">6-Tier Craft & Systems</button><button id="rfl-tab-skins" class="rfl-tab" type="button">Hero/Villain Powers & Skins</button><button id="rfl-tab-custom" class="rfl-tab" type="button">Create Fighter</button></div><div id="rfl-bridge-body"></div></div></div>';
    document.body.appendChild(root);

    let activeTab = "tiers";
    let selectedRosterId = ROSTER_PRESETS[0].id;

    function renderShop() {
      const bal = syncBridgeWallet(0, 0, 0);
      const up = loadUpgrades();
      const balEl = document.getElementById("rfl-bridge-balances");
      const bodyEl = document.getElementById("rfl-bridge-body");
      if (!balEl || !bodyEl) return;
      balEl.innerHTML = "<span>💎 Spendable Marrow PTS: <strong>" + bal.hubPoints.toLocaleString() + "</strong></span><span>• 🪨 Larimar Ore: <strong>" + bal.larimarOre.toLocaleString() + "T</strong></span><span>• 🏆 Career Legacy: <strong>" + bal.legacyScore.toLocaleString() + "</strong></span>";
      document.getElementById("rfl-tab-tiers").classList.toggle("active", activeTab === "tiers");
      document.getElementById("rfl-tab-skins").classList.toggle("active", activeTab === "skins");
      document.getElementById("rfl-tab-custom").classList.toggle("active", activeTab === "custom");
      bodyEl.innerHTML = "";

      if (activeTab === "tiers") {
        const cDetroit = getCraftTierCost("detroit", up.detroitTier);
        const cWakan = getCraftTierCost("wakan", up.wakanTier);
        const cFleet = getCraftTierCost("fleet", up.fleetTier);
        [
          { key: "detroitTier", sector: "detroit", title: "Marcus Prime '313 Interceptor", sub: "Tier " + up.detroitTier + "/6", cur: up.detroitTier, max: 6, ptsCost: cDetroit.pts, oreCost: cDetroit.ore },
          { key: "wakanTier", sector: "wakan", title: "Wakan Sub • Trench Rig", sub: "Tier " + up.wakanTier + "/6", cur: up.wakanTier, max: 6, ptsCost: cWakan.pts, oreCost: cWakan.ore },
          { key: "fleetTier", sector: "fleet", title: "Vanguard Starfleet Wing", sub: "Tier " + up.fleetTier + "/6", cur: up.fleetTier, max: 6, ptsCost: cFleet.pts, oreCost: cFleet.ore }
        ].forEach(function (item) {
          const maxed = item.cur >= item.max;
          const canAfford = bal.hubPoints >= item.ptsCost && bal.larimarOre >= item.oreCost;
          const row = document.createElement("div");
          row.className = "rfl-up-card";
          row.innerHTML = '<div style="flex:1"><div style="font-size:12px;font-weight:800">' + item.title + '</div><div style="font-size:10px;color:#94a3b8">' + item.sub + "</div></div>";
          const btn = document.createElement("button");
          btn.type = "button"; btn.className = "rfl-up-btn";
          btn.textContent = maxed ? "MAX 6/6" : (Math.round(item.ptsCost / 1000) + "K PTS" + (item.oreCost > 0 ? " + " + item.oreCost + "T" : ""));
          btn.disabled = maxed || !canAfford;
          btn.onclick = function () {
            if (!spendHubAndOre(item.ptsCost, item.oreCost)) return;
            const nextUp = loadUpgrades();
            nextUp[item.key] = Math.min(item.max, (nextUp[item.key] || 1) + 1);
            saveUpgrades(nextUp);
            renderShop();
          };
          row.appendChild(btn); bodyEl.appendChild(row);
        });
      } else if (activeTab === "skins") {
        const preset = ROSTER_PRESETS.find(function (p) { return p.id === selectedRosterId; }) || ROSTER_PRESETS[0];
        const existingSkin = up.customSkins[preset.id] || { suitId: "tactical_striker", auraId: "none", paletteKey: "electric_violet" };
        const curPowerLv = getCharacterPowerLevel(preset.id);
        const nextPwrCost = getPowerLevelCost(curPowerLv);
        const box = document.createElement("div");
        box.className = "rfl-forge-box";
        box.innerHTML = '<div style="font-size:12px;font-weight:800;color:#fbbf24">' + preset.name + " • Lv." + curPowerLv + "/5 (" + (POWER_RANK_TITLES[curPowerLv] || "Initiate") + ")</div>";
        const heroSelect = document.createElement("select"); heroSelect.className = "rfl-select"; heroSelect.style.marginTop = "8px";
        ROSTER_PRESETS.forEach(function (r) { const opt = document.createElement("option"); opt.value = r.id; opt.textContent = r.name; if (r.id === preset.id) opt.selected = true; heroSelect.appendChild(opt); });
        heroSelect.onchange = function () { selectedRosterId = heroSelect.value; renderShop(); };
        box.appendChild(heroSelect);
        const palSel = document.createElement("select"); palSel.className = "rfl-select"; palSel.style.marginTop = "8px";
        Object.keys(PALETTES).forEach(function (pk) { const opt = document.createElement("option"); opt.value = pk; opt.textContent = PALETTES[pk].label; if (pk === existingSkin.paletteKey) opt.selected = true; palSel.appendChild(opt); });
        box.appendChild(palSel);
        const applySkinBtn = document.createElement("button"); applySkinBtn.type = "button"; applySkinBtn.className = "rfl-up-btn alt"; applySkinBtn.style.cssText = "margin-top:8px;width:100%"; applySkinBtn.textContent = "SAVE SKIN LOADOUT";
        applySkinBtn.onclick = function () { const nextUp = loadUpgrades(); nextUp.customSkins[preset.id] = Object.assign({}, existingSkin, { paletteKey: palSel.value }); saveUpgrades(nextUp); renderShop(); };
        box.appendChild(applySkinBtn);
        const pwrBtn = document.createElement("button"); pwrBtn.type = "button"; pwrBtn.className = "rfl-up-btn pwr"; pwrBtn.style.cssText = "margin-top:8px;width:100%";
        pwrBtn.textContent = curPowerLv >= 5 ? "MAX POWER LV.5" : ("UPGRADE POWER (" + Math.round(nextPwrCost.pts / 1000) + "K+" + nextPwrCost.ore + "T)");
        pwrBtn.disabled = curPowerLv >= 5 || bal.hubPoints < nextPwrCost.pts || bal.larimarOre < nextPwrCost.ore;
        pwrBtn.onclick = function () { if (!spendHubAndOre(nextPwrCost.pts, nextPwrCost.ore)) return; const nextUp = loadUpgrades(); nextUp.characterPowerLevels[preset.id] = Math.min(5, curPowerLv + 1); saveUpgrades(nextUp); renderShop(); };
        box.appendChild(pwrBtn);
        bodyEl.appendChild(box);
      } else {
        const cf = Object.assign({}, DEFAULT_UPGRADES.customFighter, up.customFighter || {});
        const box = document.createElement("div"); box.className = "rfl-forge-box";
        const nameInput = document.createElement("input"); nameInput.className = "rfl-input"; nameInput.value = cf.name || "Sovereign Custom"; box.appendChild(nameInput);
        const saveBtn = document.createElement("button"); saveBtn.type = "button"; saveBtn.className = "rfl-up-btn"; saveBtn.style.cssText = "margin-top:8px;width:100%"; saveBtn.textContent = "SAVE FORGED FIGHTER";
        saveBtn.onclick = function () { const nextUp = loadUpgrades(); nextUp.customFighter = Object.assign({}, cf, { enabled: true, name: (nameInput.value || "Sovereign Custom").trim(), updatedAt: Date.now() }); saveUpgrades(nextUp); renderShop(); };
        box.appendChild(saveBtn);
        bodyEl.appendChild(box);
      }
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

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootBridgeEnhancements);
  else bootBridgeEnhancements();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () { navigator.serviceWorker.register(getRootPrefix() + "sw.js").catch(function () {}); });
  }

  window.navigateHubRoute = navigateHubRoute;
  window.RFLBridge = {
    version: "3.44.0",
    tweaks: window.RFLGameTweaks || null,
    getRootPrefix: getRootPrefix,
    navigate: navigateHubRoute,
    syncWallet: syncBridgeWallet,
    getUpgrades: loadUpgrades,
    getTier: function (sector) { const up = loadUpgrades(); return sector === "detroit" ? up.detroitTier : sector === "wakan" ? up.wakanTier : sector === "fleet" ? up.fleetTier : 1; },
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
    fireAtChoppers: fireAtDetroitHelicopters,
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

  (function loadRFLGameTweaks() {
    if (document.getElementById("rfl-game-tweaks-script")) return;
    const s = document.createElement("script");
    s.id = "rfl-game-tweaks-script";
    s.src = getRootPrefix() + "rfl-game-tweaks.js?v=4.9.21";
    s.defer = true;
    s.onload = function () { if (window.RFLGameTweaks && window.RFLBridge) window.RFLBridge.tweaks = window.RFLGameTweaks; };
    s.onerror = function () { if (s.src.indexOf("../") !== -1) s.src = "./rfl-game-tweaks.js?v=4.9.21"; };
    (document.head || document.body || document.documentElement).appendChild(s);
  })();

  (function loadRFLVanguardCampaigns() {
    if (document.getElementById("rfl-vanguard-campaigns-script")) return;
    const v = document.createElement("script");
    v.id = "rfl-vanguard-campaigns-script";
    v.src = getRootPrefix() + "rfl-vanguard-campaigns.js?v=2.2";
    v.defer = true;
    v.onerror = function () { if (v.src.indexOf("../") !== -1) v.src = "./rfl-vanguard-campaigns.js?v=2.2"; };
    (document.head || document.body || document.documentElement).appendChild(v);
  })();
})();
