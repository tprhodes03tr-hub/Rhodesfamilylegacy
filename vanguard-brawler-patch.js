/**
 * vanguard-brawler-patch.js
 * Isolated Side Brawler tweaks for the Unified Combat Portal only.
 */
(function () {
  "use strict";

  function applyBrawlerTweaks() {
    // 1. Add a Voided boss entry to the Versus villain roster without editing HTML
    if (Array.isArray(window.VILLAIN_OPTIONS) && !VILLAIN_OPTIONS.some(function (v) { return v.id === "vespera_rift"; })) {
      VILLAIN_OPTIONS.push({
        id: "vespera_rift",
        label: "Vespera (Void-Weaver)",
        sprite: "villain_malakor.png",
        spriteKey: "malakor",
        power: "Thread Sever & Unwritten Rift",
        zone: "sahel_rift",
        hp: 132,
        dmg: 15
      });
      if (typeof renderVersusGrids === "function") {
        renderVersusGrids();
      }
    }

    // 2. Wrap executeStrike for brawler-only bonus Trinity gain
    if (typeof window.executeStrike === "function" && !window.executeStrike._rflPatched) {
      var origStrike = window.executeStrike;
      window.executeStrike = function () {
        var res = origStrike.apply(this, arguments);
        if (typeof addTrinityCharge === "function" && typeof canActInBrawler === "function" && canActInBrawler()) {
          addTrinityCharge(2);
        }
        return res;
      };
      window.executeStrike._rflPatched = true;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyBrawlerTweaks);
  } else {
    applyBrawlerTweaks();
  }
})();
