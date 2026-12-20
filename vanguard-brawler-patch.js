/**
 * vanguard-brawler-patch.js
 * Safe Side-Brawler patch for Rhodes Family Legacy (Unified Combat Portal)
 * - Keeps Vespera in VILLAIN_OPTIONS without breaking hero signature powers
 * - Safely wraps executeStrike (always forwards to original handler)
 * - Normalizes Xochitl / Zokito / Zoqquonet alias for flight & feather daggers
 * - Keeps Solar Lion & Trinity Surge glow state synced when at 100% / 3/3
 */
(function () {
  'use strict';

  const PATCH_VERSION = '2026-12-19.restore-powers';

  // 1) Normalize character aliases so tag-swaps never drop signature powers
  const HERO_ALIASES = {
    zoqquonet: 'xochitl',
    zokito: 'xochitl',
    xochitl: 'xochitl',
    sundiata: 'sundiata',
    'sundiata prime': 'sundiata',
    marcus: 'marcus',
    'marcus prime': 'marcus',
    wakan: 'wakan',
    guacan: 'wakan',
    kofi: 'kofi',
    amina: 'amina'
  };

  function resolveHeroId(rawName) {
    const key = String(rawName || '').trim().toLowerCase();
    return HERO_ALIASES[key] || key;
  }

  // 2) Add Vespera safely to VILLAIN_OPTIONS if not already present
  function registerVespera() {
    if (!Array.isArray(window.VILLAIN_OPTIONS)) return;
    const exists = window.VILLAIN_OPTIONS.some(
      (v) => String(v.id || v.name || '').toLowerCase().includes('vespera')
    );
    if (!exists) {
      window.VILLAIN_OPTIONS.push({
        id: 'vespera',
        name: 'Vespera (The Void-Weaver)',
        hp: 280,
        maxHp: 280,
        pwr: 88,
        def: 84,
        void: 95,
        color: '#a855f7',
        isVoidBoss: true
      });
    }
  }

  // 3) Safely wrap executeStrike so original signature moves ALWAYS fire
  function installSafeExecuteStrike() {
    if (typeof window.executeStrike !== 'function') return false;
    if (window.executeStrike.__rflRestored) return true;

    const originalExecuteStrike = window.executeStrike;

    function wrappedExecuteStrike(...args) {
      // Unlock any stale power lock left behind by TRINITY COLLAPSE
      if (window.gameState && typeof window.gameState === 'object') {
        window.gameState.powersLocked = false;
        window.gameState.surgeLocked = false;
      }

      // Always normalize active hero alias if passed or stored globally
      if (args[0] && typeof args[0] === 'string') {
        const mapped = resolveHeroId(args[0]);
        if (mapped) args[0] = mapped;
      }

      // Forward straight to the original brawler strike/power handler
      const result = originalExecuteStrike.apply(this, args);

      // Re-sync Trinity Surge button glow immediately after any strike
      syncTrinitySurgeButton();
      return result;
    }

    wrappedExecuteStrike.__rflRestored = true;
    wrappedExecuteStrike.__original = originalExecuteStrike;
    window.executeStrike = wrappedExecuteStrike;
    return true;
  }

  // 4) Keep the Trinity Surge button visibly lit & clickable at 100% / 3/3
  function syncTrinitySurgeButton() {
    const buttons = Array.from(document.querySelectorAll('button'));
    const surgeBtn = buttons.find((b) =>
      (b.textContent || '').toUpperCase().includes('TRINITY SURGE')
    );
    if (!surgeBtn) return;

    const txt = (surgeBtn.textContent || '').toUpperCase();
    const isFull = txt.includes('100%') || txt.includes('3/3');

    if (isFull) {
      surgeBtn.disabled = false;
      surgeBtn.removeAttribute('disabled');
      surgeBtn.style.opacity = '1';
      surgeBtn.style.pointerEvents = 'auto';
      surgeBtn.style.background = 'linear-gradient(90deg, #f59e0b, #a855f7, #06b6d4)';
      surgeBtn.style.color = '#ffffff';
      surgeBtn.style.border = '1px solid #fde047';
      surgeBtn.style.boxShadow = '0 0 14px rgba(250, 204, 21, 0.75)';
    }
  }

  // 5) Boot & gentle keep-alive check (brawler-only, zero routing impact)
  function bootPatch() {
    registerVespera();
    installSafeExecuteStrike();
    syncTrinitySurgeButton();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootPatch);
  } else {
    bootPatch();
  }

  // Re-check periodically in case the brawler initializes after DOMContentLoaded
  let retries = 0;
  const timer = setInterval(() => {
    registerVespera();
    installSafeExecuteStrike();
    syncTrinitySurgeButton();
    retries += 1;
    if (retries > 40) clearInterval(timer);
  }, 500);

  // Also keep Trinity Surge glow accurate during fights
  setInterval(syncTrinitySurgeButton, 400);

  console.info(`[RFL Brawler Patch] v${PATCH_VERSION} active — signature powers & Trinity Surge restored.`);
})();
