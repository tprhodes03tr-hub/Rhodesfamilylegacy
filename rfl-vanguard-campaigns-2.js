/**
 * rfl-vanguard-campaigns-2.js (v1.0 - Modular Hub & Portal Extension)
 * Keeps rfl-vanguard-campaigns.js (v3.42) locked while handling new hub/portal extensions.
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
      if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
    }
    const target = getRootPrefix() + "vanguard/index.html";
    if (window.RFLBridge && typeof window.RFLBridge.navigateHubRoute === "function") {
      window.RFLBridge.navigateHubRoute(target);
    } else {
      window.location.href = target;
    }
    return true;
  }

  window.RFLCampaigns2 = {
    version: "1.0",
    goToVanguardUnifiedHub: goToVanguardUnifiedHub
  };
})();
