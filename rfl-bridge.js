(function initRFLBridge() {
  "use strict";

  const SHARED_WALLET_KEY = "rfl_legacy_save_v1";
  const LEGACY_WALLET_KEY = "rhodes_legacy_wallet";
  const BRIDGE_UPGRADES_KEY = "rfl_bridge_upgrades_v1";
  const BRAWLER_DEPLOY_COST_PTS = 15000;
  const BRAWLER_DEPLOY_COST_ORE = 500;

  const GOLDEN_CLOCK_SPRITE_FILE = "1796235190972(9).png";
  const GOLDEN_CLOCK_COLS = 3;
  const GOLDEN_CLOCK_ROWS = 3;
  const GOLDEN_CLOCK_SISTERS = [
    { id: "louetta", label: "Louetta", row: 0, baseRatio: 0.22 },
    { id: "inez", label: "Inez", row: 1, baseRatio: 0.5 },
    { id: "tweeetMarie", label: "Tweeet Marie", row: 2, baseRatio: 0.78 }
  ];

  // --- FANNIE MAY & HER BROTHERS LEAD ROSTER & FAMILY LORE PROMPTS ---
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
    canvasHooked: false
  };

  const yazooReunionState = {
    active: false,
    modernEra: false,
    leadName: "T.P. Mitchell",
    reunionRounds: 0,
    homeworkHooked: false,
    stationHooked: false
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
    const bodyText = document.body && document.body.innerText ? document.body.innerText : "";
    const hasGoldenClockSubheader =
      bodyText.indexOf("The Sisters of the Golden Clock: Select any sister") !== -1 ||
      bodyText.indexOf("The Sisters of the Golden Clock: Tap bushes or the Golden Tree") !== -1 ||
      bodyText.indexOf("Era 1: 1880 Pine Bluff Settlement") !== -1 ||
      bodyText.indexOf("Era 2: 1926 Yazoo River Levee") !== -1 ||
      bodyText.indexOf("Search Bush / Time-Warp at Tree") !== -1;

    const isOtherMarrowTab =
      bodyText.indexOf("Yazoo City Homestead: Start from your Little House") !== -1 ||
      bodyText.indexOf("Cane River, Coincoin & Delta Trail: Tap Isle Brevelle") !== -1 ||
      bodyText.indexOf("The Adventures of Little Fannie May: Tap items") !== -1;

    return Boolean(hasGoldenClockSubheader && !isOtherMarrowTab);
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

    const observer = new MutationObserver(function () {
      removeGoldenClockOverlay();
    });
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }
  // --- End Golden Clock Sprite Integration ---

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
    const fanniePanel = document.getElementById("panel-FANNIE");
    if (fanniePanel && !document.getElementById("rfl-fannie-warp-yazoo-btn")) {
      const btnRow = fanniePanel.querySelector(".flex.flex-wrap.gap-2");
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
      const btnRow = clockPanel.querySelector(".flex.flex-wrap.gap-2");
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
  }

  function renderYazooReunionBar() {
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
  }

  function installYazooReunionAndEndlessLessons() {
    injectGoldenTreeWarpButtons();
    renderYazooReunionBar();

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

    function wrapStationActions() {
      if (yazooReunionState.stationHooked) return true;
      if (typeof window.updateAndDrawFloatingLabels !== "function") return false;

      const origFloating = window.updateAndDrawFloatingLabels;
      window.updateAndDrawFloatingLabels = function () {
        if (
          typeof window.game === "object" &&
          window.game &&
          window.game.portal === "HOMESTEAD" &&
          typeof window.ctx === "object" &&
          window.ctx
        ) {
          const c = window.ctx;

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
                    { name: "Fannie May", x: 165, y: 235 },
                    { name: "Luetta", x: 205, y: 235 },
                    { name: "Anais", x: 245, y: 235 },
                    { name: "Tweet Marie", x: 285, y: 235 },
                    { name: "Aaron", x: 320, y: 235 },
                    { name: "James", x: 375, y: 235 }
                  ]
                : [
                    { name: "Fannie May", x: 185, y: 155 },
                    { name: "Luetta", x: 295, y: 155 },
                    { name: "Anais", x: 185, y: 195 },
                    { name: "Tweet Marie", x: 295, y: 195 },
                    { name: "Aaron", x: 215, y: 212 },
                    { name: "James", x: 265, y: 212 }
                  ];

            gatheringSpots.forEach(function (spot) {
              if (spot.name === leadName) return;
              const entry = getReunionMember(spot.name);
              if (entry.type === "clock" && typeof window.goldenClockSheet === "object" && window.goldenClockSheet) {
                window.goldenClockSheet.drawSisterSprite(
                  c,
                  entry.sisterKey,
                  "idle",
                  spot.x,
                  spot.y + 26,
                  false,
                  false,
                  1
                );
              } else if (typeof window.drawAfricanAmericanAvatar === "function") {
                window.drawAfricanAmericanAvatar(
                  spot.x,
                  spot.y,
                  false,
                  spot.name,
                  entry.outfit,
                  1
                );
              }
            });
          }
        }
        return origFloating.apply(this, arguments);
      };

      yazooReunionState.stationHooked = true;
      return true;
    }

    if (!wrapHomeworkList() || !wrapStationActions()) {
      const iv = setInterval(function () {
        const hOk = wrapHomeworkList();
        const sOk = wrapStationActions();
        if (hOk && sOk) clearInterval(iv);
      }, 250);
      setTimeout(function () {
        clearInterval(iv);
      }, 8000);
    }

    const observer = new MutationObserver(function () {
      injectGoldenTreeWarpButtons();
      const bPanel = document.getElementById("panel-HOMESTEAD_BUILDER");
      if (bPanel && !bPanel.classList.contains("hidden") && !document.getElementById("rfl-yazoo-reunion-bar")) {
        renderYazooReunionBar();
      }
    });
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true, attributes: true });
    }
  }
  // --- End Golden Tree Time-Warp & Yazoo City Family Reunion System ---

  // --- Fannie May & Her Brothers Selectable Lead Avatar Bridge (Direct Scene Override) ---
  function getFannieRosterEntry(charName) {
    return (
      FANNIE_FULL_ROSTER.find(function (c) {
        return c.name.toLowerCase() === String(charName || "").toLowerCase();
      }) || FANNIE_FULL_ROSTER[0]
    );
  }

  function setFannieLeadAvatar(charName, speakChoice) {
    const entry = getFannieRosterEntry(charName);
    fannieBridgeState.leaderName = entry.name;

    if (typeof window.fannieState === "object" && window.fannieState !== null) {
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
    const panel = document.getElementById("panel-FANNIE");
    if (!panel) return;

    let bar = document.getElementById("rfl-fannie-leader-bar");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "rfl-fannie-leader-bar";
      bar.className =
        "flex items-center justify-between gap-1.5 bg-slate-950/90 border border-pink-500/35 rounded-lg p-1.5 flex-wrap";
      const dlg = document.getElementById("fannie-dialogue-box");
      panel.insertBefore(bar, dlg || null);
    }

    const activeName = fannieBridgeState.leaderName || "Fannie May";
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
  }

  function installFannieLeadAvatarBridge() {
    renderFannieLeadBar();

    function wrapFannieScene() {
      if (fannieBridgeState.canvasHooked) return true;
      if (typeof window.drawFannieRescueScene !== "function") return false;

      window.drawFannieRescueScene = function () {
        if (
          typeof window.fannieState !== "object" ||
          !window.fannieState ||
          typeof window.ctx !== "object" ||
          !window.ctx ||
          typeof window.canvas !== "object" ||
          !window.canvas
        ) {
          return;
        }

        const c = window.ctx;
        const cvs = window.canvas;
        const fs = window.fannieState;
        const k = window.keys || {};

        let isMoving = false;
        if (k.left) {
          fs.x = Math.max(40, fs.x - 3.3);
          fs.facing = -1;
          isMoving = true;
        }
        if (k.right) {
          fs.x = Math.min(435, fs.x + 3.3);
          fs.facing = 1;
          isMoving = true;
        }

        if (!isMoving && fs.targetX !== null) {
          const diff = fs.targetX - fs.x;
          if (Math.abs(diff) > 3) {
            fs.x += Math.sign(diff) * 3.4;
            fs.facing = Math.sign(diff) || fs.facing;
            isMoving = true;
          } else {
            fs.x = fs.targetX;
            fs.targetX = null;
          }
        }

        const groundY = 192;
        const era =
          typeof window.getFannieChapterDisplay === "function"
            ? window.getFannieChapterDisplay()
            : {
                sky: ["#38bdf8", "#bae6fd"],
                ground: "#15803d",
                itemType: "log"
              };

        const skyGrad = c.createLinearGradient(0, 0, 0, groundY);
        skyGrad.addColorStop(0, era.sky[0]);
        skyGrad.addColorStop(1, era.sky[1]);
        c.fillStyle = skyGrad;
        c.fillRect(0, 0, cvs.width, cvs.height);

        const isNight = era.sky[0] === "#090d16";

        c.fillStyle = isNight ? "rgba(15, 23, 42, 0.55)" : "rgba(20, 83, 45, 0.25)";
        c.beginPath();
        c.moveTo(0, groundY);
        c.quadraticCurveTo(120, 125, 250, 165);
        c.quadraticCurveTo(375, 120, 480, 155);
        c.lineTo(480, groundY);
        c.closePath();
        c.fill();

        c.fillStyle = isNight ? "rgba(15, 23, 42, 0.72)" : "rgba(6, 78, 59, 0.45)";
        for (let px = 14; px < 470; px += 44) {
          c.beginPath();
          c.moveTo(px - 18, groundY);
          c.lineTo(px, 114);
          c.lineTo(px + 18, groundY);
          c.closePath();
          c.fill();
        }

        if (isNight) {
          c.fillStyle = "#fef08a";
          for (let s = 0; s < 16; s++) {
            const sx = 30 + s * 29;
            const sy = 22 + (s % 3) * 17;
            c.beginPath();
            c.arc(sx, sy, 1.8, 0, Math.PI * 2);
            c.fill();
          }
        } else {
          c.save();
          c.fillStyle = "#fef9c3";
          c.shadowColor = "#fde047";
          c.shadowBlur = 24;
          c.beginPath();
          c.arc(415, 42, 18, 0, Math.PI * 2);
          c.fill();
          c.restore();
          if (typeof window.drawSunbeams === "function") {
            window.drawSunbeams(415, 42, "rgba(254, 249, 195, 0.14)");
          }
        }

        if ((fs.barnBuilt || fs.logs > 0) && typeof window.drawWoodTexture === "function") {
          window.drawWoodTexture(c, 342, 108, 104, groundY - 108);
          c.fillStyle = "#7c2d12";
          c.beginPath();
          c.moveTo(330, 108);
          c.lineTo(394, 64);
          c.lineTo(458, 108);
          c.closePath();
          c.fill();
          c.strokeStyle = "#fef08a";
          c.lineWidth = 1.5;
          c.strokeRect(378, 140, 32, groundY - 140);
          c.beginPath();
          c.moveTo(378, 140);
          c.lineTo(410, groundY);
          c.moveTo(410, 140);
          c.lineTo(378, groundY);
          c.stroke();
        }

        const groundGrad = c.createLinearGradient(0, groundY, 0, cvs.height);
        groundGrad.addColorStop(0, era.ground);
        groundGrad.addColorStop(1, "#022c22");
        c.fillStyle = groundGrad;
        c.fillRect(0, groundY, cvs.width, cvs.height - groundY);

        c.fillStyle = "rgba(146, 64, 14, 0.35)";
        c.fillRect(0, 232, cvs.width, 26);

        if (typeof window.drawGroundedDNAEmblem === "function") {
          window.drawGroundedDNAEmblem(204, groundY, 72, 90);
        }

        c.font = "24px sans-serif";
        c.textAlign = "center";
        c.fillText("🐎", 62, groundY - 4);
        c.fillText("🐄", 108, groundY - 4);

        const activeType = era.itemType;
        const pulse = Math.sin(Date.now() * 0.008) * 3;
        let nearItemPrompt = null;

        (fs.items || []).forEach(function (item) {
          if (item.collected || item.type !== activeType) return;
          const isNear = Math.abs(fs.x - item.x) < 52;
          if (isNear) nearItemPrompt = item;

          c.save();
          c.strokeStyle = isNear ? "#fef08a" : "rgba(254, 240, 138, 0.65)";
          c.lineWidth = isNear ? 3 : 1.8;
          c.beginPath();
          c.arc(item.x, 218, 22 + (isNear ? pulse : 0), 0, Math.PI * 2);
          c.stroke();
          c.restore();

          if (item.type === "log") {
            c.fillStyle = "#92400e";
            c.strokeStyle = "#fef08a";
            c.lineWidth = 1.5;
            c.beginPath();
            c.roundRect(item.x - 15, 211, 30, 14, 4);
            c.fill();
            c.stroke();
          } else if (item.type === "hay") {
            c.fillStyle = "#facc15";
            c.strokeStyle = "#a16207";
            c.beginPath();
            c.roundRect(item.x - 14, 210, 28, 16, 4);
            c.fill();
            c.stroke();
          } else if (item.type === "water") {
            c.fillStyle = "#38bdf8";
            c.strokeStyle = "#e0f2fe";
            c.beginPath();
            c.arc(item.x, 218, 11, 0, Math.PI * 2);
            c.fill();
            c.stroke();
          }
        });

        if (typeof window.drawAmbientMotes === "function") {
          window.drawAmbientMotes("rgba(254, 240, 138, 0.45)");
        }

        if (nearItemPrompt) {
          c.fillStyle = "rgba(2, 6, 23, 0.9)";
          c.strokeStyle = "#f472b6";
          c.lineWidth = 1.5;
          c.beginPath();
          c.roundRect(145, 10, 190, 24, 8);
          c.fill();
          c.stroke();
          c.fillStyle = "#fbcfe8";
          c.font = "bold 10px sans-serif";
          c.textAlign = "center";
          c.fillText("✨ Tap Gather / Rescue!", 240, 25);
        }

        if (typeof window.drawAfricanAmericanAvatar === "function") {
          const chosen = fannieBridgeState.leaderName || "Fannie May";
          const leadEntry = getFannieRosterEntry(chosen);

          const rawCast = ["Fannie May"].concat(
            Array.isArray(fs.activeBrothers) ? fs.activeBrothers : ["Aaron", "James"]
          );
          const uniqueCast = [];
          rawCast.forEach(function (name) {
            if (name && name !== "T.P. Mitchell" && uniqueCast.indexOf(name) === -1) {
              uniqueCast.push(name);
            }
          });
          if (uniqueCast.indexOf(leadEntry.name) === -1) {
            uniqueCast.push(leadEntry.name);
          }

          const companions = uniqueCast.filter(function (n) {
            return n !== leadEntry.name;
          });

          const pastureSpots = [72, 185, 295, 385, 435];
          let spotIdx = 0;

          companions.forEach(function (personName) {
            const pEntry = getFannieRosterEntry(personName);
            let cx = pastureSpots[spotIdx % pastureSpots.length];
            spotIdx++;

            if (Math.abs(cx - fs.x) < 64) {
              cx = fs.x < 240 ? Math.min(430, fs.x + 88 + spotIdx * 36) : Math.max(50, fs.x - 88 - spotIdx * 36);
            }

            const compMoving = !fannieBridgeState.soloControl && isMoving;
            window.drawAfricanAmericanAvatar(
              cx,
              226,
              compMoving,
              pEntry.name,
              pEntry.outfit,
              fs.facing
            );
          });

          window.drawAfricanAmericanAvatar(
            fs.x,
            226,
            isMoving,
            "👑 " + leadEntry.name,
            leadEntry.outfit,
            fs.facing
          );
        }
      };

      fannieBridgeState.canvasHooked = true;
      return true;
    }

    if (!wrapFannieScene()) {
      const iv = setInterval(function () {
        if (wrapFannieScene()) clearInterval(iv);
      }, 250);
      setTimeout(function () {
        clearInterval(iv);
      }, 8000);
    }

    const observer = new MutationObserver(function () {
      const panel = document.getElementById("panel-FANNIE");
      if (panel && !panel.classList.contains("hidden") && !document.getElementById("rfl-fannie-leader-bar")) {
        renderFannieLeadBar();
      }
    });
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true, attributes: true });
    }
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
            renderFannieLeadBar();
            injectGoldenTreeWarpButtons();
          }, 80);
        }
        if (label.indexOf("golden clock") !== -1) {
          setTimeout(injectGoldenTreeWarpButtons, 80);
        }
        if (label.indexOf("yazoo town") !== -1) {
          setTimeout(renderYazooReunionBar, 80);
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
    const fallbackSprite = SPRITE_ATLAS[sector][tier];
    const customImg = CUSTOM_SPRITES[sector];
    const hasCustom = customImg && customImg.complete && customImg.naturalWidth > 0;

    const drawW = width || (fallbackSprite ? fallbackSprite.width / 2 : 68);
    const drawH = height || (fallbackSprite ? fallbackSprite.height / 2 : 68);

    if (sector === "detroit" || sector === "wakan" || sector === "fleet") {
      const now = Date.now();
      if (now - (marcusShieldState.lastBossAnnounceAt[sector] || 0) > 55000) {
        announceSyndicateBoss(sector);
      }
    }

    if (sector === "detroit") {
      marcusShieldState.lastX = x;
      marcusShieldState.lastY = y;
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
          el.textContent.indexOf("Wakan (Trench):") !== -1)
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
      setTimeout(function () { clearInterval(iv); }, 8000);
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
    if (!isBrawlerPageContext()) return;
    if (!document.getElementById("rfl-brawler-layout-style")) {
      const s = document.createElement("style");
      s.id = "rfl-brawler-layout-style";
      s.textContent = [
        "body{padding-bottom:28px !important}",
        ".brawler-wrapper,.portal-section{padding-bottom:20px !important}",
        "canvas{display:block;max-width:100%;width:100%;height:auto;max-height:45vh;object-fit:contain;margin-bottom:6px}",
        "button{min-height:36px;overflow:visible}",
        "#rfl-bridge-fab{top:108px !important;right:10px !important;bottom:auto !important;padding:5px 9px !important;font-size:9px !important}"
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
      "#rfl-bridge-fab{position:fixed;top:108px;right:10px;bottom:auto;z-index:9998;background:linear-gradient(135deg,#0f172a,#1e1b4b);color:#fbbf24;border:1.5px solid #f59e0b;border-radius:999px;padding:5px 9px;font:800 9px/1 system-ui,-apple-system,sans-serif;letter-spacing:.4px;box-shadow:0 3px 12px rgba(0,0,0,.65);cursor:pointer;display:flex;align-items:center;gap:4px}",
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
          sub: "Tier " + up.detroitTier + "/6 • " + getSixTierPalette("detroit", up.detroitTier).label,
          cur: up.detroitTier,
          max: 6,
          ptsCost: cDetroit.pts,
          oreCost: cDetroit.ore
        },
        {
          key: "wakanTier",
          sector: "wakan",
          title: "Wakan Sub • Trench Rig",
          sub: "Tier " + up.wakanTier + "/6 • " + getSixTierPalette("wakan", up.wakanTier).label + " + Sonar Sweep",
          cur: up.wakanTier,
          max: 6,
          ptsCost: cWakan.pts,
          oreCost: cWakan.ore
        },
        {
          key: "fleetTier",
          sector: "fleet",
          title: "Vanguard Starfleet Wing",
          sub: "Tier " + up.fleetTier + "/6 • " + getSixTierPalette("fleet", up.fleetTier).label + " + Station Aegis",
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
    installGoldenClockSpriteHook();
    installFannieLeadAvatarBridge();
    installYazooReunionAndEndlessLessons();
    scanAndEnhanceCanvases();
    injectUpgradeShopUI();
    applyBrawlerLayoutPolish();
    installBridgeWalkieTalkieGuard();
    installDetroitAndShieldListeners();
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
    version: "3.18.1",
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
})();
