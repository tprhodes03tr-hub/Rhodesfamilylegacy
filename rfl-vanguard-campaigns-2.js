/**
 * rfl-vanguard-campaigns-2.js (v1.3 - Modular Hub & Portal Extension)
 * Keeps rfl-vanguard-campaigns.js (v3.42) locked while preserving MARROW MATRIX
 * routing to vanguard/index.html and restoring standalone Wakan Sub & Space Fleet.
 */
(function initRFLVanguardCampaigns2() {
  "use strict";

  if (window.RFLCampaigns2Loaded && window.RFLCampaigns2Version === "1.3") return;
  window.RFLCampaigns2Loaded = true;
  window.RFLCampaigns2Version = "1.3";

  function getRootPrefix() {
    if (window.RFLBridge && typeof window.RFLBridge.getRootPrefix === "function") {
      return window.RFLBridge.getRootPrefix() || "./";
    }
    const p = ((window.location && window.location.pathname) || "").toLowerCase();
    return p.indexOf("/vanguard/") !== -1 || p.endsWith("/vanguard") ? "../" : "./";
  }

  function resolveVanguardHubUrl() {
    return getRootPrefix() + "vanguard/index.html";
  }

  function resolveStandaloneGameUrl(mode) {
    const prefix = getRootPrefix();
    if (mode === "wakan") return prefix + "wakan-trench.html";
    if (mode === "fleet") return prefix + "spacefleet.html";
    return null;
  }

  function goToVanguardUnifiedHub(ev) {
    if (ev) {
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      if (typeof ev.stopPropagation === "function") ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
    }
    const target = resolveVanguardHubUrl();
    if (window.RFLBridge && typeof window.RFLBridge.navigateHubRoute === "function") {
      window.RFLBridge.navigateHubRoute(target);
    } else {
      window.location.href = target;
    }
    return false;
  }

  function openStandaloneGame(mode, ev) {
    const target = resolveStandaloneGameUrl(mode);
    if (!target) return false;
    if (ev) {
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      if (typeof ev.stopPropagation === "function") ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
    }
    try {
      const wallet = localStorage.getItem("rhodes_legacy_wallet");
      const save = localStorage.getItem("rfl_legacy_save_v1");
      if (wallet) sessionStorage.setItem("rfl_wallet_handoff", wallet);
      if (save) sessionStorage.setItem("rfl_save_handoff", save);
    } catch (_) {}
    window.location.href = target;
    return false;
  }

  function getButtonBlob(btn) {
    return [
      btn.id || "",
      typeof btn.className === "string" ? btn.className : "",
      btn.innerText || "",
      btn.textContent || "",
      btn.getAttribute("data-sector") || "",
      btn.getAttribute("data-mode") || "",
      btn.getAttribute("data-portal") || "",
      btn.getAttribute("aria-label") || ""
    ]
      .join(" ")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  function findControlTarget(el) {
    if (!el || el.nodeType !== 1) return null;
    return el.closest
      ? el.closest("button, a, [role='button'], [data-sector], [data-mode], [data-portal], .nav-btn, .tab-btn, .portal-btn")
      : null;
  }

  function detectStandaloneGameMode(el) {
    const btn = findControlTarget(el);
    if (!btn) return null;
    const blob = getButtonBlob(btn);
    const modeAttr = (btn.getAttribute("data-mode") || "").toLowerCase();
    const sectorAttr = (btn.getAttribute("data-sector") || "").toLowerCase();

    if (
      modeAttr === "wakan" ||
      sectorAttr === "wakan" ||
      btn.id === "btn-wakan" ||
      blob.indexOf("wakan sub") !== -1 ||
      blob.indexOf("wakanda sub") !== -1 ||
      blob.indexOf("wakan trench") !== -1
    ) {
      return "wakan";
    }

    if (
      modeAttr === "fleet" ||
      sectorAttr === "fleet" ||
      btn.id === "btn-fleet" ||
      blob.indexOf("space fleet") !== -1 ||
      blob.indexOf("starfleet") !== -1 ||
      /\bfleet\b/.test(blob)
    ) {
      return "fleet";
    }
    return null;
  }

  // Matches the top-bar MARROW MATRIX button across Games.html, marrow.html, and hub pages
  function isTopMarrowMatrixButton(el) {
    const btn = findControlTarget(el);
    if (!btn) return false;

    const blob = getButtonBlob(btn);
    const isMatrixLabel =
      blob.indexOf("marrow matrix") !== -1 ||
      blob.indexOf("merrow matrix") !== -1 ||
      blob.indexOf("mirror matrix") !== -1 ||
      blob.indexOf("meryl matrix") !== -1 ||
      blob.indexOf("merrill matrix") !== -1 ||
      blob.indexOf("unified combat") !== -1 ||
      btn.id === "btn-matrix" ||
      btn.id === "marrowMatrixBtn" ||
      btn.getAttribute("data-portal") === "matrix" ||
      btn.getAttribute("data-sector") === "matrix";

    // Never hijack explicit Space Fleet / 3D Command Deck / Back / Wakan buttons
    const isOtherRoute =
      blob.indexOf("space fleet") !== -1 ||
      blob.indexOf("starfleet") !== -1 ||
      blob.indexOf("command deck") !== -1 ||
      blob.indexOf("3d globe") !== -1 ||
      blob.indexOf("wakan") !== -1 ||
      blob.indexOf("detroit") !== -1;

    return isMatrixLabel && !isOtherRoute;
  }

  function rewireMatrixButtonElement(btn) {
    if (!btn || btn.dataset.rflMatrixRewired === "1") return;
    if (!isTopMarrowMatrixButton(btn)) return;

    btn.dataset.rflMatrixRewired = "1";
    if (btn.hasAttribute("onclick")) {
      btn.removeAttribute("onclick");
    }
    btn.onclick = goToVanguardUnifiedHub;

    if (btn.tagName === "A") {
      btn.setAttribute("href", resolveVanguardHubUrl());
    }
    if (btn.hasAttribute("data-sector")) btn.setAttribute("data-sector", "vanguard-hub");
    if (btn.hasAttribute("data-portal")) btn.setAttribute("data-portal", "vanguard-hub");
  }

  function rewireStandaloneGameButton(btn) {
    if (!btn || btn.dataset.rflGameRewired === "1") return;
    const mode = detectStandaloneGameMode(btn);
    if (!mode) return;

    btn.dataset.rflGameRewired = "1";
    if (btn.hasAttribute("onclick")) {
      btn.removeAttribute("onclick");
    }
    btn.onclick = function (ev) {
      return openStandaloneGame(mode, ev);
    };
    if (btn.tagName === "A") {
      btn.setAttribute("href", resolveStandaloneGameUrl(mode));
    }
  }

  function scanAndRewireAll(root) {
    const scope = root && root.querySelectorAll ? root : document;
    if (root && root.nodeType === 1) {
      rewireMatrixButtonElement(root);
      rewireStandaloneGameButton(root);
    }
    const nodes = scope.querySelectorAll("button, a, [role='button'], [data-sector], [data-mode], [data-portal]");
    for (let i = 0; i < nodes.length; i++) {
      rewireMatrixButtonElement(nodes[i]);
      rewireStandaloneGameButton(nodes[i]);
    }
  }

  function patchV342Exports() {
    if (!window.RFLCampaigns) return;
    const origOpen = window.RFLCampaigns.openMarrowMatrixOrBrawler;
    window.RFLCampaigns.openMarrowMatrixOrBrawler = function (ev, autoStartBrawler) {
      if (!autoStartBrawler) {
        return goToVanguardUnifiedHub(ev);
      }
      return typeof origOpen === "function" ? origOpen.call(this, ev, true) : true;
    };

    const origSetSector = window.RFLCampaigns.setSector;
    window.RFLCampaigns.setSector = function (sector) {
      if (sector === "matrix") {
        return goToVanguardUnifiedHub(null);
      }
      if (sector === "wakan" || sector === "fleet") {
        return openStandaloneGame(sector, null);
      }
      return typeof origSetSector === "function" ? origSetSector.call(this, sector) : undefined;
    };
  }

  function wrapHostPortalSwitchers() {
    ["switchPortal", "openPortal", "selectHubTab"].forEach(function (fnName) {
      const orig = window[fnName];
      if (typeof orig === "function" && !orig._rflWrappedMatrix) {
        const wrapped = function (target) {
          const t = String(target || "").toLowerCase();
          if (t === "matrix" || t === "marrow-matrix" || t === "marrow_matrix") {
            return goToVanguardUnifiedHub(null);
          }
          if (t === "wakan" || t === "wakan-sub" || t === "wakan-trench") {
            return openStandaloneGame("wakan", null);
          }
          if (t === "fleet" || t === "spacefleet" || t === "starfleet") {
            return openStandaloneGame("fleet", null);
          }
          return orig.apply(this, arguments);
        };
        wrapped._rflWrappedMatrix = true;
        window[fnName] = wrapped;
      }
    });
  }

  document.addEventListener(
    "click",
    function (ev) {
      if (isTopMarrowMatrixButton(ev.target)) {
        goToVanguardUnifiedHub(ev);
        return;
      }
      const mode = detectStandaloneGameMode(ev.target);
      if (mode) {
        openStandaloneGame(mode, ev);
      }
    },
    true
  );

  function boot() {
    patchV342Exports();
    wrapHostPortalSwitchers();
    scanAndRewireAll(document);

    if (typeof MutationObserver !== "undefined" && document.body) {
      const obs = new MutationObserver(function (mutations) {
        for (let i = 0; i < mutations.length; i++) {
          const added = mutations[i].addedNodes;
          for (let j = 0; j < added.length; j++) {
            if (added[j].nodeType === 1) {
              scanAndRewireAll(added[j]);
            }
          }
        }
      });
      obs.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  window.RFLCampaigns2 = {
    version: "1.3",
    goToVanguardUnifiedHub: goToVanguardUnifiedHub,
    openStandaloneGame: openStandaloneGame,
    rewireMatrixButtons: scanAndRewireAll
  };
})();
