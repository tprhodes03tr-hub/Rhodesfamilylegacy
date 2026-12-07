(function initRFLGameTweaks() {
  "use strict";

  // =========================================================================
  // [SECTION 0] CORE CONFIG, SPRITES, WEAPONS, CAMPAIGN LOADER & SHARED STATE
  // =========================================================================
  const TWEAKS_VERSION = "4.9.25-TRINITY-CLEAN";
  const SPRITE_RETRY_TAG = "?v=20261207f";
  const GAUNTLET_STORAGE_KEY = "rfl_weekend_gauntlet_v1";
  const LEGACY_WALLET_KEY = "rhodes_legacy_wallet";
  const SHARED_SAVE_KEY = "rfl_legacy_save_v1";

  const SPRITE_FILES = {
    cycle: ["marcus-prime-313-cycle-helix.png", "25749.png"],
    xochitl: ["xochitl-solar-striker-helix.png", "xochitl.png", "25777.png"],
    zokitoStar: ["zokito-star-interceptor-helix.png", "25776.jpg", "25777.png"],
    aminaFlagship: ["1796360523044.png", "amina-zazzau-star-flagship-helix.png", "amina-zazzau.png", "25773.png"],
    symbioteRig: ["symbiote-trench-rig-helix.png", "sundidata-prime.png", "sundiate.jpg", "25771.png"],
    nenambiCruiser: ["nenambi-resonance-cruiser-helix.png", "nenambi.png", "25769.png"]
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
      freewayStartLap: 2,
      neonShiftLap: 6,
      sideScrollStartLap: 11,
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
    fleet: { maxCycles: 5, sideScrollStartCycle: 4 }
  };

  const DETROIT_WOODWARD_BLOCKS = [
    { label: "WOODWARD", accent: "#38bdf8", hScale: 0.72, roofStyle: "pitched" },
    { label: "DETROIT", accent: "#facc15", hScale: 0.80, roofStyle: "parapet" },
    { label: "313 GRID", accent: "#a855f7", hScale: 0.70, roofStyle: "pitched" },
    { label: "FOX DIST", accent: "#38bdf8", hScale: 0.76, roofStyle: "parapet" }
  ];

  const DETROIT_FREEWAY_BLOCKS = [
    { label: "I-75 FWY", accent: "#34d399", hScale: 0.74, roofStyle: "parapet" },
    { label: "FISHER", accent: "#facc15", hScale: 0.80, roofStyle: "pitched" },
    { label: "VANGUARD", accent: "#f472b6", hScale: 0.78, roofStyle: "parapet" },
    { label: "CITADEL", accent: "#38bdf8", hScale: 0.72, roofStyle: "pitched" }
  ];

  function getRootPrefix() {
    if (window.RFLBridge && typeof window.RFLBridge.getRootPrefix === "function") {
      return window.RFLBridge.getRootPrefix();
    }
    const p = window.location.pathname.toLowerCase();
    return p.indexOf("/vanguard/") !== -1 || p.endsWith("/vanguard") ? "../" : "./";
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
    tag.src = getRootPrefix() + "rfl-vanguard-campaigns.js?v=2.2";
    tag.defer = true;
    tag.onerror = function () {
      if (tag.src.indexOf("../") !== -1) {
        tag.src = "./rfl-vanguard-campaigns.js?v=2.2";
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

  // =========================================================================
  // [SECTION 1] MARCUS PRIME '313 GRID (WOODWARD -> LAP 2 FISHER FWY, HOLO-CYCLES,
  //             APACHE GUNSHIPS, GROUND ROAD ORBS & SHOCK BEAM)
  // =========================================================================
  const ORB_VALUES = {
    yellow: {
      pts: 100,
      ore: 3,
      charge: 8,
      fill: "#fde047",
      glow: "rgba(253, 224, 71, 0.35)",
      powerTag: "SPEED SURGE + PURGE",
      label: "Yellow Orb (Speed Boost & Slowdown Purge)"
    },
    lightBlue: {
      pts: 200,
      ore: 8,
      charge: 20,
      fill: "#38bdf8",
      glow: "rgba(56, 189, 248, 0.40)",
      powerTag: "HOLO DECOY + VOLT",
      label: "Light-Blue Orb (Holo-Cycle Extension & Shock Charge)"
    },
    gold: {
      pts: 450,
      ore: 20,
      charge: 35,
      fill: "#f59e0b",
      glow: "rgba(245, 158, 11, 0.45)",
      powerTag: "CAR TIER + MAGNET",
      label: "Gold Orb (Car Tier Upgrade & Orb Magnet)"
    },
    larimarViolet: {
      pts: 600,
      ore: 25,
      charge: 45,
      fill: "#c084fc",
      glow: "rgba(192, 132, 252, 0.45)",
      powerTag: "SHIELD + AA VOLLEY",
      label: "Larimar-Violet Orb (Lisa/Kinetic Shield + Anti-Apache Volley)"
    }
  };

  const roadOrbs = [];
  const floatingPopups = [];
  let lastRoadOrbSpawnAt = 0;
  let lastHoloOrbTickAt = 0;
  let lastDistanceTickAt = 0;
  let lastSalvoHeliHitAt = 0;

  const DETROIT_CONFIG = {
    id: "detroit",
    radarUnit: "10 MI",
    radarLabel: "⚠ 2 SYNDICATE APACHE GUNSHIPS AT FRONT • VOLT CYCLE HOLO-DECOYS ACTIVE",
    interceptBtn: "Cycle Holo-Decoy",
    rescueBtn: "Cycle Rescue",
    formationOffsets: {
      lead: { primary: { dx: 0, dy: 0 }, fast: { dx: 48, dy: -28 }, heavy1: { dx: -26, dy: 34 }, heavy2: { dx: -26, dy: -34 } },
      side_by_side: { primary: { dx: 0, dy: -18 }, fast: { dx: 44, dy: 0 }, heavy1: { dx: 0, dy: 22 }, heavy2: { dx: -28, dy: 0 } },
      surge: { primary: { dx: 12, dy: 0 }, fast: { dx: 24, dy: -30 }, heavy1: { dx: 24, dy: 30 }, heavy2: { dx: -18, dy: 0 } }
    },
    pilots: {
      primary: { id: "primary", short: "313 Car", spriteKey: null, steerStep: 0.075, radio: "Marcus Prime (313): 'Kinetic & Lisa Shields + Volt Cycle holo-decoys online—absorbing Apache hits to charge our shock beam!'" },
      fast: { id: "fast", short: "Volt Cycle", spriteKey: "cycle", steerStep: 0.095, radio: "Volt Cycle: 'Projecting left & right hologram motorcycles—detouring the front Apaches while rolling over road orbs!'" },
      heavy1: { id: "heavy1", short: "Zokito", spriteKey: "zokitoStar", steerStep: 0.074, radio: "Zokito: 'Coming up on your flank—locking onto Syndicate gunships and cruisers!'" },
      heavy2: { id: "heavy2", short: "Zokito Escort", spriteKey: "xochitl", steerStep: 0.074, radio: "Zokito: 'Volt Cycle picked you up while nanobots rebuild your 313 with Lisa's shield!'" }
    },
    bosses: [
      { id: "chrono_lock", name: "CHRONO-LOCK", pts: 1800, ore: 90, highThreat: true, intro: "Marcus Prime (313): 'Front Apache gunships down—CHRONO-LOCK has entered Fisher Freeway!'" },
      { id: "magma_weaver", name: "MAGMA-WEAVER", pts: 3200, ore: 160, highThreat: true, intro: "Marcus Prime (313): 'Next wave down—MAGMA-WEAVER ahead on Fisher Freeway!'" },
      { id: "apex_volt", name: "APEX VOLT", pts: 4800, ore: 240, highThreat: true, intro: "Zokito: 'APEX VOLT boxing the 5-lane freeway—flanking in to help!'" },
      { id: "dread_harmonic", name: "DREAD HARMONIC", pts: 6500, ore: 350, highThreat: true, intro: "Marcus Prime (313): 'HIGH-THREAT SHOWDOWN! DREAD HARMONIC on the 313!'" }
    ],
    rescueCall: "Volt Cycle: 'Zokito's out of range—hopping onto the motorcycle! Your 313 detonates into raiders while nanobots rebuild it with Lisa's shield!'",
    rescueDone: "Volt Cycle: '313 blast cleared nearby raiders! Nanobots rebuilt your car & secondary unit with Lisa's shield!'"
  };

  const kineticBurstBolts = [];
  const apacheGunships = [];
  const apacheFlakShots = [];
  const fallingCrashSmoke = [];

  const detroitRoadState = {
    currentLane: 1,
    lastSteerAt: 0,
    smoothCarX: null,
    holoAnnounced: false
  };

  function spawnFloatingPopup(x, y, text, color) {
    floatingPopups.push({
      x: x,
      y: y,
      vy: -1.2,
      text: text,
      color: color || "#fde047",
      alpha: 1.0
    });
  }

  function drawAndStepFloatingPopups(ctx) {
    if (!ctx || floatingPopups.length === 0) return;
    ctx.save();
    ctx.font = "900 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    for (let i = floatingPopups.length - 1; i >= 0; i--) {
      const p = floatingPopups[i];
      p.y += p.vy;
      p.alpha -= 0.024;
      if (p.alpha <= 0) {
        floatingPopups.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = "#090d16";
      ctx.fillText(p.text, p.x + 1, p.y + 1);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.restore();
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
    const st = state && state.sectors ? state.sectors.detroit : null;
    const lap = syncLiveLapFromDom();
    return lap >= CAMPAIGN_DEPTH.detroit.freewayStartLap || Boolean(st && st.bossesCleared > 0);
  }

  function getDetroitLaneCount() {
    return isDetroitFreewayStage() ? 5 : 3;
  }

  function getDetroitLaneX(canvas, laneIdx) {
    const w = (canvas && canvas.width) || 360;
    const count = getDetroitLaneCount();
    const borderRatio = isDetroitFreewayStage() ? 0.155 : 0.185;
    const margin = Math.max(44, w * borderRatio);
    const usableW = Math.max(130, w - margin * 2);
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
  }

  function stepDetroitLane(dir) {
    const now = Date.now();
    if (now - detroitRoadState.lastSteerAt < 110) return;
    detroitRoadState.lastSteerAt = now;

    const c = getPrimaryCanvas();
    if (!c) return;

    const maxLane = getDetroitLaneCount() - 1;
    detroitRoadState.currentLane = Math.max(0, Math.min(maxLane, detroitRoadState.currentLane + dir));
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
    detroitRoadState.smoothCarX += (goalX - detroitRoadState.smoothCarX) * 0.35;
    if (Math.abs(goalX - detroitRoadState.smoothCarX) < 0.75) {
      detroitRoadState.smoothCarX = goalX;
    }
    syncDetroitCarPosition(detroitRoadState.smoothCarX, detroitRoadState.currentLane);
    return detroitRoadState.smoothCarX;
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
    let milesPerSec = isDetroitFreewayStage() ? 2.4 : 1.7;
    if (isSlowed) milesPerSec *= 0.45;
    else if (isBoosted) milesPerSec *= 1.45;

    st.distanceMeters = (st.distanceMeters || 0) + (dt / 1000) * milesPerSec;

    if (
      !detroitRoadState.holoAnnounced &&
      (st.distanceMeters >= CAMPAIGN_DEPTH.detroit.holoUnlockMiles || st.orbs.total >= CAMPAIGN_DEPTH.detroit.holoUnlockOrbs)
    ) {
      detroitRoadState.holoAnnounced = true;
      st.fastInterceptUntil = Math.max(st.fastInterceptUntil, now + 14000);
      injectWalkieLine("🏍 VOLT CYCLE HOLO-DECOYS DEPLOYED! Left & right holograms detouring front Apaches & sweeping road orbs!");
    }

    if (apacheGunships.length === 0 && st.helicoptersCleared < st.helicoptersRequired) {
      spawnSyndicateApacheGunship();
    }
  }

  function spawnSyndicateApacheGunship() {
    const st = state.sectors.detroit;
    if (!st) return;
    const c = getPrimaryCanvas();
    const w = (c && c.width) || 360;
    st.helicopterActive = true;
    const baseHp = isDetroitFreewayStage() ? 5 : 4;
    apacheGunships.push({
      id: "apache_left",
      x: w * 0.34,
      y: 44,
      vx: isDetroitFreewayStage() ? 2.0 : 1.45,
      hp: baseHp,
      maxHp: baseHp,
      lastShotAt: Date.now() + 700,
      crashing: false,
      spinAngle: 0
    });
    apacheGunships.push({
      id: "apache_right",
      x: w * 0.66,
      y: 54,
      vx: isDetroitFreewayStage() ? -2.0 : -1.45,
      hp: baseHp,
      maxHp: baseHp,
      lastShotAt: Date.now() + 1150,
      crashing: false,
      spinAngle: 0
    });
    st.fastInterceptUntil = Math.max(st.fastInterceptUntil, Date.now() + 10000);
    injectWalkieLine("🚁 TWO RED SYNDICATE APACHE GUNSHIPS AT FRONT (" + (st.helicoptersCleared + 1) + "/" + st.helicoptersRequired + ")! Hologram cycles detouring their fire!");
  }

  function drawAndStepApacheGunships(ctx, carX, carY, now) {
    if (!ctx || state.activeSector !== "detroit" || isBrawlerActiveScreen()) return;
    const st = getSectorState("detroit");
    const w = (ctx.canvas && ctx.canvas.width) || 360;
    const h = (ctx.canvas && ctx.canvas.height) || 260;

    if (st && st.helicopterActive && apacheGunships.length === 0) {
      spawnSyndicateApacheGunship();
    }

    const px = typeof carX === "number" ? carX : w * 0.5;
    const py = typeof carY === "number" ? carY : h * 0.78;
    const holoUp = isVoltHoloActive(now);
    const spreadPx = isDetroitFreewayStage() ? 72 : 54;
    const leftHoloX = Math.max(48, px - spreadPx);
    const rightHoloX = Math.min(w - 48, px + spreadPx);
    const holoY = Math.max(66, py - 58);

    ctx.save();
    for (let i = apacheGunships.length - 1; i >= 0; i--) {
      const heli = apacheGunships[i];
      if (heli.crashing) {
        heli.y += 3.6;
        heli.x += heli.vx * 1.4;
        heli.spinAngle += 0.28;
        if (Math.random() < 0.7) {
          fallingCrashSmoke.push({
            x: heli.x + (Math.random() - 0.5) * 14,
            y: heli.y,
            r: 5 + Math.random() * 5,
            alpha: 0.85
          });
        }
        if (heli.y > h + 30) {
          apacheGunships.splice(i, 1);
          continue;
        }
      } else {
        const desiredX = px + (i === 0 ? -42 : 42) + Math.sin(now * 0.003 + i * 2) * 28;
        heli.x += (Math.max(48, Math.min(w - 48, desiredX)) - heli.x) * 0.045;
        heli.y = 40 + i * 12 + Math.sin(now * 0.004 + i) * 5;

        const fireCd = isDetroitFreewayStage() ? 1500 : 1900;
        if (now - heli.lastShotAt > fireCd) {
          heli.lastShotAt = now;
          const decoyX = i === 0 ? leftHoloX : rightHoloX;
          const aimX = holoUp ? decoyX : px;
          const aimY = holoUp ? holoY : py;
          const ang = Math.atan2(aimY - heli.y, aimX - heli.x);
          apacheFlakShots.push({
            x: heli.x,
            y: heli.y + 12,
            vx: Math.cos(ang) * 3.6,
            vy: Math.sin(ang) * 3.6,
            baitedByHolo: holoUp
          });
        }
      }

      ctx.save();
      ctx.translate(heli.x, heli.y);
      if (heli.crashing) ctx.rotate(heli.spinAngle);

      if (!heli.crashing) {
        const cone = ctx.createLinearGradient(0, 8, 0, 72);
        cone.addColorStop(0, holoUp ? "rgba(56, 189, 248, 0.20)" : "rgba(239, 68, 68, 0.24)");
        cone.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(-4, 8);
        ctx.lineTo(4, 8);
        ctx.lineTo(20, 72);
        ctx.lineTo(-20, 72);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = "#7f1d1d";
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(-22, -7, 44, 14, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#dc2626";
      ctx.fillRect(-14, -13, 6, 26);
      ctx.fillRect(8, -13, 6, 26);

      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.arc(0, 3, 5, 0, Math.PI * 2);
      ctx.fill();

      const bladeSpan = 26 + Math.sin(now * 0.09) * 14;
      ctx.strokeStyle = "rgba(248, 250, 252, 0.88)";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-bladeSpan, -2);
      ctx.lineTo(bladeSpan, 2);
      ctx.stroke();

      if (!heli.crashing) {
        for (let p = 0; p < heli.maxHp; p++) {
          ctx.fillStyle = p < heli.hp ? "#fde047" : "#334155";
          ctx.fillRect(-14 + p * 6, -18, 4.8, 3);
        }
      }
      ctx.restore();
    }

    for (let f = apacheFlakShots.length - 1; f >= 0; f--) {
      const s = apacheFlakShots[f];
      s.x += s.vx;
      s.y += s.vy;

      ctx.fillStyle = s.baitedByHolo ? "#38bdf8" : "#ef4444";
      ctx.beginPath();
      ctx.arc(s.x, s.y, 3.6, 0, Math.PI * 2);
      ctx.fill();

      if (s.baitedByHolo && holoUp) {
        const hitLeftHolo = Math.hypot(s.x - leftHoloX, s.y - holoY) < 18;
        const hitRightHolo = Math.hypot(s.x - rightHoloX, s.y - holoY) < 18;
        if (hitLeftHolo || hitRightHolo) {
          spawnSurgeSparks(s.x, s.y, 6);
          spawnFloatingPopup(s.x, s.y - 8, "HOLO DECOYED!", "#38bdf8");
          apacheFlakShots.splice(f, 1);
          continue;
        }
      }

      if (!s.baitedByHolo && Math.hypot(s.x - px, s.y - py) < 22) {
        const shielded = absorbIncomingKineticImpact(24);
        if (!shielded && st) {
          st.slowdownUntil = Math.max(st.slowdownUntil || 0, now + 2800);
          spawnFloatingPopup(px, py - 24, "⚠ APACHE HIT • SLOWED!", "#f97316");
          injectWalkieLine("⚠ APACHE FLAK HIT! Engine drag slowing the '313—drive over a Yellow Orb or deploy Holo-Cycles!");
          syncSectorHudBar("detroit");
        }
        spawnSurgeSparks(s.x, s.y, 8);
        apacheFlakShots.splice(f, 1);
        continue;
      }

      if (s.y > h + 20 || s.x < 0 || s.x > w) {
        apacheFlakShots.splice(f, 1);
      }
    }

    if (st && (st.slowdownUntil || 0) > now) {
      ctx.strokeStyle = "rgba(249, 115, 22, 0.85)";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(px, py, 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    for (let sm = fallingCrashSmoke.length - 1; sm >= 0; sm--) {
      const p = fallingCrashSmoke[sm];
      p.y -= 0.8;
      p.r += 0.25;
      p.alpha -= 0.03;
      if (p.alpha <= 0) {
        fallingCrashSmoke.splice(sm, 1);
        continue;
      }
      ctx.fillStyle = "rgba(148, 163, 184, " + p.alpha.toFixed(2) + ")";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function pickRoadOrbColor() {
    const r = Math.random();
    if (r < 0.18) return "larimarViolet";
    if (r < 0.45) return "gold";
    if (r < 0.72) return "lightBlue";
    return "yellow";
  }

  function drawAndStepRoadOrbs(ctx, carX, carY, now) {
    if (!ctx || state.activeSector !== "detroit" || isBrawlerActiveScreen()) return;
    const st = getSectorState("detroit");
    const w = (ctx.canvas && ctx.canvas.width) || 360;
    const h = (ctx.canvas && ctx.canvas.height) || 260;
    const isFwy = isDetroitFreewayStage();
    const laneCount = getDetroitLaneCount();

    const spawnIntervalMs = isFwy ? 1050 : 1250;
    if (now - lastRoadOrbSpawnAt > spawnIntervalMs && roadOrbs.length < 4) {
      lastRoadOrbSpawnAt = now;
      const laneIdx = Math.floor(Math.random() * laneCount);
      const colorKey = pickRoadOrbColor();
      roadOrbs.push({
        colorKey: colorKey,
        laneIdx: laneIdx,
        x: getDetroitLaneX(ctx.canvas, laneIdx),
        y: -12,
        r: 7.5,
        vy: isFwy ? 3.8 : 2.9
      });
    }

    const px = typeof carX === "number" ? carX : w * 0.5;
    const py = typeof carY === "number" ? carY : h * 0.78;
    const holoUp = isVoltHoloActive(now);
    const magnetUp = Boolean(st && (st.orbMagnetUntil || 0) > now);
    const spreadPx = isFwy ? 72 : 54;
    const leftHoloX = Math.max(48, px - spreadPx);
    const rightHoloX = Math.min(w - 48, px + spreadPx);
    const holoY = Math.max(66, py - 58);

    ctx.save();
    for (let i = roadOrbs.length - 1; i >= 0; i--) {
      const orb = roadOrbs[i];
      orb.y += orb.vy;

      if (magnetUp && orb.y > 20) {
        orb.x += (px - orb.x) * 0.14;
      } else {
        orb.x = getDetroitLaneX(ctx.canvas, orb.laneIdx);
      }

      const spec = ORB_VALUES[orb.colorKey] || ORB_VALUES.yellow;

      // Ground contact ring & shadow on the pavement so orbs sit flat on the road
      ctx.fillStyle = "rgba(2, 6, 23, 0.65)";
      ctx.beginPath();
      ctx.ellipse(orb.x, orb.y + 3, orb.r * 1.15, orb.r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = spec.fill;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(orb.x, orb.y + 2, orb.r * 1.25, orb.r * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Clean road orb token on the ground
      ctx.fillStyle = spec.fill;
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.r * 0.78, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const hitCar = Math.hypot(orb.x - px, orb.y - py) < orb.r + 24;
      const hitHolo =
        holoUp &&
        (Math.hypot(orb.x - leftHoloX, orb.y - holoY) < orb.r + 20 ||
          Math.hypot(orb.x - rightHoloX, orb.y - holoY) < orb.r + 20);

      if (hitCar || hitHolo) {
        spawnSurgeSparks(orb.x, orb.y, 8);
        spawnFloatingPopup(orb.x, orb.y - 10, "+" + spec.pts + " PTS", spec.fill);
        recordGridOrb(orb.colorKey, 1);
        roadOrbs.splice(i, 1);
      } else if (orb.y > h + 24) {
        roadOrbs.splice(i, 1);
      }
    }
    ctx.restore();
  }

  function updateFisherFreewayDomHeader() {
    if (!isDetroitFreewayStage() || isBrawlerActiveScreen()) return;
    try {
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const val = node.nodeValue;
        if (!val) continue;
        if (/WOODWARD AVENUE SUPERSONIC PURSUIT/i.test(val)) {
          node.nodeValue = val.replace(/WOODWARD AVENUE SUPERSONIC PURSUIT/gi, "I-75 FISHER FREEWAY SUPERSONIC PURSUIT");
        } else if (/WOODWARD AVENUE/i.test(val)) {
          node.nodeValue = val.replace(/WOODWARD AVENUE/gi, "I-75 FISHER FREEWAY");
        }
      }
    } catch (e) {}
  }

  function drawSingleBuilding(ctx, x, y, w, h, b, isNeonLap) {
    const roofH = Math.max(6, Math.min(11, Math.floor(h * 0.16)));
    const bodyTop = y + roofH;
    const bodyH = Math.max(16, h - roofH);
    const borderCol = isNeonLap ? "#e879f9" : b.accent;

    ctx.save();

    // Roof cap (pitched peak or parapet cap)
    ctx.fillStyle = isNeonLap ? "#3b0764" : "#1e293b";
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1.6;
    if (b.roofStyle === "pitched") {
      ctx.beginPath();
      ctx.moveTo(x - 1, bodyTop);
      ctx.lineTo(x + w * 0.5, y);
      ctx.lineTo(x + w + 1, bodyTop);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.roundRect(x, y, w, roofH + 1, [3, 3, 0, 0]);
      ctx.fill();
      ctx.stroke();
      // Roof cornice trim
      ctx.fillStyle = borderCol;
      ctx.fillRect(x + 2, y + 1, w - 4, 2);
    }

    // Distinct building facade
    ctx.fillStyle = isNeonLap ? "rgba(24, 14, 54, 0.96)" : "rgba(15, 23, 42, 0.96)";
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(x, bodyTop, w, bodyH, [0, 0, 3, 3]);
    ctx.fill();
    ctx.stroke();

    // Clean spaced window grid (2 columns, well-spaced rows)
    const padX = 4;
    const winGapX = 3;
    const winW = Math.max(4, Math.floor((w - padX * 2 - winGapX) / 2));
    const winH = 4;
    const stepY = 9;
    const maxWinY = bodyTop + bodyH - 13;

    ctx.fillStyle = isNeonLap ? "rgba(56, 189, 248, 0.78)" : "rgba(253, 224, 71, 0.68)";
    for (let wy = bodyTop + 5; wy < maxWinY; wy += stepY) {
      ctx.fillRect(x + padX, wy, winW, winH);
      ctx.fillRect(x + padX + winW + winGapX, wy, winW, winH);
    }

    // Ground/sign plaque at bottom of building
    ctx.fillStyle = "#090d16";
    ctx.fillRect(x + 2, bodyTop + bodyH - 9, w - 4, 7);
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 6.5px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(b.label, x + w * 0.5, bodyTop + bodyH - 3.5);

    ctx.restore();
  }

  function drawDetroitShoulderBuildings(ctx, now, isFreeway) {
    if (!ctx) return;
    const st = state.sectors.detroit;
    const isNeonLap = Boolean(st && (st.lapNumber || 1) >= CAMPAIGN_DEPTH.detroit.neonShiftLap);
    const w = (ctx.canvas && ctx.canvas.width) || 360;
    const h = (ctx.canvas && ctx.canvas.height) || 260;
    const shoulderW = Math.max(46, Math.floor(w * (isFreeway ? 0.155 : 0.185)));
    const blocks = isFreeway ? DETROIT_FREEWAY_BLOCKS : DETROIT_WOODWARD_BLOCKS;

    // Wider tile spacing so distinct buildings + alleys/gaps show clearly
    const tileH = 104;
    const totalCycle = tileH * blocks.length;
    const scroll = ((now || Date.now()) * (isFreeway ? 0.28 : 0.18)) % totalCycle;

    ctx.save();
    for (let y = -totalCycle + scroll; y < h + tileH; y += tileH) {
      const idx = Math.abs(Math.floor((y - scroll) / tileH)) % blocks.length;
      const b = blocks[idx];
      const bw = Math.max(32, shoulderW - 10);
      // Leave ~26px clear street/alley gap between consecutive buildings
      const bh = Math.max(44, Math.min(tileH - 26, Math.floor((tileH - 24) * b.hScale)));
      const by = y + (tileH - bh) * 0.5;

      const lx = 3;
      const rx = w - shoulderW + 6;
      drawSingleBuilding(ctx, lx, by, bw, bh, b, isNeonLap);
      drawSingleBuilding(ctx, rx, by, bw, bh, b, isNeonLap);
    }
    ctx.restore();
  }

  function drawFisherFreewayScenery(ctx, now) {
    if (!ctx || isBrawlerActiveScreen()) return;
    const isFwy = isDetroitFreewayStage();
    if (isFwy) updateFisherFreewayDomHeader();

    const w = (ctx.canvas && ctx.canvas.width) || 360;
    const h = (ctx.canvas && ctx.canvas.height) || 260;
    const shoulderW = Math.max(46, Math.floor(w * (isFwy ? 0.155 : 0.185)));
    const scroll = ((now || Date.now()) * (isFwy ? 0.28 : 0.18)) % 160;
    const laneCount = getDetroitLaneCount();

    ctx.save();

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, shoulderW, h);
    ctx.fillRect(w - shoulderW, 0, shoulderW, h);

    drawDetroitShoulderBuildings(ctx, now, isFwy);

    [-1, 1].forEach(function (side) {
      const bx = side < 0 ? shoulderW - 7 : w - shoulderW;
      ctx.fillStyle = "#64748b";
      ctx.fillRect(bx, 0, 7, h);
      ctx.strokeStyle = side < 0 ? "#38bdf8" : "#facc15";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(side < 0 ? bx + 7 : bx, 0);
      ctx.lineTo(side < 0 ? bx + 7 : bx, h);
      ctx.stroke();
    });

    const roadLeft = shoulderW;
    const roadW = w - shoulderW * 2;
    ctx.strokeStyle = isFwy ? "rgba(250, 204, 21, 0.45)" : "rgba(56, 189, 248, 0.42)";
    ctx.lineWidth = 1.7;
    ctx.setLineDash([14, 18]);
    ctx.lineDashOffset = -scroll;
    for (let laneDiv = 1; laneDiv < laneCount; laneDiv++) {
      const lx = roadLeft + (roadW / laneCount) * laneDiv;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, h);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    if (isFwy) {
      const signW = Math.min(210, roadW * 0.88);
      const signX = w * 0.5 - signW * 0.5;
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(shoulderW - 4, 14);
      ctx.lineTo(w - shoulderW + 4, 14);
      ctx.stroke();

      ctx.fillStyle = "#065f46";
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(signX, 4, signW, 20, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "800 9px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("I-75 FISHER FWY • 5-LANE CORRIDOR", w * 0.5, 17);
    }

    ctx.restore();
  }

  // =========================================================================
  // [SECTION 2] WAKAN TRENCH SUB (8 DRILL RIGS, 15 BOSSES & DEEP TRENCHES)
  // =========================================================================
  const WAKAN_CONFIG = {
    id: "wakan",
    radarUnit: "10 FATHOMS",
    radarLabel: "⚠ FORCE-FIELD RIGS & MINI-SUBS AHEAD • NÉNAMBI & SYMBIOTE RIG",
    interceptBtn: "Skiff Torp",
    rescueBtn: "Cousin Extract",
    formationOffsets: {
      lead: { primary: { dx: 0, dy: 0 }, fast: { dx: 54, dy: -42 }, heavy1: { dx: -24, dy: 48 }, heavy2: { dx: -24, dy: 48 } },
      side_by_side: { primary: { dx: 0, dy: -16 }, fast: { dx: 48, dy: -32 }, heavy1: { dx: -24, dy: 38 }, heavy2: { dx: -24, dy: 38 } },
      surge: { primary: { dx: 14, dy: 0 }, fast: { dx: 26, dy: -36 }, heavy1: { dx: 26, dy: 36 }, heavy2: { dx: 26, dy: 36 } }
    },
    pilots: {
      primary: { id: "primary", short: "Wakan Sub", spriteKey: null, steerStep: 0.075, radio: "Wakan (Trench): 'Abyssal Sub & sonar barrier online—cracking rig force fields and mini-subs!'" },
      fast: { id: "fast", short: "Nénambi", spriteKey: "nenambiCruiser", steerStep: 0.095, radio: "Nénambi Prime: 'Heavy resonance sub holding upper trench—torpedoes locked on rigs & mini-subs!'" },
      heavy1: { id: "heavy1", short: "Symbiote Rig", spriteKey: "symbioteRig", steerStep: 0.072, radio: "Symbiote Prime (Sundiata): 'Heavy Relic Rig holding lower trench—single-hull lock, tractor beam ready!'" },
      heavy2: { id: "heavy2", short: "Symbiote Rig", spriteKey: "symbioteRig", steerStep: 0.072, radio: "Symbiote Prime (Sundiata): 'Holding lower trench flank with full hull power!'" }
    },
    bosses: [
      { id: "wakan_boss_01", name: "SHELF WARDEN", pts: 1500, ore: 75, highThreat: false, intro: "Wakan (Trench): 'Wave 1/15 — SHELF WARDEN guarding the first drill rigs!'" },
      { id: "wakan_boss_02", name: "SONAR CRUSHER", pts: 1800, ore: 90, highThreat: false, intro: "Nénambi Prime: 'Wave 2/15 — SONAR CRUSHER patrolling the shelf!'" },
      { id: "wakan_boss_03", name: "TIDAL DREDGER", pts: 2100, ore: 105, highThreat: false, intro: "Wakan (Trench): 'Wave 3/15 — TIDAL DREDGER breaching the shelf line!'" },
      { id: "wakan_boss_04", name: "RIFT STALKER", pts: 2400, ore: 120, highThreat: false, intro: "Symbiote Prime: 'Wave 4/15 — RIFT STALKER emerging from the Abyssal Rift!'" },
      { id: "wakan_boss_05", name: "PRESSURE MAW", pts: 2700, ore: 135, highThreat: true, intro: "Wakan (Trench): 'Wave 5/15 — PRESSURE MAW ahead in the deep rift!'" },
      { id: "wakan_boss_06", name: "ABYSSAL GOLIATH", pts: 3000, ore: 150, highThreat: true, intro: "Nénambi Prime: 'Wave 6/15 — ABYSSAL GOLIATH locking trench lanes!'" },
      { id: "wakan_boss_07", name: "TECTONOX IRONCLAD", pts: 3400, ore: 170, highThreat: true, intro: "Wakan (Trench): 'Wave 7/15 — TECTONOX IRONCLAD guarding thermal vents!'" },
      { id: "wakan_boss_08", name: "MAGMA VENT TITAN", pts: 3800, ore: 190, highThreat: true, intro: "Symbiote Prime: 'Wave 8/15 — MAGMA VENT TITAN rising from Tectonox Core!'" },
      { id: "wakan_boss_09", name: "CHRONO-LOCK", pts: 4200, ore: 210, highThreat: true, intro: "Wakan (Trench): 'Wave 9/15 — CHRONO-LOCK distorting trench currents!'" },
      { id: "wakan_boss_10", name: "HADAL REAPER", pts: 4700, ore: 235, highThreat: true, intro: "Nénambi Prime: 'Wave 10/15 — HADAL REAPER in the dark Marrow trench!'" },
      { id: "wakan_boss_11", name: "MARROW SCOURGE", pts: 5200, ore: 260, highThreat: true, intro: "Wakan (Trench): 'Wave 11/15 — MARROW SCOURGE awakened in the deep!'" },
      { id: "wakan_boss_12", name: "DREAD HARMONIC", pts: 5800, ore: 290, highThreat: true, intro: "Symbiote Prime: 'Wave 12/15 — DREAD HARMONIC echoing across the trench!'" },
      { id: "wakan_boss_13", name: "MAGMA-WEAVER", pts: 6400, ore: 320, highThreat: true, intro: "Wakan (Trench): 'Wave 13/15 — MAGMA-WEAVER Leviathan on radar!'" },
      { id: "wakan_boss_14", name: "ABYSSAL SOVEREIGN", pts: 7200, ore: 360, highThreat: true, intro: "Nénambi Prime: 'Wave 14/15 — ABYSSAL SOVEREIGN guarding the final vault!'" },
      { id: "wakan_boss_15", name: "GRAND MARROW LEVIATHAN", pts: 9000, ore: 450, highThreat: true, intro: "Wakan (Trench): 'FINAL WAVE 15/15 — GRAND MARROW LEVIATHAN! All subs & rigs at full power!'" }
    ],
    rescueCall: "Symbiote Prime: 'Tractor beam locked—we extracted you, cousin! Sending your damaged sub back to detonate on the rigs while nanobots rebuild it!'",
    rescueDone: "Symbiote Prime: 'Your sub fell back and blew up the enemy rigs! Nanobots are rebuilding Wakan Sub as we push forward!'"
  };

  // =========================================================================
  // [SECTION 3] VANGUARD STAR FLEET (TOP-DOWN -> SIDE-BRAWLER & CENTERED BEAM)
  // =========================================================================
  const FLEET_CONFIG = {
    id: "fleet",
    radarUnit: "10 CLICKS",
    radarLabel: "⚠ MINI-STARSHIPS AHEAD • WOMEN'S UNITED TRINITY SURGE READY",
    interceptBtn: "Spiral Flank",
    rescueBtn: "Amina Rescue",
    formationOffsets: {
      lead: { primary: { dx: 0, dy: 0 }, fast: { dx: 42, dy: -18 }, heavy1: { dx: -42, dy: 10 }, heavy2: { dx: -42, dy: -18 } },
      side_by_side: { primary: { dx: 0, dy: -12 }, fast: { dx: 38, dy: 0 }, heavy1: { dx: 0, dy: 14 }, heavy2: { dx: -38, dy: 0 } },
      surge: { primary: { dx: 0, dy: -8 }, fast: { dx: 24, dy: -12 }, heavy1: { dx: -24, dy: -12 }, heavy2: { dx: 0, dy: -22 } }
    },
    pilots: {
      primary: { id: "primary", short: "Amina Flagship", spriteKey: null, steerStep: 0.075, radio: "Amina Zazzau: 'Women's Vanguard wing in formation—clearing mini-starships before the big boss showdown!'" },
      fast: { id: "fast", short: "Zokito", spriteKey: "zokitoStar", steerStep: 0.095, radio: "Zokito: 'Spinning out in a spiral flank—firing missiles across the mini-starship swarm!'" },
      heavy1: { id: "heavy1", short: "Amina Zazzau", spriteKey: "aminaFlagship", steerStep: 0.072, radio: "Amina Zazzau: 'United bloodline locked in—Women's United Trinity Surge primed for the big boss!'" },
      heavy2: { id: "heavy2", short: "Xochitl", spriteKey: "xochitl", steerStep: 0.074, radio: "Xochitl: 'Shooting up to guard the line and cross-flank—united bloodline beam charging!'" }
    },
    bosses: [
      { id: "chrono_lock", name: "CHRONO-LOCK", pts: 2500, ore: 120, highThreat: true, intro: "Amina Zazzau: 'Mini-starships cleared! Big boss inbound—CHRONO-LOCK!'" },
      { id: "prism_ghost", name: "PRISM-GHOST", pts: 4500, ore: 220, highThreat: true, intro: "Zokito: 'Mini-squad swept! Big boss PRISM-GHOST on radar!'" },
      { id: "apex_volt", name: "APEX VOLT FLEET", pts: 5800, ore: 290, highThreat: true, intro: "Xochitl: 'Side-brawler sector active—APEX VOLT FLEET & extra Marrow orbs inbound!'" },
      { id: "dread_harmonic", name: "DREAD HARMONIC", pts: 7500, ore: 450, highThreat: true, intro: "Amina Zazzau: 'DEEP FLEET BRAWLER BOSS! DREAD HARMONIC—unleash the Women's United Trinity Surge!'" }
    ],
    rescueCall: "Amina Zazzau: 'We extracted you, cousin! Sending your damaged ship into enemy raiders while nanobots rebuild it!'",
    rescueDone: "Amina Zazzau: 'Flagship detonation wiped out nearby raiders! Nanobots rebuilding your ship!'"
  };

  const SECTOR_CONFIGS = {
    detroit: DETROIT_CONFIG,
    wakan: WAKAN_CONFIG,
    fleet: FLEET_CONFIG
  };

  // =========================================================================
  // [SECTION 4] SHARED SQUAD, SURGE, RESCUE, GAUNTLET & HUD LOOP
  // =========================================================================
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
      formationMode: "lead",
      perspective: secId === "wakan" ? "side-scroll" : "top-down",
      zoneIdx: 0,
      kineticShieldActive: false,
      kineticShieldUntil: 0,
      kineticCharge: 0,
      kineticAbsorbedHits: 0,
      lisaShieldActive: true,
      lisaShieldUntil: Date.now() + 9000,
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
      fastInterceptUntil: Date.now() + 8000,
      radarThreatAhead: false,
      lapNumber: 1,
      waveNumber: 1,
      waveStage: secId === "wakan" ? "rigs" : "patrol",
      rigsRequired: initialRigs,
      rigsDestroyed: 0,
      rigForceFieldActive: secId === "wakan",
      rigShieldHitsRemaining: 2,
      droidsClearedForWave: false,
      miniSubsActive: secId === "wakan",
      subBarrierCharge: 100,
      dedupeBottomEscort: secId === "wakan",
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
    matchedSurgeLabel: "United Trinity Surge",
    lastKnownShips: null,
    lastKnownTarget: null,
    lastHudSignature: ""
  };

  function getPrimaryCanvas() {
    const allCanvases = Array.from(document.querySelectorAll("canvas")).filter(function (c) {
      return (
        c.width >= 180 &&
        c.height >= 120 &&
        c.id !== "skyCanvas" &&
        c.id !== "rfl-fleet-surge-canvas" &&
        c.id !== "rfl-tweaks-fx-overlay" &&
        c.offsetParent !== null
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
    return scored[0].canvas;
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

  function injectWalkieLine(text) {
    if (isBrawlerActiveScreen()) return;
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
          el.textContent.indexOf("Star Fleet SOS") !== -1 ||
          el.textContent.indexOf("GAUNTLET") !== -1 ||
          el.textContent.indexOf("COMPANION SURGE") !== -1 ||
          el.textContent.indexOf("MATRIARCH") !== -1 ||
          el.textContent.indexOf("TRINITY SURGE") !== -1 ||
          el.textContent.indexOf("KINETIC") !== -1)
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
      const candidates = document.querySelectorAll("div, p, span, h1, h2, h3, h4, strong, b");
      for (let i = 0; i < candidates.length; i++) {
        const el = candidates[i];
        if (el.children.length === 0 && typeof el.textContent === "string") {
          const t = el.textContent;
          if (
            t.indexOf("3-SHIP COMPANION SURGE") !== -1 ||
            t.indexOf("COMPANION SURGE") !== -1 ||
            t.indexOf("missile barrage") !== -1 ||
            t.indexOf("SOS Relay & Intercom") !== -1 ||
            t.indexOf("Star Fleet SOS") !== -1 ||
            t.indexOf("TRINITY") !== -1 ||
            t.indexOf("MATRIARCH") !== -1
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
      if (fleetSt.formationMode === "surge") fleetSt.formationMode = "side_by_side";
    }
  }

  function detectSectorFromPageText() {
    if (isBrawlerActiveScreen()) {
      clearFleetSurgeState();
      return null;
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
      if (!h || h.offsetParent === null) continue;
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
    if (st.kineticShieldUntil <= now) st.kineticShieldActive = false;
    if (st.lisaShieldUntil && st.lisaShieldUntil <= now) st.lisaShieldActive = false;
    if (!st.solarWipeoutActive) st.trinityStrikeApplied = false;
    if (st.aerialManeuverUntil <= now) st.aerialManeuver = "idle";
    if (!st.missileBarrageActive && st.formationMode === "surge") st.formationMode = "side_by_side";
    if (sec === "detroit") {
      syncLiveLapFromDom();
      st.perspective = (st.lapNumber || 1) >= CAMPAIGN_DEPTH.detroit.sideScrollStartLap ? "side-scroll" : "top-down";
    } else if (sec === "fleet") {
      const cyc = (st.bossStageIdx || 0) + 1;
      st.perspective = cyc >= CAMPAIGN_DEPTH.fleet.sideScrollStartCycle ? "side-scroll" : "top-down";
    } else if (sec === "wakan") {
      st.perspective = "side-scroll";
    }
    return st;
  }

  function getTierNeonStyle(tier) {
    if (tier >= 5) return { glow: "rgba(253, 224, 71, 0.95)", accent: "#fde047", name: "Tier 5-6 Living Nexus" };
    if (tier >= 3) return { glow: "rgba(232, 121, 249, 0.9)", accent: "#f472b6", name: "Tier 3-4 Neon Sovereign" };
    if (tier === 2) return { glow: "rgba(250, 204, 21, 0.85)", accent: "#facc15", name: "Tier 2 Gold Overdrive" };
    return { glow: "rgba(56, 189, 248, 0.8)", accent: "#38bdf8", name: "Tier 1 Volt Cyan" };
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

    if ((st.kineticShieldActive && st.kineticCharge >= 40) || st.kineticCharge >= 100) {
      releaseKineticCounterBurst();
      return;
    }

    st.kineticShieldActive = true;
    st.kineticShieldUntil = now + 5500;
    st.lisaShieldActive = true;
    st.lisaShieldUntil = now + 6500;
    injectWalkieLine("🛡 KINETIC + LISA SHIELD RAISED (" + Math.round(st.kineticCharge) + "% Charge)! Absorbing Apache fire to supercharge shock beam & weapons!");
    syncSectorHudBar("detroit");
  }

  function absorbIncomingKineticImpact(damageAbsorbed) {
    const st = state.sectors.detroit;
    if (!st) return false;
    const now = Date.now();

    if (st.launchGraceUntil > now) return true;

    if (st.lisaShieldActive && st.lisaShieldUntil > now && (!st.kineticShieldActive || st.kineticShieldUntil <= now)) {
      st.kineticCharge = Math.min(100, (st.kineticCharge || 0) + 15);
      injectWalkieLine("💜 LISA'S SHIELD DEFLECTED APACHE HIT! +15% Kinetic Shock Charge absorbed!");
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
      injectWalkieLine("⚡ KINETIC SHIELD AT 100%! Weapon upgraded to Mk-" + st.weaponTier + " — tap [Shock Beam] to blast the Apaches!");
    } else {
      injectWalkieLine("🛡 IMPACT ABSORBED! Kinetic Charge: " + Math.round(st.kineticCharge) + "% (Tap Shield at 40%+ to fire Shock Beam!)");
    }
    syncSectorHudBar("detroit");
    return true;
  }

  function releaseKineticCounterBurst() {
    const st = state.sectors.detroit;
    if (!st) return;
    const charge = Math.max(40, st.kineticCharge || 100);
    const missileCount = charge >= 100 ? 7 : 4;

    if (charge >= 100) {
      st.weaponTier = Math.min(4, (st.weaponTier || 1) + 1);
    }

    st.kineticCharge = 0;
    st.kineticShieldActive = false;
    st.kineticShieldUntil = 0;
    st.weaponOverdriveUntil = Date.now() + 3800;

    const c = getPrimaryCanvas();
    const w = (c && c.width) || 360;
    const h = (c && c.height) || 260;
    const originX = detroitRoadState.smoothCarX !== null ? detroitRoadState.smoothCarX : w * 0.5;
    const originY = h * 0.75;

    for (let i = 0; i < missileCount; i++) {
      const spread = (i - (missileCount - 1) / 2) * 1.4;
      kineticBurstBolts.push({ x: originX, y: originY, vx: spread, vy: -8.5, life: 65 });
    }

    applyUnifiedBlastDamageAndKnockback(originX, 130, h, st, true);
    if (apacheGunships.length > 0) {
      clearSyndicateHelicopter();
    }

    playMatriarchSurgeAudio(1.4);
    awardMarrowBonus(charge >= 100 ? 450 : 220, 20, 450);
    injectWalkieLine("💥 MARCUS PRIME SHOCK BEAM! Front Apaches blasted & weapons boosted to Mk-" + st.weaponTier + "!");
    syncSectorHudBar("detroit");
  }

  function drawKineticShieldAndVolley(ctx, carPos, now) {
    if (!ctx || isBrawlerActiveScreen()) return;
    const st = getSectorState("detroit");
    if (!st) return;
    const w = (ctx.canvas && ctx.canvas.width) || 360;
    const h = (ctx.canvas && ctx.canvas.height) || 260;
    const fallbackX = detroitRoadState.smoothCarX !== null ? detroitRoadState.smoothCarX : w * 0.5;
    const cx = carPos && typeof carPos.x === "number" ? carPos.x : fallbackX;
    const cy = carPos && typeof carPos.y === "number" ? carPos.y : h * 0.78;

    if (st.lisaShieldActive && st.lisaShieldUntil > now) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "rgba(192, 132, 252, 0.75)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (st.kineticShieldActive && st.kineticShieldUntil > now) {
      const pulse = 0.92 + 0.08 * Math.sin(now * 0.02);
      const r = 36 * pulse;
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      const dome = ctx.createRadialGradient(cx, cy, 8, cx, cy, r);
      dome.addColorStop(0, "rgba(168, 85, 247, 0.15)");
      dome.addColorStop(0.7, "rgba(192, 132, 252, 0.55)");
      dome.addColorStop(1, "rgba(250, 204, 21, 0.9)");
      ctx.fillStyle = dome;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = st.kineticCharge >= 100 ? "#fde047" : "#c084fc";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (kineticBurstBolts.length > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (let i = kineticBurstBolts.length - 1; i >= 0; i--) {
        const b = kineticBurstBolts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.life -= 1;
        spawnSurgeSparks(b.x, b.y, 2);

        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(b.x, b.y, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#a855f7";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x - b.vx * 2, b.y - b.vy * 2.4);
        ctx.stroke();

        if (b.life <= 0 || b.y < -20) kineticBurstBolts.splice(i, 1);
      }
      ctx.restore();
    }
  }

  function isVoltHoloActive(now) {
    if (isBrawlerActiveScreen()) return false;
    const st = getSectorState("detroit");
    if (!st) return false;
    const ts = now || Date.now();
    return Boolean(
      st.orbs.total >= CAMPAIGN_DEPTH.detroit.holoUnlockOrbs ||
      (st.distanceMeters || 0) >= CAMPAIGN_DEPTH.detroit.holoUnlockMiles ||
      isDetroitFreewayStage() ||
      st.fastInterceptUntil > ts ||
      st.ejectSprintUntil > ts ||
      st.rescuePhase === "extracted"
    );
  }

  function drawSingleHoloMotorcycle(ctx, x, y, now, isLead) {
    const flicker = 0.76 + 0.16 * Math.sin(now * 0.022 + x);
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = isLead ? 0.92 : flicker;
    ctx.strokeStyle = isLead ? "#fde047" : "#38bdf8";
    ctx.fillStyle = isLead ? "rgba(250, 204, 21, 0.35)" : "rgba(56, 189, 248, 0.28)";
    ctx.lineWidth = 1.6;

    // Front & rear wheels
    ctx.beginPath();
    ctx.arc(0, -11, 4.2, 0, Math.PI * 2);
    ctx.arc(0, 11, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Motorcycle chassis & fairing
    ctx.beginPath();
    ctx.moveTo(-4, -8);
    ctx.lineTo(4, -8);
    ctx.lineTo(6, 0);
    ctx.lineTo(3, 9);
    ctx.lineTo(-3, 9);
    ctx.lineTo(-6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rider silhouette & glowing visor
    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath();
    ctx.arc(0, -1, 3.3, 0, Math.PI * 2);
    ctx.fill();

    // Handlebars
    ctx.strokeStyle = "#fde047";
    ctx.beginPath();
    ctx.moveTo(-8, -5);
    ctx.lineTo(8, -5);
    ctx.stroke();

    ctx.restore();
  }

  function drawVoltCycleHoloScout(ctx, carPos, now) {
    if (!ctx || isBrawlerActiveScreen()) return;
    if (!isVoltHoloActive(now)) return;

    const w = (ctx.canvas && ctx.canvas.width) || 360;
    const h = (ctx.canvas && ctx.canvas.height) || 260;
    const fallbackX = detroitRoadState.smoothCarX !== null ? detroitRoadState.smoothCarX : w * 0.5;
    const carX = carPos && typeof carPos.x === "number" ? carPos.x : fallbackX;
    const carY = carPos && typeof carPos.y === "number" ? carPos.y : h * 0.78;

    const weave = Math.sin(now * 0.006) * 14;
    const centerCycleX = Math.max(54, Math.min(w - 54, carX + weave));
    const centerCycleY = Math.max(62, carY - 66);
    const spreadPx = isDetroitFreewayStage() ? 70 : 52;

    const leftHoloX = Math.max(48, centerCycleX - spreadPx);
    const rightHoloX = Math.min(w - 48, centerCycleX + spreadPx);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // Subtle holo-projection tether from 313 car to hologram motorcycles
    ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(carX, carY - 14);
    ctx.lineTo(leftHoloX, centerCycleY + 10);
    ctx.moveTo(carX, carY - 14);
    ctx.lineTo(rightHoloX, centerCycleY + 10);
    ctx.stroke();
    ctx.setLineDash([]);

    // Left & right hologram motorcycles + lead cycle
    drawSingleHoloMotorcycle(ctx, leftHoloX, centerCycleY + 8, now, false);
    drawSingleHoloMotorcycle(ctx, rightHoloX, centerCycleY + 8, now, false);
    drawSingleHoloMotorcycle(ctx, centerCycleX, centerCycleY, now, true);

    if (now - lastHoloOrbTickAt >= 1200) {
      lastHoloOrbTickAt = now;
      recordGridOrb("lightBlue", 1);
    }
    ctx.restore();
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
    st.perspective = nextLap >= CAMPAIGN_DEPTH.detroit.sideScrollStartLap ? "side-scroll" : "top-down";

    if (prevLap < CAMPAIGN_DEPTH.detroit.freewayStartLap && nextLap >= CAMPAIGN_DEPTH.detroit.freewayStartLap) {
      detroitRoadState.currentLane = 2;
      detroitRoadState.holoAnnounced = true;
      st.fastInterceptUntil = Math.max(st.fastInterceptUntil, Date.now() + 14000);
      updateFisherFreewayDomHeader();
      injectWalkieLine("🛣 LAP 2 MERGE: I-75 FISHER FREEWAY! Widened to 5 lanes—Volt Cycle left/right holograms & Apache gunships active!");
    } else if (nextLap === CAMPAIGN_DEPTH.detroit.neonShiftLap) {
      injectWalkieLine("🌃 LAP 6 TWILIGHT NEON GRID! Skyline lights engaged on Fisher Freeway!");
    } else if (nextLap === CAMPAIGN_DEPTH.detroit.sideScrollStartLap) {
      injectWalkieLine("🛣 VECTOR SHIFT (LAP 11/15): Fisher Freeway transitions into horizontal side-scrolling pursuit!");
    }
    syncSectorHudBar("detroit");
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
      st.fastInterceptUntil = Math.max(st.fastInterceptUntil, now + 6000);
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
      if (apacheGunships.length > 0) {
        clearSyndicateHelicopter();
      }
    }

    if (!detroitRoadState.holoAnnounced && st.orbs.total >= CAMPAIGN_DEPTH.detroit.holoUnlockOrbs) {
      detroitRoadState.holoAnnounced = true;
      st.fastInterceptUntil = Math.max(st.fastInterceptUntil, now + 12000);
      injectWalkieLine("🏍 HOLOGRAM MOTORCYCLES ONLINE! Left & right decoys detouring Apache fire while sweeping road orbs!");
    }

    const prevCarTier = st.carTier;
    const prevWeaponTier = st.weaponTier;

    if (st.orbs.upgradeMeter >= 260 || st.orbs.total >= 45) {
      st.carTier = Math.max(st.carTier, 5);
      st.weaponTier = Math.max(st.weaponTier, 4);
    } else if (st.orbs.upgradeMeter >= 180 || st.orbs.total >= 30) {
      st.carTier = Math.max(st.carTier, 3);
      st.weaponTier = Math.max(st.weaponTier, 3);
    } else if (st.orbs.upgradeMeter >= 90 || st.orbs.total >= 14) {
      st.carTier = Math.max(st.carTier, 2);
      st.weaponTier = Math.max(st.weaponTier, 2);
    }

    if (st.carTier > prevCarTier || st.weaponTier > prevWeaponTier) {
      const neon = getTierNeonStyle(st.carTier);
      const wpn = WEAPON_STAGES[st.weaponTier] || WEAPON_STAGES[1];
      injectWalkieLine("⚡ 313 UPGRADE UNLOCKED! Tier " + st.carTier + " (" + neon.name + ") | " + wpn.name + "!");
    } else if (key === "larimarViolet") {
      injectWalkieLine("💜 LARIMAR-VIOLET ORB! +600 Marrow PTS, Shield Restored & Anti-Apache Volley fired!");
    } else if (key === "gold") {
      injectWalkieLine("✨ GOLD ORB! +450 Marrow PTS, Orb Magnet & Car Tier " + st.carTier + "!");
    }

    if (apacheGunships.length === 0 && st.helicoptersCleared < st.helicoptersRequired) {
      spawnSyndicateApacheGunship();
    }

    awardMarrowBonus(info.pts * amt, info.ore * amt, info.pts * amt);
    syncSectorHudBar("detroit");
  }

  function clearSyndicateHelicopter() {
    const st = state.sectors.detroit;
    const cfg = SECTOR_CONFIGS.detroit;
    if (!st || !cfg) return;

    if (apacheGunships.length > 0) {
      const activeHeli = apacheGunships.find(function (h) { return !h.crashing; }) || apacheGunships[0];
      activeHeli.hp -= 2;
      spawnSurgeSparks(activeHeli.x, activeHeli.y, 14);
      if (activeHeli.hp > 0) {
        injectWalkieLine("🎯 DIRECT HIT ON RED APACHE GUNSHIP (" + activeHeli.hp + "/" + activeHeli.maxHp + " HP left)!");
        return;
      }
      activeHeli.crashing = true;
      spawnFloatingPopup(activeHeli.x, activeHeli.y, "APACHE DOWN! +350 PTS", "#fde047");
    }

    st.helicoptersCleared += 1;
    const remainingActive = apacheGunships.some(function (h) { return !h.crashing; });
    st.helicopterActive = remainingActive;
    awardMarrowBonus(350, 18, 350);

    if (st.helicoptersCleared >= st.helicoptersRequired && !remainingActive) {
      const boss = cfg.bosses[st.bossStageIdx % cfg.bosses.length];
      if (window.RFLBridge && typeof window.RFLBridge.announceBoss === "function" && boss) {
        window.RFLBridge.announceBoss("detroit", boss.id);
      }
      injectWalkieLine(boss ? boss.intro : "Both Apache gunships down—BOSS INBOUND ON FISHER FREEWAY!");
    } else {
      injectWalkieLine("💥 Syndicate Apache spiraling down (" + st.helicoptersCleared + "/" + st.helicoptersRequired + ")! Keep weaving for road orbs!");
    }
    syncSectorHudBar("detroit");
  }

  function drawDetroitTierGlow(ctx, carPos, now) {
    if (!ctx || isBrawlerActiveScreen()) return;
    const st = getSectorState("detroit");
    if (!st || st.carTier <= 1) return;
    const ts = now || Date.now();
    const canvasW = (ctx.canvas && ctx.canvas.width) || 360;
    const canvasH = (ctx.canvas && ctx.canvas.height) || 260;
    const fallbackX = detroitRoadState.smoothCarX !== null ? detroitRoadState.smoothCarX : canvasW * 0.5;
    const cx = carPos && typeof carPos.x === "number" ? carPos.x : fallbackX;
    const cy = carPos && typeof carPos.y === "number" ? carPos.y : canvasH * 0.78;
    const pulse = 0.85 + 0.15 * Math.sin(ts * 0.015);
    const tierStyle = getTierNeonStyle(st.carTier);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 42 * pulse);
    grad.addColorStop(0, tierStyle.glow);
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 42 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function advanceWakanZone() {
    const st = state.sectors.wakan;
    if (!st) return CAMPAIGN_DEPTH.wakan.zones[0];
    st.waveNumber = Math.min(CAMPAIGN_DEPTH.wakan.maxWaves, (st.waveNumber || 1) + 1);
    st.rigsRequired = getWakanRigsForWave(st.waveNumber);
    st.rigsDestroyed = 0;
    const z = getWakanZoneForWave(st.waveNumber);
    st.zoneIdx = z.zone - 1;
    st.rigForceFieldActive = true;
    st.rigShieldHitsRemaining = 2;
    injectWalkieLine("🌊 WAKAN ZONE " + z.zone + "/5 (" + z.depth + " • " + z.name + ") • WAVE " + st.waveNumber + "/15: " + z.lore);
    syncSectorHudBar("wakan");
    return z;
  }

  function recordWakanRigDestroyed(count) {
    const st = state.sectors.wakan;
    const cfg = SECTOR_CONFIGS.wakan;
    if (!st || !cfg) return;

    if (st.rigForceFieldActive && st.rigShieldHitsRemaining > 0) {
      st.rigShieldHitsRemaining -= 1;
      if (st.rigShieldHitsRemaining > 0) {
        injectWalkieLine("🛡 Rig Force Field cracked (" + st.rigShieldHitsRemaining + " hit left)! Break shield to strike the drill rig!");
        return;
      }
      st.rigForceFieldActive = false;
      injectWalkieLine("⚡ Rig Force Field dropped! All 3 subs & mini-subs in range—destroy the drill rig!");
    }

    st.rigsDestroyed = Math.min(st.rigsRequired, (st.rigsDestroyed || 0) + Number(count || 1));
    awardMarrowBonus(150, 15, 150);

    if (st.rigsDestroyed >= st.rigsRequired) {
      st.rigForceFieldActive = false;
      const boss = cfg.bosses[(st.waveNumber - 1) % cfg.bosses.length];
      if (window.RFLBridge && typeof window.RFLBridge.announceBoss === "function" && boss) {
        window.RFLBridge.announceBoss("wakan", boss.id);
      }
      injectWalkieLine(boss ? boss.intro : "WAVE " + st.waveNumber + "/15 BOSS EMERGED (" + st.rigsRequired + " rigs cleared)!");
    } else {
      st.rigForceFieldActive = true;
      st.rigShieldHitsRemaining = 2;
      injectWalkieLine("Wakan (Trench Wave " + st.waveNumber + "/15): 'Rig destroyed (" + st.rigsDestroyed + "/" + st.rigsRequired + ")—watch mini-subs & trench lasers on the next rig!'");
    }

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
    if (state.gauntlet.enabled) {
      injectWalkieLine("⚔ WEEKEND GAUNTLET ACTIVE: Wing maneuvers locked out—fly solo!");
      return;
    }
    st.aerialManeuver = maneuverName || "spiral_flank";
    st.aerialManeuverUntil = Date.now() + 2600;
    st.formationMode = "side_by_side";
    injectWalkieLine("🌀 Zokito & Amina executing SPIRAL FLANK across the mini-starships—I got your back, cousin!");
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
    spawnSurgeSparks(anchor.x, anchor.y - 28, 20);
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
        size: 2 + Math.random() * 3.2,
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

  function findLiveTargetPosition(canvasW, canvasH) {
    const objs = [window.gameState, window.state, window.nexusState, window.RFLState, window];
    let best = null;
    let bestScore = -1;
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (!o || typeof o !== "object") continue;
      for (const key of ["bosses", "enemies", "raiders", "hostiles", "fleetEnemies", "miniStarships", "targets"]) {
        const arr = o[key];
        if (!Array.isArray(arr)) continue;
        for (let j = 0; j < arr.length; j++) {
          const e = arr[j];
          if (!e || typeof e !== "object") continue;
          if (e.alive === false || e.destroyed === true) continue;
          const ex = typeof e.x === "number" ? e.x : typeof e.cx === "number" ? e.cx : null;
          const ey = typeof e.y === "number" ? e.y : typeof e.cy === "number" ? e.cy : null;
          if (ex === null || ey === null) continue;
          const isBoss = key === "bosses" || Boolean(e.isBoss || e.boss);
          const score = (isBoss ? 1000 : 100) - ey;
          if (score > bestScore) {
            bestScore = score;
            best = { x: ex, y: ey };
          }
        }
      }
    }
    return best || state.lastKnownTarget || { x: canvasW * 0.5, y: Math.max(24, canvasH * 0.16) };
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

          if (typeof e.y === "number") e.y = Math.max(-40, e.y - 125);
          if (typeof e.cy === "number") e.cy = Math.max(-40, e.cy - 125);
          if (typeof e.vy === "number") e.vy = Math.min(e.vy, -4.5);

          if (!knockbackOnly) {
            if (typeof e.hp === "number") {
              e.hp -= 9999;
              if (e.hp <= 0) {
                e.hp = 0;
                e.alive = false;
                e.destroyed = true;
                arr.splice(i, 1);
              }
            } else {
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
    const fallbackX = canvasW * 0.5;
    const fallbackY = canvasH * 0.74;

    if (Array.isArray(fleetShips) && fleetShips.length > 0) {
      const valid = fleetShips.filter(function (s) {
        return s && typeof s.x === "number" && typeof s.y === "number";
      });
      if (valid.length > 0) {
        const sorted = valid.slice().sort(function (a, b) { return a.x - b.x; });
        const mid = sorted[Math.floor(sorted.length / 2)];
        return { x: mid.x, y: mid.y, ships: sorted };
      }
    }

    if (state.lastKnownShips && state.lastKnownShips.length > 0) {
      const sorted = state.lastKnownShips.slice().sort(function (a, b) { return a.x - b.x; });
      const mid = sorted[Math.floor(sorted.length / 2)];
      return { x: mid.x, y: mid.y, ships: sorted };
    }

    const wingSpread = Math.min(44, canvasW * 0.13);
    return {
      x: fallbackX,
      y: fallbackY,
      ships: [
        { x: fallbackX - wingSpread, y: fallbackY + 4 },
        { x: fallbackX, y: fallbackY - 6 },
        { x: fallbackX + wingSpread, y: fallbackY + 4 }
      ]
    };
  }

  function drawRotatedSpaceSprite(ctx, img, x, y, w, h, vy, isSideScroll) {
    if (!ctx || !img) return;
    ctx.save();
    ctx.translate(x + w * 0.5, y + h * 0.5);
    if (isSideScroll) {
      const tilt = Math.max(-0.24, Math.min(0.24, (vy || 0) * 0.04));
      ctx.rotate(Math.PI / 2 + tilt);
    }
    ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
    ctx.restore();
  }

  // Fires strictly from middle ship (x1, y1) upward toward enemy target (x2, y2)
  function drawGoldenHelixAndTreeBeam(ctx, x1, y1, x2, y2, now, pulse) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const steps = 28;
    const amp = (12 + Math.sin(now * 0.03) * 2.5) * pulse;
    const phase = now * 0.018;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // Core golden beam from middle ship to enemy target
    ctx.strokeStyle = "rgba(253, 224, 71, 0.95)";
    ctx.lineWidth = 6 * pulse;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Twin double-helix strands wrapping along the upward beam
    [-1, 1].forEach(function (strand) {
      ctx.strokeStyle = strand > 0 ? "rgba(251, 146, 60, 0.96)" : "rgba(244, 114, 182, 0.94)";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const bx = x1 + dx * t;
        const by = y1 + dy * t;
        const wave = Math.sin(t * Math.PI * 6 + phase) * amp * strand * (0.4 + 0.6 * t);
        const px = bx + nx * wave;
        const py = by + ny * wave;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    });

    // Golden Tree of Life nodes along the upward beam
    [0.32, 0.64, 0.92].forEach(function (t, idx) {
      const gx = x1 + dx * t;
      const gy = y1 + dy * t;
      const r = (6 + idx * 1.4) * pulse;
      ctx.strokeStyle = "#fef08a";
      ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(gx, gy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(gx, gy - r * 0.7);
      ctx.lineTo(gx - r * 0.65, gy + r * 0.45);
      ctx.moveTo(gx, gy - r * 0.5);
      ctx.lineTo(gx + r * 0.65, gy + r * 0.45);
      ctx.stroke();
    });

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
        "✦ WOMEN'S UNITED TRINITY SURGE! Three ships pulsating—Golden Tree & Double-Helix beam firing from middle ship!"
      );
    }

    const duration = 3600;
    const remaining = Math.max(0, st.trinitySolarUntil - ts);
    const progress = 1 - Math.min(1, remaining / duration);
    const pulse = 0.85 + 0.22 * Math.sin(ts * 0.024);

    const canvasW = (ctx.canvas && ctx.canvas.width) || 360;
    const canvasH = (ctx.canvas && ctx.canvas.height) || 260;

    const anchor = resolveMiddleShipAnchor(fleetShips, canvasW, canvasH);
    const midX = Math.max(36, Math.min(canvasW - 36, anchor.x));
    const midY = Math.max(64, Math.min(canvasH - 24, anchor.y));
    const beamOriginX = midX;
    const beamOriginY = Math.max(48, midY - 22);

    const liveTarget = targetPos || findLiveTargetPosition(canvasW, canvasH);
    state.lastKnownTarget = liveTarget;
    const goalX = Math.max(32, Math.min(canvasW - 32, liveTarget.x));
    const goalY = Math.max(18, Math.min(beamOriginY - 16, liveTarget.y));

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // Make all three ships glow and pulsate individually (no horizontal line across them)
    const shipsToGlow =
      anchor.ships && anchor.ships.length >= 3
        ? anchor.ships.slice(0, 3)
        : [
            { x: midX - 40, y: midY + 4 },
            { x: midX, y: midY - 6 },
            { x: midX + 40, y: midY + 4 }
          ];

    shipsToGlow.forEach(function (sh, idx) {
      const sx = Math.max(24, Math.min(canvasW - 24, sh.x));
      const sy = Math.max(36, Math.min(canvasH - 18, sh.y));
      const shipPulse = 0.82 + 0.24 * Math.sin(ts * 0.025 + idx * 1.1);
      const r = 24 * shipPulse;

      const glow = ctx.createRadialGradient(sx, sy, 3, sx, sy, r);
      glow.addColorStop(0, "rgba(254, 240, 138, 0.72)");
      glow.addColorStop(0.55, "rgba(251, 146, 60, 0.38)");
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = idx === 1 ? "#fef08a" : "#fbbf24";
      ctx.lineWidth = idx === 1 ? 2.2 : 1.6;
      ctx.beginPath();
      ctx.arc(sx, sy, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Fire the Trinity beam strictly from the middle ship upward to the enemy target
    if (progress > 0.04 && progress < 0.98) {
      const beamWidth = (24 + Math.sin(ts * 0.045) * 4) * pulse;
      drawGoldenHelixAndTreeBeam(ctx, beamOriginX, beamOriginY, goalX, goalY, ts, pulse);

      if (ts - lastSurgeDamageAt > 95) {
        lastSurgeDamageAt = ts;
        applyUnifiedBlastDamageAndKnockback(goalX, beamWidth * 1.4, canvasH, st, false);
        spawnSurgeSparks(goalX + (Math.random() - 0.5) * 20, goalY + (Math.random() - 0.5) * 14, 7);
      }
    }

    ctx.restore();
    drawAndStepSurgeSparks(ctx);
  }

  function liftBrawlerEntitiesIfExposed(canvasHeight) {
    const objs = [window.gameState, window.state, window.brawlerState, window.nexusState, window.RFLState, window];
    const maxFootY = Math.max(60, canvasHeight - 42);

    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (!o || typeof o !== "object") continue;
      for (const key of ["fighters", "players", "combatants", "roster", "enemies"]) {
        const arr = o[key];
        if (!Array.isArray(arr)) continue;
        for (let j = 0; j < arr.length; j++) {
          const f = arr[j];
          if (!f || typeof f !== "object") continue;
          if (typeof f.y === "number") {
            const footPos = f.y + (f.h || f.height || 0);
            if (footPos > maxFootY) {
              f.y = Math.max(20, f.y - (footPos - maxFootY));
            }
          }
          if (typeof f.groundY === "number" && f.groundY > maxFootY) {
            f.groundY = maxFootY;
          }
        }
      }
    }
  }

  function drawBrawlerStageFloor(ctx) {
    if (!ctx || !ctx.canvas || !isBrawlerActiveScreen()) return;
    const w = ctx.canvas.width || 360;
    const h = ctx.canvas.height || 220;
    if (w < 180 || h < 120) return;

    liftBrawlerEntitiesIfExposed(h);

    const floorY = Math.max(48, h - 42);
    const floorH = Math.max(12, h - floorY);

    ctx.save();
    const grad = ctx.createLinearGradient(0, floorY, 0, h);
    grad.addColorStop(0, "rgba(15, 23, 42, 0.85)");
    grad.addColorStop(0.5, "rgba(30, 41, 59, 0.94)");
    grad.addColorStop(1, "rgba(2, 6, 23, 1)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, floorY, w, floorH);

    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(w, floorY);
    ctx.stroke();

    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
    ctx.lineWidth = 1;
    const stepX = Math.max(28, Math.round(w / 10));
    for (let gx = stepX; gx < w; gx += stepX) {
      ctx.beginPath();
      ctx.moveTo(gx, floorY);
      ctx.lineTo(gx + (gx - w * 0.5) * 0.12, h);
      ctx.stroke();
    }
    ctx.restore();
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
    st.formationMode = st.formationMode === "lead" ? "side_by_side" : "lead";
    injectWalkieLine(
      st.formationMode === "side_by_side"
        ? "🚀 Wing Formation: Pulling side-by-side on your flank—weapons synced!"
        : "🎯 Point Formation: Lead craft pushing ahead while wingmen flank!"
    );
    syncSectorHudBar(sec);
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
    const surgeMs = 3600;
    st.formationMode = "surge";
    st.companionSurgeUntil = now + surgeMs;
    st.trinitySolarUntil = now + surgeMs;
    st.weaponOverdriveUntil = now + surgeMs;
    st.missileBarrageActive = true;
    st.solarWipeoutActive = true;
    st.trinityStrikeApplied = false;
    lastSurgeDamageAt = 0;

    playMatriarchSurgeAudio(surgeMs / 1000);

    if (sec === "fleet") {
      state.activeSector = "fleet";
      executeWomenTrinityImpact(st);
      setFleetIntercomAndBanner(
        "✦ WOMEN'S UNITED TRINITY SURGE! Three ships pulsating—Golden Tree & Double-Helix beam firing from middle ship!"
      );
    } else if (sec === "wakan") {
      injectWalkieLine("🌊 3-SUB TRENCH SURGE! Wakan Sub, Nénambi & Symbiote Rig locking onto rigs & mini-subs!");
    } else {
      injectWalkieLine("⚡ 313 GRID OVERDRIVE! Marcus Prime, Volt Cycle & Zokito unleashing full grid barrage!");
    }

    awardMarrowBonus(400, 20, 400);
    syncSectorHudBar(sec);
  }

  function drawUpgradedWeaponSalvos(ctx, secId, now) {
    if (!ctx || isBrawlerActiveScreen()) return;
    const st = getSectorState(secId);
    if (!st) return;
    const tier = Math.max(1, Math.min(4, Number(st.weaponTier || 1)));
    const stage = WEAPON_STAGES[tier] || WEAPON_STAGES[1];
    const overdrive = st.weaponOverdriveUntil > now || (secId === "fleet" && st.solarWipeoutActive);

    if (tier <= 1 && !overdrive && !(secId === "detroit" && apacheGunships.length > 0)) return;

    const canvasW = (ctx.canvas && ctx.canvas.width) || 360;
    const canvasH = (ctx.canvas && ctx.canvas.height) || 260;
    const anchor = resolveMiddleShipAnchor(null, canvasW, canvasH);
    const originX = secId === "detroit" && detroitRoadState.smoothCarX !== null ? detroitRoadState.smoothCarX : anchor.x;
    const originY = anchor.y - 14;
    const streamCount = overdrive ? Math.max(stage.streams, 4) : stage.streams;
    const spread = overdrive ? Math.max(stage.spread, 32) : stage.spread;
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

      if (secId === "detroit" && apacheGunships.length > 0 && now - lastSalvoHeliHitAt > 520) {
        for (let hIdx = 0; hIdx < apacheGunships.length; hIdx++) {
          const heli = apacheGunships[hIdx];
          if (!heli || heli.crashing) continue;
          if (Math.abs(endX - heli.x) < 26 && Math.abs(yStart - heli.y) < 34) {
            lastSalvoHeliHitAt = now;
            heli.hp -= 1;
            spawnSurgeSparks(heli.x, heli.y, 10);
            if (heli.hp <= 0) {
              heli.crashing = true;
              st.helicoptersCleared += 1;
              awardMarrowBonus(350, 18, 350);
              spawnFloatingPopup(heli.x, heli.y, "APACHE DOWN! +350 PTS", "#fde047");
              injectWalkieLine("💥 APACHE GUNSHIP SHOT DOWN BY '313 VOLLEY (" + st.helicoptersCleared + "/" + st.helicoptersRequired + ")!");
              syncSectorHudBar("detroit");
            }
            break;
          }
        }
      }
    }
    ctx.restore();
  }

  function renderCampaignOverlay(ctx, opts) {
    if (!ctx || isBrawlerActiveScreen() || !window.RFLCampaigns || typeof window.RFLCampaigns.updateAndRender !== "function") return;
    const sec = state.activeSector || "detroit";
    const st = getSectorState(sec);
    const o = opts || {};
    window.RFLCampaigns.updateAndRender(ctx, {
      sector: o.sector || sec,
      lap: typeof o.lap === "number" ? o.lap : st.lapNumber || 1,
      cycle: typeof o.cycle === "number" ? o.cycle : (st.bossStageIdx || 0) + 1,
      wave: typeof o.wave === "number" ? o.wave : st.waveNumber || 1,
      playerRect: o.playerRect || null,
      shipPositions: o.shipPositions || state.lastKnownShips || null
    });
  }

  function drawOverlayForContext(ctx) {
    if (!ctx || !ctx.canvas) return;
    if (isBrawlerActiveScreen()) {
      clearFleetSurgeState();
      drawBrawlerStageFloor(ctx);
      return;
    }

    const now = Date.now();
    const fleetSt = getSectorState("fleet");

    if (state.activeSector === "detroit") {
      syncLiveLapFromDom();
      stepDetroitMilesAndMilestones(now);
      const carX = updateDetroitLaneGlide(ctx.canvas);
      const carY = (ctx.canvas.height || 260) * 0.78;
      drawFisherFreewayScenery(ctx, now);
      drawAndStepRoadOrbs(ctx, carX, carY, now);
      drawAndStepApacheGunships(ctx, carX, carY, now);
      const carPos = typeof carX === "number" ? { x: carX, y: carY } : null;
      drawDetroitTierGlow(ctx, carPos, now);
      drawKineticShieldAndVolley(ctx, carPos, now);
      drawVoltCycleHoloScout(ctx, carPos, now);
      drawAndStepFloatingPopups(ctx);
    }
    if (state.activeSector === "fleet") {
      drawFleetMatriarchSolar(ctx, null, null, now);
    }
    drawUpgradedWeaponSalvos(ctx, state.activeSector || (fleetSt && fleetSt.solarWipeoutActive ? "fleet" : "detroit"), now);
    renderCampaignOverlay(ctx);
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
      "position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:30;";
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
            btn.addEventListener("touchstart", interceptHandler, true);
            btn.addEventListener("click", interceptHandler, true);
          }
        }
      }
    } catch (e) {}
  }

  function setLeadPilot(sectorId, pilotKey) {
    const sec = sectorId || state.activeSector || "detroit";
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st || !cfg.pilots[pilotKey]) return;

    if (pilotKey === "primary" && !st.vehicleRebuiltForNextWave) {
      const craftLabel = sec === "wakan" ? "Wakan Sub" : sec === "fleet" ? "Amina Flagship" : "313 Car";
      injectWalkieLine("Nanobots are still rebuilding your " + craftLabel + "—it returns on the next wave!");
      return;
    }

    ensureSpritesLoaded();
    st.leadPilot = pilotKey;
    if (pilotKey === "primary") {
      st.lisaShieldActive = true;
      st.lisaShieldUntil = Date.now() + 7500;
    }
    injectWalkieLine(cfg.pilots[pilotKey].radio);
    syncSectorHudBar(sec);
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

    if (state.gauntlet.enabled) {
      injectWalkieLine("⚔ WEEKEND GAUNTLET ACTIVE: AI assists are disabled—clear the lane solo!");
      return;
    }

    ensureSpritesLoaded();
    const now = Date.now();
    st.radarThreatAhead = false;
    st.fastInterceptUntil = now + 14000;
    if (sec === "detroit") {
      detroitRoadState.holoAnnounced = true;
      injectWalkieLine("🏍 Volt Cycle hologram motorcycles projected left & right—detouring the 2 front Apaches & sweeping road orbs!");
    } else {
      injectWalkieLine(cfg.pilots.fast.radio);
    }
    awardMarrowBonus(250, 10, 250);
    syncSectorHudBar(sec);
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
    injectWalkieLine(targetBoss ? targetBoss.intro : "HIGH-THREAT SHOWDOWN! Boss wave incoming!");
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
    if (!cfg || !st) return;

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
    st.lisaShieldActive = true;
    st.lisaShieldUntil = now + 12000;

    if (sec === "detroit") {
      st.ejectSprintUntil = now + 8500;
      st.leadPilot = "fast";
      applyUnifiedBlastDamageAndKnockback(180, 140, 260, st, false);
      setTimeout(function () {
        st.vehicleRebuiltForNextWave = true;
        st.lisaShieldActive = true;
        st.lisaShieldUntil = Date.now() + 10000;
        injectWalkieLine("🔧 Nanobots restored your 313 & secondary car with LISA'S SHIELD active!");
        syncSectorHudBar("detroit");
      }, 2800);
    } else {
      st.leadPilot = "heavy1";
    }

    injectWalkieLine(cfg.rescueCall);
    setTimeout(function () {
      if (st.rescuePhase === "extracted") injectWalkieLine(cfg.rescueDone);
    }, 2400);

    awardMarrowBonus(500, 25, 500);
    syncSectorHudBar(sec);
  }

  function notifyMotherLuettaOrders(completedSector) {
    injectWalkieLine("👑 MOTHER LUETTA (COMMAND DECK): '" + (completedSector || "Sector").toUpperCase() + " secured—check your Legacy Wallet & receive your next family orders!'");
  }

  function advanceSectorBossWave(sec) {
    const cfg = SECTOR_CONFIGS[sec];
    const st = state.sectors[sec];
    if (!cfg || !st) return;

    const bossIdx = sec === "wakan" ? Math.max(0, (st.waveNumber || 1) - 1) : st.bossStageIdx;
    const boss = cfg.bosses[bossIdx % cfg.bosses.length];
    st.bossStageIdx += 1;
    st.bossesCleared += 1;

    st.vehicleRebuiltForNextWave = true;
    st.detonatedThisRun = false;
    st.rescuePhase = "idle";
    st.tractorBeamActive = false;
    st.leadPilot = "primary";
    st.lisaShieldActive = true;
    st.lisaShieldUntil = Date.now() + 8000;

    if (sec === "detroit") {
      st.helicopterActive = true;
      apacheGunships.length = 0;
      st.helicoptersCleared = 0;
      advanceDetroitLap(st.lapNumber + 1);
      injectWalkieLine(boss ? boss.intro : "Detroit boss cleared—merging onto Fisher Freeway!");
    } else if (sec === "wakan") {
      st.waveNumber = (st.waveNumber % CAMPAIGN_DEPTH.wakan.maxWaves) + 1;
      st.lapNumber = st.waveNumber;
      st.rigsRequired = getWakanRigsForWave(st.waveNumber);
      st.rigsDestroyed = 0;
      st.rigForceFieldActive = true;
      st.rigShieldHitsRemaining = 2;
      const z = getWakanZoneForWave(st.waveNumber);
      st.zoneIdx = z.zone - 1;
      injectWalkieLine("🌊 WAKAN WAVE " + st.waveNumber + "/15 (" + z.name + " • " + z.depth + "): " + st.rigsRequired + " Drill Rigs ahead!");
    } else if (sec === "fleet") {
      st.miniStarshipsCleared = 0;
      st.bigBossReady = false;
      const cyc = (st.bossStageIdx % CAMPAIGN_DEPTH.fleet.maxCycles) + 1;
      st.perspective = cyc >= CAMPAIGN_DEPTH.fleet.sideScrollStartCycle ? "side-scroll" : "top-down";
      if (cyc === CAMPAIGN_DEPTH.fleet.sideScrollStartCycle) {
        injectWalkieLine("🚀 VECTOR SHIFT (CYCLE 4/5): Fleet converted into Side-Brawler space run with extra orbs & bosses!");
      } else {
        injectWalkieLine(boss ? boss.intro : "Star Fleet boss down—ready for next sector!");
      }
      if (st.bossesCleared >= cfg.bosses.length) notifyMotherLuettaOrders("fleet");
    }

    if (window.RFLBridge && typeof window.RFLBridge.announceBoss === "function" && boss) {
      window.RFLBridge.announceBoss(sec, boss.id);
    }
    awardMarrowBonus(boss ? boss.pts : 1000, boss ? boss.ore : 50, boss ? boss.pts : 1000);
    syncSectorHudBar(sec);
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
      st.perspective = sec === "wakan" ? "side-scroll" : "top-down";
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
      st.trinityStrikeApplied = false;
      st.weaponOverdriveUntil = 0;
      st.solarWipeoutActive = false;
      st.leadPilot = "primary";
      st.gauntletFailed = false;
      st.lisaShieldActive = true;
      st.lisaShieldUntil = now + 9000;
      if (sec === "detroit") {
        detroitRoadState.currentLane = 1;
        detroitRoadState.smoothCarX = null;
        detroitRoadState.holoAnnounced = false;
        roadOrbs.length = 0;
        floatingPopups.length = 0;
        apacheGunships.length = 0;
        apacheFlakShots.length = 0;
        fallingCrashSmoke.length = 0;
        st.slowdownUntil = 0;
        st.speedBoostUntil = 0;
        st.orbMagnetUntil = 0;
        st.orbs = { yellow: 0, lightBlue: 0, gold: 0, larimarViolet: 0, total: 0, upgradeMeter: 0 };
        st.carTier = 1;
        st.weaponTier = 1;
        st.helicoptersCleared = 0;
        st.helicopterActive = true;
        st.kineticShieldActive = false;
        st.kineticShieldUntil = 0;
        st.kineticCharge = 0;
        st.kineticAbsorbedHits = 0;
        st.ejectSprintUntil = 0;
      } else if (sec === "wakan") {
        st.waveStage = "rigs";
        st.rigsRequired = getWakanRigsForWave(1);
        st.rigsDestroyed = 0;
        st.rigForceFieldActive = true;
        st.rigShieldHitsRemaining = 2;
        st.droidsClearedForWave = false;
      } else if (sec === "fleet") {
        st.miniStarshipsCleared = 0;
        st.bigBossReady = false;
        st.aerialManeuver = "idle";
      }
    }
    st.boostUntil = Math.max(st.boostUntil, now + 1300);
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
      btn.onclick = function () {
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
      const showHudSurgeBtn = !(sec === "fleet" && hasExternalSurgeButton());
      const hudSurgeLabel =
        sec === "fleet"
          ? "United Trinity Surge"
          : state.matchedSurgeLabel || "3-Craft Surge";

      const detroitRoadTag = isDetroitFreewayStage()
        ? "FISHER FWY 5-LN (L" + (detroitRoadState.currentLane + 1) + "/5)"
        : "WOODWARD 3-LN (L" + (detroitRoadState.currentLane + 1) + "/3)";

      const stageBadge =
        sec === "wakan"
          ? " • W" + (st.waveNumber || 1) + "/15 • Z" + ((st.zoneIdx || 0) + 1) + "/5 (" + st.rigsDestroyed + "/" + st.rigsRequired + " RIGS)"
          : sec === "detroit"
            ? " • LAP " + st.lapNumber + "/15 • " + detroitRoadTag + " • TIER " + st.carTier + " • " + st.orbs.total + " ORBS"
            : " • CYC " + bossWaveNum + "/5 (" + st.perspective.toUpperCase() + ") • " + wpn.name + (nextBossObj ? " (" + nextBossObj.name + ")" : "");

      const kineticReady = sec === "detroit" && ((st.kineticShieldActive && st.kineticCharge >= 40) || st.kineticCharge >= 100);
      const kineticBtnLabel = kineticReady
        ? "💥 Shock Beam (" + Math.round(st.kineticCharge) + "%)"
        : st.kineticShieldActive
          ? "🛡 Shield ON (" + Math.round(st.kineticCharge) + "%)"
          : "🛡 Kinetic Shield (" + Math.round(st.kineticCharge || 0) + "%)";

      const sig = [sec, st.leadPilot, stageBadge, kineticBtnLabel, st.weaponTier, st.formationMode, gOn ? 1 : 0, st.bossesCleared, hudSurgeLabel].join("|");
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
        '<button type="button" data-act="formation" style="background:#172554;color:#93c5fd;border:1px solid #3b82f6;border-radius:6px;padding:4px 7px;font-weight:800;cursor:pointer">' +
        (st.formationMode === "side_by_side" ? "⇄ Side-by-Side" : "➤ Lead Flank") +
        "</button>" +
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
      "pointerdown",
      function (ev) {
        if (isBrawlerActiveScreen() || state.activeSector !== "detroit") return;
        const c = getPrimaryCanvas();
        if (!c || ev.target !== c) return;
        const rect = c.getBoundingClientRect();
        const relX = (ev.clientX - rect.left) / Math.max(1, rect.width);
        const lanes = getDetroitLaneCount();
        const pickedLane = Math.max(0, Math.min(lanes - 1, Math.floor(relX * lanes)));
        detroitRoadState.currentLane = pickedLane;
        const goalX = getDetroitLaneX(c, pickedLane);
        syncDetroitCarPosition(goalX, pickedLane);
        syncSectorHudBar("detroit");
      },
      true
    );

    document.addEventListener(
      "click",
      function (ev) {
        if (isBrawlerActiveScreen() || state.activeSector !== "detroit") return;
        const btn = ev.target && ev.target.closest ? ev.target.closest("button,[role='button'],.btn") : null;
        if (!btn) return;
        const lbl = ((btn.textContent || "") + " " + (btn.id || "")).toLowerCase();
        if (lbl.indexOf("steer left") !== -1 || lbl === "left" || lbl.indexOf("◀") !== -1) stepDetroitLane(-1);
        else if (lbl.indexOf("steer right") !== -1 || lbl === "right" || lbl.indexOf("▶") !== -1) stepDetroitLane(1);
        else if (lbl.indexOf("grid shockwave") !== -1 || lbl.indexOf("volt beams") !== -1) {
          handleKineticShieldButton();
          if (apacheGunships.length > 0) clearSyndicateHelicopter();
        }
      },
      true
    );
  }

  // =========================================================================
  // [SECTION 5] LIVE SYNC WITH RFL VANGUARD CAMPAIGNS & BRIDGE HOOK
  // =========================================================================
  function syncWithVanguardCampaigns() {
    if (isBrawlerActiveScreen()) return;
    const campaigns = window.RFLCampaigns;
    if (!campaigns || !campaigns.state) return;

    const sec = state.activeSector || "detroit";
    const st = getSectorState(sec);
    if (!st) return;

    campaigns.state.activeSector = sec;
    if (sec === "detroit") {
      campaigns.state.detroitLap = st.lapNumber || 1;
      campaigns.state.lisaShieldActive = Boolean(st.lisaShieldActive);
      campaigns.state.holoDecoysActive = isVoltHoloActive(Date.now());
      campaigns.state.perspective = (st.lapNumber || 1) >= CAMPAIGN_DEPTH.detroit.sideScrollStartLap ? "side-scroll" : "top-down";
    } else if (sec === "fleet") {
      campaigns.state.fleetCycle = (st.bossStageIdx || 0) + 1;
      campaigns.state.perspective = ((st.bossStageIdx || 0) + 1) >= CAMPAIGN_DEPTH.fleet.sideScrollStartCycle ? "side-scroll" : "top-down";
    } else if (sec === "wakan") {
      campaigns.state.wakanZoneIdx = st.zoneIdx || 0;
      campaigns.state.wakanWave = st.waveNumber || 1;
      campaigns.state.perspective = "side-scroll";
    }
  }

  function bootTweaks() {
    ensureCampaignLayerLoaded();
    ensureSpritesLoaded(false);
    installLaneSteerListeners();
    startAutoSolarCanvasHook();
    setInterval(function () {
      if (isBrawlerActiveScreen()) {
        clearFleetSurgeState();
        syncSectorHudBar(null);
        return;
      }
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
            "✦ WOMEN'S UNITED TRINITY SURGE! Three ships pulsating—Golden Tree & Double-Helix beam firing from middle ship!"
          );
        }
      }
      bindExistingSurgeButtons();
      syncSectorHudBar(sec);
      syncWithVanguardCampaigns();
    }, 350);

    window.RFLGameTweaks = {
      version: TWEAKS_VERSION,
      weaponStages: WEAPON_STAGES,
      orbValues: ORB_VALUES,
      campaignDepth: CAMPAIGN_DEPTH,
      sprites: state.sprites,
      getSectorState: getSectorState,
      getFormationOffsets: getFormationOffsets,
      stepDetroitLane: stepDetroitLane,
      getDetroitLaneCount: getDetroitLaneCount,
      isDetroitFreewayStage: isDetroitFreewayStage,
      isDetroitGraceActive: isDetroitGraceActive,
      handleKineticShieldButton: handleKineticShieldButton,
      absorbIncomingKineticImpact: absorbIncomingKineticImpact,
      releaseKineticCounterBurst: releaseKineticCounterBurst,
      renderCampaignOverlay: renderCampaignOverlay,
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
