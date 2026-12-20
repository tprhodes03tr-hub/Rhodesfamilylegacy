/**
 * rfl-void-expansion.js
 * Standalone Card Codex, Flip-Card Dossier & Power Metadata Registry
 * Rhodes Family Legacy — Vanguard Universe
 *
 * Safe isolated data plugin: zero routing logic, zero button hijacking.
 * Consumed by Card Clash, Card Codex, and (future) 2D Side-Brawler.
 */
(function () {
  'use strict';

  const EXPANSION_VERSION = '2026-12-19.codex-v2';

  // ---------------------------------------------------------
  // 1) VOIDED DOSSIER & ANTI-TRINITY CARDS (V-01 to V-05)
  // ---------------------------------------------------------
  const VOID_CARDS = [
    {
      id: 'V-01',
      name: 'Vespera',
      title: 'The Void-Weaver (Base Tier)',
      faction: 'Ashen Syndicate • Mystic Command',
      tier: 'Base',
      pwr: 88,
      def: 84,
      void: 95,
      sprite: '1797716166034.png',
      crop: { size: '280% auto', pos: '50% 18%' },
      signatureMove: 'Void Rift Anchor',
      powerTags: ['void_rift', 'blade_strike', 'lineage_sever'],
      bio: 'Apex mystic of the three-pillar Syndicate command. Weaves void-resonance rifts that anchor corrupted clones into physical reality.'
    },
    {
      id: 'V-02',
      name: 'Vespera Ascendant',
      title: 'Sovereign of the Unwritten',
      faction: 'Ashen Syndicate • Mystic Command',
      tier: 'Supreme',
      pwr: 96,
      def: 90,
      void: 99,
      sprite: '1797716166034.png',
      crop: { size: '260% auto', pos: '50% 55%' },
      signatureMove: 'Unwritten Eclipse',
      powerTags: ['eclipse_beam', 'void_shield', 'rift_collapse'],
      bio: 'Supreme dual-tier form of Vespera. Amplifies the Voided Anti-Trinity and threatens to rewrite ancestral memory lines.'
    },
    {
      id: 'V-03',
      name: 'Marcus Void',
      title: 'The Dark Grid',
      faction: 'Voided Anti-Trinity',
      tier: 'Anti-Trinity',
      pwr: 93,
      def: 88,
      void: 91,
      sprite: '1797716082027.png',
      crop: { size: '280% auto', pos: '22% 18%' },
      signatureMove: 'Inverted 313 Surge',
      powerTags: ['dark_bolt', 'inverted_vortex', 'grid_drain'],
      bio: 'Corrupted echo of Marcus Prime. Retains a faint sliver of fractured consciousness beneath Vespera’s void anchor.'
    },
    {
      id: 'V-04',
      name: 'Sundiata Void',
      title: 'The Hollow Lion',
      faction: 'Voided Anti-Trinity',
      tier: 'Anti-Trinity',
      pwr: 91,
      def: 95,
      void: 92,
      sprite: '1797716082027.png',
      crop: { size: '280% auto', pos: '50% 72%' },
      signatureMove: 'Hollow Drum Bastion',
      powerTags: ['hollow_lion', 'drum_shockwave', 'void_carapace'],
      bio: 'Shadowed reflection of Sundiata Prime wielding a corrupted bronze drum. A tiny spark of true memory still resists inside.'
    },
    {
      id: 'V-05',
      name: 'Nnamdi Void',
      title: 'The Host Anchor',
      faction: 'Voided Anti-Trinity',
      tier: 'Anti-Trinity Anchor',
      pwr: 94,
      def: 89,
      void: 96,
      sprite: '1797716778538.png',
      crop: { size: '240% auto', pos: '50% 22%' },
      signatureMove: 'Voided Trinity Beam',
      powerTags: ['host_anchor', 'clone_swap', 'trinity_collapse'],
      bio: 'Field anchor for the Voided Anti-Trinity. Warps, swaps, or absorbs the corrupted echoes into a Voided Trinity Beam.'
    }
  ];

  // ---------------------------------------------------------
  // 2) HERO CODEX & SIGNATURE POWER REGISTRY (READ-ONLY SOURCE)
  // ---------------------------------------------------------
  const HERO_CODEX = [
    {
      id: 'marcus',
      aliases: ['marcus', 'marcus prime'],
      name: 'Marcus Prime',
      title: 'The Living Nexus (Detroit ’313 Grid)',
      faction: 'Ancestral Vanguard',
      pwr: 96,
      def: 92,
      resonance: 90,
      sprite: 'marcus.png',
      altSprite: '1797716082027.png',
      signatureMove: 'Marrow Globe Convergence',
      moveset: [
        { key: 'electric_bolt', label: 'Electric Bolt' },
        { key: 'juracan_vortex', label: 'Juracán Vortex' },
        { key: 'kinetic_shield', label: 'Kinetic Shield' },
        { key: 'solar_lion_conduit', label: 'Solar Lion Conduit' }
      ],
      bio: 'Network anchor of the Core Prime Trinity. Converts kinetic and bio-electric shock into unified surges across the ’313 Grid.'
    },
    {
      id: 'xochitl',
      aliases: ['xochitl', 'zokito', 'zoqquonet'],
      name: 'Xochitl / Zokito',
      title: 'Obsidian Sun',
      faction: 'Ancestral Vanguard',
      pwr: 94,
      def: 90,
      resonance: 95,
      sprite: 'xochitl.png',
      altSprite: '1797716603693.png',
      signatureMove: 'Obsidian Cloak & Solar Force-Field',
      moveset: [
        { key: 'fairy_flight', label: 'Fairy-Wing Flight' },
        { key: 'feather_daggers', label: 'Obsidian Feather Daggers' },
        { key: 'wing_shield', label: 'Solar Wing Shield' }
      ],
      bio: 'Solar tactician and aerial striker. Launches thermal-charged obsidian feather daggers from high vantage points.'
    },
    {
      id: 'sundiata',
      aliases: ['sundiata', 'sundiata prime', 'kofi danjuma', 'symbiote prime'],
      name: 'Sundiata Prime',
      title: 'The First Awakening & Living Relic',
      faction: 'Ancestral Vanguard',
      pwr: 90,
      def: 98,
      resonance: 95,
      sprite: '1797716778538.png',
      crop: { size: '240% auto', pos: '50% 22%' },
      signatureMove: 'Solar Lion Bastion',
      moveset: [
        { key: 'solar_lion', label: 'Solar Lion Roar' },
        { key: 'dundun_shock', label: 'Dundun Shockwave' },
        { key: 'ancestral_carapace', label: 'Ancestral Carapace' }
      ],
      bio: 'Frontline bulwark carrying the Sacred Bronze Dundun Drum of Niani. Projects a 20-foot roaring golden solar lion aura.'
    },
    {
      id: 'luetta',
      aliases: ['luetta', 'mother luetta', 'mother luta'],
      name: 'Mother Luetta',
      title: 'The Living Codex / Hearth Anchor',
      faction: 'Ancestral Vanguard',
      pwr: 85,
      def: 96,
      resonance: 100,
      sprite: 'mother-luta.png',
      signatureMove: 'Ledger of Resonance',
      moveset: [
        { key: 'celestial_heal', label: 'Celestial Resonance Heal' },
        { key: 'trinity_unlock', label: 'Stabilize Marrow Frequency' }
      ],
      bio: 'Central spiritual anchor holding the Ledger of Resonance. Restores team health and stabilizes dormant bloodlines across eras.'
    }
  ];

  // ---------------------------------------------------------
  // 3) LOOKUP & HELPER API
  // ---------------------------------------------------------
  function getById(id) {
    const target = String(id || '').toUpperCase();
    return (
      VOID_CARDS.find((c) => c.id.toUpperCase() === target) ||
      HERO_CODEX.find((h) => h.id.toUpperCase() === target) ||
      null
    );
  }

  function getAntiTrinity() {
    return VOID_CARDS.filter((c) => c.tier.includes('Anti-Trinity'));
  }

  function getVesperaTiers() {
    return VOID_CARDS.filter((c) => c.name.toLowerCase().includes('vespera'));
  }

  function getHeroByAlias(rawName) {
    const q = String(rawName || '').trim().toLowerCase();
    return (
      HERO_CODEX.find(
        (h) => h.id === q || h.name.toLowerCase() === q || (h.aliases || []).includes(q)
      ) || null
    );
  }

  function getFlipCardData() {
    return [...HERO_CODEX, ...VOID_CARDS];
  }

  // ---------------------------------------------------------
  // 4) ISOLATED 3D FLIP-CARD RENDERER (.rfl-flip-*)
  // ---------------------------------------------------------
  function injectFlipStyles() {
    if (document.getElementById('rfl-flip-card-styles')) return;
    const style = document.createElement('style');
    style.id = 'rfl-flip-card-styles';
    style.textContent = `
      .rfl-flip-scene { perspective: 900px; width: 100%; max-width: 240px; height: 310px; cursor: pointer; }
      .rfl-flip-card {
        position: relative; width: 100%; height: 100%;
        transform-style: preserve-3d; transition: transform 0.55s ease;
      }
      .rfl-flip-scene.is-flipped .rfl-flip-card { transform: rotateY(180deg); }
      .rfl-flip-face {
        position: absolute; inset: 0; backface-visibility: hidden;
        border-radius: 12px; padding: 10px; box-sizing: border-box;
        display: flex; flex-direction: column; justify-content: space-between;
        background: #0f172a; border: 1px solid rgba(168, 85, 247, 0.55);
        color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      .rfl-flip-back { transform: rotateY(180deg); background: #111827; border-color: rgba(245, 158, 11, 0.65); }
      .rfl-flip-art {
        width: 100%; height: 165px; border-radius: 8px;
        background-repeat: no-repeat; background-color: #020617;
        background-position: center top; background-size: cover;
      }
      .rfl-flip-title { font-size: 13px; font-weight: 800; color: #fbbf24; margin-top: 6px; }
      .rfl-flip-sub { font-size: 10px; color: #94a3b8; }
      .rfl-flip-stats { font-size: 10px; font-weight: 700; color: #38bdf8; margin-top: 4px; }
      .rfl-flip-bio { font-size: 11px; line-height: 1.35; color: #e2e8f0; }
      .rfl-flip-move { font-size: 10px; font-weight: 700; color: #c084fc; margin-top: 6px; }
    `;
    document.head.appendChild(style);
  }

  function renderFlipCard(container, cardId) {
    const card = getById(cardId) || getHeroByAlias(cardId);
    if (!container || !card) return false;
    injectFlipStyles();

    const scene = document.createElement('div');
    scene.className = 'rfl-flip-scene';
    scene.setAttribute('title', 'Tap to flip dossier');

    const imgFile = card.sprite || card.altSprite || '';
    const bgSize = card.crop ? card.crop.size : 'cover';
    const bgPos = card.crop ? card.crop.pos : 'center top';
    const thirdStat = card.void != null ? `VOID ${card.void}` : `RES ${card.resonance || 90}`;

    scene.innerHTML = `
      <div class="rfl-flip-card">
        <div class="rfl-flip-face rfl-flip-front">
          <div class="rfl-flip-art" style="background-image:url('${imgFile}');background-size:${bgSize};background-position:${bgPos};"></div>
          <div>
            <div class="rfl-flip-title">${card.name}</div>
            <div class="rfl-flip-sub">${card.title || card.faction || ''}</div>
            <div class="rfl-flip-stats">PWR ${card.pwr} · DEF ${card.def} · ${thirdStat}</div>
          </div>
          <div class="rfl-flip-sub">Tap card to read dossier ↻</div>
        </div>
        <div class="rfl-flip-face rfl-flip-back">
          <div>
            <div class="rfl-flip-title">${card.name} — Dossier</div>
            <div class="rfl-flip-sub">${card.faction || ''}</div>
            <p class="rfl-flip-bio" style="margin-top:8px;">${card.bio || ''}</p>
            <div class="rfl-flip-move">Signature: ${card.signatureMove || '—'}</div>
          </div>
          <div class="rfl-flip-sub">Tap to flip back ↺</div>
        </div>
      </div>
    `;

    scene.addEventListener('click', () => scene.classList.toggle('is-flipped'));
    container.appendChild(scene);
    return true;
  }

  window.RFL_VOID_EXPANSION = {
    version: EXPANSION_VERSION,
    cards: VOID_CARDS,
    heroes: HERO_CODEX,
    getById,
    getAntiTrinity,
    getVesperaTiers,
    getHeroByAlias,
    getFlipCardData,
    renderFlipCard
  };

  window.dispatchEvent(
    new CustomEvent('rfl:voidExpansionLoaded', {
      detail: { version: EXPANSION_VERSION, count: VOID_CARDS.length + HERO_CODEX.length }
    })
  );

  console.info(`[RFL Void & Codex Expansion] v${EXPANSION_VERSION} ready (${HERO_CODEX.length} heroes, ${VOID_CARDS.length} void cards).`);
})();
