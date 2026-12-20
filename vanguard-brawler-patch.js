/**
 * vanguard-brawler-patch.js
 * Complete Side-Brawler Patch for Rhodes Family Legacy (Unified Combat Portal)
 * Version: 2026-12-19.unified-combat-v2
 *
 * - Zero routing impact (Games.html / Marrow Matrix completely untouched)
 * - Keeps Vespera in VILLAIN_OPTIONS & preserves Xochitl / Zokito / Zoqquonet aliases
 * - Aura-matched shields for ALL Vanguard heroes (Marcus Prime absorbs impact, capped 1.85x)
 * - Hero VFX & signatures: Zokito wing-glide dagger barrage, Amina sky-lightning + boomerang spear,
 *   Kofi visible Anvil Hammer + golden ground pulse, Wakan tidal wave + hydro-net freeze,
 *   Trinity Surge vortex -> beam -> Solar Lion forward charge
 * - Villain phase gates (70% & 35% HP) in Story Mode & Hero vs. Villain / Gauntlet Mode
 * - Idle breathing, Chronolock clock-piece shatter, Story Mode procedural droids & Marrow Orbs
 */
(function () {
  'use strict';

  const PATCH_VERSION = '2026-12-19.unified-combat-v2';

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
    marcusCharge: 0,       // 0..1 -> up to 1.85x damage multiplier
    vfx: [],               // Active beams, spears, hammers, waves, wings, clocks
    orbs: [],              // Story Mode floating Marrow Orbs
    droids: [],            // Story Mode procedural droids
    bossPhaseTriggered: {},// Tracks 70% / 35% HP phase gates per boss instance
    breathPhase: 0
  };

  window.RFL_PATCH_FX = PATCH_FX;

  function addVfx(effect) {
    PATCH_FX.vfx.push(Object.assign({ age: 0, life: 0.7 }, effect));
  }

  // Spawn a color-coded Marrow Orb when a droid or enemy goes down
  function spawnMarrowOrb(x, y, forceType) {
    const roll = Math.random();
    let type = forceType || 'cyan';
    if (!forceType) {
      if (roll < 0.25) type = 'gold';
      else if (roll < 0.45) type = 'emerald';
      else type = 'cyan';
    }
    const palette = {
      gold: { color: '#facc15', glow: 'rgba(250,204,21,0.85)', pts: 250, heal: 0, label: '+250 MARROW' },
      cyan: { color: '#38bdf8', glow: 'rgba(56,189,248,0.85)', pts: 100, heal: 0, label: '+100 PTS' },
      emerald: { color: '#10b981', glow: 'rgba(16,185,129,0.85)', pts: 50, heal: 14, label: '+14 HP' }
    }[type];

    PATCH_FX.orbs.push({
      x: x + (Math.random() - 0.5) * 24,
      y: y,
      baseY: y,
      vy: -2.2 - Math.random() * 1.4,
      r: type === 'gold' ? 8 : 6.5,
      type,
      color: palette.color,
      glow: palette.glow,
      pts: palette.pts,
      heal: palette.heal,
      label: palette.label,
      bobSeed: Math.random() * Math.PI * 2,
      life: 12
    });
  }

  // Spawn Story Mode procedural droids if the engine doesn't draw physical bodies
  function ensureStoryDroids(canvas) {
    if (!canvas) return;
    const gs = window.gameState;
    const isStory = !gs || gs.mode !== 'versus';
    if (!isStory) return;

    const alive = PATCH_FX.droids.filter((d) => d.hp > 0);
    if (alive.length < 2 && (!gs || !gs.paused)) {
      const spawnX = canvas.width - 55 - Math.random() * 40;
      const groundY = canvas.height - 58;
      PATCH_FX.droids.push({
        id: 'droid_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        x: spawnX,
        y: groundY,
        w: 28,
        h: 42,
        hp: 35,
        maxHp: 35,
        vx: -0.55 - Math.random() * 0.35,
        flash: 0,
        frozen: 0,
        seed: Math.random() * 10
      });
    }
  }

  // ---------------------------------------------------------------------------
  // 4) HERO & VILLAIN SIGNATURE VFX TRIGGERS
  // ---------------------------------------------------------------------------
  function triggerHeroMoveVfx(heroId, canvas, moveType) {
    if (!canvas) return;
    const h = canvas.height;
    const w = canvas.width;
    const heroX = (window.gameState && window.gameState.heroX) || w * 0.22;
    const heroY = (window.gameState && window.gameState.heroY) || h - 70;

    if (heroId === 'xochitl') {
      // Jump up right -> slow left glide with fiery feathery wings & dagger barrage
      addVfx({
        type: 'zokito_glide',
        x: Math.min(w - 70, heroX + 140),
        y: Math.max(55, heroY - 95),
        endX: Math.max(65, heroX - 10),
        life: 1.45,
        daggers: []
      });
    } else if (heroId === 'amina') {
      // Sky lightning strike + boomerang spear return
      addVfx({ type: 'sky_lightning', x: w * 0.65, y: 0, life: 0.55 });
      addVfx({ type: 'boomerang_spear', x: heroX + 20, y: heroY - 22, maxX: w * 0.85, life: 0.85 });
    } else if (heroId === 'kofi') {
      // Visible Anvil Sledge Hammer swing + Golden Ground Pulse
      addVfx({ type: 'kofi_hammer', x: heroX + 28, y: heroY - 12, life: 0.5 });
      addVfx({ type: 'golden_pulse', x: heroX + 35, y: h - 38, maxR: w * 0.85, life: 0.8 });
    } else if (heroId === 'wakan') {
      // Tidal Wave sweep + Hydro Net freeze
      addVfx({ type: 'tidal_wave', x: heroX + 20, y: h - 40, speed: 6.8, life: 1.1 });
      addVfx({ type: 'hydro_net', x: w * 0.68, y: h - 80, life: 1.15 });
      PATCH_FX.droids.forEach((d) => { d.frozen = 1.1; });
    } else if (heroId === 'marcus') {
      const mult = 1 + Math.min(0.85, PATCH_FX.marcusCharge * 0.85);
      addVfx({
        type: 'marcus_bolt',
        x: heroX + 24,
        y: heroY - 26,
        endX: w - 40,
        thick: 3 + mult * 3.5,
        life: 0.45
      });
      if (moveType === 'special' || PATCH_FX.marcusCharge > 0) {
        PATCH_FX.marcusCharge = 0; // Spend charge on overcharged attack
      }
    } else if (heroId === 'sundiata' || moveType === 'trinity') {
      // Vortex buildup -> bright beam burst -> Solar Lion charge forward
      addVfx({
        type: 'trinity_solar_lion',
        x: heroX + 30,
        y: heroY - 24,
        w: w,
        life: 1.65
      });
    }
  }

  function triggerVillainMoveVfx(bossId, canvas, isPhaseGate) {
    if (!canvas) return;
    const h = canvas.height;
    const w = canvas.width;
    const key = String(bossId || '').toLowerCase();

    if (key.includes('void') || key.includes('nanami') || key.includes('nnamdi')) {
      addVfx({ type: 'reverse_trinity_beam', x: w - 50, y: h - 76, w: w, life: 1.6 });
    } else if (key.includes('chrono')) {
      addVfx({ type: 'chrono_shift', x: w * 0.5, y: h - 75, life: 0.7 });
      if (isPhaseGate === 'defeat') {
        addVfx({ type: 'clock_shatter', x: w * 0.72, y: h - 75, life: 1.4, pieces: [] });
      }
    } else if (key.includes('dread')) {
      addVfx({ type: 'dread_wave', x: w * 0.72, y: h - 68, maxR: w * 0.75, life: 1.0 });
    } else if (key.includes('apex') || key.includes('volt')) {
      addVfx({ type: 'apex_arc', x: w * 0.75, y: h - 72, endX: w * 0.2, life: 0.55 });
    } else if (key.includes('prism')) {
      addVfx({ type: 'prism_blink', x: w * 0.3, y: h - 72, life: 0.65 });
    }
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
      const activeHero = resolveHeroId(
        (gs && (gs.activeHeroId || gs.heroId || (gs.hero && (gs.hero.id || gs.hero.name)))) ||
          args[0] ||
          'marcus'
      );

      // Marcus Prime damage boost from shield absorb
      const beforeHp = gs && gs.enemy ? gs.enemy.hp : null;
      const result = originalExecuteStrike.apply(this, args);

      // Trigger visual signature effects
      triggerHeroMoveVfx(activeHero, canvas, args[0] === 'trinity' ? 'trinity' : 'strike');

      // Hit Story Mode procedural droids in front of the hero
      PATCH_FX.droids.forEach((d) => {
        if (d.hp > 0) {
          const dmg = activeHero === 'marcus' ? 18 * (1 + PATCH_FX.marcusCharge * 0.85) : 18;
          d.hp -= dmg;
          d.flash = 0.2;
          if (d.hp <= 0) {
            spawnMarrowOrb(d.x, d.y);
          }
        }
      });
      PATCH_FX.droids = PATCH_FX.droids.filter((d) => d.hp > 0 || d.flash > 0);

      // Boss Phase Gates (70% & 35% HP) so bosses always get to fire signatures
      if (gs && gs.enemy && gs.enemy.maxHp) {
        const eId = gs.enemy.id || gs.enemy.name || 'boss';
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
          if (String(eId).toLowerCase().includes('chrono')) {
            triggerVillainMoveVfx(eId, canvas, 'defeat');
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

  // Expose shield-absorb helper so guard/deflect button feeds Marcus's power stack
  window.RFLRecordShieldHit = function (heroName) {
    const id = resolveHeroId(heroName || (window.gameState && window.gameState.activeHeroId));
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

      const canvas = document.getElementById('gameCanvas') || document.querySelector('canvas');
      if (canvas && canvas.getContext) {
        const ctx = canvas.getContext('2d');
        const gs = window.gameState;
        const w = canvas.width;
        const h = canvas.height;

        if (w > 0 && h > 0 && ctx) {
          ctx.save();

          // A) Story Mode Procedural Droids
          ensureStoryDroids(canvas);
          PATCH_FX.droids.forEach((d) => {
            if (d.hp <= 0) {
              d.flash -= dt;
              return;
            }
            if (d.frozen > 0) {
              d.frozen -= dt;
            } else {
              d.x += d.vx;
              if (d.x < 75) d.x = w - 60;
            }
            if (d.flash > 0) d.flash -= dt;

            // Gentle idle breathing squash/stretch
            const breath = 1 + Math.sin(PATCH_FX.breathPhase + d.seed) * 0.03;
            ctx.save();
            ctx.translate(d.x, d.y);
            ctx.scale(1 / breath, breath);

            // Metallic torso
            ctx.fillStyle = d.flash > 0 ? '#ffffff' : d.frozen > 0 ? '#38bdf8' : '#475569';
            ctx.strokeStyle = '#94a3b8';
            ctx.lineWidth = 1.5;
            ctx.fillRect(-13, -34, 26, 26);
            ctx.strokeRect(-13, -34, 26, 26);

            // Head & glowing visor
            ctx.fillStyle = '#334155';
            ctx.fillRect(-9, -46, 18, 12);
            ctx.fillStyle = d.frozen > 0 ? '#bae6fd' : '#ef4444';
            ctx.fillRect(-6, -42, 12, 4);

            // Legs
            const stride = d.frozen > 0 ? 0 : Math.sin(now * 0.008 + d.seed) * 4;
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(-9, -8, 6, 10 + stride * 0.3);
            ctx.fillRect(3, -8, 6, 10 - stride * 0.3);

            // Hydro-net cage overlay when frozen by Wakan
            if (d.frozen > 0) {
              ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
              ctx.lineWidth = 1.2;
              for (let gx = -16; gx <= 16; gx += 8) {
                ctx.beginPath();
                ctx.moveTo(gx, -48);
                ctx.lineTo(gx, 4);
                ctx.stroke();
              }
            }
            ctx.restore();
          });

          // B) Floating Color-Coded Marrow Orbs
          const heroX = (gs && gs.heroX) || w * 0.22;
          const heroY = (gs && gs.heroY) || h - 70;
          PATCH_FX.orbs.forEach((orb) => {
            orb.life -= dt;
            orb.bobSeed += dt * 4;
            const drawY = orb.baseY - 12 + Math.sin(orb.bobSeed) * 5;

            // Gentle magnetic pull toward hero
            const dx = heroX - orb.x;
            const dy = heroY - drawY;
            const dist = Math.hypot(dx, dy);
            if (dist < 110) {
              orb.x += dx * 0.08;
              orb.baseY += dy * 0.08;
            }

            if (dist < 28) {
              orb.life = 0;
              if (gs) {
                if (typeof gs.score === 'number') gs.score += orb.pts;
                if (orb.heal && typeof gs.heroHp === 'number') {
                  gs.heroHp = Math.min(gs.heroMaxHp || 100, gs.heroHp + orb.heal);
                }
              }
            }

            ctx.save();
            ctx.shadowBlur = 12;
            ctx.shadowColor = orb.glow;
            ctx.fillStyle = orb.color;
            ctx.beginPath();
            ctx.arc(orb.x, drawY, orb.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          });
          PATCH_FX.orbs = PATCH_FX.orbs.filter((o) => o.life > 0);

          // C) Active Hero Shield Aura (when guarding)
          if (gs && (gs.isGuarding || gs.heroShieldActive)) {
            const heroId = resolveHeroId(gs.activeHeroId || gs.heroId || 'marcus');
            const sColor = getHeroShieldColor(heroId);
            ctx.save();
            ctx.strokeStyle = sColor;
            ctx.fillStyle = sColor + '28';
            ctx.lineWidth = heroId === 'marcus' ? 3 + PATCH_FX.marcusCharge * 3 : 2.5;
            ctx.shadowBlur = 14;
            ctx.shadowColor = sColor;
            ctx.beginPath();
            ctx.arc(heroX + 8, heroY - 22, 34, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }

          // D) Signature Move VFX
          PATCH_FX.vfx.forEach((fx) => {
            fx.age += dt;
            const t = Math.min(1, fx.age / fx.life);

            if (fx.type === 'zokito_glide') {
              const x = fx.x + (fx.endX - fx.x) * t;
              const y = fx.y + Math.sin(t * Math.PI) * -18;
              ctx.save();
              ctx.shadowBlur = 16;
              ctx.shadowColor = '#f97316';
              ctx.fillStyle = 'rgba(251, 146, 60, 0.85)';
              // Fiery feathery wings
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(x - 34, y - 20);
              ctx.lineTo(x - 20, y + 6);
              ctx.lineTo(x + 34, y - 20);
              ctx.lineTo(x + 20, y + 6);
              ctx.closePath();
              ctx.fill();
              // Downward feather daggers
              for (let i = 0; i < 3; i++) {
                const dx = x - 14 + i * 14;
                const dy = y + 18 + ((fx.age * 240 + i * 35) % 120);
                ctx.fillStyle = '#fde047';
                ctx.fillRect(dx, dy, 3, 12);
              }
              ctx.restore();
            } else if (fx.type === 'sky_lightning') {
              ctx.save();
              ctx.strokeStyle = '#fef08a';
              ctx.shadowBlur = 20;
              ctx.shadowColor = '#38bdf8';
              ctx.lineWidth = 4 * (1 - t);
              ctx.beginPath();
              ctx.moveTo(fx.x, 0);
              ctx.lineTo(fx.x - 16, h * 0.3);
              ctx.lineTo(fx.x + 12, h * 0.58);
              ctx.lineTo(fx.x - 6, h - 30);
              ctx.stroke();
              ctx.restore();
            } else if (fx.type === 'boomerang_spear') {
              const bx = fx.x + Math.sin(t * Math.PI) * (fx.maxX - fx.x);
              ctx.save();
              ctx.strokeStyle = '#a855f7';
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.moveTo(bx - 18, fx.y);
              ctx.lineTo(bx + 20, fx.y);
              ctx.stroke();
              ctx.restore();
            } else if (fx.type === 'kofi_hammer') {
              ctx.save();
              ctx.translate(fx.x, fx.y);
              ctx.rotate(-1.2 + t * 2.1);
              ctx.fillStyle = '#78350f';
              ctx.fillRect(-3, -36, 6, 42);
              ctx.fillStyle = '#f59e0b';
              ctx.fillRect(-14, -46, 28, 16);
              ctx.restore();
            } else if (fx.type === 'golden_pulse' || fx.type === 'dread_wave') {
              const r = fx.maxR * t;
              ctx.save();
              ctx.strokeStyle = fx.type === 'golden_pulse' ? '#facc15' : '#ec4899';
              ctx.lineWidth = 5 * (1 - t);
              ctx.beginPath();
              ctx.arc(fx.x, fx.y, r, Math.PI, 0);
              ctx.stroke();
              ctx.restore();
            } else if (fx.type === 'tidal_wave') {
              const wx = fx.x + t * (w - 40);
              ctx.save();
              ctx.fillStyle = 'rgba(6, 182, 212, 0.72)';
              ctx.beginPath();
              ctx.arc(wx, fx.y, 44, Math.PI, 0);
              ctx.fill();
              ctx.restore();
            } else if (fx.type === 'marcus_bolt' || fx.type === 'apex_arc') {
              ctx.save();
              ctx.strokeStyle = fx.type === 'marcus_bolt' ? '#38bdf8' : '#a855f7';
              ctx.shadowBlur = 16;
              ctx.shadowColor = ctx.strokeStyle;
              ctx.lineWidth = (fx.thick || 4) * (1 - t);
              ctx.beginPath();
              ctx.moveTo(fx.x, fx.y);
              ctx.lineTo((fx.x + fx.endX) / 2, fx.y + (Math.random() - 0.5) * 24);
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
                // Spinning vortex buildup
                const vr = 14 + t * 80;
                ctx.strokeStyle = cCore;
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc(fx.x, fx.y, vr, now * 0.015, now * 0.015 + Math.PI * 1.4);
                ctx.stroke();
              } else {
                // Full piercing beam pushing the Solar Lion / Void Lion forward
                const bt = (t - 0.35) / 0.65;
                const beamH = 22 + Math.sin(bt * Math.PI) * 32;
                const startX = isVoid ? 0 : fx.x;
                const endX = isVoid ? fx.x : w;
                ctx.fillStyle = cCore;
                ctx.globalAlpha = 0.85 * (1 - bt * 0.3);
                ctx.fillRect(startX, fx.y - beamH / 2, endX - startX, beamH);

                // Moving lion head silhouette inside beam
                const lx = isVoid ? fx.x - bt * (w - 40) : fx.x + bt * (w - 40);
                ctx.fillStyle = isVoid ? '#1e1b4b' : '#f59e0b';
                ctx.beginPath();
                ctx.arc(lx, fx.y, 26, 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            } else if (fx.type === 'clock_shatter') {
              // Chronolock breaks into watches & clock pieces across the canvas
              for (let i = 0; i < 10; i++) {
                const ang = (i / 10) * Math.PI * 2;
                const dist = 20 + t * 140;
                const px = fx.x + Math.cos(ang) * dist;
                const py = fx.y + Math.sin(ang) * dist * 0.6 + t * t * 40;
                ctx.save();
                ctx.strokeStyle = '#facc15';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.arc(px, py, 6, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
              }
            }
          });
          PATCH_FX.vfx = PATCH_FX.vfx.filter((fx) => fx.age < fx.life);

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
    `[RFL Brawler Patch] v${PATCH_VERSION} active — aura shields, hero/villain signatures, Story Mode droids & Marrow Orbs online.`
  );
})();
