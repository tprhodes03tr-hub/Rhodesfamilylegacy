/**
 * rfl-vanguard-campaigns-2.js (v2.0 - Single Source of Truth Router)
 * Keeps Games.html and rfl-bridge.js untouched.
 *   1. MARROW / MIRROR MATRIX -> ./vanguard/index.html
 *   2. 2. WAKAN SUB           -> ./wakan-trench.html
 *   3. 3. FLEET               -> ./spacefleet.html?autolaunch=1
 */
(function () {
  "use strict";

  if (window.RFLCampaigns2Version === "2.0") return;
  window.RFLCampaigns2Version = "2.0";

  var navLocked = false;

  function go(url, ev) {
    if (ev) {
      if (typeof ev.preventDefault === "function") ev.preventDefault();
      if (typeof ev.stopPropagation === "function") ev.stopPropagation();
      if (typeof ev.stopImmediatePropagation === "function") ev.stopImmediatePropagation();
    }
    if (navLocked) return false;
    navLocked = true;
    setTimeout(function () { navLocked = false; }, 1200);
    try {
      var w = localStorage.getItem("rhodes_legacy_wallet");
      var s = localStorage.getItem("rfl_legacy_save_v1");
      if (w) sessionStorage.setItem("rfl_wallet_handoff", w);
      if (s) sessionStorage.setItem("rfl_save_handoff", s);
    } catch (_) {}
    window.location.assign(url);
    return false;
  }

  function getPrefix() {
    var p = (window.location.pathname || "").toLowerCase();
    return p.indexOf("/vanguard/") !== -1 ? "../" : "./";
  }

  function isOn(part) {
    return (window.location.pathname || "").toLowerCase().indexOf(part) !== -1;
  }

  document.addEventListener("click", function (ev) {
    var el = ev.target && ev.target.closest
      ? ev.target.closest("button, a, [role='button'], [data-sector], [data-mode], [data-portal]")
      : null;
    if (!el) return;

    var sector = (el.getAttribute("data-sector") || "").toLowerCase().trim();
    var mode = (el.getAttribute("data-mode") || "").toLowerCase().trim();
    var portal = (el.getAttribute("data-portal") || "").toLowerCase().trim();
    var id = (el.id || "").toLowerCase().trim();
    var txt = (el.innerText || el.textContent || "").toLowerCase().replace(/\s+/g, " ").trim();

    if (txt.length > 48 && !sector && !mode && !portal && !id) return;

    // 1. MARROW / MIRROR MATRIX -> Vanguard Unified Hub
    if (
      sector === "matrix" || mode === "matrix" || portal === "matrix" ||
      id === "btn-matrix" || id === "marrowmatrixbtn" ||
      /marrow\s*matrix|mirror\s*matrix|merrow\s*matrix/.test(txt)
    ) {
      if (!isOn("/vanguard/")) go(getPrefix() + "vanguard/index.html", ev);
      return;
    }

    // 2. WAKAN SUB -> Standalone Wakan Trench
    if (
      sector === "wakan" || mode === "wakan" || id === "btn-wakan" ||
      /2\.\s*wakan|wakan\s*sub|wakanda\s*sub|wakan\s*trench/.test(txt)
    ) {
      if (!isOn("wakan-trench.html")) go(getPrefix() + "wakan-trench.html", ev);
      return;
    }

    // 3. FLEET -> Standalone Space Fleet
    if (
      sector === "fleet" || mode === "fleet" || id === "btn-fleet" ||
      txt === "3. fleet" || txt === "fleet" || /space\s*fleet|starfleet/.test(txt)
    ) {
      if (!isOn("spacefleet.html")) go(getPrefix() + "spacefleet.html?autolaunch=1", ev);
      return;
    }
  }, true);

  window.RFLCampaigns2 = { version: "2.0" };
})();
