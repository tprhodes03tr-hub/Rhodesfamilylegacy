/* Rhodes Family Legacy — Universal Portal & Wallet Bridge (rfl-bridge.js) */
(function () {
  const WALLET_KEY = 'rhodes_legacy_wallet';
  const SAVE_KEY = 'rfl_legacy_save_v1';

  const PORTALS = {
    home: 'index.html',
    commandDeck: 'command-deck.html',
    unifiedPortal: 'vanguard.html',
    marrowMatrix: 'marrow-matrix.html',
    brawlerAlpha: 'isaac.html',
    brawlerPrime: 'brawler.html'
  };

  window.RFLBridge = {
    portals: PORTALS,

    getWallet() {
      try {
        return JSON.parse(localStorage.getItem(WALLET_KEY)) || { points: 0 };
      } catch (e) {
        return { points: 0 };
      }
    },

    addPoints(amount) {
      const wallet = this.getWallet();
      wallet.points = (Number(wallet.points) || 0) + Number(amount || 0);
      localStorage.setItem(WALLET_KEY, JSON.stringify(wallet));
      window.dispatchEvent(new CustomEvent('rfl:wallet-updated', { detail: wallet }));
      return wallet.points;
    },

    getSave() {
      try {
        return JSON.parse(localStorage.getItem(SAVE_KEY)) || {};
      } catch (e) {
        return {};
      }
    },

    saveState(patch) {
      const current = this.getSave();
      const updated = Object.assign({}, current, patch, { updatedAt: Date.now() });
      localStorage.setItem(SAVE_KEY, JSON.stringify(updated));
      return updated;
    },

    goTo(targetKey, params = {}) {
      const base = PORTALS[targetKey] || targetKey;
      const url = new URL(base, window.location.href);
      Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
      window.location.href = url.toString();
    }
  };
})();
