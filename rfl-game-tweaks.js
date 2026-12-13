(function initRFLGameTweaks() {
  "use strict";

  const TWEAKS_VERSION = "4.9.65-SINGLE-DOME-CLEAN-WAKAN";
  const SPRITE_RETRY_TAG = "?v=20261212b";
  const GAUNTLET_STORAGE_KEY = "rfl_weekend_gauntlet_v1";
  const LEGACY_WALLET_KEY = "rhodes_legacy_wallet";
  const SHARED_SAVE_KEY = "rfl_legacy_save_v1";
  const CRAFT_SCALE_BOOST = 1.35;
  const USE_VANGUARD_CAMPAIGNS = true;
  const SURGE_DURATION_MS = 4500;
  const ASSIST_DURATION_MS = 4500;
  const BEAM_DRAIN_PER_TICK = 6.5;

  const SPRITE_FILES = {
    cycle: ["1796960817572.png", "marcus-prime-313-helix.png", "marcus-prime-313-cycle-helix.png", "25749.png"],
    xochitl: ["25777.png", "xochitl-solar-striker-helix.png", "xochitl.png"],
    zokitoStar: ["25776.jpg", "25777.png", "zokito-star-interceptor-helix.png"],
    aminaFlagship: ["1796360523044.png", "vanguard-starship-top-helix.png", "amina-zazzau-star-flagship-helix.png", "25773.png", "amina-zazzau.png"],
    symbioteRig: ["wakan-sub-side-helix.png", "25771.png", "symbiote-trench-rig-helix.png", "sundiata-prime.png", "sundiate.jpg"],
    nenambiCruiser: ["25769.png", "nenambi-resonance-cruiser-helix.png", "nenambi.png"],
    wakanEnemyChronolock: ["Screenshot_20261209_145128_Google(2)(1).png", "wakan-chronolock-sub.png", "chronolock-sub.png", "chronolock-ship-side.png"],
    wakanEnemyDread: ["Screenshot_20261209_145128_Google(3)(1).png", "wakan-dread-harmonic-sub.png", "dread-harmonic-sub.png", "dread-harmonic.png"],
    spaceEnemyRaider: ["chronolock-ship-down.png", "syndicate-raider.png", "space-enemy-fighter.png"],
    ouroborosCarFront: ["Screenshot_20261210_125859_Chrome.png", "ouroboros-car-rear.png", "ouroboros-car-front.png"],
    ouroborosCarRear: ["Screenshot_20261210_125859_Chrome.png", "ouroboros-car-rear.png"],
    ouroborosCarSide: ["Screenshot_20261210_125859_Chrome.png", "ouroboros-car-rear.png", "ouroboros-car-side.png"],
    ouroborosTruckFront: ["Screenshot_20261209_224635_Chrome.png", "ouroboros-truck-front.png", "ouroboros-truck.png"],
    ouroborosTruckRear: ["Screenshot_20261209_224635_Chrome.png", "ouroboros-truck-front.png"],
    ouroborosTruckSide: ["Screenshot_20261209_224635_Chrome.png", "ouroboros-truck-front.png", "ouroboros-truck-side.png"],
    ouroborosTankFront: ["1796936787369.png", "ouroboros-tank-front.png", "ouroboros-tank.png"],
    ouroborosTankSide: ["1796936787369.png", "ouroboros-tank-side.png", "ouroboros-tank-front.png"],
    chronolockShipDown: ["chronolock-ship-down.png", "Screenshot_20261209_145148_Google(3)(1).png", "chrono-lock-boss.png"],
    chronolockShipSide: ["chronolock-ship-down.png", "Screenshot_20261209_145148_Google(3)(1).png", "chronolock-ship-side.png"],
    bossLeviathan: ["Screenshot_20261209_145148_Google(2)(1).png", "chronolock-ship-down.png", "marrow-leviathan.png", "dread-harmonic.png"]
  };

  const SECTOR_SPRITE_LOCK = {
    detroit: "cycle",
    wakan: "symbioteRig",
    fleet: "aminaFlagship"
  };

  const WEAPON_STAGES = {
    1: { name: "Mk-I Pulse", streams: 1, spread: 0, fireRateMs: 360, color: "#38bdf8", costPts: 150 },
    2: { name: "Mk-II Twin Arc", streams: 2, spread: 14, fireRateMs: 260, color: "#facc15", costPts: 350 },
    3: { name: "Mk-III Trinity Volley", streams: 3, spread: 24, fireRateMs: 185, color: "#fb923c", costPts: 650 },
    4: { name: "Mk-IV Sovereign Nova", streams: 5, spread: 38, fireRateMs: 120, color: "#f472b6", costPts: 0 }
  };

  const CAMPAIGN_DEPTH = {
    detroit: { maxLaps: 15, freewayStartLap: 99, neonShiftLap: 6, sideScrollStartLap: 99, holoUnlockOrbs: 4, holoUnlockMiles: 8, launchGraceMs: 1500 },
    wakan: {
      maxWaves: 15,
      zones: [
        { zone: 1, depth: "165m", name: "Continental Shelf", baseRigs: 3, lore: "Upper shelf charts & early Marrow currents." },
        { zone: 2, depth: "420m", name: "Abyssal Rift", baseRigs: 4, lore: "Deep pressure rifts guarding sunken Syndicate rigs." },
        { zone: 3, depth: "890m", name: "Tectonox Core", baseRigs: 5, lore: "Thermal vents pulsing with ancestral resonance." },
        { zone: 4, depth: "1,550m", name: "Hadal Marrow Trench", baseRigs: 6, lore: "Pitch-black trench where Pact in the Marrow echoes run deep." },
        { zone: 5, depth: "2,400m", name: "Sovereign Abyssal Vault", baseRigs: 8, lore: "Deepest trench sanctum—8 heavy drill rigs & leviathan guardians." }
      ]
    },
    fleet: { maxCycles: 5, sideScrollStartCycle: 99 }
  };

  const ORB_VALUES = {
    yellow: { pts: 100, ore: 3, charge: 8, fill: "#fde047", label: "Yellow Orb" },
    lightBlue: { pts: 200, ore: 8, charge: 20, fill: "#38bdf8", label: "Light-Blue Orb" },
    gold: { pts: 450, ore: 20, charge: 35, fill: "#f59e0b", label: "Gold Orb" },
    larimarViolet: { pts: 600, ore: 25, charge: 45, fill: "#c084fc", label: "Larimar-Violet Orb" }
  };

  const SECTOR_CONFIGS = {
    detroit: {
      id: "detroit",
      interceptBtn: "Zokito Assist",
      rescueBtn: "Cycle Rescue",
      formationOffsets: { solo: { primary: { dx: 0, dy: 0 } }, assist: { primary: { dx: 0, dy: 0 }, fast: { dx: 54, dy: -12 } }, surge: { primary: { dx: 0, dy: 0 } } },
      pilots: { primary: { id: "primary", short: "PRIME Helix", spriteKey: "cycle", radio: "Marcus Prime (313): 'Single PRIME Helix car active on Woodward grid.'" } },
      bosses: [
        { id: "ouroboros_tank", name: "OUROBOROS SIEGE TANK", pts: 2200, ore: 110, intro: "Marcus Prime (313): 'Cars cleared! Heavy OUROBOROS GREEN TANK rolling onto Woodward!'" },
        { id: "chrono_lock", name: "CHRONO-LOCK", pts: 3200, ore: 160, intro: "Marcus Prime (313): 'CHRONO-LOCK has entered the grid!'" },
        { id: "apex_volt", name: "APEX VOLT", pts: 4800, ore: 240, intro: "Marcus Prime (313): 'APEX VOLT inbound on the route!'" },
        { id: "dread_harmonic", name: "DREAD HARMONIC", pts: 6500, ore: 350, intro: "Marcus Prime (313): 'HIGH-THREAT SHOWDOWN! DREAD HARMONIC on radar!'" }
      ],
      rescueCall: "Marcus Prime (313): 'Nanobots rebuilding single PRIME 313 Helix car!'"
    },
    wakan: {
      id: "wakan",
      interceptBtn: "Wakan Assist",
      rescueBtn: "Sub Extract",
      formationOffsets: {
        solo: { primary: { dx: 0, dy: 0 } },
        assist: { primary: { dx: 0, dy: 0 }, assist: { dx: -44, dy: 28 } },
        surge: { primary: { dx: 0, dy: 0 } }
      },
      pilots: { primary: { id: "primary", short: "WAKAN Sub", spriteKey: "symbioteRig", radio: "Wakan (Trench): 'Wakan sub active (1 assist max when called).'" } },
      bosses: [
        { id: "wakan_chrono_sub", name: "CHRONO-LOCK SUB", pts: 2000, ore: 100, intro: "Wakan (Trench): 'CHRONO-LOCK submarine locking onto depth sonar!'" },
        { id: "wakan_dread_sub", name: "DREAD HARMONIC SUB", pts: 3500, ore: 180, intro: "Wakan (Trench): 'DREAD HARMONIC submarine incoming!'" }
      ],
      rescueCall: "Wakan (Trench): 'Extracting while nanobots repair Wakan submarine!'"
    },
    fleet: {
      id: "fleet",
      interceptBtn: "Flank Shift",
      rescueBtn: "Fleet Rescue",
      formationOffsets: { solo: { primary: { dx: 0, dy: 0 } }, assist: { primary: { dx: 0, dy: 0 } }, surge: { primary: { dx: 0, dy: 0 } } },
      pilots: { primary: { id: "primary", short: "PRIME Ship", spriteKey: "aminaFlagship", radio: "Amina Zazzau: 'PRIME flagship active—single centered Trinity beam.'" } },
      bosses: [
        { id: "chrono_lock", name: "CHRONO-LOCK", pts: 2500, ore: 120, intro: "Amina Zazzau: 'CHRONO-LOCK on radar!'" },
        { id: "prism_ghost", name: "PRISM-GHOST", pts: 4500, ore: 220, intro: "Amina Zazzau: 'PRISM-GHOST inbound!'" },
        { id: "dread_harmonic", name: "DREAD HARMONIC", pts: 7500, ore: 450, intro: "Amina Zazzau: 'DREAD HARMONIC on radar!'" }
      ],
      rescueCall: "Amina Zazzau: 'Extracting while nanobots rebuild PRIME starship!'"
    }
  };

  function getRootPrefix() {
    if (window.RFLBridge && typeof window.RFLBridge.getRootPrefix === "function") return window.RFLBridge.getRootPrefix();
    const p = window.location.pathname.toLowerCase();
    return p.indexOf("/vanguard/") !== -1 || p.endsWith("/vanguard") ? "../" : "./";
  }

  function isElementVisible(el) {
    if (!el) return false;
    if (el.offsetParent !== null) return true;
    try {
      const st = window.getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity || "1") === 0) return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    } catch (e) { return false; }
  }

  function isBrawlerActiveScreen() {
    if (document.getElementById("skyCanvas")) return false;
    const brawlerEl = document.getElementById("portal-brawler") || document.querySelector("[data-screen='brawler'], [data-mode='brawler']");
    return Boolean(brawlerEl && isElementVisible(brawlerEl));
  }

  function isCommandDeckScreen() {
    const txt = (document.body && document.body.innerText ? document.body.innerText : "").toUpperCase();
    if (txt.indexOf("VANGUARD DOSSIER") !== -1 || txt.indexOf("LAUNCH SECTOR") !== -1) return true;
    const hasChapter =
      txt.indexOf("WOODWARD AVENUE") !== -1 ||
      txt.indexOf("DETROIT '313") !== -1 ||
      txt.indexOf("WAKAN TRENCH") !== -1 ||
      txt.indexOf("ABYSSAL DRILL") !== -1 ||
      txt.indexOf("ORBITAL RELAY STATION") !== -1 ||
      txt.indexOf("VANGUARD FLEET") !== -1;
    if (hasChapter) return false;
    return txt.indexOf("MARROW GLOBE NEXUS") !== -1 || txt.indexOf("GLOBAL COMMAND DECK") !== -1;
  }

  function getWakanRigsForWave(waveNum) {
    const w = Math.max(1, Math.min(CAMPAIGN_DEPTH.wakan.maxWaves, Number(waveNum || 1)));
    if (w <= 3) return 3;
    if (w <= 6) return 4;
    if (w <= 9) return 5;
    if (w <= 12) return 6;
    if (w <= 14) return 7;
    return 8;
  }

  function getWakanZoneForWave(waveNum) {
    const w = Math.max(1, Math.min(CAMPAIGN_DEPTH.wakan.maxWaves, Number(waveNum || 1)));
    return CAMPAIGN_DEPTH.wakan.zones[Math.min(CAMPAIGN_DEPTH.wakan.zones.length - 1, Math.floor((w - 1) / 3))];
  }

  const detroitRoadState = {
    currentLane: 1,
    lastSteerAt: 0,
    lastKineticToggleAt: 0,
    smoothCarX: null,
    stuckCountdownSince: 0,
    carsClearedInWave: 0,
    carsRequiredBeforeTank: 4,
    tankBossActive: false,
    tankBossHp: 100,
    tankBossMaxHp: 100
  };

  function createSectorState(secId) {
    return {
      launchStartedAt: Date.now(),
      launchGraceUntil: secId === "detroit" ? Date.now() + CAMPAIGN_DEPTH.detroit.launchGraceMs : 0,
      boostUntil: 0,
      slowdownUntil: 0,
      speedBoostUntil: 0,
      orbMagnetUntil: 0,
      distanceMeters: 0,
      leadPilot: "primary",
      formationMode: "solo",
      perspective: secId === "wakan" ? "side-scroll" : "top-down",
      zoneIdx: 0,
      kineticShieldActive: false,
      kineticShieldUntil: 0,
      kineticCharge: 0,
      kineticAbsorbedHits: 0,
      lisaShieldActive: false,
      lisaShieldUntil: 0,
      companionSurgeUntil: 0,
      trinitySolarUntil: 0,
      trinityStrikeApplied: false,
      weaponOverdriveUntil: 0,
      missileBarrageActive: false,
      solarWipeoutActive: false,
      vehicleRebuiltForNextWave: true,
      tractorBeamActive: false,
      tractorBeamUntil: 0,
      fastInterceptUntil: 0,
      wakanAssistUntil: 0,
      lapNumber: 1,
      waveNumber: 1,
      waveStage: secId === "wakan" ? "rigs" : "pursuit_escorts",
      rigsRequired: secId === "wakan" ? getWakanRigsForWave(1) : 0,
      rigsDestroyed: 0,
      rigForceFieldActive: secId === "wakan",
      rigShieldHitsRemaining: 2,
      orbs: { yellow: 0, lightBlue: 0, gold: 0, larimarViolet: 0, total: 0, upgradeMeter: 0 },
      carTier: 1,
      weaponTier: 1,
      helicoptersCleared: 0,
      helicoptersRequired: 2,
      helicopterActive: true,
      aerialManeuver: "idle",
      aerialManeuverUntil: 0,
      miniStarshipsCleared: 0,
      miniStarshipsRequired: 6,
      bossStageIdx: 0,
      bossesCleared: 0,
      bossPower: 100,
      bossMaxPower: 100,
      rescuePhase: "idle",
      detonatedThisRun: false,
      gauntletFailed: false
    };
  }

  function loadGauntletState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(GAUNTLET_STORAGE_KEY) || "{}");
      return { enabled: Boolean(parsed.enabled), bestStreak: Number(parsed.bestStreak || 0), currentStreak: Number(parsed.currentStreak || 0) };
    } catch (e) { return { enabled: false, bestStreak: 0, currentStreak: 0 }; }
  }

  const state = {
    activeSector: null,
    gauntlet: loadGauntletState(),
    sectors: { detroit: createSectorState("detroit"), wakan: createSectorState("wakan"), fleet: createSectorState("fleet") },
    sprites: {},
    solarOverlayWired: false,
    matchedSurgeLabel: "3-Ship Surge",
    lastKnownShips: null,
    lastDrainTickAt: 0,
    fleetBankOffsetPx: 0,
    lastBankStepAt: 0,
    domBound: false
  };

  function clearSectorAuxTimers(st) {
    if (!st) return;
    st.formationMode = "solo";
    st.leadPilot = "primary";
    st.fastInterceptUntil = 0;
    st.wakanAssistUntil = 0;
    st.tractorBeamUntil = 0;
    st.tractorBeamActive = false;
    st.companionSurgeUntil = 0;
    st.trinitySolarUntil = 0;
    st.trinityStrikeApplied = false;
    st.missileBarrageActive = false;
    st.solarWipeoutActive = false;
  }

  function clearAllSectorsExcept(keepSec) {
    Object.keys(state.sectors).forEach(function (k) {
      if (k !== keepSec) clearSectorAuxTimers(state.sectors[k]);
    });
  }

  function removeAllOverlays() {
    const staleOverlay = document.getElementById("rfl-tweaks-fx-overlay");
    if (staleOverlay && staleOverlay.parentElement) staleOverlay.parentElement.removeChild(staleOverlay);
    const staleBar = document.getElementById("rfl-sector-squad-bar");
    if (staleBar && staleBar.parentElement) staleBar.parentElement.removeChild(staleBar);
  }

  function getActiveCraftCountForSector(secId) {
    const sec = secId || state.activeSector || "detroit";
    const st = state.sectors[sec];
    if (!st) return 1;
    const now = Date.now();

    if (sec === "wakan") {
      if (st.wakanAssistUntil > now) {
        st.formationMode = "assist";
        return 2;
      }
      st.wakanAssistUntil = 0;
      st.formationMode = "solo";
      return 1;
    }

    if (sec === "fleet") {
      if (st.trinitySolarUntil > now || st.companionSurgeUntil > now) {
        st.solarWipeoutActive = true;
        st.formationMode = "surge";
        return 1;
      }
      st.trinitySolarUntil = 0;
      st.companionSurgeUntil = 0;
      st.solarWipeoutActive = false;
      st.missileBarrageActive = false;
      st.formationMode = "solo";
      return 1;
    }

    if (sec === "detroit" && st.fastInterceptUntil > now) {
      st.formationMode = "assist";
      return 2;
    }

    st.fastInterceptUntil = 0;
    st.tractorBeamUntil = 0;
    st.formationMode = "solo";
    return 1;
  }

  function getLockedSpriteForSector(secId) {
    const sec = secId || state.activeSector || "detroit";
    const key = SECTOR_SPRITE_LOCK[sec] || "cycle";
    return state.sprites[key] || null;
  }

  function drawBossOrEnemySprite(ctx, kind, x, y, w, h) {
    if (!ctx) return false;
    const isChrono = kind === "chronolock" || kind === "chrono_lock" || !kind;
    const sprite = isChrono
      ? (state.sprites.chronolockShipDown || state.sprites.chronolockShipSide)
      : (state.sprites.bossLeviathan || state.sprites.chronolockShipDown);
    const drawW = w || 58;
    const drawH = h || 58;

    if (sprite && sprite.complete && sprite.naturalWidth > 0) {
      ctx.drawImage(sprite, x - drawW * 0.5, y - drawH * 0.5, drawW, drawH);
      return true;
    }
    return false;
  }

  function drawWakanEnemySub(ctx, kind, x, y, w, h) {
    if (!ctx) return false;
    const isDread = kind === "dread" || kind === "dread_harmonic";
    const sprite = isDread
      ? (state.sprites.wakanEnemyDread || state.sprites.wakanEnemyChronolock)
      : (state.sprites.wakanEnemyChronolock || state.sprites.wakanEnemyDread);
    const drawW = w || 58;
    const drawH = h || 38;
    if (sprite && sprite.complete && sprite.naturalWidth > 0) {
      ctx.drawImage(sprite, x - drawW * 0.5, y - drawH * 0.5, drawW, drawH);
      return true;
    }
    return false;
  }

  function drawSpaceEnemyCraft(ctx, kind, x, y, w, h) {
    if (!ctx) return false;
    const sprite =
      kind === "dread" || kind === "dread_harmonic"
        ? (state.sprites.bossLeviathan || state.sprites.spaceEnemyRaider)
        : kind === "chronolock" || kind === "chrono_lock"
          ? (state.sprites.chronolockShipDown || state.sprites.spaceEnemyRaider)
          : (state.sprites.spaceEnemyRaider || state.sprites.chronolockShipDown);
    const drawW = w || 52;
    const drawH = h || 52;
    if (sprite && sprite.complete && sprite.naturalWidth > 0) {
      ctx.drawImage(sprite, x - drawW * 0.5, y - drawH * 0.5, drawW, drawH);
      return true;
    }
    return false;
  }

  function drawWakanSubSprite(ctx, x, y, w, h) {
    if (!ctx) return false;
    const sprite = state.sprites.symbioteRig || state.sprites.nenambiCruiser;
    const drawW = w || 58;
    const drawH = h || 38;
    if (sprite && sprite.complete && sprite.naturalWidth > 0) {
      ctx.drawImage(sprite, x - drawW * 0.5, y - drawH * 0.5, drawW, drawH);
      return true;
    }
    return false;
  }

  function drawWakanFormation(ctx, canvas, mainPos) {
    if (!ctx || !canvas) return;
    const h = canvas.height || 260;
    const baseX = mainPos ? mainPos.x : Math.round((canvas.width || 360) * 0.26);
    const baseY = clampSafeCraftY(h, mainPos ? mainPos.y : h * 0.54, 42);
    const craftCount = getActiveCraftCountForSector("wakan");

    drawWakanSubSprite(ctx, baseX, baseY, 60, 40);
    if (craftCount === 2) {
      drawWakanSubSprite(ctx, Math.max(42, baseX - 48), clampSafeCraftY(h, baseY + 26, 36), 44, 30);
    }
  }

  function drawOuroborosUnit(ctx, kind, x, y, w, h) {
    if (!ctx) return false;
    const isTank = kind === "tank";
    const isTruck = kind === "truck";
    const sprite = isTank
      ? (state.sprites.ouroborosTankFront || state.sprites.ouroborosTankSide)
      : isTruck
        ? (state.sprites.ouroborosTruckFront || state.sprites.ouroborosTruckSide)
        : (state.sprites.ouroborosCarFront || state.sprites.ouroborosCarSide);

    const drawW = w || (isTank ? 56 : isTruck ? 44 : 34);
    const drawH = h || (isTank ? 74 : isTruck ? 62 : 48);

    if (sprite && sprite.complete && sprite.naturalWidth > 0) {
      ctx.drawImage(sprite, x - drawW * 0.5, y - drawH * 0.5, drawW, drawH);
      return true;
    }

    ctx.save();
    ctx.fillStyle = isTank ? "#14532d" : isTruck ? "#7f1d1d" : "#991b1b";
    ctx.strokeStyle = isTank ? "#4ade80" : "#f97316";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - drawW * 0.5, y - drawH * 0.5, drawW, drawH, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return true;
  }

  function recordDetroitEscortClear(count) {
    const st = state.sectors.detroit;
    if (!st) return;
    detroitRoadState.carsClearedInWave += Number(count || 1);
    if (!detroitRoadState.tankBossActive && detroitRoadState.carsClearedInWave >= detroitRoadState.carsRequiredBeforeTank) {
      detroitRoadState.tankBossActive = true;
      detroitRoadState.tankBossHp = detroitRoadState.tankBossMaxHp;
      st.waveStage = "tank_boss";
      syncWithVanguardCampaigns();
    }
  }

  function drawOuroborosChallengeUnits(ctx, canvas) {
    if (!ctx || !canvas) return;
    const h = canvas.height || 260;
    const lane0 = getDetroitLaneX(canvas, 0);
    const lane1 = getDetroitLaneX(canvas, 1);
    const lane2 = getDetroitLaneX(canvas, 2);
    const mainPos = resolveLiveMainShipPosition(canvas, "detroit");

    if (detroitRoadState.tankBossActive) {
      const tankY = Math.max(54, Math.round(h * 0.24));
      drawOuroborosUnit(ctx, "tank", lane1, tankY, 62, 82);

      const barW = 84;
      const barH = 6;
      const pct = Math.max(0, Math.min(1, detroitRoadState.tankBossHp / detroitRoadState.tankBossMaxHp));
      ctx.save();
      ctx.fillStyle = "rgba(15,23,42,0.85)";
      ctx.fillRect(lane1 - barW * 0.5, tankY - 48, barW, barH);
      ctx.fillStyle = "#22c55e";
      ctx.fillRect(lane1 - barW * 0.5, tankY - 48, barW * pct, barH);
      ctx.restore();
      return;
    }

    const boxY = clampSafeCraftY(h, mainPos.y - 6, 48);
    const t = (Date.now() * 0.08) % (h + 120);
    drawOuroborosUnit(ctx, "car", lane0, boxY, 34, 48);
    drawOuroborosUnit(ctx, "car", lane2, boxY, 34, 48);
    drawOuroborosUnit(ctx, "truck", lane1, ((t + 60) % (h + 90)) - 30, 44, 62);
  }

  function damageActiveFleetBoss(dmgAmount, canvas) {
    const st = state.sectors.fleet;
    const dmg = Math.max(6, Number(dmgAmount || 18));
    st.bossPower = Math.max(0, (typeof st.bossPower === "number" ? st.bossPower : 100) - dmg * 0.65);

    if (window.RFLCampaigns && window.RFLCampaigns.state) {
      const cState = window.RFLCampaigns.state;
      if (typeof cState.bossShield === "number" && cState.bossShield > 0) {
        cState.bossShield = Math.max(0, cState.bossShield - dmg * 0.6);
      } else if (typeof cState.bossHp === "number") {
        cState.bossHp = Math.max(0, cState.bossHp - dmg);
        if (cState.bossHp <= 0 && typeof window.RFLCampaigns.advanceFleetBossSequence === "function") {
          const w = (canvas && canvas.width) || 360;
          const h = (canvas && canvas.height) || 260;
          window.RFLCampaigns.advanceFleetBossSequence(resolveLiveMainShipPosition(canvas, "fleet").x, w, h, Date.now());
        }
      }
      if (typeof cState.bossPower === "number") {
        cState.bossPower = Math.max(0, cState.bossPower - dmg);
      }
    }

    const candidateBosses = [window.activeBoss, window.chronoLockBoss, window.fleetBoss];
    for (let i = 0; i < candidateBosses.length; i++) {
      const b = candidateBosses[i];
      if (!b) continue;
      if (typeof b.hp === "number") b.hp = Math.max(0, b.hp - dmg);
      if (typeof b.power === "number") b.power = Math.max(0, b.power - dmg);
    }

    const hostEnemies = Array.isArray(window.enemies)
      ? window.enemies
      : (Array.isArray(window.fleetEnemies) ? window.fleetEnemies : null);
    if (hostEnemies) {
      for (let j = hostEnemies.length - 1; j >= 0; j--) {
        const en = hostEnemies[j];
        if (!en) continue;
        if (typeof en.hp === "number") en.hp = Math.max(0, en.hp - dmg);
        else en.destroyed = true;
      }
    }

    if (st.bossPower <= 0 && !st.trinityStrikeApplied) {
      st.trinityStrikeApplied = true;
      st.bossesCleared = (st.bossesCleared || 0) + 1;
      st.bossPower = st.bossMaxPower || 100;
      awardMarrowBonus(600, 30, 600);
    }
  }

  function applyTrinityBeamDamageTick(beamX, canvas) {
    const now = Date.now();
    if (now - state.lastDrainTickAt < 110) return;
    state.lastDrainTickAt = now;

    const st = state.sectors.fleet;
    if (!st || st.trinitySolarUntil <= now) return;

    damageActiveFleetBoss(BEAM_DRAIN_PER_TICK, canvas);
    awardMarrowBonus(25, 1, 25);
  }

  function fireRegularWeaponSalvo() {
    if (isBrawlerActiveScreen() || isCommandDeckScreen()) return;
    const sec = detectSectorFromPageText() || state.activeSector;
    const c = getPrimaryCanvas();
    const pos = resolveLiveMainShipPosition(c, sec || "fleet");

    if (window.RFLCampaigns && typeof window.RFLCampaigns.fireKineticMissilesAndProjectiles === "function") {
      window.RFLCampaigns.fireKineticMissilesAndProjectiles(pos.x, pos.y);
    }
    if (sec === "fleet") {
      damageActiveFleetBoss(18, c);
    }
  }

  function stepFleetBank(dir, canvas) {
    const now = Date.now();
    if (now - state.lastBankStepAt < 140) return;
    state.lastBankStepAt = now;
    const w = (canvas && canvas.width) || 360;
    const maxOffset = Math.max(70, Math.round(w * 0.34));
    const stepPx = Math.max(24, Math.round(w * 0.11));
    const d = dir < 0 ? -1 : dir > 0 ? 1 : 0;
    if (!d) return;
    state.fleetBankOffsetPx = Math.max(-maxOffset, Math.min(maxOffset, state.fleetBankOffsetPx + d * stepPx));
    syncWithVanguardCampaigns();
  }

  function attachFleetAndWeaponListeners() {
    if (state.domBound || typeof document === "undefined") return;
    state.domBound = true;

    document.addEventListener("click", function (ev) {
      if (isBrawlerActiveScreen() || isCommandDeckScreen()) return;
      const btn = ev.target && ev.target.closest ? ev.target.closest("button, [role='button']") : null;
      if (!btn) return;
      const label = (btn.innerText || btn.textContent || "").toUpperCase();
      const canvas = getPrimaryCanvas();

      if (label.indexOf("BANK LEFT") !== -1) {
        stepFleetBank(-1, canvas);
      } else if (label.indexOf("BANK RIGHT") !== -1) {
        stepFleetBank(1, canvas);
      } else if (label.indexOf("FIRE WEAPONS") !== -1 || label.indexOf("FIRE") !== -1) {
        fireRegularWeaponSalvo();
      }
    }, true);

    document.addEventListener("keydown", function (ev) {
      if (isBrawlerActiveScreen() || isCommandDeckScreen()) return;
      const sec = detectSectorFromPageText() || state.activeSector;
      const canvas = getPrimaryCanvas();
      if (sec === "fleet") {
        if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") stepFleetBank(-1, canvas);
        else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") stepFleetBank(1, canvas);
        else if (ev.key === " " || ev.code === "Space") fireRegularWeaponSalvo();
      }
    }, true);
  }

  function getFormationOffsets(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    const cfg = SECTOR_CONFIGS[sec] || SECTOR_CONFIGS.detroit;
    const count = getActiveCraftCountForSector(sec);
    const key = count === 2 ? "assist" : "solo";
    return cfg.formationOffsets[key] || cfg.formationOffsets.solo;
  }

  function clampSafeCraftY(canvasH, desiredY, spriteH) {
    const h = Math.max(140, Number(canvasH || 260));
    const halfH = Math.max(22, Number(spriteH || 54) * 0.5);
    const minY = Math.max(44, halfH + 12);
    const maxY = Math.max(minY, h - halfH - 22);
    return Math.max(minY, Math.min(maxY, desiredY));
  }

  function getDefaultCraftY(secId, canvasH) {
    const h = Math.max(140, Number(canvasH || 260));
    if (secId === "wakan") return clampSafeCraftY(h, h * 0.54, 52);
    if (secId === "fleet") return clampSafeCraftY(h, h * 0.64, 56);
    return clampSafeCraftY(h, h * 0.66, 60);
  }

  function getPrimaryCanvas() {
    if (isCommandDeckScreen() || isBrawlerActiveScreen()) return null;
    const runnerCanvas = document.getElementById("runnerCanvas");
    if (runnerCanvas && runnerCanvas.width >= 180 && runnerCanvas.height >= 120 && isElementVisible(runnerCanvas)) return runnerCanvas;

    const candidates = Array.from(document.querySelectorAll("canvas")).filter(function (c) {
      return (
        c.width >= 180 &&
        c.height >= 120 &&
        c.id !== "skyCanvas" &&
        c.id !== "rfl-fleet-surge-canvas" &&
        c.id !== "rfl-detroit-313-overlay" &&
        c.id !== "rfl-tweaks-fx-overlay" &&
        isElementVisible(c)
      );
    });
    if (candidates.length === 0) return null;
    candidates.sort(function (a, b) { return b.width * b.height - a.width * a.height; });
    return candidates[0];
  }

  function resolveLiveMainShipPosition(canvas, sec) {
    const w = (canvas && canvas.width) || 360;
    const h = (canvas && canvas.height) || 260;
    const defaultY = getDefaultCraftY(sec, h);

    if (sec === "fleet") {
      const centeredX = Math.max(48, Math.min(w - 48, Math.round(w * 0.5 + state.fleetBankOffsetPx)));
      return { x: centeredX, y: defaultY };
    }

    const hostPlayers = [
      window.player,
      window.heroShip,
      window.runnerPlayer
    ];
    for (let i = 0; i < hostPlayers.length; i++) {
      const p = hostPlayers[i];
      if (p && typeof p.x === "number" && !isNaN(p.x)) {
        const px = p.x > 0 && p.x <= 1 ? p.x * w : p.x;
        const py = typeof p.y === "number" && !isNaN(p.y) ? (p.y > 0 && p.y <= 1 ? p.y * h : p.y) : defaultY;
        return { x: px, y: py };
      }
    }

    if (sec === "detroit" && typeof detroitRoadState.smoothCarX === "number") {
      return { x: detroitRoadState.smoothCarX, y: defaultY };
    }

    if (state.lastKnownShips && state.lastKnownShips.primary) {
      return state.lastKnownShips.primary;
    }

    return { x: Math.round(w * 0.5), y: defaultY };
  }

  function loadSpriteChain(filenames, forceBust) {
    const prefix = getRootPrefix();
    const list = Array.isArray(filenames) ? filenames : [filenames];
    const bust = forceBust ? SPRITE_RETRY_TAG : "";
    const candidates = [];
    list.forEach(function (fn) {
      candidates.push(prefix + fn + bust);
      candidates.push(prefix + "assets/" + fn + bust);
      candidates.push(prefix + "sprites/" + fn + bust);
      if (prefix !== "./") candidates.push("./" + fn + bust);
      if (prefix !== "../") candidates.push("../" + fn + bust);
    });
    const img = new Image();
    let idx = 0;
    img.onerror = function () {
      idx++;
      if (idx < candidates.length) img.src = candidates[idx];
    };
    if (candidates.length > 0) img.src = candidates[0];
    return img;
  }

  function ensureSpritesLoaded(forceBust) {
    Object.keys(SPRITE_FILES).forEach(function (key) {
      if (forceBust || !state.sprites[key]) state.sprites[key] = loadSpriteChain(SPRITE_FILES[key], Boolean(forceBust));
    });
  }

  function ensureCampaignLayerLoaded() {
    if (!USE_VANGUARD_CAMPAIGNS) return;
    if (window.RFLCampaigns || document.getElementById("rfl-vanguard-campaigns-script")) return;
    const tag = document.createElement("script");
    tag.id = "rfl-vanguard-campaigns-script";
    tag.src = getRootPrefix() + "rfl-vanguard-campaigns.js";
    tag.defer = true;
    tag.onload = function () {
      linkWithBridgeAndCampaigns();
      syncWithVanguardCampaigns();
    };
    tag.onerror = function () {
      if (tag.src.indexOf("../") !== -1) tag.src = "./rfl-vanguard-campaigns.js";
    };
    (document.head || document.body || document.documentElement).appendChild(tag);
  }

  function awardMarrowBonus(pts, ore, legacyPts) {
    const mult = state.gauntlet.enabled ? 2 : 1;
    const addPts = Number(pts || 0) * mult;
    const addOre = Number(ore || 0) * mult;
    const addLeg = Number(legacyPts || pts || 0) * mult;
    if (window.RFLBridge && typeof window.RFLBridge.syncWallet === "function") {
      window.RFLBridge.syncWallet(addPts, addOre, addLeg);
      return;
    }
    try {
      const w = JSON.parse(localStorage.getItem(LEGACY_WALLET_KEY) || "{}");
      w.hubPoints = Number(w.hubPoints || 0) + addPts;
      w.larimarOre = Number(w.larimarOre || 0) + addOre;
      w.legacyScore = Number(w.legacyScore || 0) + addLeg;
      localStorage.setItem(LEGACY_WALLET_KEY, JSON.stringify(w));
      const s = JSON.parse(localStorage.getItem(SHARED_SAVE_KEY) || "{}");
      s.hubPoints = w.hubPoints;
      s.larimarOre = w.larimarOre;
      s.points = w.legacyScore;
      localStorage.setItem(SHARED_SAVE_KEY, JSON.stringify(s));
    } catch (e) {}
  }

  function detectSectorFromPageText() {
    if (isBrawlerActiveScreen() || isCommandDeckScreen()) {
      clearAllSectorsExcept(null);
      state.activeSector = null;
      return null;
    }
    const runnerPortal = document.getElementById("portal-runner");
    const runnerCanvas = document.getElementById("runnerCanvas");
    if (runnerPortal && !runnerPortal.classList.contains("hidden") && runnerCanvas && isElementVisible(runnerCanvas)) return "detroit";

    const bodyText = (document.body ? document.body.innerText || "" : "").toUpperCase();
    if (bodyText.indexOf("ORBITAL RELAY STATION") !== -1 || bodyText.indexOf("CRIMSON STAR CLUSTER") !== -1 || bodyText.indexOf("VANGUARD FLEET") !== -1) return "fleet";
    if (bodyText.indexOf("WAKAN TRENCH") !== -1 || bodyText.indexOf("ABYSSAL DRILL") !== -1) return "wakan";
    if (bodyText.indexOf("WOODWARD AVENUE") !== -1 || bodyText.indexOf("DETROIT '313") !== -1 || bodyText.indexOf("FISHER FREEWAY") !== -1) return "detroit";
    return null;
  }

  function getSectorState(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    const st = state.sectors[sec] || state.sectors.detroit;
    const now = Date.now();
    getActiveCraftCountForSector(sec);
    st.tractorBeamActive = st.tractorBeamUntil > now;
    st.missileBarrageActive = st.companionSurgeUntil > now;
    st.solarWipeoutActive = st.trinitySolarUntil > now;
    if (st.kineticShieldUntil <= now) st.kineticShieldActive = false;
    if (st.lisaShieldUntil && st.lisaShieldUntil <= now) st.lisaShieldActive = false;
    if (st.aerialManeuverUntil <= now) st.aerialManeuver = "idle";
    return st;
  }

  function getDetroitLaneCount() { return 3; }

  function getDetroitLaneX(canvas, laneIdx) {
    const w = (canvas && canvas.width) || 360;
    const count = getDetroitLaneCount();
    const margin = Math.max(36, Math.floor(w * 0.14));
    const usableW = Math.max(150, w - margin * 2);
    return margin + (usableW / (count - 1)) * Math.max(0, Math.min(count - 1, laneIdx));
  }

  function stepDetroitLane(dir) {
    const now = Date.now();
    if (now - detroitRoadState.lastSteerAt < 180) return;
    detroitRoadState.lastSteerAt = now;
    const c = getPrimaryCanvas();
    if (!c) return;
    const step = dir < 0 ? -1 : dir > 0 ? 1 : 0;
    if (!step) return;
    detroitRoadState.currentLane = Math.max(0, Math.min(getDetroitLaneCount() - 1, detroitRoadState.currentLane + step));
    if (window.RFLCampaigns && window.RFLCampaigns.state) window.RFLCampaigns.state.detroitLaneIdx = detroitRoadState.currentLane;
  }

  function updateDetroitLaneGlide(canvas) {
    if (!canvas || state.activeSector !== "detroit") return null;
    const goalX = getDetroitLaneX(canvas, detroitRoadState.currentLane);
    if (detroitRoadState.smoothCarX === null) detroitRoadState.smoothCarX = goalX;
    detroitRoadState.smoothCarX += (goalX - detroitRoadState.smoothCarX) * 0.45;
    if (Math.abs(goalX - detroitRoadState.smoothCarX) < 0.75) detroitRoadState.smoothCarX = goalX;
    return detroitRoadState.smoothCarX;
  }

  function advanceDetroitLap(targetLap) {
    const st = state.sectors.detroit;
    if (!st) return 1;
    st.lapNumber = typeof targetLap === "number" ? Math.max(1, Math.min(CAMPAIGN_DEPTH.detroit.maxLaps, targetLap)) : Math.min(CAMPAIGN_DEPTH.detroit.maxLaps, (st.lapNumber || 1) + 1);
    detroitRoadState.carsClearedInWave = 0;
    detroitRoadState.tankBossActive = false;
    detroitRoadState.tankBossHp = detroitRoadState.tankBossMaxHp;
    st.waveStage = "pursuit_escorts";
    syncWithVanguardCampaigns();
    return st.lapNumber;
  }

  function handleKineticShieldButton() {
    const st = state.sectors.detroit;
    if (!st) return;
    const now = Date.now();
    if (now - detroitRoadState.lastKineticToggleAt < 180) return;
    detroitRoadState.lastKineticToggleAt = now;
    if (window.RFLCampaigns && typeof window.RFLCampaigns.activateKineticDome === "function") window.RFLCampaigns.activateKineticDome(5500);
    st.kineticShieldActive = true;
    st.kineticShieldUntil = now + 5500;

    if (detroitRoadState.tankBossActive) {
      detroitRoadState.tankBossHp = Math.max(0, detroitRoadState.tankBossHp - 35);
      if (detroitRoadState.tankBossHp <= 0) {
        detroitRoadState.tankBossActive = false;
        detroitRoadState.carsClearedInWave = 0;
        st.bossesCleared = (st.bossesCleared || 0) + 1;
        st.waveStage = "pursuit_escorts";
        awardMarrowBonus(500, 25, 500);
      }
    } else if (detroitRoadState.currentLane === 1) {
      recordDetroitEscortClear(2);
      awardMarrowBonus(200, 10, 200);
    }
    syncWithVanguardCampaigns();
  }

  function triggerWakanAssist() {
    const st = state.sectors.wakan;
    if (!st) return;
    ensureSpritesLoaded();
    st.wakanAssistUntil = Date.now() + ASSIST_DURATION_MS;
    st.formationMode = "assist";
    if (window.RFLCampaigns && window.RFLCampaigns.state) {
      window.RFLCampaigns.state.maxCraftCount = 2;
      window.RFLCampaigns.state.craftCount = 2;
      window.RFLCampaigns.state.assistActive = true;
    }
    syncWithVanguardCampaigns();
  }

  function triggerCompanionSurge(sectorId) {
    if (isBrawlerActiveScreen() || isCommandDeckScreen()) {
      clearAllSectorsExcept(null);
      return;
    }
    const sec = sectorId || detectSectorFromPageText() || state.activeSector || "fleet";
    if (sec === "wakan") {
      triggerWakanAssist();
      return;
    }
    if (sec !== "fleet") return;
    state.activeSector = "fleet";
    clearAllSectorsExcept("fleet");

    const st = state.sectors.fleet;
    if (!st) return;

    ensureSpritesLoaded();
    const now = Date.now();
    const c = getPrimaryCanvas();
    const liveMain = resolveLiveMainShipPosition(c, "fleet");

    st.formationMode = "solo";
    st.companionSurgeUntil = now + SURGE_DURATION_MS;
    st.trinitySolarUntil = now + SURGE_DURATION_MS;
    st.trinityStrikeApplied = false;
    st.weaponOverdriveUntil = now + SURGE_DURATION_MS;
    st.missileBarrageActive = true;
    st.solarWipeoutActive = true;

    if (window.RFLCampaigns && window.RFLCampaigns.state) {
      window.RFLCampaigns.state.fleetBankOffsetPx = state.fleetBankOffsetPx;
      window.RFLCampaigns.state.currentCarX = liveMain.x;
      window.RFLCampaigns.state.currentCarY = liveMain.y;
      window.RFLCampaigns.state.fleetTrinitySurge = true;
      window.RFLCampaigns.state.trinityBeamUntil = now + SURGE_DURATION_MS;
      window.RFLCampaigns.state.domeUntil = now + SURGE_DURATION_MS;
      window.RFLCampaigns.state.singleBeamOnly = true;
      window.RFLCampaigns.state.suppressDuplicateShips = true;
      window.RFLCampaigns.state.spawnExtraShipsOnTrinity = false;
      window.RFLCampaigns.state.trinityBeamCount = 1;
      window.RFLCampaigns.state.beamDamagePerTick = BEAM_DRAIN_PER_TICK;
    }

    awardMarrowBonus(400, 20, 400);
    syncWithVanguardCampaigns();
  }

  function renderCampaignOverlay(ctx, opts) {
    if (!ctx || isBrawlerActiveScreen() || isCommandDeckScreen() || !USE_VANGUARD_CAMPAIGNS || !window.RFLCampaigns || typeof window.RFLCampaigns.updateAndRender !== "function") return;
    const sec = state.activeSector;
    if (!sec) return;
    const st = getSectorState(sec);
    const o = opts || {};
    const h = (ctx.canvas && ctx.canvas.height) || 260;
    const craftCount = getActiveCraftCountForSector(sec);
    const trinityActive = sec === "fleet" && st.trinitySolarUntil > Date.now();
    const liveMain = resolveLiveMainShipPosition(ctx.canvas, sec);

    if (trinityActive) {
      applyTrinityBeamDamageTick(liveMain.x, ctx.canvas);
    }

    const shipPositions =
      sec === "wakan" && craftCount === 2
        ? {
            primary: liveMain,
            assist: { x: Math.max(42, liveMain.x - 48), y: clampSafeCraftY(h, liveMain.y + 26, 36) }
          }
        : { primary: liveMain };

    window.RFLCampaigns.updateAndRender(ctx, {
      sector: o.sector || sec,
      lap: typeof o.lap === "number" ? o.lap : st.lapNumber || 1,
      cycle: typeof o.cycle === "number" ? o.cycle : (st.bossStageIdx || 0) + 1,
      wave: typeof o.wave === "number" ? o.wave : st.waveNumber || 1,
      isFreeway: false,
      laneCount: 3,
      craftCount: craftCount,
      maxCraftCount: sec === "wakan" ? 2 : 1,
      singleVehicleOnly: craftCount === 1,
      suppressDuplicateShips: true,
      spawnExtraShipsOnTrinity: false,
      singleBeamOnly: true,
      trinityBeamCount: 1,
      beamDamagePerTick: BEAM_DRAIN_PER_TICK,
      assistActive: craftCount === 2,
      trinitySurgeActive: trinityActive,
      beamOriginX: liveMain.x,
      playerX: liveMain.x,
      suppressOverlayGrid: true,
      tankBossActive: detroitRoadState.tankBossActive,
      lockedSprite: getLockedSpriteForSector(sec),
      bossSprites: {
        chronolock: state.sprites.chronolockShipDown || state.sprites.chronolockShipSide,
        leviathan: state.sprites.bossLeviathan || state.sprites.chronolockShipDown,
        wakanSub: state.sprites.symbioteRig || state.sprites.nenambiCruiser,
        wakanChronolock: state.sprites.wakanEnemyChronolock,
        wakanDread: state.sprites.wakanEnemyDread,
        spaceRaider: state.sprites.spaceEnemyRaider
      },
      ouroborosSprites: {
        car: state.sprites.ouroborosCarFront || state.sprites.ouroborosCarSide,
        truck: state.sprites.ouroborosTruckFront || state.sprites.ouroborosTruckSide,
        tank: state.sprites.ouroborosTankFront || state.sprites.ouroborosTankSide
      },
      safeBottomY: h - 22,
      spriteScale: CRAFT_SCALE_BOOST,
      shipPositions: shipPositions
    });
  }

  function getOrCreateTweaksOverlayCanvas(primaryCanvas) {
    if (!primaryCanvas || !primaryCanvas.parentElement) return null;
    const parent = primaryCanvas.parentElement;
    if (getComputedStyle(parent).position === "static") parent.style.position = "relative";
    let overlay = document.getElementById("rfl-tweaks-fx-overlay");
    if (!overlay) {
      overlay = document.createElement("canvas");
      overlay.id = "rfl-tweaks-fx-overlay";
    }
    if (overlay.parentElement !== parent) parent.appendChild(overlay);
    overlay.style.cssText = "position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:24;";
    if (overlay.width !== primaryCanvas.width) overlay.width = primaryCanvas.width;
    if (overlay.height !== primaryCanvas.height) overlay.height = primaryCanvas.height;
    return overlay;
  }

  function startAutoSolarCanvasHook() {
    if (state.solarOverlayWired) return;
    state.solarOverlayWired = true;
    function tickOverlay() {
      try {
        if (isBrawlerActiveScreen() || isCommandDeckScreen()) {
          removeAllOverlays();
          window.requestAnimationFrame(tickOverlay);
          return;
        }
        const staleBar = document.getElementById("rfl-sector-squad-bar");
        if (staleBar && staleBar.parentElement) staleBar.parentElement.removeChild(staleBar);

        const c = getPrimaryCanvas();
        const sec = state.activeSector;
        if (c && sec) {
          if (sec === "detroit") updateDetroitLaneGlide(c);
          const craftCount = getActiveCraftCountForSector(sec);
          const st = getSectorState(sec);
          const isFleetSurging = sec === "fleet" && st.trinitySolarUntil > Date.now();
          if (isFleetSurging) {
            applyTrinityBeamDamageTick(resolveLiveMainShipPosition(c, "fleet").x, c);
          }
          const needsOverlay =
            (sec === "wakan" && craftCount === 2) ||
            (sec === "detroit" && (craftCount === 2 || detroitRoadState.tankBossActive));

          if (needsOverlay) {
            const overlay = getOrCreateTweaksOverlayCanvas(c);
            const octx = overlay ? overlay.getContext("2d") : null;
            if (octx) {
              octx.clearRect(0, 0, overlay.width, overlay.height);
              if (sec === "wakan" && craftCount === 2) {
                drawWakanFormation(octx, c, resolveLiveMainShipPosition(c, "wakan"));
              } else if (sec === "detroit" && detroitRoadState.tankBossActive) {
                drawOuroborosChallengeUnits(octx, c);
                renderCampaignOverlay(octx, { sector: sec });
              } else {
                renderCampaignOverlay(octx, { sector: sec });
              }
            }
          } else {
            const staleOverlay = document.getElementById("rfl-tweaks-fx-overlay");
            if (staleOverlay) {
              const sctx = staleOverlay.getContext("2d");
              if (sctx) sctx.clearRect(0, 0, staleOverlay.width, staleOverlay.height);
            }
          }
        } else {
          removeAllOverlays();
        }
      } catch (e) {}
      window.requestAnimationFrame(tickOverlay);
    }
    window.requestAnimationFrame(tickOverlay);
  }

  function isSurgeButtonLabel(rawText) {
    const upper = String(rawText || "").replace(/\s+/g, " ").trim().toUpperCase();
    if (!upper) return false;
    return upper.indexOf("3-SHIP") !== -1 || upper.indexOf("SURGE") !== -1 || upper.indexOf("TRINITY") !== -1 || upper.indexOf("MATRIARCH") !== -1;
  }

  function bindExistingSurgeButtons() {
    try {
      const buttons = document.querySelectorAll("button, [role='button']");
      for (let i = 0; i < buttons.length; i++) {
        const btn = buttons[i];
        if (btn.id && btn.id.indexOf("rfl-") === 0) continue;
        const rawText = (btn.textContent || "").replace(/\s+/g, " ").trim();
        if (isSurgeButtonLabel(rawText)) {
          state.matchedSurgeLabel = rawText;
          if (!btn.dataset.rflSolarBound) {
            btn.dataset.rflSolarBound = "1";
            const interceptHandler = function () {
              if (isBrawlerActiveScreen() || isCommandDeckScreen()) return;
              const sec = detectSectorFromPageText() || state.activeSector;
              if (sec !== "fleet") return;
              triggerCompanionSurge("fleet");
            };
            btn.addEventListener("pointerdown", interceptHandler, true);
            btn.addEventListener("click", interceptHandler, true);
          }
        }
      }
    } catch (e) {}
  }

  function patchCampaignRendererIfPresent() {
    const camp = window.RFLCampaigns;
    if (!camp || typeof camp.updateAndRender !== "function" || camp.updateAndRender._rflPatched) return;
    const origUpdateAndRender = camp.updateAndRender;
    camp.updateAndRender = function (ctx, opts) {
      const c = (ctx && ctx.canvas) || getPrimaryCanvas();
      const liveMain = resolveLiveMainShipPosition(c, state.activeSector || "fleet");
      const nextOpts = Object.assign({}, opts || {});
      nextOpts.trinityBeamCount = 1;
      nextOpts.singleBeamOnly = true;
      nextOpts.spawnExtraShipsOnTrinity = false;
      nextOpts.suppressDuplicateShips = true;
      nextOpts.playerX = liveMain.x;
      nextOpts.beamOriginX = liveMain.x;
      if (camp.state) {
        camp.state.fleetBankOffsetPx = state.fleetBankOffsetPx;
        camp.state.currentCarX = liveMain.x;
        camp.state.currentCarY = liveMain.y;
      }
      if (nextOpts.sector === "wakan") {
        nextOpts.maxCraftCount = 2;
        if (Number(nextOpts.craftCount || 1) > 2) nextOpts.craftCount = 2;
      }
      return origUpdateAndRender.call(this, ctx, nextOpts);
    };
    camp.updateAndRender._rflPatched = true;
  }

  function installHostFunctionWrappers() {
    patchCampaignRendererIfPresent();
    if (typeof window.triggerFleetCompanionSurge === "function" && !window.triggerFleetCompanionSurge._rflWrapped) {
      const origSurge = window.triggerFleetCompanionSurge;
      window.triggerFleetCompanionSurge = function () {
        const res = origSurge.apply(this, arguments);
        triggerCompanionSurge("fleet");
        return res;
      };
      window.triggerFleetCompanionSurge._rflWrapped = true;
    }
    if (typeof window.moveRunner === "function" && !window.moveRunner._rflWrapped) {
      const origMoveRunner = window.moveRunner;
      window.moveRunner = function (dir) {
        const res = origMoveRunner.apply(this, arguments);
        if (dir === "left") stepDetroitLane(-1);
        else if (dir === "right") stepDetroitLane(1);
        return res;
      };
      window.moveRunner._rflWrapped = true;
    }
  }

  function triggerRadarIntercept(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    if (sec === "fleet") {
      triggerCompanionSurge("fleet");
      return;
    }
    const st = state.sectors[sec];
    if (!st) return;
    ensureSpritesLoaded();
    if (sec === "detroit") {
      st.fastInterceptUntil = Date.now() + ASSIST_DURATION_MS;
      st.formationMode = "assist";
      if (window.RFLCampaigns && typeof window.RFLCampaigns.triggerAidAndAssist === "function") {
        window.RFLCampaigns.triggerAidAndAssist(false);
      }
    } else if (sec === "wakan") {
      triggerWakanAssist();
    }
    syncWithVanguardCampaigns();
  }

  function triggerSoloOnly(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    clearAllSectorsExcept(null);
    if (window.RFLCampaigns && window.RFLCampaigns.state) {
      window.RFLCampaigns.state.assistUntil = 0;
      window.RFLCampaigns.state.fleetTrinitySurge = false;
      window.RFLCampaigns.state.trinityBeamUntil = 0;
      window.RFLCampaigns.state.trinitySurgeActive = false;
      window.RFLCampaigns.state.singleVehicleOnly = true;
      window.RFLCampaigns.state.maxCraftCount = 1;
      window.RFLCampaigns.state.craftCount = 1;
      window.RFLCampaigns.state.assistActive = false;
    }
    const staleOverlay = document.getElementById("rfl-tweaks-fx-overlay");
    if (staleOverlay) {
      const sctx = staleOverlay.getContext("2d");
      if (sctx) sctx.clearRect(0, 0, staleOverlay.width, staleOverlay.height);
    }
    syncWithVanguardCampaigns();
  }

  function linkWithBridgeAndCampaigns() {
    if (window.RFLGameTweaks && window.RFLBridge) {
      window.RFLGameTweaks.bridge = window.RFLBridge;
      window.RFLBridge.tweaks = window.RFLGameTweaks;
    }
    if (window.RFLGameTweaks && window.RFLCampaigns) {
      window.RFLGameTweaks.campaigns = window.RFLCampaigns;
      window.RFLCampaigns.tweaks = window.RFLGameTweaks;
      patchCampaignRendererIfPresent();
    }
  }

  function syncWithVanguardCampaigns() {
    if (!USE_VANGUARD_CAMPAIGNS || isBrawlerActiveScreen() || isCommandDeckScreen()) return;
    installHostFunctionWrappers();
    linkWithBridgeAndCampaigns();
    const campaigns = window.RFLCampaigns;
    if (!campaigns || !campaigns.state) return;

    const sec = state.activeSector;
    if (!sec) return;
    const st = state.sectors[sec];
    const craftCount = getActiveCraftCountForSector(sec);
    const c = getPrimaryCanvas();
    const liveMain = resolveLiveMainShipPosition(c, sec);

    campaigns.state.activeSector = sec;
    campaigns.state.fleetBankOffsetPx = state.fleetBankOffsetPx;
    campaigns.state.currentCarX = liveMain.x;
    campaigns.state.currentCarY = liveMain.y;
    campaigns.state.singleVehicleOnly = craftCount === 1;
    campaigns.state.suppressDuplicateShips = true;
    campaigns.state.spawnExtraShipsOnTrinity = false;
    campaigns.state.singleBeamOnly = true;
    campaigns.state.trinityBeamCount = 1;
    campaigns.state.beamDamagePerTick = BEAM_DRAIN_PER_TICK;
    campaigns.state.maxCraftCount = sec === "wakan" ? 2 : 1;
    campaigns.state.craftCount = craftCount;
    campaigns.state.assistActive = craftCount === 2;
    campaigns.state.trinitySurgeActive = sec === "fleet" && st && st.trinitySolarUntil > Date.now();
    campaigns.state.beamOriginX = liveMain.x;
    campaigns.state.suppressOverlayGrid = true;
    campaigns.state.tankBossActive = detroitRoadState.tankBossActive;
    campaigns.state.lockedSpriteKey = SECTOR_SPRITE_LOCK[sec] || "cycle";
    campaigns.state.lockedSprite = getLockedSpriteForSector(sec);
    campaigns.state.bossSprites = {
      chronolock: state.sprites.chronolockShipDown || state.sprites.chronolockShipSide,
      leviathan: state.sprites.bossLeviathan || state.sprites.chronolockShipDown,
      wakanSub: state.sprites.symbioteRig || state.sprites.nenambiCruiser,
      wakanChronolock: state.sprites.wakanEnemyChronolock,
      wakanDread: state.sprites.wakanEnemyDread,
      spaceRaider: state.sprites.spaceEnemyRaider
    };
    campaigns.state.ouroborosSprites = {
      car: state.sprites.ouroborosCarFront || state.sprites.ouroborosCarSide,
      truck: state.sprites.ouroborosTruckFront || state.sprites.ouroborosTruckSide,
      tank: state.sprites.ouroborosTankFront || state.sprites.ouroborosTankSide
    };
    campaigns.state.mainShip = liveMain;
    campaigns.state.spriteScale = CRAFT_SCALE_BOOST;
  }

  function bootTweaks() {
    ensureCampaignLayerLoaded();
    ensureSpritesLoaded(false);
    attachFleetAndWeaponListeners();
    installHostFunctionWrappers();
    startAutoSolarCanvasHook();

    setInterval(function () {
      const staleBar = document.getElementById("rfl-sector-squad-bar");
      if (staleBar && staleBar.parentElement) staleBar.parentElement.removeChild(staleBar);

      if (isBrawlerActiveScreen() || isCommandDeckScreen()) {
        clearAllSectorsExcept(null);
        state.activeSector = null;
        removeAllOverlays();
        return;
      }
      installHostFunctionWrappers();
      const sec = detectSectorFromPageText();
      if (sec) {
        if (state.activeSector !== sec) {
          clearAllSectorsExcept(sec);
          state.lastKnownShips = null;
          state.fleetBankOffsetPx = 0;
        }
        state.activeSector = sec;
      }
      bindExistingSurgeButtons();
      syncWithVanguardCampaigns();
    }, 750);

    window.RFLGameTweaks = {
      version: TWEAKS_VERSION,
      bridge: window.RFLBridge || null,
      campaigns: window.RFLCampaigns || null,
      weaponStages: WEAPON_STAGES,
      orbValues: ORB_VALUES,
      campaignDepth: CAMPAIGN_DEPTH,
      sprites: state.sprites,
      detroitRoadState: detroitRoadState,
      getSectorState: getSectorState,
      getFormationOffsets: getFormationOffsets,
      getActiveCraftCount: getActiveCraftCountForSector,
      getLockedSprite: getLockedSpriteForSector,
      drawBossOrEnemySprite: drawBossOrEnemySprite,
      drawWakanEnemySub: drawWakanEnemySub,
      drawSpaceEnemyCraft: drawSpaceEnemyCraft,
      drawWakanSubSprite: drawWakanSubSprite,
      drawWakanFormation: drawWakanFormation,
      drawOuroborosUnit: drawOuroborosUnit,
      drawOuroborosChallengeUnits: drawOuroborosChallengeUnits,
      recordDetroitEscortClear: recordDetroitEscortClear,
      clampSafeCraftY: clampSafeCraftY,
      stepDetroitLane: stepDetroitLane,
      stepFleetBank: stepFleetBank,
      fireRegularWeaponSalvo: fireRegularWeaponSalvo,
      getDetroitLaneCount: getDetroitLaneCount,
      handleKineticShieldButton: handleKineticShieldButton,
      renderCampaignOverlay: renderCampaignOverlay,
      triggerWakanAssist: triggerWakanAssist,
      triggerCompanionSurge: triggerCompanionSurge,
      triggerRadarIntercept: triggerRadarIntercept,
      triggerSoloOnly: triggerSoloOnly,
      advanceDetroitLap: advanceDetroitLap,
      reloadSprites: function () {
        state.sprites = {};
        ensureSpritesLoaded(true);
      }
    };

    linkWithBridgeAndCampaigns();
    syncWithVanguardCampaigns();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootTweaks);
  else bootTweaks();
})();
