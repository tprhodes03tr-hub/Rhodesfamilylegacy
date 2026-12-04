(function initRFLGameTweaks() {
  "use strict";

  const TWEAKS_VERSION = "4.2.0";
  const SPRITE_RETRY_TAG = "?v=20261204o";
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
      formationOffsets: {
        primary: { dx: 0, dy: 0 },
        fast: { dx: 48, dy: -28 },
        heavy1: { dx: -26, dy: 34 },
        heavy2: { dx: -26, dy: -34 }
      },
      pilots: {
        primary: {
          id: "primary",
          short: "313 Car",
          spriteKey: null,
          steerStep: 0.075,
          radio: "Marcus Prime (313): 'Running solo on Woodward—watching the grid for droid buildups.'"
        },
        fast: {
          id: "fast",
          short: "Volt Cycle",
          spriteKey: "cycle",
          steerStep: 0.095,
          radio: "Volt Cycle: 'Droid buildup spotted ahead! Shooting up to clear the path and report threats!'"
        },
        heavy1: {
          id: "heavy1",
          short: "Zokito",
          spriteKey: "zokitoStar",
          steerStep: 0.074,
          radio: "Zokito: 'Coming up on your flank—helping take down these droids!'"
        },
        heavy2: {
          id: "heavy2",
          short: "Zokito Escort",
          spriteKey: "xochitl",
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
      formationOffsets: {
        primary: { dx: 0, dy: 0 },
        fast: { dx: 54, dy: -36 },
        heavy1: { dx: -24, dy: 42 },
        heavy2: { dx: -34, dy: -42 }
      },
      pilots: {
        primary: {
          id: "primary",
          short: "Wakan Sub",
          spriteKey: null,
          steerStep: 0.075,
          radio: "Wakan (Trench): 'Helm back on the Abyssal Sub—deep-sonar and torpedoes locked!'"
        },
        fast: {
          id: "fast",
          short: "Nénambi",
          spriteKey: "nenambiCruiser",
          steerStep: 0.095,
          radio: "Nénambi Prime: 'Sweeping ahead in the upper trench—firing on targets and falling back!'"
        },
        heavy1: {
          id: "heavy1",
          short: "Symbiote Rig",
          spriteKey: "symbioteRig",
          steerStep: 0.072,
          radio: "Symbiote Prime (Sundiata): 'Relic Rig flanking clear in the lower lane—depth charges hitting rigs!'"
        },
        heavy2: {
          id: "heavy2",
          short: "Xochitl Wing",
          spriteKey: "xochitl",
          steerStep: 0.074,
          radio: "Xochitl: 'Holding high trench cover while Symbiote Rig flanks below!'"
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
      formationOffsets: {
        primary: { dx: 0, dy: 0 },
        fast: { dx: 52, dy: -32 },
        heavy1: { dx: -28, dy: 40 },
        heavy2: { dx: -28, dy: -40 }
      },
      pilots: {
        primary: {
          id: "primary",
          short: "Flagship",
          spriteKey: null,
          steerStep: 0.075,
          radio: "Marcus Prime (Orbit): 'Command back on the Vanguard Flagship—twin rails hot!'"
        },
        fast: {
          id: "fast",
          short: "Zokito Dart",
          spriteKey: "zokitoStar",
          steerStep: 0.095,
          radio: "Zokito: 'Sweeping ahead on the starlane—clearing targets and falling back!'"
        },
        heavy1: {
          id: "heavy1",
          short: "Amina Zazzau",
          spriteKey: "aminaFlagship",
          steerStep: 0.072,
          radio: "Amina Zazzau: 'Star-Chaser Flagship flanking clear of your lane—solar beams hitting targets!'"
        },
        heavy2: {
          id: "heavy2",
          short: "Xochitl",
          spriteKey: "xochitl",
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
      posRatio: 0.0,
      distanceMeters: 0,
      lastTickAt: 0,
      leadPilot: "primary",
      carRebuiltForNextChapter: true,
      fastInterceptUntil: 0,
      radarThreatAhead: false,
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

  function getFormationOffsets(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    const cfg = SECTOR_CONFIGS[sec] || SECTOR_CONFIGS.detroit;
    return cfg.formationOffsets;
  }

  function getSectorState(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    return state.sectors[sec] || state.sectors.detroit;
  }

  function setLeadPilot(sectorId, pilotKey) {
    const sec = sectorId || state.activeSector || "detroit";
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st || !cfg.pilots[pilotKey]) return;

    if (sec === "detroit" && pilotKey === "primary" && !st.carRebuiltForNextChapter) {
      injectWalkieLine("Zokito: 'Your 313 is still being rebuilt by nanobots—it returns in the next chapter!'");
      return;
    }

    ensureSpritesLoaded();
    st.leadPilot = pilotKey;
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
    const topBoss = cfg.bosses[cfg.bosses.length - 1];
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
      if (st) st.gauntletFailed = false;
      injectWalkieLine("⚔ WEEKEND GAUNTLET ENABLED: No AI assist & no-death run—survive the wave for 2x Marrow rewards!");
    } else {
      if (st) st.gauntletFailed = false;
      injectWalkieLine("🛡 Standard Mode Restored: Vanguard AI assists and nanobot extraction active.");
    }

    saveGauntletState(state.gauntlet);
    syncSectorHudBar(sec);
  }

  function triggerCousinEmergencyRescue(sectorId) {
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
    st.rescuePhase = "extracted";
    st.detonatedThisRun = true;
    if (sec === "detroit") {
      st.carRebuiltForNextChapter = false;
      st.leadPilot = "heavy1";
    }
    injectWalkieLine(cfg.rescueCall);
    awardMarrowBonus(500, 25, 500);
    syncSectorHudBar(sec);
  }

  function advanceSectorBossWave(sec) {
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st) return;

    const boss = cfg.bosses[st.bossStageIdx % cfg.bosses.length];
    st.bossStageIdx += 1;
    st.bossesCleared += 1;

    if (sec === "detroit") {
      st.carRebuiltForNextChapter = true;
      st.detonatedThisRun = false;
      st.rescuePhase = "idle";
      st.leadPilot = "primary";
    }

    if (window.RFLBridge && typeof window.RFLBridge.announceBoss === "function" && boss) {
      window.RFLBridge.announceBoss(sec, boss.id);
    }
    injectWalkieLine(boss.intro);
    awardMarrowBonus(boss.pts, boss.ore, boss.pts);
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
      st.carRebuiltForNextChapter = true;
      st.detonatedThisRun = false;
      st.rescuePhase = "idle";
      st.leadPilot = "primary";
      st.gauntletFailed = false;
    }
    st.boostUntil = Math.max(st.boostUntil, now + 1300);
  }

  function syncSectorHudBar(forceSec) {
    try {
      const sec = forceSec || detectSectorFromPageText();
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
        if (document.body) document.body.appendChild(bar);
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
        " • BOSS " +
        bossWaveNum +
        "/" +
        cfg.bosses.length +
        (nextBossObj ? " (" + nextBossObj.name + ")" : "") +
        "</span>" +
        '<span style="color:#38bdf8">TWEAKS v' +
        TWEAKS_VERSION +
        (gOn ? " • GAUNTLET x2" : " • Cleared: " + st.bossesCleared) +
        "</span>" +
        "</div>" +
        '<div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center">' +
        '<button type="button" data-act="lead:primary" style="' + chipStyle("primary") + '">' + cfg.pilots.primary.short + "</button>" +
        '<button type="button" data-act="lead:fast" style="' + chipStyle("fast") + '">' + cfg.pilots.fast.short + "</button>" +
        '<button type="button" data-act="lead:heavy1" style="' + chipStyle("heavy1") + '">' + cfg.pilots.heavy1.short + "</button>" +
        '<button type="button" data-act="intercept" style="background:#311042;color:#fef08a;border:1px solid #a855f7;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">' + cfg.interceptBtn + "</button>" +
        '<button type="button" data-act="showdown" style="background:#451a03;color:#fde047;border:1px solid #f59e0b;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">Boss Wave</button>" +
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

  function bootTweaks() {
    ensureSpritesLoaded(false);
    setInterval(function () {
      const sec = detectSectorFromPageText();
      if (sec) state.activeSector = sec;
      syncSectorHudBar(sec);
    }, 500);

    window.RFLGameTweaks = {
      version: TWEAKS_VERSION,
      sprites: state.sprites,
      getSectorState: getSectorState,
      getFormationOffsets: getFormationOffsets,
      setLeadPilot: setLeadPilot,
      triggerRadarIntercept: triggerRadarIntercept,
      triggerHighThreatShowdown: triggerHighThreatShowdown,
      triggerCousinEmergencyRescue: triggerCousinEmergencyRescue,
      advanceSectorBossWave: advanceSectorBossWave,
      triggerSectorBoost: triggerSectorBoost,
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
