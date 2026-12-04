(function initRFLGameTweaks() {
  "use strict";

  const TWEAKS_VERSION = "2.0.0";
  const CYCLE_SPRITE_FILE = "marcus-prime-313-cycle-helix.png";
  const XOCHITL_SPRITE_FILE = "xochitl-solar-striker-helix.png";

  const PILOT_ROSTER = {
    car: {
      id: "car",
      label: "Marcus Prime ('313 Car)",
      shortLabel: "Car",
      accent: "#38bdf8",
      glow: "#7dd3fc",
      boltOuter: "rgba(56, 189, 248, 0.9)",
      boltCore: "rgba(255, 255, 255, 0.96)",
      steerStep: 0.075,
      radio: "Marcus Prime (313): 'Back behind the wheel of the 313 Interceptor—grid shockwave hot!'"
    },
    cycle: {
      id: "cycle",
      label: "Marcus Prime ('313 Volt Cycle)",
      shortLabel: "Volt Cycle",
      accent: "#a855f7",
      glow: "#e879f9",
      boltOuter: "rgba(192, 132, 252, 0.92)",
      boltCore: "rgba(240, 171, 252, 0.98)",
      steerStep: 0.095,
      radio: "Marcus Prime (313): 'Vaulted onto the 313 Volt Cycle—razor-thin lane weave and arc-whips live!'"
    },
    xochitl: {
      id: "xochitl",
      label: "Xochitl (Solar Striker)",
      shortLabel: "Xochitl",
      accent: "#fb7185",
      glow: "#fde047",
      boltOuter: "rgba(251, 146, 60, 0.94)",
      boltCore: "rgba(254, 240, 138, 0.98)",
      steerStep: 0.072,
      radio: "Xochitl: 'Solar Striker taking lead point—twin solar-flame plasma lances armed!'"
    },
    zokito: {
      id: "zokito",
      label: "Zokito (Vanguard Wing)",
      shortLabel: "Zokito",
      accent: "#38bdf8",
      glow: "#bae6fd",
      boltOuter: "rgba(14, 165, 233, 0.94)",
      boltCore: "rgba(255, 255, 255, 0.98)",
      steerStep: 0.074,
      radio: "Zokito: 'Vanguard Wing on point—orbital rail-cannon locked on Syndicate rigs!'"
    }
  };

  const CHAPTER_BOSS_WAVE = [
    {
      id: "magma_weaver",
      name: "MAGMA-WEAVER",
      rewardPts: 1500,
      rewardOre: 75,
      highThreat: false,
      intro: "Marcus Prime (313): 'Boss 1 on Woodward—Magma-Weaver is superheating the asphalt!'"
    },
    {
      id: "apex_volt",
      name: "APEX VOLT",
      rewardPts: 3000,
      rewardOre: 150,
      highThreat: false,
      intro: "Wakan (Trench): 'Boss 2 incoming—Apex Volt is trying to box your lanes, cousin!'"
    },
    {
      id: "dread_harmonic",
      name: "DREAD HARMONIC",
      rewardPts: 5000,
      rewardOre: 300,
      highThreat: true,
      intro: "Marcus Prime (313): 'HIGH-THREAT SHOWDOWN! Dread Harmonic is jamming the 313—full Vanguard squad roll out!'"
    }
  ];

  const state = {
    hooked: false,
    rafHooked: false,
    atmosphereIntensity: 1.15,
    launchStartedAt: 0,
    launchDurationMs: 550,
    boostUntil: 0,
    boltStartedAt: 0,
    boltDurationMs: 130,
    shockwaveUntil: 0,
    laneShiftRatio: 0.04,
    skidMarks: [],
    lastSkidAt: 0,
    distanceMeters: 0,
    lastTickAt: 0,
    leadPilot: "car",
    cycleAssistUntil: 0,
    cycleInterceptStrikeUntil: 0,
    wingmanAssistUntil: 0,
    wingmanAssistId: "xochitl",
    highThreatShowdownUntil: 0,
    radarThreatAhead: false,
    nextRadarAtMeters: 420,
    bossStageIdx: 0,
    bossesClearedThisRun: 0,
    nextBossAtMeters: 750,
    rescueActive: false,
    rescueStartedAt: 0,
    rescueCarX: 0,
    rescueCarY: 0,
    carDetonatedThisRun: false,
    lastHullCheckAt: 0,
    morphFlashUntil: 0,
    cycleImg: null,
    xochitlImg: null
  };

  function getRootPrefix() {
    const p = window.location.pathname.toLowerCase();
    return p.indexOf("/vanguard/") !== -1 || p.endsWith("/vanguard") ? "../" : "./";
  }

  function loadSpriteWithFallback(filename) {
    const img = new Image();
    const prefix = getRootPrefix();
    const candidates = [prefix + filename, "./" + filename, "../" + filename];
    let idx = 0;
    img.onerror = function () {
      idx++;
      if (idx < candidates.length) img.src = candidates[idx];
    };
    img.src = candidates[0];
    return img;
  }

  function ensureSpritesLoaded() {
    if (!state.cycleImg) state.cycleImg = loadSpriteWithFallback(CYCLE_SPRITE_FILE);
    if (!state.xochitlImg) state.xochitlImg = loadSpriteWithFallback(XOCHITL_SPRITE_FILE);
  }

  function injectWalkieLine(text) {
    const nodes = document.querySelectorAll("div,p,span");
    for (let i = 0; i < nodes.length; i++) {
      const el = nodes[i];
      if (
        el.children.length === 0 &&
        el.textContent &&
        (el.textContent.indexOf("Marcus Prime (313):") !== -1 ||
          el.textContent.indexOf("Wakan (Trench):") !== -1 ||
          el.textContent.indexOf("Xochitl:") !== -1 ||
          el.textContent.indexOf("Zokito:") !== -1 ||
          el.textContent.indexOf("Nénambi Prime:") !== -1 ||
          el.textContent.indexOf("WALKIE-TALKIE") !== -1)
      ) {
        if (el.textContent.indexOf("WALKIE-TALKIE") === -1) {
          el.textContent = text;
          break;
        }
      }
    }
  }

  function awardMarrowBonus(pts, ore, legacyPts) {
    if (window.RFLBridge && typeof window.RFLBridge.syncWallet === "function") {
      window.RFLBridge.syncWallet(pts || 0, ore || 0, legacyPts || pts || 0);
    }
  }

  function setLeadPilot(pilotId) {
    if (!PILOT_ROSTER[pilotId]) return;
    ensureSpritesLoaded();
    state.leadPilot = pilotId;
    state.morphFlashUntil = Date.now() + 650;
    injectWalkieLine(PILOT_ROSTER[pilotId].radio);
    syncRideHudBar();
  }

  function triggerCycleRadarIntercept() {
    ensureSpritesLoaded();
    const now = Date.now();
    state.radarThreatAhead = false;
    state.cycleAssistUntil = Math.max(state.cycleAssistUntil, now + 9000);
    state.cycleInterceptStrikeUntil = now + 2200;
    state.boltStartedAt = now;
    injectWalkieLine("Marcus Prime (313): '313 Volt Cycle rocketing ahead—arc-whips clearing the threat 10 miles up!'");
    awardMarrowBonus(250, 10, 250);
    syncRideHudBar();
  }

  function triggerHighThreatShowdown() {
    ensureSpritesLoaded();
    const now = Date.now();
    state.highThreatShowdownUntil = Math.max(state.highThreatShowdownUntil, now + 14000);
    state.cycleAssistUntil = Math.max(state.cycleAssistUntil, now + 14000);
    state.wingmanAssistUntil = Math.max(state.wingmanAssistUntil, now + 14000);
    state.morphFlashUntil = now + 750;
    if (window.RFLBridge && typeof window.RFLBridge.announceBoss === "function") {
      window.RFLBridge.announceBoss("detroit", "dread_harmonic");
    }
    injectWalkieLine("Marcus Prime (313): 'HIGH-THREAT SURGE! Full Vanguard squad rolling in—all weapons hot!'");
    syncRideHudBar();
  }

  function triggerZokitoEmergencyRescue(currentCarX, currentCarY) {
    if (state.rescueActive) return;
    ensureSpritesLoaded();
    const now = Date.now();
    state.rescueActive = true;
    state.rescueStartedAt = now;
    state.rescueCarX = currentCarX || 180;
    state.rescueCarY = currentCarY || 280;
    state.carDetonatedThisRun = true;
    state.shockwaveUntil = now + 1400;

    injectWalkieLine("Zokito: 'I'm coming to get you, cousin! Locking extraction beam—detonating the damaged rig on the Syndicate!'");

    // Restore hull buffer in global game state if accessible so player gets a true second wind
    try {
      if (typeof window.hull === "number" && window.hull <= 20) {
        window.hull = 65;
      }
      if (window.game && typeof window.game.hull === "number" && window.game.hull <= 20) {
        window.game.hull = 65;
      }
    } catch (e) {}

    setTimeout(function () {
      state.leadPilot = "zokito";
      state.morphFlashUntil = Date.now() + 800;
      injectWalkieLine("Zokito: 'Got you aboard, cousin! Damaged 313 detonated the chase rigs—taking lead point now!'");
      syncRideHudBar();
    }, 1150);

    setTimeout(function () {
      state.rescueActive = false;
    }, 2400);

    syncRideHudBar();
  }

  function advanceChapterBossWave(now) {
    const boss = CHAPTER_BOSS_WAVE[state.bossStageIdx % CHAPTER_BOSS_WAVE.length];
    state.bossStageIdx += 1;
    state.bossesClearedThisRun += 1;
    state.nextBossAtMeters += 850;

    if (window.RFLBridge && typeof window.RFLBridge.announceBoss === "function") {
      window.RFLBridge.announceBoss("detroit", boss.id);
    }

    injectWalkieLine(boss.intro);

    if (boss.highThreat) {
      state.highThreatShowdownUntil = Math.max(state.highThreatShowdownUntil, now + 15000);
    } else if (state.bossStageIdx % 2 === 0) {
      state.cycleAssistUntil = Math.max(state.cycleAssistUntil, now + 11000);
    } else {
      state.wingmanAssistUntil = Math.max(state.wingmanAssistUntil, now + 11000);
      state.wingmanAssistId = "xochitl";
    }

    // Pay scaling Marrow Points & Larimar Ore for surviving/clearing each boss wave
    awardMarrowBonus(boss.rewardPts, boss.rewardOre, boss.rewardPts);
  }

  function readDetroitHullPercent() {
    try {
      if (typeof window.hull === "number") return window.hull;
      if (window.game && typeof window.game.hull === "number") return window.game.hull;
      const nodes = document.querySelectorAll("span,div");
      for (let i = 0; i < nodes.length; i++) {
        const t = nodes[i].textContent || "";
        if (nodes[i].children.length === 0 && t.indexOf("Hull:") !== -1) {
          const m = t.match(/Hull:\s*(\d+)%/i);
          if (m) return parseInt(m[1], 10);
        }
      }
    } catch (e) {}
    return 100;
  }

  function steerCar(dirSign) {
    const step = (PILOT_ROSTER[state.leadPilot] || PILOT_ROSTER.car).steerStep;
    state.laneShiftRatio = Math.max(-0.19, Math.min(0.19, state.laneShiftRatio + dirSign * step));
  }

  function triggerLaunchFishtail(fullLaunch) {
    const now = Date.now();
    if (fullLaunch) {
      state.launchStartedAt = now;
      state.distanceMeters = 0;
      state.bossStageIdx = 0;
      state.bossesClearedThisRun = 0;
      state.nextBossAtMeters = 750;
      state.nextRadarAtMeters = 420;
      state.radarThreatAhead = false;
      state.carDetonatedThisRun = false;
      state.rescueActive = false;
      state.cycleAssistUntil = 0;
      state.wingmanAssistUntil = 0;
      state.highThreatShowdownUntil = 0;
    }
    state.boostUntil = Math.max(state.boostUntil, now + 1300);
  }

  function triggerVoltStrike() {
    state.boltStartedAt = Date.now();
  }

  function triggerGridShockwave() {
    state.shockwaveUntil = Math.max(state.shockwaveUntil, Date.now() + 650);
  }

  function isGlobeOrDeckCanvas(canvas) {
    if (!canvas) return true;
    const cid = (canvas.id || "").toLowerCase();
    const cls = (canvas.className || "").toLowerCase();
    if (
      cid.indexOf("globe") !== -1 ||
      cid.indexOf("sky") !== -1 ||
      cid.indexOf("nexus") !== -1 ||
      cid.indexOf("orbit") !== -1 ||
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

  function isDetroitCanvas(canvas) {
    if (!canvas || canvas.offsetParent === null || isGlobeOrDeckCanvas(canvas)) {
      return false;
    }
    const cid = (canvas.id || "").toLowerCase();
    if (cid.indexOf("detroit") !== -1 || cid.indexOf("313") !== -1 || cid.indexOf("race") !== -1) {
      return true;
    }
    let parent = canvas.parentElement;
    for (let i = 0; i < 5 && parent; i++) {
      const txt = (parent.innerText || "").toUpperCase();
      if (
        txt.indexOf("WOODWARD AVENUE") !== -1 ||
        txt.indexOf("313 GRID") !== -1 ||
        txt.indexOf("VOLT BEAMS") !== -1
      ) {
        return true;
      }
      parent = parent.parentElement;
    }
    return false;
  }

  function drawCrispBolt(ctx, x1, y1, x2, y2, steps, spread, outerCol, coreCol) {
    ctx.strokeStyle = outerCol || "rgba(56, 189, 248, 0.9)";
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

    ctx.strokeStyle = coreCol || "rgba(255, 255, 255, 0.96)";
    ctx.lineWidth = 1.3;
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

  function drawRailCannonBurst(ctx, x, y, topY, alpha) {
    ctx.strokeStyle = "rgba(56, 189, 248, " + alpha.toFixed(3) + ")";
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, topY);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 255, 255, " + alpha.toFixed(3) + ")";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, topY);
    ctx.stroke();

    for (let r = 0; r < 3; r++) {
      const ry = y - (y - topY) * ((r + 1) / 3.5);
      ctx.strokeStyle = "rgba(186, 230, 253, " + (alpha * 0.85).toFixed(3) + ")";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(x, ry, 10 - r * 2, 3.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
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

  function drawWingmanCraftSprite(ctx, allyId, x, y, w, h, angle) {
    if (allyId === "xochitl" && state.xochitlImg && state.xochitlImg.complete && state.xochitlImg.naturalWidth > 0) {
      ctx.save();
      const aura = ctx.createRadialGradient(x, y, 4, x, y, Math.max(w, h) * 0.65);
      aura.addColorStop(0, "rgba(251, 146, 60, 0.42)");
      aura.addColorStop(1, "transparent");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(w, h) * 0.65, 0, Math.PI * 2);
      ctx.fill();

      const isWide = state.xochitlImg.naturalWidth > state.xochitlImg.naturalHeight * 1.15;
      ctx.translate(x, y);
      if (angle) ctx.rotate(angle);
      if (isWide) {
        ctx.rotate(-Math.PI / 2);
        ctx.drawImage(state.xochitlImg, -h * 0.5, -w * 0.5, h, w);
      } else {
        ctx.drawImage(state.xochitlImg, -w * 0.5, -h * 0.5, w, h);
      }
      ctx.restore();
      return;
    }

    const cfg = PILOT_ROSTER[allyId] || PILOT_ROSTER.zokito;
    ctx.save();
    ctx.translate(x, y);
    if (angle) ctx.rotate(angle);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, Math.max(w, h) * 0.68);
    aura.addColorStop(0, cfg.glow + "48");
    aura.addColorStop(1, "transparent");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(w, h) * 0.68, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = cfg.accent;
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

    ctx.fillStyle = cfg.glow;
    ctx.beginPath();
    ctx.arc(0, -h * 0.04, w * 0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function renderDetroit313VisualLayer(ctx, canvas) {
    if (!ctx || !canvas || !isDetroitCanvas(canvas)) return;
    const now = Date.now();
    if (!state.lastTickAt) state.lastTickAt = now;
    const dtSec = Math.min(0.2, (now - state.lastTickAt) * 0.001);
    state.lastTickAt = now;

    const launchElapsed = now - state.launchStartedAt;
    const isLaunching = launchElapsed >= 0 && launchElapsed <= state.launchDurationMs;
    const isBoosting =
      now < state.boostUntil ||
      (window.RFLBridge &&
        window.RFLBridge.isTurboActive &&
        window.RFLBridge.isTurboActive());

    state.distanceMeters += dtSec * (isBoosting ? 185 : 95);

    // 10-Mile Threat Ahead Radar Trigger
    if (!state.radarThreatAhead && state.distanceMeters >= state.nextRadarAtMeters) {
      state.radarThreatAhead = true;
      state.nextRadarAtMeters += 620;
      injectWalkieLine("⚠ 313 RADAR: 'Heavy Syndicate blockade 10 miles ahead! Tap CYCLE INTERCEPT to clear the lane!'");
      syncRideHudBar();
    }

    // Multi-Boss Chapter Escalation (Boss 1 -> Boss 2 -> Boss 3 High-Threat Showdown)
    if (state.distanceMeters >= state.nextBossAtMeters) {
      advanceChapterBossWave(now);
      syncRideHudBar();
    }

    const w = canvas.width || 360;
    const h = canvas.height || 420;
    const leadX = w * (0.5 + state.laneShiftRatio);
    const leadY = h * 0.66;

    // Check critical hull (<= 15%) every 600ms for Zokito's Emergency Rescue
    if (now - state.lastHullCheckAt > 600) {
      state.lastHullCheckAt = now;
      const curHull = readDetroitHullPercent();
      if (curHull > 0 && curHull <= 15 && !state.rescueActive && !state.carDetonatedThisRun && state.leadPilot === "car") {
        triggerZokitoEmergencyRescue(leadX, leadY);
      }
    }

    const boltElapsed = now - state.boltStartedAt;
    const isBolting = boltElapsed >= 0 && boltElapsed <= state.boltDurationMs;
    const isShocking =
      now < state.shockwaveUntil ||
      (window.RFLBridge &&
        window.RFLBridge.isShieldActive &&
        window.RFLBridge.isShieldActive());

    const highThreat = now < state.highThreatShowdownUntil;
    const showCycleAssist = (highThreat || now < state.cycleAssistUntil) && state.leadPilot !== "cycle";
    const showWingmanAssist =
      (highThreat || now < state.wingmanAssistUntil) &&
      state.leadPilot !== "xochitl" &&
      state.leadPilot !== "zokito";

    const cycleW = 58;
    const cycleH = 92;
    const cycleInterceptT = now < state.cycleInterceptStrikeUntil ? 1 - (state.cycleInterceptStrikeUntil - now) / 2200 : 0;
    const cycleX = Math.max(w * 0.24, leadX - 54);
    const cycleY = cycleInterceptT > 0 ? leadY - Math.sin(cycleInterceptT * Math.PI) * 145 : leadY + 28;

    const wingmanW = 66;
    const wingmanH = 88;
    const wingmanX = Math.min(w * 0.76, leadX + 58);
    const wingmanY = leadY + 24;

    const launchT = isLaunching ? launchElapsed / state.launchDurationMs : 1;
    const fishtailAngle = isLaunching
      ? Math.sin(launchT * Math.PI * 3) * (1 - launchT) * 0.14
      : 0;
    const fishtailOffsetX = isLaunching
      ? Math.sin(launchT * Math.PI * 3) * (1 - launchT) * 10
      : 0;

    if ((isLaunching || isBoosting || showCycleAssist || state.leadPilot === "cycle") && now - state.lastSkidAt > 42) {
      state.lastSkidAt = now;
      state.skidMarks.push({
        x: leadX + fishtailOffsetX,
        y: leadY + 22,
        cycleX: state.leadPilot === "cycle" ? leadX + fishtailOffsetX : cycleX,
        cycleY: (state.leadPilot === "cycle" ? leadY : cycleY) + cycleH * 0.34,
        alpha: 0.45,
        hasCycle: showCycleAssist || state.leadPilot === "cycle"
      });
      if (state.skidMarks.length > 22) {
        state.skidMarks.shift();
      }
    }

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // 1. Tire Marks & Bio-Electric Cycle Wake
    const scrollSpeed = isBoosting ? 7.5 : 3.6;
    for (let i = state.skidMarks.length - 1; i >= 0; i--) {
      const m = state.skidMarks[i];
      m.y += scrollSpeed;
      m.cycleY += scrollSpeed;
      m.alpha -= 0.022;
      if (m.alpha <= 0 || m.y > h) {
        state.skidMarks.splice(i, 1);
        continue;
      }
      if (state.leadPilot === "car") {
        ctx.fillStyle = "rgba(9, 13, 22, " + m.alpha.toFixed(3) + ")";
        ctx.fillRect(m.x - 11, m.y, 4, 8);
        ctx.fillRect(m.x + 7, m.y, 4, 8);
      }
      if (m.hasCycle) {
        ctx.fillStyle = "rgba(168, 85, 247, " + (m.alpha * 0.85).toFixed(3) + ")";
        ctx.fillRect(m.cycleX - 3, m.cycleY, 6, 11);
      }
    }

    // 2. Render Active Lead Pilot Craft (if switched from default car)
    const activeLeadX = leadX + fishtailOffsetX;
    if (state.leadPilot === "cycle") {
      if (state.cycleImg && state.cycleImg.complete && state.cycleImg.naturalWidth > 0) {
        ctx.save();
        ctx.translate(activeLeadX, leadY);
        ctx.rotate(fishtailAngle);
        ctx.drawImage(state.cycleImg, -cycleW * 0.5, -cycleH * 0.5, cycleW, cycleH);
        ctx.restore();
      }
      drawTwinThrusters(ctx, activeLeadX, leadY + 14, fishtailAngle, now, isBoosting, 1.25);
    } else if (state.leadPilot === "xochitl" || state.leadPilot === "zokito") {
      drawWingmanCraftSprite(ctx, state.leadPilot, activeLeadX, leadY, wingmanW, wingmanH, fishtailAngle);
    } else if (isBoosting || isLaunching) {
      drawTwinThrusters(ctx, activeLeadX, leadY, fishtailAngle, now, isBoosting, 1);
    }

    // 3. AI Assist: '313 Volt Cycle (Trailing Left Flank or Rocket Intercept Ahead)
    if (showCycleAssist) {
      const weave = Math.sin(now * 0.007) * 3.5;
      if (state.cycleImg && state.cycleImg.complete && state.cycleImg.naturalWidth > 0) {
        ctx.save();
        ctx.translate(cycleX + weave, cycleY);
        ctx.drawImage(state.cycleImg, -cycleW * 0.5, -cycleH * 0.5, cycleW, cycleH);
        ctx.restore();
      }
      drawTwinThrusters(ctx, cycleX + weave, cycleY + 14, 0, now, true, 1.2);
      if (cycleInterceptT > 0.25 && cycleInterceptT < 0.78) {
        drawCrispBolt(
          ctx,
          cycleX + weave,
          cycleY - cycleH * 0.45,
          cycleX + weave,
          Math.max(24, cycleY - 95),
          5,
          8,
          "rgba(192, 132, 252, 0.92)",
          "rgba(255, 255, 255, 0.98)"
        );
      }
    }

    // 4. AI Assist: Vanguard Flagship Wingman (Trailing Right Flank on Assist / High-Threat Showdown)
    if (showWingmanAssist) {
      drawWingmanCraftSprite(ctx, state.wingmanAssistId, wingmanX, wingmanY, wingmanW, wingmanH, 0);
    }

    // 5. Zokito Emergency Extraction & Car Detonation Animation
    if (state.rescueActive) {
      const rElapsed = now - state.rescueStartedAt;
      const rT = Math.min(1, rElapsed / 2400);
      const zX = state.rescueCarX + (1 - Math.min(1, rT * 2)) * 90;
      const zY = state.rescueCarY - 38;

      drawWingmanCraftSprite(ctx, "zokito", zX, zY, 68, 90, 0);

      if (rT < 0.52) {
        // Golden-Cyan Ancestral Extraction Tether
        ctx.strokeStyle = "rgba(253, 224, 71, 0.92)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(zX, zY + 16);
        ctx.lineTo(state.rescueCarX, state.rescueCarY);
        ctx.stroke();
      } else {
        // Controlled Car Detonation Shockwave Against Trailing Syndicate Rigs
        const boomT = (rT - 0.52) / 0.48;
        const boomY = state.rescueCarY + boomT * 75;
        const boomR = 24 + boomT * 85;
        const boomAlpha = Math.max(0, 1 - boomT);

        const grad = ctx.createRadialGradient(state.rescueCarX, boomY, 4, state.rescueCarX, boomY, boomR);
        grad.addColorStop(0, "rgba(255, 255, 255, " + boomAlpha.toFixed(3) + ")");
        grad.addColorStop(0.4, "rgba(251, 146, 60, " + (boomAlpha * 0.9).toFixed(3) + ")");
        grad.addColorStop(0.75, "rgba(56, 189, 248, " + (boomAlpha * 0.65).toFixed(3) + ")");
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(state.rescueCarX, boomY, boomR, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 6. Distinct Signature Weapons per Lead & Assist (Brief 130ms Pulse — Zero Lingering Lines)
    if (isBolting) {
      const p = boltElapsed / state.boltDurationMs;
      const alpha = Math.max(0, 1 - p);
      const targetTopY = Math.max(46, leadY - 92);

      if (state.leadPilot === "xochitl") {
        drawSolarPlasmaLances(ctx, activeLeadX, leadY - 30, targetTopY, alpha);
      } else if (state.leadPilot === "zokito") {
        drawRailCannonBurst(ctx, activeLeadX, leadY - 30, targetTopY, alpha);
      } else if (state.leadPilot === "cycle") {
        drawCrispBolt(
          ctx,
          activeLeadX,
          leadY - 34,
          activeLeadX,
          targetTopY,
          5,
          9,
          "rgba(192, 132, 252, " + (0.9 * alpha).toFixed(3) + ")",
          "rgba(240, 171, 252, " + (0.98 * alpha).toFixed(3) + ")"
        );
      } else {
        drawCrispBolt(
          ctx,
          activeLeadX,
          leadY - 26,
          activeLeadX,
          targetTopY,
          4,
          7,
          "rgba(56, 189, 248, " + (0.85 * alpha).toFixed(3) + ")",
          "rgba(255, 255, 255, " + (0.95 * alpha).toFixed(3) + ")"
        );
      }

      if (showWingmanAssist) {
        drawSolarPlasmaLances(ctx, wingmanX, wingmanY - 28, Math.max(54, wingmanY - 86), alpha * 0.9);
      }
    }

    // 7. Shockwave / Morph Ring
    if (isShocking || now < state.morphFlashUntil) {
      const wavePulse = 0.8 + 0.2 * Math.sin(now * 0.025);
      const rx = 50 * wavePulse;
      const ry = 40 * wavePulse;
      ctx.strokeStyle =
        now < state.morphFlashUntil
          ? "rgba(251, 191, 36, 0.9)"
          : "rgba(125, 211, 252, 0.85)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(activeLeadX, leadY, rx, ry, fishtailAngle, 0, Math.PI * 2);
      ctx.stroke();
    }

    // 8. Compact 10-Mile Threat Ahead Radar Badge
    if (state.radarThreatAhead) {
      ctx.fillStyle = "rgba(127, 29, 29, 0.9)";
      ctx.strokeStyle = "#f87171";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(w * 0.5 - 88, 8, 176, 20, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fef08a";
      ctx.font = "800 9px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("⚠ THREAT 10 MI AHEAD • CALL CYCLE", w * 0.5, 21);
    }

    ctx.restore();
  }

  function syncRideHudBar() {
    try {
      const canvases = document.querySelectorAll("canvas");
      let targetCanvas = null;
      for (let i = 0; i < canvases.length; i++) {
        if (isDetroitCanvas(canvases[i])) {
          targetCanvas = canvases[i];
          break;
        }
      }
      if (!targetCanvas || !targetCanvas.parentElement) return;

      let bar = document.getElementById("rfl-313-ride-bar");
      if (!bar) {
        bar = document.createElement("div");
        bar.id = "rfl-313-ride-bar";
        bar.style.cssText =
          "margin:6px auto;max-width:440px;background:#0b1120;border:1px solid #38bdf8;border-radius:9px;padding:6px 8px;color:#f8fafc;font:700 10px/1.2 system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;gap:5px";
        targetCanvas.parentElement.insertBefore(bar, targetCanvas.nextSibling);
      }

      const activeCfg = PILOT_ROSTER[state.leadPilot] || PILOT_ROSTER.car;
      const bossWaveNum = Math.min(3, (state.bossStageIdx % 3) + 1);

      function chipStyle(id) {
        const active = state.leadPilot === id;
        return active
          ? "background:#f59e0b;color:#090d16;border:1px solid #fef08a;border-radius:6px;padding:4px 7px;font-weight:900;cursor:pointer"
          : "background:#1e293b;color:#e2e8f0;border:1px solid #475569;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer";
      }

      bar.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px">' +
        '<span style="color:#fde047">👑 LEAD: ' +
        activeCfg.shortLabel.toUpperCase() +
        " • " +
        Math.floor(state.distanceMeters) +
        "m • BOSS WAVE " +
        bossWaveNum +
        "/3</span>" +
        '<span style="color:#38bdf8">Cleared: ' +
        state.bossesClearedThisRun +
        "</span>" +
        "</div>" +
        '<div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center">' +
        '<button type="button" data-act="lead:car" style="' + chipStyle("car") + '">Car</button>' +
        '<button type="button" data-act="lead:cycle" style="' + chipStyle("cycle") + '">Volt Cycle</button>' +
        '<button type="button" data-act="lead:xochitl" style="' + chipStyle("xochitl") + '">Xochitl</button>' +
        '<button type="button" data-act="lead:zokito" style="' + chipStyle("zokito") + '">Zokito</button>' +
        '<button type="button" data-act="intercept" style="background:' +
        (state.radarThreatAhead ? "#dc2626" : "#311042") +
        ';color:#fef08a;border:1px solid #a855f7;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">' +
        (state.radarThreatAhead ? "⚠ INTERCEPT!" : "Cycle Strike") +
        "</button>" +
        '<button type="button" data-act="showdown" style="background:#451a03;color:#fde047;border:1px solid #f59e0b;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">3-Squad</button>' +
        '<button type="button" data-act="rescue" style="background:#082f49;color:#7dd3fc;border:1px solid #38bdf8;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">Zokito Rescue</button>' +
        "</div>";

      bar.querySelectorAll("button[data-act]").forEach(function (btn) {
        btn.onclick = function () {
          const act = btn.getAttribute("data-act");
          if (act.indexOf("lead:") === 0) {
            setLeadPilot(act.split(":")[1]);
          } else if (act === "intercept") {
            triggerCycleRadarIntercept();
          } else if (act === "showdown") {
            triggerHighThreatShowdown();
          } else if (act === "rescue") {
            triggerZokitoEmergencyRescue(180, 280);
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
              if (isDetroitCanvas(c)) {
                const ctx = c.getContext("2d");
                if (ctx) renderDetroit313VisualLayer(ctx, c);
              }
            }
          } catch (e) {}
          return out;
        });
      };
    }
  }

  function bindDetroitActionTriggers() {
    document.addEventListener(
      "click",
      function (ev) {
        const el =
          ev.target && ev.target.closest
            ? ev.target.closest("button,[role='button'],.btn")
            : ev.target;
        if (!el) return;
        const txt = ((el.textContent || "") + " " + (el.id || "")).toLowerCase();

        if (txt.indexOf("steer left") !== -1) {
          steerCar(-1);
        } else if (txt.indexOf("steer right") !== -1) {
          steerCar(1);
        }

        if (
          txt.indexOf("turbo") !== -1 ||
          txt.indexOf("boost") !== -1 ||
          txt.indexOf("1. detroit") !== -1 ||
          txt.indexOf("start") !== -1
        ) {
          triggerLaunchFishtail(
            txt.indexOf("1. detroit") !== -1 || txt.indexOf("start") !== -1
          );
        }
        if (
          txt.indexOf("volt") !== -1 ||
          txt.indexOf("lightning") !== -1 ||
          txt.indexOf("beam") !== -1 ||
          txt.indexOf("seeker") !== -1
        ) {
          triggerVoltStrike();
        }
        if (txt.indexOf("shockwave") !== -1 || txt.indexOf("shield") !== -1) {
          triggerGridShockwave();
        }
      },
      true
    );

    window.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") {
        steerCar(-1);
      } else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") {
        steerCar(1);
      } else if (ev.key === "ArrowUp" || ev.key === "w" || ev.key === "W") {
        triggerLaunchFishtail(false);
      } else if (ev.key === "f" || ev.key === "F" || ev.code === "Space") {
        triggerVoltStrike();
      } else if (ev.key === "e" || ev.key === "E" || ev.key === "Shift") {
        triggerGridShockwave();
      }
    });
  }

  function bootTweaks() {
    ensureSpritesLoaded();
    bindDetroitActionTriggers();
    installTweaksHook();
    setTimeout(syncRideHudBar, 400);

    const iv = setInterval(function () {
      installTweaksHook();
      syncRideHudBar();
      if (state.hooked && state.rafHooked) clearInterval(iv);
    }, 300);
    setTimeout(function () {
      clearInterval(iv);
    }, 8000);

    window.RFLGameTweaks = {
      version: TWEAKS_VERSION,
      setLeadPilot: setLeadPilot,
      triggerCycleRadarIntercept: triggerCycleRadarIntercept,
      triggerHighThreatShowdown: triggerHighThreatShowdown,
      triggerZokitoEmergencyRescue: triggerZokitoEmergencyRescue,
      triggerLaunchFishtail: triggerLaunchFishtail,
      triggerVoltStrike: triggerVoltStrike,
      triggerGridShockwave: triggerGridShockwave,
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
