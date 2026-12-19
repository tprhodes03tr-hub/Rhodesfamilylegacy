/**
 * vanguard-clash-patch.js
 * Isolated Card Clash & Voided Dossier patch for the Unified Combat Portal.
 */
(function () {
  "use strict";

  function applyClashPatch() {
    if (!window.RFLClashTweak) return;

    // 1. Choose default tuning: 0 = Standard, 1 = Void Surge (+15%), 2 = Apex Gauntlet (+30%)
    window.RFLClashTweak.setStatPreset(1);

    // 2. Keep Voided Anti-Trinity & Vespera cards enabled
    window.RFLClashTweak.toggleVoidDeck(true);

    // 3. Add custom Card Clash-only villains here without editing the HTML
    window.RFLClashTweak.addCustomVillain({
      id: "vespera_rift_echo",
      name: "Vespera Rift Echo",
      role: "Ascendant Shade",
      sprite: "nnamdi-void.png",
      pwr: 96,
      def: 92,
      baseHp: 145,
      lore: "Manifests out of the Unwritten Rift to test squad timing before Phase 2.",
      tip: "Pair high-PWR specials to break her guard."
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyClashPatch);
  } else {
    applyClashPatch();
  }
  window.addEventListener("rfl:voidExpansionLoaded", applyClashPatch);
})();
