/**
 * rfl-vanguard-campaigns-2.js (v1.5 - Strict Button-Only Router)
 * Never auto-redirects on page load. Only responds to direct clicks on:
 *   1. MARROW MATRIX -> vanguard/index.html
 *   2. 2. WAKAN SUB  -> wakan-trench.html
 *   3. 3. FLEET      -> spacefleet.html?autolaunch=1
 */
(function () {
  "use strict";

  if (window.RFLCampaigns2Version === "1.5") return;
  window.RFLCampaigns2Version = "1.5";

  var navLocked = false;

  function go(url, ev) {
    if (ev) {
      if (ev.preventDefault) ev.preventDefault();
      if (ev.stopPropagation) ev.stopPropagation();
      if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
    }
    if (navLocked) return false;
    navLocked = true;
    setTimeout(function () { navLocked = false; }, 1200);
    window.location.href = url;
    return false;
  }

  function getPrefix() {
    var p = (window.location.pathname || "").toLowerCase();
    return p.indexOf("/vanguard/") !== -1 ? "../" : "./";
  }

  function isOn(filePart) {
    return (window.location.pathname || "").toLowerCase().indexOf(filePart) !== -1;
  }

  document.addEventListener("click", function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest("button, a, [role='button']") : null;
    if (!el) return;

    // Use ONLY the button's own visible label (never parent containers)
    var txt = (el.innerText || el.textContent || "").toLowerCase().replace(/\s+/g, " ").trim();
    if (!txt || txt.length > 40) return;

    // 1. MARROW MATRIX -> Vanguard Unified Hub
    if (txt.indexOf("marrow matrix") !== -1 || txt.indexOf("mirror matrix") !== -1 || txt.indexOf("merrow matrix") !== -1) {
      if (!isOn("/vanguard/")) go(getPrefix() + "vanguard/index.html", ev);
      return;
    }

    // 2. WAKAN SUB -> Standalone Wakan Trench
    if (txt.indexOf("wakan sub") !== -1 || txt.indexOf("wakanda sub") !== -1) {
      if (!isOn("wakan-trench.html")) go(getPrefix() + "wakan-trench.html", ev);
      return;
    }

    // 3. FLEET -> Standalone Space Fleet
    if (txt === "3. fleet" || txt === "fleet" || txt.indexOf("space fleet") !== -1 || txt.indexOf("starfleet") !== -1) {
      if (!isOn("spacefleet.html")) go(getPrefix() + "spacefleet.html?autolaunch=1", ev);
      return;
    }
  }, true);
})();
