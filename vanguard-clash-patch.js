/**
 * vanguard-clash-patch.js
 * Isolated Card Clash sprite & card-art patch for Rhodes Family Legacy
 * Keeps vanguard-universe.html, 3D Globe, and 2D Side-Brawler untouched.
 */
(function () {
  'use strict';

  const CLASH_PATCH_VERSION = '2026-12-19.1';

  // 1) Central sprite registry for the 4 newly uploaded sheets
  //    Using raw numeric filenames until you decide to rename them.
  const NEW_CLASH_SPRITES = {
    vanguard_brawler: {
      file: '1797716082027.png',
      label: 'Vanguard Brawler',
      role: 'Strike / Heavy',
      // Percentage crop window for a clean card portrait
      crop: { size: '280% auto', pos: '22% 18%' },
      stats: { atk: 88, def: 82, spd: 79 }
    },
    void_caster: {
      file: '1797716166034.png',
      label: 'Masked Void Caster',
      role: 'Control / Surge',
      crop: { size: '280% auto', pos: '50% 18%' },
      stats: { atk: 91, def: 74, spd: 86 }
    },
    resonance_portrait: {
      file: '1797716603693.png',
      label: 'Resonance Variant',
      role: 'Support / Tech',
      crop: { size: '120% auto', pos: '50% 20%' },
      stats: { atk: 84, def: 80, spd: 88 }
    },
    trio_lion_summon: {
      file: '1797716778538.png',
      label: 'Trinity Lion Surge',
      role: 'Summon / Ultimate',
      crop: { size: '240% auto', pos: '50% 22%' },
      stats: { atk: 96, def: 85, spd: 83 }
    }
  };

  // Expose globally for Card Clash & future Codex integration
  window.RFL_CLASH_SPRITES = NEW_CLASH_SPRITES;
  window.RFL_CLASH_PATCH_VERSION = CLASH_PATCH_VERSION;

  // 2) Inject lightweight portrait-framing CSS (only affects .rfl-clash-card)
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

  // 4) Auto-upgrade any existing Card Clash DOM node carrying data-clash-sprite
  function hydrateClashCards() {
    injectClashStyles();
    document.querySelectorAll('[data-clash-sprite]').forEach((el) => {
      window.renderClashCardArt(el, el.getAttribute('data-clash-sprite'));
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hydrateClashCards);
  } else {
    hydrateClashCards();
  }

  console.info(`[RFL Clash Patch] v${CLASH_PATCH_VERSION} loaded (${Object.keys(NEW_CLASH_SPRITES).length} sprites registered).`);
})();
