/**
 * rfl-vanguard-campaigns-2.js (v1.8 - Matrix-Safe Wakan & Fleet Router)
 * Keeps rfl-vanguard-campaigns.js, Games.html, and rfl-bridge.js untouched.
 *   1. MARROW MATRIX -> vanguard/index.html (preserved)
 *   2. 2. WAKAN SUB  -> wakan-trench.html?autolaunch=1
 *   3. 3. FLEET      -> spacefleet.html?autolaunch=1
 */
(function () {
  "use strict";

  if (window.RFLCampaigns2Version === "1.8") return;
  window.RFLCampaigns2Version = "1.8";

  var navLockUntil = 0;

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

  function routeForKey(key) {
    var prefix = getPrefix();
    if (key === "matrix") return prefix + "vanguard/index.html";
    if (key === "wakan") return prefix + "wakan-trench.html?autolaunch=1";
    if (key === "fleet") return prefix + "spacefleet.html?autolaunch=1";
    return null;
  }

  function isAlreadyOnRoute(key) {
    var p = currentPath();
    if (key === "matrix") return p.indexOf("/vanguard/") !== -1;
    if (key === "wakan") return p.indexOf("wakan-trench.html") !== -1;
    if (key === "fleet") return p.indexOf("spacefleet.html") !== -1;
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
    var url = routeForKey(key);
    if (!url) return false;

    if (ev) {
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      if (typeof ev.stopPropagation === "function") ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
    }

    if (isAlreadyOnRoute(key)) return false;

    var now = Date.now();
    if (now < navLockUntil) return false;
    navLockUntil = now + 900;

    handoffStorage();
    stopEmbeddedCampaignLoops(key);

    try {
      if (window.RFLBridge && typeof window.RFLBridge.navigateHubRoute === "function") {
        var bare =
          key === "matrix"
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

    // 1. MARROW / MIRROR MATRIX (never let it hit spacefleet.html)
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
    if (!el.dataset.rflCampaigns2V18) {
      el.dataset.rflCampaigns2V18 = key;
      el.addEventListener(
        "click",
        function (ev) {
          return navigateExact(key, ev);
        },
        true
      );
    }
  }

  // Guard host switchPortal so 'matrix' stays locked and 'wakan'/'fleet' use standalone builds
  ["switchPortal", "openPortal", "selectHubTab"].forEach(function (fnName) {
    var orig = window[fnName];
    if (typeof orig === "function" && !orig._rflV18) {
      var wrapped = function (target) {
        var t = String(target || "").toLowerCase().trim();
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
      wrapped._rflV18 = true;
      window[fnName] = wrapped;
    }
  });

  // Also neutralize RFLCampaigns fallback to space when autoStartBrawler is false
  if (window.RFLCampaigns && !window.RFLCampaigns._rflV18) {
    var origOpen = window.RFLCampaigns.openMarrowMatrixOrBrawler;
    window.RFLCampaigns.openMarrowMatrixOrBrawler = function (ev, autoStartBrawler) {
      if (!autoStartBrawler) return navigateExact("matrix", ev);
      return typeof origOpen === "function" ? origOpen.call(this, ev, true) : true;
    };
    window.RFLCampaigns._rflV18 = true;
  }

  document.addEventListener(
    "click",
    function (ev) {
      var key = detectButtonRoute(ev.target);
      if (!key || isAlreadyOnRoute(key)) return;
      navigateExact(key, ev);
    },
    true
  );

  function init() {
    scrubButtons(document);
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
    version: "1.8",
    goMatrix: function (ev) { return navigateExact("matrix", ev); },
    goWakan: function (ev) { return navigateExact("wakan", ev); },
    goFleet: function (ev) { return navigateExact("fleet", ev); }
  });
})();
