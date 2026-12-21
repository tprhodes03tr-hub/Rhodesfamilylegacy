/**
 * rfl-vanguard-campaigns-2.js (v1.9.3 - Matrix-Safe Router + Detroit '313 + Standalone Apex Brawler v2)
 * Keeps rfl-vanguard-campaigns.js, Games.html, and rfl-bridge.js untouched.
 *   0. DETROIT '313  -> detroit-313.html?mode=campaign (green Wakan Dock handoff)
 *   1. MARROW MATRIX -> vanguard/index.html (preserved)
 *   2. 2. WAKAN SUB  -> wakan-trench.html?autolaunch=1
 *   3. 3. FLEET      -> spacefleet.html?autolaunch=1
 *   4. Gauntlet Finale: Fleet complete -> apex-brawler-v2.html (3 stages) -> 3D Globe Command Deck
 */
(function () {
  "use strict";

  if (window.RFLCampaigns2Version === "1.9.3") return;
  window.RFLCampaigns2Version = "1.9.3";

  var navLockUntil = 0;
  var FINALE_KEY = "rfl_gauntlet_finale_v1";
  var FINALE_TOTAL_STAGES = 3;
  var FINALE_MATCHUPS = [
    { hero: "marcus", boss: "chrono-lock" },
    { hero: "wakan", boss: "magno-weaver" },
    { hero: "amina", boss: "apex-volt" }
  ];

  function getPrefix() {
    var p = (window.location.pathname || "").toLowerCase();
    return p.indexOf("/vanguard/") !== -1 ? "../" : "./";
  }

  function currentPath() {
    return (window.location.pathname || "").toLowerCase();
  }

  function handoffStorage() {
    try {
      var w = localStorage.getItem("rhodes_legacy_wallet");
      var s = localStorage.getItem("rfl_legacy_save_v1");
      if (w) sessionStorage.setItem("rfl_wallet_handoff", w);
      if (s) sessionStorage.setItem("rfl_save_handoff", s);
    } catch (_) {}
  }

  function readFinaleState() {
    try {
      var raw = sessionStorage.getItem(FINALE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return parsed && parsed.active ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function writeFinaleState(val) {
    try {
      if (!val) sessionStorage.removeItem(FINALE_KEY);
      else sessionStorage.setItem(FINALE_KEY, JSON.stringify(val));
    } catch (_) {}
  }

  function brawlerRouteForStage(stageNum) {
    var stage = Math.max(1, Math.min(FINALE_TOTAL_STAGES, Number(stageNum || 1)));
    var m = FINALE_MATCHUPS[stage - 1] || FINALE_MATCHUPS[0];
    return (
      getPrefix() +
      "apex-brawler-v2.html?hero=" +
      encodeURIComponent(m.hero) +
      "&boss=" +
      encodeURIComponent(m.boss) +
      "&gauntlet=1&stage=" +
      stage +
      "&total=" +
      FINALE_TOTAL_STAGES
    );
  }

  function routeForKey(key) {
    var prefix = getPrefix();
    if (key === "detroit") return prefix + "detroit-313.html?mode=campaign";
    if (key === "matrix") return prefix + "vanguard/index.html";
    if (key === "wakan") return prefix + "wakan-trench.html?autolaunch=1";
    if (key === "fleet") return prefix + "spacefleet.html?autolaunch=1";
    if (key === "brawler") return brawlerRouteForStage(1);
    return null;
  }

  function isAlreadyOnRoute(key) {
    var p = currentPath();
    if (key === "detroit") return p.indexOf("detroit-313.html") !== -1;
    if (key === "matrix") return p.indexOf("/vanguard/") !== -1;
    if (key === "wakan") return p.indexOf("wakan-trench.html") !== -1;
    if (key === "fleet") return p.indexOf("spacefleet.html") !== -1;
    if (key === "brawler") return p.indexOf("apex-brawler-v2.html") !== -1;
    return false;
  }

  function stopEmbeddedCampaignLoops(key) {
    try {
      if (key !== "wakan" && window.RFLWakanSub && typeof window.RFLWakanSub.stop === "function") {
        window.RFLWakanSub.stop();
      }
      if (key !== "fleet" && window.RFLSpaceFleet && typeof window.RFLSpaceFleet.stop === "function") {
        window.RFLSpaceFleet.stop();
      }
    } catch (_) {}
  }

  function navigateExact(key, ev) {
    var url = key === "brawler" ? brawlerRouteForStage(1) : routeForKey(key);
    if (!url) return false;

    if (ev) {
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      if (typeof ev.stopPropagation === "function") ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
    }

    if (key !== "brawler" && isAlreadyOnRoute(key)) return false;

    var now = Date.now();
    if (now < navLockUntil) return false;
    navLockUntil = now + 900;

    handoffStorage();
    stopEmbeddedCampaignLoops(key);

    if (key === "brawler") {
      writeFinaleState({
        active: true,
        stage: 1,
        totalStages: FINALE_TOTAL_STAGES,
        startedAt: Date.now()
      });
      window.location.assign(url);
      return false;
    }

    try {
      if (window.RFLBridge && typeof window.RFLBridge.navigateHubRoute === "function") {
        var bare =
          key === "detroit"
            ? "detroit-313.html?mode=campaign"
            : key === "matrix"
              ? "vanguard/index.html"
              : key === "wakan"
                ? "wakan-trench.html?autolaunch=1"
                : "spacefleet.html?autolaunch=1";
        window.RFLBridge.navigateHubRoute(bare);
        return false;
      }
    } catch (_) {}

    if (key === "matrix") {
      try {
        window.location.replace(url);
        return false;
      } catch (_) {}
    }
    window.location.assign(url);
    return false;
  }

  function clickButtonByLabels(labels) {
    if (typeof document === "undefined") return false;
    var nodes = Array.from(document.querySelectorAll("button, a, [role='button']"));
    for (var i = 0; i < nodes.length; i++) {
      var txt = (nodes[i].innerText || nodes[i].textContent || "").toUpperCase().replace(/\s+/g, " ").trim();
      for (var j = 0; j < labels.length; j++) {
        if (txt.indexOf(labels[j]) !== -1) {
          nodes[i].click();
          return true;
        }
      }
    }
    return false;
  }

  function startBrawlerFinale(stageNum) {
    var stage = Math.max(1, Math.min(FINALE_TOTAL_STAGES, Number(stageNum || 1)));
    writeFinaleState({
      active: true,
      stage: stage,
      totalStages: FINALE_TOTAL_STAGES,
      startedAt: Date.now()
    });
    stopEmbeddedCampaignLoops("brawler");
    handoffStorage();

    if (!isAlreadyOnRoute("brawler")) {
      var now = Date.now();
      if (now < navLockUntil) return true;
      navLockUntil = now + 900;
      window.location.assign(brawlerRouteForStage(stage));
      return true;
    }

    var portalBrawler = document.getElementById("portal-brawler");
    var brawlerCanvas = document.getElementById("brawlerCanvas");
    if (portalBrawler || (brawlerCanvas && brawlerCanvas.offsetParent !== null)) {
      var globe = document.getElementById("portal-globe3d");
      if (globe) globe.classList.add("hidden");
      if (portalBrawler) {
        portalBrawler.classList.remove("hidden");
        portalBrawler.style.display = "";
      }
      if (typeof window.switchPortal === "function") {
        try { window.switchPortal("brawler"); } catch (_) {}
      }
      return true;
    }

    if (clickButtonByLabels(["4. APEX BRAWLER", "APEX BRAWLER"])) return true;
    return false;
  }

  function returnToGlobeCommandDeck() {
    writeFinaleState(null);
    stopEmbeddedCampaignLoops("deck");

    if (window.RFLCampaigns && typeof window.RFLCampaigns.openCommandDeck === "function") {
      try {
        window.RFLCampaigns.openCommandDeck(null);
        return true;
      } catch (_) {}
    }

    if (clickButtonByLabels(["CONTROL DECK", "← DECK", "3D COMMAND DECK"])) return true;

    if (currentPath().indexOf("games.html") === -1) {
      handoffStorage();
      window.location.assign(getPrefix() + "Games.html");
      return true;
    }
    return false;
  }

  function handleFinaleStageComplete(reportedStage) {
    var cur = readFinaleState();
    if (!cur) return false;
    var completedStage = Math.max(cur.stage || 1, Number(reportedStage || cur.stage || 1));
    if (completedStage < FINALE_TOTAL_STAGES) {
      var nextStage = completedStage + 1;
      writeFinaleState({
        active: true,
        stage: nextStage,
        totalStages: FINALE_TOTAL_STAGES,
        startedAt: cur.startedAt || Date.now()
      });
      if (!isAlreadyOnRoute("brawler")) {
        window.location.assign(brawlerRouteForStage(nextStage));
      }
      return true;
    }
    return returnToGlobeCommandDeck();
  }

  function detectButtonRoute(target) {
    if (!target || target.nodeType !== 1 || !target.closest) return null;
    var el = target.closest(
      "button, a, [role='button'], [data-sector], [data-mode], [data-portal], [data-campaign]"
    );
    if (!el) return null;

    var sector = (el.getAttribute("data-sector") || "").toLowerCase().trim();
    var mode = (el.getAttribute("data-mode") || "").toLowerCase().trim();
    var portal = (el.getAttribute("data-portal") || "").toLowerCase().trim();
    var campaign = (el.getAttribute("data-campaign") || "").toLowerCase().trim();
    var id = (el.id || "").toLowerCase().trim();
    var txt = (el.innerText || el.textContent || "").toLowerCase().replace(/\s+/g, " ").trim();

    // 1. MARROW / MIRROR MATRIX (never let it hit spacefleet.html or detroit-313.html)
    if (
      sector === "matrix" ||
      mode === "matrix" ||
      portal === "matrix" ||
      campaign === "matrix" ||
      id === "btn-matrix" ||
      id === "marrowmatrixbtn" ||
      /marrow\s*matrix|mirror\s*matrix|merrow\s*matrix|unified\s*combat|resonance\s*hub/.test(txt)
    ) {
      return "matrix";
    }

    // 0. DETROIT '313 GRID -> standalone detroit-313.html?mode=campaign
    if (
      sector === "detroit" ||
      sector === "313" ||
      mode === "detroit" ||
      portal === "detroit" ||
      campaign === "detroit" ||
      id === "btn-detroit" ||
      id === "btn-313" ||
      /1\.\s*detroit|detroit\s*['’]?\s*313|313\s*grid|woodward/.test(txt)
    ) {
      return "detroit";
    }

    // 2. WAKAN SUB -> standalone wakan-trench.html?autolaunch=1
    if (
      sector === "wakan" ||
      mode === "wakan" ||
      portal === "wakan" ||
      campaign === "wakan" ||
      id === "btn-wakan" ||
      /2\.\s*wakan|wakan\s*sub|wakanda\s*sub|wakan\s*trench|trench\s*sub|abyssal\s*drill/.test(txt)
    ) {
      return "wakan";
    }

    // 3. FLEET -> standalone spacefleet.html?autolaunch=1
    if (
      sector === "fleet" ||
      mode === "fleet" ||
      portal === "fleet" ||
      campaign === "fleet" ||
      id === "btn-fleet" ||
      txt === "3. fleet" ||
      txt === "fleet" ||
      /space\s*fleet|starfleet|orbital\s*relay/.test(txt)
    ) {
      return "fleet";
    }

    // 4. APEX BRAWLER -> standalone apex-brawler-v2.html
    if (
      sector === "brawler" ||
      sector === "apex" ||
      mode === "brawler" ||
      portal === "brawler" ||
      campaign === "brawler" ||
      id === "btn-brawler" ||
      /4\.\s*apex\s*brawler|apex\s*brawler/.test(txt)
    ) {
      return "brawler";
    }

    return null;
  }

  function scrubButtons(root) {
    var scope = root && root.querySelectorAll ? root : document;
    if (root && root.nodeType === 1) {
      applyButtonGuard(root);
    }
    var nodes = scope.querySelectorAll(
      "button, a, [role='button'], [data-sector], [data-mode], [data-portal], [data-campaign]"
    );
    for (var i = 0; i < nodes.length; i++) {
      applyButtonGuard(nodes[i]);
    }
  }

  function applyButtonGuard(el) {
    var key = detectButtonRoute(el);
    if (!key) return;
    if (el.hasAttribute("onclick")) el.removeAttribute("onclick");
    if (el.tagName === "A") el.setAttribute("href", routeForKey(key));
    if (!el.dataset.rflCampaigns2V193) {
      el.dataset.rflCampaigns2V193 = key;
      el.addEventListener(
        "click",
        function (ev) {
          return navigateExact(key, ev);
        },
        true
      );
    }
  }

  // Guard host switchPortal so 'matrix' stays locked and 'detroit'/'wakan'/'fleet' use standalone builds
  ["switchPortal", "openPortal", "selectHubTab"].forEach(function (fnName) {
    var orig = window[fnName];
    if (typeof orig === "function" && !orig._rflV193) {
      var wrapped = function (target) {
        var t = String(target || "").toLowerCase().trim();
        if (t === "detroit" || t === "313" || t === "detroit-313") {
          if (!isAlreadyOnRoute("detroit")) return navigateExact("detroit", null);
          return false;
        }
        if (t === "matrix" || t === "marrow-matrix" || t === "mirror-matrix") {
          if (!isAlreadyOnRoute("matrix")) return navigateExact("matrix", null);
          return false;
        }
        if (t === "wakan" || t === "wakan-sub" || t === "wakan-trench") {
          if (!isAlreadyOnRoute("wakan")) return navigateExact("wakan", null);
          return false;
        }
        if (t === "fleet" || t === "spacefleet" || t === "space-fleet") {
          if (!isAlreadyOnRoute("fleet")) return navigateExact("fleet", null);
          return false;
        }
        return orig.apply(this, arguments);
      };
      wrapped._rflV193 = true;
      window[fnName] = wrapped;
    }
  });

  // Neutralize RFLCampaigns fallback to space when autoStartBrawler is false
  if (window.RFLCampaigns && !window.RFLCampaigns._rflV193) {
    var origOpen = window.RFLCampaigns.openMarrowMatrixOrBrawler;
    window.RFLCampaigns.openMarrowMatrixOrBrawler = function (ev, autoStartBrawler) {
      if (!autoStartBrawler) return navigateExact("matrix", ev);
      return typeof origOpen === "function" ? origOpen.call(this, ev, true) : true;
    };
    window.RFLCampaigns._rflV193 = true;
  }

  document.addEventListener(
    "click",
    function (ev) {
      var key = detectButtonRoute(ev.target);
      if (!key) return;
      if (key !== "brawler" && isAlreadyOnRoute(key)) return;
      navigateExact(key, ev);
    },
    true
  );

  // Bubble-phase finale & sector handoff listener
  window.addEventListener("message", function (ev) {
    var data = ev && ev.data;
    if (!data || typeof data !== "object") return;
    if (data.type === "RFL_LAUNCH_DETROIT" || (data.type === "RFL_START_SECTOR" && data.sector === "detroit")) {
      navigateExact("detroit", null);
    } else if (data.type === "RFL_FLEET_COMPLETE" || data.nextSector === "brawler") {
      startBrawlerFinale(1);
    } else if (data.type === "RFL_BRAWLER_STAGE_COMPLETE") {
      handleFinaleStageComplete(data.stage);
    } else if (data.type === "RFL_BRAWLER_FINALE_COMPLETE") {
      returnToGlobeCommandDeck();
    }
  }, false);

  function checkQueryFinaleResume() {
    try {
      var params = new URLSearchParams(window.location.search || "");
      var gaun = (params.get("gauntlet") || "").toLowerCase().trim();
      var sec = (params.get("sector") || "").toLowerCase().trim();
      if (gaun === "brawler" || sec === "brawler" || sec === "apex") {
        startBrawlerFinale(1);
      } else if (sec === "detroit" || sec === "313") {
        navigateExact("detroit", null);
      }
    } catch (_) {}
  }

  function init() {
    scrubButtons(document);
    checkQueryFinaleResume();
    if (typeof MutationObserver !== "undefined" && document.body) {
      var obs = new MutationObserver(function (mutations) {
        for (var i = 0; i < mutations.length; i++) {
          var added = mutations[i].addedNodes;
          for (var j = 0; j < added.length; j++) {
            if (added[j].nodeType === 1) scrubButtons(added[j]);
          }
        }
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.RFLCampaigns2 = Object.assign({}, window.RFLCampaigns2 || {}, {
    version: "1.9.3",
    goDetroit: function (ev) { return navigateExact("detroit", ev); },
    goMatrix: function (ev) { return navigateExact("matrix", ev); },
    goWakan: function (ev) { return navigateExact("wakan", ev); },
    goFleet: function (ev) { return navigateExact("fleet", ev); },
    goBrawler: function (ev) { return navigateExact("brawler", ev); },
    startBrawlerFinale: startBrawlerFinale,
    completeBrawlerStage: handleFinaleStageComplete,
    returnToGlobeCommandDeck: returnToGlobeCommandDeck,
    getFinaleState: readFinaleState
  });

  // Standalone Apex Brawler v2 override (does not touch Matrix, Detroit, Wakan, or Fleet)
  document.addEventListener(
    "click",
    function (ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest("button, a, [role='button']") : null;
      if (!el) return;
      var txt = (el.innerText || el.textContent || "").toLowerCase().replace(/\s+/g, " ").trim();
      var id = (el.id || "").toLowerCase();
      if (
        id === "btn-brawler" ||
        /4\.\s*apex\s*brawler|apex\s*brawler|2d\s*brawler/.test(txt)
      ) {
        ev.preventDefault();
        ev.stopPropagation();
        ev.stopImmediatePropagation();
        handoffStorage();
        writeFinaleState({
          active: true,
          stage: 1,
          totalStages: FINALE_TOTAL_STAGES,
          startedAt: Date.now()
        });
        window.location.assign(brawlerRouteForStage(1));
      }
    },
    true
  );
})();
