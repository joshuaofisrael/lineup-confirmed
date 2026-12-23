// Re-check the US Eastern sports date in the browser so a stale static build
// cannot claim tonight, and so last-verified copy stays explicit.
(function () {
  var today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
  var todayLabel = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  function daysBehind(boardDate) {
    if (!boardDate || boardDate >= today) return 0;
    var fromParts = boardDate.split("-").map(Number);
    var toParts = today.split("-").map(Number);
    var from = Date.UTC(fromParts[0], fromParts[1] - 1, fromParts[2]);
    var to = Date.UTC(toParts[0], toParts[1] - 1, toParts[2]);
    return Math.round((to - from) / 86400000);
  }

  function markStale(root) {
    var boardDate = root.getAttribute("data-board-date");
    if (!boardDate || boardDate >= today) {
      root.setAttribute("data-stale", "false");
      return false;
    }
    root.setAttribute("data-stale", "true");
    root.querySelectorAll(".board-stale-notice").forEach(function (notice) {
      notice.hidden = false;
    });
    var heading = root.querySelector(".board-heading");
    if (heading && heading.getAttribute("data-stale-text")) {
      heading.textContent = heading.getAttribute("data-stale-text");
    }
    var behind = daysBehind(boardDate);
    root.querySelectorAll("[data-days-behind]").forEach(function (node) {
      node.textContent = String(behind);
    });
    root.querySelectorAll("[data-today-label]").forEach(function (node) {
      node.textContent = todayLabel;
    });
    return true;
  }

  var stale = false;
  document.querySelectorAll("[data-board-date]").forEach(function (el) {
    if (markStale(el)) stale = true;
  });

  if (stale) {
    var staleTitle = document.body.getAttribute("data-stale-title");
    if (staleTitle) document.title = staleTitle;
    var pageHeading = document.querySelector("[data-stale-heading]");
    if (pageHeading) pageHeading.textContent = pageHeading.getAttribute("data-stale-heading");
  }
})();
