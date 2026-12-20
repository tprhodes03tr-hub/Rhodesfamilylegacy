/**
 * vanguard-brawler-patch.js
 * Complete Side-Brawler Patch for Rhodes Family Legacy (Unified Combat Portal)
 * Version: 2026-12-20.unified-combat-v4
 *
 * - Zero routing impact (Games.html / Marrow Matrix completely untouched)
 * - Keeps Vespera in VILLAIN_OPTIONS & preserves Xochitl / Zokito / Zoqquonet aliases
 * - Aura-matched shields for ALL Vanguard heroes (Marcus Prime absorbs impact, capped 1.85x)
 * - Kofi Osei persistent golden Anvil Hammer + ground vibration + golden pulse
 * - Amina Zazzau spear-raise lightning surge + returning boomerang spear
 * - Wakan dramatic layered curling tsunami + hydro-net freeze
 * - Zokito wing-glide dagger barrage & Trinity Surge vortex -> beam -> Solar Lion charge
 * - Villain phase gates (70% & 35% HP), Chrono-Lock blinks & clock shatter before banners
 * - Grounded feet, rolling Marrow Orbs with labels + wallet sync, aggressive spaced droids
 */
(function () {
  'use strict';

  const PATCH_VERSION = '2026-12-20.unified-combat-v4';

  // ---------------------------------------------------------------------------
  // 1) HERO ALIASES & AURA/SHIELD PALETTES
  // ---------------------------------------------------------------------------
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
    'kofi osei': 'kofi',
    amina: 'amina',
    'amina zazzau': 'amina'
  };

  const HERO_AURA_COLORS = {
    marcus: '#38bdf8',    // Electric blue (kinetic absorber)
    kofi: '#f59e0b',      // Solar gold (Gold-Smith)
    amina: '#a855f7',     // Uniform/aura violet-gold
    xochitl: '#fb923c',   // Obsidian-sun fiery gold (Zokito)
    wakan: '#06b6d4',     // Tidal cyan/aqua
    sundiata: '#facc15',  // Solar Lion gold
    default: '#38bdf8'
  };

  function resolveHeroId(rawName) {
    const key = String(rawName || '').trim().toLowerCase();
    return HERO_ALIASES[key] || key;
  }

  function getHeroShieldColor(rawName) {
    const id = resolveHeroId(rawName);
    return HERO_AURA_COLORS[id] || HERO_AURA_COLORS.default;
  }

  function detectActiveHeroId(fallbackArg) {
    const gs = window.gameState;
    const raw =
      (gs && (gs.activeHeroId || gs.heroId || (gs.hero && (gs.hero.id || gs.hero.name)))) ||
      fallbackArg ||
      '';
    const mapped = resolveHeroId(raw);
    if (HERO_AURA_COLORS[mapped]) return mapped;

    // Fallback: inspect HUD / log text if gameState uses custom labels like "Sovereign Custom"
    const hudText = (document.body && document.body.innerText) || '';
    const lower = hudText.toLowerCase();
    if (lower.includes('kofi osei') || lower.includes('crucible hammer')) return 'kofi';
    if (lower.includes('amina zazzau')) return 'amina';
    if (lower.includes('wakan') || lower.includes('guacan')) return 'wakan';
    if (lower.includes('zokito') || lower.includes('xochitl')) return 'xochitl';
    if (lower.includes('sundiata')) return 'sundiata';
    return mapped || 'marcus';
  }

  // ---------------------------------------------------------------------------
  // 2) REGISTER VESPERA SAFELY
  // ---------------------------------------------------------------------------
  function registerVespera() {
    if (!Array.isArray(window.VILLAIN_OPTIONS)) return;
    const exists = window.VILLAIN_OPTIONS.some((v) =>
      String(v.id || v.name || '').toLowerCase().includes('vespera')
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

  // ---------------------------------------------------------------------------
  // 3) PATCH COMBAT STATE (SHARED BY STORY MODE & HERO VS. VILLAIN / GAUNTLET)
  // ---------------------------------------------------------------------------
  const PATCH_FX = {
    marcusCharge: 0,        // 0..1 -> up to 1.85x damage multiplier
    vfx: [],                // Active beams, spears, hammers, waves, wings, clocks
    orbs: [],               // Ground-rolling Marrow Orbs with labels
    popups: [],             // Floating point/status callouts
    droids: [],             // Spaced, aggressive Story Mode procedural droids
    bossPhaseTriggered: {}, // Tracks 70% / 35% / KO shatter gates per boss instance
    breathPhase: 0,
    chronoAiTimer: 1.4,
    chronoSide: 1,          // 1 = right/front, -1 = behind hero
    chronoTelegraph: 0,
    droidAttackTimer: 1.6,
    koHoldRemaining: 0,
    koHoldBossKey: '',
    hiddenBannerEls: [],
    lastStrikeAt: 0
  };

  window.RFL_PATCH_FX = PATCH_FX;

  function getGroundY(canvas) {
    return Math.max(48, (canvas ? canvas.height : 280) - 38);
  }

  function addVfx(effect) {
    PATCH_FX.vfx.push(Object.assign({ age: 0, life: 0.7 }, effect));
  }

  function addPopup(x, y, text, color) {
    PATCH_FX.popups.push({
      x,
      y,
      vy: -26,
      text,
      color: color || '#fde047',
      age: 0,
      life: 1.2
    });
  }

  function creditSharedWallet(pts, heal) {
    const gs = window.gameState;
    if (gs && typeof gs.score === 'number') gs.score += pts;
    if (heal && gs && typeof gs.heroHp === 'number') {
      gs.heroHp = Math.min(gs.heroMaxHp || 100, gs.heroHp + heal);
    }
    try {
      const raw = localStorage.getItem('rhodes_legacy_wallet');
      if (raw) {
        const wallet = JSON.parse(raw);
        if (wallet && typeof wallet === 'object') {
          wallet.hubPoints = (Number(wallet.hubPoints) || 0) + Math.round(pts * 0.25);
          localStorage.setItem('rhodes_legacy_wallet', JSON.stringify(wallet));
        }
      }
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  // Spawn a color-coded Marrow Orb rolling on the floor
  function spawnMarrowOrb(x, groundY, forceType) {
    const roll = Math.random();
    let type = forceType || 'cyan';
    if (!forceType) {
      if (roll < 0.3) type = 'gold';
      else if (roll < 0.54) type = 'emerald';
      else type = 'cyan';
    }
    const palette = {
      gold: { color: '#facc15', glow: 'rgba(250,204,21,0.95)', pts: 250, heal: 0, label: '+250 MARROW' },
      cyan: { color: '#38bdf8', glow: 'rgba(56,189,248,0.95)', pts: 100, heal: 0, label: '+100 PTS' },
      emerald: { color: '#10b981', glow: 'rgba(16,185,129,0.95)', pts: 50, heal: 14, label: '+14 HP' }
    }[type];

    PATCH_FX.orbs.push({
      x: x + (Math.random() - 0.5) * 32,
      y: groundY - 8,
      vx: (Math.random() - 0.5) * 3.2,
      r: type === 'gold' ? 9 : 7.5,
      spin: 0,
      type,
      color: palette.color,
      glow: palette.glow,
      pts: palette.pts,
      heal: palette.heal,
      label: palette.label,
      life: 16
    });
  }

  // Public hooks so the portal or external scripts can trigger orbs/kills directly
  window.RFLDropMarrowOrb = function (x, forceType) {
    const canvas = document.getElementById('gameCanvas') || document.querySelector('canvas');
    const gy = getGroundY(canvas);
    const ox = typeof x === 'number' ? x : (canvas ? canvas.width * 0.65 : 260);
    spawnMarrowOrb(ox, gy, forceType);
  };

  window.RFLOnEnemyDefeated = function (x, isBoss) {
    const canvas = document.getElementById('gameCanvas') || document.querySelector('canvas');
    const gy = getGroundY(canvas);
    const ox = typeof x === 'number' ? x : (canvas ? canvas.width * 0.72 : 300);
    spawnMarrowOrb(ox, gy, isBoss ? 'gold' : undefined);
    if (isBoss) spawnMarrowOrb(ox - 26, gy, 'cyan');
  };

  // Spawn and space Story Mode procedural droids so they flank instead of clumping
  function ensureStoryDroids(canvas) {
    if (!canvas) return;
    const gs = window.gameState;
    const isStory = !gs || gs.mode !== 'versus';
    if (!isStory) return;

    const groundY = getGroundY(canvas);
    const alive = PATCH_FX.droids.filter((d) => d.hp > 0);
    if (alive.length < 3 && (!gs || !gs.paused)) {
      const w = canvas.width;
      const slotOffsets = [64, 124, 184];
      const slot = slotOffsets[alive.length % slotOffsets.length];
      PATCH_FX.droids.push({
        id: 'droid_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        x: Math.min(w - 42, w - slot),
        y: groundY,
        hp: 42,
        maxHp: 42,
        vx: -0.95,
        flash: 0,
        frozen: 0,
        telegraph: 0,
        attackCd: 1.2 + Math.random() * 1.0,
        seed: Math.random() * Math.PI * 2
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 4) HERO & VILLAIN SIGNATURE VFX TRIGGERS
  // ---------------------------------------------------------------------------
  function triggerHeroMoveVfx(heroId, canvas, moveType) {
    if (!canvas) return;
    const w = canvas.width;
    const groundY = getGroundY(canvas);
    const heroX = (window.gameState && window.gameState.heroX) || w * 0.22;
    const heroY = (window.gameState && window.gameState.heroY) || groundY;
    PATCH_FX.lastStrikeAt = performance.now();

    if (heroId === 'xochitl') {
      addVfx({
        type: 'zokito_glide',
        x: Math.min(w - 70, heroX + 145),
        y: Math.max(52, heroY - 95),
        endX: Math.max(60, heroX - 15),
        life: 1.5
      });
    } else if (heroId === 'amina') {
      const strikeX = Math.min(w - 50, Math.max(heroX + 95, w * 0.66));
      addVfx({ type: 'amina_spear_raise', x: heroX + 8, y: heroY - 38, life: 0.45 });
      addVfx({ type: 'sky_lightning', x: strikeX, y: 0, groundY, life: 0.72 });
      addVfx({ type: 'boomerang_spear', x: heroX + 20, y: heroY - 28, maxX: w * 0.88, life: 1.1 });
    } else if (heroId === 'kofi') {
      addVfx({ type: 'kofi_hammer', x: heroX + 26, y: heroY - 18, groundY, life: 0.85 });
      addVfx({ type: 'golden_pulse', x: heroX + 34, y: groundY, maxR: w * 0.88, life: 0.95 });
    } else if (heroId === 'wakan') {
      addVfx({ type: 'tidal_wave', x: heroX + 16, y: groundY, life: 1.45 });
      addVfx({ type: 'hydro_net', x: w * 0.68, y: groundY - 38, life: 1.25 });
      PATCH_FX.droids.forEach((d) => { d.frozen = 1.25; });
    } else if (heroId === 'marcus') {
      const mult = 1 + Math.min(0.85, PATCH_FX.marcusCharge * 0.85);
      addVfx({
        type: 'marcus_bolt',
        x: heroX + 24,
        y: heroY - 30,
        endX: w - 36,
        thick: 3.5 + mult * 3.5,
        life: 0.48
      });
      if (moveType === 'special' || PATCH_FX.marcusCharge > 0) {
        PATCH_FX.marcusCharge = 0;
      }
    } else if (heroId === 'sundiata' || moveType === 'trinity') {
      addVfx({
        type: 'trinity_solar_lion',
        x: heroX + 30,
        y: heroY - 34,
        w,
        life: 1.75
      });
    }
  }

  function triggerVillainMoveVfx(bossId, canvas, phaseTag) {
    if (!canvas) return;
    const w = canvas.width;
    const groundY = getGroundY(canvas);
    const heroX = (window.gameState && window.gameState.heroX) || w * 0.22;
    const key = String(bossId || '').toLowerCase();

    if (key.includes('void') || key.includes('nanami') || key.includes('nnamdi')) {
      addVfx({ type: 'reverse_trinity_beam', x: w - 44, y: groundY - 34, w, life: 1.65 });
      addPopup(w * 0.72, groundY - 76, 'VOID TRINITY!', '#c084fc');
    } else if (key.includes('chrono')) {
      const targetX = phaseTag === 'behind' ? Math.max(48, heroX - 66) : Math.min(w - 56, heroX + 92);
      addVfx({ type: 'chrono_shift', fromX: w * 0.65, toX: targetX, y: groundY - 32, life: 0.75 });
      addPopup(targetX, groundY - 74, 'TIME SHIFT!', '#fde047');
      if (phaseTag === 'defeat') {
        const pieces = [];
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2;
          const spd = 85 + Math.random() * 130;
          pieces.push({
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd * 0.7 - 70,
            r: 5 + (i % 3) * 3.5,
            isGear: i % 2 === 0,
            rot: Math.random() * Math.PI * 2
          });
        }
        addVfx({ type: 'clock_shatter', x: targetX, y: groundY - 34, groundY, life: 1.9, pieces });
        spawnMarrowOrb(targetX, groundY, 'gold');
      }
    } else if (key.includes('dread')) {
      addVfx({ type: 'dread_wave', x: w * 0.72, y: groundY, maxR: w * 0.75, life: 1.05 });
      addPopup(w * 0.7, groundY - 72, 'HARMONIC LOCK!', '#f472b6');
    } else if (key.includes('apex') || key.includes('volt')) {
      addVfx({ type: 'apex_arc', x: w * 0.75, y: groundY - 34, endX: heroX, life: 0.55 });
      addPopup(w * 0.65, groundY - 72, 'ARC SHOCK!', '#38bdf8');
    } else if (key.includes('prism')) {
      addVfx({ type: 'prism_blink', x: heroX + 68, y: groundY - 34, life: 0.7 });
      addPopup(heroX + 68, groundY - 72, 'PHASE BLINK!', '#a855f7');
    }
  }

  // Temporarily hold victory/Payhip modals so Chrono-Lock clock shatter & moves play out first
  function holdVictoryBannerForShatter(durationSec, bossKey) {
    PATCH_FX.koHoldRemaining = Math.max(PATCH_FX.koHoldRemaining, durationSec);
    PATCH_FX.koHoldBossKey = bossKey;

    const candidates = Array.from(document.querySelectorAll('div, section, aside, dialog')).filter((el) => {
      if (el.id === 'rfl-bridge-modal' || el.closest('#rfl-bridge-modal')) return false;
      const txt = (el.textContent || '').toLowerCase();
      const visible = el.offsetParent !== null || getComputedStyle(el).display !== 'none';
      return (
        visible &&
        (txt.includes('payhip') || txt.includes('resonance restored') || txt.includes('victory')) &&
        txt.length < 700
      );
    });

    candidates.forEach((el) => {
      if (!PATCH_FX.hiddenBannerEls.some((item) => item.el === el)) {
        PATCH_FX.hiddenBannerEls.push({ el, prevVisibility: el.style.visibility });
        el.style.visibility = 'hidden';
      }
    });
  }

  function releaseHeldVictoryBanner() {
    PATCH_FX.hiddenBannerEls.forEach(({ el, prevVisibility }) => {
      el.style.visibility = prevVisibility || '';
    });
    PATCH_FX.hiddenBannerEls = [];
  }

  // ---------------------------------------------------------------------------
  // 5) SAFE EXECUTE STRIKE WRAPPER (GUARDS, SHIELDS, PHASE GATES, DROIDS)
  // ---------------------------------------------------------------------------
  function installSafeExecuteStrike() {
    if (typeof window.executeStrike !== 'function') return false;
    if (window.executeStrike.__rflRestored) return true;

    const originalExecuteStrike = window.executeStrike;

    function wrappedExecuteStrike(...args) {
      const gs = window.gameState;
      if (gs && typeof gs === 'object') {
        gs.powersLocked = false;
        gs.surgeLocked = false;
      }

      if (args[0] && typeof args[0] === 'string') {
        const mapped = resolveHeroId(args[0]);
        if (mapped) args[0] = mapped;
      }

      const canvas = document.getElementById('gameCanvas') || document.querySelector('canvas');
      const groundY = getGroundY(canvas);
      const activeHero = detectActiveHeroId(args[0]);

      const beforeHp = gs && gs.enemy ? gs.enemy.hp : null;
      const result = originalExecuteStrike.apply(this, args);

      triggerHeroMoveVfx(activeHero, canvas, args[0] === 'trinity' ? 'trinity' : 'strike');

      // Hit Story Mode procedural droids and roll Marrow Orbs on defeat
      let killedAny = false;
      PATCH_FX.droids.forEach((d) => {
        if (d.hp > 0) {
          const dmg = activeHero === 'marcus' ? 18 * (1 + PATCH_FX.marcusCharge * 0.85) : 18;
          d.hp -= dmg;
          d.flash = 0.24;
          if (d.hp <= 0) {
            killedAny = true;
            spawnMarrowOrb(d.x, groundY);
            addPopup(d.x, groundY - 48, 'ORB DROP!', '#38bdf8');
          }
        }
      });
      if (!killedAny && Math.random() < 0.35 && canvas) {
        spawnMarrowOrb(canvas.width * 0.62, groundY);
      }
      PATCH_FX.droids = PATCH_FX.droids.filter((d) => d.hp > 0 || d.flash > 0);

      // Boss Phase Gates (70%, 35%, and Chrono-Lock KO shatter before banners)
      if (gs && gs.enemy && gs.enemy.maxHp) {
        const eId = String(gs.enemy.id || gs.enemy.name || 'boss');
        const ratio = gs.enemy.hp / gs.enemy.maxHp;
        const trig = PATCH_FX.bossPhaseTriggered[eId] || (PATCH_FX.bossPhaseTriggered[eId] = {});

        if (beforeHp !== null && ratio <= 0.7 && !trig.p70 && gs.enemy.hp > 0) {
          trig.p70 = true;
          gs.enemy.hp = Math.max(gs.enemy.hp, gs.enemy.maxHp * 0.68);
          triggerVillainMoveVfx(eId, canvas, 'p70');
        } else if (beforeHp !== null && ratio <= 0.35 && !trig.p35 && gs.enemy.hp > 0) {
          trig.p35 = true;
          gs.enemy.hp = Math.max(gs.enemy.hp, gs.enemy.maxHp * 0.33);
          triggerVillainMoveVfx(eId, canvas, 'p35');
        } else if (gs.enemy.hp <= 0 && !trig.defeat) {
          trig.defeat = true;
          spawnMarrowOrb(canvas ? canvas.width * 0.72 : 300, groundY, 'gold');
          if (eId.toLowerCase().includes('chrono')) {
            triggerVillainMoveVfx(eId, canvas, 'defeat');
            holdVictoryBannerForShatter(1.9, eId);
          }
        }
      }

      syncTrinitySurgeButton();
      return result;
    }

    wrappedExecuteStrike.__rflRestored = true;
    wrappedExecuteStrike.__original = originalExecuteStrike;
    window.executeStrike = wrappedExecuteStrike;
    return true;
  }

  window.RFLRecordShieldHit = function (heroName) {
    const id = resolveHeroId(heroName || detectActiveHeroId());
    if (id === 'marcus') {
      PATCH_FX.marcusCharge = Math.min(1, PATCH_FX.marcusCharge + 0.34);
    }
  };

  // ---------------------------------------------------------------------------
  // 6) CANVAS OVERLAY RENDERER (DROIDS, ORBS, SHIELDS, BREATHING & SIGNATURES)
  // ---------------------------------------------------------------------------
  function startOverlayLoop() {
    let lastTime = performance.now();

    function tick(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      PATCH_FX.breathPhase += dt * 2.6;

      if (PATCH_FX.koHoldRemaining > 0) {
        PATCH_FX.koHoldRemaining = Math.max(0, PATCH_FX.koHoldRemaining - dt);
        if (PATCH_FX.koHoldRemaining === 0) {
          releaseHeldVictoryBanner();
        }
      }

      const canvas = document.getElementById('gameCanvas') || document.querySelector('canvas');
      if (canvas && canvas.getContext) {
        const ctx = canvas.getContext('2d');
        const gs = window.gameState;
        const w = canvas.width;
        const h = canvas.height;
        const groundY = getGroundY(canvas);

        if (w > 0 && h > 0 && ctx) {
          ctx.save();

          const heroX = (gs && gs.heroX) || w * 0.22;
          const heroY = (gs && gs.heroY) || groundY;
          const activeHero = detectActiveHeroId();

          // A) Aggressive Chrono-Lock Time-Shift Cadence (Story & Versus/Gauntlet)
          if (gs && gs.enemy && !gs.paused && gs.enemy.hp > 0) {
            const eKey = String(gs.enemy.id || gs.enemy.name || '').toLowerCase();
            if (eKey.includes('chrono')) {
              PATCH_FX.chronoAiTimer -= dt;
              if (PATCH_FX.chronoAiTimer <= 0.32 && PATCH_FX.chronoAiTimer > 0) {
                PATCH_FX.chronoTelegraph = 0.32;
              }
              if (PATCH_FX.chronoAiTimer <= 0) {
                PATCH_FX.chronoSide *= -1;
                PATCH_FX.chronoAiTimer = 1.65;
                triggerVillainMoveVfx(eKey, canvas, PATCH_FX.chronoSide < 0 ? 'behind' : 'front');
                if (typeof gs.enemy.x === 'number') {
                  gs.enemy.x =
                    PATCH_FX.chronoSide < 0
                      ? Math.max(36, heroX - 64)
                      : Math.min(w - 48, heroX + 94);
                }
                if (typeof gs.heroHp === 'number' && !gs.isGuarding) {
                  gs.heroHp = Math.max(1, gs.heroHp - 5);
                } else if (gs.isGuarding) {
                  window.RFLRecordShieldHit(activeHero);
                }
              }
            }
          }

          // B) Story Mode Articulated Droids with Separation & Attack Cooldowns
          ensureStoryDroids(canvas);
          PATCH_FX.droidAttackTimer -= dt;
          PATCH_FX.droids.forEach((d, idx) => {
            if (d.hp <= 0) {
              d.flash -= dt;
              return;
            }
            if (d.frozen > 0) {
              d.frozen -= dt;
            } else if (!gs || !gs.paused) {
              const targetX = heroX + 54 + idx * 44;
              if (d.x > targetX) d.x += d.vx;
              else if (d.x < targetX - 18) d.x += 0.4;

              PATCH_FX.droids.forEach((other, oIdx) => {
                if (oIdx !== idx && other.hp > 0 && Math.abs(other.x - d.x) < 34) {
                  d.x += d.x < other.x ? -1.1 : 1.1;
                }
              });

              d.attackCd -= dt;
              if (d.attackCd <= 0.3 && d.attackCd > 0) {
                d.telegraph = d.attackCd;
              }
              if (d.attackCd <= 0) {
                d.attackCd = 1.9 + idx * 0.45;
                d.telegraph = 0;
                addVfx({ type: 'droid_shot', x: d.x - 10, y: groundY - 26, endX: heroX + 10, life: 0.28 });
                if (gs && typeof gs.heroHp === 'number') {
                  if (gs.isGuarding) {
                    window.RFLRecordShieldHit(activeHero);
                  } else {
                    gs.heroHp = Math.max(1, gs.heroHp - 3.5);
                  }
                }
              }
            }
            if (d.flash > 0) d.flash -= dt;
            if (d.telegraph > 0) d.telegraph -= dt;

            const breath = 1 + Math.sin(PATCH_FX.breathPhase + d.seed) * 0.035;
            const stride = d.frozen > 0 ? 0 : Math.sin(now * 0.009 + d.seed) * 5;
            ctx.save();
            ctx.translate(d.x, groundY);

            ctx.fillStyle = 'rgba(0,0,0,0.45)';
            ctx.beginPath();
            ctx.ellipse(0, 2, 18, 5, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.scale(1 / breath, breath);
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(-10, -12, 7, 12 + stride * 0.25);
            ctx.fillRect(3, -12, 7, 12 - stride * 0.25);
            ctx.fillStyle = d.flash > 0 ? '#ffffff' : d.frozen > 0 ? '#38bdf8' : '#334155';
            ctx.strokeStyle = d.telegraph > 0 ? '#f97316' : '#94a3b8';
            ctx.lineWidth = d.telegraph > 0 ? 2.5 : 1.5;
            ctx.beginPath();
            ctx.roundRect(-16, -38, 32, 26, 4);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(-10, -50, 20, 12);
            ctx.fillStyle = d.telegraph > 0 ? '#f97316' : d.frozen > 0 ? '#bae6fd' : '#ef4444';
            ctx.fillRect(-7, -46, 14, 4);

            if (d.frozen > 0) {
              ctx.strokeStyle = 'rgba(56, 189, 248, 0.9)';
              ctx.lineWidth = 1.3;
              for (let gx = -18; gx <= 18; gx += 9) {
                ctx.beginPath();
                ctx.moveTo(gx, -52);
                ctx.lineTo(gx, 2);
                ctx.stroke();
              }
            }
            ctx.restore();
          });

          // C) Ground-Rolling Color-Coded Marrow Orbs + Value Labels
          PATCH_FX.orbs.forEach((orb) => {
            orb.life -= dt;
            orb.x += orb.vx;
            orb.vx *= 0.94;
            orb.spin += dt * 5;
            orb.y = groundY - orb.r + 1;

            const dx = heroX - orb.x;
            if (Math.abs(dx) < 130) {
              orb.x += Math.sign(dx) * Math.min(Math.abs(dx), 4.0);
            }

            if (Math.abs(dx) < 34) {
              orb.life = 0;
              addPopup(heroX, groundY - 64, orb.label, orb.color);
              creditSharedWallet(orb.pts, orb.heal);
            }

            ctx.save();
            ctx.shadowBlur = 14;
            ctx.shadowColor = orb.glow;
            ctx.fillStyle = orb.color;
            ctx.beginPath();
            ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.3;
            ctx.stroke();

            ctx.shadowBlur = 0;
            ctx.font = 'bold 9px monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = orb.color;
            ctx.fillText(orb.label, orb.x, orb.y - orb.r - 6);
            ctx.restore();
          });
          PATCH_FX.orbs = PATCH_FX.orbs.filter((o) => o.life > 0);

          // D) Persistent Golden Anvil Hammer for Kofi Osei (idle & swing)
          if (activeHero === 'kofi') {
            const sinceStrike = (now - PATCH_FX.lastStrikeAt) / 1000;
            const swingAngle =
              sinceStrike < 0.55
                ? -1.35 + (sinceStrike / 0.55) * 2.25
                : -0.45 + Math.sin(PATCH_FX.breathPhase) * 0.08;
            ctx.save();
            ctx.translate(heroX + 24, heroY - 26);
            ctx.rotate(swingAngle);
            ctx.shadowBlur = 14;
            ctx.shadowColor = 'rgba(245, 158, 11, 0.85)';
            ctx.fillStyle = '#78350f';
            ctx.fillRect(-3, -34, 6, 40);
            ctx.fillStyle = '#f59e0b';
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.roundRect(-16, -46, 32, 16, 3);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // E) Active Hero Shield Aura (aura-matched across all Vanguard heroes)
          if (gs && (gs.isGuarding || gs.heroShieldActive)) {
            const sColor = getHeroShieldColor(activeHero);
            ctx.save();
            ctx.strokeStyle = sColor;
            ctx.fillStyle = sColor + '2c';
            ctx.lineWidth = activeHero === 'marcus' ? 3 + PATCH_FX.marcusCharge * 3 : 2.8;
            ctx.shadowBlur = 16;
            ctx.shadowColor = sColor;
            ctx.beginPath();
            ctx.arc(heroX + 6, heroY - 24, 35, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // F) Signature Move VFX
          PATCH_FX.vfx.forEach((fx) => {
            fx.age += dt;
            const t = Math.min(1, fx.age / fx.life);

            if (fx.type === 'tidal_wave') {
              const wx = fx.x + t * (w - 10);
              const waveH = 68 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.78 + 0.22);
              ctx.save();
              // Undertow base
              ctx.fillStyle = 'rgba(8, 145, 178, 0.45)';
              ctx.fillRect(Math.max(0, wx - 96), groundY - 12, 96, 14);

              // Curling barrel gradient
              const grad = ctx.createLinearGradient(wx - 68, groundY - waveH, wx + 24, groundY);
              grad.addColorStop(0, 'rgba(6, 182, 212, 0.12)');
              grad.addColorStop(0.5, 'rgba(14, 165, 233, 0.85)');
              grad.addColorStop(0.85, 'rgba(125, 211, 252, 0.94)');
              grad.addColorStop(1, 'rgba(240, 249, 255, 0.98)');
              ctx.shadowBlur = 18;
              ctx.shadowColor = '#22d3ee';
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.moveTo(wx - 74, groundY);
              ctx.quadraticCurveTo(wx - 48, groundY - waveH * 1.22, wx + 10, groundY - waveH * 0.85);
              ctx.quadraticCurveTo(wx + 34, groundY - waveH * 0.35, wx + 22, groundY);
              ctx.closePath();
              ctx.fill();

              // Curling crest lip & foam streaks
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.moveTo(wx - 44, groundY - waveH * 1.02);
              ctx.quadraticCurveTo(wx - 10, groundY - waveH * 1.18, wx + 16, groundY - waveH * 0.78);
              ctx.stroke();

              for (let s = 0; s < 9; s++) {
                const sx = wx - 42 + s * 8 + Math.sin(now * 0.025 + s) * 7;
                const sy = groundY - waveH - ((fx.age * 95 + s * 13) % 34);
                ctx.fillStyle = s % 2 === 0 ? '#ffffff' : '#bae6fd';
                ctx.beginPath();
                ctx.arc(sx, sy, 2.4, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            } else if (fx.type === 'amina_spear_raise') {
              ctx.save();
              ctx.translate(fx.x, fx.y);
              ctx.rotate(-0.45);
              ctx.strokeStyle = '#fde047';
              ctx.shadowBlur = 18;
              ctx.shadowColor = '#a855f7';
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.moveTo(0, 26);
              ctx.lineTo(0, -34);
              ctx.stroke();
              ctx.restore();
            } else if (fx.type === 'sky_lightning') {
              ctx.save();
              ctx.strokeStyle = '#fef08a';
              ctx.shadowBlur = 24;
              ctx.shadowColor = '#38bdf8';
              ctx.lineWidth = 5 * (1 - t);
              ctx.beginPath();
              ctx.moveTo(fx.x, 0);
              ctx.lineTo(fx.x - 18, groundY * 0.32);
              ctx.lineTo(fx.x + 14, groundY * 0.64);
              ctx.lineTo(fx.x - 8, groundY);
              ctx.stroke();
              // Ground scorch flash
              ctx.fillStyle = `rgba(250, 204, 21, ${(1 - t) * 0.55})`;
              ctx.beginPath();
              ctx.ellipse(fx.x - 8, groundY, 34 * (0.4 + t), 7, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
            } else if (fx.type === 'boomerang_spear') {
              const arcT = Math.sin(t * Math.PI);
              const bx = fx.x + arcT * (fx.maxX - fx.x);
              const by = fx.y - arcT * 24;
              ctx.save();
              ctx.translate(bx, by);
              ctx.rotate(t * Math.PI * 6);
              ctx.strokeStyle = '#e879f9';
              ctx.shadowBlur = 14;
              ctx.shadowColor = '#a855f7';
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.moveTo(-22, 0);
              ctx.lineTo(22, 0);
              ctx.stroke();
              ctx.restore();
            } else if (fx.type === 'kofi_hammer') {
              ctx.save();
              ctx.translate(fx.x, fx.y);
              ctx.rotate(-1.35 + t * 2.3);
              ctx.shadowBlur = 18;
              ctx.shadowColor = '#f59e0b';
              ctx.fillStyle = '#78350f';
              ctx.fillRect(-3.5, -38, 7, 44);
              ctx.fillStyle = '#f59e0b';
              ctx.strokeStyle = '#fef08a';
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.roundRect(-18, -50, 36, 18, 3);
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            } else if (fx.type === 'golden_pulse' || fx.type === 'dread_wave') {
              const r = fx.maxR * t;
              ctx.save();
              ctx.strokeStyle = fx.type === 'golden_pulse' ? '#facc15' : '#ec4899';
              ctx.lineWidth = 5 * (1 - t);
              ctx.beginPath();
              ctx.arc(fx.x, groundY, r, Math.PI, 0);
              ctx.stroke();
              ctx.restore();
            } else if (fx.type === 'zokito_glide') {
              const x = fx.x + (fx.endX - fx.x) * t;
              const y = fx.y + Math.sin(t * Math.PI) * -18;
              ctx.save();
              ctx.shadowBlur = 16;
              ctx.shadowColor = '#f97316';
              ctx.fillStyle = 'rgba(251, 146, 60, 0.88)';
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(x - 36, y - 22);
              ctx.lineTo(x - 20, y + 6);
              ctx.lineTo(x + 36, y - 22);
              ctx.lineTo(x + 20, y + 6);
              ctx.closePath();
              ctx.fill();
              for (let i = 0; i < 3; i++) {
                const dx = x - 14 + i * 14;
                const dy = y + 18 + ((fx.age * 240 + i * 35) % Math.max(20, groundY - y - 16));
                ctx.fillStyle = '#fde047';
                ctx.fillRect(dx, dy, 3, 12);
              }
              ctx.restore();
            } else if (fx.type === 'marcus_bolt' || fx.type === 'apex_arc' || fx.type === 'droid_shot') {
              ctx.save();
              ctx.strokeStyle =
                fx.type === 'marcus_bolt' ? '#38bdf8' : fx.type === 'droid_shot' ? '#fb7185' : '#a855f7';
              ctx.shadowBlur = 14;
              ctx.shadowColor = ctx.strokeStyle;
              ctx.lineWidth = (fx.thick || 3) * (1 - t);
              ctx.beginPath();
              ctx.moveTo(fx.x, fx.y);
              ctx.lineTo((fx.x + fx.endX) / 2, fx.y + (Math.random() - 0.5) * 18);
              ctx.lineTo(fx.endX, fx.y);
              ctx.stroke();
              ctx.restore();
            } else if (fx.type === 'trinity_solar_lion' || fx.type === 'reverse_trinity_beam') {
              const isVoid = fx.type === 'reverse_trinity_beam';
              const cCore = isVoid ? '#a855f7' : '#fef08a';
              const cGlow = isVoid ? '#581c87' : '#f59e0b';
              ctx.save();
              ctx.shadowBlur = 26;
              ctx.shadowColor = cGlow;
              if (t < 0.35) {
                const vr = 14 + t * 80;
                ctx.strokeStyle = cCore;
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(fx.x, fx.y, vr, now * 0.015, now * 0.015 + Math.PI * 1.4);
                ctx.stroke();
              } else {
                const bt = (t - 0.35) / 0.65;
                const beamH = 22 + Math.sin(bt * Math.PI) * 32;
                const startX = isVoid ? 0 : fx.x;
                const endX = isVoid ? fx.x : w;
                ctx.fillStyle = cCore;
                ctx.globalAlpha = 0.85 * (1 - bt * 0.3);
                ctx.fillRect(startX, fx.y - beamH / 2, endX - startX, beamH);
                const lx = isVoid ? fx.x - bt * (w - 40) : fx.x + bt * (w - 40);
                ctx.fillStyle = isVoid ? '#1e1b4b' : '#f59e0b';
                ctx.beginPath();
                ctx.arc(lx, fx.y, 26, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            } else if (fx.type === 'chrono_shift') {
              const cx = fx.fromX + (fx.toX - fx.fromX) * Math.min(1, t * 1.6);
              ctx.save();
              ctx.strokeStyle = '#fde047';
              ctx.lineWidth = 2.5;
              ctx.beginPath();
              ctx.arc(cx, fx.y, 26 * (1 - t * 0.4), 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            } else if (fx.type === 'clock_shatter') {
              (fx.pieces || []).forEach((p, i) => {
                const px = fx.x + p.vx * fx.age;
                const py = Math.min(groundY - p.r * 0.4, fx.y + p.vy * fx.age + 240 * fx.age * fx.age);
                ctx.save();
                ctx.translate(px, py);
                ctx.rotate(p.rot + fx.age * (i % 2 === 0 ? 7 : -7));
                ctx.strokeStyle = i % 3 === 0 ? '#38bdf8' : '#facc15';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(0, 0, p.r, 0, Math.PI * 2);
                ctx.stroke();
                if (p.isGear) {
                  ctx.fillStyle = '#f59e0b';
                  ctx.fillRect(-p.r - 2, -1.5, (p.r + 2) * 2, 3);
                }
                ctx.restore();
              });
            }
          });
          PATCH_FX.vfx = PATCH_FX.vfx.filter((fx) => fx.age < fx.life);

          // G) Floating Callouts
          PATCH_FX.popups.forEach((pop) => {
            pop.age += dt;
            pop.y += pop.vy * dt;
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - pop.age / pop.life);
            ctx.font = 'bold 10px monospace';
            ctx.textAlign = 'center';
            ctx.fillStyle = pop.color;
            ctx.fillText(pop.text, pop.x, pop.y);
            ctx.restore();
          });
          PATCH_FX.popups = PATCH_FX.popups.filter((p) => p.age < p.life);

          ctx.restore();
        }
      }

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  // ---------------------------------------------------------------------------
  // 7) TRINITY SURGE GLOW SYNC
  // ---------------------------------------------------------------------------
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

  // ---------------------------------------------------------------------------
  // 8) BOOT & KEEP-ALIVE
  // ---------------------------------------------------------------------------
  function bootPatch() {
    registerVespera();
    installSafeExecuteStrike();
    syncTrinitySurgeButton();
    startOverlayLoop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootPatch);
  } else {
    bootPatch();
  }

  let retries = 0;
  const timer = setInterval(() => {
    registerVespera();
    installSafeExecuteStrike();
    syncTrinitySurgeButton();
    retries += 1;
    if (retries > 40) clearInterval(timer);
  }, 500);

  setInterval(syncTrinitySurgeButton, 400);

  console.info(
    `[RFL Brawler Patch] v${PATCH_VERSION} active — Kofi golden hammer, Amina spear-lightning, layered tsunami, Chrono shatter & Marrow Orbs online.`
  );
})();
