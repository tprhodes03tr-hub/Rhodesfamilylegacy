/**
 * rfl-vanguard-campaigns-2.js (v1.2 - Modular Hub & Portal Extension)
 * Keeps rfl-vanguard-campaigns.js (v3.42) locked while hijacking the top-bar
 * MARROW MATRIX button to route cleanly to vanguard/index.html instead of the space shooter.
 */
(function initRFLVanguardCampaigns2() {
  "use strict";

  if (window.RFLCampaigns2Loaded && window.RFLCampaigns2Version === "1.2") return;
  window.RFLCampaigns2Loaded = true;
  window.RFLCampaigns2Version = "1.2";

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

  // Matches the top-bar MARROW MATRIX button across Games.html, marrow.html, and hub pages
  function isTopMarrowMatrixButton(el) {
    if (!el || el.nodeType !== 1) return false;
    const btn = el.closest
      ? el.closest("button, a, [role='button'], [data-sector], [data-mode], [data-portal], .nav-btn, .tab-btn, .portal-btn")
      : null;
    if (!btn) return false;

    const blob = [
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

    // Never hijack explicit Space Fleet / 3D Command Deck / Back buttons
    const isOtherRoute =
      blob.indexOf("space fleet") !== -1 ||
      blob.indexOf("starfleet") !== -1 ||
      blob.indexOf("command deck") !== -1 ||
      blob.indexOf("3d globe") !== -1 ||
      blob.indexOf("wakan") !== -1 ||
      blob.indexOf("detroit") !== -1;

    return isMatrixLabel && !isOtherRoute;
  }

  // Strip inline onclick="switchPortal('space')" / href="spacefleet.html" directly on the button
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

  function scanAndRewireAll(root) {
    const scope = root && root.querySelectorAll ? root : document;
    if (root && root.nodeType === 1) {
      rewireMatrixButtonElement(root);
    }
    const nodes = scope.querySelectorAll("button, a, [role='button'], [data-sector], [data-mode], [data-portal]");
    for (let i = 0; i < nodes.length; i++) {
      rewireMatrixButtonElement(nodes[i]);
    }
  }

  // Patch RFLCampaigns (v3.42) in memory so any call to openMarrowMatrixOrBrawler(..., false)
  // or setSector('matrix') routes to vanguard/index.html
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
      return typeof origSetSector === "function" ? origSetSector.call(this, sector) : undefined;
    };
  }

  // Wrap host-page portal switchers (e.g., Games.html switchPortal('matrix')) if present
  function wrapHostPortalSwitchers() {
    ["switchPortal", "openPortal", "selectHubTab"].forEach(function (fnName) {
      const orig = window[fnName];
      if (typeof orig === "function" && !orig._rflWrappedMatrix) {
        const wrapped = function (target) {
          const t = String(target || "").toLowerCase();
          if (t === "matrix" || t === "marrow-matrix" || t === "marrow_matrix") {
            return goToVanguardUnifiedHub(null);
          }
          return orig.apply(this, arguments);
        };
        wrapped._rflWrappedMatrix = true;
        window[fnName] = wrapped;
      }
    });
  }

  // Capture-phase fallback listener for dynamically rendered buttons
  document.addEventListener(
    "click",
    function (ev) {
      if (isTopMarrowMatrixButton(ev.target)) {
        goToVanguardUnifiedHub(ev);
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
    version: "1.2",
    goToVanguardUnifiedHub: goToVanguardUnifiedHub,
    rewireMatrixButtons: scanAndRewireAll
  };
})();
