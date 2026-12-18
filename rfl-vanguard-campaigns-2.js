/**
 * rfl-vanguard-campaigns-2.js (v1.3.1 - Modular Hub, Safe Standalone Wakan/Fleet Mount & Matrix Guard)
 * Keeps MARROW MATRIX routed to vanguard/index.html while mounting standalone Wakan Trench
 * and Space Fleet builds with load/error fallbacks and non-blocking click guards.
 */
(function initRFLVanguardCampaigns2() {
  "use strict";

  if (window.RFLCampaigns2Loaded && window.RFLCampaigns2Version === "1.3.1") return;
  window.RFLCampaigns2Loaded = true;
  window.RFLCampaigns2Version = "1.3.1";

  const STANDALONE_WAKAN_FILE = "wakan-trench.html";
  const STANDALONE_FLEET_FILE = "spacefleet.html?autolaunch=1";
  const FRAME_CONTAINER_ID = "rfl-standalone-sector-frame-wrap";
  const FRAME_ELEMENT_ID = "rfl-standalone-sector-iframe";
  const FRAME_STATUS_ID = "rfl-standalone-sector-status";

  let lastSectorTriggerAt = 0;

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

  function resolveStandaloneSectorUrl(sector) {
    const prefix = getRootPrefix();
    return sector === "fleet" ? (prefix + STANDALONE_FLEET_FILE) : (prefix + STANDALONE_WAKAN_FILE);
  }

  function goToVanguardUnifiedHub(ev) {
    if (ev) {
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      if (typeof ev.stopPropagation === "function") ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
    }
    const target = resolveVanguardHubUrl();
    if (window.RFLBridge && typeof window.RFLBridge.navigate === "function") {
      window.RFLBridge.navigate("hub");
      if (window.location.pathname.toLowerCase().indexOf("/vanguard/") === -1) {
        window.location.href = target;
      }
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

    // Never hijack explicit Space Fleet / 3D Command Deck / Wakan / Detroit buttons
    const isOtherRoute =
      blob.indexOf("space fleet") !== -1 ||
      blob.indexOf("starfleet") !== -1 ||
      blob.indexOf("command deck") !== -1 ||
      blob.indexOf("3d globe") !== -1 ||
      blob.indexOf("wakan") !== -1 ||
      blob.indexOf("detroit") !== -1;

    return isMatrixLabel && !isOtherRoute;
  }

  function detectSectorTrigger(el) {
    if (!el || el.nodeType !== 1) return null;
    const btn = el.closest
      ? el.closest("button, a, [role='button'], [data-sector], [data-mode], [data-portal], .nav-btn, .tab-btn, .portal-btn")
      : null;
    if (!btn || isTopMarrowMatrixButton(btn)) return null;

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

    if (
      blob.indexOf("2. wakan sub") !== -1 ||
      blob.indexOf("wakan trench") !== -1 ||
      blob.indexOf("wakan sub") !== -1 ||
      blob.indexOf("trench sub") !== -1 ||
      blob.indexOf("abyssal drill") !== -1 ||
      btn.getAttribute("data-sector") === "wakan" ||
      btn.getAttribute("data-portal") === "wakan"
    ) {
      return "wakan";
    }

    if (
      blob.indexOf("3. fleet") !== -1 ||
      blob.indexOf("space fleet") !== -1 ||
      blob.indexOf("starfleet") !== -1 ||
      blob.indexOf("orbital relay") !== -1 ||
      btn.getAttribute("data-sector") === "fleet" ||
      btn.getAttribute("data-portal") === "fleet"
    ) {
      return "fleet";
    }

    return null;
  }

  function findChapterViewportTarget(sector) {
    const canvasIds = sector === "fleet"
      ? ["spaceCanvas", "fleetCanvas", "subCanvas", "runnerCanvas"]
      : ["subCanvas", "spaceCanvas", "fleetCanvas", "runnerCanvas"];

    for (let i = 0; i < canvasIds.length; i++) {
      const c = document.getElementById(canvasIds[i]);
      if (c && c.parentElement && c.offsetParent !== null) {
        return c.parentElement;
      }
    }

    const headings = Array.from(document.querySelectorAll("h1, h2, h3, h4, div, section"));
    for (let j = 0; j < headings.length; j++) {
      const el = headings[j];
      if (el.id === FRAME_CONTAINER_ID || el.closest("#" + FRAME_CONTAINER_ID)) continue;
      const txt = (el.innerText || el.textContent || "").toUpperCase();
      if (
        (sector === "wakan" && (txt.indexOf("OPERATION: ABYSSAL DRILL") !== -1 || txt.indexOf("WAKAN TRENCH & AIR OPS") !== -1)) ||
        (sector === "fleet" && (txt.indexOf("ORBITAL RELAY STATION SOS") !== -1 || txt.indexOf("VANGUARD FLEET") !== -1))
      ) {
        const card = el.closest("section, article, .panel, .card, .chapter-panel") || el.parentElement;
        if (card && card.offsetParent !== null) return card;
      }
    }

    return null;
  }

  function removeStandaloneSectorMount() {
    const wrap = document.getElementById(FRAME_CONTAINER_ID);
    if (wrap && wrap.parentElement) {
      wrap.parentElement.removeChild(wrap);
    }
  }

  function mountStandaloneSectorInPanel(sector, ev) {
    const now = Date.now();
    if (now - lastSectorTriggerAt < 250) return false;
    lastSectorTriggerAt = now;

    const pathLower = ((window.location && window.location.pathname) || "").toLowerCase();
    if (sector === "wakan" && (pathLower.indexOf("wakan-trench") !== -1 || pathLower.indexOf("wakansub") !== -1)) {
      return false;
    }
    if (sector === "fleet" && (pathLower.indexOf("spacefleet") !== -1 || pathLower.indexOf("starfleet") !== -1)) {
      return false;
    }

    const host = findChapterViewportTarget(sector);
    const targetUrl = resolveStandaloneSectorUrl(sector);
    if (!host || !host.parentElement) {
      if (ev && typeof ev.preventDefault === "function") ev.preventDefault();
      window.location.href = targetUrl;
      return false;
    }

    if (ev) {
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      if (typeof ev.stopPropagation === "function") ev.stopPropagation();
    }

    let wrap = document.getElementById(FRAME_CONTAINER_ID);
    let iframe = document.getElementById(FRAME_ELEMENT_ID);

    if (!wrap) {
      wrap = document.createElement("div");
      wrap.id = FRAME_CONTAINER_ID;
      wrap.style.cssText =
        "margin:8px 0;border:1.5px solid #f59e0b;border-radius:12px;overflow:hidden;background:#020617;box-shadow:0 8px 24px rgba(0,0,0,.45)";

      const bar = document.createElement("div");
      bar.style.cssText =
        "display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;background:#0f172a;border-bottom:1px solid #1e293b;color:#fbbf24;font:800 10px/1.2 system-ui,-apple-system,sans-serif";

      const title = document.createElement("span");
      title.id = "rfl-standalone-sector-title";

      const actions = document.createElement("div");
      actions.style.cssText = "display:flex;gap:6px;align-items:center";

      const openTabBtn = document.createElement("a");
      openTabBtn.id = "rfl-standalone-open-full";
      openTabBtn.target = "_blank";
      openTabBtn.rel = "noopener";
      openTabBtn.textContent = "FULL VIEW";
      openTabBtn.style.cssText =
        "color:#38bdf8;text-decoration:none;border:1px solid #38bdf8;border-radius:6px;padding:3px 7px;font-weight:800";

      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.textContent = "✕ INLINE";
      closeBtn.style.cssText =
        "background:#1e293b;color:#f8fafc;border:1px solid #475569;border-radius:6px;padding:3px 7px;font:800 10px/1 system-ui,sans-serif;cursor:pointer";
      closeBtn.onclick = removeStandaloneSectorMount;

      actions.appendChild(openTabBtn);
      actions.appendChild(closeBtn);
      bar.appendChild(title);
      bar.appendChild(actions);

      const status = document.createElement("div");
      status.id = FRAME_STATUS_ID;
      status.style.cssText =
        "padding:6px 10px;background:#111827;color:#cbd5e1;font:700 10px/1.3 system-ui,-apple-system,sans-serif;border-bottom:1px solid #1e293b";
      status.textContent = "Loading standalone build...";

      iframe = document.createElement("iframe");
      iframe.id = FRAME_ELEMENT_ID;
      iframe.style.cssText = "display:block;width:100%;height:430px;border:0;background:#020617";
      iframe.setAttribute("allowfullscreen", "true");

      iframe.addEventListener("load", function () {
        const st = document.getElementById(FRAME_STATUS_ID);
        if (st) st.textContent = "Standalone build mounted. Use FULL VIEW if the page needs more room.";
      });
      iframe.addEventListener("error", function () {
        const st = document.getElementById(FRAME_STATUS_ID);
        if (st) {
          st.innerHTML = 'Standalone file could not load inline. <a href="' + targetUrl + '" style="color:#fbbf24;text-decoration:underline">Open directly</a>';
        }
      });

      wrap.appendChild(bar);
      wrap.appendChild(status);
      wrap.appendChild(iframe);
      host.parentElement.insertBefore(wrap, host);
    }

    const titleEl = document.getElementById("rfl-standalone-sector-title");
    const fullLink = document.getElementById("rfl-standalone-open-full");
    const statusEl = document.getElementById(FRAME_STATUS_ID);
    if (titleEl) {
      titleEl.textContent = sector === "fleet"
        ? "🚀 STANDALONE SPACE FLEET BUILD"
        : "🌊 STANDALONE WAKAN TRENCH BUILD";
    }
    if (fullLink) {
      fullLink.href = targetUrl;
    }
    if (statusEl) {
      statusEl.textContent = "Loading " + targetUrl + "...";
    }
    if (iframe) {
      iframe.dataset.loadedSector = sector;
      iframe.src = targetUrl;
    }

    return false;
  }

  // Strip inline onclick="switchPortal('space')" / href="spacefleet.html" directly on the Matrix button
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

  function patchV342Exports() {
    if (window.RFLCampaigns) {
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
          mountStandaloneSectorInPanel(sector, null);
        }
        return typeof origSetSector === "function" ? origSetSector.call(this, sector) : undefined;
      };

      window.RFLCampaigns.launchStandaloneWakansub = function (ev) {
        return mountStandaloneSectorInPanel("wakan", ev);
      };
      window.RFLCampaigns.launchStandaloneSpacefleet = function (ev) {
        return mountStandaloneSectorInPanel("fleet", ev);
      };
    }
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
          const res = orig.apply(this, arguments);
          if (t === "wakan" || t === "2. wakan sub" || t === "wakan-sub") {
            mountStandaloneSectorInPanel("wakan", null);
          } else if (t === "fleet" || t === "3. fleet" || t === "space" || t === "space-fleet") {
            mountStandaloneSectorInPanel("fleet", null);
          } else if (t && t !== "wakan" && t !== "fleet") {
            removeStandaloneSectorMount();
          }
          return res;
        };
        wrapped._rflWrappedMatrix = true;
        window[fnName] = wrapped;
      }
    });
  }

  // Forward wallet & score updates from embedded standalone iframes to parent storage
  window.addEventListener("message", function (ev) {
    const data = ev && ev.data;
    if (!data || typeof data !== "object") return;
    if (data.type === "RFL_WALLET_SYNC" || data.source === "rfl-standalone-sector") {
      try {
        if (window.RFLBridge && typeof window.RFLBridge.syncWallet === "function") {
          window.RFLBridge.syncWallet(
            Number(data.deltaHubPts || 0),
            Number(data.deltaOre || 0),
            Number(data.deltaLegacyPts || 0)
          );
        }
      } catch (_) {}
    }
  });

  // Capture-phase listener for Matrix routing; bubble-safe mount for Wakan / Fleet
  document.addEventListener(
    "click",
    function (ev) {
      if (isTopMarrowMatrixButton(ev.target)) {
        goToVanguardUnifiedHub(ev);
        return;
      }
      const sector = detectSectorTrigger(ev.target);
      if (sector === "wakan" || sector === "fleet") {
        setTimeout(function () {
          mountStandaloneSectorInPanel(sector, ev);
        }, 0);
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

  const publicApi = {
    version: "1.3.1",
    goToVanguardUnifiedHub: goToVanguardUnifiedHub,
    mountStandaloneSectorInPanel: mountStandaloneSectorInPanel,
    removeStandaloneSectorMount: removeStandaloneSectorMount,
    rewireMatrixButtons: scanAndRewireAll
  };

  window.RFLCampaigns2 = publicApi;
  window.RFLCampaignsV2 = publicApi;
})();
