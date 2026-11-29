/* Rhodes Family Legacy — Universal Portal, Wallet, Power Stacks & Full-Platform Records Bridge (rfl-bridge.js) */
(function () {
  const WALLET_KEY = 'rhodes_legacy_wallet';
  const SAVE_KEY = 'rfl_legacy_save_v1';
  const POWERS_KEY = 'rfl_vanguard_power_stacks_v1';
  const STATS_KEY = 'rfl_vanguard_stats_v1';
  const REPO_BASE = '/Rhodesfamilylegacy/';

  const PORTALS = {
    home: 'index.html',
    commandDeck: 'Games.html',
    unifiedPortal: 'vanguard/index.html',
    marrowMatrix: 'marrow.html'
  };

  // Sample rival benchmarks players can aim to outscore across modes
  const RIVAL_BENCHMARKS = {
    tycoonBestCash: 250000,
    vanguardTycoonBestCash: 400000,
    chronoTetrisHighScore: 50000,
    cardClashBestStreak: 7,
    loneDefeatsBest: 12,
    grid313BestMiles: 100,
    starfleetBestDogfights: 15
  };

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

  const DEFAULT_STATS = {
    loneDefeatsCurrent: 0,
    loneDefeatsBest: 0,
    bossesDefeatedTotal: 0,
    bossesDefeatedBestRun: 0,
    activeHero: 'Marcus Prime',
    grid313MilesTotal: 0,
    grid313MilesBest: 0,
    grid313SurvivalSecCurrent: 0,
    grid313SurvivalSecBest: 0,
    starfleetDogfightsCompleted: 0,
    starfleetKillsTotal: 0,
    wakanMaxDepth: 0,
    wakanPumpsDestroyed: 0,
    tycoonBestNetWorth: 0,
    tycoonPropertiesBest: 0,
    vanguardTycoonBestNetWorth: 0,
    chronoTetrisHighScore: 0,
    chronoTetrisBestLines: 0,
    cardClashWinsTotal: 0,
    cardClashStreakCurrent: 0,
    cardClashStreakBest: 0,
    marrowCardsUnlocked: 0,
    updatedAt: Date.now()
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

  function loadStats() {
    try {
      return Object.assign({}, DEFAULT_STATS, JSON.parse(localStorage.getItem(STATS_KEY)) || {});
    } catch (e) {
      return Object.assign({}, DEFAULT_STATS);
    }
  }

  function saveStats(next) {
    next.updatedAt = Date.now();
    localStorage.setItem(STATS_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('rfl:stats-updated', { detail: next }));
    return next;
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const mins = Math.floor(s / 60);
    const rem = s % 60;
    return `${mins}m ${rem < 10 ? '0' : ''}${rem}s`;
  }

  function showRecordToast(msg) {
    const existing = document.getElementById('rfl-record-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.id = 'rfl-record-toast';
    toast.textContent = `🏆 ${msg}`;
    toast.style.cssText =
      'position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:100000;padding:10px 16px;border-radius:10px;border:1px solid #fde047;background:#090d16;color:#fde047;font-family:system-ui,sans-serif;font-weight:800;font-size:12px;box-shadow:0 10px 25px rgba(0,0,0,0.75);max-width:92vw;text-align:center;';
    document.body.appendChild(toast);
    setTimeout(() => {
      if (toast && toast.parentNode) toast.remove();
    }, 3200);
  }

  window.RFLBridge = {
    portals: PORTALS,
    powerBible: POWER_BIBLE,
    rivals: RIVAL_BENCHMARKS,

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

    getStats() {
      return loadStats();
    },

    recordLoneDefeat(count = 1, heroName = null) {
      const s = loadStats();
      if (heroName) s.activeHero = heroName;
      s.loneDefeatsCurrent += Number(count || 1);
      const brokeBest = s.loneDefeatsCurrent > s.loneDefeatsBest;
      if (brokeBest) {
        s.loneDefeatsBest = s.loneDefeatsCurrent;
        showRecordToast(`NEW LONE STREAK RECORD: ${s.loneDefeatsBest} NO-SWITCH DEFEATS!`);
      }
      saveStats(s);
      this.saveState({ vanguardStats: s });
      return s;
    },

    registerPartnerSwitch(newHeroName = null) {
      const s = loadStats();
      s.loneDefeatsCurrent = 0;
      if (newHeroName) s.activeHero = newHeroName;
      saveStats(s);
      this.saveState({ vanguardStats: s });
      return s;
    },

    recordBossDefeat(count = 1, runBossCount = null) {
      const s = loadStats();
      s.bossesDefeatedTotal += Number(count || 1);
      if (typeof runBossCount === 'number' && runBossCount > s.bossesDefeatedBestRun) {
        s.bossesDefeatedBestRun = runBossCount;
      }
      saveStats(s);
      this.saveState({ vanguardStats: s });
      return s;
    },

    record313GridRun(miles = 0, survivalSec = 0, died = false) {
      const s = loadStats();
      const m = Number(miles) || 0;
      const sec = Number(survivalSec) || 0;
      s.grid313MilesTotal = Number((s.grid313MilesTotal + m).toFixed(1));
      if (m > s.grid313MilesBest) s.grid313MilesBest = Number(m.toFixed(1));
      s.grid313SurvivalSecCurrent = died ? 0 : s.grid313SurvivalSecCurrent + sec;
      if (sec > s.grid313SurvivalSecBest) s.grid313SurvivalSecBest = sec;
      if (s.grid313SurvivalSecCurrent > s.grid313SurvivalSecBest) {
        s.grid313SurvivalSecBest = s.grid313SurvivalSecCurrent;
      }
      saveStats(s);
      this.saveState({ vanguardStats: s });
      return s;
    },

    recordStarfleetDogfight(completed = 1, kills = 0) {
      const s = loadStats();
      s.starfleetDogfightsCompleted += Number(completed || 1);
      s.starfleetKillsTotal += Number(kills || 0);
      saveStats(s);
      this.saveState({ vanguardStats: s });
      return s;
    },

    recordWakanSubOp(depthMeters = 0, pumpsDestroyed = 0) {
      const s = loadStats();
      if (Number(depthMeters) > s.wakanMaxDepth) s.wakanMaxDepth = Number(depthMeters);
      s.wakanPumpsDestroyed += Number(pumpsDestroyed || 0);
      saveStats(s);
      this.saveState({ vanguardStats: s });
      return s;
    },

    recordTycoonScore(netWorth = 0, propertiesCount = 0, isVanguardTycoon = false) {
      const s = loadStats();
      const w = Number(netWorth) || 0;
      const p = Number(propertiesCount) || 0;
      if (isVanguardTycoon) {
        if (w > s.vanguardTycoonBestNetWorth) {
          s.vanguardTycoonBestNetWorth = w;
          showRecordToast(`NEW VANGUARD TYCOON BEST: $${w.toLocaleString()}!`);
        }
      } else {
        if (w > s.tycoonBestNetWorth) {
          s.tycoonBestNetWorth = w;
          showRecordToast(`NEW LEGACY TYCOON BEST: $${w.toLocaleString()}!`);
        }
      }
      if (p > s.tycoonPropertiesBest) s.tycoonPropertiesBest = p;
      saveStats(s);
      this.saveState({ vanguardStats: s });
      return s;
    },

    recordChronoTetrisScore(score = 0, lines = 0) {
      const s = loadStats();
      const sc = Number(score) || 0;
      const ln = Number(lines) || 0;
      if (sc > s.chronoTetrisHighScore) {
        s.chronoTetrisHighScore = sc;
        showRecordToast(`NEW CHRONO-LOCK TETRIS BEST: ${sc.toLocaleString()}!`);
      }
      if (ln > s.chronoTetrisBestLines) s.chronoTetrisBestLines = ln;
      saveStats(s);
      this.saveState({ vanguardStats: s });
      return s;
    },

    recordCardClashResult(won = true, marrowCardsCount = null) {
      const s = loadStats();
      if (won) {
        s.cardClashWinsTotal += 1;
        s.cardClashStreakCurrent += 1;
        if (s.cardClashStreakCurrent > s.cardClashStreakBest) {
          s.cardClashStreakBest = s.cardClashStreakCurrent;
          showRecordToast(`NEW CARD CLASH STREAK: ${s.cardClashStreakBest} WINS!`);
        }
      } else {
        s.cardClashStreakCurrent = 0;
      }
      if (typeof marrowCardsCount === 'number' && marrowCardsCount > s.marrowCardsUnlocked) {
        s.marrowCardsUnlocked = marrowCardsCount;
      }
      saveStats(s);
      this.saveState({ vanguardStats: s });
      return s;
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

  let activeSector = null;
  setInterval(function () {
    if (activeSector === '313_GRID') {
      const s = loadStats();
      s.grid313SurvivalSecCurrent += 5;
      if (s.grid313SurvivalSecCurrent > s.grid313SurvivalSecBest) {
        s.grid313SurvivalSecBest = s.grid313SurvivalSecCurrent;
      }
      s.grid313MilesTotal = Number((s.grid313MilesTotal + 0.3).toFixed(1));
      if (s.grid313MilesTotal > s.grid313MilesBest) {
        s.grid313MilesBest = s.grid313MilesTotal;
      }
      saveStats(s);
    }
  }, 5000);

  function handleNavAndSectorTriggers(e) {
    const el = e.target && e.target.closest ? e.target.closest('a, button, [role="button"], div') : null;
    if (!el) return;

    const text = (el.innerText || el.textContent || '').toUpperCase();
    const href = (el.getAttribute && el.getAttribute('href')) || '';

    if (text.includes('3D COMMAND DECK') || href.includes('command-deck') || href.includes('globe-nexus')) {
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      window.location.assign(resolveUrl('commandDeck'));
      return;
    }

    if (text.includes('1. DETROIT') || text.includes('313 GRID')) {
      activeSector = '313_GRID';
    } else if (text.includes('3. FLEET') || text.includes('STARFLEET')) {
      activeSector = 'STARFLEET';
    } else if (text.includes('2. WAKAN') || text.includes('4. APEX') || text.includes('SIDE BRAWLER')) {
      activeSector = 'COMBAT';
    }

    if (
      text.includes('SWITCH') ||
      text.includes('TAG IN') ||
      text.includes('SWAP PARTNER') ||
      text.includes('CHANGE FIGHTER')
    ) {
      window.RFLBridge.registerPartnerSwitch();
    }
  }

  function injectHUD() {
    window.RFLBridge.syncAutoTiers();
    if (document.getElementById('rfl-power-hud-btn')) return;

    const pill = document.createElement('button');
    pill.id = 'rfl-power-hud-btn';
    pill.type = 'button';
    pill.textContent = '⚡ POWER & RECORDS';
    pill.style.cssText =
      'position:fixed;bottom:14px;right:14px;z-index:99999;padding:10px 14px;border-radius:10px;border:1px solid #eab308;background:#0f172a;color:#fde047;font-weight:800;font-size:12px;letter-spacing:0.04em;box-shadow:0 6px 18px rgba(0,0,0,0.55);cursor:pointer;';

    const panel = document.createElement('div');
    panel.id = 'rfl-power-hud-panel';
    panel.style.cssText =
      'display:none;position:fixed;bottom:58px;right:14px;width:320px;max-width:92vw;max-height:78vh;overflow-y:auto;z-index:99999;padding:14px;border-radius:12px;border:1px solid #eab308;background:#090d16;color:#f8fafc;font-family:system-ui,sans-serif;font-size:12px;box-shadow:0 12px 30px rgba(0,0,0,0.8);';

    function renderPanel() {
      const pts = window.RFLBridge.getPoints();
      const stacks = window.RFLBridge.getPowerStacks();
      const st = window.RFLBridge.getStats();

      let html = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <strong style="color:#fde047;">VANGUARD SERVICE RECORD</strong>
        <span style="color:#38bdf8;font-weight:700;">${pts.toLocaleString()} PTS</span>
      </div>

      <div style="padding:8px;border-radius:8px;background:#0f172a;border:1px solid #1e293b;margin-bottom:10px;line-height:1.45;">
        <div style="color:#7dd3fc;">⚔️ <strong>Lone Defeats (No Switch):</strong> ${st.loneDefeatsCurrent} (Best: ${st.loneDefeatsBest} • Target: ${RIVAL_BENCHMARKS.loneDefeatsBest})</div>
        <div style="color:#f87171;">👑 <strong>Bosses Defeated:</strong> ${st.bossesDefeatedTotal} Total (Best Run: ${st.bossesDefeatedBestRun})</div>
        <div style="color:#fde047;">🏎️ <strong>313 Grid Survival:</strong> ${formatDuration(st.grid313SurvivalSecCurrent)} (Best: ${formatDuration(st.grid313SurvivalSecBest)})</div>
        <div style="color:#fde047;">🛣️ <strong>313 Grid Miles:</strong> ${st.grid313MilesTotal} mi (Best: ${st.grid313MilesBest} mi)</div>
        <div style="color:#c4b5fd;">🚀 <strong>Starfleet Dogfights:</strong> ${st.starfleetDogfightsCompleted} Completed</div>
        <div style="color:#6ee7b7;">🌊 <strong>Wakan Sub Max Depth:</strong> ${st.wakanMaxDepth}m</div>
        <div style="color:#fbbf24;">🏙️ <strong>Legacy / Vanguard Tycoon Best:</strong> $${st.tycoonBestNetWorth.toLocaleString()} / $${st.vanguardTycoonBestNetWorth.toLocaleString()}</div>
        <div style="color:#38bdf8;">🧩 <strong>Chrono-Lock Tetris Best:</strong> ${st.chronoTetrisHighScore.toLocaleString()} PTS (${st.chronoTetrisBestLines} lines)</div>
        <div style="color:#f472b6;">🃏 <strong>Card Clash / Marrow Cards:</strong> ${st.cardClashWinsTotal} Wins (Streak ${st.cardClashStreakCurrent}, Best ${st.cardClashStreakBest}) • ${st.marrowCardsUnlocked} Cards</div>
      </div>

      <strong style="color:#fde047;display:block;margin-bottom:4px;">POWER STACK TIERS</strong>`;

      Object.keys(stacks).forEach((id) => {
        const h = stacks[id];
        const btnHtml = h.nextCost
          ? `<button data-upgrade="${id}" style="margin-top:6px;padding:5px 9px;border-radius:6px;border:none;background:#eab308;color:#090d16;font-weight:800;cursor:pointer;">Upgrade Tier (${h.nextCost.toLocaleString()} PTS)</button>`
          : `<span style="display:inline-block;margin-top:6px;color:#4ade80;font-weight:700;">★ MAX TIER 5 UNLOCKED</span>`;

        html += `<div style="padding:8px;margin-top:6px;border-radius:8px;background:#111827;border:1px solid #1e293b;">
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

    window.addEventListener('rfl:stats-updated', function () {
      if (panel.style.display === 'block') renderPanel();
    });

    document.body.appendChild(panel);
    document.body.appendChild(pill);
  }

  document.addEventListener('pointerdown', handleNavAndSectorTriggers, true);
  document.addEventListener('click', handleNavAndSectorTriggers, true);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectHUD);
  } else {
    injectHUD();
  }
})();
