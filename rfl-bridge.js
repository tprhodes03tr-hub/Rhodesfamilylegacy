(function initRFLBridge() {
  "use strict";

  const SHARED_WALLET_KEY = "rfl_legacy_save_v1";
  const LEGACY_WALLET_KEY = "rhodes_legacy_wallet";

  function getRootPrefix() {
    const pathLower = window.location.pathname.toLowerCase();
    const inSubfolder =
      pathLower.indexOf("/vanguard/") !== -1 || pathLower.endsWith("/vanguard");
    return inSubfolder ? "../" : "./";
  }

  function syncBridgeWallet() {
    try {
      const rawSave = localStorage.getItem(SHARED_WALLET_KEY);
      const state = rawSave ? JSON.parse(rawSave) : null;
      if (!state) return;

      const rawWallet = localStorage.getItem(LEGACY_WALLET_KEY);
      const wallet = rawWallet ? JSON.parse(rawWallet) : {};
      if (typeof state.points === "number") wallet.legacyScore = state.points;
      if (typeof state.hubPoints === "number") wallet.hubPoints = state.hubPoints;
      if (typeof state.larimarOre === "number") wallet.larimarOre = state.larimarOre;
      wallet.updatedAt = Date.now();
      localStorage.setItem(LEGACY_WALLET_KEY, JSON.stringify(wallet));
    } catch (e) {}
  }

  function navigateHubRoute(routeKey) {
    if (typeof window.persistPrefs === "function") {
      try { window.persistPrefs(); } catch (e) {}
    }
    if (typeof window.syncUnifiedWallet === "function") {
      try { window.syncUnifiedWallet(0, null, 0); } catch (e) {}
    } else {
      syncBridgeWallet();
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
        window.parent.postMessage({
          source: "rfl-bridge",
          type: "NAVIGATE_HUB",
          route: routeKey,
          view: cfg.view,
          url: cfg.url
        }, "*");
        return;
      } catch (e) {}
    }

    window.location.href = cfg.url;
  }

  window.navigateHubRoute = navigateHubRoute;
  window.RFLBridge = {
    version: "1.2.0",
    getRootPrefix: getRootPrefix,
    navigate: navigateHubRoute,
    syncWallet: syncBridgeWallet
  };
})();
