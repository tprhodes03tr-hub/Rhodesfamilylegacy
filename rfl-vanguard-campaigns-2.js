/**
 * rfl-vanguard-campaigns-2.js (v1.9.5 - Fixed Matrix + Built-In 3-Ship Fleet + Standalone Apex Brawler v2)
 *   1. MARROW MATRIX   -> ./vanguard/index.html (locked)
 *   2. 2. WAKAN SUB    -> ./wakan-trench.html?autolaunch=1 (preserved)
 *   3. 3. FLEET        -> Built-in Games.html 3-ship Orbital Relay SOS Defense (NO spacefleet.html redirect)
 *   4. 4. APEX BRAWLER -> ./apex-brawler-v2.html (new standalone big-screen brawler)
 */
(function () {
  "use strict";

  if (window.RFLCampaigns2Version === "1.9.5") return;
  window.RFLCampaigns2Version = "1.9.5";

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

  function isAlreadyOnRoute(key) {
    var p = currentPath();
    if (key === "matrix") return /\/vanguard\/(?:index\.html)?$/.test(p);
    if (key === "wakan") return p.indexOf("wakan-trench.html") !== -1;
    if (key === "brawler") return p.indexOf("apex-brawler-v2.html") !== -1;
    return false;
  }

  function navigateExact(key, ev) {
    var url = null;
    if (key === "matrix") url = getPrefix() + "vanguard/index.html";
    else if (key === "wakan") url = getPrefix() + "wakan-trench.html?autolaunch=1";
    else if (key === "brawler") url = brawlerRouteForStage(1);
    else return false; // Never redirect "fleet" away from Games.html's built-in 3-ship portal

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

    if (key === "brawler") {
      try {
        sessionStorage.setItem(
          FINALE_KEY,
          JSON.stringify({ active: true, stage: 1, totalStages: FINALE_TOTAL_STAGES, startedAt: Date.now() })
        );
      } catch (_) {}
    }

    window.location.assign(url);
    return true;
  }

  function findCandidateElement(target) {
    if (!target || target.nodeType !== 1 || !target.closest) return null;
    return target.closest(
      "button, a, [role='button'], [data-sector], [data-mode], [data-portal], [data-campaign]"
    );
  }

  function isExplicitMatrixButton(el) {
    if (!el) return false;
    var id = (el.id || "").toLowerCase().trim();
    var sector = (el.getAttribute("data-sector") || "").toLowerCase().trim();
    var txt = (el.innerText || el.textContent || "").toLowerCase().replace(/\s+/g, " ").trim();
    return (
      id === "btn-matrix" ||
      id === "marrowmatrixbtn" ||
      sector === "matrix" ||
      /\b(marrow|mirror|merrow)\s*matrix\b/.test(txt)
    );
  }

  function detectButtonRoute(target) {
    var el = findCandidateElement(target);
    if (!el) return null;

    var id = (el.id || "").toLowerCase().trim();
    var sector = (el.getAttribute("data-sector") || "").toLowerCase().trim();
    var txt = (el.innerText || el.textContent || "").toLowerCase().replace(/\s+/g, " ").trim();

    // 1. MARROW / MIRROR MATRIX -> defer if already wired by host/v1 campaigns unless unguarded
    if (isExplicitMatrixButton(el)) {
      if (el.getAttribute("data-matrix-wired") === "1" || el.getAttribute("data-rfl-matrix-locked") === "1") {
        return null;
      }
      return "matrix";
    }

    // 2. WAKAN SUB -> standalone wakan-trench.html
    if (
      id === "btn-wakan" ||
      sector === "wakan" ||
      /2\.\s*wakan|wakan\s*sub|wakan\s*trench/.test(txt)
    ) {
      return "wakan";
    }

    // 3. APEX BRAWLER -> standalone apex-brawler-v2.html
    if (
      id === "btn-brawler" ||
      sector === "brawler" ||
      sector === "apex" ||
      /4\.\s*apex\s*brawler|apex\s*brawler/.test(txt)
    ) {
      return "brawler";
    }

    // Note: "3. FLEET" is intentionally NOT intercepted so Games.html's 3-ship portal runs!
    return null;
  }

  function scrubMatrixAndBrawler(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var nodes = scope.querySelectorAll("button, a, [role='button'], [data-sector]");
    var matrixUrl = getPrefix() + "vanguard/index.html";
    var brawlerUrl = brawlerRouteForStage(1);

    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (isExplicitMatrixButton(node)) {
        if (node.tagName === "A") node.setAttribute("href", matrixUrl);
        if (node.getAttribute("onclick") && node.getAttribute("data-matrix-wired") !== "1") {
          node.removeAttribute("onclick");
        }
      } else {
        var key = detectButtonRoute(node);
        if (key === "brawler") {
          node.removeAttribute("onclick");
          if (node.tagName === "A") node.setAttribute("href", brawlerUrl);
        }
      }
    }
  }

  function installObserver() {
    if (typeof MutationObserver === "undefined" || !document.documentElement) return;
    var timer = null;
    var observer = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        if (mutations[i].addedNodes && mutations[i].addedNodes.length > 0) {
          clearTimeout(timer);
          timer = setTimeout(function () {
            scrubMatrixAndBrawler(document);
          }, 80);
          break;
        }
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  document.addEventListener(
    "click",
    function (ev) {
      var el = findCandidateElement(ev.target);
      var key = detectButtonRoute(el);
      if (!key) return;

      // If rfl-vanguard-campaigns.js has an explicit Matrix rewire helper, let it handle Matrix first
      if (key === "matrix" && window.RFLCampaigns && typeof window.RFLCampaigns.rewireMatrixButtonElement === "function") {
        try {
          window.RFLCampaigns.rewireMatrixButtonElement(el);
          el.setAttribute("data-matrix-wired", "1");
          return;
        } catch (_) {}
      }

      navigateExact(key, ev);
    },
    true
  );

  window.addEventListener(
    "message",
    function (ev) {
      if (ev.origin && ev.origin !== window.location.origin && ev.origin !== "null") return;
      var data = ev && ev.data;
      if (!data || typeof data !== "object") return;
      if (data.type === "RFL_FLEET_COMPLETE" || data.nextSector === "brawler") {
        navigateExact("brawler", null);
      } else if (data.type === "RFL_BRAWLER_FINALE_COMPLETE") {
        window.location.assign(getPrefix() + "Games.html");
      }
    },
    false
  );

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      scrubMatrixAndBrawler(document);
      installObserver();
    });
  } else {
    scrubMatrixAndBrawler(document);
    installObserver();
  }

  window.RFLCampaigns2 = {
    version: "1.9.5",
    goMatrix: function (ev) { return navigateExact("matrix", ev); },
    goWakan: function (ev) { return navigateExact("wakan", ev); },
    goBrawler: function (ev) { return navigateExact("brawler", ev); },
    rescanMatrix: function () { scrubMatrixAndBrawler(document); }
  };
})();
