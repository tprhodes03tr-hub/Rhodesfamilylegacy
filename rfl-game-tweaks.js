(function initRFLGameTweaks() {
  "use strict";

  const TWEAKS_VERSION = "3.1.0";
  const SPRITE_RETRY_TAG = "?v=20261204k";
  const GAUNTLET_STORAGE_KEY = "rfl_weekend_gauntlet_v1";

  const SPRITE_FILES = {
    cycle: ["marcus-prime-313-cycle-helix.png", "25749.png"],
    xochitl: ["xochitl-solar-striker-helix.png", "xochitl.png", "25777.png"],
    zokitoStar: ["zokito-star-interceptor-helix.png", "25776.jpg", "25777.png"],
    aminaFlagship: ["1796360523044.png", "amina-zazzau-star-flagship-helix.png", "amina-zazzau.png", "25773.png"],
    symbioteRig: ["symbiote-trench-rig-helix.png", "sundidata-prime.png", "sundiate.jpg", "25771.png"],
    nenambiCruiser: ["nenambi-resonance-cruiser-helix.png", "nenambi.png", "25769.png"]
  };

  const SECTOR_CONFIGS = {
    detroit: {
      id: "detroit",
      radarUnit: "10 MI",
      radarLabel: "⚠ DROID BUILDUP AHEAD • VOLT CYCLE SCOUTING & CLEARING",
      interceptBtn: "Cycle Scout",
      rescueBtn: "Zokito Rescue",
      pilots: {
        primary: {
          id: "primary",
          short: "313 Car",
          spriteKey: null,
          accent: "#38bdf8",
          glow: "#7dd3fc",
          boltOuter: "rgba(56, 189, 248, 0.92)",
          boltCore: "rgba(255, 255, 255, 0.98)",
          steerStep: 0.075,
          radio: "Marcus Prime (313): 'Running solo on Woodward—keeping the grid clear while droids ramp up.'"
        },
        fast: {
          id: "fast",
          short: "Volt Cycle",
          spriteKey: "cycle",
          accent: "#a855f7",
          glow: "#e879f9",
          boltOuter: "rgba(192, 132, 252, 0.94)",
          boltCore: "rgba(240, 171, 252, 0.98)",
          steerStep: 0.095,
          radio: "Volt Cycle: 'Droid buildup spotted ahead! Shooting up to clear the path and report threats!'"
        },
        heavy1: {
          id: "heavy1",
          short: "Zokito",
          spriteKey: "zokitoStar",
          accent: "#38bdf8",
          glow: "#bae6fd",
          boltOuter: "rgba(14, 165, 233, 0.94)",
          boltCore: "rgba(255, 255, 255, 0.98)",
          steerStep: 0.074,
          radio: "Zokito: 'Coming up on your flank—helping take down these droids!'"
        },
        heavy2: {
          id: "heavy2",
          short: "Zokito Escort",
          spriteKey: "zokitoStar",
          accent: "#fbbf24",
          glow: "#fef08a",
          boltOuter: "rgba(251, 191, 36, 0.94)",
          boltCore: "rgba(255, 255, 255, 0.98)",
          steerStep: 0.074,
          radio: "Zokito: 'Got you extracted—your 313 is dropping into the droids while nanobots rebuild it for the next chapter!'"
        }
      },
      bosses: [
        { id: "chrono_lock", name: "CHRONO-LOCK", pts: 1800, ore: 90, highThreat: true, intro: "Marcus Prime (313): 'Droid buildup cleared—CHRONO-LOCK has entered the grid!'" },
        { id: "magma_weaver", name: "MAGMA-WEAVER", pts: 3200, ore: 160, highThreat: true, intro: "Marcus Prime (313): 'Next wave down—MAGMA-WEAVER ahead on Woodward!'" },
        { id: "apex_volt", name: "APEX VOLT", pts: 4800, ore: 240, highThreat: true, intro: "Zokito: 'APEX VOLT boxing the street grid—flanking in to help!'" },
        { id: "dread_harmonic", name: "DREAD HARMONIC", pts: 6500, ore: 350, highThreat: true, intro: "Marcus Prime (313): 'HIGH-THREAT SHOWDOWN! DREAD HARMONIC on the 313!'" }
      ],
      rescueCall: "Zokito: 'Hull taking heavy hits! Teleporting you to my ship—sending your 313 into the droids while nanobots rebuild it until next chapter!'",
      rescueDone: "Zokito: 'Your 313 detonated into nearby droids! You're riding with me while nanobots rebuild your car for the next chapter!'"
    },
    wakan: {
      id: "wakan",
      radarUnit: "10 FATHOMS",
      radarLabel: "⚠ RIGS 10 FATHOMS AHEAD • NÉNAMBI CLEARING",
      interceptBtn: "Skiff Torp",
      rescueBtn: "Prime Rescue",
      pilots: {
        primary: {
          id: "primary",
          short: "Wakan Sub",
          spriteKey: null,
          accent: "#2dd4bf",
          glow: "#67e8f9",
          boltOuter: "rgba(45, 212, 191, 0.92)",
          boltCore: "rgba(255, 255, 255, 0.98)",
          steerStep: 0.075,
          radio: "Wakan (Trench): 'Helm back on the Abyssal Sub—deep-sonar and torpedoes locked!'"
        },
        fast: {
          id: "fast",
          short: "Nénambi",
          spriteKey: "nenambiCruiser",
          accent: "#38bdf8",
          glow: "#bae6fd",
          boltOuter: "rgba(56, 189, 248, 0.94)",
          boltCore: "rgba(255, 255, 255, 0.98)",
          steerStep: 0.095,
          radio: "Nénambi Prime: 'Sweeping ahead in the trench—firing on targets and falling back!'"
        },
        heavy1: {
          id: "heavy1",
          short: "Symbiote Rig",
          spriteKey: "symbioteRig",
          accent: "#f59e0b",
          glow: "#fde047",
          boltOuter: "rgba(251, 191, 36, 0.94)",
          boltCore: "rgba(255, 255, 255, 0.98)",
          steerStep: 0.072,
          radio: "Symbiote Prime (Sundiata): 'Relic Rig flanking clear of your lane—depth charges hitting rigs!'"
        },
        heavy2: {
          id: "heavy2",
          short: "Nénambi Wing",
          spriteKey: "nenambiCruiser",
          accent: "#a855f7",
          glow: "#e879f9",
          boltOuter: "rgba(192, 132, 252, 0.94)",
          boltCore: "rgba(240, 171, 252, 0.98)",
          steerStep: 0.074,
          radio: "Nénambi Prime: 'Holding upper trench lane while Symbiote Rig flanks below!'"
        }
      },
      bosses: [
        { id: "dread_harmonic", name: "DREAD HARMONIC", pts: 2000, ore: 100, highThreat: true, intro: "Wakan (Trench): 'Boss 1 in the abyss—DREAD HARMONIC!'" },
        { id: "chrono_lock", name: "CHRONO-LOCK", pts: 3500, ore: 180, highThreat: true, intro: "Nénambi Prime: 'Boss 2 alert—CHRONO-LOCK in the trench!'" },
        { id: "magma_weaver", name: "MAGMA-WEAVER", pts: 6000, ore: 350, highThreat: true, intro: "Wakan (Trench): 'HIGH-THREAT ABYSSAL SURGE! MAGMA-WEAVER Leviathan!'" }
      ],
      rescueCall: "Symbiote Prime: 'Pulling you clear—sending the damaged sub into enemy rigs!'",
      rescueDone: "Symbiote Prime: 'Hull detonation cleared nearby rigs! Nanobots rebuilding Wakan Sub!'"
    },
    fleet: {
      id: "fleet",
      radarUnit: "10 CLICKS",
      radarLabel: "⚠ FLEET 10 CLICKS AHEAD • DART CLEARING LANE",
      interceptBtn: "Dart Intercept",
      rescueBtn: "Amina Rescue",
      pilots: {
        primary: {
          id: "primary",
          short: "Flagship",
          spriteKey: null,
          accent: "#38bdf8",
          glow: "#fde047",
          boltOuter: "rgba(56, 189, 248, 0.92)",
          boltCore: "rgba(255, 255, 255, 0.98)",
          steerStep: 0.075,
          radio: "Marcus Prime (Orbit): 'Command back on the Vanguard Flagship—twin rails hot!'"
        },
        fast: {
          id: "fast",
          short: "Zokito Dart",
          spriteKey: "zokitoStar",
          accent: "#38bdf8",
          glow: "#7dd3fc",
          boltOuter: "rgba(56, 189, 248, 0.94)",
          boltCore: "rgba(255, 255, 255, 0.98)",
          steerStep: 0.095,
          radio: "Zokito: 'Sweeping ahead on the starlane—clearing targets and falling back!'"
        },
        heavy1: {
          id: "heavy1",
          short: "Amina Zazzau",
          spriteKey: "aminaFlagship",
          accent: "#fbbf24",
          glow: "#fef08a",
          boltOuter: "rgba(251, 191, 36, 0.94)",
          boltCore: "rgba(255, 255, 255, 0.98)",
          steerStep: 0.072,
          radio: "Amina Zazzau: 'Star-Chaser Flagship flanking clear of your lane—solar beams hitting targets!'"
        },
        heavy2: {
          id: "heavy2",
          short: "Xochitl",
          spriteKey: "xochitl",
          accent: "#fb7185",
          glow: "#fde047",
          boltOuter: "rgba(251, 146, 60, 0.94)",
          boltCore: "rgba(254, 240, 138, 0.98)",
          steerStep: 0.074,
          radio: "Xochitl: 'Solar Striker holding wing formation—twin plasma lances firing!'"
        }
      },
      bosses: [
        { id: "chrono_lock", name: "CHRONO-LOCK", pts: 2500, ore: 120, highThreat: true, intro: "Marcus Prime (Orbit): 'Boss 1 in orbit—CHRONO-LOCK!'" },
        { id: "prism_ghost", name: "PRISM-GHOST", pts: 4500, ore: 220, highThreat: true, intro: "Zokito: 'Boss 2 inbound—PRISM-GHOST!'" },
        { id: "dread_harmonic", name: "DREAD HARMONIC", pts: 7500, ore: 450, highThreat: true, intro: "Amina Zazzau: 'HIGH-THREAT CITADEL SIEGE! DREAD HARMONIC flagship!'" }
      ],
      rescueCall: "Amina Zazzau: 'Extracting you to my flagship—sending your damaged ship into enemy raiders!'",
      rescueDone: "Amina Zazzau: 'Flagship detonation wiped out nearby raiders! Nanobots rebuilding your ship!'"
    }
  };

  function createSectorState() {
    return {
      launchStartedAt: 0,
      boostUntil: 0,
      boltStartedAt: 0,
      shockwaveUntil: 0,
      posRatio: 0.0,
      hasLiveLeadCoords: false,
      skidMarks: [],
      lastSkidAt: 0,
      distanceMeters: 0,
      lastTickAt: 0,
      lastFrameTs: 0,
      leadPilot: "primary",
      // Detroit solo opening & cue states
      soloWindowMeters: 240,
      cycleScoutUntil: 0,
      cycleScoutCooldownUntil: 0,
      nextCycleBuildupAt: 240,
      zokitoFlankUntil: 0,
      carRebuiltForNextChapter: true,
      fastInterceptUntil: 0,
      activeBossName: "",
      activeBossUntil: 0,
      highThreatUntil: 0,
      radarThreatAhead: false,
      nextRadarAt: 280,
      bossStageIdx: 0,
      bossesCleared: 0,
      nextBossAt: 480,
      rescuePhase: "idle",
      rescueStartedAt: 0,
      rescueX: 180,
      rescueY: 260,
      nanobotHull: 100,
      detonatedThisRun: false,
      lastHullCheckAt: 0,
      morphFlashUntil: 0,
      lastWingmanCalloutAt: 0,
      wingmanCalloutIdx: 0,
      lastAiHitAt: 0,
      hitMarkers: [],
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
    hooked: false,
    rafHooked: false,
    atmosphereIntensity: 1.15,
    activeSector: "detroit",
    gauntlet: loadGauntletState(),
    sectors: {
      detroit: createSectorState(),
      wakan: createSectorState(),
      fleet: createSectorState()
    },
    sprites: {}
  };

  function getRootPrefix() {
    const p = window.location.pathname.toLowerCase();
    return p.indexOf("/vanguard/") !== -1 || p.endsWith("/vanguard") ? "../" : "./";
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
      if (idx < candidates.length) {
        img.src = candidates[idx];
      } else if (!forceBust) {
        state.sprites = {};
        ensureSpritesLoaded(true);
      }
    };
    if (candidates.length > 0) {
      img.src = candidates[0];
    }
    return img;
  }

  function ensureSpritesLoaded(forceBust) {
    Object.keys(SPRITE_FILES).forEach(function (key) {
      if (forceBust || !state.sprites[key]) {
        state.sprites[key] = loadSpriteChain(SPRITE_FILES[key], Boolean(forceBust));
      }
    });
  }

  function isSpriteReady(key) {
    const img = key ? state.sprites[key] : null;
    return Boolean(img && img.complete && img.naturalWidth > 0 && img.naturalHeight > 0);
  }

  function injectWalkieLine(text) {
    const nodes = document.querySelectorAll("div,p,span");
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (
        el.children.length === 0 &&
        el.textContent &&
        el.textContent.indexOf("WALKIE-TALKIE") === -1 &&
        (el.textContent.indexOf("Marcus Prime") !== -1 ||
          el.textContent.indexOf("Wakan") !== -1 ||
          el.textContent.indexOf("Xochitl") !== -1 ||
          el.textContent.indexOf("Zokito") !== -1 ||
          el.textContent.indexOf("Amina Zazzau") !== -1 ||
          el.textContent.indexOf("Symbiote Prime") !== -1 ||
          el.textContent.indexOf("Nénambi Prime") !== -1 ||
          el.textContent.indexOf("Volt Cycle") !== -1 ||
          el.textContent.indexOf("CHRONO-LOCK") !== -1 ||
          el.textContent.indexOf("Orbital Relay") !== -1 ||
          el.textContent.indexOf("RADAR:") !== -1 ||
          el.textContent.indexOf("GAUNTLET") !== -1)
      ) {
        el.textContent = text;
        break;
      }
    }
  }

  function awardMarrowBonus(pts, ore, legacyPts) {
    const mult = state.gauntlet.enabled ? 2 : 1;
    if (window.RFLBridge && typeof window.RFLBridge.syncWallet === "function") {
      window.RFLBridge.syncWallet((pts || 0) * mult, (ore || 0) * mult, (legacyPts || pts || 0) * mult);
    }
  }

  function collectActiveEnemyEntities() {
    const found = [];
    const candidateArrays = [];
    const scope = window.game && typeof window.game === "object" ? window.game : window;
    const keys = [
      "enemies", "droids", "seekers", "hazards", "obstacles", "raiders",
      "targets", "bosses", "threats", "mines", "pumps", "ships"
    ];

    keys.forEach(function (k) {
      if (Array.isArray(window[k])) candidateArrays.push(window[k]);
      if (scope && Array.isArray(scope[k])) candidateArrays.push(scope[k]);
    });

    for (let a = 0; a < candidateArrays.length; a++) {
      const arr = candidateArrays[a];
      for (let i = 0; i < arr.length; i++) {
        const ent = arr[i];
        if (!ent || typeof ent !== "object") continue;
        if (ent.dead === true || ent.destroyed === true || ent.removed === true) continue;
        if (typeof ent.hp === "number" && ent.hp <= 0) continue;
        if (typeof ent.health === "number" && ent.health <= 0) continue;
        const ex = typeof ent.x === "number" ? ent.x : typeof ent.px === "number" ? ent.px : null;
        const ey = typeof ent.y === "number" ? ent.y : typeof ent.py === "number" ? ent.py : null;
        if (typeof ex === "number" && typeof ey === "number") {
          found.push({ ent: ent, arr: arr, idx: i, x: ex, y: ey });
        }
      }
    }
    return found;
  }

  function applyRealTargetDamage(st, fromX, fromY, damageAmount, blastRadius, clearAllInRadius) {
    const now = Date.now();
    if (!clearAllInRadius && now - st.lastAiHitAt < 260) return null;
    st.lastAiHitAt = now;

    const entities = collectActiveEnemyEntities();
    let hitCount = 0;
    let bestTarget = null;
    let bestDist = Infinity;

    for (let i = 0; i < entities.length; i++) {
      const item = entities[i];
      const d = Math.hypot(item.x - fromX, item.y - fromY);
      if (d < bestDist) {
        bestDist = d;
        bestTarget = item;
      }

      if (clearAllInRadius && typeof blastRadius === "number" && d <= blastRadius) {
        hitCount++;
        if (typeof item.hp === "number") {
          item.hp = Math.max(0, item.hp - damageAmount);
          if (item.hp <= 0) item.dead = true;
        } else if (typeof item.health === "number") {
          item.health = Math.max(0, item.health - damageAmount);
          if (item.health <= 0) item.dead = true;
        } else {
          item.dead = true;
        }
        st.hitMarkers.push({ x: item.x, y: item.y, until: now + 380, label: "DROID CLEARED!" });
      }
    }

    if (!clearAllInRadius && bestTarget && bestDist <= (blastRadius || 240)) {
      hitCount++;
      const t = bestTarget.ent;
      if (typeof t.hp === "number") {
        t.hp -= damageAmount;
        if (t.hp <= 0) {
          t.hp = 0;
          t.dead = true;
        }
      } else if (typeof t.health === "number") {
        t.health -= damageAmount;
        if (t.health <= 0) {
          t.health = 0;
          t.dead = true;
        }
      } else if (bestDist < 42) {
        t.dead = true;
      }
      st.hitMarkers.push({ x: bestTarget.x, y: bestTarget.y, until: now + 260, label: "-" + damageAmount });
    }

    if (hitCount > 0) {
      awardMarrowBonus(hitCount * 35, hitCount * 2, hitCount * 35);
    }

    return bestTarget ? { x: bestTarget.x, y: bestTarget.y, hitCount: hitCount } : { x: null, y: null, hitCount: hitCount };
  }

  function isGlobeOrDeckCanvas(canvas) {
    if (!canvas) return true;
    const cid = (canvas.id || "").toLowerCase();
    const cls = (canvas.className || "").toLowerCase();
    if (
      cid.indexOf("globe") !== -1 ||
      cid.indexOf("sky") !== -1 ||
      cid.indexOf("nexus") !== -1 ||
      cid.indexOf("brawler") !== -1 ||
      cls.indexOf("globe") !== -1
    ) {
      return true;
    }

    let p = canvas.parentElement;
    for (let i = 0; i < 4 && p; i++) {
      const txt = (p.innerText || "").toUpperCase();
      if (
        txt.indexOf("VANGUARD DOSSIER") !== -1 ||
        txt.indexOf("START CAMPAIGN") !== -1 ||
        txt.indexOf("MOTHER LUETTA ORDERS") !== -1 ||
        txt.indexOf("MARROW GLOBE") !== -1 ||
        txt.indexOf("GLOBAL COMMAND DECK") !== -1
      ) {
        return true;
      }
      p = p.parentElement;
    }
    return false;
  }

  function detectSectorFromPageText() {
    const bodyText = (document.body ? document.body.innerText || "" : "").toUpperCase();
    if (bodyText.indexOf("ORBITAL RELAY STATION") !== -1 || bodyText.indexOf("CRIMSON STAR CLUSTER") !== -1 || bodyText.indexOf("BANK LEFT") !== -1) {
      return "fleet";
    }
    if (bodyText.indexOf("WAKAN TRENCH") !== -1 || bodyText.indexOf("ABYSSAL DRILL") !== -1 || bodyText.indexOf("DIVE UP") !== -1) {
      return "wakan";
    }
    if (bodyText.indexOf("WOODWARD AVENUE") !== -1 || bodyText.indexOf("313 GRID") !== -1 || bodyText.indexOf("STEER LEFT") !== -1) {
      return "detroit";
    }
    return null;
  }

  function detectSectorForCanvas(canvas) {
    if (!canvas || isGlobeOrDeckCanvas(canvas)) {
      return null;
    }
    const cid = (canvas.id || "").toLowerCase();
    if (cid.indexOf("detroit") !== -1 || cid.indexOf("313") !== -1 || cid.indexOf("race") !== -1) return "detroit";
    if (cid.indexOf("wakan") !== -1 || cid.indexOf("sub") !== -1 || cid.indexOf("trench") !== -1) return "wakan";
    if (cid.indexOf("fleet") !== -1 || cid.indexOf("space") !== -1 || cid.indexOf("star") !== -1) return "fleet";

    let parent = canvas.parentElement;
    for (let i = 0; i < 8 && parent; i++) {
      const txt = (parent.innerText || "").toUpperCase();
      if (txt.indexOf("WOODWARD AVENUE") !== -1 || txt.indexOf("313 GRID") !== -1 || txt.indexOf("VOLT BEAMS") !== -1) {
        return "detroit";
      }
      if (txt.indexOf("WAKAN TRENCH") !== -1 || txt.indexOf("ABYSSAL DRILL") !== -1 || txt.indexOf("HOMING TORPEDOES") !== -1) {
        return "wakan";
      }
      if (
        txt.indexOf("STARFLEET") !== -1 ||
        txt.indexOf("VANGUARD FLEET") !== -1 ||
        txt.indexOf("CRIMSON STAR") !== -1 ||
        txt.indexOf("ORBITAL") !== -1 ||
        txt.indexOf("RELAY STATION") !== -1
      ) {
        return "fleet";
      }
      parent = parent.parentElement;
    }
    return detectSectorFromPageText();
  }

  function findActiveSectorCanvas() {
    const canvases = document.querySelectorAll("canvas");
    let best = null;
    let bestSec = null;
    for (let i = 0; i < canvases.length; i++) {
      const c = canvases[i];
      const sec = detectSectorForCanvas(c);
      if (sec) {
        const rect = c.getBoundingClientRect ? c.getBoundingClientRect() : { width: c.width || 0, height: c.height || 0 };
        const area = (rect.width || c.width || 0) * (rect.height || c.height || 0);
        if (area >= 2000) {
          best = c;
          bestSec = sec;
          break;
        }
      }
    }
    return { canvas: best, sec: bestSec || detectSectorFromPageText() };
  }

  function setLeadPilot(sectorId, pilotKey) {
    const sec = sectorId || state.activeSector || "detroit";
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st || !cfg.pilots[pilotKey]) return;

    // In Detroit, once the 313 is extracted/rebuilding, keep it out until the next chapter unless reset
    if (sec === "detroit" && pilotKey === "primary" && !st.carRebuiltForNextChapter) {
      injectWalkieLine("Zokito: 'Your 313 is still being rebuilt by nanobots—it returns in the next chapter!'");
      return;
    }

    ensureSpritesLoaded();
    st.leadPilot = pilotKey;
    st.morphFlashUntil = Date.now() + 750;
    injectWalkieLine(cfg.pilots[pilotKey].radio);
    syncSectorHudBar(sec);
  }

  function triggerRadarIntercept(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st) return;

    if (state.gauntlet.enabled) {
      injectWalkieLine("⚔ WEEKEND GAUNTLET ACTIVE: AI assists are disabled—clear the lane solo!");
      return;
    }

    ensureSpritesLoaded();
    const now = Date.now();
    st.radarThreatAhead = false;
    st.fastInterceptUntil = now + 2600;
    if (sec === "detroit") {
      st.cycleScoutUntil = now + 2600;
      st.cycleScoutCooldownUntil = now + 12000;
    }
    st.boltStartedAt = now;
    applyRealTargetDamage(st, st.rescueX, st.rescueY, 35, 220, true);
    injectWalkieLine(cfg.pilots.fast.radio);
    awardMarrowBonus(250, 10, 250);
    syncSectorHudBar(sec);
  }

  function triggerHighThreatShowdown(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st) return;

    ensureSpritesLoaded();
    const now = Date.now();
    const topBoss = cfg.bosses[cfg.bosses.length - 1];
    st.activeBossName = topBoss ? topBoss.name : "CHRONO-LOCK";
    st.activeBossUntil = now + 18000;
    st.highThreatUntil = Math.max(st.highThreatUntil, now + 18000);
    st.morphFlashUntil = now + 850;
    if (sec === "detroit") {
      st.zokitoFlankUntil = now + 14000;
    }

    if (window.RFLBridge && typeof window.RFLBridge.announceBoss === "function" && topBoss) {
      window.RFLBridge.announceBoss(sec, topBoss.id);
    }
    injectWalkieLine(topBoss ? topBoss.intro : "HIGH-THREAT SHOWDOWN! Boss wave incoming!");
    syncSectorHudBar(sec);
  }

  function toggleWeekendGauntlet(forceSec) {
    state.gauntlet.enabled = !state.gauntlet.enabled;
    const sec = forceSec || state.activeSector || "detroit";
    const st = state.sectors[sec];

    if (state.gauntlet.enabled) {
      state.gauntlet.currentStreak = 0;
      if (st) {
        st.gauntletFailed = false;
        triggerSectorBoost(sec, true);
      }
      injectWalkieLine("⚔ WEEKEND GAUNTLET ENABLED: No AI assist & no-death run—survive the wave for 2x Marrow rewards!");
    } else {
      if (st) {
        st.gauntletFailed = false;
      }
      injectWalkieLine("🛡 Standard Mode Restored: Vanguard AI assists and nanobot extraction active.");
    }

    saveGauntletState(state.gauntlet);
    syncSectorHudBar(sec);
  }

  function writeHullValue(val) {
    const clamped = Math.max(1, Math.min(100, Math.round(val)));
    try {
      if (typeof window.hull === "number") window.hull = clamped;
      if (window.game && typeof window.game.hull === "number") window.game.hull = clamped;
      if (typeof window.shipHull === "number") window.shipHull = clamped;
    } catch (e) {}
  }

  function getDefaultLeadCoords(sec) {
    const found = findActiveSectorCanvas();
    const c = found.canvas;
    const st = state.sectors[sec];
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 420;
    if (sec === "wakan") {
      return {
        x: w * 0.24,
        y: h * (0.5 + (st ? st.posRatio : 0))
      };
    }
    return {
      x: w * (0.5 + (st ? st.posRatio : 0)),
      y: h * 0.66
    };
  }

  function triggerCousinEmergencyRescue(sectorId, curX, curY) {
    const sec = sectorId || state.activeSector || "detroit";
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st || st.rescuePhase !== "idle") return;

    if (state.gauntlet.enabled) {
      st.gauntletFailed = true;
      state.gauntlet.currentStreak = 0;
      saveGauntletState(state.gauntlet);
      injectWalkieLine("💀 GAUNTLET RUN ENDED: No AI rescue or nanobot rebuild in Weekend Gauntlet mode!");
      syncSectorHudBar(sec);
      return;
    }

    ensureSpritesLoaded();
    const fallback = getDefaultLeadCoords(sec);
    const useX = typeof curX === "number" ? curX : st.hasLiveLeadCoords ? st.rescueX : fallback.x;
    const useY = typeof curY === "number" ? curY : st.hasLiveLeadCoords ? st.rescueY : fallback.y;

    const now = Date.now();
    st.rescuePhase = "tractor";
    st.rescueStartedAt = now;
    st.rescueX = useX;
    st.rescueY = useY;
    st.detonatedThisRun = true;
    st.carRebuiltForNextChapter = false;
    st.nanobotHull = 25;
    writeHullValue(25);

    injectWalkieLine(cfg.rescueCall);
    syncSectorHudBar(sec);
  }

  function advanceSectorBossWave(sec, now) {
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st) return;

    const boss = cfg.bosses[st.bossStageIdx % cfg.bosses.length];
    st.bossStageIdx += 1;
    st.bossesCleared += 1;
    st.nextBossAt += 520;
    st.activeBossName = boss.name;
    st.activeBossUntil = now + 18000;

    // Advancing to a new chapter/wave restores the rebuilt 313 car for Detroit
    if (sec === "detroit") {
      st.carRebuiltForNextChapter = true;
      st.detonatedThisRun = false;
      st.rescuePhase = "idle";
      st.leadPilot = "primary";
      st.zokitoFlankUntil = now + 12000;
    }

    if (state.gauntlet.enabled && !st.gauntletFailed) {
      state.gauntlet.currentStreak += 1;
      if (state.gauntlet.currentStreak > state.gauntlet.bestStreak) {
        state.gauntlet.bestStreak = state.gauntlet.currentStreak;
      }
      saveGauntletState(state.gauntlet);
    }

    if (window.RFLBridge && typeof window.RFLBridge.announceBoss === "function") {
      window.RFLBridge.announceBoss(sec, boss.id);
    }

    injectWalkieLine(boss.intro);
    st.highThreatUntil = Math.max(st.highThreatUntil, now + 18000);
    awardMarrowBonus(boss.pts, boss.ore, boss.pts);
  }

  function readVisibleHullPercent() {
    try {
      if (typeof window.hull === "number") return window.hull;
      if (window.game && typeof window.game.hull === "number") return window.game.hull;
      const bodyTxt = (document.body ? document.body.innerText || "" : "").toUpperCase();
      if (bodyTxt.indexOf("INTERCEPTOR DESTROYED") !== -1) return 0;
      const nodes = document.querySelectorAll("span,div");
      for (let i = 0; i < nodes.length; i++) {
        const t = nodes[i].textContent || "";
        if (nodes[i].children.length === 0 && (t.indexOf("Hull:") !== -1 || t.indexOf("Ship:") !== -1)) {
          const m = t.match(/(?:Hull|Ship):\s*(\d+)%/i);
          if (m) return parseInt(m[1], 10);
        }
      }
    } catch (e) {}
    return 100;
  }

  function isBossEncounterActive() {
    const txt = (document.body ? document.body.innerText || "" : "").toUpperCase();
    return (
      txt.indexOf("CYCLE: 1 (BOSS)") !== -1 ||
      txt.indexOf("DREADNOUGHT ON SONAR") !== -1 ||
      txt.indexOf("HAS APPEARED!") !== -1 ||
      txt.indexOf("BOSS INBOUND") !== -1
    );
  }

  function steerActiveSector(dirSign) {
    const sec = state.activeSector || "detroit";
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st) return;
    const step = (cfg.pilots[st.leadPilot] || cfg.pilots.primary).steerStep;
    st.posRatio = Math.max(-0.22, Math.min(0.22, st.posRatio + dirSign * step));
  }

  function triggerSectorBoost(sectorId, fullLaunch) {
    const sec = sectorId || state.activeSector || "detroit";
    const st = state.sectors[sec];
    if (!st) return;
    const now = Date.now();
    if (fullLaunch) {
      st.launchStartedAt = now;
      st.distanceMeters = 0;
      st.bossStageIdx = 0;
      st.bossesCleared = 0;
      st.nextBossAt = 480;
      st.soloWindowMeters = 240;
      st.nextCycleBuildupAt = 240;
      st.cycleScoutUntil = 0;
      st.cycleScoutCooldownUntil = 0;
      st.zokitoFlankUntil = 0;
      st.carRebuiltForNextChapter = true;
      st.activeBossName = "";
      st.activeBossUntil = 0;
      st.nextRadarAt = 280;
      st.radarThreatAhead = false;
      st.detonatedThisRun = false;
      st.rescuePhase = "idle";
      st.hasLiveLeadCoords = false;
      st.leadPilot = "primary";
      st.highThreatUntil = 0;
      st.gauntletFailed = false;
    }
    st.boostUntil = Math.max(st.boostUntil, now + 1300);
  }

  function triggerSectorStrike(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    const st = state.sectors[sec];
    if (st) {
      st.boltStartedAt = Date.now();
      applyRealTargetDamage(st, st.rescueX, st.rescueY, 25, 160, false);
    }
  }

  function triggerSectorShockwave(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    const st = state.sectors[sec];
    if (st) {
      st.shockwaveUntil = Math.max(st.shockwaveUntil, Date.now() + 650);
      applyRealTargetDamage(st, st.rescueX, st.rescueY, 45, 175, true);
    }
  }

  function drawCrispBolt(ctx, x1, y1, x2, y2, steps, spread, outerCol, coreCol) {
    ctx.strokeStyle = outerCol || "rgba(56, 189, 248, 0.92)";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const jx = x1 + (x2 - x1) * t + ((i % 2 === 0 ? 1 : -1) * spread * (1 - t * 0.4));
      const jy = y1 + (y2 - y1) * t;
      ctx.lineTo(jx, jy);
    }
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = coreCol || "rgba(255, 255, 255, 0.98)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  function drawSolarPlasmaLances(ctx, x, y, topY, alpha) {
    [-14, 14].forEach(function (ox) {
      const grad = ctx.createLinearGradient(x + ox, y, x + ox, topY);
      grad.addColorStop(0, "rgba(254, 240, 138, " + alpha.toFixed(3) + ")");
      grad.addColorStop(0.5, "rgba(251, 146, 60, " + (alpha * 0.92).toFixed(3) + ")");
      grad.addColorStop(1, "rgba(244, 63, 94, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(x + ox - 3.5, topY, 7, y - topY);

      ctx.fillStyle = "rgba(255, 255, 255, " + (alpha * 0.95).toFixed(3) + ")";
      ctx.fillRect(x + ox - 1.2, topY + 6, 2.4, y - topY - 6);
    });
  }

  function drawTwinThrusters(ctx, x, y, angle, now, isBoosting, scale) {
    const s = scale || 1;
    const plumeLen = ((isBoosting ? 28 : 16) + Math.sin(now * 0.04) * 4) * s;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    [-7 * s, 7 * s].forEach(function (ox) {
      const grad = ctx.createLinearGradient(ox, 16 * s, ox, 16 * s + plumeLen);
      grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
      grad.addColorStop(0.35, "rgba(56, 189, 248, 0.88)");
      grad.addColorStop(1, "transparent");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(ox - 4 * s, 16 * s);
      ctx.quadraticCurveTo(ox, 16 * s + plumeLen * 1.15, ox + 4 * s, 16 * s);
      ctx.closePath();
      ctx.fill();
    });

    ctx.restore();
  }

  function drawCraftSpriteOrFallback(ctx, pilotCfg, x, y, w, h, angle, autoRotateHorizontal) {
    const spriteKey = pilotCfg && pilotCfg.spriteKey;
    if (spriteKey && isSpriteReady(spriteKey)) {
      const img = state.sprites[spriteKey];
      ctx.save();
      const aura = ctx.createRadialGradient(x, y, 4, x, y, Math.max(w, h) * 0.65);
      aura.addColorStop(0, (pilotCfg.glow || "#fde047") + "42");
      aura.addColorStop(1, "transparent");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(w, h) * 0.65, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(x, y);
      if (angle) ctx.rotate(angle);
      if (autoRotateHorizontal && img.naturalWidth > img.naturalHeight * 1.05) {
        ctx.rotate(-Math.PI / 2);
        ctx.drawImage(img, -h * 0.5, -w * 0.5, h, w);
      } else {
        ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
      }
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.translate(x, y);
    if (angle) ctx.rotate(angle);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, Math.max(w, h) * 0.68);
    aura.addColorStop(0, (pilotCfg.glow || "#7dd3fc") + "48");
    aura.addColorStop(1, "transparent");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(w, h) * 0.68, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = pilotCfg.accent || "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -h * 0.5);
    ctx.lineTo(w * 0.44, h * 0.14);
    ctx.lineTo(w * 0.32, h * 0.46);
    ctx.lineTo(-w * 0.32, h * 0.46);
    ctx.lineTo(-w * 0.44, h * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pilotCfg.glow || "#7dd3fc";
    ctx.beginPath();
    ctx.arc(0, -h * 0.04, w * 0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function applySeparationBuffer(leadX, leadY, allyX, allyY, minDist) {
    const dx = allyX - leadX;
    const dy = allyY - leadY;
    const dist = Math.hypot(dx, dy);
    if (dist < minDist) {
      const safeDist = dist < 0.001 ? 1 : dist;
      const nx = dist < 0.001 ? 0.707 : dx / safeDist;
      const ny = dist < 0.001 ? 0.707 : dy / safeDist;
      return {
        x: leadX + nx * minDist,
        y: leadY + ny * minDist
      };
    }
    return { x: allyX, y: allyY };
  }

  function stepSectorLogic(sec, now) {
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st) return;

    if (!st.lastTickAt) st.lastTickAt = now;
    const dtSec = Math.min(0.25, (now - st.lastTickAt) * 0.001);
    st.lastTickAt = now;

    const isBoosting =
      now < st.boostUntil ||
      (window.RFLBridge &&
        window.RFLBridge.isTurboActive &&
        window.RFLBridge.isTurboActive());

    st.distanceMeters += dtSec * (isBoosting ? 185 : 95);

    if (!state.gauntlet.enabled) {
      if (sec === "detroit") {
        // After the solo opening run, motorcycle shoots ahead when droid buildup is detected
        if (
          st.distanceMeters >= st.nextCycleBuildupAt &&
          now > st.cycleScoutCooldownUntil &&
          now > st.cycleScoutUntil
        ) {
          st.nextCycleBuildupAt += 320;
          st.cycleScoutUntil = now + 2600;
          st.cycleScoutCooldownUntil = now + 11000;
          st.radarThreatAhead = true;
          applyRealTargetDamage(st, st.rescueX, st.rescueY, 20, 200, true);
          injectWalkieLine(cfg.pilots.fast.radio);
        }
      } else {
        if (!st.radarThreatAhead && st.distanceMeters >= st.nextRadarAt) {
          st.radarThreatAhead = true;
          st.nextRadarAt += 550;
          st.fastInterceptUntil = now + 2600;
          applyRealTargetDamage(st, st.rescueX, st.rescueY, 20, 190, true);
          injectWalkieLine(cfg.pilots.fast.radio);
        }
      }

      if (st.radarThreatAhead && now > st.fastInterceptUntil && now > st.cycleScoutUntil) {
        st.radarThreatAhead = false;
      }
    }

    if (st.distanceMeters >= st.nextBossAt || (isBossEncounterActive() && st.bossStageIdx === 0)) {
      advanceSectorBossWave(sec, now);
    }

    if (now - st.lastHullCheckAt > 350) {
      st.lastHullCheckAt = now;
      const curHull = readVisibleHullPercent();
      if (curHull <= 18 && st.rescuePhase === "idle" && !st.detonatedThisRun && st.leadPilot === "primary") {
        triggerCousinEmergencyRescue(sec);
      }
    }

    if (st.rescuePhase !== "idle") {
      const elapsed = now - st.rescueStartedAt;
      if (st.rescuePhase === "tractor" && elapsed >= 1100) {
        st.rescuePhase = "detonate";
        st.rescueStartedAt = now;
        st.shockwaveUntil = now + 950;
        applyRealTargetDamage(st, st.rescueX, st.rescueY, 999, 240, true);
        awardMarrowBonus(500, 25, 500);
        injectWalkieLine(cfg.rescueDone);
      } else if (st.rescuePhase === "detonate" && elapsed >= 900) {
        if (sec === "detroit") {
          // Teleport to Zokito's craft & keep 313 rebuilding via nanobots until next chapter
          st.rescuePhase = "nanobots_waiting_chapter";
          st.leadPilot = "heavy1";
          st.zokitoFlankUntil = Math.max(st.zokitoFlankUntil, now + 18000);
        } else {
          st.rescuePhase = "nanobots";
          st.rescueStartedAt = now;
          st.leadPilot = sec === "fleet" ? "heavy1" : "heavy2";
        }
      } else if (st.rescuePhase === "nanobots_waiting_chapter") {
        // Nanobots rebuild slowly in background while Marcus rides with Zokito; 313 returns next chapter
        st.nanobotHull = Math.min(99, st.nanobotHull + dtSec * 8);
      } else if (st.rescuePhase === "nanobots") {
        st.nanobotHull = Math.min(100, st.nanobotHull + dtSec * 34);
        writeHullValue(st.nanobotHull);
        if (st.nanobotHull >= 100) {
          st.rescuePhase = "idle";
          st.leadPilot = "primary";
          st.morphFlashUntil = now + 750;
          injectWalkieLine(cfg.pilots.primary.radio);
        }
      }
    }
  }

  function renderSectorSquadLayer(ctx, canvas, sec, frameTs) {
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!ctx || !canvas || !cfg || !st) return;

    if (typeof frameTs === "number" && st.lastFrameTs === frameTs) return;
    if (typeof frameTs === "number") st.lastFrameTs = frameTs;

    state.activeSector = sec;
    const now = Date.now();
    stepSectorLogic(sec, now);

    const launchElapsed = now - st.launchStartedAt;
    const isLaunching = launchElapsed >= 0 && launchElapsed <= 550;
    const isBoosting =
      now < st.boostUntil ||
      (window.RFLBridge &&
        window.RFLBridge.isTurboActive &&
        window.RFLBridge.isTurboActive());

    const w = canvas.width || 360;
    const h = canvas.height || 420;
    const isHorizontalSideScroll = sec === "wakan";
    const assistsAllowed = !state.gauntlet.enabled;

    const leadX = isHorizontalSideScroll ? w * 0.24 : w * (0.5 + st.posRatio);
    const leadY = isHorizontalSideScroll ? h * (0.5 + st.posRatio) : h * 0.66;
    if (st.rescuePhase === "idle") {
      st.rescueX = leadX;
      st.rescueY = leadY;
      st.hasLiveLeadCoords = true;
    }

    const boltElapsed = now - st.boltStartedAt;
    const isBolting = boltElapsed >= 0 && boltElapsed <= 130;
    const isShocking =
      now < st.shockwaveUntil ||
      (window.RFLBridge &&
        window.RFLBridge.isShieldActive &&
        window.RFLBridge.isShieldActive());

    const inDetroitSoloOpening = sec === "detroit" && st.distanceMeters < st.soloWindowMeters && now > st.cycleScoutUntil;
    const cycleScoutActive =
      assistsAllowed &&
      (now < st.cycleScoutUntil || (sec !== "detroit" && now < st.fastInterceptUntil));

    const showFastAssist = assistsAllowed && st.leadPilot !== "fast" && (sec !== "detroit" || cycleScoutActive);
    const showHeavyAssist =
      assistsAllowed &&
      st.leadPilot !== "heavy1" &&
      st.leadPilot !== "heavy2" &&
      (!inDetroitSoloOpening) &&
      (sec !== "detroit" || now < st.zokitoFlankUntil || now < st.activeBossUntil);

    const activeScoutUntil = sec === "detroit" ? st.cycleScoutUntil : st.fastInterceptUntil;
    const rawScoutT = cycleScoutActive && now < activeScoutUntil ? 1 - (activeScoutUntil - now) / 2600 : 0;
    const scoutArc = rawScoutT > 0 ? Math.sin(rawScoutT * Math.PI) : 0;

    const rawFastX = isHorizontalSideScroll
      ? scoutArc > 0
        ? Math.min(w * 0.84, leadX + 45 + scoutArc * 145)
        : leadX + 24
      : scoutArc > 0
        ? Math.min(w * 0.82, Math.max(w * 0.18, leadX + 28 + Math.sin(rawScoutT * Math.PI * 2) * 24))
        : Math.max(w * 0.18, leadX - 64);

    const rawFastY = isHorizontalSideScroll
      ? Math.max(h * 0.18, leadY - 58)
      : scoutArc > 0
        ? Math.max(42, leadY - 34 - scoutArc * 150)
        : leadY + 12;

    const rawHeavyX = isHorizontalSideScroll
      ? Math.max(w * 0.14, leadX - 36)
      : Math.min(w * 0.82, leadX + 66);

    const rawHeavyY = isHorizontalSideScroll
      ? Math.min(h * 0.82, leadY + 58)
      : Math.min(h * 0.86, leadY + 38);

    const fastPos = scoutArc > 0.25 ? { x: rawFastX, y: rawFastY } : applySeparationBuffer(leadX, leadY, rawFastX, rawFastY, 68);
    const heavyPos = applySeparationBuffer(leadX, leadY, rawHeavyX, rawHeavyY, 72);

    const fastAutoFiring = showFastAssist && (now % 900 < 170 || scoutArc > 0);
    const heavyAutoFiring = showHeavyAssist && ((now + 450) % 1050 < 170);

    if (fastAutoFiring || heavyAutoFiring) {
      applyRealTargetDamage(st, leadX, leadY, 15, 220, false);
    }

    if ((showFastAssist || showHeavyAssist) && now - st.lastWingmanCalloutAt > 9500) {
      st.lastWingmanCalloutAt = now;
      st.wingmanCalloutIdx += 1;
      const talker = showFastAssist && st.wingmanCalloutIdx % 2 === 1 ? cfg.pilots.fast : cfg.pilots.heavy1;
      injectWalkieLine(talker.radio);
    }

    const launchT = isLaunching ? launchElapsed / 550 : 1;
    const fishtailAngle =
      isLaunching && sec === "detroit"
        ? Math.sin(launchT * Math.PI * 3) * (1 - launchT) * 0.14
        : 0;
    const fishtailOffsetX =
      isLaunching && sec === "detroit"
        ? Math.sin(launchT * Math.PI * 3) * (1 - launchT) * 10
        : 0;

    if (sec === "detroit" && (isLaunching || isBoosting || showFastAssist || st.leadPilot === "fast") && now - st.lastSkidAt > 42) {
      st.lastSkidAt = now;
      st.skidMarks.push({
        x: leadX + fishtailOffsetX,
        y: leadY + 22,
        cycleX: st.leadPilot === "fast" ? leadX + fishtailOffsetX : fastPos.x,
        cycleY: (st.leadPilot === "fast" ? leadY : fastPos.y) + 30,
        alpha: 0.45,
        hasCycle: showFastAssist || st.leadPilot === "fast"
      });
      if (st.skidMarks.length > 22) st.skidMarks.shift();
    }

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (sec === "detroit") {
      const scrollSpeed = isBoosting ? 7.5 : 3.6;
      for (let i = st.skidMarks.length - 1; i >= 0; i--) {
        const m = st.skidMarks[i];
        m.y += scrollSpeed;
        m.cycleY += scrollSpeed;
        m.alpha -= 0.022;
        if (m.alpha <= 0 || m.y > h) {
          st.skidMarks.splice(i, 1);
          continue;
        }
        if (st.leadPilot === "primary") {
          ctx.fillStyle = "rgba(9, 13, 22, " + m.alpha.toFixed(3) + ")";
          ctx.fillRect(m.x - 11, m.y, 4, 8);
          ctx.fillRect(m.x + 7, m.y, 4, 8);
        }
        if (m.hasCycle) {
          ctx.fillStyle = "rgba(168, 85, 247, " + (m.alpha * 0.85).toFixed(3) + ")";
          ctx.fillRect(m.cycleX - 3, m.cycleY, 6, 11);
        }
      }
    }

    const activeLeadX = leadX + fishtailOffsetX;

    if (st.leadPilot === "fast") {
      drawCraftSpriteOrFallback(
        ctx,
        cfg.pilots.fast,
        activeLeadX,
        leadY,
        isHorizontalSideScroll ? 64 : 54,
        isHorizontalSideScroll ? 42 : 84,
        isHorizontalSideScroll ? 0 : fishtailAngle,
        sec === "detroit"
      );
      if (sec === "detroit") {
        drawTwinThrusters(ctx, activeLeadX, leadY + 14, fishtailAngle, now, isBoosting, 1.2);
      }
    } else if (st.leadPilot === "heavy1" || st.leadPilot === "heavy2") {
      const isAmina = sec === "fleet" && st.leadPilot === "heavy1";
      drawCraftSpriteOrFallback(
        ctx,
        cfg.pilots[st.leadPilot],
        activeLeadX,
        leadY,
        isHorizontalSideScroll ? 70 : isAmina ? 68 : 58,
        isHorizontalSideScroll ? 44 : isAmina ? 90 : 84,
        isHorizontalSideScroll ? 0 : fishtailAngle,
        sec === "detroit" || sec === "fleet"
      );
    } else if (sec === "detroit" && (isBoosting || isLaunching)) {
      drawTwinThrusters(ctx, activeLeadX, leadY, fishtailAngle, now, isBoosting, 1);
    }

    if (showFastAssist) {
      const weave = Math.sin(now * 0.007) * 3;
      const fx = isHorizontalSideScroll ? fastPos.x : fastPos.x + weave;
      const fy = isHorizontalSideScroll ? fastPos.y + weave : fastPos.y;
      drawCraftSpriteOrFallback(
        ctx,
        cfg.pilots.fast,
        fx,
        fy,
        isHorizontalSideScroll ? 62 : 52,
        isHorizontalSideScroll ? 38 : 82,
        0,
        sec === "detroit"
      );

      if (scoutArc > 0.15) {
        ctx.strokeStyle = "rgba(232, 121, 249, 0.85)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(fx, fy - 12, 20 + scoutArc * 9, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (fastAutoFiring) {
        if (isHorizontalSideScroll) {
          drawCrispBolt(ctx, fx + 24, fy, Math.min(w - 16, fx + 135), fy, 4, 5, cfg.pilots.fast.boltOuter, cfg.pilots.fast.boltCore);
        } else {
          drawCrispBolt(ctx, fx, fy - 24, fx, Math.max(24, fy - 115), 4, 6, cfg.pilots.fast.boltOuter, cfg.pilots.fast.boltCore);
        }
      }
    }

    if (showHeavyAssist) {
      const isAmina = sec === "fleet";
      const hx = heavyPos.x;
      const hy = heavyPos.y;
      const distFromFast = showFastAssist ? Math.hypot(hx - fastPos.x, hy - fastPos.y) : 999;
      if (distFromFast >= 36) {
        drawCraftSpriteOrFallback(
          ctx,
          cfg.pilots.heavy1,
          hx,
          hy,
          isHorizontalSideScroll ? 70 : isAmina ? 68 : 58,
          isHorizontalSideScroll ? 44 : isAmina ? 90 : 84,
          0,
          sec === "detroit" || sec === "fleet"
        );
      }

      if (heavyAutoFiring) {
        if (isHorizontalSideScroll) {
          drawCrispBolt(ctx, hx + 26, hy, Math.min(w - 16, hx + 140), hy, 4, 6, cfg.pilots.heavy1.boltOuter, cfg.pilots.heavy1.boltCore);
        } else if (sec === "detroit" || sec === "fleet") {
          drawSolarPlasmaLances(ctx, hx, hy - 26, Math.max(40, hy - 110), 0.9);
        } else {
          drawCrispBolt(ctx, hx, hy - 24, hx, Math.max(40, hy - 110), 4, 6, cfg.pilots.heavy1.boltOuter, cfg.pilots.heavy1.boltCore);
        }
      }
    }

    if (st.rescuePhase !== "idle") {
      const elapsed = now - st.rescueStartedAt;

      if (st.rescuePhase === "tractor") {
        const rescuerX = isHorizontalSideScroll ? st.rescueX + 12 : Math.max(46, st.rescueX - 62);
        const rescuerY = isHorizontalSideScroll ? Math.max(44, st.rescueY - 56) : st.rescueY - 12;
        const rescuerPilot = sec === "fleet" ? cfg.pilots.heavy1 : cfg.pilots.heavy2;

        drawCraftSpriteOrFallback(
          ctx,
          rescuerPilot,
          rescuerX,
          rescuerY,
          isHorizontalSideScroll ? 72 : 64,
          isHorizontalSideScroll ? 44 : 88,
          0,
          sec === "detroit" || sec === "fleet"
        );

        ctx.strokeStyle = "rgba(56, 189, 248, 0.95)";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(rescuerX, rescuerY);
        ctx.lineTo(st.rescueX, st.rescueY);
        ctx.stroke();

        ctx.strokeStyle = "rgba(253, 224, 71, 0.9)";
        ctx.lineWidth = 1.4;
        ctx.stroke();
      } else if (st.rescuePhase === "detonate") {
        const boomT = Math.min(1, elapsed / 900);
        const boomX = isHorizontalSideScroll ? st.rescueX + boomT * 120 : st.rescueX;
        const boomY = isHorizontalSideScroll ? st.rescueY : st.rescueY + boomT * 65;
        const boomR = 26 + boomT * 95;
        const boomAlpha = Math.max(0, 1 - boomT);

        const grad = ctx.createRadialGradient(boomX, boomY, 4, boomX, boomY, boomR);
        grad.addColorStop(0, "rgba(255, 255, 255, " + boomAlpha.toFixed(3) + ")");
        grad.addColorStop(0.4, "rgba(251, 146, 60, " + (boomAlpha * 0.92).toFixed(3) + ")");
        grad.addColorStop(0.75, "rgba(56, 189, 248, " + (boomAlpha * 0.7).toFixed(3) + ")");
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(boomX, boomY, boomR, 0, Math.PI * 2);
        ctx.fill();
      } else if (st.rescuePhase === "nanobots_waiting_chapter") {
        ctx.fillStyle = "#fef08a";
        ctx.font = "800 8px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("313 REBUILDING VIA NANOBOTS (" + Math.round(st.nanobotHull) + "% • NEXT CHAPTER)", activeLeadX, leadY + 46);
      } else if (st.rescuePhase === "nanobots") {
        for (let b = 0; b < 10; b++) {
          const ang = now * 0.008 + (b * Math.PI * 2) / 10;
          const bx = activeLeadX + Math.cos(ang) * 34;
          const by = leadY + Math.sin(ang) * 28;
          ctx.fillStyle = "#2dd4bf";
          ctx.beginPath();
          ctx.arc(bx, by, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = "#fef08a";
        ctx.font = "800 9px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("NANOBOTS REBUILDING SHIP: " + Math.round(st.nanobotHull) + "%", activeLeadX, leadY + 44);
      }
    }

    if (isBolting) {
      const alpha = Math.max(0, 1 - boltElapsed / 130);
      const pCfg = cfg.pilots[st.leadPilot] || cfg.pilots.primary;

      if (isHorizontalSideScroll) {
        drawCrispBolt(ctx, activeLeadX + 26, leadY, Math.min(w - 20, activeLeadX + 120), leadY, 4, 6, pCfg.boltOuter, pCfg.boltCore);
      } else if (st.leadPilot === "heavy1" && (sec === "detroit" || sec === "fleet")) {
        drawSolarPlasmaLances(ctx, activeLeadX, leadY - 30, Math.max(46, leadY - 92), alpha);
      } else {
        drawCrispBolt(ctx, activeLeadX, leadY - 26, activeLeadX, Math.max(46, leadY - 92), 4, 7, pCfg.boltOuter, pCfg.boltCore);
      }
    }

    if (isShocking || now < st.morphFlashUntil) {
      const wavePulse = 0.8 + 0.2 * Math.sin(now * 0.025);
      ctx.strokeStyle =
        now < st.morphFlashUntil
          ? "rgba(251, 191, 36, 0.9)"
          : "rgba(125, 211, 252, 0.85)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(activeLeadX, leadY, 50 * wavePulse, 40 * wavePulse, fishtailAngle, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (let mIdx = st.hitMarkers.length - 1; mIdx >= 0; mIdx--) {
      const hm = st.hitMarkers[mIdx];
      if (now > hm.until) {
        st.hitMarkers.splice(mIdx, 1);
        continue;
      }
      ctx.fillStyle = "#fde047";
      ctx.font = "800 8px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(hm.label, hm.x, hm.y - 10);
    }

    if (st.activeBossName && now < st.activeBossUntil) {
      ctx.fillStyle = "rgba(69, 26, 3, 0.9)";
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(w * 0.5 - 106, 30, 212, 16, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fef08a";
      ctx.font = "800 8px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("☠ BOSS: " + st.activeBossName, w * 0.5, 41);
    }

    if (st.radarThreatAhead && assistsAllowed) {
      ctx.fillStyle = "rgba(127, 29, 29, 0.9)";
      ctx.strokeStyle = "#f87171";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(w * 0.5 - 110, 8, 220, 18, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fef08a";
      ctx.font = "800 8px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(cfg.radarLabel, w * 0.5, 20);
    }

    ctx.restore();
  }

  function syncSectorHudBar(forceSec) {
    try {
      const found = findActiveSectorCanvas();
      const targetCanvas = found.canvas;
      const sec = forceSec || found.sec || detectSectorFromPageText();
      if (!sec) return;
      state.activeSector = sec;

      const cfg = SECTOR_CONFIGS[sec];
      const st = state.sectors[sec];
      let bar = document.getElementById("rfl-sector-squad-bar");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "rfl-sector-squad-bar";
        bar.style.cssText =
          "margin:6px auto;max-width:440px;background:#0b1120;border:1px solid #38bdf8;border-radius:9px;padding:6px 8px;color:#f8fafc;font:700 10px/1.2 system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;gap:5px";
        if (targetCanvas && targetCanvas.parentElement) {
          targetCanvas.parentElement.insertBefore(bar, targetCanvas.nextSibling);
        } else if (document.body) {
          document.body.appendChild(bar);
        }
      }

      const activePilot = cfg.pilots[st.leadPilot] || cfg.pilots.primary;
      const bossWaveNum = Math.min(cfg.bosses.length, (st.bossStageIdx % cfg.bosses.length) + 1);
      const nextBossObj = cfg.bosses[st.bossStageIdx % cfg.bosses.length];
      const gOn = state.gauntlet.enabled;

      function chipStyle(key) {
        return st.leadPilot === key
          ? "background:#f59e0b;color:#090d16;border:1px solid #fef08a;border-radius:6px;padding:4px 7px;font-weight:900;cursor:pointer"
          : "background:#1e293b;color:#e2e8f0;border:1px solid #475569;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer";
      }

      bar.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px">' +
        '<span style="color:#fde047">👑 LEAD: ' +
        activePilot.short.toUpperCase() +
        " • " +
        Math.floor(st.distanceMeters) +
        "m • BOSS " +
        bossWaveNum +
        "/" +
        cfg.bosses.length +
        (nextBossObj ? " (" + nextBossObj.name + ")" : "") +
        "</span>" +
        '<span style="color:#38bdf8">TWEAKS v' +
        TWEAKS_VERSION +
        (gOn ? " • GAUNTLET x2 (Streak " + state.gauntlet.currentStreak + ")" : " • Cleared: " + st.bossesCleared) +
        "</span>" +
        "</div>" +
        '<div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center">' +
        '<button type="button" data-act="lead:primary" style="' + chipStyle("primary") + '">' + cfg.pilots.primary.short + "</button>" +
        '<button type="button" data-act="lead:fast" style="' + chipStyle("fast") + '">' + cfg.pilots.fast.short + "</button>" +
        '<button type="button" data-act="lead:heavy1" style="' + chipStyle("heavy1") + '">' + cfg.pilots.heavy1.short + "</button>" +
        '<button type="button" data-act="lead:heavy2" style="' + chipStyle("heavy2") + '">' + cfg.pilots.heavy2.short + "</button>" +
        '<button type="button" data-act="intercept" style="background:' +
        (st.radarThreatAhead && !gOn ? "#dc2626" : "#311042") +
        ';color:#fef08a;border:1px solid #a855f7;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">' +
        (st.radarThreatAhead && !gOn ? "⚠ INTERCEPT!" : cfg.interceptBtn) +
        "</button>" +
        '<button type="button" data-act="showdown" style="background:#451a03;color:#fde047;border:1px solid #f59e0b;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">Boss Wave</button>' +
        '<button type="button" data-act="rescue" style="background:#082f49;color:#7dd3fc;border:1px solid #38bdf8;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">' + cfg.rescueBtn + "</button>" +
        '<button type="button" data-act="gauntlet" style="background:' +
        (gOn ? "#991b1b" : "#1e293b") +
        ";color:" +
        (gOn ? "#fef08a" : "#cbd5e1") +
        ';border:1px solid #f59e0b;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">' +
        (gOn ? "⚔ Gauntlet: ON" : "⚔ Gauntlet") +
        "</button>" +
        "</div>";

      bar.querySelectorAll("button[data-act]").forEach(function (btn) {
        btn.onclick = function () {
          const act = btn.getAttribute("data-act");
          if (act.indexOf("lead:") === 0) {
            setLeadPilot(sec, act.split(":")[1]);
          } else if (act === "intercept") {
            triggerRadarIntercept(sec);
          } else if (act === "showdown") {
            triggerHighThreatShowdown(sec);
          } else if (act === "rescue") {
            triggerCousinEmergencyRescue(sec);
          } else if (act === "gauntlet") {
            toggleWeekendGauntlet(sec);
          }
        };
      });
    } catch (e) {}
  }

  function installTweaksHook() {
    if (!state.rafHooked && typeof window.requestAnimationFrame === "function") {
      state.rafHooked = true;
      const origRAF = window.requestAnimationFrame;
      window.requestAnimationFrame = function (cb) {
        return origRAF.call(window, function (ts) {
          const out = cb(ts);
          try {
            const canvases = document.querySelectorAll("canvas");
            for (let i = 0; i < canvases.length; i++) {
              const c = canvases[i];
              const sec = detectSectorForCanvas(c);
              if (sec) {
                const ctx = c.getContext("2d");
                if (ctx) renderSectorSquadLayer(ctx, c, sec, ts);
              }
            }
          } catch (e) {}
          return out;
        });
      };
    }
  }

  function bindSectorActionTriggers() {
    document.addEventListener(
      "click",
      function (ev) {
        const el =
          ev.target && ev.target.closest
            ? ev.target.closest("button,[role='button'],.btn")
            : ev.target;
        if (!el) return;
        const txt = ((el.textContent || "") + " " + (el.id || "")).toLowerCase();

        if (txt.indexOf("1. detroit") !== -1) {
          state.activeSector = "detroit";
          triggerSectorBoost("detroit", true);
          setTimeout(function () { syncSectorHudBar("detroit"); }, 80);
        } else if (txt.indexOf("2. wakan") !== -1) {
          state.activeSector = "wakan";
          triggerSectorBoost("wakan", true);
          setTimeout(function () { syncSectorHudBar("wakan"); }, 80);
        } else if (txt.indexOf("3. fleet") !== -1) {
          state.activeSector = "fleet";
          triggerSectorBoost("fleet", true);
          setTimeout(function () { syncSectorHudBar("fleet"); }, 80);
        }

        if (txt.indexOf("steer left") !== -1 || txt.indexOf("dive up") !== -1 || txt.indexOf("bank left") !== -1) {
          steerActiveSector(-1);
        } else if (txt.indexOf("steer right") !== -1 || txt.indexOf("dive down") !== -1 || txt.indexOf("bank right") !== -1) {
          steerActiveSector(1);
        }

        if (txt.indexOf("turbo") !== -1 || txt.indexOf("boost") !== -1) {
          triggerSectorBoost(state.activeSector, false);
        }
        if (
          txt.indexOf("volt") !== -1 ||
          txt.indexOf("torpedo") !== -1 ||
          txt.indexOf("laser") !== -1 ||
          txt.indexOf("seeker") !== -1 ||
          txt.indexOf("fire weapons") !== -1
        ) {
          triggerSectorStrike(state.activeSector);
        }
        if (txt.indexOf("shockwave") !== -1 || txt.indexOf("shield") !== -1 || txt.indexOf("aegis") !== -1) {
          triggerSectorShockwave(state.activeSector);
        }
      },
      true
    );
  }

  function bootTweaks() {
    ensureSpritesLoaded();
    bindSectorActionTriggers();
    installTweaksHook();
    setTimeout(function () { syncSectorHudBar(); }, 300);

    setInterval(function () {
      const found = findActiveSectorCanvas();
      const sec = found.sec || detectSectorFromPageText();
      if (sec) {
        state.activeSector = sec;
      }
      syncSectorHudBar(sec);
    }, 300);

    window.RFLGameTweaks = {
      version: TWEAKS_VERSION,
      setLeadPilot: setLeadPilot,
      triggerRadarIntercept: triggerRadarIntercept,
      triggerHighThreatShowdown: triggerHighThreatShowdown,
      triggerCousinEmergencyRescue: triggerCousinEmergencyRescue,
      triggerSectorBoost: triggerSectorBoost,
      triggerSectorStrike: triggerSectorStrike,
      triggerSectorShockwave: triggerSectorShockwave,
      toggleWeekendGauntlet: toggleWeekendGauntlet,
      isGauntletActive: function () {
        return state.gauntlet.enabled;
      },
      reloadSprites: function () {
        state.sprites = {};
        ensureSpritesLoaded(true);
      }
    };

    if (window.RFLBridge) {
      window.RFLBridge.tweaks = window.RFLGameTweaks;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootTweaks);
  } else {
    bootTweaks();
  }
})();
