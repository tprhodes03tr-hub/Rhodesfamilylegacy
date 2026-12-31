/**
 * vanguard-brawler-patch.js
 * Complete Side-Brawler Patch for Rhodes Family Legacy (Unified Combat Portal)
 * Version: 2026-12-31.unified-combat-v4.13-apex-ai-and-report-pin
 */
(function () {
  'use strict';

  const PATCH_VERSION = '2026-12-31.unified-combat-v4.13-apex-ai-and-report-pin';
  const MAX_VFX = 32;
  const MAX_ORBS = 12;
  const MAX_POPUPS = 16;
  const MAX_DROIDS = 3;
  const DOME_MAX_DURATION = 4.2;
  const DOME_MAX_STACKS = 3;

  const STORY_CHAPTERS = [
    '1. Detroit',
    '2. Sahel',
    '3. Kumasi',
    '4. Krieg Siege',
    '5. Sahel Rift',
    '∞ Overtime'
  ];

  const BOSS_ROTATION_POOL = [
    { id: 'chrono_lock', name: 'Chrono-Lock', color: '#facc15' },
    { id: 'dread_harmonic', name: 'Dread Harmonic', color: '#f472b6' },
    { id: 'apex_volt', name: 'Apex Volt', color: '#38bdf8' },
    { id: 'prism_ghost', name: 'Prism-Ghost', color: '#a855f7' },
    { id: 'vespera', name: 'Vespera (The Void-Weaver)', color: '#c084fc' }
  ];

  const OGWU_NWANNE_DRIFT_LINES = [
    'SIGNAL DRIFT',
    'NOT YOURS...',
    'WAIT—',
    'STAND BACK, BROTHER'
  ];

  const STAGE_BACKGROUNDS = {
    0: { key: 'detroit', label: 'DETROIT 313 GRID', candidates: ['assets/stages/bg-detroit.png', 'bg-detroit.png', 'detroit-bg.png'], top: '#090d16', mid: '#1e293b', horizon: '#0ea5e9', ground: '#111827', stripe: '#38bdf8' },
    1: { key: 'sahel', label: 'SAHEL DUNES', candidates: ['assets/stages/bg-sahel.png', 'bg-sahel.png', 'sahel-bg.png'], top: '#451a03', mid: '#b45309', horizon: '#f59e0b', ground: '#78350f', stripe: '#fde68a' },
    2: { key: 'kumasi', label: 'KUMASI CITADEL', candidates: ['assets/stages/bg-kumasi.png', 'bg-kumasi.png', 'kumasi-bg.png'], top: '#1c1917', mid: '#78350f', horizon: '#d97706', ground: '#292524', stripe: '#fbbf24' },
    3: { key: 'krieg', label: 'KRIEG SIEGE', candidates: ['assets/stages/bg-krieg-siege.png', 'bg-krieg-siege.png', 'krieg-bg.png'], top: '#18181b', mid: '#7f1d1d', horizon: '#dc2626', ground: '#27272a', stripe: '#fca5a5' },
    4: { key: 'sahel_rift', label: 'SAHEL RIFT', candidates: ['assets/stages/bg-sahel-rift.png', 'bg-sahel-rift.png', 'sahel-rift-bg.png'], top: '#1e1b4b', mid: '#6b21a8', horizon: '#c084fc', ground: '#171336', stripe: '#f0abfc' },
    5: { key: 'overtime', label: 'OVERTIME NEXUS', candidates: ['assets/stages/bg-overtime.png', 'bg-overtime.png', 'overtime-bg.png'], top: '#040711', mid: '#0f766e', horizon: '#22d3ee', ground: '#090d16', stripe: '#67e8f9' }
  };

  const HERO_ALIASES = {
    zoqquonet: 'xochitl', zokito: 'xochitl', zokino: 'xochitl', xochitl: 'xochitl',
    sundiata: 'sundiata', 'sundiata prime': 'sundiata',
    marcus: 'marcus', 'marcus prime': 'marcus',
    nnamdi: 'nnamdi', 'nnamdi prime': 'nnamdi', nanami: 'nnamdi', 'nanami prime': 'nnamdi',
    wakan: 'wakan', guacan: 'wakan',
    kofi: 'kofi', 'kofi osei': 'kofi',
    amina: 'amina', 'amina zazzau': 'amina', 'amina zau zau': 'amina'
  };

  const HERO_AURA_COLORS = {
    marcus: '#38bdf8', kofi: '#f59e0b', amina: '#a855f7', xochitl: '#fb923c',
    wakan: '#06b6d4', sundiata: '#facc15', nnamdi: '#c084fc', default: '#38bdf8'
  };

  const PRIME_SURGE_HEROES = new Set(['marcus', 'sundiata', 'nnamdi']);

  // Solo Void cutouts only (no multi-pose sheet fallbacks)
  const VOID_SINGLE_SPRITES = {
    marcus_void: { primary: 'marcus-void.png', fallbacks: ['./marcus-void.png'] },
    symbiote_void: { primary: 'symbiote-void.png', fallbacks: ['./symbiote-void.png'] },
    vespera: { primary: 'vespera.png', fallbacks: ['./vespera.png'] }
  };

  const VOID_SHEET_FILES = new Set([
    '1798237815154.png',
    '1798238189572.png',
    '1798238257329.png',
    '1798238537912.png'
  ]);

  const PRIME_TRIO_ASSETS = [
    'Screenshot_20261221_232756_Gallery(1).png',
    'assets/sprites/Screenshot_20261221_232756_Gallery(1).png',
    'Screenshot_20261221_232756_Gallery.png',
    '1797716603693.jpg'
  ];

  const VOID_TRIO_ASSETS = [
    '1797913307945.png',
    'assets/sprites/1797913307945.png',
    'Screenshot_20261221_233240_Photos.png',
    '1797716778538.png'
  ];

  const TRINITY_CROP = {
    primes: { sx: 0.0, sy: 0.16, sw: 1.0, sh: 0.50 },
    voids: { sx: 0.0, sy: 0.19, sw: 1.0, sh: 0.63 }
  };

  function getCacheBuster() {
    const b = window.ASSET_CACHE_BUSTER;
    return typeof b === 'string' && b.length > 0 ? b : '';
  }

  function withBuster(src) {
    const b = getCacheBuster();
    if (!b || !src || src.includes('?')) return src;
    return src + b;
  }

  function loadImageFallback(candidates) {
    const list = (Array.isArray(candidates) ? candidates : [candidates]).filter(Boolean);
    const entry = { img: new Image(), ready: false, failed: false, idx: 0 };
    entry.img.decoding = 'async';
    const next = () => {
      if (entry.idx >= list.length) { entry.failed = true; return; }
      entry.img.onload = () => { entry.ready = true; };
      entry.img.onerror = next;
      entry.img.src = withBuster(list[entry.idx++]);
    };
    next();
    return entry;
  }

  const solarLionAsset = loadImageFallback(['solar-lion-roar.png']);
  const trinityPrimeOverlay = loadImageFallback(PRIME_TRIO_ASSETS);
  const trinityVoidOverlay = loadImageFallback(VOID_TRIO_ASSETS);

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
    const raw = (gs && (gs.activeHeroId || gs.heroId || (gs.hero && (gs.hero.id || gs.hero.name)))) || fallbackArg || '';
    const mapped = resolveHeroId(raw);
    return HERO_AURA_COLORS[mapped] ? mapped : (mapped || 'marcus');
  }

  function isVoidBossKey(key) {
    return /void|nanami|nnamdi|vespera/.test(String(key || '').toLowerCase());
  }

  function isNnamdiVoidEnemy(enemy) {
    const raw = String((enemy && (enemy.id || enemy.name)) || '').toLowerCase();
    return /nnamdi.*void|nanami.*void|void.*nnamdi|void.*nanami/.test(raw);
  }

  function isPrimeVsNnamdiVoidLock(activeHeroId) {
    const gs = window.gameState;
    return PRIME_SURGE_HEROES.has(resolveHeroId(activeHeroId)) && isNnamdiVoidEnemy(gs && gs.enemy);
  }

  function applyVoidSingleSpriteMapping() {
    if (window.__rflVoidSpritesLocked) return;
    window.__rflVoidSpritesLocked = true;

    if (window.BASE_SPRITES && typeof window.BASE_SPRITES === 'object') {
      window.BASE_SPRITES.marcus_void = VOID_SINGLE_SPRITES.marcus_void.primary;
      window.BASE_SPRITES.sundiata_void = VOID_SINGLE_SPRITES.symbiote_void.primary;
      window.BASE_SPRITES.symbiote_void = VOID_SINGLE_SPRITES.symbiote_void.primary;
      window.BASE_SPRITES.vespera = VOID_SINGLE_SPRITES.vespera.primary;
      window.BASE_SPRITES.vespera_ascendant = VOID_SINGLE_SPRITES.vespera.primary;
    }
    if (window.EVOLVED_SPRITES && typeof window.EVOLVED_SPRITES === 'object') {
      window.EVOLVED_SPRITES.marcus_void = VOID_SINGLE_SPRITES.marcus_void.primary;
      window.EVOLVED_SPRITES.sundiata_void = VOID_SINGLE_SPRITES.symbiote_void.primary;
      window.EVOLVED_SPRITES.symbiote_void = VOID_SINGLE_SPRITES.symbiote_void.primary;
      window.EVOLVED_SPRITES.vespera = VOID_SINGLE_SPRITES.vespera.primary;
      window.EVOLVED_SPRITES.vespera_ascendant = VOID_SINGLE_SPRITES.vespera.primary;
    }
    if (window.SPRITE_NAME_ALIASES && typeof window.SPRITE_NAME_ALIASES === 'object') {
      delete window.SPRITE_NAME_ALIASES['marcus-void.png'];
      delete window.SPRITE_NAME_ALIASES['symbiote-void.png'];
      delete window.SPRITE_NAME_ALIASES['vespera.png'];
    }
    if (window.PORTRAIT_CROP_MAP && typeof window.PORTRAIT_CROP_MAP === 'object') {
      VOID_SHEET_FILES.forEach((f) => delete window.PORTRAIT_CROP_MAP[f]);
      delete window.PORTRAIT_CROP_MAP['marcus-void.png'];
      delete window.PORTRAIT_CROP_MAP['symbiote-void.png'];
      delete window.PORTRAIT_CROP_MAP['vespera.png'];
    }
    if (window.SPRITE_SHEET_COLS && typeof window.SPRITE_SHEET_COLS === 'object') {
      VOID_SHEET_FILES.forEach((f) => delete window.SPRITE_SHEET_COLS[f]);
    }
    if (Array.isArray(window.VILLAIN_OPTIONS)) {
      window.VILLAIN_OPTIONS.forEach((v) => {
        const id = String((v && v.id) || '').toLowerCase();
        if (id === 'marcus_void') v.sprite = VOID_SINGLE_SPRITES.marcus_void.primary;
        if (id === 'sundiata_void' || id === 'symbiote_void') v.sprite = VOID_SINGLE_SPRITES.symbiote_void.primary;
        if (id === 'vespera') v.sprite = VOID_SINGLE_SPRITES.vespera.primary;
      });
    }
    if (window.ASSETS && typeof window.ASSETS === 'object') {
      const lockImg = (key, primary) => {
        const target = window.ASSETS[key];
        if (!target || typeof target !== 'object') return;
        target.onerror = null;
        target.datasetLoadFailed = '0';
        target.src = withBuster(primary);
      };
      lockImg('marcus_void', VOID_SINGLE_SPRITES.marcus_void.primary);
      lockImg('sundiata_void', VOID_SINGLE_SPRITES.symbiote_void.primary);
      lockImg('vespera', VOID_SINGLE_SPRITES.vespera.primary);
      lockImg('vespera_ascendant', VOID_SINGLE_SPRITES.vespera.primary);
    }
  }

  function syncVoidCardsAndCropsInDom() {
    const rules = [
      { match: /marcus\s*void/i, spec: VOID_SINGLE_SPRITES.marcus_void },
      { match: /symbio(te)?\s*void/i, spec: VOID_SINGLE_SPRITES.symbiote_void },
      { match: /vespera/i, spec: VOID_SINGLE_SPRITES.vespera }
    ];

    document.querySelectorAll('.card-flipper-container, .vs-pick-card, .clash-flip-wrap, .vs-faceoff-card').forEach((card) => {
      const label = (card.textContent || '').trim();
      const rule = rules.find((r) => r.match.test(label));
      if (!rule) return;

      const img = card.querySelector('img.card-img, img');
      if (img && !img.alt.toLowerCase().includes('crest') && !img.src.includes('packed-marrow-tree')) {
        const curSrc = img.getAttribute('src') || '';
        const usesSheet = Array.from(VOID_SHEET_FILES).some((f) => curSrc.includes(f));
        if (usesSheet || !curSrc.includes(rule.spec.primary)) {
          img.style.display = '';
          img.style.objectFit = 'contain';
          img.style.objectPosition = '50% 12%';
          img.style.transform = '';
          img.setAttribute('src', withBuster(rule.spec.primary));
        }
      }

      const cropBox = card.querySelector('.crop-box');
      if (cropBox) {
        const bg = cropBox.style.backgroundImage || '';
        const usesSheet = Array.from(VOID_SHEET_FILES).some((f) => bg.includes(f));
        if (usesSheet || !bg.includes(rule.spec.primary)) {
          cropBox.style.backgroundImage = `url("./${withBuster(rule.spec.primary)}")`;
          cropBox.style.backgroundSize = 'contain';
          cropBox.style.backgroundPosition = '50% 12%';
          cropBox.style.backgroundRepeat = 'no-repeat';
        }
      }
    });
  }

  function registerVespera() {
    applyVoidSingleSpriteMapping();
    if (!Array.isArray(window.VILLAIN_OPTIONS)) return;
    const exists = window.VILLAIN_OPTIONS.some((v) => String(v.id || v.name || '').toLowerCase().includes('vespera'));
    if (!exists) {
      window.VILLAIN_OPTIONS.push({
        id: 'vespera',
        name: 'Vespera (The Void-Weaver)',
        sprite: VOID_SINGLE_SPRITES.vespera.primary,
        hp: 280, maxHp: 280, pwr: 88, def: 84, void: 95, color: '#a855f7', isVoidBoss: true
      });
    }
  }

  const PATCH_FX = {
    marcusCharge: 0, marcusDomeTimer: 0, luettaUsed: false, luettaAscentTimer: 0,
    primeSurgeTimer: 0, primeSurgeMax: 1.5, voidSurgeTimer: 0, voidSurgeMax: 1.5,
    voidWeakenedTimer: 0, voidSurgeSuppressTimer: 0, voidSurgeMult: 1,
    cloneDrift: 0, driftStage: 0, driftPopupCooldown: 0, clashOutcomeFx: null, allianceClash: null,
    vfx: [], fissures: [], enemyOrdnance: [], orbs: [], popups: [], droids: [],
    bossPhaseTriggered: {}, defeatedBossIds: [], bossSigCd: 3.6, breathPhase: 0,
    chronoAiTimer: 1.4, chronoSide: 1, chronoTelegraph: 0,
    apexAiTimer: 1.8, apexState: 'idle', apexDashTimer: 0, apexVolleyQueue: 0,
    apexPillarTelegraph: 0, apexPillarX: 0, apexBaseX: 0,
    koHoldRemaining: 0, koHoldBossKey: '',
    hiddenBannerEls: [], lastStrikeAt: 0, lastHeroSigAt: 0, lastBossSigAt: 0, clash: null,
    seededDemoOrbs: false, lastSurgeReadyState: null, walletFlushTimer: 0, pendingWalletPoints: 0,
    chapterAdvanceCooldown: 0, zokitoGlide: null, stageBgCache: {}, activeStageIdx: -1,
    savedArenaStyles: null, lastArenaStyleKey: '', cachedDomChapterIdx: 0, lastDomChapterScanAt: 0,
    loopErrorCount: 0, overlayRunning: false
  };

  window.RFL_PATCH_FX = PATCH_FX;
  window.RFLGetOgwuNwanneState = function () {
    return { faction: 'Ogwu-Nwanne', cloneDrift: PATCH_FX.cloneDrift, driftStage: PATCH_FX.driftStage, suppressed: PATCH_FX.voidSurgeSuppressTimer > 0 };
  };

  function triggerSurgeOverlay(kind, durationSec) {
    const dur = typeof durationSec === 'number' ? durationSec : 1.5;
    if (kind === 'prime') { PATCH_FX.primeSurgeMax = dur; PATCH_FX.primeSurgeTimer = Math.max(PATCH_FX.primeSurgeTimer, dur); }
    else if (kind === 'void') { PATCH_FX.voidSurgeMax = dur; PATCH_FX.voidSurgeTimer = Math.max(PATCH_FX.voidSurgeTimer, dur); }
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === 'function') { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); return; }
    const radius = Math.min(r || 0, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + radius, y); ctx.lineTo(x + w - radius, y); ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius); ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius); ctx.quadraticCurveTo(x, y, x + radius, y); ctx.closePath();
  }

  function getCombatCanvas() { return document.getElementById('gameCanvas') || document.querySelector('canvas'); }
  function getGroundY(canvas) { return Math.max(48, (canvas ? canvas.height : 280) - 38); }

  function getHeroAnchor(canvas) {
    const w = canvas ? canvas.width : 400;
    const groundY = getGroundY(canvas);
    const gs = window.gameState;
    const rawX = gs && typeof gs.heroX === 'number' ? gs.heroX : w * 0.22;
    const rawY = gs && typeof gs.heroY === 'number' ? gs.heroY : groundY;
    return { heroX: Math.max(36, Math.min(w - 48, rawX)), heroY: Math.min(groundY, Math.max(44, rawY)), groundY };
  }

  function scanDomChapterIndex() {
    try {
      const bodyText = ((document.body && document.body.innerText) || '').toLowerCase();
      for (let i = 0; i < STORY_CHAPTERS.length; i++) {
        const bare = STORY_CHAPTERS[i].replace(/^\d+\.\s*/, '').toLowerCase();
        if (bodyText.includes(`sector: ${bare}`) || bodyText.includes(STORY_CHAPTERS[i].toLowerCase())) return i;
      }
    } catch (_) {}
    return 0;
  }

  function resolveChapterIndex() {
    const gs = window.gameState;
    if (gs) {
      for (const key of ['storyChapterIndex', 'chapterIndex', 'stageIndex']) {
        if (typeof gs[key] === 'number' && !Number.isNaN(gs[key])) return Math.max(0, Math.min(STORY_CHAPTERS.length - 1, Math.floor(gs[key])));
      }
      const label = String(gs.chapterName || gs.stage || gs.stageKey || '').toLowerCase();
      if (label) {
        const idx = STORY_CHAPTERS.findIndex((c) => {
          const bare = c.replace(/^\d+\.\s*/, '').toLowerCase();
          return label.includes(bare) || c.toLowerCase().includes(label);
        });
        if (idx >= 0) return idx;
      }
    }
    const now = performance.now();
    if (now - PATCH_FX.lastDomChapterScanAt > 1500) {
      PATCH_FX.lastDomChapterScanAt = now;
      PATCH_FX.cachedDomChapterIdx = scanDomChapterIndex();
    }
    return PATCH_FX.cachedDomChapterIdx;
  }

  function isStageStandby() {
    const gs = window.gameState;
    if (!gs) return false;
    const mode = String(gs.mode || '').toLowerCase();
    const hasActiveCombat = Boolean(gs.inCombat) || Boolean(gs.active) || (typeof gs.heroHp === 'number' && gs.heroHp > 0) || (gs.enemy && typeof gs.enemy.hp === 'number' && gs.enemy.hp > 0);
    return (mode === 'standby' || mode === 'hub') && !hasActiveCombat;
  }

  function loadStageImage(idx) {
    const cfg = STAGE_BACKGROUNDS[idx] || STAGE_BACKGROUNDS[0];
    if (PATCH_FX.stageBgCache[idx]) return PATCH_FX.stageBgCache[idx];
    const entry = { img: new Image(), status: 'loading', candidateIdx: 0 };
    PATCH_FX.stageBgCache[idx] = entry;
    const tryNext = () => {
      if (entry.candidateIdx >= cfg.candidates.length) { entry.status = 'fallback'; return; }
      const src = cfg.candidates[entry.candidateIdx++];
      entry.img.onload = () => { entry.status = 'ready'; };
      entry.img.onerror = tryNext;
      entry.img.src = withBuster(src);
    };
    tryNext();
    return entry;
  }

  function syncArenaContainerStyles(standby, idx) {
    const styleKey = `${standby ? '1' : '0'}:${idx}`;
    if (styleKey === PATCH_FX.lastArenaStyleKey) return;
    PATCH_FX.lastArenaStyleKey = styleKey;
    const canvas = getCombatCanvas();
    const host = canvas && canvas.parentElement;
    if (!canvas || !host) return;
    if (standby) {
      if (PATCH_FX.savedArenaStyles) {
        canvas.style.background = PATCH_FX.savedArenaStyles.canvasBg; canvas.style.backgroundImage = PATCH_FX.savedArenaStyles.canvasBgImg;
        host.style.background = PATCH_FX.savedArenaStyles.hostBg; host.style.backgroundImage = PATCH_FX.savedArenaStyles.hostBgImg;
        PATCH_FX.savedArenaStyles = null;
      }
      return;
    }
    if (!PATCH_FX.savedArenaStyles) {
      PATCH_FX.savedArenaStyles = {
        canvasBg: canvas.style.background || '', canvasBgImg: canvas.style.backgroundImage || '',
        hostBg: host.style.background || '', host.style.backgroundImage: host.style.backgroundImage || ''
      };
    }
    const cfg = STAGE_BACKGROUNDS[idx] || STAGE_BACKGROUNDS[0];
    canvas.style.backgroundImage = 'none'; canvas.style.backgroundColor = cfg.top; host.style.backgroundImage = 'none';
  }

  function drawStageBackdrop(ctx, w, h, groundY) {
    const standby = isStageStandby();
    const idx = resolveChapterIndex();
    syncArenaContainerStyles(standby, idx);
    if (standby) return;
    const cfg = STAGE_BACKGROUNDS[idx] || STAGE_BACKGROUNDS[0];
    const entry = loadStageImage(idx);
    if (entry.status === 'ready' && entry.img.complete && entry.img.naturalWidth > 0) { ctx.drawImage(entry.img, 0, 0, w, h); return; }
    const skyGrad = ctx.createLinearGradient(0, 0, 0, groundY);
    skyGrad.addColorStop(0, cfg.top); skyGrad.addColorStop(0.62, cfg.mid); skyGrad.addColorStop(1, cfg.horizon);
    ctx.fillStyle = skyGrad; ctx.fillRect(0, 0, w, groundY);
    ctx.fillStyle = cfg.ground; ctx.fillRect(0, groundY, w, h - groundY);
    ctx.strokeStyle = cfg.stripe; ctx.globalAlpha = 0.3; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(w, groundY); ctx.stroke(); ctx.globalAlpha = 1;
  }

  function pickNextBossForChapter(chapterIdx) {
    const currentId = String((window.gameState && window.gameState.enemy && (window.gameState.enemy.id || window.gameState.enemy.name)) || '').toLowerCase();
    let pool = BOSS_ROTATION_POOL.filter((b) => !PATCH_FX.defeatedBossIds.includes(b.id) && !currentId.includes(b.id.split('_')[0]));
    if (pool.length === 0) { PATCH_FX.defeatedBossIds = []; pool = BOSS_ROTATION_POOL.filter((b) => !currentId.includes(b.id.split('_')[0])); }
    if (pool.length === 0) pool = BOSS_ROTATION_POOL;
    return pool[chapterIdx % pool.length];
  }

  function rotateStoryBoss(chapterIdx) {
    const gs = window.gameState;
    if (!gs || gs.mode === 'versus') return;
    const nextBoss = pickNextBossForChapter(chapterIdx);
    if (gs.enemy && typeof gs.enemy === 'object') {
      gs.enemy.id = nextBoss.id; gs.enemy.name = nextBoss.name; gs.enemy.color = nextBoss.color;
      if (typeof gs.enemy.maxHp === 'number') gs.enemy.hp = gs.enemy.maxHp;
    }
    PATCH_FX.apexBaseX = 0;
    PATCH_FX.apexDashTimer = 0;
    PATCH_FX.apexVolleyQueue = 0;
    PATCH_FX.apexPillarTelegraph = 0;
  }

  function weaveStoryStartButtons() {
    document.querySelectorAll('button').forEach((btn) => {
      if (btn.__rflStageWeaved) return;
      const label = (btn.textContent || '').toUpperCase();
      if (label.includes('START STORY MODE') || label.includes('NEXT CHAPTER') || label.includes('STAGE')) {
        btn.__rflStageWeaved = true;
        btn.addEventListener('click', () => {
          const gs = window.gameState;
          if (gs && gs.mode === 'standby') gs.mode = 'story';
          PATCH_FX.lastDomChapterScanAt = 0; PATCH_FX.lastArenaStyleKey = '';
          const idx = resolveChapterIndex(); loadStageImage(idx); syncArenaContainerStyles(false, idx);
        });
      }
    });
  }

  function installChapterAdvanceWeave() {
    const prevAdvance = window.RFLAdvanceStoryChapter;
    window.RFLAdvanceStoryChapter = function (nextIdx, label) {
      const safeIdx = Math.max(0, Math.min(STORY_CHAPTERS.length - 1, Number(nextIdx) || 0));
      const gs = window.gameState;
      if (gs && typeof gs === 'object') {
        gs.storyChapterIndex = safeIdx; gs.chapterIndex = safeIdx; gs.chapterName = label || STORY_CHAPTERS[safeIdx]; gs.stage = gs.chapterName;
        if (gs.mode === 'standby') gs.mode = 'story';
      }
      PATCH_FX.activeStageIdx = safeIdx; PATCH_FX.cachedDomChapterIdx = safeIdx; PATCH_FX.lastArenaStyleKey = '';
      rotateStoryBoss(safeIdx); loadStageImage(safeIdx); syncArenaContainerStyles(false, safeIdx);
      if (typeof prevAdvance === 'function') return prevAdvance.apply(this, arguments);
    };
  }

  function addVfx(effect) { if (PATCH_FX.vfx.length >= MAX_VFX) PATCH_FX.vfx.shift(); PATCH_FX.vfx.push(Object.assign({ age: 0, life: 0.7 }, effect)); }
  function addFissure(x, groundY, dir) { if (PATCH_FX.fissures.length >= 6) PATCH_FX.fissures.shift(); PATCH_FX.fissures.push({ x, groundY, dir: dir || 1, age: 0, life: 2.2 }); }

  function spawnVillainOrdnance(bossKey, canvas, groundY) {
    if (PATCH_FX.enemyOrdnance.length >= 10) PATCH_FX.enemyOrdnance.shift();
    const w = canvas ? canvas.width : 400;
    const { heroX } = getHeroAnchor(canvas);
    const kind = bossKey.includes('tectonox') || bossKey.includes('drill') || bossKey.includes('borer') ? 'drill_slug'
      : bossKey.includes('chrono') ? 'clock_shard' : bossKey.includes('apex') || bossKey.includes('volt') ? 'arc_lance'
      : isVoidBossKey(bossKey) ? 'void_ribbon' : 'ember_core';
    PATCH_FX.enemyOrdnance.push({ kind, x: w - 64, y: groundY - (kind === 'drill_slug' ? 22 : 38), vx: -240 - Math.random() * 65, targetY: groundY - 28, rot: 0, age: 0, life: 2.2, heroX });
  }

  function addPopup(x, y, text, color) { if (PATCH_FX.popups.length >= MAX_POPUPS) PATCH_FX.popups.shift(); PATCH_FX.popups.push({ x, y, vy: -26, text, color: color || '#fde047', age: 0, life: 1.1 }); }

  function updateOgwuNwanneDrift(gs, canvas, groundY) {
    const enemy = gs && gs.enemy;
    const key = String((enemy && (enemy.id || enemy.name)) || '').toLowerCase();
    if (!enemy || !isVoidBossKey(key)) return;
    const maxHp = Number(enemy.maxHp) || 1;
    const hpRatio = typeof enemy.hp === 'number' ? enemy.hp / maxHp : 1;
    const targetDrift = PATCH_FX.voidSurgeSuppressTimer > 0 ? 1.0 : hpRatio < 0.35 ? 0.85 : hpRatio < 0.65 ? 0.45 : 0;
    PATCH_FX.cloneDrift = Math.max(PATCH_FX.cloneDrift, targetDrift);
    const w = canvas ? canvas.width : 400;
    const ex = typeof enemy.x === 'number' ? enemy.x : w * 0.76;
    if (PATCH_FX.cloneDrift >= 0.45 && PATCH_FX.driftStage < 1) { PATCH_FX.driftStage = 1; addPopup(ex, groundY - 94, 'SIGNAL DRIFT', '#e879f9'); }
    else if (PATCH_FX.cloneDrift >= 0.85 && PATCH_FX.driftStage < 2) { PATCH_FX.driftStage = 2; addPopup(ex, groundY - 102, 'NOT YOURS...', '#c084fc'); }
  }

  function creditSharedWallet(pts, heal) {
    const gs = window.gameState;
    if (gs && typeof gs.score === 'number') gs.score += pts;
    if (heal && gs && typeof gs.heroHp === 'number') gs.heroHp = Math.min(gs.heroMaxHp || 100, gs.heroHp + heal);
    PATCH_FX.pendingWalletPoints += pts;
  }

  function flushWalletIfNeeded(dt) {
    if (PATCH_FX.pendingWalletPoints <= 0) return;
    PATCH_FX.walletFlushTimer += dt;
    if (PATCH_FX.walletFlushTimer < 0.75) return;
    PATCH_FX.walletFlushTimer = 0;
    const addPts = PATCH_FX.pendingWalletPoints; PATCH_FX.pendingWalletPoints = 0;
    try {
      const raw = localStorage.getItem('rhodes_legacy_wallet');
      if (!raw) return;
      const wallet = JSON.parse(raw);
      if (wallet && typeof wallet === 'object') { wallet.hubPoints = (Number(wallet.hubPoints) || 0) + Math.round(addPts * 0.25); localStorage.setItem('rhodes_legacy_wallet', JSON.stringify(wallet)); }
    } catch (_) {}
  }

  function spawnMarrowOrb(x, groundY, forceType) {
    if (PATCH_FX.orbs.length >= MAX_ORBS) PATCH_FX.orbs.shift();
    const canvas = getCombatCanvas(); const w = canvas ? canvas.width : 400; const roll = Math.random();
    const type = forceType || (roll < 0.3 ? 'gold' : roll < 0.54 ? 'emerald' : 'cyan');
    const palette = {
      gold: { color: '#facc15', pts: 250, heal: 0, label: '+250 MARROW' },
      cyan: { color: '#38bdf8', pts: 100, heal: 0, label: '+100 PTS' },
      emerald: { color: '#10b981', pts: 50, heal: 14, label: '+14 HP' }
    }[type];
    PATCH_FX.orbs.push({ x: Math.max(40, Math.min(w - 40, x + (Math.random() - 0.5) * 28)), y: groundY - 8, vx: (Math.random() - 0.5) * 2.1, r: type === 'gold' ? 9 : 7.5, type, color: palette.color, pts: palette.pts, heal: palette.heal, label: palette.label, grace: 0.55, life: 16 });
  }

  window.RFLDropMarrowOrb = function (x, forceType) { const canvas = getCombatCanvas(); spawnMarrowOrb(typeof x === 'number' ? x : (canvas ? canvas.width * 0.65 : 260), getGroundY(canvas), forceType); };
  window.RFLOnEnemyDefeated = function (x, isBoss) {
    const canvas = getCombatCanvas(); const gy = getGroundY(canvas); const ox = typeof x === 'number' ? x : (canvas ? canvas.width * 0.72 : 300);
    spawnMarrowOrb(ox, gy, isBoss ? 'gold' : undefined);
    if (isBoss) { spawnMarrowOrb(ox - 26, gy, 'cyan'); const eId = String((window.gameState && window.gameState.enemy && window.gameState.enemy.id) || '').toLowerCase(); if (eId && !PATCH_FX.defeatedBossIds.includes(eId)) PATCH_FX.defeatedBossIds.push(eId); }
    advanceStoryChapterIfReady();
  };

  function advanceStoryChapterIfReady() {
    const gs = window.gameState;
    if (!gs || PATCH_FX.chapterAdvanceCooldown > 0 || gs.mode === 'versus') return;
    const aliveDroids = PATCH_FX.droids.filter((d) => d.hp > 0).length;
    const bossDead = !gs.enemy || (typeof gs.enemy.hp === 'number' && gs.enemy.hp <= 0);
    const forcesZero = typeof gs.enemiesRemaining === 'number' && gs.enemiesRemaining <= 0;
    if (!bossDead || (!forcesZero && aliveDroids > 0)) return;
    const currentIdx = resolveChapterIndex(); const nextIdx = Math.min(STORY_CHAPTERS.length - 1, currentIdx + 1);
    if (nextIdx === currentIdx) return;
    PATCH_FX.chapterAdvanceCooldown = 1.4; PATCH_FX.bossPhaseTriggered = {}; PATCH_FX.cloneDrift = 0; PATCH_FX.driftStage = 0; PATCH_FX.droids = [];
    if (gs.enemy && (gs.enemy.id || gs.enemy.name)) { const k = String(gs.enemy.id || gs.enemy.name).toLowerCase(); if (!PATCH_FX.defeatedBossIds.includes(k)) PATCH_FX.defeatedBossIds.push(k); }
    gs.storyChapterIndex = nextIdx; gs.chapterIndex = nextIdx; gs.chapterName = STORY_CHAPTERS[nextIdx]; gs.stage = STORY_CHAPTERS[nextIdx];
    rotateStoryBoss(nextIdx);
    if (typeof window.RFLAdvanceStoryChapter === 'function') window.RFLAdvanceStoryChapter(nextIdx, STORY_CHAPTERS[nextIdx]);
    const canvas = getCombatCanvas();
    addPopup(canvas ? canvas.width * 0.5 : 200, 72, `SECTOR: ${STORY_CHAPTERS[nextIdx]}`, '#38bdf8');
  }

  function ensureStoryDroids(canvas) {
    if (!canvas) return;
    const gs = window.gameState;
    if (gs && (gs.mode === 'versus' || gs.paused)) return;
    const groundY = getGroundY(canvas); const alive = PATCH_FX.droids.filter((d) => d.hp > 0);
    if (alive.length < MAX_DROIDS) {
      const w = canvas.width; const slotOffsets = [68, 124, 180]; const slot = slotOffsets[alive.length % slotOffsets.length];
      PATCH_FX.droids.push({ id: 'droid_' + Date.now() + '_' + Math.floor(Math.random() * 999), x: Math.min(w - 46, Math.max(w * 0.56, w - slot)), y: groundY, hp: 42, maxHp: 42, vx: -0.9, flash: 0, frozen: 0, telegraph: 0, attackCd: 1.3 + Math.random() * 0.9, seed: Math.random() * Math.PI * 2 });
    }
  }

  function startZokitoGlideArc(canvas, heroX, heroY, groundY) {
    const w = canvas ? canvas.width : 400;
    PATCH_FX.zokitoGlide = { age: 0, duration: 1.5, startX: heroX, startY: heroY, peakX: Math.min(w - 72, heroX + 135), peakY: Math.max(58, groundY - 96), groundY, daggerTimer: 0 };
  }

  function updateZokitoGlide(dt, canvas) {
    const g = PATCH_FX.zokitoGlide;
    if (!g) return;
    g.age += dt;
    const t = Math.min(1, g.age / g.duration);
    let x = g.startX, y = g.startY, pose = 'glide';
    if (t < 0.25) { const p = t / 0.25; x = g.startX + (g.peakX - g.startX) * p; y = g.startY + (g.peakY - g.startY) * Math.sin(p * Math.PI * 0.5); pose = 'jump_right'; }
    else if (t < 0.82) {
      const p = (t - 0.25) / 0.57; x = g.peakX + (g.startX - g.peakX) * p; y = g.peakY + Math.sin(p * Math.PI) * 14; pose = 'glide_left';
      g.daggerTimer -= dt;
      if (g.daggerTimer <= 0) { g.daggerTimer = 0.14; [-0.22, 0, 0.22].forEach((spread) => addVfx({ type: 'zokito_dagger', x: x + 16, y: y + 6, vx: 320, vy: spread * 130 + 38, life: 0.52 })); }
    } else { const p = (t - 0.82) / 0.18; x = g.startX; y = g.peakY + (g.groundY - g.peakY) * p; pose = 'land'; }
    const gs = window.gameState;
    if (gs && typeof gs === 'object') { gs.heroX = x; gs.heroY = y; gs.heroPose = pose; gs.heroVx = 0; gs.heroVy = 0; }
    if (typeof window.RFLSetHeroPose === 'function') window.RFLSetHeroPose(x, y, pose);
    if (t >= 1) { if (gs && typeof gs === 'object') { gs.heroX = g.startX; gs.heroY = g.groundY; gs.heroPose = 'idle'; } PATCH_FX.zokitoGlide = null; }
  }

  function drawZokitoFeatherWings(ctx, heroX, heroY, mode, phase) {
    const flap = Math.sin(phase * 2.4) * 0.22;
    ctx.save(); ctx.translate(heroX + 4, heroY - 28);
    const drawWing = (side) => {
      ctx.save(); ctx.scale(side, 1);
      let angle = -0.32 + flap; if (mode === 'attack') angle = 0.25; if (mode === 'shield') angle = 1.15;
      ctx.rotate(angle);
      const grad = ctx.createLinearGradient(0, 0, -64, -28); grad.addColorStop(0, '#fef08a'); grad.addColorStop(0.5, '#fb923c'); grad.addColorStop(1, '#b91c1c');
      ctx.fillStyle = grad; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 5; i++) {
        ctx.save(); ctx.rotate(-0.34 + i * 0.17); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-28, -15, -62, -4); ctx.quadraticCurveTo(-30, 7, 0, 4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      ctx.restore();
    };
    drawWing(-1); drawWing(1); ctx.restore();
  }

  function drawKofiAkanHammer(ctx, x, y, angle) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
    ctx.fillStyle = '#451a03'; ctx.fillRect(-4, -46, 8, 54);
    ctx.fillStyle = '#facc15'; ctx.fillRect(-5, -18, 10, 4); ctx.fillRect(-5, -4, 10, 4);
    const headGrad = ctx.createLinearGradient(-32, -66, 32, -38); headGrad.addColorStop(0, '#1e293b'); headGrad.addColorStop(0.5, '#f59e0b'); headGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = headGrad; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-30, -54); ctx.quadraticCurveTo(-16, -68, 0, -60); ctx.quadraticCurveTo(16, -68, 30, -54); ctx.quadraticCurveTo(16, -40, 0, -48); ctx.quadraticCurveTo(-16, -40, -30, -54); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(7, -54); ctx.lineTo(0, -48); ctx.lineTo(-7, -54); ctx.closePath(); ctx.fill(); ctx.restore();
  }

  function startAllianceThenBeamClash(canvas, heroColor, bossColor) {
    const w = canvas ? canvas.width : 400; const groundY = getGroundY(canvas);
    triggerSurgeOverlay('prime', 3.6); triggerSurgeOverlay('void', 3.6);
    PATCH_FX.clash = null;
    PATCH_FX.allianceClash = {
      active: true, phase: 'lions', timer: 0, lionsDur: 1.05, dissolveDur: 0.35, tugDur: 2.35, tugPos: 0.5,
      heroPower: 1 + Math.min(0.85, PATCH_FX.marcusCharge * 0.9),
      bossPower: (PATCH_FX.voidSurgeSuppressTimer > 0 ? 0.55 : 1.05) * (1 - PATCH_FX.cloneDrift * 0.3),
      heroColor: heroColor || '#38bdf8', bossColor: bossColor || '#a855f7', y: groundY - 34, resolved: false
    };
    addPopup(w * 0.5, groundY - 92, 'SOLAR LION VS VOID LION!', '#fde047');
  }

  function maybeStartBeamClash(canvas, heroColor, bossColor) {
    if (!isPrimeVsNnamdiVoidLock(detectActiveHeroId())) return;
    const now = performance.now();
    const withinWindow = Math.abs(PATCH_FX.lastHeroSigAt - PATCH_FX.lastBossSigAt) < 1350 && now - PATCH_FX.lastHeroSigAt < 1400 && now - PATCH_FX.lastBossSigAt < 1400;
    const clashBusy = (PATCH_FX.clash && PATCH_FX.clash.active) || (PATCH_FX.allianceClash && PATCH_FX.allianceClash.active);
    if (withinWindow && !clashBusy) startAllianceThenBeamClash(canvas, heroColor, bossColor);
  }

  function applyLuettaVoidCorruption(durationSec) {
    const dur = typeof durationSec === 'number' ? durationSec : 5.0;
    const gs = window.gameState; const enemy = gs && gs.enemy;
    const key = String((enemy && (enemy.id || enemy.name)) || '').toLowerCase();
    if (!isVoidBossKey(key)) return false;
    PATCH_FX.voidWeakenedTimer = Math.max(PATCH_FX.voidWeakenedTimer, dur);
    PATCH_FX.voidSurgeSuppressTimer = Math.max(PATCH_FX.voidSurgeSuppressTimer, dur);
    PATCH_FX.voidSurgeMult = 0.35; PATCH_FX.cloneDrift = 1.0; PATCH_FX.driftStage = Math.max(PATCH_FX.driftStage, 2);
    if (enemy && typeof enemy === 'object') {
      if (typeof enemy.trinityCharge === 'number') enemy.trinityCharge = Math.max(0, enemy.trinityCharge - 35);
      if (typeof enemy.surge === 'number') enemy.surge = Math.max(0, enemy.surge - 35);
      enemy.surgeSuppressed = true;
    }
    const canvas = getCombatCanvas(); const w = canvas ? canvas.width : 400;
    if (PATCH_FX.clash && PATCH_FX.clash.active) { PATCH_FX.clash.power = Math.max(1.35, PATCH_FX.clash.power + 0.65); PATCH_FX.clash.clashX = Math.min(w - 56, PATCH_FX.clash.clashX + 82); }
    if (PATCH_FX.allianceClash && PATCH_FX.allianceClash.active) { PATCH_FX.allianceClash.tugPos = Math.min(1, PATCH_FX.allianceClash.tugPos + 0.24); PATCH_FX.allianceClash.heroPower += 0.45; }
    addPopup(w * 0.72, getGroundY(canvas) - 86, 'DNA CORRUPTED • SURGE WEAKENED!', '#e879f9');
    return true;
  }

  window.RFLTriggerLuettaAscent = function () {
    if (PATCH_FX.luettaUsed) return false;
    PATCH_FX.luettaUsed = true; PATCH_FX.luettaAscentTimer = 2.6;
    const canvas = getCombatCanvas(); const { heroX, groundY } = getHeroAnchor(canvas); const gs = window.gameState;
    if (gs && typeof gs === 'object' && typeof gs.heroHp === 'number') gs.heroHp = Math.min(gs.heroMaxHp || 100, gs.heroHp + 45);
    applyLuettaVoidCorruption(5.0);
    if (PATCH_FX.clash && PATCH_FX.clash.active) { PATCH_FX.clash.power += 0.55; PATCH_FX.clash.timer = Math.max(PATCH_FX.clash.timer, PATCH_FX.clash.maxTimer * 0.85); PATCH_FX.clash.clashX = Math.min((canvas ? canvas.width : 400) - 64, PATCH_FX.clash.clashX + 68); }
    if (PATCH_FX.allianceClash && PATCH_FX.allianceClash.active) { PATCH_FX.allianceClash.tugPos = Math.min(1, PATCH_FX.allianceClash.tugPos + 0.28); PATCH_FX.allianceClash.timer = Math.max(0, PATCH_FX.allianceClash.timer - 0.35); }
    addPopup(heroX + 18, groundY - 88, 'LUETTA ASCENT!', '#fde047');
    return true;
  };

  function triggerHeroMoveVfx(heroId, canvas, moveType) {
    if (!canvas) return;
    const w = canvas.width; const { heroX, heroY, groundY } = getHeroAnchor(canvas);
    PATCH_FX.lastStrikeAt = performance.now();
    if (PATCH_FX.allianceClash && PATCH_FX.allianceClash.active && PATCH_FX.allianceClash.phase === 'beam_tug') {
      PATCH_FX.allianceClash.tugPos = Math.min(1, PATCH_FX.allianceClash.tugPos + (moveType === 'trinity' ? 0.16 : 0.08));
    }
    const isSig = moveType === 'trinity' || moveType === 'special';
    if (isSig) PATCH_FX.lastHeroSigAt = performance.now();
    if (moveType === 'trinity' && PRIME_SURGE_HEROES.has(heroId)) triggerSurgeOverlay('prime', 1.55);

    if (heroId === 'xochitl') startZokitoGlideArc(canvas, heroX, heroY, groundY);
    else if (heroId === 'amina') {
      const baseX = Math.min(w - 60, Math.max(heroX + 105, w * 0.65));
      addVfx({ type: 'amina_spear_raise', x: heroX + 8, y: heroY - 38, life: 0.45 });
      [-46, 0, 46].forEach((offset, idx) => addVfx({ type: 'sky_lightning', x: Math.max(60, Math.min(w - 28, baseX + offset)), y: 0, groundY, life: 0.72 + idx * 0.08 }));
      addVfx({ type: 'boomerang_spear', x: heroX + 20, y: heroY - 28, maxX: w * 0.88, life: 1.1 });
    } else if (heroId === 'kofi') {
      addVfx({ type: 'kofi_hammer', x: heroX + 28, y: heroY - 18, groundY, life: 0.9 }); addFissure(heroX + 46, groundY, 1);
      addVfx({ type: 'golden_pulse', x: heroX + 34, y: groundY, maxR: w * 0.92, life: 1.0 });
    } else if (heroId === 'wakan') {
      addVfx({ type: 'tidal_wave', x: heroX + 16, y: groundY, life: 1.45 }); addVfx({ type: 'hydro_net', x: w * 0.68, y: groundY - 38, life: 1.35 });
      PATCH_FX.droids.forEach((d) => { d.frozen = 1.35; });
    } else if (heroId === 'marcus') {
      const stacks = Math.min(DOME_MAX_STACKS, Math.round(PATCH_FX.marcusCharge * DOME_MAX_STACKS));
      const mult = 1 + stacks * 0.55;
      addVfx({ type: 'marcus_bolt', x: heroX + 24, y: heroY - 30, endX: w - 36, thick: 4 + mult * 4.2, stacks, life: 0.65 });
      if (stacks > 0) addPopup(heroX + 36, groundY - 72, `DOME SURGE ${mult.toFixed(1)}x!`, '#38bdf8');
      if (moveType === 'special' || PATCH_FX.marcusCharge > 0) { PATCH_FX.marcusCharge = 0; PATCH_FX.marcusDomeTimer = 0; }
    } else if (heroId === 'sundiata' || moveType === 'trinity') {
      addVfx({ type: 'trinity_solar_lion', x: heroX + 30, y: heroY - 34, w, life: 1.75 });
    }
    if (isSig) maybeStartBeamClash(canvas, HERO_AURA_COLORS[heroId] || '#38bdf8', '#a855f7');
  }

  function triggerVillainMoveVfx(bossId, canvas, phaseTag) {
    if (!canvas) return;
    const w = canvas.width; const groundY = getGroundY(canvas); const { heroX } = getHeroAnchor(canvas);
    const key = String(bossId || '').toLowerCase();
    spawnVillainOrdnance(key, canvas, groundY);
    if (isVoidBossKey(key)) {
      const isNnamdiVoid = /nnamdi.*void|nanami.*void|void.*nnamdi|void.*nanami/.test(key);
      if (isNnamdiVoid) PATCH_FX.lastBossSigAt = performance.now();
      triggerSurgeOverlay('void', 1.55);
      addVfx({ type: 'reverse_trinity_beam', x: w - 44, y: groundY - 34, w, life: 1.65 });
      addPopup(w * 0.72, groundY - 76, 'OGWU-NWANNE SURGE!', '#c084fc');
      if (isNnamdiVoid) maybeStartBeamClash(canvas, getHeroShieldColor(detectActiveHeroId()), '#c084fc');
    } else if (key.includes('chrono')) {
      const targetX = phaseTag === 'behind' ? Math.max(48, heroX - 66) : Math.min(w - 56, heroX + 92);
      addVfx({ type: 'chrono_shift', fromX: w * 0.65, toX: targetX, y: groundY - 32, life: 0.75 }); addPopup(targetX, groundY - 74, 'TIME SHIFT!', '#fde047');
      if (phaseTag === 'defeat') {
        const pieces = [];
        for (let i = 0; i < 16; i++) { const ang = (i / 16) * Math.PI * 2; const spd = 85 + Math.random() * 130; pieces.push({ vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd * 0.7 - 70, r: 5 + (i % 3) * 3.5, rot: Math.random() * Math.PI * 2 }); }
        addVfx({ type: 'clock_shatter', x: targetX, y: groundY - 34, groundY, life: 1.9, pieces }); spawnMarrowOrb(targetX, groundY, 'gold');
      }
    } else if (key.includes('dread')) {
      addVfx({ type: 'dread_wave', x: w * 0.72, y: groundY, maxR: w * 0.75, life: 1.05 }); addPopup(w * 0.7, groundY - 72, 'HARMONIC LOCK!', '#f472b6');
    } else if (key.includes('apex') || key.includes('volt')) {
      addVfx({ type: 'apex_arc', x: w * 0.75, y: groundY - 34, endX: heroX, life: 0.55 }); addPopup(w * 0.65, groundY - 72, 'ARC SHOCK!', '#38bdf8');
    } else if (key.includes('prism')) {
      addVfx({ type: 'prism_blink', x: heroX + 68, y: groundY - 34, life: 0.7 }); addPopup(heroX + 68, groundY - 72, 'PHASE BLINK!', '#a855f7');
    }
  }

  function stepApexVoltAI(ctx, dt, gs, w, groundY, heroX, activeHero) {
    const enemy = gs && gs.enemy;
    if (!enemy || gs.paused || enemy.hp <= 0) return;
    const eKey = String(enemy.id || enemy.name || '').toLowerCase();
    if (!eKey.includes('apex') && !eKey.includes('volt')) return;

    if (!PATCH_FX.apexBaseX) PATCH_FX.apexBaseX = typeof enemy.x === 'number' ? enemy.x : w * 0.76;

    // 1. Static Dash movement + electric streak trail
    if (PATCH_FX.apexDashTimer > 0) {
      PATCH_FX.apexDashTimer -= dt;
      const p = 1 - Math.max(0, PATCH_FX.apexDashTimer / 0.42);
      const targetX = p < 0.5 ? heroX + 68 : PATCH_FX.apexBaseX;
      if (typeof enemy.x === 'number') {
        enemy.x += (targetX - enemy.x) * Math.min(1, dt * 14);
      }
      const ex = typeof enemy.x === 'number' ? enemy.x : w * 0.75;
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ex + 18, groundY - 36);
      ctx.lineTo(ex - 24, groundY - 28);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Double-Bolt Volley follow-up shot (high bolt)
    if (PATCH_FX.apexVolleyQueue > 0 && PATCH_FX.apexAiTimer <= 2.15) {
      PATCH_FX.apexVolleyQueue = 0;
      spawnVillainOrdnance('apex_volt', getCombatCanvas(), groundY);
      const lastOrd = PATCH_FX.enemyOrdnance[PATCH_FX.enemyOrdnance.length - 1];
      if (lastOrd) lastOrd.y = groundY - 58;
    }

    // 3. Storm Pillar telegraph & strike
    if (PATCH_FX.apexPillarTelegraph > 0) {
      PATCH_FX.apexPillarTelegraph -= dt;
      ctx.save();
      ctx.strokeStyle = '#38bdf8';
      ctx.globalAlpha = 0.65;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(PATCH_FX.apexPillarX, 0);
      ctx.lineTo(PATCH_FX.apexPillarX, groundY);
      ctx.stroke();
      ctx.restore();

      if (PATCH_FX.apexPillarTelegraph <= 0) {
        addVfx({ type: 'sky_lightning', x: PATCH_FX.apexPillarX, y: 0, groundY, life: 0.6 });
        addPopup(PATCH_FX.apexPillarX, groundY - 82, 'STORM PILLAR!', '#38bdf8');
        if (Math.abs(heroX - PATCH_FX.apexPillarX) < 38 && typeof gs.heroHp === 'number') {
          if (gs.isGuarding || gs.heroShieldActive) window.RFLRecordShieldHit(activeHero);
          else gs.heroHp = Math.max(0, gs.heroHp - 8);
        }
      }
    }

    // 4. 3-Move AI Cycle
    PATCH_FX.apexAiTimer -= dt;
    if (PATCH_FX.apexAiTimer <= 0) {
      const roll = Math.random();
      const ex = typeof enemy.x === 'number' ? enemy.x : w * 0.72;
      if (roll < 0.34) {
        PATCH_FX.apexState = 'dash';
        PATCH_FX.apexDashTimer = 0.42;
        PATCH_FX.apexAiTimer = 2.0;
        addPopup(ex, groundY - 76, 'STATIC DASH!', '#38bdf8');
      } else if (roll < 0.68) {
        PATCH_FX.apexState = 'volley';
        PATCH_FX.apexVolleyQueue = 1;
        PATCH_FX.apexAiTimer = 2.45;
        spawnVillainOrdnance('apex_volt', getCombatCanvas(), groundY);
        addPopup(ex, groundY - 76, 'VOLT VOLLEY!', '#38bdf8');
      } else {
        PATCH_FX.apexState = 'pillar';
        PATCH_FX.apexPillarX = Math.max(48, Math.min(w - 48, heroX + 18));
        PATCH_FX.apexPillarTelegraph = 0.55;
        PATCH_FX.apexAiTimer = 2.75;
      }
    }
  }

  function drawCroppedAsset(ctx, asset, crop, dx, dy, dw, dh, flipX) {
    if (!asset || !asset.ready || !asset.img.complete || asset.img.naturalWidth <= 0) return false;
    const nw = asset.img.naturalWidth, nh = asset.img.naturalHeight;
    const sx = Math.max(0, Math.min(nw - 1, nw * crop.sx));
    const sy = Math.max(0, Math.min(nh - 1, nh * crop.sy));
    const sw = Math.max(1, Math.min(nw - sx, nw * crop.sw));
    const sh = Math.max(1, Math.min(nh - sy, nh * crop.sh));
    ctx.save(); ctx.globalCompositeOperation = 'source-over';
    if (flipX) { ctx.translate(dx + dw, dy); ctx.scale(-1, 1); ctx.drawImage(asset.img, sx, sy, sw, sh, 0, 0, dw, dh); }
    else { ctx.drawImage(asset.img, sx, sy, sw, sh, dx, dy, dw, dh); }
    ctx.restore();
    return true;
  }

  function drawTrinitySurgeOverlays(ctx, w, h, groundY, activeHero, enemy) {
    const ac = PATCH_FX.allianceClash;
    const isVoidLock = isPrimeVsNnamdiVoidLock(activeHero) || Boolean(ac && ac.active);
    const inLions = Boolean(ac && ac.active && (ac.phase === 'lions' || ac.phase === 'dissolve_to_beam'));
    const inBeamTug = Boolean(ac && ac.active && ac.phase === 'beam_tug');
    const inClash = Boolean(PATCH_FX.clash && PATCH_FX.clash.active) || inLions || inBeamTug;
    const tugFade = inBeamTug ? 0.58 : 1;
    const lungeOffset = inLions ? Math.min(1, ac.timer / Math.max(0.2, ac.lionsDur)) * 20 : 0;
    const trioW = Math.min(w * 0.44, 210);
    const trioH = Math.min(h * 0.34, groundY * 0.72);
    const trioY = Math.max(8, groundY - trioH + 8);

    if (trinityPrimeOverlay.ready && (PATCH_FX.primeSurgeTimer > 0 || inBeamTug || (inClash && PRIME_SURGE_HEROES.has(activeHero)))) {
      const baseAlpha = inClash ? 0.92 : Math.min(0.95, (PATCH_FX.primeSurgeTimer / Math.max(0.2, PATCH_FX.primeSurgeMax)) * 1.45);
      ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(0.95, baseAlpha * tugFade));
      drawCroppedAsset(ctx, trinityPrimeOverlay, TRINITY_CROP.primes, 6 + lungeOffset, trioY, trioW, trioH, false);
      ctx.restore();
    }

    if (trinityVoidOverlay.ready && enemy && enemy.hp > 0 && isVoidLock && (PATCH_FX.voidSurgeTimer > 0 || inBeamTug || inClash)) {
      const drift = PATCH_FX.cloneDrift || 0;
      const flicker = drift >= 0.45 ? (Math.sin(performance.now() * 0.045) > 0.25 ? 0.94 : 0.52) : 1;
      const driftJitter = drift >= 0.45 ? Math.sin(performance.now() * 0.06) * (3 + drift * 6) : 0;
      const baseAlpha = (inClash ? 0.92 : Math.min(0.95, (PATCH_FX.voidSurgeTimer / Math.max(0.2, PATCH_FX.voidSurgeMax)) * 1.45)) * flicker;
      ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(0.95, baseAlpha * tugFade));
      drawCroppedAsset(ctx, trinityVoidOverlay, TRINITY_CROP.voids, w - trioW - 6 - lungeOffset + driftJitter, trioY, trioW, trioH, true);
      ctx.restore();
    }
  }

  function drawApexLion(ctx, isVoid, x, y, w, h, alpha) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    if (!isVoid && solarLionAsset.ready && solarLionAsset.img.complete && solarLionAsset.img.naturalWidth > 0) {
      ctx.drawImage(solarLionAsset.img, x - w * 0.5, y - h * 0.5, w, h);
    } else {
      ctx.translate(x, y);
      ctx.scale(isVoid ? -1 : 1, 1);
      ctx.fillStyle = isVoid ? '#7e22ce' : '#f59e0b';
      ctx.strokeStyle = isVoid ? '#e879f9' : '#fef08a';
      ctx.lineWidth = 2.2;
      drawRoundedRectPath(ctx, -w * 0.45, -h * 0.35, w * 0.9, h * 0.7, 14);
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function stepAndDrawAllianceClash(ctx, dt, now, w, groundY, heroX, gs) {
    const ac = PATCH_FX.allianceClash;
    if (!ac || !ac.active) return;
    ac.timer += dt;
    const midX = w * 0.5, lionY = groundY - 46, lionW = Math.min(112, w * 0.24), lionH = lionW * 0.68;

    if (ac.phase === 'lions') {
      const p = Math.min(1, ac.timer / ac.lionsDur);
      const ease = p * p * (3 - 2 * p);
      drawApexLion(ctx, false, (heroX + 34) + (midX - lionW * 0.42 - (heroX + 34)) * ease, lionY, lionW, lionH, 0.96);
      drawApexLion(ctx, true, (w - 44) + (midX + lionW * 0.42 - (w - 44)) * ease, lionY, lionW, lionH, 0.96);
      if (ac.timer >= ac.lionsDur) {
        ac.phase = 'dissolve_to_beam'; ac.timer = 0;
        addVfx({ type: 'clash_shockwave', x: midX, y: groundY, maxR: w * 0.55, life: 0.45 });
      }
      return;
    }

    if (ac.phase === 'dissolve_to_beam') {
      const p = Math.min(1, ac.timer / ac.dissolveDur);
      const fade = 1 - p;
      drawApexLion(ctx, false, midX - 24 - p * 36, lionY - p * 14, lionW * (1 + p * 0.25), lionH * (1 + p * 0.25), fade);
      drawApexLion(ctx, true, midX + 24 + p * 36, lionY - p * 14, lionW * (1 + p * 0.25), lionH * (1 + p * 0.25), fade);
      ctx.save(); ctx.globalAlpha = p * 0.9;
      ctx.fillStyle = ac.heroColor; ctx.fillRect(heroX + 20, ac.y - 8, Math.max(6, (midX - heroX - 20) * p), 16);
      ctx.fillStyle = ac.bossColor; const rightStart = midX + (w - 36 - midX) * (1 - p); ctx.fillRect(rightStart, ac.y - 8, Math.max(6, w - 36 - rightStart), 16);
      ctx.restore();
      if (ac.timer >= ac.dissolveDur) { ac.phase = 'beam_tug'; ac.timer = 0; addPopup(midX, groundY - 94, 'TRINITY BEAM LOCKED!', '#38bdf8'); }
      return;
    }

    const bossSuppressed = PATCH_FX.voidSurgeSuppressTimer > 0;
    const driftFactor = 1 - (PATCH_FX.cloneDrift || 0) * 0.45;
    const bossDrain = (bossSuppressed ? 0.08 : 0.21) * driftFactor;
    const heroPush = 0.16 * ac.heroPower + (PATCH_FX.luettaAscentTimer > 0 ? 0.24 : 0);

    ac.tugPos = Math.max(0, Math.min(1, ac.tugPos + (heroPush - bossDrain) * dt));
    const lockX = heroX + 24 + (w - heroX - 68) * ac.tugPos;
    const pulse = 1 + Math.sin(now * 0.05) * 0.18;

    PATCH_FX.driftPopupCooldown -= dt;
    if (PATCH_FX.cloneDrift >= 0.45 && PATCH_FX.driftPopupCooldown <= 0) {
      PATCH_FX.driftPopupCooldown = 1.15;
      addPopup(Math.min(w - 64, lockX + 36), ac.y - 36, OGWU_NWANNE_DRIFT_LINES[Math.floor(Math.random() * OGWU_NWANNE_DRIFT_LINES.length)], '#e879f9');
    }

    ctx.save();
    ctx.fillStyle = ac.heroColor; ctx.fillRect(heroX + 20, ac.y - 12 * pulse, Math.max(8, lockX - heroX - 20), 24 * pulse);
    ctx.fillStyle = bossSuppressed ? '#c084fc' : ac.bossColor; ctx.fillRect(lockX, ac.y - 10 * pulse, Math.max(8, w - 36 - lockX), 20 * pulse);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(lockX, ac.y, 16 * pulse, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();

    if ((ac.tugPos >= 0.96 || ac.tugPos <= 0.04 || ac.timer >= ac.tugDur) && !ac.resolved) {
      ac.resolved = true; ac.active = false;
      const heroWon = ac.tugPos >= 0.5;
      PATCH_FX.clashOutcomeFx = { heroWon, targetX: heroWon ? w - 68 : heroX + 20, dir: heroWon ? 1 : -1, age: 0, life: 0.65 };
      addVfx({ type: 'clash_shockwave', x: lockX, y: groundY, maxR: w * 0.95, life: 0.75 });
      if (heroWon) {
        addPopup(lockX, ac.y - 44, 'TRINITY WINS THE WAR!', '#fde047');
        if (gs && gs.enemy && typeof gs.enemy.hp === 'number') { gs.enemy.hp = Math.max(0, gs.enemy.hp - 64); if (typeof gs.enemy.x === 'number') gs.enemy.x = Math.min(w - 36, gs.enemy.x + 54); }
        creditSharedWallet(450, 0);
      } else {
        addPopup(heroX + 28, ac.y - 44, 'VOID WINS THE WAR!', '#e879f9');
        if (gs && typeof gs.heroX === 'number') gs.heroX = Math.max(32, gs.heroX - 48);
        if (gs && typeof gs.heroHp === 'number') gs.heroHp = Math.max(0, gs.heroHp - 24);
      }
    }
  }

  function holdVictoryBannerForShatter(durationSec, bossKey) {
    PATCH_FX.koHoldRemaining = Math.max(PATCH_FX.koHoldRemaining, durationSec); PATCH_FX.koHoldBossKey = bossKey;
    const candidates = Array.from(document.querySelectorAll('div, section, aside, dialog')).filter((el) => {
      if (el.id === 'rfl-bridge-modal' || el.closest('#rfl-bridge-modal')) return false;
      const txt = (el.textContent || '').toLowerCase();
      return (el.offsetParent !== null || getComputedStyle(el).display !== 'none') && (txt.includes('payhip') || txt.includes('resonance restored') || txt.includes('victory')) && txt.length < 700;
    });
    candidates.forEach((el) => { if (!PATCH_FX.hiddenBannerEls.some((item) => item.el === el)) { PATCH_FX.hiddenBannerEls.push({ el, prevVisibility: el.style.visibility }); el.style.visibility = 'hidden'; } });
  }

  function releaseHeldVictoryBanner() { PATCH_FX.hiddenBannerEls.forEach(({ el, prevVisibility }) => { el.style.visibility = prevVisibility || ''; }); PATCH_FX.hiddenBannerEls = []; }

  function installSafeExecuteStrike() {
    if (typeof window.executeStrike !== 'function' || window.executeStrike.__rflRestored) return typeof window.executeStrike === 'function';
    const originalExecuteStrike = window.executeStrike;
    function wrappedExecuteStrike(...args) {
      const gs = window.gameState;
      if (gs && typeof gs === 'object') { gs.powersLocked = false; gs.surgeLocked = false; }
      if (args[0] && typeof args[0] === 'string') { const mapped = resolveHeroId(args[0]); if (mapped) args[0] = mapped; }
      const canvas = getCombatCanvas(); const groundY = getGroundY(canvas); const activeHero = detectActiveHeroId(args[0]);
      const beforeHp = gs && gs.enemy ? gs.enemy.hp : null;
      const result = originalExecuteStrike.apply(this, args);
      triggerHeroMoveVfx(activeHero, canvas, args[0] === 'trinity' ? 'trinity' : 'strike');
      let killedAny = false;
      PATCH_FX.droids.forEach((d) => {
        if (d.hp > 0) {
          d.hp -= activeHero === 'marcus' ? 18 * (1 + PATCH_FX.marcusCharge * 0.95) : 18; d.flash = 0.24;
          if (d.hp <= 0) { killedAny = true; spawnMarrowOrb(d.x, groundY); addPopup(d.x, groundY - 48, 'ORB DROP!', '#38bdf8'); }
        }
      });
      if (!killedAny && Math.random() < 0.45 && canvas) spawnMarrowOrb(canvas.width * 0.62, groundY);
      PATCH_FX.droids = PATCH_FX.droids.filter((d) => d.hp > 0 || d.flash > 0);
      if (gs && gs.enemy && gs.enemy.maxHp) {
        const eId = String(gs.enemy.id || gs.enemy.name || 'boss'); const ratio = gs.enemy.hp / gs.enemy.maxHp;
        const trig = PATCH_FX.bossPhaseTriggered[eId] || (PATCH_FX.bossPhaseTriggered[eId] = {});
        updateOgwuNwanneDrift(gs, canvas, groundY);
        if (beforeHp !== null && ratio <= 0.7 && !trig.p70 && gs.enemy.hp > 0) { trig.p70 = true; gs.enemy.hp = Math.max(gs.enemy.hp, gs.enemy.maxHp * 0.68); triggerVillainMoveVfx(eId, canvas, 'p70'); }
        else if (beforeHp !== null && ratio <= 0.35 && !trig.p35 && gs.enemy.hp > 0) { trig.p35 = true; gs.enemy.hp = Math.max(gs.enemy.hp, gs.enemy.maxHp * 0.33); triggerVillainMoveVfx(eId, canvas, 'p35'); }
        else if (gs.enemy.hp <= 0 && !trig.defeat) {
          trig.defeat = true; const k = eId.toLowerCase();
          if (!PATCH_FX.defeatedBossIds.includes(k)) PATCH_FX.defeatedBossIds.push(k);
          spawnMarrowOrb(canvas ? canvas.width * 0.72 : 300, groundY, 'gold');
          if (k.includes('chrono')) { triggerVillainMoveVfx(eId, canvas, 'defeat'); holdVictoryBannerForShatter(1.9, eId); }
          advanceStoryChapterIfReady();
        }
      }
      syncTrinitySurgeButton(true);
      return result;
    }
    wrappedExecuteStrike.__rflRestored = true; wrappedExecuteStrike.__original = originalExecuteStrike; window.executeStrike = wrappedExecuteStrike;
    return true;
  }

  function installAuxiliarySkillHooks() {
    if (typeof window.executePlasmaOrb === 'function' && !window.executePlasmaOrb.__rflPatched) {
      const origOrb = window.executePlasmaOrb;
      window.executePlasmaOrb = function () { const res = origOrb.apply(this, arguments); triggerHeroMoveVfx(detectActiveHeroId(), getCombatCanvas(), 'special'); return res; };
      window.executePlasmaOrb.__rflPatched = true;
    }
    if (typeof window.executeBurst === 'function' && !window.executeBurst.__rflPatched) {
      const origBurst = window.executeBurst;
      window.executeBurst = function () { const res = origBurst.apply(this, arguments); window.RFLRecordShieldHit(detectActiveHeroId()); return res; };
      window.executeBurst.__rflPatched = true;
    }
  }

  window.RFLRecordShieldHit = function (heroName) {
    const id = resolveHeroId(heroName || detectActiveHeroId());
    if (id === 'marcus') {
      PATCH_FX.marcusCharge = Math.min(1, PATCH_FX.marcusCharge + 1 / DOME_MAX_STACKS);
      PATCH_FX.marcusDomeTimer = Math.min(DOME_MAX_DURATION, Math.max(PATCH_FX.marcusDomeTimer, 2.2) + 0.65);
      const canvas = getCombatCanvas(); const { heroX, groundY } = getHeroAnchor(canvas);
      addPopup(heroX + 20, groundY - 76, `VOLT BANKED ${Math.round(PATCH_FX.marcusCharge * DOME_MAX_STACKS)}/${DOME_MAX_STACKS}`, '#66fcf1');
    }
  };

  function startOverlayLoop() {
    if (PATCH_FX.overlayRunning) return;
    PATCH_FX.overlayRunning = true;
    let lastTime = performance.now();
    function tick(now) {
      requestAnimationFrame(tick);
      try {
        const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000)); lastTime = now;
        PATCH_FX.breathPhase += dt * 2.6;
        if (PATCH_FX.chapterAdvanceCooldown > 0) PATCH_FX.chapterAdvanceCooldown = Math.max(0, PATCH_FX.chapterAdvanceCooldown - dt);
        if (PATCH_FX.primeSurgeTimer > 0) PATCH_FX.primeSurgeTimer = Math.max(0, PATCH_FX.primeSurgeTimer - dt);
        if (PATCH_FX.voidSurgeTimer > 0) PATCH_FX.voidSurgeTimer = Math.max(0, PATCH_FX.voidSurgeTimer - dt);
        if (PATCH_FX.voidWeakenedTimer > 0) PATCH_FX.voidWeakenedTimer = Math.max(0, PATCH_FX.voidWeakenedTimer - dt);
        if (PATCH_FX.voidSurgeSuppressTimer > 0) { PATCH_FX.voidSurgeSuppressTimer = Math.max(0, PATCH_FX.voidSurgeSuppressTimer - dt); if (PATCH_FX.voidSurgeSuppressTimer === 0) { PATCH_FX.voidSurgeMult = 1; if (window.gameState && window.gameState.enemy) window.gameState.enemy.surgeSuppressed = false; } }
        flushWalletIfNeeded(dt);
        if (PATCH_FX.koHoldRemaining > 0) { PATCH_FX.koHoldRemaining = Math.max(0, PATCH_FX.koHoldRemaining - dt); if (PATCH_FX.koHoldRemaining === 0) releaseHeldVictoryBanner(); }
        const canvas = getCombatCanvas(); if (!canvas || !canvas.getContext) return;
        const ctx = canvas.getContext('2d'); const gs = window.gameState; const w = canvas.width; const h = canvas.height;
        if (!(w > 0 && h > 0 && ctx)) return;
        updateZokitoGlide(dt, canvas);
        if (gs && (gs.isGuarding || gs.heroShieldActive)) { if (PATCH_FX.marcusDomeTimer <= 0) PATCH_FX.marcusDomeTimer = DOME_MAX_DURATION; PATCH_FX.marcusDomeTimer -= dt; if (PATCH_FX.marcusDomeTimer <= 0) { gs.isGuarding = false; gs.heroShieldActive = false; PATCH_FX.marcusDomeTimer = 0; } } else PATCH_FX.marcusDomeTimer = 0;

        ctx.save(); ctx.globalCompositeOperation = 'source-over';
        const { heroX, heroY, groundY } = getHeroAnchor(canvas); const activeHero = detectActiveHeroId();
        updateOgwuNwanneDrift(gs, canvas, groundY);
        drawStageBackdrop(ctx, w, h, groundY);
        drawTrinitySurgeOverlays(ctx, w, h, groundY, activeHero, gs && gs.enemy);

        if (PATCH_FX.luettaAscentTimer > 0) {
          PATCH_FX.luettaAscentTimer = Math.max(0, PATCH_FX.luettaAscentTimer - dt);
          ctx.save(); ctx.globalAlpha = Math.min(1, PATCH_FX.luettaAscentTimer * 1.3) * 0.65;
          const g = ctx.createLinearGradient(heroX - 36, 0, heroX + 36, 0); g.addColorStop(0, 'rgba(250, 204, 21, 0)'); g.addColorStop(0.5, 'rgba(254, 240, 138, 0.85)'); g.addColorStop(1, 'rgba(250, 204, 21, 0)');
          ctx.fillStyle = g; ctx.fillRect(heroX - 40, 0, 80, groundY + 8); ctx.restore();
        }
        if (PATCH_FX.voidSurgeSuppressTimer > 0 && gs && gs.enemy) { if (typeof gs.enemy.trinityCharge === 'number') gs.enemy.trinityCharge = Math.max(0, gs.enemy.trinityCharge - 18 * dt); if (typeof gs.enemy.surge === 'number') gs.enemy.surge = Math.max(0, gs.enemy.surge - 18 * dt); }

        PATCH_FX.fissures.forEach((f) => { f.age += dt; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - f.age / f.life); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(f.x - 10, f.groundY + 2); ctx.lineTo(f.x + 28, f.groundY + 7); ctx.lineTo(f.x + 68, f.groundY + 3); ctx.stroke(); ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 1.4; ctx.stroke(); ctx.restore(); });
        PATCH_FX.fissures = PATCH_FX.fissures.filter((f) => f.age < f.life);

        if (!PATCH_FX.seededDemoOrbs && PATCH_FX.orbs.length === 0) { PATCH_FX.seededDemoOrbs = true; spawnMarrowOrb(w * 0.56, groundY, 'cyan'); spawnMarrowOrb(w * 0.66, groundY, 'gold'); }

        if (gs && gs.enemy && !gs.paused && gs.enemy.hp > 0) {
          const eKey = String(gs.enemy.id || gs.enemy.name || '').toLowerCase();
          PATCH_FX.bossSigCd -= dt * (PATCH_FX.voidSurgeSuppressTimer > 0 ? PATCH_FX.voidSurgeMult : 1);
          if (PATCH_FX.bossSigCd <= 0) { PATCH_FX.bossSigCd = 4.2; triggerVillainMoveVfx(eKey, canvas, 'sig'); }
          if (eKey.includes('chrono')) {
            PATCH_FX.chronoAiTimer -= dt;
            if (PATCH_FX.chronoAiTimer <= 0.32 && PATCH_FX.chronoAiTimer > 0) PATCH_FX.chronoTelegraph = 0.32;
            if (PATCH_FX.chronoAiTimer <= 0) {
              PATCH_FX.chronoSide *= -1; PATCH_FX.chronoAiTimer = 1.65;
              triggerVillainMoveVfx(eKey, canvas, PATCH_FX.chronoSide < 0 ? 'behind' : 'front');
              if (typeof gs.enemy.x === 'number') gs.enemy.x = PATCH_FX.chronoSide < 0 ? Math.max(36, heroX - 64) : Math.min(w - 48, heroX + 94);
              if (typeof gs.heroHp === 'number') { if (gs.isGuarding) window.RFLRecordShieldHit(activeHero); else gs.heroHp = Math.max(0, gs.heroHp - 5); }
            }
          }
          stepApexVoltAI(ctx, dt, gs, w, groundY, heroX, activeHero);
        }

        PATCH_FX.enemyOrdnance.forEach((ord) => {
          ord.age += dt; ord.x += ord.vx * dt; ord.rot += dt * 11;
          ctx.save(); ctx.translate(ord.x, ord.y);
          if (ord.kind === 'drill_slug') { ctx.rotate(ord.rot); ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(-14, -7); ctx.lineTo(14, 0); ctx.lineTo(-14, 7); ctx.closePath(); ctx.fill(); }
          else if (ord.kind === 'clock_shard') { ctx.rotate(ord.rot); ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(10, 0); ctx.moveTo(0, -10); ctx.lineTo(0, 10); ctx.stroke(); }
          else if (ord.kind === 'void_ribbon') { ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(-14, Math.sin(ord.rot) * 6); ctx.quadraticCurveTo(0, -Math.sin(ord.rot) * 10, 14, Math.sin(ord.rot) * 6); ctx.stroke(); }
          else { ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill(); }
          ctx.restore();
          if (Math.abs(ord.x - (heroX + 12)) < 26) { ord.age = ord.life; if (gs && (gs.isGuarding || gs.heroShieldActive)) window.RFLRecordShieldHit(activeHero); }
        });
        PATCH_FX.enemyOrdnance = PATCH_FX.enemyOrdnance.filter((o) => o.age < o.life && o.x > -30);

        ensureStoryDroids(canvas);
        PATCH_FX.droids.forEach((d, idx) => {
          if (d.hp <= 0) { d.flash -= dt; return; }
          if (d.frozen > 0) d.frozen -= dt;
          else if (!gs || !gs.paused) {
            const targetX = Math.min(w - 46, heroX + 64 + idx * 48);
            if (d.x > targetX) d.x += d.vx; else if (d.x < targetX - 18) d.x += 0.4;
            PATCH_FX.droids.forEach((other, oIdx) => { if (oIdx !== idx && other.hp > 0 && Math.abs(other.x - d.x) < 36) d.x += d.x < other.x ? -1.1 : 1.1; });
            d.x = Math.max(heroX + 44, Math.min(w - 38, d.x));
            d.attackCd -= dt; if (d.attackCd <= 0.3 && d.attackCd > 0) d.telegraph = d.attackCd;
            if (d.attackCd <= 0) { d.attackCd = 1.9 + idx * 0.45; d.telegraph = 0; addVfx({ type: 'droid_shot', x: d.x - 10, y: groundY - 26, endX: heroX + 10, life: 0.28 }); if (gs && typeof gs.heroHp === 'number') { if (gs.isGuarding) window.RFLRecordShieldHit(activeHero); else gs.heroHp = Math.max(0, gs.heroHp - 3.5); } }
          }
          if (d.flash > 0) d.flash -= dt; if (d.telegraph > 0) d.telegraph -= dt;
          const breath = 1 + Math.sin(PATCH_FX.breathPhase + d.seed) * 0.035; const stride = d.frozen > 0 ? 0 : Math.sin(now * 0.009 + d.seed) * 5;
          ctx.save(); ctx.translate(d.x, groundY); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(0, 2, 18, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.scale(1 / breath, breath);
          ctx.fillStyle = '#1e293b'; ctx.fillRect(-10, -12, 7, 12 + stride * 0.25); ctx.fillRect(3, -12, 7, 12 - stride * 0.25);
          ctx.fillStyle = d.flash > 0 ? '#ffffff' : d.frozen > 0 ? '#38bdf8' : '#334155'; ctx.strokeStyle = d.telegraph > 0 ? '#f97316' : '#94a3b8'; ctx.lineWidth = d.telegraph > 0 ? 2.5 : 1.5;
          drawRoundedRectPath(ctx, -16, -38, 32, 26, 4); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#0f172a'; ctx.fillRect(-10, -50, 20, 12); ctx.fillStyle = d.telegraph > 0 ? '#f97316' : d.frozen > 0 ? '#bae6fd' : '#ef4444'; ctx.fillRect(-7, -46, 14, 4); ctx.restore();
        });

        PATCH_FX.orbs.forEach((orb) => {
          orb.life -= dt; if (orb.grace > 0) orb.grace -= dt; orb.x += orb.vx; orb.vx *= 0.94; orb.y = groundY - orb.r + 1;
          const dx = heroX - orb.x;
          if (orb.grace <= 0 && Math.abs(dx) < 110) orb.x += Math.sign(dx) * Math.min(Math.abs(dx), 3.4);
          if (orb.grace <= 0 && Math.abs(dx) < 28) { orb.life = 0; addPopup(heroX, groundY - 64, orb.label, orb.color); creditSharedWallet(orb.pts, orb.heal); }
          ctx.save(); ctx.fillStyle = orb.color; ctx.beginPath(); ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.3; ctx.stroke();
          ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center'; ctx.fillText(orb.label, orb.x, orb.y - orb.r - 6); ctx.restore();
        });
        PATCH_FX.orbs = PATCH_FX.orbs.filter((o) => o.life > 0);

        if (activeHero === 'xochitl') drawZokitoFeatherWings(ctx, heroX, heroY, (gs && (gs.isGuarding || gs.heroShieldActive)) ? 'shield' : (Boolean(PATCH_FX.zokitoGlide) || now - PATCH_FX.lastStrikeAt < 450) ? 'attack' : 'ascend', PATCH_FX.breathPhase);
        if (activeHero === 'kofi') { const sinceStrike = (now - PATCH_FX.lastStrikeAt) / 1000; drawKofiAkanHammer(ctx, heroX + 26, heroY - 28, sinceStrike < 0.55 ? -1.45 + (sinceStrike / 0.55) * 2.45 : -0.45 + Math.sin(PATCH_FX.breathPhase) * 0.08); }

        if (gs && (gs.isGuarding || gs.heroShieldActive)) {
          const sColor = getHeroShieldColor(activeHero); const stacks = activeHero === 'marcus' ? Math.round(PATCH_FX.marcusCharge * DOME_MAX_STACKS) : 0; const radius = 35 + stacks * 3.2;
          ctx.save(); ctx.strokeStyle = stacks >= 2 ? '#fde047' : sColor; ctx.fillStyle = sColor + (stacks > 0 ? '44' : '28'); ctx.lineWidth = 2.8 + stacks * 1.5;
          ctx.beginPath(); ctx.arc(heroX + 6, heroY - 24, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          for (let m = 0; m < stacks * 2; m++) { const ang = now * 0.006 + (m / Math.max(1, stacks * 2)) * Math.PI * 2; ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(heroX + 6 + Math.cos(ang) * (radius + 4), heroY - 24 + Math.sin(ang) * (radius + 4), 3.2, 0, Math.PI * 2); ctx.fill(); }
          ctx.restore();
        }

        PATCH_FX.vfx.forEach((fx) => {
          fx.age += dt; const t = Math.min(1, fx.age / fx.life);
          if (fx.type === 'zokito_dagger') { const px = fx.x + (fx.vx || 280) * fx.age, py = fx.y + (fx.vy || 0) * fx.age; ctx.save(); ctx.translate(px, py); ctx.rotate(Math.atan2(fx.vy || 0, fx.vx || 280)); ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(15, 0); ctx.quadraticCurveTo(-2, -6, -13, -2); ctx.quadraticCurveTo(-6, 5, 15, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
          else if (fx.type === 'tidal_wave') { const wx = fx.x + t * (w - 10), waveH = 76 * Math.sin(Math.min(1, t * 1.25) * Math.PI * 0.78 + 0.22); ctx.save(); const grad = ctx.createLinearGradient(wx - 78, groundY - waveH, wx + 24, groundY); grad.addColorStop(0, 'rgba(8, 47, 73, 0.92)'); grad.addColorStop(0.55, 'rgba(6, 182, 212, 0.86)'); grad.addColorStop(1, 'rgba(224, 242, 254, 0.95)'); ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(wx - 82, groundY); ctx.quadraticCurveTo(wx - 48, groundY - waveH * 1.32, wx + 14, groundY - waveH * 0.88); ctx.quadraticCurveTo(wx + 42, groundY - waveH * 0.35, wx + 24, groundY); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.stroke(); ctx.restore(); }
          else if (fx.type === 'hydro_net') { const r = 20 + t * 36; ctx.save(); ctx.strokeStyle = `rgba(103, 232, 249, ${1 - t})`; ctx.lineWidth = 1.6; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(fx.x - r, fx.y + i * 11); ctx.lineTo(fx.x + r, fx.y + i * 11); ctx.moveTo(fx.x + i * 11, fx.y - r); ctx.lineTo(fx.x + i * 11, fx.y + r); ctx.stroke(); } ctx.restore(); }
          else if (fx.type === 'amina_spear_raise') { ctx.save(); ctx.translate(fx.x, fx.y); ctx.rotate(-0.45); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 26); ctx.lineTo(0, -34); ctx.stroke(); ctx.restore(); }
          else if (fx.type === 'sky_lightning') { ctx.save(); ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 5 * (1 - t); ctx.beginPath(); ctx.moveTo(fx.x, 0); ctx.lineTo(fx.x - 18, groundY * 0.32); ctx.lineTo(fx.x + 14, groundY * 0.64); ctx.lineTo(fx.x - 8, groundY); ctx.stroke(); ctx.restore(); }
          else if (fx.type === 'boomerang_spear') { const arcT = Math.sin(t * Math.PI); ctx.save(); ctx.translate(fx.x + arcT * (fx.maxX - fx.x), fx.y - arcT * 24); ctx.rotate(t * Math.PI * 6); ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.stroke(); ctx.restore(); }
          else if (fx.type === 'kofi_hammer') drawKofiAkanHammer(ctx, fx.x, fx.y, -1.45 + t * 2.45);
          else if (fx.type === 'golden_pulse' || fx.type === 'dread_wave' || fx.type === 'clash_shockwave') { const r = fx.maxR * t; ctx.save(); ctx.strokeStyle = fx.type === 'golden_pulse' ? '#facc15' : fx.type === 'dread_wave' ? '#ec4899' : '#fef08a'; ctx.lineWidth = (fx.type === 'clash_shockwave' ? 6 : 4) * (1 - t); ctx.beginPath(); ctx.arc(fx.x, groundY, r, Math.PI, 0); ctx.stroke(); ctx.restore(); }
          else if (fx.type === 'marcus_bolt' || fx.type === 'apex_arc' || fx.type === 'droid_shot') { ctx.save(); const isMarcus = fx.type === 'marcus_bolt'; ctx.strokeStyle = isMarcus ? '#38bdf8' : fx.type === 'droid_shot' ? '#fb7185' : '#a855f7'; ctx.lineWidth = (fx.thick || 3) * (1 - t); ctx.beginPath(); ctx.moveTo(fx.x, fx.y); const segs = isMarcus ? 6 : 1; for (let s = 1; s <= segs; s++) ctx.lineTo(fx.x + ((fx.endX - fx.x) * s) / segs, fx.y + (s < segs ? (Math.random() - 0.5) * (14 + (fx.stacks || 0) * 7) : 0)); ctx.stroke(); ctx.restore(); }
          else if (fx.type === 'trinity_solar_lion' || fx.type === 'reverse_trinity_beam') {
            const isVoid = fx.type === 'reverse_trinity_beam'; const suppressed = isVoid && PATCH_FX.voidSurgeSuppressTimer > 0; const cCore = isVoid ? (suppressed ? '#c084fc' : '#a855f7') : '#fef08a';
            ctx.save();
            if (t < 0.35) { const vr = 14 + t * 80; ctx.strokeStyle = cCore; ctx.lineWidth = suppressed ? 2 : 4; ctx.beginPath(); ctx.arc(fx.x, fx.y, vr, now * 0.015, now * 0.015 + Math.PI * 1.4); ctx.stroke(); }
            else { const bt = (t - 0.35) / 0.65; const beamH = (22 + Math.sin(bt * Math.PI) * 32) * (suppressed ? 0.45 : 1); ctx.fillStyle = cCore; ctx.globalAlpha = (suppressed ? 0.45 : 0.85) * (1 - bt * 0.3); ctx.fillRect(isVoid ? 0 : fx.x, fx.y - beamH / 2, isVoid ? fx.x : w - fx.x, beamH); const lx = isVoid ? fx.x - bt * (w - 40) : fx.x + bt * (w - 40); if (!isVoid && solarLionAsset.ready && solarLionAsset.img.complete && solarLionAsset.img.naturalWidth > 0) ctx.drawImage(solarLionAsset.img, lx - 34, fx.y - 30, 68, 56); }
            ctx.restore();
          } else if (fx.type === 'chrono_shift') { const cx = fx.fromX + (fx.toX - fx.fromX) * Math.min(1, t * 1.6); ctx.save(); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(cx, fx.y, 26 * (1 - t * 0.4), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
          else if (fx.type === 'clock_shatter') { (fx.pieces || []).forEach((p, i) => { const px = fx.x + p.vx * fx.age, py = Math.min(groundY - p.r * 0.4, fx.y + p.vy * fx.age + 240 * fx.age * fx.age); ctx.save(); ctx.translate(px, py); ctx.rotate(p.rot + fx.age * (i % 2 === 0 ? 7 : -7)); ctx.strokeStyle = i % 3 === 0 ? '#38bdf8' : '#facc15'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }); }
        });
        PATCH_FX.vfx = PATCH_FX.vfx.filter((fx) => fx.age < fx.life);

        stepAndDrawAllianceClash(ctx, dt, now, w, groundY, heroX, gs);

        if (PATCH_FX.clash && PATCH_FX.clash.active) {
          const c = PATCH_FX.clash; c.timer += dt; const prog = Math.min(1, c.timer / c.maxTimer); const jitter = (Math.random() - 0.5) * 14; const lockX = c.clashX + Math.sin(now * 0.03) * 18; const voidScale = PATCH_FX.voidSurgeSuppressTimer > 0 ? 0.45 : 1;
          ctx.save(); ctx.fillStyle = c.heroColor; ctx.fillRect(heroX + 20, c.y - 12 + jitter * 0.4, Math.max(10, lockX - heroX - 20), 24); ctx.fillStyle = c.bossColor; ctx.fillRect(lockX, c.y - 12 * voidScale - jitter * 0.4, Math.max(10, w - 32 - lockX), 24 * voidScale);
          const orbR = 16 + prog * 36; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(lockX, c.y + jitter * 0.5, orbR * 0.45, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(lockX, c.y + jitter * 0.5, orbR, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
          if (prog >= 1 && !c.resolved) {
            c.resolved = true; c.active = false; const heroWon = c.power >= 1;
            PATCH_FX.clashOutcomeFx = { heroWon, targetX: heroWon ? w - 68 : heroX + 20, dir: heroWon ? 1 : -1, age: 0, life: 0.65 };
            addVfx({ type: 'clash_shockwave', x: lockX, y: groundY, maxR: w * 0.95, life: 0.75 });
            if (heroWon) { addPopup(lockX, c.y - 44, 'OVERDRIVE BLAST!', '#38bdf8'); if (gs && gs.enemy && typeof gs.enemy.hp === 'number') { gs.enemy.hp = Math.max(0, gs.enemy.hp - Math.round(38 * c.power)); if (typeof gs.enemy.x === 'number') gs.enemy.x = Math.min(w - 36, gs.enemy.x + 54); } creditSharedWallet(300, 0); }
            else { addPopup(heroX + 24, c.y - 44, 'VOID RECOIL!', '#e879f9'); if (gs && typeof gs.heroX === 'number') gs.heroX = Math.max(32, gs.heroX - 48); if (gs && typeof gs.heroHp === 'number') gs.heroHp = Math.max(0, gs.heroHp - 18); }
          }
        }

        if (PATCH_FX.clashOutcomeFx) {
          const fx = PATCH_FX.clashOutcomeFx; fx.age += dt; const t = Math.min(1, fx.age / fx.life); const flashAlpha = Math.max(0, (1 - t * 1.8) * 0.75); const beamColor = fx.heroWon ? '#fef9c3' : '#e879f9';
          ctx.save(); if (flashAlpha > 0) { ctx.fillStyle = beamColor; ctx.globalAlpha = flashAlpha; ctx.fillRect(0, 0, w, h); }
          ctx.globalAlpha = (1 - t) * 0.85; ctx.fillStyle = beamColor; ctx.beginPath();
          ctx.ellipse(fx.targetX + fx.dir * t * 48, groundY - 38, 34 + t * 28, 56 * (1 - t * 0.35), 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
          if (t >= 1) PATCH_FX.clashOutcomeFx = null;
        }

        PATCH_FX.popups.forEach((pop) => { pop.age += dt; pop.y += pop.vy * dt; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - pop.age / pop.life); ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = pop.color; ctx.fillText(pop.text, pop.x, pop.y); ctx.restore(); });
        PATCH_FX.popups = PATCH_FX.popups.filter((p) => p.age < p.life);
        ctx.restore();
      } catch (err) { PATCH_FX.loopErrorCount += 1; if (PATCH_FX.loopErrorCount <= 5) console.warn('[RFL Brawler Patch] Overlay frame caught:', err); }
    }
    requestAnimationFrame(tick);
  }

  function syncTrinitySurgeButton(force) {
    const surgeBtn = Array.from(document.querySelectorAll('button')).find((b) => (b.textContent || '').toUpperCase().includes('TRINITY SURGE'));
    if (!surgeBtn) return;
    const txt = (surgeBtn.textContent || '').toUpperCase(); const isFull = txt.includes('100%') || txt.includes('3/3');
    if (!force && PATCH_FX.lastSurgeReadyState === isFull) return;
    PATCH_FX.lastSurgeReadyState = isFull;
    if (isFull) {
      surgeBtn.disabled = false; surgeBtn.removeAttribute('disabled'); surgeBtn.style.opacity = '1'; surgeBtn.style.pointerEvents = 'auto';
      surgeBtn.style.background = 'linear-gradient(90deg, #f59e0b, #a855f7, #06b6d4)'; surgeBtn.style.color = '#ffffff'; surgeBtn.style.border = '1px solid #fde047'; surgeBtn.style.boxShadow = '0 0 14px rgba(250, 204, 21, 0.75)';
    }
  }

  function syncReportButtonsLayout() {
    if (!document.getElementById('rfl-report-btn-fix')) {
      const style = document.createElement('style');
      style.id = 'rfl-report-btn-fix';
      style.textContent = `
        .battle-report, #battle-report, [id*="report" i], [class*="report" i] {
          scroll-padding-bottom: 220px;
        }
        .rfl-pinned-report-btn {
          position: fixed !important;
          left: 50% !important;
          transform: translateX(-50%) !important;
          bottom: calc(176px + env(safe-area-inset-bottom, 0px)) !important;
          z-index: 95 !important;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.75) !important;
          opacity: 1 !important;
          visibility: visible !important;
          pointer-events: auto !important;
        }
      `;
      document.head.appendChild(style);
    }

    const reportVisible = Boolean(
      document.querySelector('#battle-report, .battle-report') ||
      Array.from(document.querySelectorAll('div, section')).some(
        (el) => el.offsetParent !== null && (el.textContent || '').includes('BATTLE REPORT') && el.textContent.length < 2500
      )
    );

    const actionButtons = Array.from(document.querySelectorAll('button, a')).filter((btn) => {
      const txt = (btn.textContent || '').toUpperCase().trim();
      return (
        txt.includes('NEXT BOSS') ||
        txt.includes('NEXT PLAYER') ||
        txt.includes('NEXT MATCH') ||
        txt.includes('NEXT STAGE') ||
        txt.includes('NEXT CHAPTER') ||
        txt.includes('RETURN TO DECK')
      );
    });

    actionButtons.forEach((btn) => {
      const txt = (btn.textContent || '').toUpperCase();
      const isNextBtn = txt.includes('NEXT');
      if (reportVisible && isNextBtn && btn.offsetParent !== null) {
        btn.classList.add('rfl-pinned-report-btn');
      } else {
        btn.classList.remove('rfl-pinned-report-btn');
      }
    });
  }

  function wireHooksOnce() {
    registerVespera();
    syncVoidCardsAndCropsInDom();
    installChapterAdvanceWeave();
    weaveStoryStartButtons();
    installSafeExecuteStrike();
    installAuxiliarySkillHooks();
  }

  function bootPatch() {
    wireHooksOnce();
    loadStageImage(resolveChapterIndex());
    syncTrinitySurgeButton(true);
    syncReportButtonsLayout();
    startOverlayLoop();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootPatch); else bootPatch();
  let retries = 0;
  const retryTimer = setInterval(() => { syncVoidCardsAndCropsInDom(); retries += 1; if (retries > 6) clearInterval(retryTimer); }, 900);
  setInterval(() => { syncTrinitySurgeButton(false); syncReportButtonsLayout(); }, 600);
  console.info(`[RFL Brawler Patch] v${PATCH_VERSION} active.`);
})();
