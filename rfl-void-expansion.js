/**
 * rfl-void-expansion.js (v1.0.0)
 * Rhodes Family Legacy • Ancestral Vanguard Universe
 * Standalone Voided Dossier Expansion (Pure Data Plugin — Zero Routing Changes)
 *
 * Safe to load alongside rfl-bridge.js and rfl-vanguard-campaigns-2.js.
 * Does NOT touch Marrow Matrix, Wakan Trench, Space Fleet, or Apex Brawler routes.
 */
(function (global) {
  "use strict";

  const VOID_EXPANSION_CARDS = [
    {
      id: "vespera_base",
      cardNumber: "V-01",
      name: "Vespera (The Void-Weaver)",
      tier: "Base Tier",
      faction: "Ouroboros / Ashen Syndicate",
      subFaction: "Apex Mystic Command",
      originLane: "Void-Resonance Sorcery & Lineage Disruption",
      role: "Surgical Hexer / Lineage Severer (Phase 1)",
      catalystArtifact: "Obsidian Resonance Loom & Fractured Veil",
      metrics: {
        power: 88,
        defense: 84,
        voidResonance: 95
      },
      signatureAbility: {
        name: "Thread Sever",
        description:
          "Fires a dark-violet void lance that disrupts a single Vanguard operative's link to their ancestral marrow, disabling passive buffs and shield regeneration for 2 turns."
      },
      loreInscription: "Every bloodline has a loose thread. I only have to pull it.",
      counters: ["Single-target passive buffs", "Shield regeneration"],
      weakTo: ["Nnamdi Prime (Solar Sovereign Resonance)"]
    },
    {
      id: "vespera_ascendant",
      cardNumber: "V-02",
      name: "Vespera, Sovereign of the Unwritten",
      title: "Void-Weaver Ascendant",
      tier: "Supreme / Ultimate Tier",
      faction: "Ouroboros / Ashen Syndicate",
      subFaction: "Apex Mystic Ascendant",
      originLane: "Dark Mirror to the Living Codex (Phase 2 / Endgame Chase Card)",
      role: "Full-Field Reality Threat & Rift Anchor",
      catalystArtifact: "Unraveled Void Rift & Fractured Ledger Sigil",
      metrics: {
        power: 97,
        defense: 92,
        voidResonance: 100
      },
      signatureAbility: {
        name: "Unwritten Rift",
        description:
          "Tears open a massive Void Rift across the entire arena, reducing all allied Vanguard Resonance by 20% while keeping Nnamdi Void, Marcus Void, and Sundiata Void anchored at full strength in physical reality."
      },
      loreInscription: "Your Ledger writes history in gold. Mine erases it in silence.",
      counters: ["Full-team Resonance links", "Unanchored timelines"],
      weakTo: ["Prime Trinity Surge (Solar Lion Convergence)", "Mother Luetta (Ledger of Resonance)"]
    },
    {
      id: "marcus_void",
      cardNumber: "V-03",
      name: "Marcus Void (The Dark Grid)",
      title: "Corrupted Nexus",
      tier: "Anti-Trinity",
      faction: "The Voided Anti-Trinity",
      subFaction: "Anchored by Nnamdi Void",
      originLane: "Corrupted Mirror of Marcus Prime (Detroit '313 Grid)",
      role: "Energy Siphoner & Grid Disruptor",
      catalystArtifact: "Shattered Marrow Conduit & Dark-Arc Bracers",
      metrics: {
        power: 93,
        defense: 88,
        voidResonance: 91
      },
      signatureAbility: {
        name: "Grid Blackout",
        description:
          "Shorts out the surrounding bio-electric field, draining energy/charge from adjacent heroes and siphoning it back to empower Nnamdi Void. Retains a sliver of fractured consciousness; destabilizes if Nnamdi Void's host frequency is shattered."
      },
      loreInscription: "The grid doesn't build you up—it burns you out.",
      mirrorOf: "marcus_prime",
      hasFracturedConsciousness: true,
      weakTo: ["Shattering Nnamdi Void's host frequency", "Breaking Vespera's Void Rift"]
    },
    {
      id: "sundiata_void",
      cardNumber: "V-04",
      name: "Sundiata Void (The Hollow Lion)",
      title: "Shattered Relic",
      tier: "Anti-Trinity",
      faction: "The Voided Anti-Trinity",
      subFaction: "Anchored by Nnamdi Void",
      originLane: "Corrupted Mirror of Sundiata Prime / Symbiote Prime",
      role: "Armor-Breaker & Dissonant Tank",
      catalystArtifact: "Deadened Void-Carapace & Fractured Iron Drum of Niani",
      metrics: {
        power: 91,
        defense: 95,
        voidResonance: 92
      },
      signatureAbility: {
        name: "Hollow Roar",
        description:
          "Strikes the fractured iron drum to unleash a dissonant shockwave that cracks allied shields and cuts Defense by -25 for 2 turns. Retains a sliver of fractured consciousness; can splinter off if Nnamdi Void's anchor weakens."
      },
      loreInscription: "The soil forgets. And the lion eats its own.",
      mirrorOf: "sundiata_prime",
      hasFracturedConsciousness: true,
      weakTo: ["Shattering Nnamdi Void's host frequency", "Breaking Vespera's Void Rift"]
    },
    {
      id: "nnamdi_void",
      cardNumber: "V-05",
      name: "Nnamdi Void (The Host Anchor)",
      title: "First Shadow",
      tier: "Anti-Trinity Anchor",
      faction: "The Voided Anti-Trinity",
      subFaction: "Field Anchor & Host Frequency",
      originLane: "Corrupted Shadow Clone of Nnamdi Prime",
      role: "Anchor Controller, Frequency Leech & Clone Warper",
      catalystArtifact: "Hollow Frequency Core & Parasitic Resonance Halo",
      metrics: {
        power: 94,
        defense: 89,
        voidResonance: 96
      },
      signatureAbility: {
        name: "Void Tether / Anti-Trinity Surge",
        description:
          "Acts as the host frequency controlling Marcus Void and Sundiata Void, allowing him to swap positions with damaged clones, rebuild them from dark resonance, or pull them in to fire an unstable Voided Trinity Beam. If struck by Nnamdi Prime's Solar Sovereign Resonance, his host anchor shatters—destabilizing the clones and letting them briefly break free."
      },
      loreInscription: "I was the first echo. Everything else in the dark moves to my frequency.",
      mirrorOf: "nnamdi_prime",
      controlsClones: ["marcus_void", "sundiata_void"],
      weakTo: ["Nnamdi Prime (Solar Sovereign Resonance / Marrow Flash)"]
    }
  ];

  global.RFL_VOID_EXPANSION = {
    version: "1.0.0",
    name: "Voided Dossier Set — Anti-Trinity & Vespera Ascendant",
    cards: VOID_EXPANSION_CARDS,
    getById: function (id) {
      return VOID_EXPANSION_CARDS.find(function (c) {
        return c.id === id;
      }) || null;
    },
    getAntiTrinity: function () {
      return VOID_EXPANSION_CARDS.filter(function (c) {
        return c.faction === "The Voided Anti-Trinity";
      });
    },
    getVesperaTiers: function () {
      return VOID_EXPANSION_CARDS.filter(function (c) {
        return c.id === "vespera_base" || c.id === "vespera_ascendant";
      });
    }
  };

  if (typeof global.dispatchEvent === "function" && typeof global.CustomEvent === "function") {
    global.dispatchEvent(
      new global.CustomEvent("rfl:voidExpansionLoaded", {
        detail: { version: "1.0.0", count: VOID_EXPANSION_CARDS.length }
      })
    );
  }
})(window);
