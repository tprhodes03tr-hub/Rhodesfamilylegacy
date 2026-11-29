/* Rhodes Family Legacy — Universal Portal & Wallet Bridge (rfl-bridge.js) */
(function () {
  const WALLET_KEY = 'rhodes_legacy_wallet';
  const SAVE_KEY = 'rfl_legacy_save_v1';
  const REPO_BASE = '/Rhodesfamilylegacy/';

  const PORTALS = {
    home: 'index.html',
    commandDeck: 'Games.html',
    unifiedPortal: 'vanguard/index.html',
    marrowMatrix: 'marrow.html'
  };

  function resolveUrl(targetKey, params = {}) {
    const raw = PORTALS[targetKey] || targetKey;
    const cleanPath = raw.replace(/^\/+/, '');
    const origin = window.location.origin;
    const baseHref = window.location.pathname.includes(REPO_BASE)
      ? origin + REPO_BASE
      : origin + '/';
    const url = new URL(cleanPath, baseHref);
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
    return url.toString();
  }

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
      window.location.href = resolveUrl(targetKey, params);
    }
  };

  // Intercept broken 3D Command Deck triggers so they route cleanly without editing big HTML files
  document.addEventListener(
    'click',
    function (e) {
      const el = e.target.closest('a, button, [role="button"]');
      if (!el) return;

      const label = (el.textContent || '').trim().toUpperCase();
      const href = (el.getAttribute('href') || '').toLowerCase();
      const dataTarget = (el.getAttribute('data-target') || el.getAttribute('data-route') || '').toLowerCase();

      const isCommandDeckTrigger =
        label.includes('3D COMMAND DECK') ||
        href.includes('command-deck') ||
        href.includes('globe-nexus') ||
        dataTarget.includes('command-deck') ||
        dataTarget.includes('globe-nexus');

      if (isCommandDeckTrigger) {
        e.preventDefault();
        e.stopPropagation();
        window.RFLBridge.goTo('commandDeck');
      }
    },
    true
  );
})();
