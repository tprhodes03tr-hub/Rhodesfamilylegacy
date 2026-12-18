/**
 * rfl-vanguard-campaigns-2.js (v1.7 - Hard Matrix Lock to vanguard/index.html)
 * Keeps Games.html and rfl-bridge.js untouched.
 * Locks MARROW / MIRROR MATRIX away from Orion Edge / old space shooter.
 */
(function () {
  "use strict";

  if (window.RFLCampaigns2Version === "1.7") return;
  window.RFLCampaigns2Version = "1.7";

  var navLockUntil = 0;

  function getPrefix() {
    var p = (window.location.pathname || "").toLowerCase();
    return p.indexOf("/vanguard/") !== -1 ? "../" : "./";
  }

  function currentPath() {
    return (window.location.pathname || "").toLowerCase();
  }

  function matrixUrl() {
    return getPrefix() + "vanguard/index.html";
  }

  function handoffStorage() {
    try {
      var w = localStorage.getItem("rhodes_legacy_wallet");
      var s = localStorage.getItem("rfl_legacy_save_v1");
      if (w) sessionStorage.setItem("rfl_wallet_handoff", w);
      if (s) sessionStorage.setItem("rfl_save_handoff", s);
    } catch (_) {}
  }

  function forceMatrixNav(ev) {
    if (ev) {
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      if (typeof ev.stopPropagation === "function") ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
    }
    if (currentPath().indexOf("/vanguard/") !== -1) return false;
    var now = Date.now();
    if (now < navLockUntil) return false;
    navLockUntil = now + 1500;
    handoffStorage();
    var target = matrixUrl();
    try {
      window.location.replace(target);
    } catch (_) {
      window.location.href = target;
    }
    return false;
  }

  function isMatrixEl(target) {
    if (!target || target.nodeType !== 1 || !target.closest) return false;
    var el = target.closest("button, a, [role='button'], [data-sector], [data-mode], [data-portal]");
    if (!el) return false;
    var sector = (el.getAttribute("data-sector") || "").toLowerCase().trim();
    var mode = (el.getAttribute("data-mode") || "").toLowerCase().trim();
    var portal = (el.getAttribute("data-portal") || "").toLowerCase().trim();
    var id = (el.id || "").toLowerCase().trim();
    var txt = (el.innerText || el.textContent || "").toLowerCase().replace(/\s+/g, " ").trim();
    if (/space\s*fleet|starfleet|wakan|detroit|orion/.test(txt)) return false;
    return (
      sector === "matrix" ||
      mode === "matrix" ||
      portal === "matrix" ||
      id === "btn-matrix" ||
      id === "marrowmatrixbtn" ||
      /marrow\s*matrix|mirror\s*matrix|merrow\s*matrix/.test(txt)
    );
  }

  function scrubMatrixButtons(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var nodes = scope.querySelectorAll("button, a, [role='button'], [data-sector], [data-mode], [data-portal]");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!isMatrixEl(el)) continue;
      if (el.hasAttribute("onclick")) el.removeAttribute("onclick");
      el.onclick = forceMatrixNav;
      if (el.tagName === "A") el.setAttribute("href", matrixUrl());
      if (!el.dataset.rflMatrixV17) {
        el.dataset.rflMatrixV17 = "1";
        el.addEventListener("click", forceMatrixNav, true);
        el.addEventListener("pointerdown", function (ev) {
          if (ev.button === 0 || ev.pointerType === "touch") {
            ev.stopPropagation();
          }
        }, true);
      }
    }
  }

  // Block switchPortal / openPortal from routing matrix to space/orion
  ["switchPortal", "openPortal", "selectHubTab"].forEach(function (fnName) {
    var orig = window[fnName];
    if (typeof orig === "function" && !orig._rflMatrixV17) {
      var wrapped = function (target) {
        var t = String(target || "").toLowerCase().trim();
        if (t === "matrix" || t === "marrow-matrix" || t === "mirror-matrix" || t === "orion") {
          return forceMatrixNav(null);
        }
        return orig.apply(this, arguments);
      };
      wrapped._rflMatrixV17 = true;
      window[fnName] = wrapped;
    }
  });

  // Neutralize RFLCampaigns.openMarrowMatrixOrBrawler(..., false) fallback to space
  if (window.RFLCampaigns && !window.RFLCampaigns._rflMatrixV17) {
    var origOpen = window.RFLCampaigns.openMarrowMatrixOrBrawler;
    window.RFLCampaigns.openMarrowMatrixOrBrawler = function (ev, autoStartBrawler) {
      if (!autoStartBrawler) return forceMatrixNav(ev);
      return typeof origOpen === "function" ? origOpen.call(this, ev, true) : true;
    };
    window.RFLCampaigns._rflMatrixV17 = true;
  }

  document.addEventListener("click", function (ev) {
    if (isMatrixEl(ev.target)) {
      forceMatrixNav(ev);
    }
  }, true);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { scrubMatrixButtons(document); });
  } else {
    scrubMatrixButtons(document);
  }

  if (typeof MutationObserver !== "undefined" && document.body) {
    var obs = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i++) {
        var added = mutations[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          if (added[j].nodeType === 1) scrubMatrixButtons(added[j]);
        }
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  window.RFLCampaigns2 = Object.assign({}, window.RFLCampaigns2 || {}, {
    version: "1.7",
    goMatrix: forceMatrixNav
  });
})();
