/**
 * rfl-vanguard-campaigns-2.js (v1.1 - Modular Hub & Portal Extension)
 * Keeps rfl-vanguard-campaigns.js (v3.42) locked while handling new hub/portal extensions
 * and overriding the Marrow Matrix portal button to launch the Vanguard Unified Combat Portal.
 */
(function initRFLVanguardCampaigns2() {
  "use strict";

  if (window.RFLCampaigns2Loaded) return;
  window.RFLCampaigns2Loaded = true;

  function getRootPrefix() {
    if (window.RFLBridge && typeof window.RFLBridge.getRootPrefix === "function") {
      return window.RFLBridge.getRootPrefix();
    }
    const p = ((window.location && window.location.pathname) || "").toLowerCase();
    return p.indexOf("/vanguard/") !== -1 || p.endsWith("/vanguard") ? "../" : "./";
  }

  function goToVanguardUnifiedHub(ev) {
    if (ev) {
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      if (typeof ev.stopPropagation === "function") ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
    }
    const target = getRootPrefix() + "vanguard/index.html";
    if (window.RFLBridge && typeof window.RFLBridge.navigateHubRoute === "function") {
      window.RFLBridge.navigateHubRoute(target);
    } else {
      window.location.href = target;
    }
    return false;
  }

  // Match the Marrow Matrix -> Vanguard Portal button without needing to edit v3.42
  function isMarrowPortalTrigger(el) {
    if (!el || el.nodeType !== 1) return false;
    const btn = el.closest("button, a, [role='button'], .portal-btn, .nexus-btn, .matrix-btn");
    if (!btn) return false;

    const id = (btn.id || "").toLowerCase();
    const cls = (typeof btn.className === "string" ? btn.className : "").toLowerCase();
    const txt = (btn.textContent || "").toLowerCase().replace(/\s+/g, " ").trim();
    const onclickAttr = (btn.getAttribute("onclick") || "").toLowerCase();
    const dataTarget = (btn.getAttribute("data-target") || btn.getAttribute("data-portal") || btn.getAttribute("href") || "").toLowerCase();

    // Only intercept when we are on the Marrow Matrix page or inside a Matrix hub container
    const path = ((window.location && window.location.pathname) || "").toLowerCase();
    const onMarrowMatrix =
      path.indexOf("marrow") !== -1 ||
      Boolean(btn.closest("#marrow-matrix, .marrow-matrix, [data-hub='marrow'], #marrowHub"));

    if (!onMarrowMatrix) return false;

    // Match explicit Vanguard / Combat Portal buttons or buttons hijacked by the Starfleet shooter
    const targetsVanguardOrShooter =
      id.indexOf("vanguard") !== -1 ||
      id.indexOf("unified") !== -1 ||
      id.indexOf("combat-portal") !== -1 ||
      cls.indexOf("vanguard") !== -1 ||
      txt.indexOf("vanguard") !== -1 ||
      txt.indexOf("unified combat") !== -1 ||
      txt.indexOf("combat portal") !== -1 ||
      onclickAttr.indexOf("starfleet") !== -1 ||
      onclickAttr.indexOf("space") !== -1 ||
      onclickAttr.indexOf("vanguard") !== -1 ||
      dataTarget.indexOf("vanguard") !== -1 ||
      dataTarget.indexOf("starfleet") !== -1;

    // Avoid hijacking unrelated buttons like "Back to Command Deck", "Close", or "Books"
    const isExcluded =
      txt.indexOf("command deck") !== -1 ||
      txt.indexOf("3d globe") !== -1 ||
      txt.indexOf("home") !== -1 ||
      txt.indexOf("close") !== -1 ||
      txt.indexOf("back") !== -1;

    return targetsVanguardOrShooter && !isExcluded;
  }

  function scrubHijackedAttributes(root) {
    const scope = root && root.querySelectorAll ? root : document;
    const candidates = scope.querySelectorAll("button, a, [role='button']");
    candidates.forEach(function (btn) {
      if (isMarrowPortalTrigger(btn)) {
        if (btn.hasAttribute("onclick")) {
          btn.removeAttribute("onclick");
        }
        if (btn.tagName === "A") {
          btn.setAttribute("href", getRootPrefix() + "vanguard/index.html");
        }
        btn.dataset.rflVanguardBound = "1";
      }
    });
  }

  // 1. Capture-phase click interceptor fires BEFORE v3.42 bubble listeners or inline handlers
  document.addEventListener(
    "click",
    function (ev) {
      if (isMarrowPortalTrigger(ev.target)) {
        goToVanguardUnifiedHub(ev);
      }
    },
    true
  );

  // 2. Clean up inline onclick/href attributes on load and whenever v3.42 dynamically injects buttons
  function bindObserver() {
    scrubHijackedAttributes(document);
    if (typeof MutationObserver !== "undefined" && document.body) {
      const observer = new MutationObserver(function (mutations) {
        for (let i = 0; i < mutations.length; i++) {
          const added = mutations[i].addedNodes;
          for (let j = 0; j < added.length; j++) {
            if (added[j].nodeType === 1) {
              scrubHijackedAttributes(added[j]);
            }
          }
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindObserver);
  } else {
    bindObserver();
  }

  window.RFLCampaigns2 = {
    version: "1.1",
    goToVanguardUnifiedHub: goToVanguardUnifiedHub,
    rebindMatrixButtons: scrubHijackedAttributes
  };
})();
