/**
 * rfl-vanguard-campaigns.js (v3.48 - Hardened MARROW MATRIX -> vanguard/index.html
 * + Isolated Wakan Sub & Space Fleet Standalone Routing)
 */
(function () {
  'use strict';

  if (window.RFLCampaignsLoaded && window.RFLCampaignsVersion === '3.48') return;
  window.RFLCampaignsLoaded = true;
  window.RFLCampaignsVersion = '3.48';

  const REPO_PAGES_BASE = 'https://tprhodes03tr-hub.github.io/Rhodesfamilylegacy/';
  const STANDALONE_SPACEFLEET_URL = 'spacefleet.html';
  const STANDALONE_WAKANSUB_URL = 'wakan-trench.html';
  const UNIFIED_COMBAT_PORTAL_URL = 'vanguard/index.html';
  const COMMAND_DECK_URL = 'Games.html';
  const CYCLE_UNLOCK_KEY = 'rfl_313_cycle_unlock_v1';
  const CYCLE_POINTS_KEY = 'rfl_313_campaign_pts_v1';
  const MERIT_UPGRADES_KEY = 'rfl_merit_craft_upgrades_v1';

  let navLockUntil = 0;

  function getRootPrefixSafe() {
    if (window.RFLBridge && typeof window.RFLBridge.getRootPrefix === 'function') {
      return window.RFLBridge.getRootPrefix() || './';
    }
    const p = ((window.location && window.location.pathname) || '').toLowerCase();
    return p.indexOf('/vanguard/') !== -1 || p.endsWith('/vanguard') ? '../' : './';
  }

  function resolveSpacefleetUrl() {
    return getRootPrefixSafe() + STANDALONE_SPACEFLEET_URL + '?autolaunch=1';
  }

  function resolveWakansubUrl() {
    return getRootPrefixSafe() + STANDALONE_WAKANSUB_URL;
  }

  function resolveUnifiedCombatUrl(sectorParam) {
    const isGitHubPages = window.location && /github\.io$/i.test(window.location.hostname || '');
    const base = isGitHubPages
      ? REPO_PAGES_BASE + UNIFIED_COMBAT_PORTAL_URL
      : getRootPrefixSafe() + UNIFIED_COMBAT_PORTAL_URL;
    return sectorParam ? (base + '?sector=' + encodeURIComponent(sectorParam)) : base;
  }

  function handoffWalletAndSave() {
    try {
      const wallet = localStorage.getItem('rhodes_legacy_wallet');
      const save = localStorage.getItem('rfl_legacy_save_v1');
      if (wallet) sessionStorage.setItem('rfl_wallet_handoff', wallet);
      if (save) sessionStorage.setItem('rfl_save_handoff', save);
    } catch (_) {}
  }

  function saveProgressMinimal(pts, unlocked, upgrades) {
    try {
      if (typeof pts === 'number') localStorage.setItem(CYCLE_POINTS_KEY, String(Math.max(0, Math.round(pts))));
      if (unlocked) localStorage.setItem(CYCLE_UNLOCK_KEY, '1');
      if (upgrades) localStorage.setItem(MERIT_UPGRADES_KEY, JSON.stringify(upgrades));
    } catch (_) {}
  }

  function stopEvent(ev) {
    if (!ev) return;
    if (typeof ev.preventDefault === 'function') ev.preventDefault();
    if (typeof ev.stopPropagation === 'function') ev.stopPropagation();
    if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
  }

  function safeAssign(url) {
    const now = Date.now();
    if (now < navLockUntil) return false;
    navLockUntil = now + 900;
    handoffWalletAndSave();
    window.location.assign(url);
    return false;
  }

  function isStandaloneSpacefleetPage() {
    if (window.__RFL_STANDALONE_SPACEFLEET__ === true) return true;
    const p = ((window.location && window.location.pathname) || '').toLowerCase();
    return p.indexOf('spacefleet') !== -1 || p.indexOf('space-fleet') !== -1 || p.indexOf('starfleet') !== -1;
  }

  function isStandaloneWakansubPage() {
    if (window.__RFL_STANDALONE_WAKANSUB__ === true) return true;
    const p = ((window.location && window.location.pathname) || '').toLowerCase();
    return (
      p.indexOf('wakansub') !== -1 ||
      p.indexOf('wakan-trench') !== -1 ||
      p.indexOf('wakan-sub') !== -1 ||
      p.indexOf('wakanda') !== -1
    );
  }

  function findTriggerButton(target) {
    if (!target || target.nodeType !== 1 || !target.closest) return null;
    return target.closest('button, a, [role="button"], [data-sector], [data-mode], [data-portal], [data-campaign]');
  }

  function classifyRoute(btn) {
    if (!btn) return null;
    const sector = (btn.getAttribute('data-sector') || '').toLowerCase().trim();
    const mode = (btn.getAttribute('data-mode') || '').toLowerCase().trim();
    const portal = (btn.getAttribute('data-portal') || '').toLowerCase().trim();
    const id = (btn.id || '').toLowerCase().trim();
    const text = ((btn.innerText || btn.textContent || '') + ' ' + (btn.getAttribute('aria-label') || ''))
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();

    // 1. Explicit Marrow Matrix / Mirror Matrix check FIRST
    const isMatrix =
      sector === 'matrix' ||
      mode === 'matrix' ||
      portal === 'matrix' ||
      id === 'btn-matrix' ||
      id === 'marrowmatrixbtn' ||
      /marrow\s*matrix|merrow\s*matrix|mirror\s*matrix|meryl\s*matrix|merrill\s*matrix|unified\s*combat/.test(text);
    if (isMatrix && !/space\s*fleet|starfleet|wakan|detroit/.test(text)) {
      return 'matrix';
    }

    // 2. Explicit Wakan Sub check (before Fleet)
    const isWakan =
      sector === 'wakan' ||
      mode === 'wakan' ||
      id === 'btn-wakan' ||
      /wakan\s*sub|wakanda\s*sub|wakan\s*trench|trench\s*sub|abyssal\s*drill|2\.\s*wakan/.test(text);
    if (isWakan) return 'wakan';

    // 3. Explicit Space Fleet check
    const isFleet =
      sector === 'fleet' ||
      mode === 'fleet' ||
      id === 'btn-fleet' ||
      /space\s*fleet|starfleet|orbital\s*relay|3\.\s*fleet/.test(text);
    if (isFleet) return 'fleet';

    return null;
  }

  function openMarrowMatrixOrBrawler(ev, autoStartBrawler) {
    stopEvent(ev);
    const prev = window.RFLCampaigns && window.RFLCampaigns.state;
    saveProgressMinimal(prev && prev.campaignPoints, prev && prev.cycleUnlocked, prev && prev.craftUpgrades);

    if (!autoStartBrawler) {
      return safeAssign(resolveUnifiedCombatUrl(''));
    }
    return safeAssign(resolveUnifiedCombatUrl('brawler'));
  }

  function launchStandaloneWakansub(ev) {
    if (isStandaloneWakansubPage()) return false;
    stopEvent(ev);
    return safeAssign(resolveWakansubUrl());
  }

  function launchStandaloneSpacefleet(ev) {
    if (isStandaloneSpacefleetPage()) return false;
    stopEvent(ev);
    return safeAssign(resolveSpacefleetUrl());
  }

  function rewireButtons(root) {
    if (typeof document === 'undefined') return;
    const scope = root && root.querySelectorAll ? root : document;
    const nodes = scope.querySelectorAll('button, a, [role="button"], [data-sector], [data-mode], [data-portal], [data-campaign]');
    for (let i = 0; i < nodes.length; i++) {
      const btn = nodes[i];
      const route = classifyRoute(btn);
      if (!route || btn.dataset.rflV348Bound === '1') continue;
      btn.dataset.rflV348Bound = '1';
      if (btn.hasAttribute('onclick')) btn.removeAttribute('onclick');
      if (route === 'matrix') {
        btn.onclick = function (ev) { return openMarrowMatrixOrBrawler(ev, false); };
        if (btn.tagName === 'A') btn.setAttribute('href', resolveUnifiedCombatUrl(''));
      } else if (route === 'wakan') {
        btn.onclick = function (ev) { return launchStandaloneWakansub(ev); };
        if (btn.tagName === 'A') btn.setAttribute('href', resolveWakansubUrl());
      } else if (route === 'fleet') {
        btn.onclick = function (ev) { return launchStandaloneSpacefleet(ev); };
        if (btn.tagName === 'A') btn.setAttribute('href', resolveSpacefleetUrl());
      }
    }
  }

  document.addEventListener('click', function (ev) {
    const btn = findTriggerButton(ev.target);
    const route = classifyRoute(btn);
    if (route === 'matrix') {
      openMarrowMatrixOrBrawler(ev, false);
    } else if (route === 'wakan' && !isStandaloneWakansubPage()) {
      launchStandaloneWakansub(ev);
    } else if (route === 'fleet' && !isStandaloneSpacefleetPage()) {
      launchStandaloneSpacefleet(ev);
    }
  }, true);

  // Keep campaigns-2 strictly on Marrow Matrix so it cannot overwrite Wakan/Fleet
  window.__RFL_CAMPAIGNS2_MATRIX_ONLY__ = true;

  function boot() {
    rewireButtons(document);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  const existing = window.RFLCampaigns || {};
  window.RFLCampaigns = Object.assign({}, existing, {
    version: '3.48',
    openCommandDeck: function (ev) {
      stopEvent(ev);
      return safeAssign(getRootPrefixSafe() + COMMAND_DECK_URL);
    },
    openMarrowMatrixOrBrawler: openMarrowMatrixOrBrawler,
    launchStandaloneWakansub: launchStandaloneWakansub,
    launchStandaloneSpacefleet: launchStandaloneSpacefleet,
    setSector: function (sector) {
      if (sector === 'matrix') return openMarrowMatrixOrBrawler(null, false);
      if (sector === 'wakan') return launchStandaloneWakansub(null);
      if (sector === 'fleet') return launchStandaloneSpacefleet(null);
      return sector;
    }
  });
})();
