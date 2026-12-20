/**
 * vanguard-clash-patch.js
 * Isolated Card Clash + Codex Dossier sprite & card-art patch for Rhodes Family Legacy
 * Keeps vanguard-universe.html, 3D Globe, Marrow Matrix, and 2D Side-Brawler untouched.
 */
(function () {
  'use strict';

  const CLASH_PATCH_VERSION = '2026-12-19.2';

  // 1) Central sprite registry for the 4 newly uploaded sheets
  //    Using raw numeric filenames until you decide to rename them.
  const NEW_CLASH_SPRITES = {
    vanguard_brawler: {
      file: '1797716082027.png',
      label: 'Marcus Prime (Forge & Grid)',
      role: 'Strike / Heavy',
      // Percentage crop window for a clean card portrait
      crop: { size: '280% auto', pos: '22% 18%' },
      stats: { atk: 88, def: 82, spd: 79 },
      dossier: {
        id: 'dossier_1797716082027',
        name: 'Marcus Prime (Forge & Grid)',
        role: 'Vanguard Striker • Detroit 313',
        baseHp: 132,
        lore: 'Multi-stance vanguard sheet pairing red tactical gear, purple-lightning fists, and dundun/hammer combat poses.',
        tip: 'Pairs cleanly with Zokito / Xochitl for high-tempo combos.'
      }
    },
    void_caster: {
      file: '1797716166034.png',
      label: 'Vespera (Void-Weaver)',
      role: 'Control / Surge',
      crop: { size: '280% auto', pos: '50% 18%' },
      stats: { atk: 91, def: 74, spd: 86 },
      dossier: {
        id: 'dossier_1797716166034',
        name: 'Vespera (Void-Weaver Dossier)',
        role: 'Syndicate Mystic • Rift Tier',
        baseHp: 138,
        lore: 'Masked purple-and-gold caster sheet capturing blade/staff strikes and rift-projection stances.',
        tip: 'Flip the card to review Anti-Trinity tether counters.'
      }
    },
    resonance_portrait: {
      file: '1797716603693.png',
      label: 'Zokito / Xochitl (Resonance)',
      role: 'Support / Tech',
      crop: { size: '120% auto', pos: '50% 20%' },
      stats: { atk: 84, def: 80, spd: 88 },
      dossier: {
        id: 'dossier_1797716603693',
        name: 'Zokito / Xochitl (Resonance Variant)',
        role: 'Solar Tactician • Obsidian Sun',
        baseHp: 124,
        lore: 'Alternate resonance portrait/sheet linked to Zokito & Xochitl for Codex and Clash previews.',
        tip: 'Use special skills to pierce high-DEF Syndicate rigs.'
      }
    },
    trio_lion_summon: {
      file: '1797716778538.png',
      label: 'Nnamdi & Solar Lion Surge',
      role: 'Summon / Ultimate',
      crop: { size: '240% auto', pos: '50% 22%' },
      stats: { atk: 96, def: 85, spd: 83 },
      dossier: {
        id: 'dossier_1797716778538',
        name: 'Nnamdi & Solar Lion Surge',
        role: 'Trinity Conduit • Lion Aspect',
        baseHp: 146,
        lore: 'Trio and teal-purple lion sheet anchoring harmonic drum/horn resonance and summon bursts.',
        tip: 'Anchor target when Voided Anti-Trinity is toggled ON.'
      }
    }
  };

  // Expose globally for Card Clash & future Codex integration
  window.RFL_CLASH_SPRITES = NEW_CLASH_SPRITES;
  window.RFL_CLASH_PATCH_VERSION = CLASH_PATCH_VERSION;

  // 2) Inject lightweight portrait-framing CSS (only affects .rfl-clash-card / .rfl-clash-art)
  function injectClashStyles() {
    if (document.getElementById('rfl-clash-patch-styles')) return;
    const style = document.createElement('style');
    style.id = 'rfl-clash-patch-styles';
    style.textContent = `
      .rfl-clash-art {
        width: 100%;
        height: 150px;
        border-radius: 10px;
        background-repeat: no-repeat;
        background-color: rgba(10, 10, 20, 0.85);
        border: 1px solid rgba(168, 85, 247, 0.55);
        box-shadow: inset 0 0 18px rgba(0, 0, 0, 0.65);
      }
      .rfl-clash-badge {
        display: inline-block;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.4px;
        padding: 2px 7px;
        border-radius: 999px;
        background: rgba(168, 85, 247, 0.2);
        border: 1px solid rgba(168, 85, 247, 0.5);
        color: #f3e8ff;
        margin-top: 6px;
      }
    `;
    document.head.appendChild(style);
  }

  // 3) Helper to render any registered card into a container element
  window.renderClashCardArt = function (container, spriteKey) {
    const entry = NEW_CLASH_SPRITES[spriteKey];
    if (!container || !entry) return false;
    injectClashStyles();
    container.innerHTML = '';

    const art = document.createElement('div');
    art.className = 'rfl-clash-art';
    art.style.backgroundImage = `url('${entry.file}')`;
    art.style.backgroundSize = entry.crop.size;
    art.style.backgroundPosition = entry.crop.pos;

    const badge = document.createElement('div');
    badge.className = 'rfl-clash-badge';
    badge.textContent = `${entry.label} · ATK ${entry.stats.atk} / DEF ${entry.stats.def} / SPD ${entry.stats.spd}`;

    container.appendChild(art);
    container.appendChild(badge);
    return true;
  };

  // 4) Sync dossier metadata into Clash Lab & optional [data-clash-sprite] nodes
  function syncDossiersToPortal() {
    if (window.RFLClashTweak && typeof window.RFLClashTweak.addCustomVillain === 'function') {
      Object.keys(NEW_CLASH_SPRITES).forEach((key) => {
        const entry = NEW_CLASH_SPRITES[key];
        const d = entry.dossier;
        if (!d) return;
        window.RFLClashTweak.addCustomVillain({
          id: d.id,
          name: d.name,
          role: d.role,
          sprite: entry.file,
          pwr: entry.stats.atk,
          def: entry.stats.def,
          baseHp: d.baseHp,
          lore: d.lore,
          tip: d.tip
        });
      });
    }

    document.querySelectorAll('[data-clash-sprite]').forEach((el) => {
      const spriteKey = el.getAttribute('data-clash-sprite');
      const entry = NEW_CLASH_SPRITES[spriteKey];
      window.renderClashCardArt(el, spriteKey);
      if (entry && entry.dossier) {
        el.dataset.dossierName = entry.dossier.name;
        el.dataset.dossierRole = entry.dossier.role;
        el.dataset.dossierLore = entry.dossier.lore;
      }
    });
  }

  // 5) Auto-upgrade any existing Card Clash DOM node carrying data-clash-sprite
  function hydrateClashCards() {
    injectClashStyles();
    syncDossiersToPortal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hydrateClashCards);
  } else {
    hydrateClashCards();
  }

  window.addEventListener('rfl:voidExpansionLoaded', hydrateClashCards);

  console.info(`[RFL Clash Patch] v${CLASH_PATCH_VERSION} loaded (${Object.keys(NEW_CLASH_SPRITES).length} sprites registered).`);
})();
