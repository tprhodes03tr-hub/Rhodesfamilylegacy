(function initRFLBridge() {
  "use strict";

  const BRIDGE_VERSION = "3.58.0-SCIFI-FX";
  const SHARED_WALLET_KEY = "rfl_legacy_save_v1";
  const LEGACY_WALLET_KEY = "rhodes_legacy_wallet";
  const BRIDGE_UPGRADES_KEY = "rfl_bridge_upgrades_v1";
  const BRAWLER_DEPLOY_COST_PTS = 15000;
  const BRAWLER_DEPLOY_COST_ORE = 500;
  const SPRITE_SCALE_BOOST = 1.3;
  const TWEAKS_CACHE_TAG = "4.9.33";
  const CAMPAIGNS_CACHE_TAG = "2.91";
  const DETROIT_313_CACHE_TAG = "1.0.3";
  const REPO_PAGES_BASE = "https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/";

  const CAMPAIGN_SPRITE_MAP = {
    detroitPlayer: "marcus-prime-313-helix.png",
    detroitCycle: "marcus-prime-313-cycle-helix.png",
    zokitoAssist: "zokito-star-interceptor-helix.png",
    arboralTank: "1796936787369.png",
    ouroborosCarFront: "ouroboros-car-front.png",
    ouroborosCarRear: "ouroboros-car-rear.png",
    ouroborosCarSide: "ouroboros-car-side.png",
    ouroborosTruckFront: "ouroboros-truck-front.png",
    ouroborosTruckRear: "ouroboros-truck-rear.png",
    ouroborosTruckSide: "ouroboros-truck-side.png",
    wakanPlayer: "wakan-sub-side-helix.png",
    chronolockSub: "Screenshot_20261209_145128_Google(2)(1).png",
    dreadHarmonicSub: "Screenshot_20261209_145128_Google(3)(1).png",
    gnawbiteSub: "gnawbite-sub.png",
    magmaWeaver: "magma-weaver.png",
    fleetPlayer: "vanguard-starship-top-helix.png",
    chronolockFleetShip: "Screenshot_20261209_145148_Google(3)(1).png",
    dreadHarmonicFleetShip: "Screenshot_20261209_145148_Google(2)(1).png",
    chronolockShipDown: "chronolock-ship-down.png",
    chronolockShipSide: "chronolock-ship-side.png"
  };

  // Star Fleet Chrono-Lock tuning: tone down his power & increase Vanguard surge takedown damage
  const CHRONOLOCK_STARFLEET_POWER_SCALE = 0.65;
  const FLEET_BEAM_DMG = 340;
  const FLEET_SURGE_DMG = 680;
  const CHRONOLOCK_VULNERABILITY_MULT = 1.65;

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
    detroit: CAMPAIGN_SPRITE_MAP.detroitPlayer,
    wakan: CAMPAIGN_SPRITE_MAP.wakanPlayer,
    fleet: CAMPAIGN_SPRITE_MAP.fleetPlayer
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
      { id: "arboral_tank", name: "ARBORAL TANK", spriteKey: "arboralTank", title: "Ouroboros Arboral Siege Tank", threat: "Incoming Missile & Electric Beam Barrage", hull: "#14532d", trim: "#22c55e", core: "#fde047", banter: "Marcus Prime (313): 'Arboral Tank pushing down the lane—keep your dome charged and fire back!'" },
      { id: "apex_volt", name: "APEX VOLT", spriteKey: "ouroborosCarFront", title: "Ouroboros High-Voltage Enforcer", threat: "Twin Arc-Lightning Pursuit on the Freeway", hull: "#0f172a", trim: "#eab308", core: "#38bdf8", banter: "Wakan (Trench): 'Haha, Apex Volt thinks he can lock down the Freeway? Light him up, cousin!'" },
      { id: "dread_harmonic", name: "DREAD HARMONIC", spriteKey: "ouroborosTruckSide", title: "Ouroboros Sonic Disruptor", threat: "Sub-Bass Shockwave & Pursuit Lock", hull: "#1e0936", trim: "#c084fc", core: "#f43f5e", banter: "Marcus Prime (313): 'Dread Harmonic is hitting the Freeway frequency—hold your line and counter!'" }
    ],
    wakan: [
      { id: "chrono_lock", name: "CHRONO-LOCK", spriteKey: "chronolockSub", title: "THREAT: CHRONOLOCK • Abyssal Drill Sub", threat: "Rotary Drill Breach & Electric Pulse Volley", hull: "#2b0902", trim: "#f59e0b", core: "#fde047", banter: "Wakan (Trench): 'THREAT: CHRONOLOCK — Chronolock's drill sub is locking onto the trench!'" },
      { id: "dread_harmonic", name: "DREAD HARMONIC", spriteKey: "dreadHarmonicSub", title: "THREAT: DREAD HARMONIC • Abyssal Sonic Sub", threat: "Twin Sonic Fins & Electric Beam Sweep", hull: "#1e0936", trim: "#c084fc", core: "#f43f5e", banter: "Wakan (Trench): 'THREAT: DREAD HARMONIC — Dread Harmonic's sub is sweeping the trench!'" }
    ],
    fleet: [
      { id: "chrono_lock", name: "CHRONO-LOCK", spriteKey: "chronolockFleetShip", sideSpriteKey: "chronolockShipSide", title: "THREAT: CHRONOLOCK • Orbital Flagship", threat: "Electric Beam & Pulse Barrage (Weakened Stasis)", powerScale: CHRONOLOCK_STARFLEET_POWER_SCALE, hull: "#1c1917", trim: "#eab308", core: "#38bdf8", banter: "Starfleet: 'THREAT: CHRONOLOCK — Chronolock's flagship is warping into sector!'" },
      { id: "dread_harmonic", name: "DREAD HARMONIC", spriteKey: "dreadHarmonicFleetShip", sideSpriteKey: "chronolockShipSide", title: "THREAT: DREAD HARMONIC • Siege Dreadnought", threat: "Harmonic Pulse & Electric Beam Lock", powerScale: 0.80, hull: "#1e0936", trim: "#c084fc", core: "#f43f5e", banter: "Starfleet: 'THREAT: DREAD HARMONIC — Dread Harmonic's dreadnought is charging weapons!'" }
    ]
  };

  const ROSTER_PRESETS = [
    { id: "marcus_prime", name: "Marcus Prime", faction: "Vanguard", role: "Living Nexus • Bio-Electric Dynamo", accent: "#a855f7", power: "Electric Bolt & Marrow Globe Convergence" },
    { id: "nenambi_prime", name: "Nénambi Prime", faction: "Vanguard", role: "Frequency Sovereign • Bronze Bell Strategist", accent: "#f59e0b", power: "Solar Sovereign Resonance (Marrow Flash)" },
    { id: "simeonic_prime", name: "Simeonic Prime", faction: "Vanguard", role: "Sovereign Vanguard • Heavy Tactician", accent: "#38bdf8", power: "Solar Lion Surge & Kinetic Overdrive" },
    { id: "wakan", name: "Wakan", faction: "Vanguard", role: "Trench & Orbital Commander", accent: "#2dd4bf", power: "Abyssal Sonar & Interceptor Grid" },
    { id: "zokito", name: "Zokito", faction: "Vanguard", role: "Orbital Interceptor & Extraction Ace", accent: "#38bdf8", power: "Orbital Rail-Cannon & Wingman Triad" },
    { id: "amina_zazzau", name: "Amina Zazzau", faction: "Vanguard", role: "Sovereign Warrior Queen • Orbital Wing", accent: "#f43f5e", power: "United Vanguard Bloodline Beam" },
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

  // --- SCI-FI 3D COMMAND DECK FX OVERLAY (SAFE ON NON-BRAWLER SCREENS) ---
  const commandDeckFX = {
    mounted: false,
    setStatus(text, alertMode) {
      const el = document.getElementById("rfl-tel-top");
      const ov = document.getElementById("rfl-holo-overlay");
      if (el && text) el.textContent = text;
      if (ov) ov.classList.toggle("rfl-alert", Boolean(alertMode));
    },
    pulseAlert(ms) {
      const ov = document.getElementById("rfl-holo-overlay");
      if (!ov) return;
      ov.classList.add("rfl-alert");
      playLockChime();
      setTimeout(function () { ov.classList.remove("rfl-alert"); }, ms || 500);
    }
  };

  function playLockChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.18);
    } catch (_) {}
  }

  function mountCommandDeckHoloFX() {
    if (commandDeckFX.mounted || !document.body || !document.head) return;
    if (isBrawlerPageContext()) return;
    if (document.getElementById("rfl-holo-overlay")) {
      commandDeckFX.mounted = true;
      return;
    }

    const style = document.createElement("style");
    style.id = "rfl-fx-styles";
    style.textContent = [
      "#rfl-holo-overlay{position:fixed;inset:0;pointer-events:none;z-index:8990;overflow:hidden;font-family:'Courier New',monospace}",
      "#rfl-holo-scanlines{position:absolute;inset:0;background:repeating-linear-gradient(to bottom,rgba(0,240,255,0.025) 0px,rgba(0,240,255,0.025) 1px,transparent 1px,transparent 3px);opacity:0.65}",
      "#rfl-holo-sweep{position:absolute;left:0;right:0;height:110px;background:linear-gradient(to bottom,transparent,rgba(0,229,255,0.07) 50%,rgba(255,204,0,0.12) 85%,transparent);animation:rflSweep 7.5s linear infinite}",
      "@keyframes rflSweep{0%{transform:translateY(-130px)}100%{transform:translateY(110vh)}}",
      "#rfl-holo-vignette{position:absolute;inset:0;box-shadow:inset 0 0 75px rgba(0,195,255,0.16),inset 0 0 16px rgba(0,240,255,0.22)}",
      ".rfl-bracket{position:absolute;width:28px;height:28px;border:2px solid rgba(0,238,255,0.7);filter:drop-shadow(0 0 5px rgba(0,238,255,0.5))}",
      ".rfl-tl{top:10px;left:10px;border-right:none;border-bottom:none}",
      ".rfl-tr{top:10px;right:10px;border-left:none;border-bottom:none}",
      ".rfl-bl{bottom:10px;left:10px;border-right:none;border-top:none}",
      ".rfl-br{bottom:10px;right:10px;border-left:none;border-top:none}",
      ".rfl-telemetry{position:absolute;font-size:10px;letter-spacing:1.3px;text-transform:uppercase;color:rgba(0,238,255,0.85);text-shadow:0 0 5px rgba(0,238,255,0.5);padding:3px 7px;background:rgba(2,16,28,0.45);border-left:2px solid rgba(255,204,0,0.85)}",
      "#rfl-tel-top{top:12px;left:44px}",
      "#rfl-tel-bottom{bottom:12px;right:44px;border-left:none;border-right:2px solid rgba(255,204,0,0.85)}",
      "#rfl-holo-overlay.rfl-alert #rfl-holo-vignette{box-shadow:inset 0 0 85px rgba(255,196,0,0.26),inset 0 0 22px rgba(255,196,0,0.42)}",
      "#rfl-holo-overlay.rfl-alert .rfl-bracket{border-color:rgba(255,204,0,0.9)}"
    ].join("");
    document.head.appendChild(style);

    const overlay = document.createElement("div");
    overlay.id = "rfl-holo-overlay";
    overlay.innerHTML =
      '<div id="rfl-holo-scanlines"></div>' +
      '<div id="rfl-holo-sweep"></div>' +
      '<div id="rfl-holo-vignette"></div>' +
      '<div class="rfl-bracket rfl-tl"></div>' +
      '<div class="rfl-bracket rfl-tr"></div>' +
      '<div class="rfl-bracket rfl-bl"></div>' +
      '<div class="rfl-bracket rfl-br"></div>' +
      '<div class="rfl-telemetry" id="rfl-tel-top">COMMAND DECK // 313-WAKAN-ORBIT</div>' +
      '<div class="rfl-telemetry" id="rfl-tel-bottom">SYNC: <span id="rfl-fx-clock">--:--:--</span></div>';
    document.body.appendChild(overlay);

    const clockEl = document.getElementById("rfl-fx-clock");
    setInterval(function () {
      const now = new Date();
      if (clockEl) clockEl.textContent = now.toTimeString().split(" ")[0];
    }, 1000);

    document.addEventListener("click", function (e) {
      const target = e.target;
      if (!target || isBrawlerPageContext()) return;
      if (target.tagName === "BUTTON" || target.closest("button") || target.closest("a")) {
        const txt = ((target.textContent || "") + " " + (target.id || "")).toLowerCase();
        if (txt.indexOf("313") !== -1 || txt.indexOf("detroit") !== -1) {
          commandDeckFX.setStatus("SECTOR LOCK // DETROIT '313 GRID", false);
        } else if (txt.indexOf("wakan") !== -1 || txt.indexOf("trench") !== -1 || txt.indexOf("sub") !== -1) {
          commandDeckFX.setStatus("SECTOR LOCK // WAKAN TRENCH", false);
        } else if (txt.indexOf("fleet") !== -1 || txt.indexOf("orbit") !== -1 || txt.indexOf("star") !== -1) {
          commandDeckFX.setStatus("SECTOR LOCK // ORBITAL RELAY", false);
        }
        commandDeckFX.pulseAlert(400);
      }
    });

    commandDeckFX.mounted = true;
  }

  function getRootPrefix() {
    const pathLower = window.location.pathname.toLowerCase();
    const inSubfolder = pathLower.indexOf("/vanguard/") !== -1 || pathLower.endsWith("/vanguard");
    return inSubfolder ? "../" : "./";
  }

  function isBrawlerPageContext() {
    const brawlerCanvas = document.getElementById("brawlerCanvas");
    if (brawlerCanvas && brawlerCanvas.offsetParent !== null) return true;

    const brawlerPortal = document.getElementById("portal-brawler");
    if (brawlerPortal && !brawlerPortal.classList.contains("hidden") && brawlerPortal.offsetParent !== null) {
      return true;
    }

    if (document.getElementById("runnerCanvas") || document.getElementById("subCanvas") || document.getElementById("spaceCanvas")) {
      return false;
    }

    const p = window.location.pathname.toLowerCase();
    if (p.indexOf("/vanguard") !== -1) return true;

    const activeHeading = Array.from(document.querySelectorAll("h1, h2, h3")).find(function (el) {
      return el.offsetParent !== null;
    });
    const headTxt = (activeHeading && activeHeading.innerText ? activeHeading.innerText : "").toLowerCase();
    return (
      headTxt.indexOf("unified combat portal") !== -1 ||
      headTxt.indexOf("side brawler") !== -1 ||
      headTxt.indexOf("hero vs. villain") !== -1 ||
      headTxt.indexOf("apex finale") !== -1
    );
  }

  function removeFleetSurgeOverlayIfAny() {
    ["rfl-fleet-surge-canvas", "rfl-sector-tactical-canvas"].forEach(function (id) {
      const existing = document.getElementById(id);
      if (existing && existing.parentElement) existing.parentElement.removeChild(existing);
    });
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
    fleetTrinityUntil: 0,
    fleetSurgeIsHeavy: false,
    fleetSurgeStartedAt: 0,
    lastFleetDamageAt: 0,
    fallingShip: null,
    sparks: [],
    lastShieldClickAt: 0,
    lastX: null,
    lastY: null,
    lastFleetShipX: null,
    lastFleetShipY: null,
    activeBossBySector: {},
    bossIndexBySector: { detroit: 0, wakan: 0, fleet: 0 },
    lastBossAnnounceAt: { detroit: 0, wakan: 0, fleet: 0 },
    lastFreewayCh2LapAnnounced: 0,
    lastWakanWaveSeen: 0,
    wakanStage: "rigs_1"
  };

  let fleetTargetBankOffsetPx = 0;

  function nudgeFleetShipPosition(deltaRatio) {
    fleetTargetBankOffsetPx = Math.max(-110, Math.min(110, fleetTargetBankOffsetPx + deltaRatio * 240));
  }

  function spawnFleetSparks(x, y, count) {
    for (let i = 0; i < (count || 10); i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 4.2;
      marcusShieldState.sparks.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1,
        color: i % 2 === 0 ? "#fde047" : "#fb923c"
      });
    }
  }

  function drainChronolockAndBossTargets(dmgAmount, isSurge, ts) {
    const dmg = Math.max(15, Math.round(Number(dmgAmount || 0)));
    const bossTargets = [
      window.spaceBoss,
      window.boss,
      window.activeBoss,
      window.fleetBoss,
      window.gameState && window.gameState.boss,
      window.gameState && window.gameState.spaceBoss,
      window.state && window.state.boss,
      window.nexusState && window.nexusState.boss
    ];

    bossTargets.forEach(function (b) {
      if (!b || typeof b !== "object") return;
      ["hp", "health", "currentHp", "hull", "shield"].forEach(function (k) {
        if (typeof b[k] === "number" && b[k] > 0) {
          b[k] = Math.max(0, b[k] - dmg);
        }
      });
    });

    const pools = [window.spaceEnemies, window.enemies, window.gameState && window.gameState.enemies];
    pools.forEach(function (list) {
      if (!Array.isArray(list)) return;
      for (let i = list.length - 1; i >= 0; i--) {
        const e = list[i];
        if (!e || typeof e !== "object") continue;
        if (typeof e.hp === "number" && e.hp > 0) {
          e.hp = Math.max(0, e.hp - dmg);
        } else if (typeof e.health === "number" && e.health > 0) {
          e.health = Math.max(0, e.health - dmg);
        }
      }
    });

    try {
      const dropPct = isSurge ? 28 : 14;
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const val = node.nodeValue || "";
        if (/CHRONO-?LOCK/i.test(val) && /(\d+)%/.test(val)) {
          node.nodeValue = val.replace(/(\d+)%/, function (_, pct) {
            return Math.max(0, parseInt(pct, 10) - dropPct) + "%";
          });
        }
      }
    } catch (_) {}

    try {
      window.dispatchEvent(new CustomEvent("rfl:fleetBossDamaged", {
        detail: {
          damage: dmg,
          isSurge: Boolean(isSurge),
          chronolockScale: CHRONOLOCK_STARFLEET_POWER_SCALE,
          timestamp: ts || Date.now()
        }
      }));
    } catch (_) {}
  }

  function launchFallingDamagedFlagship(x, y) {
    if (marcusShieldState.fallingShip && marcusShieldState.fallingShip.active) return;
    marcusShieldState.fallingShip = {
      active: true,
      x: x || 180,
      y: y || 52,
      vx: (Math.random() > 0.5 ? 0.5 : -0.5),
      vy: 0.9,
      angle: 0,
      spin: (Math.random() > 0.5 ? 1 : -1) * 0.026,
      lastSparkAt: 0
    };
    spawnFleetSparks(x || 180, y || 52, 16);
  }

  function renderBridgeFleetBeamAndFall(ctx, w, h, now) {
    const ts = now || Date.now();
    const midX = typeof marcusShieldState.lastFleetShipX === "number"
      ? marcusShieldState.lastFleetShipX
      : (w * 0.50 + fleetTargetBankOffsetPx);
    const midY = typeof marcusShieldState.lastFleetShipY === "number"
      ? marcusShieldState.lastFleetShipY - 24
      : (h * 0.68);
    const targetX = midX;
    const targetY = 34;

    const fs = marcusShieldState.fallingShip;
    if (fs && fs.active) {
      fs.x += fs.vx;
      fs.y += fs.vy;
      fs.vy += 0.036;
      fs.angle += fs.spin;

      if (ts - fs.lastSparkAt > 95) {
        fs.lastSparkAt = ts;
        spawnFleetSparks(fs.x, fs.y, 5);
      }

      if (fs.y > h + 46) {
        fs.active = false;
        spawnFleetSparks(fs.x, h - 10, 14);
      } else {
        const sideSpr = BRIDGE_SPRITES.chronolockShipSide;
        ctx.save();
        ctx.translate(fs.x, fs.y);
        ctx.rotate(fs.angle);
        if (sideSpr && sideSpr.complete && sideSpr.naturalWidth > 0) {
          ctx.drawImage(sideSpr, -34, -22, 68, 44);
        }
        ctx.restore();
      }
    }

    for (let i = marcusShieldState.sparks.length - 1; i >= 0; i--) {
      const sp = marcusShieldState.sparks[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life -= 0.045;
      if (sp.life <= 0) {
        marcusShieldState.sparks.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, sp.life);
      ctx.fillStyle = sp.color;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (ts >= marcusShieldState.fleetTrinityUntil) return;

    const isHeavy = marcusShieldState.fleetSurgeIsHeavy;
    const baseHalfW = isHeavy ? 20 : 14;
    const tipHalfW = isHeavy ? 13 : 9;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    ctx.strokeStyle = "rgba(56, 189, 248, 0.26)";
    ctx.lineWidth = baseHalfW * 2.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(midX, midY);
    ctx.lineTo(targetX, targetY);
    ctx.stroke();

    const bands = [
      { offset: -0.58, color: "rgba(251, 191, 36, 0.80)", width: 6.0 },
      { offset: 0.00,  color: "rgba(56, 189, 248, 0.78)",  width: 7.0 },
      { offset: 0.58,  color: "rgba(192, 132, 252, 0.80)", width: 6.0 }
    ];

    bands.forEach(function (b) {
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.width * (isHeavy ? 1.3 : 1.0);
      ctx.beginPath();
      ctx.moveTo(midX + baseHalfW * b.offset, midY);
      ctx.lineTo(targetX + tipHalfW * b.offset, targetY);
      ctx.stroke();
    });

    const flareR = (isHeavy ? 24 : 17) + Math.sin(ts * 0.025) * 3;
    const grad = ctx.createRadialGradient(targetX, targetY, 2, targetX, targetY, flareR);
    grad.addColorStop(0, "rgba(255, 255, 255, 0.88)");
    grad.addColorStop(0.45, "rgba(56, 189, 248, 0.58)");
    grad.addColorStop(1, "rgba(168, 85, 247, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(targetX, targetY, flareR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (ts - marcusShieldState.lastFleetDamageAt >= 180) {
      marcusShieldState.lastFleetDamageAt = ts;
      const tierMult = 1 + (Math.min(6, Math.max(1, loadUpgrades().fleetTier || 1)) - 1) * 0.25;
      const rawDmg = (isHeavy ? FLEET_SURGE_DMG : FLEET_BEAM_DMG) * tierMult * CHRONOLOCK_VULNERABILITY_MULT;
      drainChronolockAndBossTargets(rawDmg, isHeavy, ts);
      spawnFleetSparks(targetX, targetY, 6);
    }

    if (isHeavy && (ts - marcusShieldState.fleetSurgeStartedAt) >= 750) {
      launchFallingDamagedFlagship(targetX, targetY);
    }
  }

  function triggerFleet3ShipSurge(options) {
    removeFleetSurgeOverlayIfAny();
    if (isBrawlerPageContext()) {
      triggerTrinityVortexSurge(options);
      return;
    }
    const now = Date.now();
    const dur = (options && typeof options.durationMs === "number") ? options.durationMs : 4200;
    marcusShieldState.aegisUntil = Math.max(marcusShieldState.aegisUntil, now + dur);
    marcusShieldState.fleetTrinityUntil = Math.max(marcusShieldState.fleetTrinityUntil, now + dur);
    marcusShieldState.fleetSurgeIsHeavy = true;
    marcusShieldState.fleetSurgeStartedAt = now;
    marcusShieldState.lastFleetDamageAt = 0;

    commandDeckFX.setStatus("ALERT // TRINITY BLOODLINE SURGE", true);
    drainChronolockAndBossTargets(
      Math.round(FLEET_SURGE_DMG * CHRONOLOCK_VULNERABILITY_MULT),
      true,
      now
    );

    if (window.RFLCampaigns && typeof window.RFLCampaigns.triggerWomenTrinitySurge === "function") {
      window.RFLCampaigns.triggerWomenTrinitySurge(dur);
    }
    if (window.RFLGameTweaks) {
      if (typeof window.RFLGameTweaks.triggerCompanionSurge === "function") {
        window.RFLGameTweaks.triggerCompanionSurge("fleet");
      } else if (typeof window.RFLGameTweaks.triggerTrinitySurge === "function") {
        window.RFLGameTweaks.triggerTrinitySurge("fleet");
      }
    }
    injectSlickBanterIntoWalkieBox("✦ TRINITY PRIME BLOODLINE SURGE! Chrono-Lock weakened & taking heavy hit!");
    try {
      window.dispatchEvent(new CustomEvent("rfl:fleet3ShipSurgeTriggered", { detail: { startedAt: now, durationMs: dur } }));
    } catch (e) {}
  }

  const trinityVortexState = { active: false, startedAt: 0, durationMs: 3600, originXRatio: 0.24, originYRatio: 0.62, vortexOnlyUntil: 0 };

  function triggerTrinityVortexSurge(options) {
    const now = Date.now();
    const opts = options || {};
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
    else if (next === "boss_ship") rotateSyndicateBoss("wakan", true);
    return next;
  }

  function getActiveSyndicateBoss(sector) {
    const sec = sector || "detroit";
    const list = OUROBOROS_SYNDICATE_BOSSES[sec] || OUROBOROS_SYNDICATE_BOSSES.detroit;
    if (!marcusShieldState.activeBossBySector[sec]) marcusShieldState.activeBossBySector[sec] = list[0];
    return marcusShieldState.activeBossBySector[sec];
  }

  function rotateSyndicateBoss(sector, forceAnnounce) {
    const sec = sector || "detroit";
    const list = OUROBOROS_SYNDICATE_BOSSES[sec] || OUROBOROS_SYNDICATE_BOSSES.detroit;
    const curIdx = typeof marcusShieldState.bossIndexBySector[sec] === "number" ? marcusShieldState.bossIndexBySector[sec] : 0;
    const nextIdx = (curIdx + 1) % list.length;
    marcusShieldState.bossIndexBySector[sec] = nextIdx;
    const chosen = list[nextIdx];
    marcusShieldState.activeBossBySector[sec] = chosen;
    const now = Date.now();
    if (forceAnnounce || now - (marcusShieldState.lastBossAnnounceAt[sec] || 0) > 2500) {
      marcusShieldState.lastBossAnnounceAt[sec] = now;
      showSyndicateBossBanner(sec, chosen);
      if (chosen && chosen.banter) injectSlickBanterIntoWalkieBox(chosen.banter);
    }
    return chosen;
  }

  function showSyndicateBossBanner(sector, bossObj) {
    if (!bossObj || !document.body) return;
    commandDeckFX.setStatus("THREAT // " + bossObj.name + " [" + sector.toUpperCase() + "]", true);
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

  function announceSyndicateBoss(sector, specificBossId) {
    const sec = sector || "detroit";
    const list = OUROBOROS_SYNDICATE_BOSSES[sec] || OUROBOROS_SYNDICATE_BOSSES.detroit;
    let chosen = specificBossId ? list.find(function (b) { return b.id === specificBossId; }) : null;
    if (!chosen) {
      const idx = marcusShieldState.bossIndexBySector[sec] || 0;
      chosen = list[idx % list.length];
      marcusShieldState.bossIndexBySector[sec] = (idx + 1) % list.length;
    }
    marcusShieldState.activeBossBySector[sec] = chosen;
    marcusShieldState.lastBossAnnounceAt[sec] = Date.now();
    showSyndicateBossBanner(sec, chosen);
    if (chosen && chosen.banter) injectSlickBanterIntoWalkieBox(chosen.banter);
    return chosen;
  }

  function loadBridgeSpriteMap() {
    const prefix = getRootPrefix();
    const map = {};
    Object.keys(CAMPAIGN_SPRITE_MAP).forEach(function (key) {
      const file = CAMPAIGN_SPRITE_MAP[key];
      const candidates = Array.from(new Set([
        prefix + file,
        "./" + file,
        "../" + file,
        REPO_PAGES_BASE + file
      ]));
      let idx = 0;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onerror = function () {
        idx += 1;
        if (idx < candidates.length) img.src = candidates[idx];
      };
      img.src = candidates[0];
      map[key] = img;
    });
    return map;
  }

  const BRIDGE_SPRITES = loadBridgeSpriteMap();

  function drawBridgeSprite(ctx, img, x, y, w, h, compositeMode) {
    if (!ctx || !img || !img.complete || !(img.naturalWidth > 0)) return false;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    if (compositeMode) {
      ctx.globalCompositeOperation = compositeMode;
    }
    ctx.drawImage(img, x - w * 0.5, y - h * 0.5, w, h);
    ctx.restore();
    return true;
  }

  function drawSyndicateBossCraft(ctx, sector, bossIdOrObj, x, y, width, height) {
    if (!ctx) return false;
    const sec = sector || "detroit";
    const boss = (bossIdOrObj && typeof bossIdOrObj === "object") ? bossIdOrObj : getActiveSyndicateBoss(sec);
    const w = Math.min(180, Math.max(44, width || (sec === "wakan" ? 168 : sec === "fleet" ? 132 : 84)));
    const h = Math.min(148, Math.max(40, height || (sec === "wakan" ? 86 : sec === "fleet" ? 138 : 104)));
    const spr = (sec === "fleet" && boss.sideSpriteKey && BRIDGE_SPRITES[boss.sideSpriteKey])
      ? BRIDGE_SPRITES[boss.sideSpriteKey]
      : (boss.spriteKey ? BRIDGE_SPRITES[boss.spriteKey] : null);

    if (spr && spr.complete && spr.naturalWidth > 0) {
      return drawBridgeSprite(ctx, spr, x, y, w, h, null);
    }
    return false;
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
    marcusShieldState.activeUntil = Math.max(marcusShieldState.activeUntil, now + (typeof customDurationMs === "number" ? customDurationMs : 4200 + tier * 350));
    marcusShieldState.shockwaveStartedAt = now;

    if (window.RFLCampaigns && typeof window.RFLCampaigns.activateKineticDome === "function") {
      window.RFLCampaigns.activateKineticDome(5500);
    }
    if (window.RFLGameTweaks && typeof window.RFLGameTweaks.handleKineticShieldButton === "function") {
      window.RFLGameTweaks.handleKineticShieldButton();
    }
    return { sector: "detroit", tier: tier, activeUntil: marcusShieldState.activeUntil };
  }

  function triggerCampaignFireVolley() {
    const c = document.getElementById("runnerCanvas") || document.querySelector("canvas");
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 260;
    const px = typeof marcusShieldState.lastX === "number" ? marcusShieldState.lastX : w * 0.5;
    const py = typeof marcusShieldState.lastY === "number" ? marcusShieldState.lastY : h * 0.76;

    if (window.RFLCampaigns && typeof window.RFLCampaigns.fireKineticMissilesAndProjectiles === "function") {
      window.RFLCampaigns.fireKineticMissilesAndProjectiles(px, py, w, h);
    }
  }

  function isMarcusShieldActive() { return Date.now() < marcusShieldState.activeUntil; }

  function drawMarcusShieldDome(ctx, x, y, drawW, drawH, tier) {
    const now = Date.now();
    const active = now < marcusShieldState.activeUntil;
    const waveElapsed = now - marcusShieldState.shockwaveStartedAt;
    const waveActive = waveElapsed >= 0 && waveElapsed <= marcusShieldState.shockwaveDurationMs;
    if (!active && !waveActive) return;
    const domeRx = Math.max(drawW, drawH) * (0.52 + (Math.min(6, Math.max(1, tier || 1))) * 0.02);
    const domeRy = domeRx * 0.94;
    ctx.save();
    if (active) {
      ctx.fillStyle = "rgba(56, 189, 248, 0.14)";
      ctx.strokeStyle = "rgba(125, 211, 252, 0.85)";
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.ellipse(x, y, domeRx, domeRy, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (waveActive) {
      const progress = waveElapsed / marcusShieldState.shockwaveDurationMs;
      ctx.strokeStyle = "rgba(251, 191, 36, " + (1 - progress).toFixed(2) + ")";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(x, y, domeRx * (1 + progress * 1.2), 0, Math.PI * 2);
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
      if (target.closest("#rfl-bridge-modal, #rfl-sector-squad-bar")) return;
      const label = ((target.textContent || "") + " " + (target.id || "")).toLowerCase();

      if (label.indexOf("assist") !== -1 || label.indexOf("radio check") !== -1 || label.indexOf("zokito") !== -1) {
        if (window.RFLCampaigns && typeof window.RFLCampaigns.triggerAidAndAssist === "function") {
          window.RFLCampaigns.triggerAidAndAssist();
        }
      }
      if (label.indexOf("cycle") !== -1 || label.indexOf("switch rig") !== -1 || label.indexOf("bike") !== -1) {
        if (window.RFLCampaigns && typeof window.RFLCampaigns.toggleHeroRig === "function") {
          window.RFLCampaigns.toggleHeroRig();
        }
      }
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
      if ((label.indexOf("shockwave") !== -1 || label.indexOf("shield") !== -1 || label.indexOf("dome") !== -1) && !target.dataset.rflTweaksHandled) {
        triggerMarcusShield();
      }
      if (label.indexOf("fire") !== -1 || label.indexOf("missile") !== -1 || label.indexOf("seeker") !== -1 || label.indexOf("volt") !== -1) {
        triggerCampaignFireVolley();
      }
      if (label.indexOf("aegis") !== -1) marcusShieldState.aegisUntil = Math.max(marcusShieldState.aegisUntil, Date.now() + 3600);
      if (label.indexOf("turbo") !== -1 || label.indexOf("boost") !== -1) {
        triggerTurboBoost(1600);
      }
      if (label.indexOf("torpedo") !== -1 || label.indexOf("sonar") !== -1) {
        marcusShieldState.sonarPulseUntil = Math.max(marcusShieldState.sonarPulseUntil, Date.now() + 1800);
      }
    }, true);
  }

  function loadCustomSpriteImages() {
    const prefix = getRootPrefix();
    const loaded = {};
    Object.keys(CUSTOM_SPRITE_FILES).forEach(function (sector) {
      const file = CUSTOM_SPRITE_FILES[sector];
      const candidates = Array.from(new Set([
        prefix + file,
        "./" + file,
        "../" + file,
        REPO_PAGES_BASE + file
      ]));
      let attemptIdx = 0;
      const img = new Image();
      img.crossOrigin = "anonymous";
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
    if (!document.body || document.getElementById("rfl-points-clarity-strip")) return;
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
    marcusShieldState.lastX = x;
    marcusShieldState.lastY = y;
    if (sector === "fleet") {
      marcusShieldState.lastFleetShipX = x;
      marcusShieldState.lastFleetShipY = y;
    }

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

  function drawOuroborosVehicleSprite(ctx, kind, dir, x, y, width, height) {
    const isTruck = String(kind || "").toLowerCase().indexOf("truck") !== -1;
    const d = String(dir || "front").toLowerCase();
    const key = isTruck
      ? (d === "rear" ? "ouroborosTruckRear" : d === "side" ? "ouroborosTruckSide" : "ouroborosTruckFront")
      : (d === "rear" ? "ouroborosCarRear" : d === "side" ? "ouroborosCarSide" : "ouroborosCarFront");
    const w = width || (d === "side" ? (isTruck ? 82 : 76) : (isTruck ? 68 : 62));
    const h = height || (d === "side" ? (isTruck ? 54 : 46) : (isTruck ? 88 : 82));
    return drawBridgeSprite(ctx, BRIDGE_SPRITES[key], x, y, w, h, null);
  }

  function drawChronoLockShipSprite(ctx, orientation, x, y, width, height) {
    const isSide = String(orientation || "").toLowerCase() === "side";
    const img = isSide ? BRIDGE_SPRITES.chronolockShipSide : BRIDGE_SPRITES.chronolockFleetShip;
    const w = width || (isSide ? 112 : 128);
    const h = height || (isSide ? 74 : 138);
    return drawBridgeSprite(ctx, img, x, y, w, h, null);
  }

  function syncPlayerAndFleetCoordsFromPools() {
    const runnerPool = [window.playerCar, window.player, window.gameState && window.gameState.player].filter(Boolean);
    for (let i = 0; i < runnerPool.length; i++) {
      const p = runnerPool[i];
      if (typeof p.x === "number" && typeof p.y === "number") {
        marcusShieldState.lastX = p.x;
        marcusShieldState.lastY = p.y;
        break;
      }
    }
    const fleetPool = [window.fleetPlayer, window.starship, window.gameState && window.gameState.fleetPlayer].filter(Boolean);
    for (let j = 0; j < fleetPool.length; j++) {
      const f = fleetPool[j];
      if (typeof f.x === "number" && typeof f.y === "number") {
        marcusShieldState.lastFleetShipX = f.x;
        marcusShieldState.lastFleetShipY = f.y;
        break;
      }
    }
  }

  function renderDetroitOuroborosTraffic(ctx, w, h) {
    const pools = [
      window.enemies,
      window.traffic,
      window.obstacles,
      window.cars,
      window.trucks,
      window.gameState && window.gameState.enemies,
      window.gameState && window.gameState.traffic,
      window.gameState && window.gameState.obstacles
    ];
    let renderedAny = false;
    pools.forEach(function (list) {
      if (!Array.isArray(list)) return;
      for (let i = 0; i < list.length; i++) {
        const ent = list[i];
        if (!ent || typeof ent !== "object") continue;
        if (typeof ent.x !== "number" || typeof ent.y !== "number") continue;
        const kindStr = String(ent.kind || ent.type || ent.name || ent.role || "").toLowerCase();
        const isVehicle =
          kindStr.indexOf("truck") !== -1 ||
          kindStr.indexOf("car") !== -1 ||
          kindStr.indexOf("ouroboros") !== -1 ||
          kindStr.indexOf("enemy") !== -1 ||
          kindStr.indexOf("racer") !== -1 ||
          kindStr.indexOf("syndicate") !== -1;
        if (!isVehicle) continue;
        const isTruck = kindStr.indexOf("truck") !== -1 || kindStr.indexOf("monster") !== -1 || kindStr.indexOf("rig") !== -1;
        const dir = ent.dir || (typeof ent.vy === "number" && ent.vy < 0 ? "rear" : "front");
        const ew = ent.width || ent.w || (isTruck ? 68 : 62);
        const eh = ent.height || ent.h || (isTruck ? 88 : 82);
        if (drawOuroborosVehicleSprite(ctx, isTruck ? "truck" : "car", dir, ent.x, ent.y, ew, eh)) {
          renderedAny = true;
        }
      }
    });
    return renderedAny;
  }

  function renderFleetChronoLockBoss(ctx, w, h) {
    const bossCandidates = [
      window.spaceBoss,
      window.boss,
      window.activeBoss,
      window.fleetBoss,
      window.gameState && window.gameState.boss,
      window.gameState && window.gameState.spaceBoss,
      window.state && window.state.boss
    ];
    for (let i = 0; i < bossCandidates.length; i++) {
      const b = bossCandidates[i];
      if (!b || typeof b !== "object") continue;
      if (typeof b.x !== "number" || typeof b.y !== "number") continue;
      if (typeof b.hp === "number" && b.hp <= 0) continue;
      const bw = Math.min(168, Math.max(76, b.width || b.w || 128));
      const bh = Math.min(182, Math.max(82, b.height || b.h || 138));
      const orient = b.orientation === "side" ? "side" : "down";
      if (drawChronoLockShipSprite(ctx, orient, b.x, b.y, bw, bh)) {
        return true;
      }
    }
    return false;
  }

  SPRITE_ATLAS.drawCraft = drawCraft;
  SPRITE_ATLAS.drawOuroborosVehicle = drawOuroborosVehicleSprite;
  SPRITE_ATLAS.drawChronoLockShip = drawChronoLockShipSprite;
  SPRITE_ATLAS.goldenClock = goldenClockState;
  SPRITE_ATLAS.drawGoldenClockSprite = drawGoldenClockSprite;
  SPRITE_ATLAS.drawGoldenClockSister = drawGoldenClockSister;
  SPRITE_ATLAS.campaignAssets = BRIDGE_SPRITES;
  window.RFLSprites = SPRITE_ATLAS;

  // --- POLISHED STREET BASE + FREEWAY CHAPTER 2 (LAP 2+) ---
  const campaignBridgeState = {
    hooked: false,
    speedLineScroll: 0
  };

  function renderFreewayChapter2Accent(ctx, w, h, lapNum) {
    const isTurbo = isTurboActive();
    campaignBridgeState.speedLineScroll = (campaignBridgeState.speedLineScroll + (isTurbo ? 14 : 7)) % 48;

    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(16, h);
    ctx.moveTo(w - 16, 0);
    ctx.lineTo(w - 16, h);
    ctx.stroke();

    ctx.strokeStyle = isTurbo ? "rgba(251, 191, 36, 0.34)" : "rgba(148, 163, 184, 0.16)";
    ctx.lineWidth = 1.5;
    for (let y = -48 + campaignBridgeState.speedLineScroll; y < h + 48; y += 48) {
      ctx.beginPath();
      ctx.moveTo(22, y);
      ctx.lineTo(22, y + 22);
      ctx.moveTo(w - 22, y + 18);
      ctx.lineTo(w - 22, y + 40);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
    ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(24, 8, 138, 18, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fde047";
    ctx.font = "800 9px system-ui, -apple-system, sans-serif";
    ctx.fillText("FREEWAY CH.2 • LAP " + lapNum, 31, 20);
    ctx.restore();
  }

  function renderCampaignOverlayInFrame(ctx, canvasWidth) {
    if (!ctx || !ctx.canvas) return;
    syncPlayerAndFleetCoordsFromPools();
    const cid = ctx.canvas.id || "";
    let sector = null;
    if (cid === "runnerCanvas") sector = "detroit";
    else if (cid === "subCanvas") sector = "wakan";
    else if (cid === "spaceCanvas") sector = "fleet";
    else return;

    const w = canvasWidth || ctx.canvas.width || 600;
    const h = ctx.canvas.height || 450;

    const lapEl = document.getElementById("runner-lap-label");
    const depthEl = document.getElementById("sub-depth-label");
    const cycEl = document.getElementById("space-cycle-label");

    const lapNum = lapEl ? (parseInt(lapEl.textContent, 10) || 1) : 1;
    let waveNum = 1;
    if (depthEl) {
      const m = (depthEl.textContent || "").match(/Z(\d+)/i);
      if (m) waveNum = Math.min(15, Math.max(1, parseInt(m[1], 10)));
    }
    let cycleNum = 1;
    if (cycEl) {
      const m = (cycEl.textContent || "").match(/^(\d+)/);
      if (m) cycleNum = Math.min(5, Math.max(1, parseInt(m[1], 10)));
    }

    if (sector === "wakan" && waveNum !== marcusShieldState.lastWakanWaveSeen) {
      marcusShieldState.lastWakanWaveSeen = waveNum;
      const wakanBosses = OUROBOROS_SYNDICATE_BOSSES.wakan;
      const nextBoss = wakanBosses[(waveNum - 1) % wakanBosses.length];
      marcusShieldState.bossIndexBySector.wakan = waveNum % wakanBosses.length;
      marcusShieldState.activeBossBySector.wakan = nextBoss;
      if (waveNum > 1) showSyndicateBossBanner("wakan", nextBoss);
    }

    const px = typeof marcusShieldState.lastX === "number" ? marcusShieldState.lastX : w * 0.5;
    const py = typeof marcusShieldState.lastY === "number" ? marcusShieldState.lastY : h * 0.72;
    const liveMidX = typeof marcusShieldState.lastFleetShipX === "number"
      ? marcusShieldState.lastFleetShipX
      : (w * 0.50 + fleetTargetBankOffsetPx);
    const liveMidY = typeof marcusShieldState.lastFleetShipY === "number"
      ? marcusShieldState.lastFleetShipY
      : (h * 0.72);

    const shipList = [
      { x: liveMidX - w * 0.16, y: liveMidY + 6 },
      { x: liveMidX,            y: liveMidY },
      { x: liveMidX + w * 0.16, y: liveMidY + 6 }
    ];

    if (sector === "detroit") {
      renderDetroitOuroborosTraffic(ctx, w, h);
      if (lapNum >= 2) {
        renderFreewayChapter2Accent(ctx, w, h, lapNum);
        if (marcusShieldState.lastFreewayCh2LapAnnounced !== lapNum) {
          marcusShieldState.lastFreewayCh2LapAnnounced = lapNum;
          injectSlickBanterIntoWalkieBox("Marcus Prime (313): 'Chapter 2 Freeway active on Lap " + lapNum + "—watch the expressway lanes and keep pushing!'");
        }
      }
      if (typeof marcusShieldState.lastX === "number" && typeof marcusShieldState.lastY === "number") {
        drawMarcusShieldDome(ctx, marcusShieldState.lastX, marcusShieldState.lastY, 68, 102, loadUpgrades().detroitTier || 1);
      }
    }

    if (sector === "fleet") {
      renderFleetChronoLockBoss(ctx, w, h);
      renderBridgeFleetBeamAndFall(ctx, w, h, Date.now());
    }

    if (window.RFLCampaigns && typeof window.RFLCampaigns.updateAndRender === "function") {
      const opts = {
        sector: sector,
        lap: lapNum,
        wave: waveNum,
        cycle: cycleNum,
        freewayChapter2: lapNum >= 2,
        playerRect: { x: px - 24, y: py - 24, w: 48, h: 48 }
      };
      if (sector === "fleet") opts.shipPositions = shipList;
      window.RFLCampaigns.updateAndRender(ctx, opts);
    }
  }

  function installCampaignLayerHook() {
    if (campaignBridgeState.hooked) return true;
    if (typeof window.updateAndDrawComboHUD !== "function") return false;
    if (window.updateAndDrawComboHUD._rflCampaignWrapped) {
      campaignBridgeState.hooked = true;
      return true;
    }

    const origComboHUD = window.updateAndDrawComboHUD;
    window.updateAndDrawComboHUD = function (ctx, canvasWidth) {
      try {
        renderCampaignOverlayInFrame(ctx, canvasWidth);
      } catch (e) {}
      return origComboHUD.apply(this, arguments);
    };
    window.updateAndDrawComboHUD._rflCampaignWrapped = true;
    campaignBridgeState.hooked = true;
    return true;
  }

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
    if (!document.head) return;
    if (!document.getElementById("rfl-global-fab-safe-style")) {
      const globalStyle = document.createElement("style");
      globalStyle.id = "rfl-global-fab-safe-style";
      globalStyle.textContent = [
        "#rfl-bridge-fab{top:56px !important;right:8px !important;bottom:auto !important;padding:4px 8px !important;font-size:8.5px !important;opacity:0.95}",
        "header,.rfl-top-bar,.top-hud,[class*='hud']{flex-wrap:wrap !important;gap:4px !important}"
      ].join("");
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
    const canvas = document.getElementById("brawlerCanvas") || document.querySelector("canvas");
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
    if (!document.body || document.getElementById("rfl-bridge-upgrade-root")) return;
    const style = document.createElement("style");
    style.textContent = [
      "#rfl-bridge-fab{position:fixed;top:56px;right:8px;bottom:auto;z-index:9998;background:linear-gradient(135deg,#0f172a,#1e1b4b);color:#fbbf24;border:1.5px solid #f59e0b;border-radius:999px;padding:4px 8px;font:800 8.5px/1 system-ui,-apple-system,sans-serif;cursor:pointer}",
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

  function linkUnifiedModules() {
    if (!window.RFLBridge) return;
    if (window.RFLDetroit313) {
      window.RFLBridge.detroit313 = window.RFLDetroit313;
      window.RFLDetroit313.bridge = window.RFLBridge;
    }
    if (window.RFLGameTweaks) {
      window.RFLBridge.tweaks = window.RFLGameTweaks;
      window.RFLGameTweaks.bridge = window.RFLBridge;
      if (window.RFLCampaigns) {
        window.RFLGameTweaks.campaigns = window.RFLCampaigns;
      }
    }
    if (window.RFLCampaigns) {
      window.RFLBridge.campaigns = window.RFLCampaigns;
      window.RFLCampaigns.bridge = window.RFLBridge;
      if (window.RFLGameTweaks) {
        window.RFLCampaigns.tweaks = window.RFLGameTweaks;
      }
      installCampaignLayerHook();
    }
  }

  function loadExtensionScripts() {
    const parent = document.head || document.body || document.documentElement;
    if (!parent) return;

    if (!document.getElementById("rfl-game-tweaks-script")) {
      const s = document.createElement("script");
      s.id = "rfl-game-tweaks-script";
      s.src = getRootPrefix() + "rfl-game-tweaks.js?v=" + TWEAKS_CACHE_TAG;
      s.defer = true;
      s.onload = linkUnifiedModules;
      s.onerror = function () {
        if (s.src.indexOf("../") !== -1) s.src = "./rfl-game-tweaks.js?v=" + TWEAKS_CACHE_TAG;
      };
      parent.appendChild(s);
    }

    if (!document.getElementById("rfl-vanguard-campaigns-script")) {
      const v = document.createElement("script");
      v.id = "rfl-vanguard-campaigns-script";
      v.src = getRootPrefix() + "rfl-vanguard-campaigns.js?v=" + CAMPAIGNS_CACHE_TAG;
      v.defer = true;
      v.onload = linkUnifiedModules;
      v.onerror = function () {
        if (v.src.indexOf("../") !== -1) v.src = "./rfl-vanguard-campaigns.js?v=" + CAMPAIGNS_CACHE_TAG;
      };
      parent.appendChild(v);
    }

    if (!document.getElementById("rfl-detroit-313-script")) {
      const d = document.createElement("script");
      d.id = "rfl-detroit-313-script";
      d.src = getRootPrefix() + "rfl-detroit-313.js?v=" + DETROIT_313_CACHE_TAG;
      d.defer = true;
      d.onload = linkUnifiedModules;
      d.onerror = function () {
        if (d.src.indexOf("../") !== -1) d.src = "./rfl-detroit-313.js?v=" + DETROIT_313_CACHE_TAG;
      };
      parent.appendChild(d);
    }

    linkUnifiedModules();
  }

  function bootBridgeEnhancements() {
    removeFleetSurgeOverlayIfAny();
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
    installCampaignLayerHook();
    mountCommandDeckHoloFX();
    loadExtensionScripts();
    setTimeout(linkUnifiedModules, 500);
    setTimeout(linkUnifiedModules, 1500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootBridgeEnhancements);
  } else {
    bootBridgeEnhancements();
  }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register(getRootPrefix() + "sw.js").catch(function () {});
    });
  }

  window.navigateHubRoute = navigateHubRoute;
  window.RFLBridge = {
    version: BRIDGE_VERSION,
    tweaks: window.RFLGameTweaks || null,
    campaigns: window.RFLCampaigns || null,
    detroit313: window.RFLDetroit313 || null,
    linkModules: linkUnifiedModules,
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
    triggerFireVolley: triggerCampaignFireVolley,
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
    rotateBoss: rotateSyndicateBoss,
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
    drawCraft: drawCraft,
    fx: commandDeckFX
  };
})();
