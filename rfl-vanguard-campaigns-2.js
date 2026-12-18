/**
 * rfl-vanguard-campaigns-2.js (v1.4.1 - Modular Hub & Portal Extension)
 * Keeps rfl-bridge.js and Games.html untouched, preserves MARROW MATRIX -> vanguard/index.html,
 * and forces standalone routing to wakan-trench.html and spacefleet.html?autolaunch=1.
 */
(function initRFLVanguardCampaigns2() {
  "use strict";

  if (window.RFLCampaigns2Loaded && window.RFLCampaigns2Version === "1.4.1") return;
  window.RFLCampaigns2Loaded = true;
  window.RFLCampaigns2Version = "1.4.1";
  window.__RFL_FORCE_STANDALONE_GAMES__ = true;

  let rflNavLock = false;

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
    if (mode === "fleet") return prefix + "spacefleet.html?autolaunch=1";
    return null;
  }

  function isAlreadyOnStandalone(mode) {
    const p = ((window.location && window.location.pathname) || "").toLowerCase();
    if (mode === "wakan") {
      return p.indexOf("wakan-trench.html") !== -1 || p.indexOf("wakansub") !== -1 || p.indexOf("wakan-sub") !== -1;
    }
    if (mode === "fleet") {
      return p.indexOf("spacefleet.html") !== -1 || p.indexOf("space-fleet") !== -1 || p.indexOf("starfleet") !== -1;
    }
    return false;
  }

  function handoffWalletState() {
    try {
      const wallet = localStorage.getItem("rhodes_legacy_wallet");
      const save = localStorage.getItem("rfl_legacy_save_v1");
      if (wallet) sessionStorage.setItem("rfl_wallet_handoff", wallet);
      if (save) sessionStorage.setItem("rfl_save_handoff", save);
    } catch (_) {}
  }

  function safeNavigate(url) {
    if (rflNavLock) return false;
    rflNavLock = true;
    setTimeout(function () {
      rflNavLock = false;
    }, 1200);
    if (window.RFLBridge && typeof window.RFLBridge.navigateHubRoute === "function") {
      window.RFLBridge.navigateHubRoute(url);
    } else {
      window.location.href = url;
    }
    return false;
  }

  function goToVanguardUnifiedHub(ev) {
    if (ev) {
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      if (typeof ev.stopPropagation === "function") ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
    }
    handoffWalletState();
    return safeNavigate(resolveVanguardHubUrl());
  }

  function openStandaloneGame(mode, ev) {
    const target = resolveStandaloneGameUrl(mode);
    if (!target) return false;
    if (isAlreadyOnStandalone(mode)) return true;
    if (ev) {
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      if (typeof ev.stopPropagation === "function") ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
    }
    handoffWalletState();
    return safeNavigate(target);
  }

  function findControlTarget(el) {
    if (!el || el.nodeType !== 1) return null;
    return el.closest
      ? el.closest("button, a, [role='button'], [data-sector], [data-mode], [data-portal], [data-campaign], .nav-btn, .tab-btn, .portal-btn")
      : null;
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
      btn.getAttribute("data-campaign") || "",
      btn.getAttribute("aria-label") || ""
    ]
      .join(" ")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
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
      blob.indexOf("wakan trench") !== -1 ||
      blob.indexOf("abyssal drill") !== -1
    ) {
      return "wakan";
    }

    if (
      modeAttr === "fleet" ||
      sectorAttr === "fleet" ||
      btn.id === "btn-fleet" ||
      blob.indexOf("space fleet") !== -1 ||
      blob.indexOf("starfleet") !== -1 ||
      blob.indexOf("orbital relay") !== -1 ||
      /\bfleet\b/.test(blob)
    ) {
      return "fleet";
    }
    return null;
  }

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

    const isOtherRoute =
      blob.indexOf("space fleet") !== -1 ||
      blob.indexOf("starfleet") !== -1 ||
      blob.indexOf("command deck") !== -1 ||
      blob.indexOf("3d globe") !== -1 ||
      blob.indexOf("wakan") !== -1 ||
      blob.indexOf("detroit") !== -1;

    return isMatrixLabel && !isOtherRoute;
  }

  function rewireButtons(root) {
    const scope = root && root.querySelectorAll ? root : document;
    const nodes = scope.querySelectorAll("button, a, [role='button'], [data-sector], [data-mode], [data-portal], [data-campaign]");
    for (let i = 0; i < nodes.length; i++) {
      const btn = nodes[i];
      if (isTopMarrowMatrixButton(btn) && btn.dataset.rflMatrixRewired !== "1") {
        btn.dataset.rflMatrixRewired = "1";
        if (btn.hasAttribute("onclick")) btn.removeAttribute("onclick");
        btn.onclick = goToVanguardUnifiedHub;
        if (btn.tagName === "A") btn.setAttribute("href", resolveVanguardHubUrl());
        continue;
      }
      const mode = detectStandaloneGameMode(btn);
      if (mode && !isAlreadyOnStandalone(mode) && btn.dataset.rflGameRewired !== "1") {
        btn.dataset.rflGameRewired = "1";
        if (btn.hasAttribute("onclick")) btn.removeAttribute("onclick");
        btn.onclick = function (ev) {
          return openStandaloneGame(mode, ev);
        };
        if (btn.tagName === "A") btn.setAttribute("href", resolveStandaloneGameUrl(mode));
      }
    }
  }

  function patchCampaignExports() {
    if (!window.RFLCampaigns) return;
    const origOpen = window.RFLCampaigns.openMarrowMatrixOrBrawler;
    window.RFLCampaigns.openMarrowMatrixOrBrawler = function (ev, autoStartBrawler) {
      if (!autoStartBrawler) return goToVanguardUnifiedHub(ev);
      return typeof origOpen === "function" ? origOpen.call(this, ev, true) : true;
    };

    const origSetSector = window.RFLCampaigns.setSector;
    window.RFLCampaigns.setSector = function (sector) {
      if (sector === "matrix") return goToVanguardUnifiedHub(null);
      if (sector === "wakan" || sector === "fleet") return openStandaloneGame(sector, null);
      return typeof origSetSector === "function" ? origSetSector.call(this, sector) : undefined;
    };

    window.RFLCampaigns.launchStandaloneWakansub = function (ev) {
      return openStandaloneGame("wakan", ev);
    };
    window.RFLCampaigns.launchStandaloneSpacefleet = function (ev) {
      return openStandaloneGame("fleet", ev);
    };
  }

  function wrapHostPortalSwitchers() {
    ["switchPortal", "openPortal", "selectHubTab"].forEach(function (fnName) {
      const orig = window[fnName];
      if (typeof orig === "function" && !orig._rflWrappedV141) {
        const wrapped = function (target) {
          const t = String(target || "").toLowerCase().trim();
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
        wrapped._rflWrappedV141 = true;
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
      if (mode && !isAlreadyOnStandalone(mode)) {
        openStandaloneGame(mode, ev);
      }
    },
    true
  );

  function boot() {
    patchCampaignExports();
    wrapHostPortalSwitchers();
    rewireButtons(document);

    if (typeof MutationObserver !== "undefined" && document.body) {
      const obs = new MutationObserver(function (mutations) {
        for (let i = 0; i < mutations.length; i++) {
          const added = mutations[i].addedNodes;
          for (let j = 0; j < added.length; j++) {
            if (added[j].nodeType === 1) rewireButtons(added[j]);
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
    version: "1.4.1",
    goToVanguardUnifiedHub: goToVanguardUnifiedHub,
    openStandaloneGame: openStandaloneGame,
    rewireButtons: rewireButtons
  };
})();
