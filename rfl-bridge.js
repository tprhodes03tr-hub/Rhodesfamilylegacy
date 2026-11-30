(function initRFLBridge() {
  "use strict";

  const SHARED_WALLET_KEY = "rfl_legacy_save_v1";
  const LEGACY_WALLET_KEY = "rhodes_legacy_wallet";
  const BRIDGE_UPGRADES_KEY = "rfl_bridge_upgrades_v1";

  const DEFAULT_UPGRADES = {
    detroitTier: 1,
    wakanTier: 1,
    fleetTier: 1,
    nanobotSlots: 2,
    aegisDuration: 1,
    trinitySpeed: 1,
    streaks: {
      bestCycleScore: 0,
      bossesDefeated: 0,
      flawlessRuns: 0
    }
  };

  function getRootPrefix() {
    const pathLower = window.location.pathname.toLowerCase();
    const inSubfolder =
      pathLower.indexOf("/vanguard/") !== -1 || pathLower.endsWith("/vanguard");
    return inSubfolder ? "../" : "./";
  }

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
      return Object.assign({}, DEFAULT_UPGRADES, parsed, {
        streaks: Object.assign({}, DEFAULT_UPGRADES.streaks, parsed.streaks || {})
      });
    } catch (e) {
      return Object.assign({}, DEFAULT_UPGRADES);
    }
  }

  function saveUpgrades(upgrades) {
    try {
      localStorage.setItem(BRIDGE_UPGRADES_KEY, JSON.stringify(upgrades));
      const state = loadSaveState();
      state.upgrades = upgrades;
      localStorage.setItem(SHARED_WALLET_KEY, JSON.stringify(state));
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

  // =========================================================================
  // 1. TIGHTENED HIGH-RES PROCEDURAL SPRITE ATLAS (DETROIT, WAKAN, STARFLEET)
  // =========================================================================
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

  function buildTightenedSpriteAtlas() {
    const atlas = { detroit: {}, wakan: {}, fleet: {} };

    // --- MARCUS PRIME: DETROIT '313 INTERCEPTOR (TIERS 1-3) ---
    [1, 2, 3].forEach(function (tier) {
      atlas.detroit[tier] = createSpriteCanvas(64, 96, function (ctx, w, h) {
        const cx = w / 2;
        const primary = tier === 1 ? "#1e293b" : tier === 2 ? "#311042" : "#18181b";
        const trim = tier === 1 ? "#38bdf8" : tier === 2 ? "#a855f7" : "#f59e0b";
        const glow = tier === 1 ? "#7dd3fc" : tier === 2 ? "#e879f9" : "#fde047";

        // Underglow aura
        const grad = ctx.createRadialGradient(cx, h * 0.52, 4, cx, h * 0.52, 34);
        grad.addColorStop(0, glow + "66");
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Twin rear afterburners
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.moveTo(cx - 11, h - 12);
        ctx.lineTo(cx - 7, h - 2 - tier * 2);
        ctx.lineTo(cx - 3, h - 12);
        ctx.moveTo(cx + 3, h - 12);
        ctx.lineTo(cx + 7, h - 2 - tier * 2);
        ctx.lineTo(cx + 11, h - 12);
        ctx.fill();

        // Reinforced tires with rim accents
        ctx.fillStyle = "#090d16";
        [
          [9, 20],
          [w - 15, 20],
          [8, h - 32],
          [w - 14, h - 32]
        ].forEach(function (pos) {
          ctx.fillRect(pos[0], pos[1], 6, 14);
          ctx.fillStyle = trim;
          ctx.fillRect(pos[0] + 2, pos[1] + 3, 2, 8);
          ctx.fillStyle = "#090d16";
        });

        // Aero side-skirts / Tier 2-3 kinetic winglets
        if (tier >= 2) {
          ctx.fillStyle = trim;
          ctx.beginPath();
          ctx.moveTo(12, 34);
          ctx.lineTo(5, 48);
          ctx.lineTo(12, 62);
          ctx.moveTo(w - 12, 34);
          ctx.lineTo(w - 5, 48);
          ctx.lineTo(w - 12, 62);
          ctx.fill();
        }

        // Main muscle-interceptor chassis
        ctx.fillStyle = primary;
        ctx.strokeStyle = trim;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, 8);
        ctx.lineTo(cx + 16, 22);
        ctx.lineTo(cx + 18, h - 14);
        ctx.lineTo(cx - 18, h - 14);
        ctx.lineTo(cx - 16, 22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Tinted armored windshield & rear louvers
        ctx.fillStyle = "#020617";
        ctx.beginPath();
        ctx.moveTo(cx - 11, 30);
        ctx.lineTo(cx + 11, 30);
        ctx.lineTo(cx + 9, 43);
        ctx.lineTo(cx - 9, 43);
        ctx.closePath();
        ctx.fill();

        // Marrow bio-electric racing stripes
        ctx.strokeStyle = glow;
        ctx.lineWidth = tier === 3 ? 2.5 : 1.8;
        ctx.beginPath();
        ctx.moveTo(cx - 4, 12);
        ctx.lineTo(cx - 4, h - 16);
        ctx.moveTo(cx + 4, 12);
        ctx.lineTo(cx + 4, h - 16);
        ctx.stroke();

        // Tier 3 Roof Arc-Cannon & Sovereign Spoiler
        if (tier === 3) {
          ctx.fillStyle = "#f59e0b";
          ctx.fillRect(cx - 19, h - 17, 38, 4);
          ctx.beginPath();
          ctx.arc(cx, 54, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    });

    // --- WAKAN SUB: MK I BATHYSPHERE, MK II HYDRO-CRUISER, MK III LEVIATHAN ---
    [1, 2, 3].forEach(function (tier) {
      atlas.wakan[tier] = createSpriteCanvas(104, 60, function (ctx, w, h) {
        const cy = h / 2;
        const hull = tier === 1 ? "#0f766e" : tier === 2 ? "#0369a1" : "#1e1b4b";
        const plate = tier === 1 ? "#2dd4bf" : tier === 2 ? "#38bdf8" : "#f59e0b";
        const larimar = "#67e8f9";

        // Sonar pulse ring
        ctx.strokeStyle = larimar + "55";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(w - 14, cy, 12 + tier * 3, -0.7, 0.7);
        ctx.stroke();

        // Rear propulsion & twin rudder fins
        ctx.fillStyle = plate;
        ctx.beginPath();
        ctx.moveTo(18, cy - 10);
        ctx.lineTo(6, cy - 18);
        ctx.lineTo(12, cy);
        ctx.lineTo(6, cy + 18);
        ctx.lineTo(18, cy + 10);
        ctx.closePath();
        ctx.fill();

        // Cavitation bubble trail
        ctx.fillStyle = larimar;
        ctx.fillRect(2, cy - 3, 7, 6);

        // Conning tower / dorsal periscope sail
        ctx.fillStyle = hull;
        ctx.strokeStyle = plate;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(38, cy - 22, 24 + tier * 3, 12, 4);
        ctx.fill();
        ctx.stroke();

        // Main hydrodynamic submarine hull
        ctx.fillStyle = hull;
        ctx.beginPath();
        ctx.ellipse(54, cy, 38 + tier * 2, 13 + tier, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Larimar-alloy armor rib plates
        ctx.strokeStyle = larimar;
        ctx.lineWidth = 1.5;
        for (let i = 0; i < tier + 1; i++) {
          const rx = 36 + i * 13;
          ctx.beginPath();
          ctx.moveTo(rx, cy - 10);
          ctx.lineTo(rx, cy + 10);
          ctx.stroke();
        }

        // Illuminated viewport dome
        ctx.fillStyle = "#bae6fd";
        ctx.beginPath();
        ctx.arc(82, cy - 2, 5, 0, Math.PI * 2);
        ctx.fill();

        // Torpedo tubes (MK II twin / MK III triple plasma)
        ctx.fillStyle = plate;
        ctx.fillRect(74, cy + 6, 12, 3);
        if (tier >= 2) ctx.fillRect(70, cy - 10, 12, 3);
        if (tier === 3) ctx.fillRect(78, cy + 11, 12, 3);
      });
    });

    // --- VANGUARD STARFLEET: TIER 1 SCOUT, TIER 2 INTERCEPTOR, TIER 3 SOVEREIGN ---
    [1, 2, 3].forEach(function (tier) {
      atlas.fleet[tier] = createSpriteCanvas(84, 84, function (ctx, w, h) {
        const cx = w / 2;
        const body = tier === 1 ? "#1e293b" : tier === 2 ? "#172554" : "#27143b";
        const edge = tier === 1 ? "#38bdf8" : tier === 2 ? "#f59e0b" : "#fbbf24";
        const core = tier === 1 ? "#38bdf8" : tier === 2 ? "#67e8f9" : "#fde047";

        // Quantum thruster plumes
        ctx.fillStyle = core;
        const thrusters = tier === 1 ? [cx] : tier === 2 ? [cx - 12, cx + 12] : [cx - 16, cx, cx + 16];
        thrusters.forEach(function (tx) {
          ctx.beginPath();
          ctx.moveTo(tx - 4, h - 16);
          ctx.lineTo(tx, h - 2 - tier * 2);
          ctx.lineTo(tx + 4, h - 16);
          ctx.fill();
        });

        // Outer swept wings (wider & multi-blade on Tiers 2-3)
        ctx.fillStyle = body;
        ctx.strokeStyle = edge;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, 10);
        ctx.lineTo(cx + 14, 34);
        ctx.lineTo(cx + 28 + tier * 4, 54);
        ctx.lineTo(cx + 22, 66);
        ctx.lineTo(cx + 10, 62);
        ctx.lineTo(cx - 10, 62);
        ctx.lineTo(cx - 22, 66);
        ctx.lineTo(cx - 28 - tier * 4, 54);
        ctx.lineTo(cx - 14, 34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Forward canard blades on Tier 2 & 3
        if (tier >= 2) {
          ctx.fillStyle = edge;
          ctx.beginPath();
          ctx.moveTo(cx - 9, 26);
          ctx.lineTo(cx - 22, 34);
          ctx.lineTo(cx - 10, 38);
          ctx.moveTo(cx + 9, 26);
          ctx.lineTo(cx + 22, 34);
          ctx.lineTo(cx + 10, 38);
          ctx.fill();
        }

        // Golden Marrow Core & Cockpit Canopy
        ctx.fillStyle = "#020617";
        ctx.beginPath();
        ctx.ellipse(cx, 36, 5, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = core;
        ctx.stroke();

        // Wingtip laser pods
        ctx.fillStyle = core;
        ctx.fillRect(cx - 26 - tier * 3, 44, 3, 12);
        ctx.fillRect(cx + 23 + tier * 3, 44, 3, 12);
      });
    });

    return atlas;
  }

  const SPRITE_ATLAS = buildTightenedSpriteAtlas();
  window.RFLSprites = SPRITE_ATLAS;

  function drawCraft(ctx, sector, x, y, width, height, overrideTier) {
    if (!ctx || !SPRITE_ATLAS[sector]) return false;
    const upgrades = loadUpgrades();
    const tierKey =
      sector === "detroit"
        ? upgrades.detroitTier
        : sector === "wakan"
        ? upgrades.wakanTier
        : upgrades.fleetTier;
    const tier = Math.min(3, Math.max(1, overrideTier || tierKey || 1));
    const sprite = SPRITE_ATLAS[sector][tier];
    if (!sprite) return false;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(sprite, x, y, width || sprite.width / 2, height || sprite.height / 2);
    ctx.restore();
    return true;
  }

  // =========================================================================
  // 2. DIRECT CANVAS TOUCH / DRAG STEERING ENHANCER
  // =========================================================================
  function attachCanvasTouchSteering(canvas) {
    if (!canvas || canvas.dataset.rflTouchBound === "1") return;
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
    const canvases = document.querySelectorAll("canvas");
    canvases.forEach(function (c) {
      attachCanvasTouchSteering(c);
    });
  }

  // =========================================================================
  // 3. CONTROL DECK LARIMAR ORE & TIER UPGRADE DRAWER UI
  // =========================================================================
  function injectUpgradeShopUI() {
    if (document.getElementById("rfl-bridge-upgrade-root")) return;

    const style = document.createElement("style");
    style.textContent = [
      "#rfl-bridge-fab{position:fixed;bottom:14px;right:14px;z-index:9998;background:linear-gradient(135deg,#0f172a,#1e1b4b);color:#fbbf24;border:1.5px solid #f59e0b;border-radius:999px;padding:7px 13px;font:800 11px/1 system-ui,-apple-system,sans-serif;letter-spacing:.6px;box-shadow:0 4px 16px rgba(0,0,0,.65);cursor:pointer;display:flex;align-items:center;gap:6px}",
      "#rfl-bridge-fab:active{transform:scale(.96)}",
      "#rfl-bridge-modal{position:fixed;inset:0;z-index:9999;background:rgba(2,6,23,.86);display:none;align-items:center;justify-content:center;padding:12px}",
      "#rfl-bridge-panel{width:100%;max-width:440px;max-height:86vh;overflow-y:auto;background:#0b1120;border:1.5px solid #f59e0b;border-radius:14px;padding:14px;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif}",
      ".rfl-up-head{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #1e293b;padding-bottom:8px;margin-bottom:10px}",
      ".rfl-up-stats{display:flex;gap:8px;flex-wrap:wrap;font-size:11px;font-weight:700;color:#38bdf8;background:#0f172a;padding:7px 10px;border-radius:8px;margin-bottom:10px}",
      ".rfl-up-card{background:#111827;border:1px solid #334155;border-radius:10px;padding:9px 10px;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between;gap:10px}",
      ".rfl-up-preview{width:46px;height:46px;background:#020617;border:1px solid #334155;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0}",
      ".rfl-up-btn{background:linear-gradient(180deg,#f59e0b,#b45309);color:#000;border:none;border-radius:7px;padding:6px 10px;font:800 10px/1.2 system-ui,sans-serif;cursor:pointer;white-space:nowrap}",
      ".rfl-up-btn:disabled{background:#1e293b;color:#64748b;cursor:default}"
    ].join("");
    document.head.appendChild(style);

    const root = document.createElement("div");
    root.id = "rfl-bridge-upgrade-root";
    root.innerHTML =
      '<button id="rfl-bridge-fab" type="button">⚡ NEXUS TIERS</button>' +
      '<div id="rfl-bridge-modal">' +
      '  <div id="rfl-bridge-panel">' +
      '    <div class="rfl-up-head">' +
      '      <strong style="color:#fbbf24;font-size:13px;letter-spacing:.8px">MARROW NEXUS • CRAFT & SYSTEM TIERS</strong>' +
      '      <button id="rfl-bridge-close" type="button" style="background:#1e293b;color:#cbd5e1;border:1px solid #334155;border-radius:6px;padding:4px 9px;font-weight:800;cursor:pointer">✕</button>' +
      "    </div>" +
      '    <div id="rfl-bridge-balances" class="rfl-up-stats"></div>' +
      '    <div id="rfl-bridge-list"></div>' +
      "  </div>" +
      "</div>";
    document.body.appendChild(root);

    function renderShop() {
      const bal = syncBridgeWallet(0, 0, 0);
      const up = loadUpgrades();
      const balEl = document.getElementById("rfl-bridge-balances");
      const listEl = document.getElementById("rfl-bridge-list");
      if (!balEl || !listEl) return;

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

      const items = [
        {
          key: "detroitTier",
          sector: "detroit",
          title: "Marcus Prime '313 Interceptor",
          sub: "Tightened Aero Chassis & Arc-Cannon (Tier " + up.detroitTier + "/3)",
          cur: up.detroitTier,
          max: 3,
          ptsCost: up.detroitTier === 1 ? 10000 : 25000,
          oreCost: up.detroitTier === 1 ? 0 : 1200
        },
        {
          key: "wakanTier",
          sector: "wakan",
          title: "Wakan Sub • Trench Rig",
          sub: "MK I Bathysphere → MK II Cruiser → MK III Leviathan (MK " + up.wakanTier + "/3)",
          cur: up.wakanTier,
          max: 3,
          ptsCost: up.wakanTier === 1 ? 20000 : 40000,
          oreCost: up.wakanTier === 1 ? 500 : 2000
        },
        {
          key: "fleetTier",
          sector: "fleet",
          title: "Vanguard Starfleet Wing",
          sub: "Scout → Interceptor → Sovereign Dreadnought (Tier " + up.fleetTier + "/3)",
          cur: up.fleetTier,
          max: 3,
          ptsCost: up.fleetTier === 1 ? 35000 : 75000,
          oreCost: up.fleetTier === 1 ? 1000 : 3000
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

      listEl.innerHTML = "";
      items.forEach(function (item) {
        const maxed = item.cur >= item.max;
        const canAfford = bal.hubPoints >= item.ptsCost && bal.larimarOre >= item.oreCost;
        const row = document.createElement("div");
        row.className = "rfl-up-card";

        const preview = document.createElement("div");
        preview.className = "rfl-up-preview";
        if (item.sector && SPRITE_ATLAS[item.sector][item.cur]) {
          const img = document.createElement("img");
          img.src = SPRITE_ATLAS[item.sector][item.cur].toDataURL();
          img.style.maxWidth = "40px";
          img.style.maxHeight = "40px";
          preview.appendChild(img);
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
          btn.textContent = "MAXED";
          btn.disabled = true;
        } else {
          btn.textContent =
            (item.ptsCost / 1000).toFixed(0) +
            "K PTS" +
            (item.oreCost > 0 ? " + " + item.oreCost + "T" : "");
          btn.disabled = !canAfford;
          btn.onclick = function () {
            const latest = syncBridgeWallet(0, 0, 0);
            if (latest.hubPoints < item.ptsCost || latest.larimarOre < item.oreCost) return;
            syncBridgeWallet(-item.ptsCost, -item.oreCost, 0);
            const nextUp = loadUpgrades();
            nextUp[item.key] = Math.min(item.max, (nextUp[item.key] || 1) + 1);
            saveUpgrades(nextUp);
            renderShop();
          };
        }

        row.appendChild(preview);
        row.appendChild(info);
        row.appendChild(btn);
        listEl.appendChild(row);
      });
    }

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
    scanAndEnhanceCanvases();
    injectUpgradeShopUI();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootBridgeEnhancements);
  } else {
    bootBridgeEnhancements();
  }

  window.navigateHubRoute = navigateHubRoute;
  window.RFLBridge = {
    version: "2.0.0",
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
    sprites: SPRITE_ATLAS,
    drawCraft: drawCraft
  };
})();
