(function initRFLGameTweaks() {
  "use strict";

  const TWEAKS_VERSION = "2.3.0";
  const SPRITE_RETRY_TAG = "?v=20261204c";

  const SPRITE_FILES = {
    cycle: ["marcus-prime-313-cycle-helix.png"],
    xochitl: ["xochitl-solar-striker-helix.png", "xochitl.png"],
    zokitoStar: ["zokito-star-interceptor-helix.png"],
    aminaFlagship: ["1796360523044.png", "amina-zazzau-star-flagship-helix.png", "amina-zazzau.png"],
    symbioteRig: ["symbiote-trench-rig-helix.png", "sundidata-prime.png", "sundiate.jpg"],
    nenambiCruiser: ["nenambi-resonance-cruiser-helix.png", "nenambi.png"]
  };

  const SECTOR_CONFIGS = {
    detroit: {
      id: "detroit",
      radarUnit: "10 MI",
      radarLabel: "⚠ THREAT 10 MI AHEAD • VOLT CYCLE CLEARING LANE",
      interceptBtn: "Cycle Strike",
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
          radio: "Marcus Prime (313): 'Back behind the wheel of the restored 313 Interceptor—grid shockwave hot!'"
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
          radio: "Volt Cycle Scout: 'Danger ahead on Woodward—shooting forward to clear the lane!'"
        },
        heavy1: {
          id: "heavy1",
          short: "Xochitl",
          spriteKey: "xochitl",
          accent: "#fb7185",
          glow: "#fde047",
          boltOuter: "rgba(251, 146, 60, 0.94)",
          boltCore: "rgba(254, 240, 138, 0.98)",
          steerStep: 0.072,
          radio: "Xochitl: 'Solar Striker holding rear-right perimeter—twin plasma lances firing!'"
        },
        heavy2: {
          id: "heavy2",
          short: "Zokito",
          spriteKey: "zokitoStar",
          accent: "#38bdf8",
          glow: "#bae6fd",
          boltOuter: "rgba(14, 165, 233, 0.94)",
          boltCore: "rgba(255, 255, 255, 0.98)",
          steerStep: 0.074,
          radio: "Zokito: 'Vanguard Wing covering your flank—rail-cannon locked on Syndicate rigs!'"
        }
      },
      bosses: [
        { id: "magma_weaver", pts: 1500, ore: 75, highThreat: true, intro: "Marcus Prime (313): 'Boss 1 on Woodward—Magma-Weaver ahead! All three units form up!'" },
        { id: "apex_volt", pts: 3000, ore: 150, highThreat: true, intro: "Wakan (Trench): 'Boss 2 incoming—Apex Volt is boxing the grid! Full 3-craft squad engaged!'" },
        { id: "dread_harmonic", pts: 5000, ore: 300, highThreat: true, intro: "Marcus Prime (313): 'HIGH-THREAT SHOWDOWN! Dread Harmonic on the 313—full squad roll out!'" }
      ],
      rescueCall: "Zokito: 'Don't worry, cousin, I got you! Locking tractor beam—dropping your damaged 313 back onto the Syndicate!'",
      rescueDone: "Zokito: 'Damaged 313 blew up their droids! Nanobots are rebuilding your ship for the next round—I got point!'"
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
          radio: "Wakan (Trench): 'Helm back on the rebuilt Abyssal Sub—deep-sonar and torpedoes locked!'"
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
          radio: "Nénambi Prime: 'Sonar threat ahead—shooting forward to shatter the trench blockade!'"
        },
        heavy1: {
          id: "heavy1",
          short: "Symbiote",
          spriteKey: "symbioteRig",
          accent: "#f59e0b",
          glow: "#fde047",
          boltOuter: "rgba(251, 191, 36, 0.94)",
          boltCore: "rgba(255, 255, 255, 0.98)",
          steerStep: 0.072,
          radio: "Symbiote Prime (Sundiata): 'Relic Rig holding rear support—depth charges firing!'"
        },
        heavy2: {
          id: "heavy2",
          short: "Nénambi Wing",
          spriteKey: "nenambiCruiser",
          accent: "#a855f7",
          glow: "#e879f9",
          boltOuter: "rgba(192, 132, 252, 0.94)",
          boltCore: "rgba(255, 255, 255, 0.98)",
          steerStep: 0.074,
          radio: "Nénambi Prime & Symbiote Prime: 'Flanking your sub—acoustic waves clearing the trench!'"
        }
      },
      bosses: [
        { id: "dread_harmonic", pts: 2000, ore: 100, highThreat: true, intro: "Wakan (Trench): 'Boss 1 in the abyss—Dread Harmonic! Nénambi and Symbiote Prime forming up!'" },
        { id: "null_byte", pts: 3500, ore: 180, highThreat: true, intro: "Marcus Prime (313): 'Boss 2 alert—Null-Byte in the trench! All three rigs engage!'" },
        { id: "magma_weaver", pts: 6000, ore: 350, highThreat: true, intro: "Wakan (Trench): 'HIGH-THREAT ABYSSAL SURGE! Magma-Weaver Leviathan—full 3-sub squad attack!'" }
      ],
      rescueCall: "Nénambi Prime & Symbiote Prime: 'Don't worry, cousin, we got you! Tractor-towing you clear—sending the damaged sub into their droids!'",
      rescueDone: "Symbiote Prime: 'Hull detonation cleared the trench droids! Nanobots are repairing Wakan Sub for the next round!'"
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
          radio: "Marcus Prime (Orbit): 'Command back on the rebuilt Vanguard Flagship—twin rails hot!'"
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
          radio: "Zokito: 'Enemy swarm ahead—shooting forward to clear the starlane!'"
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
          radio: "Amina Zazzau: 'Star-Chaser Flagship holding rear support—solar beams firing!'"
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
          radio: "Xochitl: 'Solar Striker on your wing—twin plasma lances sweeping the relay!'"
        }
      },
      bosses: [
        { id: "chrono_lock", pts: 2500, ore: 120, highThreat: true, intro: "Marcus Prime (Orbit): 'Boss 1 in orbit—Chrono-Lock! Full 3-ship Vanguard formation!'" },
        { id: "prism_ghost", pts: 4500, ore: 220, highThreat: true, intro: "Zokito: 'Boss 2 inbound—Prism-Ghost! Amina Zazzau and Xochitl locking formation!'" },
        { id: "dread_harmonic", pts: 7500, ore: 450, highThreat: true, intro: "Amina Zazzau: 'HIGH-THREAT CITADEL SIEGE! Dread Harmonic flagship—all ships fire at will!'" }
      ],
      rescueCall: "Amina Zazzau: 'Don't worry, cousin, I got you! Locking tractor beam—dropping your damaged flagship into the Syndicate!'",
      rescueDone: "Amina Zazzau: 'Flagship detonation wiped out their droids! Nanobots are rebuilding your ship for the next round!'"
    }
  };

  function createSectorState() {
    return {
      launchStartedAt: 0,
      boostUntil: 0,
      boltStartedAt: 0,
      shockwaveUntil: 0,
      posRatio: 0.0,
      skidMarks: [],
      lastSkidAt: 0,
      distanceMeters: 0,
      lastTickAt: 0,
      leadPilot: "primary",
      fastAssistUntil: 0,
      fastInterceptUntil: 0,
      heavyAssistUntil: 0,
      highThreatUntil: 0,
      radarThreatAhead: false,
      nextRadarAt: 360,
      bossStageIdx: 0,
      bossesCleared: 0,
      nextBossAt: 780,
      // Rescue + Detonation + Nanobot Rebuild state machine
      rescuePhase: "idle", // "idle" | "tractor" | "detonate" | "nanobots"
      rescueStartedAt: 0,
      rescueX: 180,
      rescueY: 260,
      nanobotHull: 100,
      detonatedThisRun: false,
      lastHullCheckAt: 0,
      morphFlashUntil: 0,
      // Autonomous AI wingman firing & radio callout timers
      lastFastFireAt: 0,
      lastHeavyFireAt: 0,
      lastWingmanCalloutAt: 0,
      wingmanCalloutIdx: 0
    };
  }

  const state = {
    hooked: false,
    rafHooked: false,
    atmosphereIntensity: 1.15,
    activeSector: "detroit",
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
          el.textContent.indexOf("Orbital Relay") !== -1 ||
          el.textContent.indexOf("RADAR:") !== -1)
      ) {
        el.textContent = text;
        break;
      }
    }
  }

  function awardMarrowBonus(pts, ore, legacyPts) {
    if (window.RFLBridge && typeof window.RFLBridge.syncWallet === "function") {
      window.RFLBridge.syncWallet(pts || 0, ore || 0, legacyPts || pts || 0);
    }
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

  function detectSectorForCanvas(canvas) {
    if (!canvas || canvas.offsetParent === null || isGlobeOrDeckCanvas(canvas)) {
      return null;
    }
    const cid = (canvas.id || "").toLowerCase();
    if (cid.indexOf("detroit") !== -1 || cid.indexOf("313") !== -1 || cid.indexOf("race") !== -1) return "detroit";
    if (cid.indexOf("wakan") !== -1 || cid.indexOf("sub") !== -1 || cid.indexOf("trench") !== -1) return "wakan";
    if (cid.indexOf("fleet") !== -1 || cid.indexOf("space") !== -1 || cid.indexOf("star") !== -1) return "fleet";

    let parent = canvas.parentElement;
    for (let i = 0; i < 5 && parent; i++) {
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
    return null;
  }

  function setLeadPilot(sectorId, pilotKey) {
    const sec = sectorId || state.activeSector || "detroit";
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st || !cfg.pilots[pilotKey]) return;

    ensureSpritesLoaded();
    st.leadPilot = pilotKey;
    st.morphFlashUntil = Date.now() + 650;
    injectWalkieLine(cfg.pilots[pilotKey].radio);
    syncSectorHudBar(sec);
  }

  function triggerRadarIntercept(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st) return;

    ensureSpritesLoaded();
    const now = Date.now();
    st.radarThreatAhead = false;
    // Fast scout (313 Volt Cycle / Nénambi / Zokito Dart) shoots ahead to clear the lane, then returns to flank
    st.fastAssistUntil = Math.max(st.fastAssistUntil, now + 9500);
    st.fastInterceptUntil = now + 2600;
    st.boltStartedAt = now;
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
    // All 3 units come out together ONLY for boss / major threat waves
    st.highThreatUntil = Math.max(st.highThreatUntil, now + 15000);
    st.fastAssistUntil = Math.max(st.fastAssistUntil, now + 15000);
    st.heavyAssistUntil = Math.max(st.heavyAssistUntil, now + 15000);
    st.morphFlashUntil = now + 750;

    const topBoss = cfg.bosses[cfg.bosses.length - 1];
    if (window.RFLBridge && typeof window.RFLBridge.announceBoss === "function" && topBoss) {
      window.RFLBridge.announceBoss(sec, topBoss.id);
    }
    injectWalkieLine(topBoss ? topBoss.intro : "HIGH-THREAT SHOWDOWN! Full 3-craft Vanguard squad engaging!");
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

  function triggerCousinEmergencyRescue(sectorId, curX, curY) {
    const sec = sectorId || state.activeSector || "detroit";
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st || st.rescuePhase !== "idle") return;

    ensureSpritesLoaded();
    const now = Date.now();
    st.rescuePhase = "tractor";
    st.rescueStartedAt = now;
    st.rescueX = curX || 180;
    st.rescueY = curY || 250;
    st.detonatedThisRun = true;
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
    st.nextBossAt += 850;

    if (window.RFLBridge && typeof window.RFLBridge.announceBoss === "function") {
      window.RFLBridge.announceBoss(sec, boss.id);
    }

    injectWalkieLine(boss.intro);

    // Full 3-unit squad comes out together for boss encounters
    st.highThreatUntil = Math.max(st.highThreatUntil, now + 15000);
    st.fastAssistUntil = Math.max(st.fastAssistUntil, now + 15000);
    st.heavyAssistUntil = Math.max(st.heavyAssistUntil, now + 15000);

    awardMarrowBonus(boss.pts, boss.ore, boss.pts);
  }

  function readVisibleHullPercent() {
    try {
      if (typeof window.hull === "number") return window.hull;
      if (window.game && typeof window.game.hull === "number") return window.game.hull;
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
      st.nextBossAt = 780;
      st.nextRadarAt = 360;
      st.radarThreatAhead = false;
      st.detonatedThisRun = false;
      st.rescuePhase = "idle";
      st.leadPilot = "primary";
      st.fastAssistUntil = 0;
      st.heavyAssistUntil = 0;
      st.highThreatUntil = 0;
    }
    st.boostUntil = Math.max(st.boostUntil, now + 1300);
  }

  function triggerSectorStrike(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    const st = state.sectors[sec];
    if (st) st.boltStartedAt = Date.now();
  }

  function triggerSectorShockwave(sectorId) {
    const sec = sectorId || state.activeSector || "detroit";
    const st = state.sectors[sec];
    if (st) st.shockwaveUntil = Math.max(st.shockwaveUntil, Date.now() + 650);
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
      if (autoRotateHorizontal && img.naturalWidth > img.naturalHeight * 1.15) {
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

  // Enforce minimum separation buffer so player & wingmen never clip/ghost through each other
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

  function renderSectorSquadLayer(ctx, canvas, sec) {
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!ctx || !canvas || !cfg || !st) return;

    state.activeSector = sec;
    const now = Date.now();
    if (!st.lastTickAt) st.lastTickAt = now;
    const dtSec = Math.min(0.2, (now - st.lastTickAt) * 0.001);
    st.lastTickAt = now;

    const launchElapsed = now - st.launchStartedAt;
    const isLaunching = launchElapsed >= 0 && launchElapsed <= 550;
    const isBoosting =
      now < st.boostUntil ||
      (window.RFLBridge &&
        window.RFLBridge.isTurboActive &&
        window.RFLBridge.isTurboActive());

    st.distanceMeters += dtSec * (isBoosting ? 185 : 95);

    // 1. Auto-deploy fast scout (313 Volt Cycle / Nénambi / Zokito Dart) ahead when danger approaches
    if (!st.radarThreatAhead && st.distanceMeters >= st.nextRadarAt) {
      st.radarThreatAhead = true;
      st.nextRadarAt += 620;
      st.fastAssistUntil = Math.max(st.fastAssistUntil, now + 9000);
      st.fastInterceptUntil = now + 2600;
      injectWalkieLine(cfg.pilots.fast.radio);
      syncSectorHudBar(sec);
    }

    if (st.radarThreatAhead && now > st.fastInterceptUntil) {
      st.radarThreatAhead = false;
      syncSectorHudBar(sec);
    }

    // 2. Boss escalation -> brings out all 3 units together
    if (st.distanceMeters >= st.nextBossAt) {
      advanceSectorBossWave(sec, now);
      syncSectorHudBar(sec);
    }

    const w = canvas.width || 360;
    const h = canvas.height || 420;
    const isHorizontalSideScroll = sec === "wakan";

    const leadX = isHorizontalSideScroll ? w * 0.24 : w * (0.5 + st.posRatio);
    const leadY = isHorizontalSideScroll ? h * (0.5 + st.posRatio) : h * 0.66;

    // 3. Automatic critical-hull rescue check (<= 18% hull) across Detroit, Wakan & Fleet
    if (now - st.lastHullCheckAt > 450) {
      st.lastHullCheckAt = now;
      const curHull = readVisibleHullPercent();
      if (curHull > 0 && curHull <= 18 && st.rescuePhase === "idle" && !st.detonatedThisRun && st.leadPilot === "primary") {
        triggerCousinEmergencyRescue(sec, leadX, leadY);
      }
    }

    const boltElapsed = now - st.boltStartedAt;
    const isBolting = boltElapsed >= 0 && boltElapsed <= 130;
    const isShocking =
      now < st.shockwaveUntil ||
      (window.RFLBridge &&
        window.RFLBridge.isShieldActive &&
        window.RFLBridge.isShieldActive());

    const highThreat = now < st.highThreatUntil;
    // Fast scout deploys on radar threat OR high-threat boss wave; heavy support deploys behind or during boss wave
    const showFastAssist = (highThreat || now < st.fastAssistUntil) && st.leadPilot !== "fast";
    const showHeavyAssist = (highThreat || now < st.heavyAssistUntil) && st.leadPilot !== "heavy1" && st.leadPilot !== "heavy2";

    const interceptT = now < st.fastInterceptUntil ? 1 - (st.fastInterceptUntil - now) / 2600 : 0;

    // Fast scout shoots ahead during intercept, then settles cleanly onto left/upper flank
    let rawFastX = isHorizontalSideScroll
      ? interceptT > 0
        ? leadX + Math.sin(interceptT * Math.PI) * 165
        : leadX + 18
      : interceptT > 0
        ? leadX + Math.sin(interceptT * Math.PI * 2) * 32
        : Math.max(w * 0.16, leadX - 66);

    let rawFastY = isHorizontalSideScroll
      ? Math.max(h * 0.16, leadY - 64)
      : interceptT > 0
        ? leadY - Math.sin(interceptT * Math.PI) * 150
        : leadY + 14;

    // Heavy/support craft stays slightly behind to aid and assess without overlapping
    let rawHeavyX = isHorizontalSideScroll
      ? Math.max(w * 0.12, leadX - 42)
      : Math.min(w * 0.84, leadX + 68);

    let rawHeavyY = isHorizontalSideScroll
      ? Math.min(h * 0.84, leadY + 64)
      : Math.min(h * 0.88, leadY + 42);

    const fastPos = applySeparationBuffer(leadX, leadY, rawFastX, rawFastY, 64);
    const heavyPos = applySeparationBuffer(leadX, leadY, rawHeavyX, rawHeavyY, 68);

    // 4. Autonomous AI wingmen firing + periodic radio callouts
    const fastAutoFiring = showFastAssist && (now % 900 < 170 || interceptT > 0);
    const heavyAutoFiring = showHeavyAssist && ((now + 450) % 1050 < 170);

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

    // Render alternate lead craft ONLY when player switched off primary (prevents duplicate ghost ship over native craft)
    if (st.leadPilot === "fast") {
      drawCraftSpriteOrFallback(
        ctx,
        cfg.pilots.fast,
        activeLeadX,
        leadY,
        isHorizontalSideScroll ? 68 : 58,
        isHorizontalSideScroll ? 44 : 92,
        isHorizontalSideScroll ? 0 : fishtailAngle,
        sec === "detroit"
      );
      if (sec === "detroit") {
        drawTwinThrusters(ctx, activeLeadX, leadY + 14, fishtailAngle, now, isBoosting, 1.25);
      }
    } else if (st.leadPilot === "heavy1" || st.leadPilot === "heavy2") {
      const isAmina = sec === "fleet" && st.leadPilot === "heavy1";
      drawCraftSpriteOrFallback(
        ctx,
        cfg.pilots[st.leadPilot],
        activeLeadX,
        leadY,
        isHorizontalSideScroll ? 76 : isAmina ? 72 : 66,
        isHorizontalSideScroll ? 48 : isAmina ? 96 : 88,
        isHorizontalSideScroll ? 0 : fishtailAngle,
        sec === "detroit" || sec === "fleet"
      );
    } else if (sec === "detroit" && (isBoosting || isLaunching)) {
      drawTwinThrusters(ctx, activeLeadX, leadY, fishtailAngle, now, isBoosting, 1);
    }

    // Render Fast Scout + Autonomous Weapons Fire
    if (showFastAssist) {
      const weave = Math.sin(now * 0.007) * 3;
      const fx = isHorizontalSideScroll ? fastPos.x : fastPos.x + weave;
      const fy = isHorizontalSideScroll ? fastPos.y + weave : fastPos.y;
      drawCraftSpriteOrFallback(
        ctx,
        cfg.pilots.fast,
        fx,
        fy,
        isHorizontalSideScroll ? 64 : 58,
        isHorizontalSideScroll ? 40 : 92,
        0,
        sec === "detroit"
      );

      if (fastAutoFiring) {
        if (isHorizontalSideScroll) {
          drawCrispBolt(ctx, fx + 24, fy, Math.min(w - 16, fx + 135), fy, 4, 5, cfg.pilots.fast.boltOuter, cfg.pilots.fast.boltCore);
        } else {
          drawCrispBolt(ctx, fx, fy - 24, fx, Math.max(36, fy - 115), 4, 6, cfg.pilots.fast.boltOuter, cfg.pilots.fast.boltCore);
        }
      }
    }

    // Render Heavy/Rear Support + Autonomous Weapons Fire
    if (showHeavyAssist) {
      const isAmina = sec === "fleet";
      const hx = heavyPos.x;
      const hy = heavyPos.y;
      drawCraftSpriteOrFallback(
        ctx,
        cfg.pilots.heavy1,
        hx,
        hy,
        isHorizontalSideScroll ? 74 : isAmina ? 72 : 66,
        isHorizontalSideScroll ? 46 : isAmina ? 96 : 88,
        0,
        sec === "detroit" || sec === "fleet"
      );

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

    // 5. Rescue Sequence: Tractor Beam -> Damaged Craft Falls Back & Blows Up Droids -> Nanobots Rebuild Ship
    if (st.rescuePhase !== "idle") {
      const elapsed = now - st.rescueStartedAt;

      if (st.rescuePhase === "tractor") {
        // Rescuer pulls up alongside player and locks tractor beam
        const rescuerX = isHorizontalSideScroll ? st.rescueX + 12 : Math.max(46, st.rescueX - 62);
        const rescuerY = isHorizontalSideScroll ? Math.max(44, st.rescueY - 56) : st.rescueY - 12;
        const rescuerPilot = sec === "fleet" ? cfg.pilots.heavy1 : cfg.pilots.heavy2;

        drawCraftSpriteOrFallback(
          ctx,
          rescuerPilot,
          rescuerX,
          rescuerY,
          isHorizontalSideScroll ? 76 : 70,
          isHorizontalSideScroll ? 48 : 94,
          0,
          sec === "detroit" || sec === "fleet"
        );

        // Glowing extraction tractor beam
        ctx.strokeStyle = "rgba(56, 189, 248, 0.95)";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(rescuerX, rescuerY);
        ctx.lineTo(st.rescueX, st.rescueY);
        ctx.stroke();

        ctx.strokeStyle = "rgba(253, 224, 71, 0.9)";
        ctx.lineWidth = 1.4;
        ctx.stroke();

        if (elapsed >= 1100) {
          st.rescuePhase = "detonate";
          st.rescueStartedAt = now;
          st.shockwaveUntil = now + 950;
          awardMarrowBonus(500, 25, 500);
          injectWalkieLine(cfg.rescueDone);
        }
      } else if (st.rescuePhase === "detonate") {
        // Damaged ship falls back into enemy droids and detonates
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

        if (elapsed >= 900) {
          st.rescuePhase = "nanobots";
          st.rescueStartedAt = now;
          st.leadPilot = sec === "fleet" ? "heavy1" : "heavy2";
          syncSectorHudBar(sec);
        }
      } else if (st.rescuePhase === "nanobots") {
        // Repair nanobots swarm and rebuild Marcus Prime's / Wakan's craft to 100% for the next round
        st.nanobotHull = Math.min(100, st.nanobotHull + dtSec * 34);
        writeHullValue(st.nanobotHull);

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

        if (st.nanobotHull >= 100) {
          st.rescuePhase = "idle";
          st.leadPilot = "primary";
          st.morphFlashUntil = now + 750;
          injectWalkieLine(cfg.pilots.primary.radio);
          syncSectorHudBar(sec);
        }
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

    if (st.radarThreatAhead) {
      ctx.fillStyle = "rgba(127, 29, 29, 0.9)";
      ctx.strokeStyle = "#f87171";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(w * 0.5 - 108, 8, 216, 20, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fef08a";
      ctx.font = "800 8px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(cfg.radarLabel, w * 0.5, 21);
    }

    ctx.restore();
  }

  function syncSectorHudBar(forceSec) {
    try {
      const canvases = document.querySelectorAll("canvas");
      let targetCanvas = null;
      let sec = forceSec || null;
      for (let i = 0; i < canvases.length; i++) {
        const detected = detectSectorForCanvas(canvases[i]);
        if (detected) {
          targetCanvas = canvases[i];
          sec = detected;
          break;
        }
      }
      if (!targetCanvas || !targetCanvas.parentElement || !sec) return;
      state.activeSector = sec;

      const cfg = SECTOR_CONFIGS[sec];
      const st = state.sectors[sec];
      let bar = document.getElementById("rfl-sector-squad-bar");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "rfl-sector-squad-bar";
        bar.style.cssText =
          "margin:6px auto;max-width:440px;background:#0b1120;border:1px solid #38bdf8;border-radius:9px;padding:6px 8px;color:#f8fafc;font:700 10px/1.2 system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;gap:5px";
        targetCanvas.parentElement.insertBefore(bar, targetCanvas.nextSibling);
      }

      const activePilot = cfg.pilots[st.leadPilot] || cfg.pilots.primary;
      const bossWaveNum = Math.min(3, (st.bossStageIdx % 3) + 1);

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
        "m • BOSS WAVE " +
        bossWaveNum +
        "/3</span>" +
        '<span style="color:#38bdf8">Cleared: ' +
        st.bossesCleared +
        "</span>" +
        "</div>" +
        '<div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center">' +
        '<button type="button" data-act="lead:primary" style="' + chipStyle("primary") + '">' + cfg.pilots.primary.short + "</button>" +
        '<button type="button" data-act="lead:fast" style="' + chipStyle("fast") + '">' + cfg.pilots.fast.short + "</button>" +
        '<button type="button" data-act="lead:heavy1" style="' + chipStyle("heavy1") + '">' + cfg.pilots.heavy1.short + "</button>" +
        '<button type="button" data-act="lead:heavy2" style="' + chipStyle("heavy2") + '">' + cfg.pilots.heavy2.short + "</button>" +
        '<button type="button" data-act="intercept" style="background:' +
        (st.radarThreatAhead ? "#dc2626" : "#311042") +
        ';color:#fef08a;border:1px solid #a855f7;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">' +
        (st.radarThreatAhead ? "⚠ INTERCEPT!" : cfg.interceptBtn) +
        "</button>" +
        '<button type="button" data-act="showdown" style="background:#451a03;color:#fde047;border:1px solid #f59e0b;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">3-Squad</button>" +
        '<button type="button" data-act="rescue" style="background:#082f49;color:#7dd3fc;border:1px solid #38bdf8;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">' + cfg.rescueBtn + "</button>" +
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
            triggerCousinEmergencyRescue(sec, 180, 260);
          }
        };
      });
    } catch (e) {}
  }

  function renderUnifiedStorybookAtmosphere(c, portal, subState, isModernYazoo) {
    if (!c || !c.canvas) return;
    const w = c.canvas.width || 480;
    const h = c.canvas.height || 280;
    const now = Date.now() * 0.001;
    const k = state.atmosphereIntensity;

    c.save();

    if (portal === "HOMESTEAD") {
      if (isModernYazoo) {
        const modSky = c.createLinearGradient(0, 0, 0, h * 0.62);
        modSky.addColorStop(0, "rgba(30, 27, 75, " + Math.min(0.45, 0.25 * k).toFixed(3) + ")");
        modSky.addColorStop(0.6, "rgba(14, 165, 233, " + Math.min(0.35, 0.15 * k).toFixed(3) + ")");
        modSky.addColorStop(1, "rgba(251, 191, 36, " + Math.min(0.35, 0.17 * k).toFixed(3) + ")");
        c.fillStyle = modSky;
        c.fillRect(0, 0, w, h * 0.62);
      } else {
        const isTimber = subState === "TIMBER";
        const isFarm = subState === "FARM";

        const yazooSky = c.createLinearGradient(0, 0, 0, h * 0.64);
        if (isTimber) {
          yazooSky.addColorStop(0, "rgba(217, 119, 6, " + Math.min(0.42, 0.24 * k).toFixed(3) + ")");
          yazooSky.addColorStop(0.55, "rgba(16, 185, 129, " + Math.min(0.26, 0.12 * k).toFixed(3) + ")");
          yazooSky.addColorStop(1, "rgba(253, 224, 71, " + Math.min(0.36, 0.18 * k).toFixed(3) + ")");
        } else {
          yazooSky.addColorStop(0, "rgba(245, 158, 11, " + Math.min(0.44, 0.25 * k).toFixed(3) + ")");
          yazooSky.addColorStop(0.5, "rgba(251, 113, 133, " + Math.min(0.28, 0.12 * k).toFixed(3) + ")");
          yazooSky.addColorStop(1, "rgba(253, 224, 71, " + Math.min(0.4, 0.21 * k).toFixed(3) + ")");
        }
        c.fillStyle = yazooSky;
        c.fillRect(0, 0, w, h * 0.64);

        const sunX = isFarm ? w * 0.84 : isTimber ? w * 0.85 : w * 0.82;
        const sunY = h * 0.16;
        const halo = c.createRadialGradient(sunX, sunY, 8, sunX, sunY, w * 0.54);
        halo.addColorStop(0, "rgba(254, 240, 138, " + Math.min(0.52, 0.36 * k).toFixed(3) + ")");
        halo.addColorStop(0.55, "rgba(245, 158, 11, " + Math.min(0.28, 0.14 * k).toFixed(3) + ")");
        halo.addColorStop(1, "transparent");
        c.fillStyle = halo;
        c.beginPath();
        c.arc(sunX, sunY, w * 0.54, 0, Math.PI * 2);
        c.fill();
      }

      const groundY = h * 0.56;
      const groundGrad = c.createLinearGradient(0, groundY, 0, h);
      groundGrad.addColorStop(0, "rgba(253, 224, 71, 0.12)");
      groundGrad.addColorStop(1, "rgba(6, 78, 59, 0.24)");
      c.fillStyle = groundGrad;
      c.fillRect(0, groundY, w, h - groundY);
    } else if (portal === "FANNIE" || portal === "CLOCK") {
      const skyGrad = c.createLinearGradient(0, 0, 0, h * 0.66);
      skyGrad.addColorStop(0, "rgba(245, 158, 11, " + Math.min(0.45, 0.24 * k).toFixed(3) + ")");
      skyGrad.addColorStop(0.52, "rgba(244, 114, 182, " + Math.min(0.28, 0.12 * k).toFixed(3) + ")");
      skyGrad.addColorStop(1, "rgba(253, 224, 71, " + Math.min(0.4, 0.2 * k).toFixed(3) + ")");
      c.fillStyle = skyGrad;
      c.fillRect(0, 0, w, h * 0.66);

      const treeGlow = c.createRadialGradient(w * 0.5, h * 0.48, 8, w * 0.5, h * 0.48, w * 0.34);
      treeGlow.addColorStop(0, "rgba(254, 240, 138, " + Math.min(0.42, 0.26 * k).toFixed(3) + ")");
      treeGlow.addColorStop(1, "transparent");
      c.fillStyle = treeGlow;
      c.beginPath();
      c.arc(w * 0.5, h * 0.48, w * 0.34, 0, Math.PI * 2);
      c.fill();
    }

    const moteCount = portal === "HOMESTEAD" ? 18 : 14;
    for (let i = 0; i < moteCount; i++) {
      const fx = w * (0.06 + ((i * 0.19) % 0.88)) + Math.sin(now * 0.85 + i * 1.6) * 14;
      const fy = h * (0.24 + ((i * 0.14) % 0.66)) + Math.cos(now * 1.15 + i * 2.0) * 8;
      const pulse = 0.45 + 0.55 * Math.sin(now * 2.5 + i * 1.8);
      const r = 1.7 + (i % 3) * 0.65;

      const glow = c.createRadialGradient(fx, fy, 0.4, fx, fy, r * 3.8);
      glow.addColorStop(
        0,
        (isModernYazoo && i % 2 === 0 ? "rgba(125, 211, 252, " : "rgba(254, 240, 138, ") +
          (0.88 * pulse).toFixed(3) +
          ")"
      );
      glow.addColorStop(1, "transparent");
      c.fillStyle = glow;
      c.beginPath();
      c.arc(fx, fy, r * 3.8, 0, Math.PI * 2);
      c.fill();
    }

    const vig = c.createRadialGradient(w * 0.5, h * 0.5, w * 0.34, w * 0.5, h * 0.5, w * 0.68);
    vig.addColorStop(0, "transparent");
    vig.addColorStop(1, "rgba(9, 13, 22, 0.22)");
    c.fillStyle = vig;
    c.fillRect(0, 0, w, h);

    c.restore();
  }

  function installTweaksHook() {
    if (
      !state.hooked &&
      typeof window.updateAndDrawFloatingLabels === "function" &&
      !window.updateAndDrawFloatingLabels._rflTweaksHooked
    ) {
      const prevFn = window.updateAndDrawFloatingLabels;
      window.updateAndDrawFloatingLabels = function () {
        const res = prevFn.apply(this, arguments);
        try {
          if (
            typeof window.game === "object" &&
            window.game &&
            typeof window.ctx === "object" &&
            window.ctx
          ) {
            const portal = window.game.portal;
            if (portal === "HOMESTEAD" || portal === "FANNIE" || portal === "CLOCK") {
              const modernBtn = document.getElementById("rfl-toggle-modern-btn");
              const isModern = Boolean(
                modernBtn &&
                  modernBtn.textContent &&
                  modernBtn.textContent.indexOf("Modern") !== -1
              );
              renderUnifiedStorybookAtmosphere(
                window.ctx,
                portal,
                window.game.state,
                isModern
              );
            }
          }
        } catch (e) {}
        return res;
      };
      window.updateAndDrawFloatingLabels._rflTweaksHooked = true;
      state.hooked = true;
    }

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
                if (ctx) renderSectorSquadLayer(ctx, c, sec);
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

    window.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") {
        steerActiveSector(-1);
      } else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") {
        steerActiveSector(1);
      } else if (ev.key === "ArrowUp" || ev.key === "w" || ev.key === "W") {
        triggerSectorBoost(state.activeSector, false);
      } else if (ev.key === "f" || ev.key === "F" || ev.code === "Space") {
        triggerSectorStrike(state.activeSector);
      } else if (ev.key === "e" || ev.key === "E" || ev.key === "Shift") {
        triggerSectorShockwave(state.activeSector);
      }
    });
  }

  function bootTweaks() {
    ensureSpritesLoaded();
    bindSectorActionTriggers();
    installTweaksHook();
    setTimeout(function () { syncSectorHudBar(); }, 400);

    const iv = setInterval(function () {
      installTweaksHook();
      syncSectorHudBar();
      if (state.hooked && state.rafHooked) clearInterval(iv);
    }, 300);
    setTimeout(function () {
      clearInterval(iv);
    }, 8000);

    window.RFLGameTweaks = {
      version: TWEAKS_VERSION,
      setLeadPilot: setLeadPilot,
      triggerRadarIntercept: triggerRadarIntercept,
      triggerHighThreatShowdown: triggerHighThreatShowdown,
      triggerCousinEmergencyRescue: triggerCousinEmergencyRescue,
      triggerSectorBoost: triggerSectorBoost,
      triggerSectorStrike: triggerSectorStrike,
      triggerSectorShockwave: triggerSectorShockwave,
      reloadSprites: function () {
        state.sprites = {};
        ensureSpritesLoaded(true);
      },
      setIntensity: function (val) {
        const num = Number(val);
        if (!isNaN(num) && num >= 0 && num <= 2) {
          state.atmosphereIntensity = num;
        }
        return state.atmosphereIntensity;
      },
      getIntensity: function () {
        return state.atmosphereIntensity;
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
