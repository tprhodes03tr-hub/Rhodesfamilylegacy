(function initRFLGameTweaks() {
  "use strict";

  const TWEAKS_VERSION = "4.5.1";
  const SPRITE_RETRY_TAG = "?v=20261204p";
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
        lead: {
          primary: { dx: 0, dy: 0 },
          fast: { dx: 48, dy: -28 },
          heavy1: { dx: -26, dy: 34 },
          heavy2: { dx: -26, dy: -34 }
        },
        side_by_side: {
          primary: { dx: 0, dy: -18 },
          fast: { dx: 44, dy: 0 },
          heavy1: { dx: 0, dy: 22 },
          heavy2: { dx: -28, dy: 0 }
        },
        surge: {
          primary: { dx: 12, dy: 0 },
          fast: { dx: 24, dy: -30 },
          heavy1: { dx: 24, dy: 30 },
          heavy2: { dx: -18, dy: 0 }
        }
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
      rescueCall: "Zokito: 'We extracted you, cousin! Sending your 313 into the droids while nanobots rebuild it until next chapter!'",
      rescueDone: "Zokito: 'Your 313 detonated into nearby droids! Nanobots are rebuilding your car for the next chapter!'"
    },
    wakan: {
      id: "wakan",
      radarUnit: "10 FATHOMS",
      radarLabel: "⚠ RIGS 10 FATHOMS AHEAD • NÉNAMBI CLEARING",
      interceptBtn: "Skiff Torp",
      rescueBtn: "Cousin Extract",
      formationOffsets: {
        lead: {
          primary: { dx: 0, dy: 0 },
          fast: { dx: 54, dy: -38 },
          heavy1: { dx: -24, dy: 44 },
          heavy2: { dx: -34, dy: -44 }
        },
        side_by_side: {
          primary: { dx: 0, dy: -22 },
          fast: { dx: 48, dy: 0 },
          heavy1: { dx: 0, dy: 24 },
          heavy2: { dx: -32, dy: 0 }
        },
        surge: {
          primary: { dx: 14, dy: 0 },
          fast: { dx: 26, dy: -34 },
          heavy1: { dx: 26, dy: 34 },
          heavy2: { dx: -20, dy: 0 }
        }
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
          radio: "Nénambi Prime: 'Flanking upper trench lane—firing torpedoes on rigs and droids!'"
        },
        heavy1: {
          id: "heavy1",
          short: "Symbiote Rig",
          spriteKey: "symbioteRig",
          steerStep: 0.072,
          radio: "Symbiote Prime (Sundiata): 'Relic Rig flanking your lower beam—standing by for tractor extraction!'"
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
        { id: "dread_harmonic", name: "DREAD HARMONIC", pts: 2000, ore: 100, highThreat: true, intro: "Wakan (Trench): '3 Rigs down! Droid swarm & Boss 1 in the abyss—DREAD HARMONIC!'" },
        { id: "chrono_lock", name: "CHRONO-LOCK", pts: 3500, ore: 180, highThreat: true, intro: "Nénambi Prime: '5 Rigs cleared! Droid wave & Boss 2 inbound—CHRONO-LOCK!'" },
        { id: "magma_weaver", name: "MAGMA-WEAVER", pts: 6000, ore: 350, highThreat: true, intro: "Wakan (Trench): 'DEEP LAP SURGE! MAGMA-WEAVER Leviathan emerging!'" }
      ],
      rescueCall: "Symbiote Prime: 'Tractor beam locked—we extracted you, cousin! Sending your damaged sub back to detonate on the rigs while nanobots rebuild it!'",
      rescueDone: "Symbiote Prime: 'Your sub fell back and blew up the enemy rigs! Nanobots are rebuilding Wakan Sub as we push forward!'"
    },
    fleet: {
      id: "fleet",
      radarUnit: "10 CLICKS",
      radarLabel: "⚠ FLEET 10 CLICKS AHEAD • DART CLEARING LANE",
      interceptBtn: "Dart Intercept",
      rescueBtn: "Amina Rescue",
      formationOffsets: {
        lead: {
          primary: { dx: 0, dy: 0 },
          fast: { dx: 54, dy: -34 },
          heavy1: { dx: -28, dy: 42 },
          heavy2: { dx: -28, dy: -42 }
        },
        side_by_side: {
          primary: { dx: 4, dy: -20 },
          fast: { dx: 46, dy: 0 },
          heavy1: { dx: 4, dy: 22 },
          heavy2: { dx: -26, dy: 0 }
        },
        surge: {
          primary: { dx: 18, dy: 0 },
          fast: { dx: 28, dy: -28 },
          heavy1: { dx: 28, dy: 28 },
          heavy2: { dx: 16, dy: -46 }
        }
      },
      pilots: {
        primary: {
          id: "primary",
          short: "Flagship",
          spriteKey: null,
          steerStep: 0.075,
          radio: "Marcus Prime (Orbit): 'Command on the Vanguard Flagship—flanking raiders in formation!'"
        },
        fast: {
          id: "fast",
          short: "Zokito Dart",
          spriteKey: "zokitoStar",
          steerStep: 0.095,
          radio: "Zokito: 'Taking point on the dogfight flank—drawing fire so you can line up shots!'"
        },
        heavy1: {
          id: "heavy1",
          short: "Amina Zazzau",
          spriteKey: "aminaFlagship",
          steerStep: 0.072,
          radio: "Amina Zazzau: 'Pulling side-by-side on your wing—ready for a 3-ship Prime Trinity Solar Surge!'"
        },
        heavy2: {
          id: "heavy2",
          short: "Xochitl",
          spriteKey: "xochitl",
          steerStep: 0.074,
          radio: "Xochitl: 'Solar Striker locked in dogfight formation—twin plasma lances primed!'"
        }
      },
      bosses: [
        { id: "chrono_lock", name: "CHRONO-LOCK", pts: 2500, ore: 120, highThreat: true, intro: "Marcus Prime (Orbit): 'Boss 1 in orbit—CHRONO-LOCK!'" },
        { id: "prism_ghost", name: "PRISM-GHOST", pts: 4500, ore: 220, highThreat: true, intro: "Zokito: 'Boss 2 inbound—PRISM-GHOST!'" },
        { id: "dread_harmonic", name: "DREAD HARMONIC", pts: 7500, ore: 450, highThreat: true, intro: "Amina Zazzau: 'HIGH-THREAT CITADEL SIEGE! DREAD HARMONIC flagship!'" }
      ],
      rescueCall: "Amina Zazzau: 'We extracted you, cousin! Sending your damaged ship into enemy raiders while nanobots rebuild it!'",
      rescueDone: "Amina Zazzau: 'Flagship detonation wiped out nearby raiders! Nanobots rebuilding your ship!'"
    }
  };

  function createSectorState(secId) {
    return {
      launchStartedAt: 0,
      boostUntil: 0,
      posRatio: 0.0,
      distanceMeters: 0,
      lastTickAt: 0,
      leadPilot: "primary",
      formationMode: "lead",
      companionSurgeUntil: 0,
      trinitySolarUntil: 0,
      missileBarrageActive: false,
      solarWipeoutActive: false,
      vehicleRebuiltForNextWave: true,
      tractorBeamActive: false,
      tractorBeamUntil: 0,
      damagedCraftFallbackUntil: 0,
      fastInterceptUntil: 0,
      radarThreatAhead: false,
      lapNumber: 1,
      waveStage: secId === "wakan" ? "rigs_3" : "patrol",
      rigsRequired: secId === "wakan" ? 3 : 0,
      rigsDestroyed: 0,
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
    solarOverlayWired: false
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
          el.textContent.indexOf("GAUNTLET") !== -1 ||
          el.textContent.indexOf("COMPANION SURGE") !== -1 ||
          el.textContent.indexOf("PRIME TRINITY") !== -1)
      ) {
        el.textContent = text;
        break;
      }
    }
  }

  function setFleetIntercomAndBanner(trinityText) {
    injectWalkieLine(trinityText);
    try {
      const candidates = document.querySelectorAll("div, p, span, h1, h2, h3, h4, strong, b");
      for (let i = 0; i < candidates.length; i++) {
        const el = candidates[i];
        if (el.children.length === 0 && typeof el.textContent === "string") {
          const t = el.textContent;
          if (
            t.indexOf("COMPANION SURGE") !== -1 ||
            t.indexOf("missile barrage") !== -1 ||
            t.indexOf("SOS Relay & Intercom") !== -1
          ) {
            el.textContent = trinityText;
          }
        }
      }
    } catch (e) {}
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
    const st = state.sectors[sec] || state.sectors.detroit;
    const now = Date.now();
    const mode = st.companionSurgeUntil > now ? "surge" : st.formationMode || "lead";
    return cfg.formationOffsets[mode] || cfg.formationOffsets.lead;
  }

  function getSectorState(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    const st = state.sectors[sec] || state.sectors.detroit;
    const now = Date.now();
    st.tractorBeamActive = st.tractorBeamUntil > now;
    st.missileBarrageActive = st.companionSurgeUntil > now;
    st.solarWipeoutActive = st.trinitySolarUntil > now;
    if (!st.missileBarrageActive && st.formationMode === "surge") {
      st.formationMode = "side_by_side";
    }
    return st;
  }

  function toggleDogfightFormation(sectorId) {
    const sec = sectorId || state.activeSector || "fleet";
    const st = state.sectors[sec];
    if (!st) return;

    st.formationMode = st.formationMode === "lead" ? "side_by_side" : "lead";
    if (st.formationMode === "side_by_side") {
      injectWalkieLine("🚀 Wing Formation: Pulling side-by-side on your flank—weapons synced for close-range dogfight!");
    } else {
      injectWalkieLine("🎯 Point Formation: Lead ship pushing ahead while wingmen flank wide!");
    }
    syncSectorHudBar(sec);
  }

  function triggerCompanionSurge(sectorId) {
    const sec = sectorId || state.activeSector || "fleet";
    const st = state.sectors[sec];
    if (!st) return;

    if (state.gauntlet.enabled) {
      injectWalkieLine("⚔ WEEKEND GAUNTLET ACTIVE: Companion Surge disabled—fight solo!");
      return;
    }

    ensureSpritesLoaded();
    const now = Date.now();
    st.formationMode = "surge";
    st.companionSurgeUntil = now + 4500;
    st.trinitySolarUntil = now + 4500;
    st.missileBarrageActive = true;
    st.solarWipeoutActive = true;

    if (sec === "fleet") {
      const msg =
        "☀️ PRIME TRINITY SOLAR SURGE! Flagship, Amina Zazzau & Zokito converging solar core to obliterate the enemy ship!";
      setFleetIntercomAndBanner(msg);
    } else if (sec === "wakan") {
      injectWalkieLine("🌊 3-SUB TRENCH SURGE! Wakan Sub, Nénambi & Symbiote Rig firing coordinated solar-torpedo salvo!");
    } else {
      injectWalkieLine("⚡ 313 SQUAD SURGE! Marcus Prime, Volt Cycle & Zokito unleashing full solar grid barrage!");
    }

    awardMarrowBonus(400, 20, 400);
    syncSectorHudBar(sec);
  }

  function drawFleetPrimeTrinitySolar(ctx, fleetShips, targetPos, now) {
    if (!ctx) return;
    const ts = now || Date.now();
    const st = getSectorState("fleet");
    if (!st || !st.solarWipeoutActive) return;

    if (ts % 450 < 40) {
      setFleetIntercomAndBanner(
        "☀️ PRIME TRINITY SOLAR SURGE! Flagship, Amina Zazzau & Zokito channeling solar annihilation beam!"
      );
    }

    const duration = 4500;
    const remaining = Math.max(0, st.trinitySolarUntil - ts);
    const progress = 1 - Math.min(1, remaining / duration);
    const pulse = 0.85 + 0.25 * Math.sin(ts * 0.028);

    const canvasW = (ctx.canvas && ctx.canvas.width) || 360;
    const canvasH = (ctx.canvas && ctx.canvas.height) || 260;

    const ships =
      Array.isArray(fleetShips) && fleetShips.length > 0
        ? fleetShips
        : [
            { x: canvasW * 0.35, y: canvasH * 0.76 },
            { x: canvasW * 0.50, y: canvasH * 0.74 },
            { x: canvasW * 0.65, y: canvasH * 0.76 }
          ];

    const avgX =
      ships.reduce(function (sum, s) {
        return sum + (typeof s.x === "number" ? s.x : canvasW * 0.5);
      }, 0) / ships.length;

    const minY = Math.min.apply(
      null,
      ships.map(function (s) {
        return typeof s.y === "number" ? s.y : canvasH * 0.75;
      })
    );

    const coreX = avgX;
    const coreY = Math.max(48, minY - 46);
    const sweepOffset = Math.sin(ts * 0.012) * (canvasW * 0.14);
    const goalX =
      targetPos && typeof targetPos.x === "number"
        ? targetPos.x
        : Math.max(40, Math.min(canvasW - 40, canvasW * 0.5 + sweepOffset));
    const goalY =
      targetPos && typeof targetPos.y === "number"
        ? targetPos.y
        : Math.max(36, canvasH * 0.24);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    ships.forEach(function (ship, idx) {
      const sx = typeof ship.x === "number" ? ship.x : coreX;
      const sy = (typeof ship.y === "number" ? ship.y : minY) - 12;
      const grad = ctx.createLinearGradient(sx, sy, coreX, coreY);
      grad.addColorStop(0, idx === 1 ? "rgba(255, 255, 255, 0.75)" : "rgba(251, 191, 36, 0.45)");
      grad.addColorStop(1, "rgba(254, 240, 138, 0.98)");
      ctx.strokeStyle = grad;
      ctx.lineWidth = (4.5 + idx * 0.5) * pulse;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(coreX, coreY);
      ctx.stroke();
    });

    const orbRadius = (18 + Math.min(1, progress * 1.6) * 16) * pulse;
    const orbGrad = ctx.createRadialGradient(coreX, coreY, 2, coreX, coreY, orbRadius * 2.1);
    orbGrad.addColorStop(0, "rgba(255, 255, 255, 1)");
    orbGrad.addColorStop(0.35, "rgba(254, 240, 138, 0.96)");
    orbGrad.addColorStop(0.7, "rgba(245, 158, 11, 0.65)");
    orbGrad.addColorStop(1, "rgba(234, 88, 12, 0)");
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(coreX, coreY, orbRadius * 2.1, 0, Math.PI * 2);
    ctx.fill();

    if (progress > 0.1) {
      const beamWidth = (26 + Math.sin(ts * 0.045) * 7) * pulse;
      const outerGrad = ctx.createLinearGradient(coreX, coreY, goalX, goalY);
      outerGrad.addColorStop(0, "rgba(254, 240, 138, 0.95)");
      outerGrad.addColorStop(0.55, "rgba(245, 158, 11, 0.9)");
      outerGrad.addColorStop(1, "rgba(255, 255, 255, 1)");

      ctx.strokeStyle = outerGrad;
      ctx.lineWidth = beamWidth;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(coreX, coreY);
      ctx.lineTo(goalX, goalY);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.96)";
      ctx.lineWidth = beamWidth * 0.42;
      ctx.beginPath();
      ctx.moveTo(coreX, coreY);
      ctx.lineTo(goalX, goalY);
      ctx.stroke();
    }

    if (progress > 0.35) {
      const blastP = (progress - 0.35) / 0.65;
      const blastRadius = 22 + blastP * 110;
      const alpha = Math.max(0, 1 - blastP);

      const blastGrad = ctx.createRadialGradient(goalX, goalY, 4, goalX, goalY, blastRadius);
      blastGrad.addColorStop(0, "rgba(255, 255, 255, " + alpha + ")");
      blastGrad.addColorStop(0.4, "rgba(253, 224, 71, " + alpha * 0.85 + ")");
      blastGrad.addColorStop(0.75, "rgba(239, 68, 68, " + alpha * 0.45 + ")");
      blastGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
      ctx.fillStyle = blastGrad;
      ctx.beginPath();
      ctx.arc(goalX, goalY, blastRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "rgba(254, 240, 138, " + alpha + ")";
      ctx.lineWidth = 6 * (1 - blastP * 0.5);
      ctx.beginPath();
      ctx.arc(goalX, goalY, blastRadius * 0.85, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function startAutoSolarCanvasHook() {
    if (state.solarOverlayWired) return;
    state.solarOverlayWired = true;

    function renderLoop() {
      try {
        if (state.activeSector === "fleet") {
          const st = getSectorState("fleet");
          if (st && st.solarWipeoutActive) {
            const canvases = Array.from(document.querySelectorAll("canvas")).filter(function (c) {
              return c.width >= 200 && c.height >= 150;
            });
            canvases.sort(function (a, b) {
              return b.width * b.height - a.width * a.height;
            });
            const c = canvases[0];
            if (c) {
              const ctx = c.getContext("2d");
              if (ctx) {
                drawFleetPrimeTrinitySolar(ctx, null, null, Date.now());
              }
            }
          }
        }
      } catch (e) {}
      window.requestAnimationFrame(renderLoop);
    }

    window.requestAnimationFrame(renderLoop);
  }

  function bindExistingSurgeButtons() {
    try {
      const buttons = document.querySelectorAll("button");
      for (let i = 0; i < buttons.length; i++) {
        const btn = buttons[i];
        if (!btn.dataset.rflSolarBound && btn.textContent && btn.textContent.toUpperCase().indexOf("3-SHIP SURGE") !== -1) {
          btn.dataset.rflSolarBound = "1";
          btn.addEventListener("click", function () {
            triggerCompanionSurge("fleet");
          });
        }
      }
    } catch (e) {}
  }

  function recordWakanRigDestroyed(count) {
    const st = state.sectors.wakan;
    const cfg = SECTOR_CONFIGS.wakan;
    if (!st || !cfg) return;

    st.rigsDestroyed += Number(count || 1);

    if (st.waveStage === "rigs_3" && st.rigsDestroyed >= st.rigsRequired) {
      st.waveStage = "droid_boss_1";
      const boss1 = cfg.bosses[0];
      if (window.RFLBridge && typeof window.RFLBridge.announceBoss === "function" && boss1) {
        window.RFLBridge.announceBoss("wakan", boss1.id);
      }
      injectWalkieLine(boss1.intro);
    } else if (st.waveStage === "rigs_5" && st.rigsDestroyed >= st.rigsRequired) {
      st.waveStage = "droid_boss_2";
      const boss2 = cfg.bosses[st.lapNumber % cfg.bosses.length];
      if (window.RFLBridge && typeof window.RFLBridge.announceBoss === "function" && boss2) {
        window.RFLBridge.announceBoss("wakan", boss2.id);
      }
      injectWalkieLine(boss2.intro);
    } else {
      injectWalkieLine("Wakan (Trench): 'Rig destroyed (" + st.rigsDestroyed + "/" + st.rigsRequired + ")—keep pushing through the trench!'");
    }

    awardMarrowBonus(150, 15, 150);
    syncSectorHudBar("wakan");
  }

  function setLeadPilot(sectorId, pilotKey) {
    const sec = sectorId || state.activeSector || "detroit";
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st || !cfg.pilots[pilotKey]) return;

    if (pilotKey === "primary" && !st.vehicleRebuiltForNextWave) {
      const craftLabel = sec === "wakan" ? "Wakan Sub" : sec === "fleet" ? "Flagship" : "313 Car";
      injectWalkieLine("Nanobots are still rebuilding your " + craftLabel + "—it returns on the next wave!");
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
    const now = Date.now();
    st.rescuePhase = "extracted";
    st.detonatedThisRun = true;
    st.vehicleRebuiltForNextWave = false;
    st.tractorBeamActive = true;
    st.tractorBeamUntil = now + 2200;
    st.damagedCraftFallbackUntil = now + 2600;
    st.leadPilot = "heavy1";

    injectWalkieLine(cfg.rescueCall);
    setTimeout(function () {
      if (st.rescuePhase === "extracted") {
        injectWalkieLine(cfg.rescueDone);
      }
    }, 2400);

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

    st.vehicleRebuiltForNextWave = true;
    st.detonatedThisRun = false;
    st.rescuePhase = "idle";
    st.tractorBeamActive = false;
    st.leadPilot = "primary";

    if (sec === "wakan") {
      if (st.waveStage === "droid_boss_1" || st.waveStage === "rigs_3") {
        st.waveStage = "rigs_5";
        st.rigsRequired = 5 + (st.lapNumber - 1) * 2;
        st.rigsDestroyed = 0;
        injectWalkieLine("Wakan (Trench): 'Boss down & Sub rebuilt! Now destroy " + st.rigsRequired + " Abyssal Rigs ahead!'");
      } else {
        st.lapNumber += 1;
        st.waveStage = "rigs_3";
        st.rigsRequired = 3 + (st.lapNumber - 1) * 2;
        st.rigsDestroyed = 0;
        injectWalkieLine("🌊 WAKAN TRENCH LAP " + st.lapNumber + ": Endless deep-sea patrol—destroy " + st.rigsRequired + " Rigs before the next boss!");
      }
    } else {
      injectWalkieLine(boss.intro);
    }

    if (window.RFLBridge && typeof window.RFLBridge.announceBoss === "function" && boss) {
      window.RFLBridge.announceBoss(sec, boss.id);
    }
    awardMarrowBonus(boss.pts, boss.ore, boss.pts);
    syncSectorHudBar(sec);
  }

  function triggerSectorBoost(sectorId, fullLaunch) {
    const sec = sectorId || state.activeSector || "detroit";
    const st = state.sectors[sec];
    if (!st) return;
    const now = Date.now();
    if (fullLaunch) {
      st.launchStartedAt = now;
      st.distanceMeters = 0;
      st.lapNumber = 1;
      st.bossStageIdx = 0;
      st.bossesCleared = 0;
      st.vehicleRebuiltForNextWave = true;
      st.detonatedThisRun = false;
      st.rescuePhase = "idle";
      st.tractorBeamActive = false;
      st.tractorBeamUntil = 0;
      st.formationMode = "lead";
      st.companionSurgeUntil = 0;
      st.trinitySolarUntil = 0;
      st.solarWipeoutActive = false;
      st.leadPilot = "primary";
      st.gauntletFailed = false;
      if (sec === "wakan") {
        st.waveStage = "rigs_3";
        st.rigsRequired = 3;
        st.rigsDestroyed = 0;
      }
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

      const stageBadge =
        sec === "wakan"
          ? " • LAP " + st.lapNumber + " (" + (st.waveStage.indexOf("rigs") === 0 ? "RIGS " + st.rigsDestroyed + "/" + st.rigsRequired : "BOSS WAVE") + ")"
          : " • BOSS " + bossWaveNum + "/" + cfg.bosses.length + (nextBossObj ? " (" + nextBossObj.name + ")" : "");

      function chipStyle(key) {
        return st.leadPilot === key
          ? "background:#f59e0b;color:#090d16;border:1px solid #fef08a;border-radius:6px;padding:4px 7px;font-weight:900;cursor:pointer"
          : "background:#1e293b;color:#e2e8f0;border:1px solid #475569;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer";
      }

      bar.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px">' +
        '<span style="color:#fde047">👑 LEAD: ' +
        activePilot.short.toUpperCase() +
        stageBadge +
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
        '<button type="button" data-act="formation" style="background:#172554;color:#93c5fd;border:1px solid #3b82f6;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">' +
        (st.formationMode === "side_by_side" ? "⇄ Side-by-Side" : "➤ Lead Flank") +
        "</button>" +
        '<button type="button" data-act="surge" style="background:#7c2d12;color:#fed7aa;border:1px solid #f97316;border-radius:6px;padding:4px 7px;font-weight:900;cursor:pointer">' +
        (sec === "fleet" ? "☀️ Trinity Solar Surge" : "🔥 3-Ship Surge") +
        "</button>" +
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
          } else if (act === "formation") {
            toggleDogfightFormation(sec);
          } else if (act === "surge") {
            triggerCompanionSurge(sec);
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
    startAutoSolarCanvasHook();
    setInterval(function () {
      const sec = detectSectorFromPageText();
      if (sec) state.activeSector = sec;
      bindExistingSurgeButtons();
      syncSectorHudBar(sec);
    }, 500);

    window.RFLGameTweaks = {
      version: TWEAKS_VERSION,
      sprites: state.sprites,
      getSectorState: getSectorState,
      getFormationOffsets: getFormationOffsets,
      toggleDogfightFormation: toggleDogfightFormation,
      triggerCompanionSurge: triggerCompanionSurge,
      drawFleetPrimeTrinitySolar: drawFleetPrimeTrinitySolar,
      drawTrinitySolarWipeout: drawFleetPrimeTrinitySolar,
      recordWakanRigDestroyed: recordWakanRigDestroyed,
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
