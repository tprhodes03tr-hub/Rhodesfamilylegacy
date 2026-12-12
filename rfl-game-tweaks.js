(function initRFLGameTweaks() {
  "use strict";

  const TWEAKS_VERSION = "4.9.53-SOLO-LOCK";
  const SPRITE_RETRY_TAG = "?v=20261211i";
  const GAUNTLET_STORAGE_KEY = "rfl_weekend_gauntlet_v1";
  const LEGACY_WALLET_KEY = "rhodes_legacy_wallet";
  const SHARED_SAVE_KEY = "rfl_legacy_save_v1";
  const CRAFT_SCALE_BOOST = 1.35;
  const USE_VANGUARD_CAMPAIGNS = true;
  const SURGE_DURATION_MS = 4500;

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
        { id: "chrono_lock", name: "CHRONO-LOCK", pts: 1800, ore: 90, intro: "Marcus Prime (313): 'CHRONO-LOCK has entered the grid!'" },
        { id: "magma_weaver", name: "MAGMA-WEAVER", pts: 3200, ore: 160, intro: "Marcus Prime (313): 'MAGMA-WEAVER ahead on the route!'" },
        { id: "apex_volt", name: "APEX VOLT", pts: 4800, ore: 240, intro: "Marcus Prime (313): 'APEX VOLT inbound on the route!'" },
        { id: "dread_harmonic", name: "DREAD HARMONIC", pts: 6500, ore: 350, intro: "Marcus Prime (313): 'HIGH-THREAT SHOWDOWN! DREAD HARMONIC on radar!'" }
      ],
      rescueCall: "Marcus Prime (313): 'Nanobots rebuilding single PRIME 313 Helix car!'"
    },
    wakan: {
      id: "wakan",
      interceptBtn: "Nanobot Aid",
      rescueBtn: "Sub Extract",
      formationOffsets: { solo: { primary: { dx: 0, dy: 0 } }, assist: { primary: { dx: 0, dy: 0 } }, surge: { primary: { dx: 0, dy: 0 } } },
      pilots: { primary: { id: "primary", short: "PRIME Sub", spriteKey: "symbioteRig", radio: "Wakan (Trench): 'Single PRIME submarine active.'" } },
      bosses: [
        { id: "wakan_boss_01", name: "SHELF WARDEN", pts: 1500, ore: 75, intro: "Wakan (Trench): 'Wave 1/15 — SHELF WARDEN guarding the first drill pumps!'" },
        { id: "wakan_boss_15", name: "GRAND MARROW LEVIATHAN", pts: 9000, ore: 450, intro: "Wakan (Trench): 'FINAL WAVE 15/15 — GRAND MARROW LEVIATHAN!'" }
      ],
      rescueCall: "Wakan (Trench): 'Extracting while nanobots repair single PRIME submarine!'"
    },
    fleet: {
      id: "fleet",
      interceptBtn: "Flank Shift",
      rescueBtn: "Fleet Rescue",
      formationOffsets: { solo: { primary: { dx: 0, dy: 0 } }, assist: { primary: { dx: 0, dy: 0 } }, surge: { primary: { dx: 0, dy: 0 }, fast: { dx: 54, dy: -12 }, heavy1: { dx: -54, dy: -12 } } },
      pilots: { primary: { id: "primary", short: "PRIME Ship", spriteKey: "aminaFlagship", radio: "Amina Zazzau: 'PRIME flagship active—Trinity Surge fires Solar Helix beam.'" } },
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

  const detroitRoadState = { currentLane: 1, lastSteerAt: 0, lastKineticToggleAt: 0, smoothCarX: null, stuckCountdownSince: 0 };
  let lastHudClickAt = 0;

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
      lapNumber: 1,
      waveNumber: 1,
      waveStage: secId === "wakan" ? "rigs" : "patrol",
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
    lastHudSignature: ""
  };

  function clearSectorAuxTimers(st) {
    if (!st) return;
    st.formationMode = "solo";
    st.leadPilot = "primary";
    st.fastInterceptUntil = 0;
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
    if (staleBar) staleBar.style.display = "none";
  }

  function getActiveCraftCountForSector(secId) {
    const sec = secId || state.activeSector || "detroit";
    const st = state.sectors[sec];
    if (!st) return 1;
    const now = Date.now();

    if (sec === "fleet") {
      if (st.trinitySolarUntil > now || st.companionSurgeUntil > now) {
        st.solarWipeoutActive = true;
        st.formationMode = "surge";
        return 3;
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

  function getFormationOffsets(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    const cfg = SECTOR_CONFIGS[sec] || SECTOR_CONFIGS.detroit;
    const count = getActiveCraftCountForSector(sec);
    const key = sec === "fleet" && count >= 3 ? "surge" : (count === 2 ? "assist" : "solo");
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
    if (secId === "fleet") return clampSafeCraftY(h, h * 0.68, 56);
    return clampSafeCraftY(h, h * 0.68, 60);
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

    // Check host game globals first so the Trinity beam & assists anchor to the REAL main ship
    const hostPlayers = [
      window.player,
      window.heroShip,
      window.fleetPlayer,
      window.runnerPlayer,
      window.RFLCampaigns && window.RFLCampaigns.state && window.RFLCampaigns.state.mainShip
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

    // In Chapter 3 Vanguard Fleet, main flagship sits in the lower-left/center-left formation slot
    const fallbackX = sec === "fleet" ? Math.round(w * 0.28) : (sec === "wakan" ? Math.round(w * 0.24) : Math.round(w * 0.5));
    return { x: fallbackX, y: defaultY };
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

  function injectWalkieLine(text) {
    if (isBrawlerActiveScreen() || isCommandDeckScreen()) return;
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
    syncSectorHudBar("detroit");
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
    syncSectorHudBar("detroit");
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
    syncSectorHudBar("detroit");
  }

  function triggerCompanionSurge(sectorId) {
    if (isBrawlerActiveScreen() || isCommandDeckScreen()) {
      clearAllSectorsExcept(null);
      return;
    }
    const sec = sectorId || detectSectorFromPageText() || state.activeSector || "fleet";
    if (sec !== "fleet") return; // Trinity Surge is strictly locked to Vanguard Fleet (Chapter 3)
    state.activeSector = "fleet";
    clearAllSectorsExcept("fleet");

    const st = state.sectors.fleet;
    if (!st) return;

    ensureSpritesLoaded();
    const now = Date.now();
    st.formationMode = "surge";
    st.companionSurgeUntil = now + SURGE_DURATION_MS;
    st.trinitySolarUntil = now + SURGE_DURATION_MS;
    st.weaponOverdriveUntil = now + SURGE_DURATION_MS;
    st.missileBarrageActive = true;
    st.solarWipeoutActive = true;

    if (window.RFLCampaigns && typeof window.RFLCampaigns.triggerWomenTrinitySurge === "function") {
      try { window.RFLCampaigns.triggerWomenTrinitySurge(SURGE_DURATION_MS); } catch (e) {}
    }

    awardMarrowBonus(400, 20, 400);
    syncSectorHudBar("fleet");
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
    const trinityActive = sec === "fleet" && craftCount === 3;
    const liveMain = resolveLiveMainShipPosition(ctx.canvas, sec);
    const shipPositions = o.shipPositions || { primary: liveMain };

    window.RFLCampaigns.updateAndRender(ctx, {
      sector: o.sector || sec,
      lap: typeof o.lap === "number" ? o.lap : st.lapNumber || 1,
      cycle: typeof o.cycle === "number" ? o.cycle : (st.bossStageIdx || 0) + 1,
      wave: typeof o.wave === "number" ? o.wave : st.waveNumber || 1,
      isFreeway: false,
      laneCount: 3,
      craftCount: craftCount,
      singleVehicleOnly: craftCount === 1,
      assistActive: craftCount === 2,
      trinitySurgeActive: trinityActive,
      suppressOverlayGrid: sec === "detroit",
      suppressExtraShips: craftCount === 1,
      lockedSprite: getLockedSpriteForSector(sec),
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
        const c = getPrimaryCanvas();
        const sec = state.activeSector;
        if (c && sec) {
          if (sec === "detroit") updateDetroitLaneGlide(c);
          const craftCount = getActiveCraftCountForSector(sec);
          const st = getSectorState(sec);
          // Only draw the FX overlay when an active FX (Trinity Surge, Zokito Assist, or Kinetic Dome) is running
          // so the base canvas never gets covered by duplicate ships or road-blocking grid bars
          const needsOverlay =
            (sec === "fleet" && craftCount === 3) ||
            (sec === "detroit" && (craftCount === 2 || st.kineticShieldActive));

          if (needsOverlay) {
            const overlay = getOrCreateTweaksOverlayCanvas(c);
            const octx = overlay ? overlay.getContext("2d") : null;
            if (octx) {
              octx.clearRect(0, 0, overlay.width, overlay.height);
              renderCampaignOverlay(octx, { sector: sec });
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
              const st = state.sectors.fleet;
              if (st && st.trinitySolarUntil > Date.now()) return;
              triggerCompanionSurge("fleet");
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
      st.fastInterceptUntil = Date.now() + 4500;
      st.formationMode = "assist";
      if (window.RFLCampaigns && typeof window.RFLCampaigns.triggerAidAndAssist === "function") {
        window.RFLCampaigns.triggerAidAndAssist(false);
      }
      injectWalkieLine("WALKIE-TALKIE [ZOKITO]: 'Zokito assist active beside PRIME Helix!'");
    } else if (sec === "wakan") {
      clearSectorAuxTimers(st);
      if (window.RFLCampaigns && typeof window.RFLCampaigns.triggerAidAndAssist === "function") {
        window.RFLCampaigns.triggerAidAndAssist(false);
      }
      injectWalkieLine("Wakan (Trench): 'Nanobot repair active on solo PRIME submarine!'");
    }
    syncSectorHudBar(sec);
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
      window.RFLCampaigns.state.craftCount = 1;
    }
    const staleOverlay = document.getElementById("rfl-tweaks-fx-overlay");
    if (staleOverlay) {
      const sctx = staleOverlay.getContext("2d");
      if (sctx) sctx.clearRect(0, 0, staleOverlay.width, staleOverlay.height);
    }
    syncSectorHudBar(sec);
    syncWithVanguardCampaigns();
  }

  function wireHudButtonHandlers(bar, sec) {
    bar.querySelectorAll("button[data-act]").forEach(function (btn) {
      btn.onclick = function (ev) {
        if (ev) ev.stopPropagation();
        lastHudClickAt = Date.now();
        const act = btn.getAttribute("data-act");
        if (act === "solo") triggerSoloOnly(sec);
        else if (act === "surge") triggerCompanionSurge("fleet");
        else if (act === "intercept") triggerRadarIntercept(sec);
        else if (act === "kinetic_shield") handleKineticShieldButton();
      };
    });
  }

  function hasExternalSurgeButton() {
    const buttons = document.querySelectorAll("button, [role='button']");
    for (let i = 0; i < buttons.length; i++) {
      const btn = buttons[i];
      if (btn.id && btn.id.indexOf("rfl-") === 0) continue;
      if (isSurgeButtonLabel(btn.textContent)) return true;
    }
    return false;
  }

  function syncSectorHudBar(forceSec) {
    try {
      const existingBar = document.getElementById("rfl-sector-squad-bar");
      if (isBrawlerActiveScreen() || isCommandDeckScreen()) {
        clearAllSectorsExcept(null);
        state.activeSector = null;
        if (existingBar) existingBar.style.display = "none";
        return;
      }
      if (Date.now() - lastHudClickAt < 250) return;

      const sec = forceSec || detectSectorFromPageText();
      if (!sec) {
        if (existingBar) existingBar.style.display = "none";
        return;
      }
      if (state.activeSector !== sec) {
        clearAllSectorsExcept(sec);
        state.lastKnownShips = null;
      }
      state.activeSector = sec;

      const cfg = SECTOR_CONFIGS[sec];
      const st = state.sectors[sec];
      let bar = existingBar;
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "rfl-sector-squad-bar";
        bar.style.cssText = "margin:4px auto;max-width:440px;background:#0b1120;border:1px solid #38bdf8;border-radius:7px;padding:4px 6px;color:#f8fafc;font:700 10px/1.1 system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:space-between;gap:4px;flex-wrap:wrap";
        const anchorCanvas = getPrimaryCanvas();
        if (anchorCanvas && anchorCanvas.parentElement) anchorCanvas.parentElement.insertBefore(bar, anchorCanvas);
        else if (document.body) document.body.appendChild(bar);
      }
      bar.style.display = "flex";

      const craftCount = getActiveCraftCountForSector(sec);
      const showHudSurgeBtn = sec === "fleet" && !hasExternalSurgeButton();
      const sig = [sec, craftCount, showHudSurgeBtn ? 1 : 0, st.trinitySolarUntil > Date.now() ? 1 : 0].join("|");
      if (sig === state.lastHudSignature && bar.childElementCount > 0) return;
      state.lastHudSignature = sig;

      bar.innerHTML =
        '<span style="color:#fde047;white-space:nowrap">👑 ' + cfg.pilots.primary.short.toUpperCase() + " (" + craftCount + ")</span>" +
        '<div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap">' +
        '<button type="button" data-act="solo" style="background:#172554;color:#93c5fd;border:1px solid #3b82f6;border-radius:5px;padding:3px 6px;font-weight:800;cursor:pointer">➤ Solo</button>' +
        (sec !== "fleet"
          ? '<button type="button" data-act="intercept" style="background:#311042;color:#fef08a;border:1px solid #a855f7;border-radius:5px;padding:3px 6px;font-weight:800;cursor:pointer">' + cfg.interceptBtn + "</button>"
          : "") +
        (showHudSurgeBtn
          ? '<button type="button" data-act="surge" style="background:#7c2d12;color:#fed7aa;border:1px solid #f97316;border-radius:5px;padding:3px 6px;font-weight:900;cursor:pointer">' + state.matchedSurgeLabel + "</button>"
          : "") +
        (sec === "detroit"
          ? '<button type="button" data-act="kinetic_shield" style="background:#3b0764;color:#fef08a;border:1px solid #c084fc;border-radius:5px;padding:3px 6px;font-weight:900;cursor:pointer">🛡 Dome</button>'
          : "") +
        "</div>";

      wireHudButtonHandlers(bar, sec);
    } catch (e) {}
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
    if (!USE_VANGUARD_CAMPAIGNS || isBrawlerActiveScreen() || isCommandDeckScreen()) return;
    installHostFunctionWrappers();
    linkWithBridgeAndCampaigns();
    const campaigns = window.RFLCampaigns;
    if (!campaigns || !campaigns.state) return;

    const sec = state.activeSector;
    if (!sec) return;
    const craftCount = getActiveCraftCountForSector(sec);
    const c = getPrimaryCanvas();
    const liveMain = resolveLiveMainShipPosition(c, sec);

    campaigns.state.activeSector = sec;
    campaigns.state.singleVehicleOnly = craftCount === 1;
    campaigns.state.craftCount = craftCount;
    campaigns.state.assistActive = craftCount === 2;
    campaigns.state.trinitySurgeActive = sec === "fleet" && craftCount === 3;
    campaigns.state.suppressOverlayGrid = sec === "detroit";
    campaigns.state.lockedSpriteKey = SECTOR_SPRITE_LOCK[sec] || "cycle";
    campaigns.state.lockedSprite = getLockedSpriteForSector(sec);
    campaigns.state.mainShip = liveMain;
    campaigns.state.spriteScale = CRAFT_SCALE_BOOST;
  }

  function bootTweaks() {
    ensureCampaignLayerLoaded();
    ensureSpritesLoaded(false);
    installHostFunctionWrappers();
    startAutoSolarCanvasHook();

    setInterval(function () {
      if (isBrawlerActiveScreen() || isCommandDeckScreen()) {
        clearAllSectorsExcept(null);
        state.activeSector = null;
        removeAllOverlays();
        syncSectorHudBar(null);
        return;
      }
      installHostFunctionWrappers();
      const sec = detectSectorFromPageText();
      if (sec) {
        if (state.activeSector !== sec) {
          clearAllSectorsExcept(sec);
          state.lastKnownShips = null;
        }
        state.activeSector = sec;
      }
      bindExistingSurgeButtons();
      syncSectorHudBar(sec);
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
      getSectorState: getSectorState,
      getFormationOffsets: getFormationOffsets,
      getActiveCraftCount: getActiveCraftCountForSector,
      getLockedSprite: getLockedSpriteForSector,
      clampSafeCraftY: clampSafeCraftY,
      stepDetroitLane: stepDetroitLane,
      getDetroitLaneCount: getDetroitLaneCount,
      handleKineticShieldButton: handleKineticShieldButton,
      renderCampaignOverlay: renderCampaignOverlay,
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
