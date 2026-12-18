/**
 * rfl-vanguard-campaigns-2.js (v1.6 - Hard-Isolated 3-Button Router)
 * Keeps Games.html and rfl-bridge.js untouched.
 *   1. MARROW MATRIX -> vanguard/index.html
 *   2. 2. WAKAN SUB  -> wakan-trench.html
 *   3. 3. FLEET      -> spacefleet.html?autolaunch=1
 */
(function () {
  "use strict";

  if (window.RFLCampaigns2Version === "1.6") return;
  window.RFLCampaigns2Version = "1.6";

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

  function navigateExact(url, ev) {
    if (ev) {
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      if (typeof ev.stopPropagation === "function") ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
    }
    var now = Date.now();
    if (now < navLockUntil) return false;
    navLockUntil = now + 900;
    handoffStorage();
    window.location.assign(url);
    return false;
  }

  function routeForKey(key) {
    var prefix = getPrefix();
    if (key === "matrix") return prefix + "vanguard/index.html";
    if (key === "wakan") return prefix + "wakan-trench.html";
    if (key === "fleet") return prefix + "spacefleet.html?autolaunch=1";
    return null;
  }

  function detectButtonRoute(target) {
    if (!target || target.nodeType !== 1 || !target.closest) return null;
    var el = target.closest("button, a, [role='button'], [data-sector], [data-mode], [data-portal]");
    if (!el) return null;

    var sector = (el.getAttribute("data-sector") || "").toLowerCase().trim();
    var mode = (el.getAttribute("data-mode") || "").toLowerCase().trim();
    var portal = (el.getAttribute("data-portal") || "").toLowerCase().trim();
    var id = (el.id || "").toLowerCase().trim();
    var txt = (el.innerText || el.textContent || "").toLowerCase().replace(/\s+/g, " ").trim();

    // 1. MARROW / MIRROR MATRIX (never let it hit spacefleet.html)
    if (
      sector === "matrix" ||
      mode === "matrix" ||
      portal === "matrix" ||
      id === "btn-matrix" ||
      id === "marrowmatrixbtn" ||
      /marrow\s*matrix|mirror\s*matrix|merrow\s*matrix/.test(txt)
    ) {
      return "matrix";
    }

    // 2. WAKAN SUB (strictly wakan-trench.html)
    if (
      sector === "wakan" ||
      mode === "wakan" ||
      id === "btn-wakan" ||
      /2\.\s*wakan|wakan\s*sub|wakanda\s*sub|wakan\s*trench/.test(txt)
    ) {
      return "wakan";
    }

    // 3. FLEET (strictly spacefleet.html?autolaunch=1)
    if (
      sector === "fleet" ||
      mode === "fleet" ||
      id === "btn-fleet" ||
      txt === "3. fleet" ||
      txt === "fleet" ||
      /space\s*fleet|starfleet/.test(txt)
    ) {
      return "fleet";
    }

    return null;
  }

  function isAlreadyOnRoute(key) {
    var p = currentPath();
    if (key === "matrix") return p.indexOf("/vanguard/") !== -1;
    if (key === "wakan") return p.indexOf("wakan-trench.html") !== -1;
    if (key === "fleet") return p.indexOf("spacefleet.html") !== -1;
    return false;
  }

  function stripInlineHandlers() {
    if (!document.querySelectorAll) return;
    var nodes = document.querySelectorAll("button, a, [role='button'], [data-sector], [data-mode], [data-portal]");
    for (var i = 0; i < nodes.length; i++) {
      var key = detectButtonRoute(nodes[i]);
      if (!key) continue;
      if (nodes[i].hasAttribute("onclick")) nodes[i].removeAttribute("onclick");
      if (nodes[i].tagName === "A") nodes[i].setAttribute("href", routeForKey(key));
    }
  }

  // Guard host switchPortal so 'matrix' cannot be redirected to 'space'
  var origSwitchPortal = window.switchPortal;
  if (typeof origSwitchPortal === "function" && !origSwitchPortal._rflV16) {
    window.switchPortal = function (target) {
      var t = String(target || "").toLowerCase().trim();
      if (t === "matrix" || t === "marrow-matrix" || t === "mirror-matrix") {
        if (!isAlreadyOnRoute("matrix")) return navigateExact(routeForKey("matrix"), null);
        return false;
      }
      return origSwitchPortal.apply(this, arguments);
    };
    window.switchPortal._rflV16 = true;
  }

  document.addEventListener(
    "click",
    function (ev) {
      var key = detectButtonRoute(ev.target);
      if (!key || isAlreadyOnRoute(key)) return;
      navigateExact(routeForKey(key), ev);
    },
    true
  );

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", stripInlineHandlers);
  } else {
    stripInlineHandlers();
  }

  window.RFLCampaigns2 = {
    version: "1.6",
    goMatrix: function (ev) { return navigateExact(routeForKey("matrix"), ev); },
    goWakan: function (ev) { return navigateExact(routeForKey("wakan"), ev); },
    goFleet: function (ev) { return navigateExact(routeForKey("fleet"), ev); }
  };
})();
