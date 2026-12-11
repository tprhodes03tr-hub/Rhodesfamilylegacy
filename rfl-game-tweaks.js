(function initRFLGameTweaks() {
  "use strict";

  const TWEAKS_VERSION = "4.9.42-NO-HTML-EDIT";
  const CAMPAIGNS_VERSION = "3.03";
  const SPRITE_RETRY_TAG = "?v=20261211b";
  const GAUNTLET_STORAGE_KEY = "rfl_weekend_gauntlet_v1";
  const LEGACY_WALLET_KEY = "rhodes_legacy_wallet";
  const SHARED_SAVE_KEY = "rfl_legacy_save_v1";
  const CRAFT_SCALE_BOOST = 1.35;

  const SPRITE_FILES = {
    cycle: ["1796960817572.png", "marcus-prime-313-cycle-helix.png", "25749.png"],
    xochitl: ["xochitl-solar-striker-helix.png", "xochitl.png", "25777.png"],
    zokitoStar: ["zokito-star-interceptor-helix.png", "25776.jpg", "25777.png"],
    aminaFlagship: ["1796360523044.png", "amina-zazzau-star-flagship-helix.png", "amina-zazzau.png", "25773.png"],
    symbioteRig: ["symbiote-trench-rig-helix.png", "sundidata-prime.png", "sundiate.jpg", "25771.png"],
    nenambiCruiser: ["nenambi-resonance-cruiser-helix.png", "nenambi.png", "25769.png"],
    ouroborosCarFront: ["ouroboros-car-front.png"],
    ouroborosCarRear: ["ouroboros-car-rear.png"],
    ouroborosCarSide: ["ouroboros-car-side.png"],
    ouroborosTruckFront: ["ouroboros-truck-front.png"],
    ouroborosTruckRear: ["ouroboros-truck-rear.png"],
    ouroborosTruckSide: ["ouroboros-truck-side.png"],
    chronolockShipDown: ["chronolock-ship-down.png"],
    chronolockShipSide: ["chronolock-ship-side.png"]
  };

  const WEAPON_STAGES = {
    1: { name: "Mk-I Pulse", streams: 1, spread: 0, fireRateMs: 360, color: "#38bdf8", costPts: 150 },
    2: { name: "Mk-II Twin Arc", streams: 2, spread: 14, fireRateMs: 260, color: "#facc15", costPts: 350 },
    3: { name: "Mk-III Trinity Volley", streams: 3, spread: 24, fireRateMs: 185, color: "#fb923c", costPts: 650 },
    4: { name: "Mk-IV Sovereign Nova", streams: 5, spread: 38, fireRateMs: 120, color: "#f472b6", costPts: 0 }
  };

  const CAMPAIGN_DEPTH = {
    detroit: {
      maxLaps: 15,
      freewayStartLap: 99,
      neonShiftLap: 6,
      sideScrollStartLap: 99,
      holoUnlockOrbs: 4,
      holoUnlockMiles: 8,
      launchGraceMs: 1500
    },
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

  function getRootPrefix() {
    if (window.RFLBridge && typeof window.RFLBridge.getRootPrefix === "function") {
      return window.RFLBridge.getRootPrefix();
    }
    const p = window.location.pathname.toLowerCase();
    return p.indexOf("/vanguard/") !== -1 || p.endsWith("/vanguard") ? "../" : "./";
  }

  function isElementVisible(el) {
    if (!el) return false;
    if (el.offsetParent !== null) return true;
    try {
      const st = window.getComputedStyle(el);
      if (st.display === "none" || st.visibility === "hidden" || parseFloat(st.opacity || "1") === 0) {
        return false;
      }
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    } catch (e) {
      return false;
    }
  }

  function isBrawlerActiveScreen() {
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

  function ensureCampaignLayerLoaded() {
    if (window.RFLCampaigns || document.getElementById("rfl-vanguard-campaigns-script")) return;
    const tag = document.createElement("script");
    tag.id = "rfl-vanguard-campaigns-script";
    tag.src = getRootPrefix() + "rfl-vanguard-campaigns.js?v=" + CAMPAIGNS_VERSION;
    tag.defer = true;
    tag.onload = function () {
      linkWithBridgeAndCampaigns();
      syncWithVanguardCampaigns();
    };
    tag.onerror = function () {
      if (tag.src.indexOf("../") !== -1) {
        tag.src = "./rfl-vanguard-campaigns.js?v=" + CAMPAIGNS_VERSION;
      }
    };
    (document.head || document.body || document.documentElement).appendChild(tag);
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
    const idx = Math.min(CAMPAIGN_DEPTH.wakan.zones.length - 1, Math.floor((w - 1) / 3));
    return CAMPAIGN_DEPTH.wakan.zones[idx];
  }

  function syncWakanWaveState(st, nextWave) {
    if (!st) return CAMPAIGN_DEPTH.wakan.zones[0];
    const w = Math.max(1, Math.min(CAMPAIGN_DEPTH.wakan.maxWaves, Number(nextWave || 1)));
    const z = getWakanZoneForWave(w);
    st.waveNumber = w;
    st.lapNumber = w;
    st.zoneIdx = z.zone - 1;
    st.rigsRequired = getWakanRigsForWave(w);
    st.rigsDestroyed = 0;
    st.rigForceFieldActive = true;
    st.rigShieldHitsRemaining = 2;
    return z;
  }

  const ORB_VALUES = {
    yellow: { pts: 100, ore: 3, charge: 8, fill: "#fde047", label: "Yellow Orb" },
    lightBlue: { pts: 200, ore: 8, charge: 20, fill: "#38bdf8", label: "Light-Blue Orb" },
    gold: { pts: 450, ore: 20, charge: 35, fill: "#f59e0b", label: "Gold Orb" },
    larimarViolet: { pts: 600, ore: 25, charge: 45, fill: "#c084fc", label: "Larimar-Violet Orb" }
  };

  const DETROIT_CONFIG = {
    id: "detroit",
    radarUnit: "10 MI",
    radarLabel: "⚠ SYNDICATE PURSUIT & APACHE GUNSHIPS ON GRID",
    interceptBtn: "Zokito Assist",
    rescueBtn: "Cycle Rescue",
    formationOffsets: {
      solo: { primary: { dx: 0, dy: 0 } },
      assist: { primary: { dx: 0, dy: 0 }, fast: { dx: 48, dy: -22 } },
      surge: { primary: { dx: 0, dy: 0 }, fast: { dx: 48, dy: -22 } }
    },
    pilots: {
      primary: { id: "primary", short: "Helix Car", spriteKey: "cycle", steerStep: 0.075, radio: "Marcus Prime (313): 'Solo 313 Helix car active on the grid.'" },
      fast: { id: "fast", short: "Zokito Aid", spriteKey: "zokitoStar", steerStep: 0.095, radio: "Zokito: 'Assisting Marcus Prime on the grid!'" },
      heavy1: { id: "heavy1", short: "Zokito Aid", spriteKey: "zokitoStar", steerStep: 0.074, radio: "Zokito: 'Flanking in to assist Marcus Prime!'" },
      heavy2: { id: "heavy2", short: "Zokito Aid", spriteKey: "zokitoStar", steerStep: 0.074, radio: "Zokito: 'Backup & rescue standing by!'" }
    },
    bosses: [
      { id: "chrono_lock", name: "CHRONO-LOCK", pts: 1800, ore: 90, highThreat: true, intro: "Marcus Prime (313): 'CHRONO-LOCK has entered the grid!'" },
      { id: "magma_weaver", name: "MAGMA-WEAVER", pts: 3200, ore: 160, highThreat: true, intro: "Marcus Prime (313): 'MAGMA-WEAVER ahead on the route!'" },
      { id: "apex_volt", name: "APEX VOLT", pts: 4800, ore: 240, highThreat: true, intro: "Zokito: 'APEX VOLT inbound—assisting on the route!'" },
      { id: "dread_harmonic", name: "DREAD HARMONIC", pts: 6500, ore: 350, highThreat: true, intro: "Marcus Prime (313): 'HIGH-THREAT SHOWDOWN! DREAD HARMONIC on radar!'" }
    ],
    rescueCall: "Zokito: 'Assisting with extraction while nanobots rebuild your 313 Helix car!'",
    rescueDone: "Marcus Prime (313): '313 Helix car restored!'"
  };

  const WAKAN_CONFIG = {
    id: "wakan",
    radarUnit: "10 FATHOMS",
    radarLabel: "⚠ MAIN WAKAN SUB • ASSIST SUB ON CALL • DRILL PUMPS BELOW",
    interceptBtn: "Assist Sub",
    rescueBtn: "Sub Extract",
    formationOffsets: {
      solo: { primary: { dx: 0, dy: 0 } },
      assist: { primary: { dx: 0, dy: 0 }, heavy1: { dx: -32, dy: -36 } },
      surge: { primary: { dx: 0, dy: 0 }, heavy1: { dx: -32, dy: -36 } }
    },
    pilots: {
      primary: { id: "primary", short: "Main Sub", spriteKey: null, steerStep: 0.075, radio: "Wakan (Trench): 'Main submarine running solo—trench floor & drill pumps clear below.'" },
      fast: { id: "fast", short: "Assist Sub", spriteKey: "symbioteRig", steerStep: 0.095, radio: "Wakan (Trench): 'Assist submarine deployed for trench support!'" },
      heavy1: { id: "heavy1", short: "Assist Sub", spriteKey: "symbioteRig", steerStep: 0.072, radio: "Wakan (Trench): 'Assist sub backing up main submarine!'" },
      heavy2: { id: "heavy2", short: "Assist Sub", spriteKey: "symbioteRig", steerStep: 0.072, radio: "Wakan (Trench): 'Assist sub standing by!'" }
    },
    bosses: [
      { id: "wakan_boss_01", name: "SHELF WARDEN", pts: 1500, ore: 75, highThreat: false, intro: "Wakan (Trench): 'Wave 1/15 — SHELF WARDEN guarding the first drill pumps!'" },
      { id: "wakan_boss_15", name: "GRAND MARROW LEVIATHAN", pts: 9000, ore: 450, highThreat: true, intro: "Wakan (Trench): 'FINAL WAVE 15/15 — GRAND MARROW LEVIATHAN!'" }
    ],
    rescueCall: "Wakan (Trench): 'Assist sub extracting while nanobots repair the main submarine!'",
    rescueDone: "Wakan (Trench): 'Main submarine restored!'"
  };

  const FLEET_CONFIG = {
    id: "fleet",
    radarUnit: "10 CLICKS",
    radarLabel: "⚠ STAR FLEET • SOLO STARSHIP • ASSIST SHIP ON CALL • 3-SHIP TRINITY SURGE",
    interceptBtn: "Assist Ship",
    rescueBtn: "Fleet Rescue",
    formationOffsets: {
      solo: { primary: { dx: 0, dy: 0 } },
      assist: { primary: { dx: 0, dy: 0 }, fast: { dx: 48, dy: -16 } },
      surge: { primary: { dx: 0, dy: 0 }, fast: { dx: 52, dy: -14 }, heavy1: { dx: -52, dy: -14 } }
    },
    pilots: {
      primary: { id: "primary", short: "Main Ship", spriteKey: "aminaFlagship", steerStep: 0.075, radio: "Amina Zazzau: 'Solo starship active—call 1 assist ship or trigger 3-Ship Trinity Surge.'" },
      fast: { id: "fast", short: "Assist Ship", spriteKey: "zokitoStar", steerStep: 0.095, radio: "Zokito: 'Single assist starship joining in support!'" },
      heavy1: { id: "heavy1", short: "Trinity Wing", spriteKey: "xochitl", steerStep: 0.072, radio: "Xochitl: 'All 3 starships locked in for Trinity Surge!'" },
      heavy2: { id: "heavy2", short: "Trinity Wing", spriteKey: "xochitl", steerStep: 0.074, radio: "Xochitl: 'Trinity formation active!'" }
    },
    bosses: [
      { id: "chrono_lock", name: "CHRONO-LOCK", pts: 2500, ore: 120, highThreat: true, intro: "Amina Zazzau: 'CHRONO-LOCK on radar!'" },
      { id: "prism_ghost", name: "PRISM-GHOST", pts: 4500, ore: 220, highThreat: true, intro: "Zokito: 'PRISM-GHOST inbound!'" },
      { id: "dread_harmonic", name: "DREAD HARMONIC", pts: 7500, ore: 450, highThreat: true, intro: "Amina Zazzau: 'DREAD HARMONIC on radar!'" }
    ],
    rescueCall: "Amina Zazzau: 'Extracting while nanobots rebuild the starship!'",
    rescueDone: "Amina Zazzau: 'Starship restored!'"
  };

  const SECTOR_CONFIGS = {
    detroit: DETROIT_CONFIG,
    wakan: WAKAN_CONFIG,
    fleet: FLEET_CONFIG
  };

  const detroitRoadState = {
    currentLane: 1,
    lastSteerAt: 0,
    lastKineticToggleAt: 0,
    smoothCarX: null,
    holoAnnounced: false,
    stuckCountdownSince: 0
  };

  let lastDistanceTickAt = 0;
  let lastSalvoHeliHitAt = 0;

  function createSectorState(secId) {
    const initialRigs = secId === "wakan" ? getWakanRigsForWave(1) : 0;
    return {
      launchStartedAt: Date.now(),
      launchGraceUntil: secId === "detroit" ? Date.now() + CAMPAIGN_DEPTH.detroit.launchGraceMs : 0,
      boostUntil: 0,
      slowdownUntil: 0,
      speedBoostUntil: 0,
      orbMagnetUntil: 0,
      posRatio: 0.0,
      distanceMeters: 0,
      lastTickAt: 0,
      leadPilot: "primary",
      formationMode: "solo",
      perspective: "top-down",
      zoneIdx: 0,
      kineticShieldActive: false,
      kineticShieldUntil: 0,
      kineticCharge: 0,
      kineticAbsorbedHits: 0,
      lisaShieldActive: false,
      lisaShieldUntil: 0,
      ejectSprintUntil: 0,
      companionSurgeUntil: 0,
      trinitySolarUntil: 0,
      trinityStrikeApplied: false,
      weaponOverdriveUntil: 0,
      missileBarrageActive: false,
      solarWipeoutActive: false,
      vehicleRebuiltForNextWave: true,
      tractorBeamActive: false,
      tractorBeamUntil: 0,
      damagedCraftFallbackUntil: 0,
      fastInterceptUntil: 0,
      radarThreatAhead: false,
      lapNumber: 1,
      waveNumber: 1,
      waveStage: secId === "wakan" ? "rigs" : "patrol",
      rigsRequired: initialRigs,
      rigsDestroyed: 0,
      rigForceFieldActive: secId === "wakan",
      rigShieldHitsRemaining: 2,
      droidsClearedForWave: false,
      miniSubsActive: false,
      subBarrierCharge: 100,
      dedupeBottomEscort: true,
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
      bigBossReady: false,
      bossStageIdx: 0,
      bossesCleared: 0,
      rescuePhase: "idle",
      detonatedThisRun: false,
      gauntletFailed: false
    };
  }

  function loadGauntletState() {
    try {
      const raw = localStorage.getItem(GAUNTLET_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        enabled: Boolean(parsed.enabled),
        bestStreak: Number(parsed.bestStreak || 0),
        currentStreak: Number(parsed.currentStreak || 0)
      };
    } catch (e) {
      return { enabled: false, bestStreak: 0, currentStreak: 0 };
    }
  }

  function saveGauntletState(gState) {
    try {
      localStorage.setItem(GAUNTLET_STORAGE_KEY, JSON.stringify(gState));
    } catch (e) {}
  }

  const state = {
    activeSector: "detroit",
    gauntlet: loadGauntletState(),
    sectors: {
      detroit: createSectorState("detroit"),
      wakan: createSectorState("wakan"),
      fleet: createSectorState("fleet")
    },
    sprites: {},
    solarOverlayWired: false,
    matchedSurgeLabel: "3-Ship Surge",
    lastKnownShips: null,
    lastKnownTarget: null,
    lastHudSignature: ""
  };

  function clampSafeCraftY(canvasH, desiredY, spriteH) {
    const h = Math.max(140, Number(canvasH || 260));
    const halfH = Math.max(22, Number(spriteH || 54) * 0.5);
    const bottomPad = 22;
    const minY = Math.max(44, halfH + 12);
    const maxY = Math.max(minY, h - halfH - bottomPad);
    return Math.max(minY, Math.min(maxY, desiredY));
  }

  function getDefaultCraftY(secId, canvasH) {
    const h = Math.max(140, Number(canvasH || 260));
    if (secId === "wakan") return clampSafeCraftY(h, h * 0.54, 52);
    if (secId === "fleet") return clampSafeCraftY(h, h * 0.62, 56);
    return clampSafeCraftY(h, h * 0.63, 60);
  }

  function getBoostedCraftSize(baseW, baseH, minDim) {
    const floorDim = minDim || 52;
    return {
      w: Math.max(floorDim, Math.round((baseW || 44) * CRAFT_SCALE_BOOST)),
      h: Math.max(floorDim, Math.round((baseH || 44) * CRAFT_SCALE_BOOST))
    };
  }

  function getActiveCraftCountForSector(secId) {
    const st = state.sectors[secId];
    if (!st) return 1;
    const now = Date.now();
    if (st.formationMode === "solo") {
      st.fastInterceptUntil = 0;
      st.tractorBeamUntil = 0;
      if (secId === "fleet") {
        st.companionSurgeUntil = 0;
        st.trinitySolarUntil = 0;
        st.solarWipeoutActive = false;
      }
      return 1;
    }
    if (secId === "fleet") {
      if (st.solarWipeoutActive && now < st.trinitySolarUntil) return 3;
      if ((st.fastInterceptUntil || 0) > now) return 2;
      return 1;
    }
    if ((st.fastInterceptUntil || 0) > now || (st.tractorBeamUntil || 0) > now) {
      return 2;
    }
    return 1;
  }

  function installHostDuplicateRenderGuard(canvas) {
    if (!canvas || canvas._rflHostDedupeGuarded) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const origDrawImage = ctx.drawImage.bind(ctx);
    const origFillRect = ctx.fillRect.bind(ctx);
    const origStrokeRect = ctx.strokeRect.bind(ctx);
    const origStroke = ctx.stroke.bind(ctx);
    const origRect = ctx.rect.bind(ctx);
    let lastRectWasRoadBox = false;
    let lastRafStamp = -1;
    let frameCraftDraws = 0;
    const drawnCraftBoxes = [];

    function isCampaignManagedImage(img) {
      if (!img) return false;
      if (window.RFLCampaigns && window.RFLCampaigns.sprites) {
        if (Object.values(window.RFLCampaigns.sprites).indexOf(img) !== -1) return true;
      }
      if (Object.values(state.sprites || {}).indexOf(img) !== -1) return true;
      return false;
    }

    function resetFrameCraftTracker() {
      const nowStamp = Math.floor(performance.now() / 16);
      if (nowStamp !== lastRafStamp) {
        lastRafStamp = nowStamp;
        frameCraftDraws = 0;
        drawnCraftBoxes.length = 0;
      }
    }

    function isOverCraftCapOrDuplicate(sec, cx, cy, dw, dh) {
      resetFrameCraftTracker();
      const maxAllowed = getActiveCraftCountForSector(sec || state.activeSector || "detroit");
      if (frameCraftDraws >= maxAllowed) {
        return true;
      }
      const threshX = Math.max(34, dw * 0.85);
      const threshY = Math.max(34, dh * 0.85);
      for (let i = 0; i < drawnCraftBoxes.length; i++) {
        const b = drawnCraftBoxes[i];
        if (Math.abs(b.cx - cx) < threshX && Math.abs(b.cy - cy) < threshY) {
          return true;
        }
      }
      frameCraftDraws += 1;
      drawnCraftBoxes.push({ cx: cx, cy: cy });
      return false;
    }

    ctx.drawImage = function (img) {
      if (!isBrawlerActiveScreen()) {
        const dx = arguments.length >= 9 ? Number(arguments[5]) : Number(arguments[1] || 0);
        const dy = arguments.length >= 9 ? Number(arguments[6]) : Number(arguments[2] || 0);
        const dw = arguments.length >= 9 ? Number(arguments[7]) : Number(arguments[3] || (img && img.width) || 40);
        const dh = arguments.length >= 9 ? Number(arguments[8]) : Number(arguments[4] || (img && img.height) || 40);
        const cx = dx + dw * 0.5;
        const cy = dy + dh * 0.5;
        const ch = canvas.height || 260;
        const cw = canvas.width || 360;
        const sec = state.activeSector || detectSectorFromPageText();

        const inPlayerCraftZone =
          (sec === "fleet" && cy > ch * 0.34 && dw >= 18 && dh >= 18) ||
          (sec === "wakan" && cx < cw * 0.66 && dw >= 20 && dh >= 14) ||
          (sec === "detroit" && cy > ch * 0.34 && dw >= 20 && dh >= 20);

        if (inPlayerCraftZone) {
          if (!isCampaignManagedImage(img) && window.RFLCampaigns) {
            return;
          }
          if (isOverCraftCapOrDuplicate(sec, cx, cy, dw, dh)) {
            return;
          }
        }
      }
      return origDrawImage.apply(ctx, arguments);
    };

    ctx.rect = function (x, y, w, h) {
      lastRectWasRoadBox =
        state.activeSector === "detroit" &&
        !isBrawlerActiveScreen() &&
        Math.abs(w) >= 22 &&
        Math.abs(w) <= 135 &&
        Math.abs(h) >= 26 &&
        Math.abs(h) <= 145;
      return origRect(x, y, w, h);
    };

    ctx.stroke = function () {
      if (lastRectWasRoadBox) {
        lastRectWasRoadBox = false;
        ctx.beginPath();
        return;
      }
      return origStroke.apply(ctx, arguments);
    };

    ctx.strokeRect = function (x, y, w, h) {
      if (!isBrawlerActiveScreen()) {
        if (
          state.activeSector === "detroit" &&
          Math.abs(w) >= 22 &&
          Math.abs(w) <= 135 &&
          Math.abs(h) >= 26 &&
          Math.abs(h) <= 145
        ) {
          return;
        }
        if (state.activeSector === "wakan" && y > (canvas.height || 260) * 0.72 && Math.abs(w) >= 18 && Math.abs(h) >= 14) {
          return;
        }
      }
      return origStrokeRect(x, y, w, h);
    };

    ctx.fillRect = function (x, y, w, h) {
      if (!isBrawlerActiveScreen()) {
        if (
          state.activeSector === "detroit" &&
          Math.abs(w) >= 22 &&
          Math.abs(w) <= 135 &&
          Math.abs(h) >= 26 &&
          Math.abs(h) <= 145 &&
          ctx.globalAlpha < 0.7
        ) {
          return;
        }
        if (state.activeSector === "wakan" && y > (canvas.height || 260) * 0.72 && Math.abs(w) >= 18 && Math.abs(h) >= 14) {
          return;
        }
      }
      return origFillRect(x, y, w, h);
    };

    canvas._rflHostDedupeGuarded = true;
  }

  function getPrimaryCanvas() {
    const runnerCanvas = document.getElementById("runnerCanvas");
    if (runnerCanvas && runnerCanvas.width >= 180 && runnerCanvas.height >= 120 && isElementVisible(runnerCanvas)) {
      installHostDuplicateRenderGuard(runnerCanvas);
      return runnerCanvas;
    }

    const allCanvases = Array.from(document.querySelectorAll("canvas")).filter(function (c) {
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
    if (allCanvases.length === 0) return null;

    const scored = allCanvases.map(function (c) {
      let score = 0;
      let el = c.parentElement;
      for (let depth = 0; depth < 7 && el; depth++) {
        const txt = (el.innerText || "").toUpperCase();
        if (txt.indexOf("STEER LEFT") !== -1 || txt.indexOf("STEER RIGHT") !== -1) score += 60;
        if (txt.indexOf("BANK LEFT") !== -1 || txt.indexOf("BANK RIGHT") !== -1) score += 50;
        if (txt.indexOf("WOODWARD") !== -1 || txt.indexOf("FISHER FREEWAY") !== -1 || txt.indexOf("313") !== -1) score += 30;
        if (txt.indexOf("WAKAN") !== -1 || txt.indexOf("ORBITAL RELAY") !== -1) score += 25;
        el = el.parentElement;
      }
      return { canvas: c, score: score, area: c.width * c.height };
    });

    scored.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return b.area - a.area;
    });
    const chosen = scored[0].canvas;
    installHostDuplicateRenderGuard(chosen);
    return chosen;
  }

  function loadSpriteChain(filenames, forceBust) {
    const prefix = getRootPrefix();
    const list = Array.isArray(filenames) ? filenames : [filenames];
    const bust = forceBust ? SPRITE_RETRY_TAG : "";
    const candidates = [];

    list.forEach(function (fn) {
      candidates.push(prefix + fn + bust);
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
      if (forceBust || !state.sprites[key]) {
        state.sprites[key] = loadSpriteChain(SPRITE_FILES[key], Boolean(forceBust));
      }
    });
  }

  function drawOuroborosVehicleFromTweaks(ctx, kind, dir, x, y, width, height) {
    if (window.RFLSprites && typeof window.RFLSprites.drawOuroborosVehicle === "function") {
      if (window.RFLSprites.drawOuroborosVehicle(ctx, kind, dir, x, y, width, height)) return true;
    }
    const isTruck = String(kind || "").toLowerCase().indexOf("truck") !== -1;
    const d = String(dir || "front").toLowerCase();
    const key = isTruck
      ? (d === "rear" ? "ouroborosTruckRear" : d === "side" ? "ouroborosTruckSide" : "ouroborosTruckFront")
      : (d === "rear" ? "ouroborosCarRear" : d === "side" ? "ouroborosCarSide" : "ouroborosCarFront");
    const img = state.sprites[key];
    if (!ctx || !img || !img.complete || !(img.naturalWidth > 0)) return false;
    const baseW = width || (d === "side" ? (isTruck ? 82 : 76) : (isTruck ? 58 : 52));
    const baseH = height || (d === "side" ? (isTruck ? 54 : 46) : (isTruck ? 74 : 68));
    const sized = getBoostedCraftSize(baseW, baseH, 56);
    const safeY = clampSafeCraftY((ctx.canvas && ctx.canvas.height) || 260, y, sized.h);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, x - sized.w * 0.5, safeY - sized.h * 0.5, sized.w, sized.h);
    ctx.restore();
    return true;
  }

  function drawChronoLockFromTweaks(ctx, orientation, x, y, width, height) {
    if (window.RFLSprites && typeof window.RFLSprites.drawChronoLockShip === "function") {
      if (window.RFLSprites.drawChronoLockShip(ctx, orientation, x, y, width, height)) return true;
    }
    const isSide = String(orientation || "").toLowerCase() === "side";
    const img = state.sprites[isSide ? "chronolockShipSide" : "chronolockShipDown"];
    if (!ctx || !img || !img.complete || !(img.naturalWidth > 0)) return false;
    const sized = getBoostedCraftSize(width || (isSide ? 92 : 76), height || (isSide ? 58 : 88), 60);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, x - sized.w * 0.5, y - sized.h * 0.5, sized.w, sized.h);
    ctx.restore();
    return true;
  }

  function injectWalkieLine(text) {
    if (isBrawlerActiveScreen()) return;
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
        el.textContent = text;
        break;
      }
    }
  }

  function setFleetIntercomAndBanner(trinityText) {
    if (isBrawlerActiveScreen()) return;
    injectWalkieLine(trinityText);
    try {
      const candidates = document.querySelectorAll("div, p, span");
      for (let i = 0; i < candidates.length; i++) {
        const el = candidates[i];
        if (el.children.length === 0 && typeof el.textContent === "string") {
          const t = el.textContent;
          if (
            t.indexOf("3-SHIP COMPANION SURGE") !== -1 ||
            t.indexOf("COMPANION SURGE") !== -1 ||
            t.indexOf("SOS Relay & Intercom") !== -1 ||
            t.indexOf("Star Fleet SOS") !== -1
          ) {
            el.textContent = trinityText;
          }
        }
      }
    } catch (e) {}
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
      const rawW = localStorage.getItem(LEGACY_WALLET_KEY);
      const w = rawW ? JSON.parse(rawW) : {};
      w.hubPoints = Number(w.hubPoints || 0) + addPts;
      w.larimarOre = Number(w.larimarOre || 0) + addOre;
      w.legacyScore = Number(w.legacyScore || 0) + addLeg;
      localStorage.setItem(LEGACY_WALLET_KEY, JSON.stringify(w));

      const rawS = localStorage.getItem(SHARED_SAVE_KEY);
      const s = rawS ? JSON.parse(rawS) : {};
      s.hubPoints = w.hubPoints;
      s.larimarOre = w.larimarOre;
      s.points = w.legacyScore;
      localStorage.setItem(SHARED_SAVE_KEY, JSON.stringify(s));
    } catch (e) {}
  }

  function clearFleetSurgeState() {
    const fleetSt = state.sectors && state.sectors.fleet;
    if (fleetSt) {
      fleetSt.solarWipeoutActive = false;
      fleetSt.companionSurgeUntil = 0;
      fleetSt.trinitySolarUntil = 0;
      fleetSt.missileBarrageActive = false;
      if (fleetSt.formationMode === "surge") fleetSt.formationMode = "solo";
    }
  }

  function checkAndUnstickDetroitCountdown(now) {
    if (state.activeSector !== "detroit" || isBrawlerActiveScreen()) return;
    const objs = [window.gameState, window.state, window.nexusState, window.RFLState, window.game];
    let foundCountdownState = false;

    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (!o || typeof o !== "object") continue;
      if (typeof o.countdown === "number" && o.countdown > 0) {
        foundCountdownState = true;
        if (!detroitRoadState.stuckCountdownSince) detroitRoadState.stuckCountdownSince = now;
        if (now - detroitRoadState.stuckCountdownSince > 2200) {
          o.countdown = Math.max(0, o.countdown - 1);
          detroitRoadState.stuckCountdownSince = now - 1400;
          if (o.countdown === 0 && typeof o.running === "boolean") o.running = true;
          if (o.countdown === 0 && typeof o.paused === "boolean") o.paused = false;
        }
      }
      if (typeof o.startCountdown === "number" && o.startCountdown > 0) {
        foundCountdownState = true;
        if (!detroitRoadState.stuckCountdownSince) detroitRoadState.stuckCountdownSince = now;
        if (now - detroitRoadState.stuckCountdownSince > 2200) {
          o.startCountdown = Math.max(0, o.startCountdown - 1);
          detroitRoadState.stuckCountdownSince = now - 1400;
        }
      }
    }

    if (!foundCountdownState) {
      detroitRoadState.stuckCountdownSince = 0;
    }
  }

  function detectSectorFromPageText() {
    if (isBrawlerActiveScreen()) {
      clearFleetSurgeState();
      return null;
    }

    const runnerPortal = document.getElementById("portal-runner");
    const runnerCanvas = document.getElementById("runnerCanvas");
    if (runnerPortal && !runnerPortal.classList.contains("hidden") && runnerCanvas && isElementVisible(runnerCanvas)) {
      return "detroit";
    }

    if (typeof window.game === "object" && window.game && window.game.sector) {
      const gs = String(window.game.sector).toLowerCase();
      if (gs.indexOf("wakan") !== -1 || gs.indexOf("trench") !== -1) return "wakan";
      if (gs.indexOf("fleet") !== -1 || gs.indexOf("star") !== -1 || gs.indexOf("orbit") !== -1) return "fleet";
      if (gs.indexOf("detroit") !== -1 || gs.indexOf("313") !== -1 || gs.indexOf("woodward") !== -1) return "detroit";
    }

    const headers = document.querySelectorAll("h1, h2, h3, [class*='title'], [class*='header']");
    for (let i = 0; i < headers.length; i++) {
      const h = headers[i];
      if (!isElementVisible(h)) continue;
      const ht = (h.textContent || "").toUpperCase();
      if (ht.indexOf("ORBITAL RELAY STATION") !== -1 || ht.indexOf("CRIMSON STAR CLUSTER") !== -1 || ht.indexOf("VANGUARD FLEET") !== -1) return "fleet";
      if (ht.indexOf("WAKAN TRENCH") !== -1 || ht.indexOf("ABYSSAL DRILL") !== -1) return "wakan";
      if (ht.indexOf("WOODWARD AVENUE") !== -1 || ht.indexOf("DETROIT '313") !== -1 || ht.indexOf("FISHER FREEWAY") !== -1) return "detroit";
    }

    const bodyText = (document.body ? document.body.innerText || "" : "").toUpperCase();
    if (bodyText.indexOf("ORBITAL RELAY STATION") !== -1 || bodyText.indexOf("CRIMSON STAR CLUSTER") !== -1) return "fleet";
    if (bodyText.indexOf("WAKAN TRENCH") !== -1 || bodyText.indexOf("ABYSSAL DRILL") !== -1) return "wakan";
    if (bodyText.indexOf("WOODWARD AVENUE") !== -1 || bodyText.indexOf("FISHER FREEWAY") !== -1) return "detroit";
    return state.activeSector || null;
  }

  function getFormationOffsets(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    const cfg = SECTOR_CONFIGS[sec] || SECTOR_CONFIGS.detroit;
    const st = state.sectors[sec] || state.sectors.detroit;
    const now = Date.now();
    const craftCount = getActiveCraftCountForSector(sec);
    const mode =
      sec === "fleet" && st.solarWipeoutActive && now < st.trinitySolarUntil
        ? "surge"
        : craftCount > 1
          ? "assist"
          : "solo";
    return cfg.formationOffsets[mode] || cfg.formationOffsets.solo;
  }

  function getSectorState(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    const st = state.sectors[sec] || state.sectors.detroit;
    const now = Date.now();
    st.tractorBeamActive = st.tractorBeamUntil > now;
    st.missileBarrageActive = st.companionSurgeUntil > now;
    st.solarWipeoutActive = st.trinitySolarUntil > now;
    if (st.kineticShieldUntil <= now) st.kineticShieldActive = false;
    if (st.lisaShieldUntil && st.lisaShieldUntil <= now) st.lisaShieldActive = false;
    if (!st.solarWipeoutActive) st.trinityStrikeApplied = false;
    if (st.aerialManeuverUntil <= now) st.aerialManeuver = "idle";
    if (!st.missileBarrageActive && st.formationMode === "surge") st.formationMode = "solo";
    if (sec === "detroit") {
      syncLiveLapFromDom();
      st.perspective = "top-down";
    } else if (sec === "fleet") {
      st.perspective = "top-down";
    } else if (sec === "wakan") {
      st.perspective = "side-scroll";
    }
    return st;
  }

  function isDetroitGraceActive() {
    const st = state.sectors.detroit;
    if (!st) return false;
    return st.launchGraceUntil > Date.now();
  }

  function handleKineticShieldButton() {
    const st = state.sectors.detroit;
    if (!st) return;
    const now = Date.now();
    if (now - detroitRoadState.lastKineticToggleAt < 180) return;
    detroitRoadState.lastKineticToggleAt = now;
    detroitRoadState.stuckCountdownSince = 0;

    if (window.RFLCampaigns && typeof window.RFLCampaigns.activateKineticDome === "function") {
      window.RFLCampaigns.activateKineticDome(5500);
    }

    if ((st.kineticShieldActive && st.kineticCharge >= 40) || st.kineticCharge >= 100) {
      releaseKineticCounterBurst();
      return;
    }

    st.kineticShieldActive = true;
    st.kineticShieldUntil = now + 5500;
    st.lisaShieldActive = true;
    st.lisaShieldUntil = now + 6500;
    injectWalkieLine("🛡 KINETIC DOME RAISED (" + Math.round(st.kineticCharge) + "% Charge)! Absorbing incoming hits & knocking back raiders.");
    syncSectorHudBar("detroit");
  }

  function absorbIncomingKineticImpact(damageAbsorbed) {
    const st = state.sectors.detroit;
    if (!st) return false;
    const now = Date.now();
    if (st.launchGraceUntil > now) return true;

    if (st.lisaShieldActive && st.lisaShieldUntil > now && (!st.kineticShieldActive || st.kineticShieldUntil <= now)) {
      st.kineticCharge = Math.min(100, (st.kineticCharge || 0) + 15);
      syncSectorHudBar("detroit");
      return true;
    }

    if (!st.kineticShieldActive || st.kineticShieldUntil <= now) {
      st.kineticShieldActive = false;
      return false;
    }

    const gain = Math.max(18, Number(damageAbsorbed || 25));
    st.kineticCharge = Math.min(100, (st.kineticCharge || 0) + gain);
    st.kineticAbsorbedHits = (st.kineticAbsorbedHits || 0) + 1;

    if (st.kineticCharge >= 100) {
      st.weaponTier = Math.min(4, (st.weaponTier || 1) + 1);
    }
    syncSectorHudBar("detroit");
    return true;
  }

  function releaseKineticCounterBurst() {
    const st = state.sectors.detroit;
    if (!st) return;
    const charge = Math.max(40, st.kineticCharge || 100);
    if (charge >= 100) st.weaponTier = Math.min(4, (st.weaponTier || 1) + 1);
    st.kineticCharge = 0;
    st.kineticShieldActive = false;
    st.kineticShieldUntil = 0;
    st.weaponOverdriveUntil = Date.now() + 3200;

    const c = getPrimaryCanvas();
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 260;
    const originX = detroitRoadState.smoothCarX !== null ? detroitRoadState.smoothCarX : w * 0.5;
    const originY = getDefaultCraftY("detroit", h);

    if (window.RFLCampaigns && typeof window.RFLCampaigns.fireKineticMissilesAndProjectiles === "function") {
      window.RFLCampaigns.fireKineticMissilesAndProjectiles(originX, originY, w, h);
    }

    applyUnifiedBlastDamageAndKnockback(originX, 130, h, st, true);
    playMatriarchSurgeAudio(1.2);
    awardMarrowBonus(charge >= 100 ? 450 : 220, 20, 450);
    injectWalkieLine("🚀 KINETIC SHOCKWAVE & VOLLEY RELEASED!");
    syncSectorHudBar("detroit");
  }

  function syncLiveLapFromDom() {
    const st = state && state.sectors ? state.sectors.detroit : null;
    if (!st) return 1;
    const hudNodes = document.querySelectorAll("header, nav, [class*='hud'], [class*='status'], [class*='bar'], [id*='hud'], [id*='status']");
    for (let i = 0; i < hudNodes.length; i++) {
      const el = hudNodes[i];
      if (!el || el.children.length > 8) continue;
      const txt = el.textContent || "";
      const match = txt.match(/\bLap\s*[:#]?\s*(\d+)\s*(?:\/\s*\d+)?/i);
      if (match) {
        const parsed = parseInt(match[1], 10);
        if (parsed >= 1 && parsed <= CAMPAIGN_DEPTH.detroit.maxLaps && parsed > (st.lapNumber || 1)) {
          advanceDetroitLap(parsed);
        }
        break;
      }
    }
    return st.lapNumber || 1;
  }

  function isDetroitFreewayStage() {
    return false;
  }

  function getDetroitLaneCount() {
    return 3;
  }

  function getDetroitLaneX(canvas, laneIdx) {
    const w = (canvas && canvas.width) || 360;
    const count = getDetroitLaneCount();
    const margin = Math.max(36, Math.floor(w * 0.14));
    const usableW = Math.max(150, w - margin * 2);
    const clamped = Math.max(0, Math.min(count - 1, laneIdx));
    return margin + (usableW / (count - 1)) * clamped;
  }

  function syncDetroitCarPosition(targetX, laneIdx) {
    const objs = [window.gameState, window.state, window.nexusState, window.RFLState];
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (!o || typeof o !== "object") continue;
      if (typeof o.playerX === "number") o.playerX = targetX;
      if (typeof o.carX === "number") o.carX = targetX;
      if (typeof o.lane === "number") o.lane = laneIdx;
      if (o.player && typeof o.player.x === "number") o.player.x = targetX;
      if (o.car && typeof o.car.x === "number") o.car.x = targetX;
    }
    if (window.RFLCampaigns && window.RFLCampaigns.state) {
      window.RFLCampaigns.state.currentCarX = targetX;
      window.RFLCampaigns.state.detroitLaneIdx = laneIdx;
    }
  }

  function stepDetroitLane(dir) {
    const now = Date.now();
    if (now - detroitRoadState.lastSteerAt < 180) return;
    detroitRoadState.lastSteerAt = now;
    detroitRoadState.stuckCountdownSince = 0;

    const c = getPrimaryCanvas();
    if (!c) return;

    const step = dir < 0 ? -1 : dir > 0 ? 1 : 0;
    if (!step) return;

    const maxLane = getDetroitLaneCount() - 1;
    detroitRoadState.currentLane = Math.max(0, Math.min(maxLane, detroitRoadState.currentLane + step));
    const goalX = getDetroitLaneX(c, detroitRoadState.currentLane);
    if (detroitRoadState.smoothCarX === null) {
      detroitRoadState.smoothCarX = getDetroitLaneX(c, Math.floor(maxLane / 2));
    }
    syncDetroitCarPosition(goalX, detroitRoadState.currentLane);
    syncSectorHudBar("detroit");
  }

  function updateDetroitLaneGlide(canvas) {
    if (!canvas || state.activeSector !== "detroit") return null;
    const maxLane = getDetroitLaneCount() - 1;
    detroitRoadState.currentLane = Math.max(0, Math.min(maxLane, detroitRoadState.currentLane));
    const goalX = getDetroitLaneX(canvas, detroitRoadState.currentLane);
    if (detroitRoadState.smoothCarX === null) detroitRoadState.smoothCarX = goalX;
    detroitRoadState.smoothCarX += (goalX - detroitRoadState.smoothCarX) * 0.45;
    if (Math.abs(goalX - detroitRoadState.smoothCarX) < 0.75) {
      detroitRoadState.smoothCarX = goalX;
    }
    syncDetroitCarPosition(detroitRoadState.smoothCarX, detroitRoadState.currentLane);
    return detroitRoadState.smoothCarX;
  }

  function drawDetroitStreetLook(ctx, st, now) {
    if (!ctx || !ctx.canvas) return;
    const w = ctx.canvas.width || 360;
    const h = ctx.canvas.height || 260;
    const lap = (st && st.lapNumber) || 1;
    const isNeonLap = lap >= CAMPAIGN_DEPTH.detroit.neonShiftLap;
    const roadLeft = Math.max(20, Math.floor(w * 0.08));
    const roadRight = Math.min(w - 20, Math.ceil(w * 0.92));
    const roadW = Math.max(120, roadRight - roadLeft);

    ctx.save();

    const roadGrad = ctx.createLinearGradient(0, 0, 0, h);
    roadGrad.addColorStop(0, "#0b1120");
    roadGrad.addColorStop(0.5, "#151f32");
    roadGrad.addColorStop(1, "#0d1526");
    ctx.fillStyle = roadGrad;
    ctx.fillRect(roadLeft, 0, roadW, h);

    ctx.strokeStyle = isNeonLap ? "rgba(250, 204, 21, 0.08)" : "rgba(56, 189, 248, 0.07)";
    ctx.lineWidth = 1;
    const gridSpacing = 28;
    const scrollOffset = (now * 0.14) % gridSpacing;
    for (let gy = scrollOffset; gy < h; gy += gridSpacing) {
      ctx.beginPath();
      ctx.moveTo(roadLeft + 4, gy);
      ctx.lineTo(roadRight - 4, gy);
      ctx.stroke();
    }

    const curbColor = isNeonLap ? "rgba(250, 204, 21, 0.72)" : "rgba(56, 189, 248, 0.72)";
    ctx.strokeStyle = curbColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(roadLeft, 0);
    ctx.lineTo(roadLeft, h);
    ctx.moveTo(roadRight, 0);
    ctx.lineTo(roadRight, h);
    ctx.stroke();

    const laneCount = getDetroitLaneCount();
    const dashLen = 18;
    const gapLen = 16;
    const period = dashLen + gapLen;
    const dashShift = (now * 0.24) % period;

    for (let i = 1; i < laneCount; i++) {
      const dividerX = roadLeft + (roadW / laneCount) * i;
      ctx.strokeStyle = isNeonLap ? "rgba(253, 224, 71, 0.65)" : "rgba(226, 232, 240, 0.55)";
      ctx.lineWidth = 2;
      ctx.setLineDash([dashLen, gapLen]);
      ctx.lineDashOffset = -dashShift;
      ctx.beginPath();
      ctx.moveTo(dividerX, 0);
      ctx.lineTo(dividerX, h);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    ctx.restore();
  }

  function stepDetroitMilesAndMilestones(now) {
    const st = state.sectors.detroit;
    if (!st) return;
    if (!lastDistanceTickAt) lastDistanceTickAt = now;
    const dt = now - lastDistanceTickAt;
    if (dt < 250) return;
    lastDistanceTickAt = now;

    const isSlowed = (st.slowdownUntil || 0) > now;
    const isBoosted = (st.speedBoostUntil || 0) > now || st.boostUntil > now;
    let milesPerSec = 1.7;
    if (isSlowed) milesPerSec *= 0.45;
    else if (isBoosted) milesPerSec *= 1.45;

    st.distanceMeters = (st.distanceMeters || 0) + (dt / 1000) * milesPerSec;

    if (
      !detroitRoadState.holoAnnounced &&
      (st.distanceMeters >= CAMPAIGN_DEPTH.detroit.holoUnlockMiles || st.orbs.total >= CAMPAIGN_DEPTH.detroit.holoUnlockOrbs)
    ) {
      detroitRoadState.holoAnnounced = true;
      st.fastInterceptUntil = Math.max(st.fastInterceptUntil, now + 6000);
    }
  }

  function advanceDetroitLap(targetLap) {
    const st = state.sectors.detroit;
    if (!st) return 1;
    const prevLap = st.lapNumber || 1;
    const nextLap =
      typeof targetLap === "number"
        ? Math.max(1, Math.min(CAMPAIGN_DEPTH.detroit.maxLaps, targetLap))
        : Math.min(CAMPAIGN_DEPTH.detroit.maxLaps, prevLap + 1);
    st.lapNumber = nextLap;
    st.perspective = "top-down";
    syncSectorHudBar("detroit");
    syncWithVanguardCampaigns();
    return st.lapNumber;
  }

  function recordGridOrb(colorKey, count) {
    const st = state.sectors.detroit;
    if (!st) return;
    const validKeys = ["yellow", "lightBlue", "gold", "larimarViolet"];
    const key = validKeys.indexOf(colorKey) !== -1 ? colorKey : "yellow";
    const info = ORB_VALUES[key];
    const amt = Math.max(1, Number(count || 1));
    const now = Date.now();

    st.orbs[key] = (st.orbs[key] || 0) + amt;
    st.orbs.total += amt;
    st.orbs.upgradeMeter += info.charge * amt;

    if (key === "yellow") {
      st.slowdownUntil = 0;
      st.speedBoostUntil = Math.max(st.speedBoostUntil || 0, now + 3500);
    } else if (key === "lightBlue") {
      st.fastInterceptUntil = Math.max(st.fastInterceptUntil, now + 4500);
      st.kineticCharge = Math.min(100, (st.kineticCharge || 0) + 18 * amt);
    } else if (key === "gold") {
      st.orbMagnetUntil = Math.max(st.orbMagnetUntil || 0, now + 4500);
      st.carTier = Math.min(6, (st.carTier || 1) + 1);
    } else if (key === "larimarViolet") {
      st.lisaShieldActive = true;
      st.lisaShieldUntil = Math.max(st.lisaShieldUntil || 0, now + 8000);
      st.kineticShieldActive = true;
      st.kineticShieldUntil = Math.max(st.kineticShieldUntil || 0, now + 5000);
      st.weaponOverdriveUntil = Math.max(st.weaponOverdriveUntil || 0, now + 4500);
      if (window.RFLCampaigns && typeof window.RFLCampaigns.activateKineticDome === "function") {
        window.RFLCampaigns.activateKineticDome(5000);
      }
    }

    awardMarrowBonus(info.pts * amt, info.ore * amt, info.pts * amt);
    syncSectorHudBar("detroit");
  }

  function clearSyndicateHelicopter() {
    const st = state.sectors.detroit;
    const cfg = SECTOR_CONFIGS.detroit;
    if (!st || !cfg) return;
    st.helicoptersCleared = Math.min(st.helicoptersRequired, (st.helicoptersCleared || 0) + 1);
    st.helicopterActive = st.helicoptersCleared < st.helicoptersRequired;
    awardMarrowBonus(350, 18, 350);
    syncSectorHudBar("detroit");
  }

  function advanceWakanZone() {
    const st = state.sectors.wakan;
    if (!st) return CAMPAIGN_DEPTH.wakan.zones[0];
    const nextWave = (st.waveNumber || 1) >= CAMPAIGN_DEPTH.wakan.maxWaves ? 1 : (st.waveNumber || 1) + 1;
    const z = syncWakanWaveState(st, nextWave);
    syncSectorHudBar("wakan");
    syncWithVanguardCampaigns();
    return z;
  }

  function recordWakanRigDestroyed(count) {
    const st = state.sectors.wakan;
    if (!st) return;
    st.rigsDestroyed = Math.min(st.rigsRequired, (st.rigsDestroyed || 0) + Number(count || 1));
    awardMarrowBonus(150, 15, 150);
    syncSectorHudBar("wakan");
  }

  let surgeAudioCtx = null;
  let surgeNoiseBuffer = null;
  const surgeSparks = [];
  let lastSurgeDamageAt = 0;

  function triggerFleetAerialManeuver(maneuverName) {
    if (isBrawlerActiveScreen()) return;
    const st = state.sectors.fleet;
    if (!st) return;
    st.aerialManeuver = maneuverName || "spiral_flank";
    st.aerialManeuverUntil = Date.now() + 2600;
    st.fastInterceptUntil = Math.max(st.fastInterceptUntil || 0, Date.now() + 4500);
    st.formationMode = "assist";
    awardMarrowBonus(250, 12, 250);
    syncSectorHudBar("fleet");
  }

  function executeWomenTrinityImpact(st) {
    if (!st || st.trinityStrikeApplied || isBrawlerActiveScreen()) return;
    st.trinityStrikeApplied = true;
    const activeCanvas = getPrimaryCanvas();
    const w = (activeCanvas && activeCanvas.width) || 360;
    const h = (activeCanvas && activeCanvas.height) || 260;
    const anchor = resolveMiddleShipAnchor(null, w, h);
    spawnSurgeSparks(anchor.x, anchor.y - 28, 22);
    applyUnifiedBlastDamageAndKnockback(anchor.x, 96, h, st, false);
  }

  function playMatriarchSurgeAudio(durationSec) {
    if (isBrawlerActiveScreen()) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!surgeAudioCtx) surgeAudioCtx = new AC();
      if (surgeAudioCtx.state === "suspended") surgeAudioCtx.resume().catch(function () {});
      if (!surgeNoiseBuffer) {
        const len = Math.floor(surgeAudioCtx.sampleRate * 2.2);
        surgeNoiseBuffer = surgeAudioCtx.createBuffer(1, len, surgeAudioCtx.sampleRate);
        const ch = surgeNoiseBuffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99765 * b0 + w * 0.099046;
          b1 = 0.96300 * b1 + w * 0.2965164;
          b2 = 0.57000 * b2 + w * 1.0526913;
          ch[i] = (b0 + b1 + b2 + w * 0.1848) * 0.2;
        }
      }

      const t0 = surgeAudioCtx.currentTime;
      const dur = Math.max(0.5, Number(durationSec || 2.8));
      const noise = surgeAudioCtx.createBufferSource();
      noise.buffer = surgeNoiseBuffer;
      noise.loop = true;

      const bandpass = surgeAudioCtx.createBiquadFilter();
      bandpass.type = "bandpass";
      bandpass.Q.setValueAtTime(2.4, t0);
      bandpass.frequency.setValueAtTime(150, t0);
      bandpass.frequency.exponentialRampToValueAtTime(860, t0 + dur * 0.35);
      bandpass.frequency.exponentialRampToValueAtTime(210, t0 + dur);

      const nGain = surgeAudioCtx.createGain();
      nGain.gain.setValueAtTime(0.001, t0);
      nGain.gain.linearRampToValueAtTime(0.34, t0 + dur * 0.22);
      nGain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);

      noise.connect(bandpass);
      bandpass.connect(nGain);
      nGain.connect(surgeAudioCtx.destination);
      noise.start(t0);
      noise.stop(t0 + dur + 0.05);
    } catch (e) {}
  }

  function spawnSurgeSparks(x, y, count) {
    const colors = ["#fef08a", "#fbbf24", "#f97316", "#38bdf8", "#f472b6"];
    const total = count || 16;
    for (let i = 0; i < total; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.6 + Math.random() * 5.2;
      surgeSparks.push({
        x: x, y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.4,
        life: 1,
        decay: 0.032 + Math.random() * 0.035,
        size: 2.5 + Math.random() * 3.5,
        color: colors[i % colors.length]
      });
    }
  }

  function drawAndStepSurgeSparks(ctx) {
    if (!ctx || surgeSparks.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = surgeSparks.length - 1; i >= 0; i--) {
      const p = surgeSparks[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15;
      p.life -= p.decay;
      if (p.life <= 0) {
        surgeSparks.splice(i, 1);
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

  function applyUnifiedBlastDamageAndKnockback(centerX, beamHalfWidth, canvasHeight, st, knockbackOnly) {
    const pools = [];
    const seenArrays = new Set();
    const objs = [window.gameState, window.state, window.nexusState, window.RFLState, window];
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (!o || typeof o !== "object") continue;
      for (const key of ["enemies", "raiders", "hostiles", "fleetEnemies", "miniStarships", "bosses", "targets"]) {
        const arr = o[key];
        if (Array.isArray(arr) && !seenArrays.has(arr)) {
          seenArrays.add(arr);
          pools.push(arr);
        }
      }
    }

    let hitAny = false;
    for (let p = 0; p < pools.length; p++) {
      const arr = pools[p];
      for (let i = arr.length - 1; i >= 0; i--) {
        const e = arr[i];
        if (!e || typeof e !== "object") continue;
        if (e.alive === false || e.destroyed === true) {
          arr.splice(i, 1);
          continue;
        }
        const ex = typeof e.x === "number" ? e.x : typeof e.cx === "number" ? e.cx : null;
        const ey = typeof e.y === "number" ? e.y : typeof e.cy === "number" ? e.cy : null;
        if (ex === null || ey === null) continue;

        const rad = (e.r || e.radius || e.w || e.width || 24) * 0.5;
        if (Math.abs(ex - centerX) <= beamHalfWidth + rad && ey <= canvasHeight * 0.88) {
          hitAny = true;
          spawnSurgeSparks(ex, ey, 14);
          if (typeof e.y === "number") e.y = Math.max(-40, e.y - 95);
          if (typeof e.cy === "number") e.cy = Math.max(-40, e.cy - 95);
          if (typeof e.vy === "number") e.vy = Math.min(e.vy, -3.5);

          if (!knockbackOnly) {
            const isBoss = Boolean(e.isBoss || /boss|tank|war rig|leviathan|chrono/i.test(String(e.id || e.name || e.kind || "")));
            if (typeof e.hp === "number") {
              const maxHp = Number(e.maxHp || e.hp || 100);
              const dmg = isBoss ? Math.max(25, Math.round(maxHp * 0.14)) : 9999;
              e.hp -= dmg;
              if (e.hp <= 0) {
                e.hp = 0;
                e.alive = false;
                e.destroyed = true;
                arr.splice(i, 1);
              }
            } else if (!isBoss) {
              e.alive = false;
              e.destroyed = true;
              arr.splice(i, 1);
            }
          }
        }
      }
    }

    if (hitAny && st) {
      st.miniStarshipsCleared = Math.min(st.miniStarshipsRequired, st.miniStarshipsCleared + 1);
    }
  }

  function resolveMiddleShipAnchor(fleetShips, canvasW, canvasH) {
    const bankPx = (window.RFLCampaigns && window.RFLCampaigns.state && typeof window.RFLCampaigns.state.fleetBankOffsetPx === "number")
      ? window.RFLCampaigns.state.fleetBankOffsetPx
      : 0;
    const fallbackX = Math.max(36, Math.min(canvasW - 36, canvasW * 0.5 + bankPx));
    const fallbackY = getDefaultCraftY(state.activeSector || "fleet", canvasH);

    if (Array.isArray(fleetShips) && fleetShips.length > 0) {
      const valid = fleetShips.filter(function (s) {
        return s && typeof s.x === "number" && typeof s.y === "number";
      });
      if (valid.length > 0) {
        const sorted = valid.slice().sort(function (a, b) { return a.x - b.x; });
        const mid = sorted[Math.floor(sorted.length / 2)];
        return { x: mid.x, y: clampSafeCraftY(canvasH, mid.y, 56), ships: sorted };
      }
    }

    if (state.lastKnownShips && state.lastKnownShips.length > 0) {
      const sorted = state.lastKnownShips.slice().sort(function (a, b) { return a.x - b.x; });
      const mid = sorted[Math.floor(sorted.length / 2)];
      return { x: mid.x, y: clampSafeCraftY(canvasH, mid.y, 56), ships: sorted };
    }

    return {
      x: fallbackX,
      y: fallbackY,
      ships: [{ x: fallbackX, y: fallbackY }]
    };
  }

  function drawRotatedSpaceSprite(ctx, img, x, y, w, h, vy, isSideScroll) {
    if (!ctx || !img) return;
    const sized = getBoostedCraftSize(w, h, 54);
    const safeY = clampSafeCraftY((ctx.canvas && ctx.canvas.height) || 260, y + sized.h * 0.5, sized.h) - sized.h * 0.5;
    ctx.save();
    ctx.translate(x + sized.w * 0.5, safeY + sized.h * 0.5);
    if (isSideScroll) {
      const tilt = Math.max(-0.24, Math.min(0.24, (vy || 0) * 0.04));
      ctx.rotate(Math.PI / 2 + tilt);
    }
    ctx.drawImage(img, -sized.w * 0.5, -sized.h * 0.5, sized.w, sized.h);
    ctx.restore();
  }

  function drawStraightVerticalHelixBeam(ctx, x, yBottom, yTop, now, pulse) {
    const steps = 28;
    const amp = (13 + Math.sin(now * 0.03) * 2.5) * pulse;
    const phase = now * 0.02;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    ctx.strokeStyle = "rgba(251, 146, 60, 0.35)";
    ctx.lineWidth = 18 * pulse;
    ctx.beginPath();
    ctx.moveTo(x, yBottom);
    ctx.lineTo(x, yTop);
    ctx.stroke();

    ctx.strokeStyle = "rgba(254, 240, 138, 0.98)";
    ctx.lineWidth = 8 * pulse;
    ctx.beginPath();
    ctx.moveTo(x, yBottom);
    ctx.lineTo(x, yTop);
    ctx.stroke();

    [-1, 1].forEach(function (strand) {
      ctx.strokeStyle = strand > 0 ? "rgba(56, 189, 248, 0.96)" : "rgba(244, 114, 182, 0.96)";
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const py = yBottom + (yTop - yBottom) * t;
        const px = x + Math.sin(t * Math.PI * 6 + phase) * amp * strand;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    });

    const flareR = 16 * pulse;
    const noseGrad = ctx.createRadialGradient(x, yBottom, 2, x, yBottom, flareR);
    noseGrad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    noseGrad.addColorStop(0.5, "rgba(250, 204, 21, 0.65)");
    noseGrad.addColorStop(1, "rgba(250, 204, 21, 0)");
    ctx.fillStyle = noseGrad;
    ctx.beginPath();
    ctx.arc(x, yBottom, flareR, 0, Math.PI * 2);
    ctx.fill();

    const hitGrad = ctx.createRadialGradient(x, yTop + 14, 2, x, yTop + 14, flareR * 1.35);
    hitGrad.addColorStop(0, "rgba(254, 240, 138, 0.95)");
    hitGrad.addColorStop(0.5, "rgba(251, 146, 60, 0.65)");
    hitGrad.addColorStop(1, "rgba(239, 68, 68, 0)");
    ctx.fillStyle = hitGrad;
    ctx.beginPath();
    ctx.arc(x, yTop + 14, flareR * 1.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawFleetMatriarchSolar(ctx, fleetShips, targetPos, now) {
    if (!ctx) return;
    if (isBrawlerActiveScreen() || state.activeSector !== "fleet") {
      clearFleetSurgeState();
      return;
    }

    const ts = now || Date.now();
    const st = getSectorState("fleet");

    if (!st || !st.solarWipeoutActive || ts >= st.trinitySolarUntil) {
      if (st) st.solarWipeoutActive = false;
      drawAndStepSurgeSparks(ctx);
      return;
    }

    if (Array.isArray(fleetShips) && fleetShips.length > 0) state.lastKnownShips = fleetShips;
    if (targetPos && typeof targetPos.x === "number") state.lastKnownTarget = targetPos;

    if (ts % 260 < 40) {
      setFleetIntercomAndBanner(
        "✦ 3-SHIP SURGE ACTIVE! Wingmen & beam locked to live flagship position!"
      );
    }

    const pulse = 0.90 + 0.24 * Math.sin(ts * 0.025);
    const canvasW = (ctx.canvas && ctx.canvas.width) || 360;
    const canvasH = (ctx.canvas && ctx.canvas.height) || 260;

    const anchor = resolveMiddleShipAnchor(fleetShips, canvasW, canvasH);
    const beamX = Math.max(28, Math.min(canvasW - 28, anchor.x));
    const yBottom = Math.max(48, Math.min(canvasH - 36, anchor.y - 18));
    const yTop = 16;

    drawStraightVerticalHelixBeam(ctx, beamX, yBottom, yTop, ts, pulse);

    if (ts - lastSurgeDamageAt > 110) {
      lastSurgeDamageAt = ts;
      applyUnifiedBlastDamageAndKnockback(beamX, 46, canvasH, st, false);
      spawnSurgeSparks(beamX, yTop + 18, 9);
    }

    drawAndStepSurgeSparks(ctx);
  }

  function upgradeSectorWeapons(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    const st = state.sectors[sec];
    if (!st) return;

    const currentTier = Number(st.weaponTier || 1);
    const nextTier = Math.min(4, currentTier + 1);
    const stage = WEAPON_STAGES[nextTier] || WEAPON_STAGES[4];

    if (nextTier === currentTier) {
      st.weaponOverdriveUntil = Date.now() + 5000;
      injectWalkieLine("🔥 WEAPONS MAXED (" + stage.name + ")! Overdrive burst active for 5s!");
      syncSectorHudBar(sec);
      return;
    }

    st.weaponTier = nextTier;
    st.weaponOverdriveUntil = Date.now() + 4000;
    awardMarrowBonus(200 * nextTier, 10 * nextTier, 200 * nextTier);
    injectWalkieLine("🔫 WEAPON UPGRADED -> " + stage.name + " (" + stage.streams + " beams • Rapid cooldown " + stage.fireRateMs + "ms) in " + sec.toUpperCase() + "!");
    syncSectorHudBar(sec);
  }

  function toggleDogfightFormation(sectorId) {
    const sec = sectorId || state.activeSector || "fleet";
    const st = state.sectors[sec];
    if (!st) return;
    st.formationMode = "solo";
    st.fastInterceptUntil = 0;
    st.companionSurgeUntil = 0;
    st.trinitySolarUntil = 0;
    st.solarWipeoutActive = false;
    if (window.RFLCampaigns && window.RFLCampaigns.state) {
      window.RFLCampaigns.state.assistUntil = 0;
      window.RFLCampaigns.state.fleetTrinitySurge = false;
    }
    syncSectorHudBar(sec);
    syncWithVanguardCampaigns();
  }

  function triggerCompanionSurge(sectorId) {
    if (isBrawlerActiveScreen()) {
      clearFleetSurgeState();
      return;
    }
    const detected = detectSectorFromPageText();
    const sec = sectorId || (detected === "fleet" ? "fleet" : state.activeSector) || "fleet";
    const st = state.sectors[sec];
    if (!st) return;

    if (state.gauntlet.enabled) {
      injectWalkieLine("⚔ WEEKEND GAUNTLET ACTIVE: Squad surge disabled—fight solo!");
      return;
    }

    ensureSpritesLoaded();
    const now = Date.now();
    const surgeMs = 3800;
    st.formationMode = "surge";
    st.companionSurgeUntil = now + surgeMs;
    st.trinitySolarUntil = now + surgeMs;
    st.weaponOverdriveUntil = now + surgeMs;
    st.missileBarrageActive = true;
    st.solarWipeoutActive = true;
    st.trinityStrikeApplied = false;
    lastSurgeDamageAt = 0;

    if (window.RFLCampaigns) {
      if (typeof window.RFLCampaigns.triggerWomenTrinitySurge === "function") {
        window.RFLCampaigns.triggerWomenTrinitySurge(surgeMs);
      } else if (window.RFLCampaigns.state) {
        window.RFLCampaigns.state.trinityBeamIsSurge = true;
        window.RFLCampaigns.state.trinityBeamUntil = now + surgeMs;
        window.RFLCampaigns.state.lastFleetHitAt = 0;
      }
    }

    playMatriarchSurgeAudio(surgeMs / 1000);

    if (sec === "fleet") {
      state.activeSector = "fleet";
      executeWomenTrinityImpact(st);
      setFleetIntercomAndBanner(
        "✦ 3-SHIP SURGE ACTIVE! Wingmen & beam locked to live flagship position!"
      );
    }

    awardMarrowBonus(400, 20, 400);
    syncSectorHudBar(sec);
    syncWithVanguardCampaigns();
  }

  function drawUpgradedWeaponSalvos(ctx, secId, now) {
    if (!ctx || isBrawlerActiveScreen()) return;
    const st = getSectorState(secId);
    if (!st) return;
    const tier = Math.max(1, Math.min(4, Number(st.weaponTier || 1)));
    const stage = WEAPON_STAGES[tier] || WEAPON_STAGES[1];
    const overdrive = st.weaponOverdriveUntil > now || (secId === "fleet" && st.solarWipeoutActive);

    if (tier <= 1 && !overdrive) return;

    const canvasW = (ctx.canvas && ctx.canvas.width) || 360;
    const canvasH = (ctx.canvas && ctx.canvas.height) || 260;
    const anchor = resolveMiddleShipAnchor(null, canvasW, canvasH);
    const originX = secId === "detroit" && detroitRoadState.smoothCarX !== null ? detroitRoadState.smoothCarX : anchor.x;
    const originY = clampSafeCraftY(canvasH, anchor.y - 16, 28);
    const streamCount = overdrive ? Math.max(stage.streams, 3) : stage.streams;
    const spread = overdrive ? Math.max(stage.spread, 28) : stage.spread;
    const travel = (now % stage.fireRateMs) / stage.fireRateMs;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = overdrive ? "#fef08a" : stage.color;
    ctx.lineWidth = overdrive ? 3.5 : 2.5;

    for (let i = 0; i < streamCount; i++) {
      const ratio = streamCount === 1 ? 0 : i / (streamCount - 1) - 0.5;
      const startX = originX + ratio * spread * 0.6;
      const endX = originX + ratio * spread * 2.2;
      const yStart = originY - travel * 110;
      ctx.beginPath();
      ctx.moveTo(startX, yStart);
      ctx.lineTo(endX, yStart - 22);
      ctx.stroke();

      if (secId === "detroit" && now - lastSalvoHeliHitAt > 600) {
        lastSalvoHeliHitAt = now;
        spawnSurgeSparks(endX, yStart - 22, 5);
      }
    }
    ctx.restore();
  }

  function renderCampaignOverlay(ctx, opts) {
    if (!ctx || isBrawlerActiveScreen() || !window.RFLCampaigns || typeof window.RFLCampaigns.updateAndRender !== "function") return;
    if (ctx.canvas) installHostDuplicateRenderGuard(ctx.canvas);
    const sec = state.activeSector || "detroit";
    const st = getSectorState(sec);
    const o = opts || {};
    const h = (ctx.canvas && ctx.canvas.height) || 260;
    const carX = sec === "detroit" ? updateDetroitLaneGlide(ctx.canvas) : null;
    const carY = getDefaultCraftY(sec, h);
    const craftCount = getActiveCraftCountForSector(sec);
    const boostedSize = getBoostedCraftSize(44, 44, 56);

    window.RFLCampaigns.updateAndRender(ctx, {
      sector: o.sector || sec,
      lap: typeof o.lap === "number" ? o.lap : st.lapNumber || 1,
      cycle: typeof o.cycle === "number" ? o.cycle : (st.bossStageIdx || 0) + 1,
      wave: typeof o.wave === "number" ? o.wave : st.waveNumber || 1,
      isFreeway: false,
      laneCount: 3,
      craftCount: craftCount,
      assistActive: craftCount > 1,
      trinitySurgeActive: sec === "fleet" && Boolean(st.solarWipeoutActive && Date.now() < st.trinitySolarUntil),
      safeBottomY: h - 22,
      spriteScale: CRAFT_SCALE_BOOST,
      playerRect: o.playerRect || (typeof carX === "number" ? { x: carX - boostedSize.w * 0.5, y: carY - boostedSize.h * 0.5, w: boostedSize.w, h: boostedSize.h } : null),
      shipPositions: o.shipPositions || state.lastKnownShips || null
    });
  }

  function drawOverlayForContext(ctx) {
    if (!ctx || !ctx.canvas) return;
    if (isBrawlerActiveScreen()) {
      clearFleetSurgeState();
      return;
    }

    const now = Date.now();
    const activeSec = state.activeSector || "detroit";
    const detroitSt = getSectorState("detroit");
    const fleetSt = getSectorState("fleet");

    if (activeSec === "detroit") {
      syncLiveLapFromDom();
      stepDetroitMilesAndMilestones(now);
      updateDetroitLaneGlide(ctx.canvas);
      checkAndUnstickDetroitCountdown(now);
      drawDetroitStreetLook(ctx, detroitSt, now);
    }

    if (activeSec === "fleet") {
      drawFleetMatriarchSolar(ctx, null, null, now);
    }
    drawUpgradedWeaponSalvos(ctx, activeSec || (fleetSt && fleetSt.solarWipeoutActive ? "fleet" : "detroit"), now);
  }

  function getOrCreateTweaksOverlayCanvas(primaryCanvas) {
    if (!primaryCanvas || !primaryCanvas.parentElement) return null;
    const parent = primaryCanvas.parentElement;
    if (getComputedStyle(parent).position === "static") {
      parent.style.position = "relative";
    }
    let overlay = document.getElementById("rfl-tweaks-fx-overlay");
    if (!overlay) {
      overlay = document.createElement("canvas");
      overlay.id = "rfl-tweaks-fx-overlay";
    }
    if (overlay.parentElement !== parent) {
      parent.appendChild(overlay);
    }
    overlay.style.cssText =
      "position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:24;";
    if (overlay.width !== primaryCanvas.width) overlay.width = primaryCanvas.width;
    if (overlay.height !== primaryCanvas.height) overlay.height = primaryCanvas.height;
    return overlay;
  }

  function renderActiveCanvasOverlays() {
    try {
      const c = getPrimaryCanvas();
      if (!c) return;
      const overlay = getOrCreateTweaksOverlayCanvas(c);
      const octx = overlay ? overlay.getContext("2d") : null;
      if (octx) {
        octx.clearRect(0, 0, overlay.width, overlay.height);
        drawOverlayForContext(octx);
      }
    } catch (e) {}
  }

  function startAutoSolarCanvasHook() {
    if (state.solarOverlayWired) return;
    state.solarOverlayWired = true;

    function tickOverlay() {
      renderActiveCanvasOverlays();
      window.requestAnimationFrame(tickOverlay);
    }
    window.requestAnimationFrame(tickOverlay);
  }

  function isSurgeButtonLabel(rawText) {
    const label = String(rawText || "").replace(/\s+/g, " ").trim();
    const upper = label.toUpperCase();
    if (!upper) return false;
    return (
      upper.indexOf("3-SHIP") !== -1 ||
      upper.indexOf("SURGE") !== -1 ||
      upper.indexOf("TRINITY") !== -1 ||
      upper.indexOf("MATRIARCH") !== -1 ||
      upper.indexOf("SISTER") !== -1 ||
      upper.indexOf("WOMEN") !== -1
    );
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
            const interceptHandler = function (ev) {
              if (isBrawlerActiveScreen()) return;
              const currentLabel = (btn.textContent || "").replace(/\s+/g, " ").trim();
              if (currentLabel) state.matchedSurgeLabel = currentLabel;
              const sec = detectSectorFromPageText();
              if (sec === "fleet" || currentLabel.toUpperCase().indexOf("3-SHIP") !== -1) {
                ev.stopImmediatePropagation();
                ev.preventDefault();
                triggerCompanionSurge("fleet");
              }
            };
            btn.addEventListener("pointerdown", interceptHandler, true);
            btn.addEventListener("click", interceptHandler, true);
          }
        }
      }
    } catch (e) {}
  }

  function installHostFunctionWrappers() {
    if (typeof window.triggerFleetCompanionSurge === "function" && !window.triggerFleetCompanionSurge._rflWrapped) {
      const origSurge = window.triggerFleetCompanionSurge;
      window.triggerFleetCompanionSurge = function () {
        const res = origSurge.apply(this, arguments);
        triggerCompanionSurge("fleet");
        return res;
      };
      window.triggerFleetCompanionSurge._rflWrapped = true;
    }

    if (typeof window.moveSpaceShip === "function" && !window.moveSpaceShip._rflWrapped) {
      const origMoveShip = window.moveSpaceShip;
      window.moveSpaceShip = function (dir) {
        const res = origMoveShip.apply(this, arguments);
        const c = document.getElementById("spaceCanvas") || getPrimaryCanvas();
        const w = (c && c.width) || 360;
        const h = (c && c.height) || 260;
        const delta = dir === "left" ? -24 : dir === "right" ? 24 : 0;
        const nextBank = window.RFLCampaigns && window.RFLCampaigns.state
          ? Math.max(-110, Math.min(110, (window.RFLCampaigns.state.fleetBankOffsetPx || 0) + delta))
          : 0;
        if (window.RFLCampaigns && window.RFLCampaigns.state) {
          window.RFLCampaigns.state.fleetBankOffsetPx = nextBank;
        }
        const midX = Math.max(36, Math.min(w - 36, w * 0.5 + nextBank));
        const safeY = getDefaultCraftY("fleet", h);
        state.lastKnownShips = [{ x: midX, y: safeY }];
        return res;
      };
      window.moveSpaceShip._rflWrapped = true;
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

  function setLeadPilot(sectorId, pilotKey) {
    const sec = sectorId || state.activeSector || "detroit";
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st || !cfg.pilots[pilotKey]) return;
    ensureSpritesLoaded();
    st.leadPilot = pilotKey;
    if (pilotKey !== "primary") {
      st.fastInterceptUntil = Math.max(st.fastInterceptUntil || 0, Date.now() + 6000);
      st.formationMode = "assist";
    } else {
      st.formationMode = "solo";
    }
    injectWalkieLine(cfg.pilots[pilotKey].radio);
    syncSectorHudBar(sec);
    syncWithVanguardCampaigns();
  }

  function triggerRadarIntercept(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    if (sec === "fleet") {
      triggerFleetAerialManeuver("spiral_flank");
      return;
    }
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st) return;
    ensureSpritesLoaded();
    st.fastInterceptUntil = Date.now() + 7000;
    st.formationMode = "assist";
    if (sec === "detroit") detroitRoadState.holoAnnounced = true;
    injectWalkieLine(cfg.pilots.fast.radio);
    awardMarrowBonus(250, 10, 250);
    syncSectorHudBar(sec);
    syncWithVanguardCampaigns();
  }

  function triggerHighThreatShowdown(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st) return;
    ensureSpritesLoaded();
    const bossIdx = sec === "wakan" ? Math.max(0, (st.waveNumber || 1) - 1) : cfg.bosses.length - 1;
    const targetBoss = cfg.bosses[bossIdx % cfg.bosses.length];
    if (window.RFLBridge && typeof window.RFLBridge.announceBoss === "function" && targetBoss) {
      window.RFLBridge.announceBoss(sec, targetBoss.id);
    }
    injectWalkieLine(targetBoss ? targetBoss.intro : "HIGH-THREAT SHOWDOWN!");
    syncSectorHudBar(sec);
  }

  function toggleWeekendGauntlet(forceSec) {
    state.gauntlet.enabled = !state.gauntlet.enabled;
    const sec = forceSec || state.activeSector || "detroit";
    saveGauntletState(state.gauntlet);
    syncSectorHudBar(sec);
  }

  function triggerCousinEmergencyRescue(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st) return;
    ensureSpritesLoaded();
    const now = Date.now();
    st.rescuePhase = "extracted";
    st.detonatedThisRun = true;
    st.tractorBeamActive = true;
    st.tractorBeamUntil = now + 2200;
    st.fastInterceptUntil = Math.max(st.fastInterceptUntil || 0, now + 5000);
    st.formationMode = "assist";
    st.lisaShieldActive = true;
    st.lisaShieldUntil = now + 12000;
    injectWalkieLine(cfg.rescueCall);
    awardMarrowBonus(500, 25, 500);
    syncSectorHudBar(sec);
    syncWithVanguardCampaigns();
  }

  function notifyMotherLuettaOrders(completedSector) {
    injectWalkieLine("👑 MOTHER LUETTA (COMMAND DECK): '" + (completedSector || "Sector").toUpperCase() + " secured!'");
  }

  function advanceSectorBossWave(sec) {
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st) return;
    const bossIdx = sec === "wakan" ? Math.max(0, (st.waveNumber || 1) - 1) : st.bossStageIdx;
    const boss = cfg.bosses[bossIdx % cfg.bosses.length];
    st.bossStageIdx += 1;
    st.bossesCleared += 1;
    st.detonatedThisRun = false;
    st.rescuePhase = "idle";
    st.tractorBeamActive = false;
    st.formationMode = "solo";
    st.leadPilot = "primary";

    if (sec === "detroit") {
      advanceDetroitLap(st.lapNumber + 1);
    } else if (sec === "wakan") {
      const nextWave = (st.waveNumber || 1) >= CAMPAIGN_DEPTH.wakan.maxWaves ? 1 : (st.waveNumber || 1) + 1;
      syncWakanWaveState(st, nextWave);
    }

    if (window.RFLBridge && typeof window.RFLBridge.announceBoss === "function" && boss) {
      window.RFLBridge.announceBoss(sec, boss.id);
    }
    awardMarrowBonus(boss ? boss.pts : 1000, boss ? boss.ore : 50, boss ? boss.pts : 1000);
    syncSectorHudBar(sec);
    syncWithVanguardCampaigns();
  }

  function triggerSectorBoost(sectorId, fullLaunch) {
    const sec = sectorId || state.activeSector || "detroit";
    const st = state.sectors[sec];
    if (!st) return;
    const now = Date.now();
    if (fullLaunch) {
      st.launchStartedAt = now;
      st.launchGraceUntil = sec === "detroit" ? now + CAMPAIGN_DEPTH.detroit.launchGraceMs : 0;
      st.distanceMeters = 0;
      st.lapNumber = 1;
      st.waveNumber = 1;
      st.zoneIdx = 0;
      st.perspective = "top-down";
      st.bossStageIdx = 0;
      st.bossesCleared = 0;
      st.vehicleRebuiltForNextWave = true;
      st.detonatedThisRun = false;
      st.rescuePhase = "idle";
      st.tractorBeamActive = false;
      st.fastInterceptUntil = 0;
      st.formationMode = "solo";
      st.companionSurgeUntil = 0;
      st.trinitySolarUntil = 0;
      st.trinityStrikeApplied = false;
      st.weaponOverdriveUntil = 0;
      st.solarWipeoutActive = false;
      st.leadPilot = "primary";
      st.gauntletFailed = false;
      if (sec === "detroit") {
        detroitRoadState.currentLane = 1;
        detroitRoadState.smoothCarX = null;
        detroitRoadState.holoAnnounced = false;
        detroitRoadState.stuckCountdownSince = 0;
        st.orbs = { yellow: 0, lightBlue: 0, gold: 0, larimarViolet: 0, total: 0, upgradeMeter: 0 };
        st.carTier = 1;
        st.weaponTier = 1;
        st.kineticCharge = 0;
      } else if (sec === "wakan") {
        syncWakanWaveState(st, 1);
      }
    }
    st.boostUntil = Math.max(st.boostUntil, now + 1300);
    syncWithVanguardCampaigns();
  }

  function hasExternalSurgeButton() {
    try {
      const buttons = document.querySelectorAll("button, [role='button']");
      for (let i = 0; i < buttons.length; i++) {
        const btn = buttons[i];
        if (btn.id && btn.id.indexOf("rfl-") === 0) continue;
        if (isSurgeButtonLabel(btn.textContent)) return true;
      }
    } catch (e) {}
    return false;
  }

  function wireHudButtonHandlers(bar, sec) {
    bar.querySelectorAll("button[data-act]").forEach(function (btn) {
      btn.onclick = function (ev) {
        if (ev) ev.stopPropagation();
        const act = btn.getAttribute("data-act");
        if (act.indexOf("lead:") === 0) setLeadPilot(sec, act.split(":")[1]);
        else if (act === "kinetic_shield") {
          btn.dataset.rflTweaksHandled = "1";
          handleKineticShieldButton();
        } else if (act === "weapon_up") upgradeSectorWeapons(sec);
        else if (act === "formation") toggleDogfightFormation(sec);
        else if (act === "surge") triggerCompanionSurge(sec);
        else if (act === "intercept") triggerRadarIntercept(sec);
        else if (act === "showdown") triggerHighThreatShowdown(sec);
        else if (act === "rescue") triggerCousinEmergencyRescue(sec);
        else if (act === "gauntlet") toggleWeekendGauntlet(sec);
      };
    });
  }

  function syncSectorHudBar(forceSec) {
    try {
      const existingBar = document.getElementById("rfl-sector-squad-bar");
      if (isBrawlerActiveScreen()) {
        clearFleetSurgeState();
        if (existingBar) existingBar.style.display = "none";
        return;
      }

      const sec = forceSec || detectSectorFromPageText();
      if (!sec) return;
      if (sec !== "fleet") clearFleetSurgeState();
      state.activeSector = sec;

      const cfg = SECTOR_CONFIGS[sec];
      const st = state.sectors[sec];
      let bar = existingBar;
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "rfl-sector-squad-bar";
        bar.style.cssText =
          "margin:6px auto;max-width:440px;background:#0b1120;border:1.5px solid #38bdf8;border-radius:9px;padding:6px 8px;color:#f8fafc;font:700 10px/1.2 system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;gap:5px";
        const anchorCanvas = getPrimaryCanvas();
        if (anchorCanvas && anchorCanvas.parentElement) {
          anchorCanvas.parentElement.insertBefore(bar, anchorCanvas);
        } else if (document.body) {
          document.body.appendChild(bar);
        }
      }
      bar.style.display = "flex";

      const activePilot = cfg.pilots[st.leadPilot] || cfg.pilots.primary;
      const bossWaveNum = Math.min(cfg.bosses.length, (st.bossStageIdx % cfg.bosses.length) + 1);
      const nextBossObj = cfg.bosses[st.bossStageIdx % cfg.bosses.length];
      const gOn = state.gauntlet.enabled;
      const wpn = WEAPON_STAGES[st.weaponTier] || WEAPON_STAGES[1];
      const craftCount = getActiveCraftCountForSector(sec);
      const showHudSurgeBtn = !(sec === "fleet" && hasExternalSurgeButton());
      const hudSurgeLabel =
        sec === "fleet"
          ? "3-Ship Surge"
          : state.matchedSurgeLabel || "3-Craft Surge";

      const detroitRoadTag = "WOODWARD 3-LN (L" + (detroitRoadState.currentLane + 1) + "/3)";

      const stageBadge =
        sec === "wakan"
          ? " • W" + (st.waveNumber || 1) + "/15 • Z" + ((st.zoneIdx || 0) + 1) + "/5 (" + st.rigsDestroyed + "/" + st.rigsRequired + " RIGS) • " + craftCount + " SUB"
          : sec === "detroit"
            ? " • LAP " + st.lapNumber + "/15 • " + detroitRoadTag + " • TIER " + st.carTier + " • " + craftCount + " CAR"
            : " • CYC " + bossWaveNum + "/5 (" + craftCount + " SHIP) • " + wpn.name + (nextBossObj ? " (" + nextBossObj.name + ")" : "");

      const kineticReady = sec === "detroit" && ((st.kineticShieldActive && st.kineticCharge >= 40) || st.kineticCharge >= 100);
      const kineticBtnLabel = kineticReady
        ? "💥 Launch Volley (" + Math.round(st.kineticCharge) + "%)"
        : st.kineticShieldActive
          ? "🛡 Dome ON (" + Math.round(st.kineticCharge) + "%)"
          : "🛡 Kinetic Dome (" + Math.round(st.kineticCharge || 0) + "%)";

      const sig = [sec, st.leadPilot, stageBadge, kineticBtnLabel, st.weaponTier, st.formationMode, craftCount, gOn ? 1 : 0, st.bossesCleared, hudSurgeLabel].join("|");
      if (sig === state.lastHudSignature && bar.childElementCount > 0) return;
      state.lastHudSignature = sig;

      function chipStyle(key) {
        return st.leadPilot === key
          ? "background:#f59e0b;color:#090d16;border:1px solid #fef08a;border-radius:6px;padding:4px 7px;font-weight:900;cursor:pointer"
          : "background:#1e293b;color:#e2e8f0;border:1px solid #475569;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer";
      }

      bar.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px">' +
        '<span style="color:#fde047">👑 LEAD: ' + activePilot.short.toUpperCase() + stageBadge + "</span>" +
        '<span style="color:#38bdf8">TWEAKS v' + TWEAKS_VERSION + (gOn ? " • GAUNTLET x2" : " • Cleared: " + st.bossesCleared) + "</span>" +
        "</div>" +
        '<div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center">' +
        '<button type="button" data-act="lead:primary" style="' + chipStyle("primary") + '">' + cfg.pilots.primary.short + "</button>" +
        '<button type="button" data-act="lead:fast" style="' + chipStyle("fast") + '">' + cfg.pilots.fast.short + "</button>" +
        '<button type="button" data-act="lead:heavy1" style="' + chipStyle("heavy1") + '">' + cfg.pilots.heavy1.short + "</button>" +
        (sec === "detroit"
          ? '<button type="button" data-act="kinetic_shield" style="background:' + (kineticReady ? "#7e22ce" : "#3b0764") + ";color:#fef08a;border:1px solid " + (kineticReady ? "#fde047" : "#c084fc") + ';border-radius:6px;padding:4px 7px;font-weight:900;cursor:pointer">' + kineticBtnLabel + "</button>"
          : "") +
        '<button type="button" data-act="weapon_up" style="background:#14532d;color:#bbf7d0;border:1px solid #22c55e;border-radius:6px;padding:4px 7px;font-weight:900;cursor:pointer">🔫 Wpn Mk-' + st.weaponTier + "</button>" +
        '<button type="button" data-act="formation" style="background:#172554;color:#93c5fd;border:1px solid #3b82f6;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">➤ Solo Craft</button>' +
        (showHudSurgeBtn
          ? '<button type="button" data-act="surge" style="background:#7c2d12;color:#fed7aa;border:1px solid #f97316;border-radius:6px;padding:4px 7px;font-weight:900;cursor:pointer">' + hudSurgeLabel + "</button>"
          : "") +
        '<button type="button" data-act="intercept" style="background:#311042;color:#fef08a;border:1px solid #a855f7;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">' + cfg.interceptBtn + "</button>" +
        '<button type="button" data-act="showdown" style="background:#451a03;color:#fde047;border:1px solid #f59e0b;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">Boss Wave</button>" +
        '<button type="button" data-act="rescue" style="background:#082f49;color:#7dd3fc;border:1px solid #38bdf8;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">' + cfg.rescueBtn + "</button>" +
        '<button type="button" data-act="gauntlet" style="background:' + (gOn ? "#991b1b" : "#1e293b") + ";color:" + (gOn ? "#fef08a" : "#cbd5e1") + ';border:1px solid #f59e0b;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">' +
        (gOn ? "⚔ Gauntlet: ON" : "⚔ Gauntlet") +
        "</button>" +
        "</div>";

      wireHudButtonHandlers(bar, sec);
    } catch (e) {}
  }

  function installLaneSteerListeners() {
    if (window.__rflDetroitLaneSteerBound) return;
    window.__rflDetroitLaneSteerBound = true;

    window.addEventListener(
      "keydown",
      function (ev) {
        if (isBrawlerActiveScreen() || state.activeSector !== "detroit") return;
        if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") stepDetroitLane(-1);
        else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") stepDetroitLane(1);
      },
      true
    );

    document.addEventListener(
      "click",
      function (ev) {
        if (isBrawlerActiveScreen() || state.activeSector !== "detroit") return;
        const btn = ev.target && ev.target.closest ? ev.target.closest("button,[role='button'],.btn") : null;
        if (!btn || btn.closest("#rfl-sector-squad-bar")) return;
        const lbl = ((btn.textContent || "") + " " + (btn.id || "")).toLowerCase();
        if (lbl.indexOf("steer left") !== -1 || lbl === "left" || lbl.indexOf("◀") !== -1) stepDetroitLane(-1);
        else if (lbl.indexOf("steer right") !== -1 || lbl === "right" || lbl.indexOf("▶") !== -1) stepDetroitLane(1);
        else if (lbl.indexOf("grid shockwave") !== -1 || lbl.indexOf("volt beams") !== -1) {
          handleKineticShieldButton();
        }
      },
      true
    );
  }

  function linkWithBridgeAndCampaigns() {
    if (window.RFLGameTweaks && window.RFLBridge) {
      window.RFLGameTweaks.bridge = window.RFLBridge;
      window.RFLBridge.tweaks = window.RFLGameTweaks;
    }
    if (window.RFLGameTweaks && window.RFLCampaigns) {
      window.RFLGameTweaks.campaigns = window.RFLCampaigns;
      window.RFLCampaigns.tweaks = window.RFLGameTweaks;
    }
  }

  function syncWithVanguardCampaigns() {
    if (isBrawlerActiveScreen()) return;
    installHostFunctionWrappers();
    linkWithBridgeAndCampaigns();
    const campaigns = window.RFLCampaigns;
    if (!campaigns || !campaigns.state) return;

    const sec = state.activeSector || "detroit";
    const st = getSectorState(sec);
    if (!st) return;

    const craftCount = getActiveCraftCountForSector(sec);
    const trinityActive = sec === "fleet" && Boolean(st.solarWipeoutActive && Date.now() < st.trinitySolarUntil);

    campaigns.state.activeSector = sec;
    campaigns.state.singleVehicleOnly = !trinityActive && craftCount === 1;
    campaigns.state.craftCount = craftCount;
    campaigns.state.assistActive = craftCount > 1;
    campaigns.state.trinitySurgeActive = trinityActive;
    campaigns.state.spriteScale = CRAFT_SCALE_BOOST;

    if (!trinityActive && craftCount === 1) {
      campaigns.state.assistActive = false;
      campaigns.state.trinitySurgeActive = false;
      campaigns.state.holoDecoysActive = false;
      if (Array.isArray(campaigns.state.wingmen)) campaigns.state.wingmen.length = 0;
      if (Array.isArray(campaigns.state.escorts)) campaigns.state.escorts.length = 0;
      if (Array.isArray(campaigns.state.ships) && campaigns.state.ships.length > 1) {
        campaigns.state.ships.length = 1;
      }
    }

    const hostObjs = [window.gameState, window.state, window.nexusState, window.RFLState, window.game];
    for (let i = 0; i < hostObjs.length; i++) {
      const ho = hostObjs[i];
      if (!ho || typeof ho !== "object") continue;
      if (!trinityActive && craftCount === 1) {
        if (typeof ho.squadronCount === "number") ho.squadronCount = 1;
        if (typeof ho.companionActive === "boolean") ho.companionActive = false;
        if (typeof ho.surgeActive === "boolean") ho.surgeActive = false;
        if (typeof ho.assistSubs === "number") ho.assistSubs = 0;
        if (Array.isArray(ho.wingmen) && ho.wingmen.length > 0) ho.wingmen.length = 0;
        if (Array.isArray(ho.escorts) && ho.escorts.length > 0) ho.escorts.length = 0;
        if (Array.isArray(ho.ships) && ho.ships.length > 1) ho.ships.length = 1;
      }
    }

    if (sec === "detroit") {
      const lap = st.lapNumber || 1;
      campaigns.state.detroitLap = lap;
      campaigns.state.isFreeway = false;
      campaigns.state.laneCount = 3;
      campaigns.state.lisaShieldActive = Boolean(st.lisaShieldActive);
      campaigns.state.holoDecoysActive = Boolean(craftCount > 1 && st.orbs.total >= CAMPAIGN_DEPTH.detroit.holoUnlockOrbs);
      campaigns.state.perspective = "top-down";
    } else if (sec === "fleet") {
      const cyc = (st.bossStageIdx || 0) + 1;
      campaigns.state.fleetCycle = cyc;
      campaigns.state.perspective = "top-down";
    } else if (sec === "wakan") {
      const z = getWakanZoneForWave(st.waveNumber || 1);
      st.zoneIdx = z.zone - 1;
      campaigns.state.wakanZoneIdx = st.zoneIdx;
      campaigns.state.wakanWave = st.waveNumber || 1;
      campaigns.state.rigsRequired = st.rigsRequired;
      campaigns.state.subCount = craftCount;
      campaigns.state.perspective = "side-scroll";
    }
  }

  function bootTweaks() {
    ensureCampaignLayerLoaded();
    ensureSpritesLoaded(false);
    installHostFunctionWrappers();
    installLaneSteerListeners();
    startAutoSolarCanvasHook();
    setInterval(function () {
      if (isBrawlerActiveScreen()) {
        clearFleetSurgeState();
        syncSectorHudBar(null);
        return;
      }
      installHostFunctionWrappers();
      const sec = detectSectorFromPageText();
      if (sec) {
        if (state.activeSector === "fleet" && sec !== "fleet") clearFleetSurgeState();
        state.activeSector = sec;
      }
      syncLiveLapFromDom();
      if (sec === "fleet") {
        const fleetSt = getSectorState("fleet");
        if (fleetSt && fleetSt.solarWipeoutActive && Date.now() < fleetSt.trinitySolarUntil) {
          setFleetIntercomAndBanner(
            "✦ 3-SHIP SURGE ACTIVE! Wingmen & beam locked to live flagship position!"
          );
        }
      }
      bindExistingSurgeButtons();
      syncSectorHudBar(sec);
      syncWithVanguardCampaigns();
    }, 350);

    window.RFLGameTweaks = {
      version: TWEAKS_VERSION,
      bridge: window.RFLBridge || null,
      campaigns: window.RFLCampaigns || null,
      weaponStages: WEAPON_STAGES,
      orbValues: ORB_VALUES,
      campaignDepth: CAMPAIGN_DEPTH,
      sprites: state.sprites,
      getSectorState: getSectorState,
      getFormationOffsets: getFormationOffsets,
      getActiveCraftCount: getActiveCraftCountForSector,
      clampSafeCraftY: clampSafeCraftY,
      stepDetroitLane: stepDetroitLane,
      getDetroitLaneCount: getDetroitLaneCount,
      isDetroitFreewayStage: isDetroitFreewayStage,
      isDetroitGraceActive: isDetroitGraceActive,
      handleKineticShieldButton: handleKineticShieldButton,
      absorbIncomingKineticImpact: absorbIncomingKineticImpact,
      releaseKineticCounterBurst: releaseKineticCounterBurst,
      renderCampaignOverlay: renderCampaignOverlay,
      drawOuroborosVehicle: drawOuroborosVehicleFromTweaks,
      drawChronoLockShip: drawChronoLockFromTweaks,
      upgradeSectorWeapons: upgradeSectorWeapons,
      toggleDogfightFormation: toggleDogfightFormation,
      triggerCompanionSurge: triggerCompanionSurge,
      drawFleetPrimeTrinitySolar: drawFleetMatriarchSolar,
      drawFleetMatriarchSolar: drawFleetMatriarchSolar,
      drawTrinitySolarWipeout: drawFleetMatriarchSolar,
      drawRotatedSpaceSprite: drawRotatedSpaceSprite,
      triggerFleetAerialManeuver: triggerFleetAerialManeuver,
      advanceDetroitLap: advanceDetroitLap,
      advanceWakanZone: advanceWakanZone,
      recordGridOrb: recordGridOrb,
      clearSyndicateHelicopter: clearSyndicateHelicopter,
      recordWakanRigDestroyed: recordWakanRigDestroyed,
      notifyMotherLuettaOrders: notifyMotherLuettaOrders,
      setLeadPilot: setLeadPilot,
      triggerRadarIntercept: triggerRadarIntercept,
      triggerHighThreatShowdown: triggerHighThreatShowdown,
      triggerCousinEmergencyRescue: triggerCousinEmergencyRescue,
      advanceSectorBossWave: advanceSectorBossWave,
      triggerSectorBoost: triggerSectorBoost,
      toggleWeekendGauntlet: toggleWeekendGauntlet,
      isGauntletActive: function () { return state.gauntlet.enabled; },
      reloadSprites: function () {
        state.sprites = {};
        ensureSpritesLoaded(true);
      }
    };

    linkWithBridgeAndCampaigns();
    syncWithVanguardCampaigns();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootTweaks);
  } else {
    bootTweaks();
  }
})();
