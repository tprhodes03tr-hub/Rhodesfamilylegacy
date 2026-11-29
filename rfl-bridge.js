(function fixGamesGlobeDeckButton() {
  // Replace "command-deck.html" with the exact filename of your 3D Globe Command Deck HTML file
  var DECK_FILE = "command-deck.html";

  function getDeckUrl() {
    var path = window.location.pathname || "";
    var cleanPath = path.substring(0, path.lastIndexOf("/") + 1);
    return cleanPath + DECK_FILE;
  }

  function wireGlobeDeckButton() {
    var targetUrl = getDeckUrl();
    var elements = document.querySelectorAll("a, button, [role='button'], [data-portal], [data-target]");

    elements.forEach(function (el) {
      var text = (el.textContent || "").toLowerCase();
      var dataAttr = (
        (el.getAttribute("data-portal") || "") + " " +
        (el.getAttribute("data-target") || "") + " " +
        (el.getAttribute("href") || "")
      ).toLowerCase();

      var isGlobeDeckBtn =
        text.indexOf("3d globe") !== -1 ||
        text.indexOf("command deck") !== -1 ||
        text.indexOf("globe deck") !== -1 ||
        dataAttr.indexOf("globe") !== -1 ||
        dataAttr.indexOf("command-deck") !== -1;

      if (!isGlobeDeckBtn) return;

      if (el.tagName === "A") {
        el.setAttribute("href", targetUrl);
      }

      el.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        if (window.top && window.top !== window) {
          try {
            window.top.location.href = targetUrl;
            return;
          } catch (err) {}
        }
        window.location.href = targetUrl;
      }, true);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wireGlobeDeckButton);
  } else {
    wireGlobeDeckButton();
  }
})();
