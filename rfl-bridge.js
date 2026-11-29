/* Rhodes Family Legacy — Universal Portal, Wallet, Power Stacks, Records, 3-Tier Vehicles & Brawler Orbs Bridge (rfl-bridge.js) */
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

  function resolveUrl(targetKey, params = {}, hash = '') {
    const raw = PORTALS[targetKey] || targetKey;
    const cleanPath = String(raw).replace(/^\/+/, '');
    const origin = window.location.origin;
    const baseHref = window.location.pathname.includes(REPO_BASE)
      ? origin + REPO_BASE
      : origin + '/';
    const url = new URL(cleanPath, baseHref);
    Object.entries(params || {}).forEach(([k, v]) => url.searchParams.set(k, v));
    if (hash) url.hash = hash.startsWith('#') ? hash : `#${hash}`;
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

  let activeSector = null;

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

    setSector(sectorKey) {
      activeSector = sectorKey || null;
      this.saveState({ activeSector });
      return activeSector;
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

    goTo(targetKey, params = {}, hash = '') {
      window.location.href = resolveUrl(targetKey, params, hash);
    }
  };

  // === 1. FIX 404 FOR "3D COMMAND DECK" -> Games.html & AUTO-SCROLL ===
  function routeToCommandDeck() {
    const dest = resolveUrl('commandDeck', { commandDeck: '1' }, 'command-deck');
    window.location.assign(dest);
  }

  function focusCommandDeckIfRequested() {
    const isGamesPage = /games\.html$/i.test(window.location.pathname);
    const wantsDeck =
      window.location.hash === '#command-deck' ||
      new URLSearchParams(window.location.search).get('commandDeck') === '1';
    if (!isGamesPage || !wantsDeck) return;

    setTimeout(() => {
      const target =
        document.getElementById('command-deck') ||
        document.querySelector('[data-command-deck]') ||
        Array.from(document.querySelectorAll('h1, h2, h3, div, section')).find((el) => {
          const t = (el.textContent || '').toUpperCase();
          return t.includes('GLOBAL 3D COMMAND DECK') || t.includes('3D GLOBE COMMAND DECK');
        });
      if (target && typeof target.scrollIntoView === 'function') {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 250);
  }

  // === 2. SECTOR & TIER DETECTION ===
  function isBrawlerPage() {
    if (activeSector === 'BRAWLER') return true;
    const path = window.location.pathname.toLowerCase();
    if (path.includes('isaac.html')) return true;
    const bodyText = (document.body ? document.body.innerText : '').toUpperCase();
    return (
      bodyText.includes('SIDE BRAWLER') ||
      bodyText.includes("ISAAC'S SANDBOX") ||
      bodyText.includes('APEX BRAWLER') ||
      bodyText.includes('LONE VANGUARD')
    );
  }

  function detectSectorFromPage() {
    if (activeSector) return activeSector;
    if (isBrawlerPage()) return 'BRAWLER';
    const bodyText = (document.body ? document.body.innerText : '').toUpperCase();
    if (bodyText.includes('WOODWARD') || bodyText.includes('313 GRID') || bodyText.includes('DETROIT')) {
      return '313_GRID';
    }
    if (bodyText.includes('WAKAN TRENCH') || bodyText.includes('WAKAN SUB') || bodyText.includes('SUBMARINE')) {
      return 'WAKAN_SUB';
    }
    if (bodyText.includes('STARFLEET') || bodyText.includes('FLEET INTERCEPT') || bodyText.includes('NANOBOT')) {
      return 'STARFLEET';
    }
    return null;
  }

  function getActiveVisualTier(sectorKey) {
    const stacks = window.RFLBridge.getPowerStacks();
    // Also honor on-screen "Tier 1 / Tier 2 / Tier 3" indicator if present in the game HUD
    const bodyText = (document.body ? document.body.innerText : '');
    const hudTierMatch = bodyText.match(/Tier:\s*Tier\s*([1-5])/i);
    const hudTier = hudTierMatch ? Number(hudTierMatch[1]) : 0;

    let stackTier = 1;
    if (sectorKey === 'WAKAN_SUB') stackTier = stacks.symbiote_prime?.tier || 1;
    else if (sectorKey === 'STARFLEET') stackTier = stacks.nnamdi_prime?.tier || 1;
    else stackTier = stacks.marcus_prime?.tier || 1;

    return Math.min(3, Math.max(1, hudTier || stackTier));
  }

  function isBoostingNow() {
    const bodyText = (document.body ? document.body.innerText : '').toUpperCase();
    return bodyText.includes('TURBO ENGAGED') || bodyText.includes('SUPERSONIC TURBO') || bodyText.includes('BOOST');
  }

  // === 3. MARCUS PRIME 3-TIER CAR, WAKAN 3-TIER SUB & STARFLEET 3-TIER FIGHTER ===
  function drawVanguardCar(ctx, x, y, w, h, tier, boosting) {
    ctx.save();
    const cx = x + w / 2;

    // Thruster / exhaust plumes behind Marcus Prime's car
    const flameLen = boosting ? h * 0.45 : h * (0.18 + tier * 0.05);
    const flameGrad = ctx.createLinearGradient(cx, y + h, cx, y + h + flameLen);
    if (tier >= 3) {
      flameGrad.addColorStop(0, '#fde047');
      flameGrad.addColorStop(0.5, '#38bdf8');
      flameGrad.addColorStop(1, 'rgba(56,189,248,0)');
    } else if (tier === 2) {
      flameGrad.addColorStop(0, '#38bdf8');
      flameGrad.addColorStop(1, 'rgba(56,189,248,0)');
    } else {
      flameGrad.addColorStop(0, '#f59e0b');
      flameGrad.addColorStop(1, 'rgba(245,158,11,0)');
    }

    ctx.fillStyle = flameGrad;
    const pipes = tier === 3 ? [-w * 0.28, 0, w * 0.28] : [-w * 0.22, w * 0.22];
    pipes.forEach((ox) => {
      ctx.beginPath();
      ctx.moveTo(cx + ox - w * 0.07, y + h - 2);
      ctx.lineTo(cx + ox, y + h + flameLen);
      ctx.lineTo(cx + ox + w * 0.07, y + h - 2);
      ctx.closePath();
      ctx.fill();
    });

    // Tier 2 & Tier 3 Neon Underglow
    if (tier >= 2) {
      ctx.shadowColor = tier === 3 ? '#facc15' : '#38bdf8';
      ctx.shadowBlur = tier === 3 ? 18 : 11;
    }

    // Main sculpted Vanguard car body
    const hullGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    if (tier === 1) {
      // Tier 1: 313 Street Cruiser (Midnight Navy & Electric Cyan)
      hullGrad.addColorStop(0, '#1e3a8a');
      hullGrad.addColorStop(0.5, '#0f172a');
      hullGrad.addColorStop(1, '#1e40af');
    } else if (tier === 2) {
      // Tier 2: Vanguard Volt Interceptor (Cobalt Chrome & Gold)
      hullGrad.addColorStop(0, '#0284c7');
      hullGrad.addColorStop(0.5, '#0f172a');
      hullGrad.addColorStop(1, '#1d4ed8');
    } else {
      // Tier 3: Marcus Prime Apex Mobile (Obsidian & Sovereign Gold)
      hullGrad.addColorStop(0, '#090d16');
      hullGrad.addColorStop(0.45, '#1e293b');
      hullGrad.addColorStop(1, '#a16207');
    }

    ctx.fillStyle = hullGrad;
    ctx.beginPath();
    ctx.moveTo(cx, y + 1);
    ctx.lineTo(x + w * 0.88, y + h * 0.2);
    ctx.lineTo(x + w, y + h * 0.68);
    ctx.lineTo(x + w * 0.88, y + h - 2);
    ctx.lineTo(x + w * 0.12, y + h - 2);
    ctx.lineTo(x, y + h * 0.68);
    ctx.lineTo(x + w * 0.12, y + h * 0.2);
    ctx.closePath();
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.lineWidth = tier === 3 ? 2.4 : 1.6;
    ctx.strokeStyle = tier >= 2 ? '#facc15' : '#38bdf8';
    ctx.stroke();

    // Tire fenders / side vents
    ctx.fillStyle = '#020617';
    ctx.fillRect(x - 1, y + h * 0.22, 3, h * 0.18);
    ctx.fillRect(x + w - 2, y + h * 0.22, 3, h * 0.18);
    ctx.fillRect(x - 1, y + h * 0.64, 3, h * 0.2);
    ctx.fillRect(x + w - 2, y + h * 0.64, 3, h * 0.2);

    // Racing stripes (Tier 1 cyan, Tier 2/3 Sovereign Gold)
    ctx.fillStyle = tier >= 2 ? '#facc15' : '#38bdf8';
    ctx.fillRect(cx - w * 0.14, y + h * 0.08, w * 0.08, h * 0.3);
    ctx.fillRect(cx + w * 0.06, y + h * 0.08, w * 0.08, h * 0.3);

    // Panoramic tinted windshield
    ctx.fillStyle = tier === 3 ? '#38bdf8' : '#0ea5e9';
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.24, y + h * 0.4);
    ctx.lineTo(cx + w * 0.24, y + h * 0.4);
    ctx.lineTo(cx + w * 0.31, y + h * 0.68);
    ctx.lineTo(cx - w * 0.31, y + h * 0.68);
    ctx.closePath();
    ctx.fill();

    // Tier 2 & 3 Aero Downforce Spoiler
    if (tier >= 2) {
      ctx.fillStyle = tier === 3 ? '#facc15' : '#e2e8f0';
      ctx.fillRect(x + w * 0.05, y + h - 6, w * 0.9, 4);
    }

    // Tier 3 Solar Lion Core Emblem on roof
    if (tier === 3) {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(cx, y + h * 0.54, Math.min(w, h) * 0.11, 0, Math.PI * 2);
      ctx.fill();
    }

    // LED Headlights
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(x + w * 0.15, y + 1, Math.max(3, w * 0.13), 3);
    ctx.fillRect(x + w * 0.72, y + 1, Math.max(3, w * 0.13), 3);

    ctx.restore();
  }

  function drawSyndicateVehicle(ctx, x, y, w, h, isWarRig) {
    ctx.save();
    const cx = x + w / 2;
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, isWarRig ? '#7f1d1d' : '#991b1b');
    grad.addColorStop(0.5, '#1f2937');
    grad.addColorStop(1, '#450a0a');

    ctx.fillStyle = grad;
    ctx.beginPath();
    if (isWarRig) {
      ctx.roundRect ? ctx.roundRect(x, y, w, h, 5) : ctx.rect(x, y, w, h);
    } else {
      ctx.moveTo(x + w * 0.12, y + 2);
      ctx.lineTo(x + w * 0.88, y + 2);
      ctx.lineTo(x + w, y + h * 0.35);
      ctx.lineTo(x + w * 0.92, y + h - 2);
      ctx.lineTo(x + w * 0.08, y + h - 2);
      ctx.lineTo(x, y + h * 0.35);
      ctx.closePath();
    }
    ctx.fill();

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = isWarRig ? 2.4 : 1.5;
    ctx.stroke();

    ctx.fillStyle = '#f87171';
    ctx.fillRect(cx - w * 0.25, y + h * 0.2, w * 0.5, 3);

    ctx.fillStyle = '#111827';
    ctx.fillRect(x + w * 0.18, y + h * 0.42, w * 0.64, h * 0.32);

    ctx.restore();
  }

  function drawWakanSubmarine(ctx, x, y, w, h, tier) {
    ctx.save();
    const cx = x + w / 2;
    const cy = y + h / 2;

    const coneLen = h * (0.55 + tier * 0.15);
    const beamGrad = ctx.createLinearGradient(cx, y, cx, y - coneLen);
    beamGrad.addColorStop(0, tier === 3 ? 'rgba(250,204,21,0.34)' : 'rgba(103,232,249,0.28)');
    beamGrad.addColorStop(1, 'rgba(103,232,249,0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.18, y);
    ctx.lineTo(cx - w * (0.45 + tier * 0.1), y - coneLen);
    ctx.lineTo(cx + w * (0.45 + tier * 0.1), y - coneLen);
    ctx.lineTo(cx + w * 0.18, y);
    ctx.closePath();
    ctx.fill();

    const hullGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    if (tier === 1) {
      hullGrad.addColorStop(0, '#eab308');
      hullGrad.addColorStop(1, '#0f766e');
    } else if (tier === 2) {
      hullGrad.addColorStop(0, '#06b6d4');
      hullGrad.addColorStop(1, '#1e293b');
    } else {
      hullGrad.addColorStop(0, '#facc15');
      hullGrad.addColorStop(0.5, '#1e293b');
      hullGrad.addColorStop(1, '#78350f');
    }

    ctx.fillStyle = hullGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.46, h * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.lineWidth = tier === 3 ? 2.4 : 1.6;
    ctx.strokeStyle = tier === 3 ? '#fde047' : '#67e8f9';
    ctx.stroke();

    if (tier >= 2) {
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(x - 2, cy - h * 0.16, 5, h * 0.32);
      ctx.fillRect(x + w - 3, cy - h * 0.16, 5, h * 0.32);
    }

    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(cx, cy - h * 0.06, Math.min(w, h) * 0.16, 0, Math.PI * 2);
    ctx.fill();

    const spin = Math.sin(Date.now() * 0.025) * (w * 0.25);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - Math.abs(spin), y + h + 3);
    ctx.lineTo(cx + Math.abs(spin), y + h + 3);
    ctx.stroke();

    ctx.restore();
  }

  function drawVanguardStarfighter(ctx, x, y, w, h, tier) {
    ctx.save();
    const cx = x + w / 2;
    const cy = y + h / 2;

    ctx.fillStyle = tier === 3 ? '#fde047' : '#38bdf8';
    ctx.beginPath();
    ctx.arc(cx, y + h - 1, Math.max(4, w * (0.12 + tier * 0.03)), 0, Math.PI * 2);
    ctx.fill();

    const wingGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    if (tier === 1) {
      wingGrad.addColorStop(0, '#f8fafc');
      wingGrad.addColorStop(1, '#eab308');
    } else if (tier === 2) {
      wingGrad.addColorStop(0, '#38bdf8');
      wingGrad.addColorStop(0.5, '#f8fafc');
      wingGrad.addColorStop(1, '#eab308');
    } else {
      wingGrad.addColorStop(0, '#facc15');
      wingGrad.addColorStop(0.5, '#0f172a');
      wingGrad.addColorStop(1, '#38bdf8');
    }

    ctx.fillStyle = wingGrad;
    ctx.beginPath();
    ctx.moveTo(cx, y + 1);
    ctx.lineTo(x + w, y + h * 0.72);
    ctx.lineTo(x + w * 0.68, y + h * 0.88);
    ctx.lineTo(cx, y + h * 0.68);
    ctx.lineTo(x + w * 0.32, y + h * 0.88);
    ctx.lineTo(x, y + h * 0.72);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = tier === 3 ? 2.2 : 1.5;
    ctx.stroke();

    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.ellipse(cx, cy, Math.max(3, w * 0.12), Math.max(5, h * 0.2), 0, 0, Math.PI * 2);
    ctx.fill();

    if (tier >= 2) {
      const bots = tier === 3 ? 6 : 3;
      const radius = Math.max(w, h) * 0.42;
      const angleBase = Date.now() * 0.004;
      ctx.fillStyle = '#fde047';
      for (let i = 0; i < bots; i++) {
        const a = angleBase + (i * Math.PI * 2) / bots;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius * 0.65, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  // === 4. 2D SIDE-BRAWLER FLOOR ORBS & UNIFIED COMBAT FLOW (NO EXTRA VILLAINS) ===
  const brawlerOrbs = [];
  const brawlerPopups = [];
  let brawlerTrinityBeat = 1; // 1 = Surge, 2 = Resonance Wing (1.65x), 3 = Golden Lion Surge (2.25x)
  let brawlerComboCount = 0;
  let brawlerLastHitTime = 0;
  let lastPlayerAnchor = null;

  function spawnFloorOrbs(originX, originY, floorY, count = 4, pointValue = 25) {
    for (let i = 0; i < count; i++) {
      brawlerOrbs.push({
        x: originX + (Math.random() - 0.5) * 34,
        y: originY - 12 - Math.random() * 20,
        vx: (Math.random() - 0.5) * 4.4,
        vy: -3.2 - Math.random() * 2.8,
        floorY: floorY,
        radius: i % 3 === 0 ? 7 : 5.5,
        value: pointValue * (brawlerTrinityBeat === 3 ? 2 : 1),
        color: i % 3 === 0 ? '#fde047' : '#38bdf8',
        bornAt: Date.now()
      });
    }
  }

  function addBrawlerPopup(x, y, text, color = '#fde047') {
    brawlerPopups.push({
      x,
      y,
      text,
      color,
      bornAt: Date.now()
    });
  }

  function stepAndRenderBrawlerOrbs(ctx, canvas) {
    if (!canvas) return;
    const now = Date.now();
    const floorY = canvas.height * 0.84;

    // Reset Trinity Surge rhythm if idle > 4.5s
    if (brawlerComboCount > 0 && now - brawlerLastHitTime > 4500) {
      brawlerComboCount = 0;
      brawlerTrinityBeat = 1;
    }

    // Update & render bouncing floor orbs
    for (let i = brawlerOrbs.length - 1; i >= 0; i--) {
      const orb = brawlerOrbs[i];
      if (now - orb.bornAt > 14000) {
        brawlerOrbs.splice(i, 1);
        continue;
      }

      // Gravity + floor bounce
      orb.vy += 0.34;
      orb.x += orb.vx;
      orb.y += orb.vy;

      const targetFloor = orb.floorY || floorY;
      if (orb.y >= targetFloor) {
        orb.y = targetFloor;
        orb.vy = -Math.abs(orb.vy) * 0.48;
        orb.vx *= 0.82;
        if (Math.abs(orb.vy) < 0.7) orb.vy = 0;
      }

      // Magnetic pull toward active brawler fighter
      if (lastPlayerAnchor) {
        const dx = lastPlayerAnchor.cx - orb.x;
        const dy = lastPlayerAnchor.cy - orb.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 115 && dist > 1) {
          orb.x += (dx / dist) * 5.2;
          orb.y += (dy / dist) * 5.2;
        }
        if (dist < 34) {
          window.RFLBridge.addPoints(orb.value);
          addBrawlerPopup(orb.x, orb.y - 12, `+${orb.value} MARROW PTS`, orb.color);
          brawlerOrbs.splice(i, 1);
          continue;
        }
      }

      // Render glowing floor orb + ground shadow
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(orb.x, targetFloor + 4, orb.radius * 0.9, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowColor = orb.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = orb.color;
      ctx.beginPath();
      ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(orb.x - 1.8, orb.y - 1.8, orb.radius * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating point & Trinity beat popups
    for (let i = brawlerPopups.length - 1; i >= 0; i--) {
      const p = brawlerPopups[i];
      const age = now - p.bornAt;
      if (age > 950) {
        brawlerPopups.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - age / 950);
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillStyle = p.color;
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y - age * 0.035);
      ctx.restore();
    }

    // Unified Hub 3-Beat Trinity Surge Meter Banner on Brawler Canvas
    ctx.save();
    const beatLabels = [
      '1/3 SURGE',
      '2/3 RESONANCE WING (1.65x)',
      '3/3 GOLDEN LION SURGE (2.25x)'
    ];
    ctx.fillStyle = 'rgba(9, 13, 22, 0.78)';
    ctx.fillRect(10, 10, 232, 24);
    ctx.strokeStyle = brawlerTrinityBeat === 3 ? '#fde047' : '#38bdf8';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(10, 10, 232, 24);
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.fillStyle = brawlerTrinityBeat === 3 ? '#fde047' : '#7dd3fc';
    ctx.textAlign = 'left';
    ctx.fillText(`⚡ ${beatLabels[brawlerTrinityBeat - 1]} • ORBS: ${brawlerOrbs.length}`, 16, 26);
    ctx.restore();
  }

  // Trigger floor orbs when player attacks or strikes enemies in the 2D brawler
  function triggerBrawlerStrikeOrbs() {
    if (!isBrawlerPage()) return;
    const canvas = document.querySelector('canvas');
    if (!canvas) return;
    const now = Date.now();
    brawlerLastHitTime = now;
    brawlerComboCount += 1;
    brawlerTrinityBeat = brawlerComboCount >= 6 ? 3 : brawlerComboCount >= 3 ? 2 : 1;

    const floorY = canvas.height * 0.84;
    const dropX = lastPlayerAnchor
      ? Math.min(canvas.width - 30, Math.max(30, lastPlayerAnchor.cx + 55))
      : canvas.width * 0.58;

    const orbCount = brawlerTrinityBeat === 3 ? 5 : brawlerTrinityBeat === 2 ? 3 : 2;
    spawnFloorOrbs(dropX, floorY - 45, floorY, orbCount, 25);
  }

  let canvasSkinsInstalled = false;
  function installVanguardCanvasSkins() {
    if (canvasSkinsInstalled || typeof CanvasRenderingContext2D === 'undefined') return;
    canvasSkinsInstalled = true;

    const origFillRect = CanvasRenderingContext2D.prototype.fillRect;
    const origClearRect = CanvasRenderingContext2D.prototype.clearRect;

    CanvasRenderingContext2D.prototype.clearRect = function (x, y, w, h) {
      const res = origClearRect.call(this, x, y, w, h);
      try {
        if (isBrawlerPage() && this.canvas && w >= this.canvas.width * 0.8) {
          stepAndRenderBrawlerOrbs(this, this.canvas);
        }
      } catch (e) {}
      return res;
    };

    CanvasRenderingContext2D.prototype.fillRect = function (x, y, w, h) {
      try {
        const sector = detectSectorFromPage();
        const tier = getActiveVisualTier(sector);
        const fillStr = typeof this.fillStyle === 'string' ? this.fillStyle.toLowerCase() : '';

        // Track active player fighter position in 2D brawler for orb magnet pickup
        if (sector === 'BRAWLER' && w >= 20 && h >= 32 && w <= 120 && h <= 160) {
          if (
            fillStr.includes('#00f') ||
            fillStr.includes('cyan') ||
            fillStr.includes('#38bdf8') ||
            fillStr.includes('#2563eb') ||
            fillStr.includes('#eab308')
          ) {
            lastPlayerAnchor = { cx: x + w / 2, cy: y + h / 2, bottom: y + h };
          }
        }

        // Upgrade player / enemy / sub / starfighter rectangles while preserving exact (x, y, w, h)
        if (w >= 18 && h >= 18 && w <= 160 && h <= 160) {
          const isCyanPlayer =
            fillStr.includes('#00f') ||
            fillStr.includes('cyan') ||
            fillStr.includes('#22d3ee') ||
            fillStr.includes('#38bdf8') ||
            fillStr.includes('#06b6d4');
          const isYellowCraft =
            fillStr.includes('#ff0') ||
            fillStr.includes('yellow') ||
            fillStr.includes('#facc15') ||
            fillStr.includes('#eab308');
          const isRedEnemy =
            fillStr.includes('#f00') ||
            fillStr.includes('red') ||
            fillStr.includes('#ef4444') ||
            fillStr.includes('#dc2626');

          if (sector === 'WAKAN_SUB' && (isCyanPlayer || isYellowCraft)) {
            drawWakanSubmarine(this, x, y, w, h, tier);
            return;
          }
          if (sector === 'STARFLEET' && (isYellowCraft || isCyanPlayer)) {
            drawVanguardStarfighter(this, x, y, w, h, tier);
            return;
          }
          if (sector === '313_GRID' && isCyanPlayer) {
            drawVanguardCar(this, x, y, w, h, tier, isBoostingNow());
            return;
          }
          if ((sector === '313_GRID' || sector === 'WAKAN_SUB' || sector === 'STARFLEET') && isRedEnemy) {
            const isWarRig = w >= 55 || h >= 55;
            drawSyndicateVehicle(this, x, y, w, h, isWarRig);
            return;
          }
        }
      } catch (e) {
        // Fallback safely to standard fillRect
      }
      return origFillRect.call(this, x, y, w, h);
    };
  }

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
    const href = ((el.getAttribute && el.getAttribute('href')) || '').toLowerCase();

    if (
      text.includes('3D COMMAND DECK') ||
      text.includes('GLOBE COMMAND DECK') ||
      href.includes('command-deck') ||
      href.includes('globe-nexus') ||
      href.endsWith('/games.html')
    ) {
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      routeToCommandDeck();
      return;
    }

    if (text.includes('1. DETROIT') || text.includes('313 GRID')) {
      activeSector = '313_GRID';
    } else if (text.includes('2. WAKAN') || text.includes('WAKAN TRENCH')) {
      activeSector = 'WAKAN_SUB';
    } else if (text.includes('3. FLEET') || text.includes('STARFLEET')) {
      activeSector = 'STARFLEET';
    } else if (text.includes('4. APEX') || text.includes('SIDE BRAWLER')) {
      activeSector = 'BRAWLER';
    }

    // Spawn floor Marrow Orbs & advance 3-Beat Trinity Surge on brawler attack/finisher buttons
    if (
      isBrawlerPage() &&
      (text.includes('ATTACK') ||
        text.includes('STRIKE') ||
        text.includes('PUNCH') ||
        text.includes('KICK') ||
        text.includes('SPECIAL') ||
        text.includes('SURGE') ||
        text.includes('FINISHER') ||
        text.includes('BOLT'))
    ) {
      triggerBrawlerStrikeOrbs();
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

  // Also support keyboard strikes (Space / J / K / Z / X) inside the 2D Brawler
  document.addEventListener('keydown', function (e) {
    if (!isBrawlerPage()) return;
    if ([' ', 'j', 'k', 'z', 'x', 'Enter'].includes(e.key)) {
      triggerBrawlerStrikeOrbs();
    }
  });

  function injectHUD() {
    window.RFLBridge.syncAutoTiers();
    installVanguardCanvasSkins();
    focusCommandDeckIfRequested();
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

  installVanguardCanvasSkins();
  document.addEventListener('pointerdown', handleNavAndSectorTriggers, true);
  document.addEventListener('click', handleNavAndSectorTriggers, true);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectHUD);
  } else {
    injectHUD();
  }
})();
