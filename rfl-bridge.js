/* Rhodes Family Legacy — Universal Portal, Wallet, Power Stacks & Lone Streak Bridge (rfl-bridge.js) */
(function () {
  const WALLET_KEY = 'rhodes_legacy_wallet';
  const SAVE_KEY = 'rfl_legacy_save_v1';
  const POWERS_KEY = 'rfl_vanguard_power_stacks_v1';
  const LONE_KEY = 'rfl_lone_vanguard_v1';
  const REPO_BASE = '/Rhodesfamilylegacy/';

  const PORTALS = {
    home: 'index.html',
    commandDeck: 'Games.html',
    unifiedPortal: 'vanguard/index.html',
    marrowMatrix: 'marrow.html'
  };

  // Vanguard Bible Canonical Power Stacks (Shared Across 313 Grid, Wakan Sub, Starfleet, Unified Hub & Command Deck)
  const POWER_BIBLE = {
    marcus_prime: {
      name: 'Marcus Prime',
      sector: 'Detroit 313 Grid & Brawlers',
      signature: 'Electric Bolt',
      ultimate: 'Trinity Surge (Solar Lion Beam)',
      basePower: 100,
      tierThresholds: [0, 50000, 150000, 300000, 500000],
      upgradeCost: 2500,
      maxTier: 5
    },
    symbiote_prime: {
      name: 'Symbiote Prime (Sundiata Prime)',
      sector: 'Wakan Sub & Frontline Assault',
      signature: 'Sentient Organic Armor',
      ultimate: 'Sovereign Adaptation (Ancestral Carapace)',
      basePower: 100,
      tierThresholds: [0, 50000, 150000, 300000, 500000],
      upgradeCost: 2500,
      maxTier: 5
    },
    nnamdi_prime: {
      name: 'Nnamdi Prime',
      sector: 'Starfleet & Resonance Strike',
      signature: 'High-Precision Resonance Strike',
      ultimate: 'Solar Sovereign Resonance (Marrow Flash)',
      basePower: 100,
      tierThresholds: [0, 50000, 150000, 300000, 500000],
      upgradeCost: 2500,
      maxTier: 5
    }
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

  function loadLoneState() {
    try {
      return Object.assign(
        {
          currentStreak: 0,
          bestStreak: 0,
          activeHero: null,
          switchesCount: 0,
          lastUpdated: Date.now()
        },
        JSON.parse(localStorage.getItem(LONE_KEY)) || {}
      );
    } catch (e) {
      return {
        currentStreak: 0,
        bestStreak: 0,
        activeHero: null,
        switchesCount: 0,
        lastUpdated: Date.now()
      };
    }
  }

  function saveLoneState(next) {
    next.lastUpdated = Date.now();
    localStorage.setItem(LONE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('rfl:lone-streak-updated', { detail: next }));
    return next;
  }

  window.RFLBridge = {
    portals: PORTALS,
    powerBible: POWER_BIBLE,

    getWallet() {
      try {
        return JSON.parse(localStorage.getItem(WALLET_KEY)) || { points: 0 };
      } catch (e) {
        return { points: 0 };
      }
    },

    getPoints() {
      const w = this.getWallet();
      return Number(w.points ?? w.legacyPoints ?? w.hubPoints ?? 0) || 0;
    },

    addPoints(amount) {
      const wallet = this.getWallet();
      const next = this.getPoints() + Number(amount || 0);
      wallet.points = next;
      if ('legacyPoints' in wallet) wallet.legacyPoints = next;
      localStorage.setItem(WALLET_KEY, JSON.stringify(wallet));
      window.dispatchEvent(new CustomEvent('rfl:wallet-updated', { detail: wallet }));
      this.syncAutoTiers();
      return next;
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

    // Lone Vanguard (No Partner/Fighter Switch) Defeat Tracker
    getLoneStreak() {
      return loadLoneState();
    },

    recordLoneDefeat(count = 1, heroName = null) {
      const state = loadLoneState();
      if (heroName) state.activeHero = heroName;
      state.currentStreak = Number(state.currentStreak || 0) + Number(count || 1);
      if (state.currentStreak > Number(state.bestStreak || 0)) {
        state.bestStreak = state.currentStreak;
      }
      saveLoneState(state);
      this.saveState({ loneStreak: state });
      return state;
    },

    registerPartnerSwitch(newHeroName = null) {
      const state = loadLoneState();
      if (state.activeHero && newHeroName && state.activeHero !== newHeroName) {
        state.currentStreak = 0;
        state.switchesCount = Number(state.switchesCount || 0) + 1;
      } else if (!newHeroName) {
        state.currentStreak = 0;
        state.switchesCount = Number(state.switchesCount || 0) + 1;
      }
      if (newHeroName) state.activeHero = newHeroName;
      saveLoneState(state);
      this.saveState({ loneStreak: state });
      return state;
    },

    resetLoneStreak() {
      const state = loadLoneState();
      state.currentStreak = 0;
      saveLoneState(state);
      this.saveState({ loneStreak: state });
      return state;
    },

    syncAutoTiers() {
      const pts = this.getPoints();
      let saved = {};
      try {
        saved = JSON.parse(localStorage.getItem(POWERS_KEY)) || {};
      } catch (e) {
        saved = {};
      }

      let changed = false;
      Object.keys(POWER_BIBLE).forEach((heroId) => {
        const spec = POWER_BIBLE[heroId];
        let unlockedTier = 1;
        spec.tierThresholds.forEach((req, idx) => {
          if (pts >= req) unlockedTier = idx + 1;
        });
        const currentTier = Number(saved[heroId]?.tier || 1);
        if (unlockedTier > currentTier) {
          saved[heroId] = { tier: unlockedTier, upgradedAt: Date.now(), autoUnlocked: true };
          changed = true;
        }
      });

      if (changed) {
        localStorage.setItem(POWERS_KEY, JSON.stringify(saved));
        this.saveState({ powerStacks: this.getPowerStacks() });
      }
      return this.getPowerStacks();
    },

    getPowerStacks() {
      let saved = {};
      try {
        saved = JSON.parse(localStorage.getItem(POWERS_KEY)) || {};
      } catch (e) {
        saved = {};
      }

      const result = {};
      Object.keys(POWER_BIBLE).forEach((heroId) => {
        const spec = POWER_BIBLE[heroId];
        const tier = Math.min(spec.maxTier, Math.max(1, Number(saved[heroId]?.tier || 1)));
        result[heroId] = Object.assign({}, spec, {
          tier,
          multiplier: Number((1 + (tier - 1) * 0.25).toFixed(2)),
          powerRating: spec.basePower + (tier - 1) * 40,
          nextCost: tier >= spec.maxTier ? null : spec.upgradeCost * tier
        });
      });
      return result;
    },

    upgradeHeroPower(heroId) {
      const stacks = this.getPowerStacks();
      const hero = stacks[heroId];
      if (!hero || hero.tier >= hero.maxTier) return { ok: false, reason: 'MAX_TIER' };

      const balance = this.getPoints();
      if (balance < hero.nextCost) return { ok: false, reason: 'INSUFFICIENT_POINTS', needed: hero.nextCost };

      const wallet = this.getWallet();
      const nextPts = balance - hero.nextCost;
      wallet.points = nextPts;
      if ('legacyPoints' in wallet) wallet.legacyPoints = nextPts;
      localStorage.setItem(WALLET_KEY, JSON.stringify(wallet));

      const saved = JSON.parse(localStorage.getItem(POWERS_KEY) || '{}');
      saved[heroId] = { tier: hero.tier + 1, upgradedAt: Date.now() };
      localStorage.setItem(POWERS_KEY, JSON.stringify(saved));

      const updatedStacks = this.getPowerStacks();
      this.saveState({ powerStacks: updatedStacks });
      window.dispatchEvent(new CustomEvent('rfl:power-upgraded', { detail: updatedStacks[heroId] }));
      return { ok: true, hero: updatedStacks[heroId], remainingPoints: nextPts };
    },

    goTo(targetKey, params = {}) {
      window.location.href = resolveUrl(targetKey, params);
    }
  };

  function handleCommandDeckNav(e) {
    const el = e.target && e.target.closest ? e.target.closest('a, button, [role="button"], div') : null;
    if (!el) return;

    const text = (el.innerText || el.textContent || '').toUpperCase();
    const href = (el.getAttribute && el.getAttribute('href')) || '';

    if (text.includes('3D COMMAND DECK') || href.includes('command-deck') || href.includes('globe-nexus')) {
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      window.location.assign(resolveUrl('commandDeck'));
    }

    // Detect partner/fighter switch clicks so Lone No-Switch Defeat streak resets cleanly
    if (
      text.includes('SWITCH') ||
      text.includes('TAG IN') ||
      text.includes('SWAP PARTNER') ||
      text.includes('CHANGE FIGHTER')
    ) {
      window.RFLBridge.registerPartnerSwitch();
      updateLoneBadge();
    }
  }

  let loneBadgeEl = null;

  function updateLoneBadge() {
    if (!loneBadgeEl) return;
    const s = window.RFLBridge.getLoneStreak();
    loneBadgeEl.textContent = `⚔️ LONE DEFEATS: ${s.currentStreak} (BEST ${s.bestStreak})`;
  }

  function injectHUD() {
    window.RFLBridge.syncAutoTiers();
    if (document.getElementById('rfl-power-hud-btn')) return;

    // Lone No-Switch Defeat Counter pill (tap to log +1 defeat in a run without switching partners)
    loneBadgeEl = document.createElement('button');
    loneBadgeEl.id = 'rfl-lone-streak-btn';
    loneBadgeEl.type = 'button';
    loneBadgeEl.title = 'Tap to log +1 defeat without switching partners';
    loneBadgeEl.style.cssText =
      'position:fixed;bottom:58px;right:14px;z-index:99999;padding:8px 12px;border-radius:10px;border:1px solid #38bdf8;background:#0f172a;color:#7dd3fc;font-weight:800;font-size:11px;letter-spacing:0.03em;box-shadow:0 6px 18px rgba(0,0,0,0.55);cursor:pointer;';
    updateLoneBadge();

    loneBadgeEl.addEventListener('click', function () {
      window.RFLBridge.recordLoneDefeat(1, 'Marcus Prime');
      updateLoneBadge();
    });

    const pill = document.createElement('button');
    pill.id = 'rfl-power-hud-btn';
    pill.type = 'button';
    pill.textContent = '⚡ POWER STACKS';
    pill.style.cssText =
      'position:fixed;bottom:14px;right:14px;z-index:99999;padding:10px 14px;border-radius:10px;border:1px solid #eab308;background:#0f172a;color:#fde047;font-weight:800;font-size:12px;letter-spacing:0.04em;box-shadow:0 6px 18px rgba(0,0,0,0.55);cursor:pointer;';

    const panel = document.createElement('div');
    panel.id = 'rfl-power-hud-panel';
    panel.style.cssText =
      'display:none;position:fixed;bottom:102px;right:14px;width:300px;max-width:90vw;z-index:99999;padding:14px;border-radius:12px;border:1px solid #eab308;background:#090d16;color:#f8fafc;font-family:system-ui,sans-serif;font-size:12px;box-shadow:0 12px 30px rgba(0,0,0,0.75);';

    function renderPanel() {
      const pts = window.RFLBridge.getPoints();
      const stacks = window.RFLBridge.getPowerStacks();
      const lone = window.RFLBridge.getLoneStreak();
      let html = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <strong style="color:#fde047;">VANGUARD POWER STACKS</strong>
        <span style="color:#38bdf8;font-weight:700;">${pts.toLocaleString()} PTS</span>
      </div>
      <div style="padding:6px 8px;border-radius:8px;background:#0f172a;border:1px solid #1e293b;color:#bae6fd;font-size:11px;margin-bottom:8px;">
        No-Switch Defeats: <strong>${lone.currentStreak}</strong> • Best Lone Streak: <strong>${lone.bestStreak}</strong>
      </div>`;

      Object.keys(stacks).forEach((id) => {
        const h = stacks[id];
        const btnHtml = h.nextCost
          ? `<button data-upgrade="${id}" style="margin-top:6px;padding:5px 9px;border-radius:6px;border:none;background:#eab308;color:#090d16;font-weight:800;cursor:pointer;">Upgrade Tier (${h.nextCost.toLocaleString()} PTS)</button>`
          : `<span style="display:inline-block;margin-top:6px;color:#4ade80;font-weight:700;">★ MAX TIER 5 UNLOCKED</span>`;

        html += `<div style="padding:8px;margin-top:8px;border-radius:8px;background:#111827;border:1px solid #1e293b;">
          <div style="font-weight:700;color:#fff;">${h.name} • <span style="color:#fde047;">Tier ${h.tier}</span> (${h.multiplier}x)</div>
          <div style="color:#94a3b8;font-size:11px;">${h.sector}</div>
          <div style="color:#cbd5e1;font-size:11px;margin-top:2px;">Ultimate: ${h.ultimate}</div>
          ${btnHtml}
        </div>`;
      });

      panel.innerHTML = html;
      panel.querySelectorAll('button[data-upgrade]').forEach((b) => {
        b.addEventListener('click', function () {
          window.RFLBridge.upgradeHeroPower(b.getAttribute('data-upgrade'));
          renderPanel();
        });
      });
    }

    pill.addEventListener('click', function () {
      const open = panel.style.display === 'block';
      panel.style.display = open ? 'none' : 'block';
      if (!open) renderPanel();
    });

    window.addEventListener('rfl:lone-streak-updated', updateLoneBadge);
    document.body.appendChild(panel);
    document.body.appendChild(loneBadgeEl);
    document.body.appendChild(pill);
  }

  document.addEventListener('pointerdown', handleCommandDeckNav, true);
  document.addEventListener('click', handleCommandDeckNav, true);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectHUD);
  } else {
    injectHUD();
  }
})();
