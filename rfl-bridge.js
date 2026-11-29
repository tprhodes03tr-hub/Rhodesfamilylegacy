(function fixCapitalGamesHtmlRoute() {
  var TARGET_DECK_FILE = "Games.html";

  function getCapitalGamesUrl() {
    var path = window.location.pathname || "/";
    var baseDir = path.substring(0, path.lastIndexOf("/") + 1);
    return baseDir + TARGET_DECK_FILE;
  }

  function wireGlobeDeckToGamesHtml() {
    var targetUrl = getCapitalGamesUrl();
    var elements = document.querySelectorAll("a, button, [role='button'], [onclick], [data-portal], [data-target]");

    elements.forEach(function (el) {
      var text = (el.textContent || "").toLowerCase();
      var attrs = (
        (el.getAttribute("href") || "") + " " +
        (el.getAttribute("onclick") || "") + " " +
        (el.getAttribute("data-portal") || "") + " " +
        (el.getAttribute("data-target") || "")
      ).toLowerCase();

      var isDeckTarget =
        text.indexOf("3d globe") !== -1 ||
        text.indexOf("command deck") !== -1 ||
        text.indexOf("globe deck") !== -1 ||
        attrs.indexOf("games.html") !== -1 ||
        attrs.indexOf("command-deck") !== -1 ||
        attrs.indexOf("globe") !== -1;

      if (!isDeckTarget) return;

      // Skip if we are already on Games.html
      if (window.location.pathname.indexOf("/Games.html") !== -1) return;

      if (el.tagName === "A") {
        el.setAttribute("href", targetUrl);
      }

      el.removeAttribute("onclick");
      el.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        if (window.top && window.top !== window) {
          try {
            window.top.location.href = targetUrl;
            return;
          } catch (e) {}
        }
        window.location.href = targetUrl;
      }, true);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wireGlobeDeckToGamesHtml);
  } else {
    wireGlobeDeckToGamesHtml();
  }
})();
