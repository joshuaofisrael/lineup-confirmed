// If a static build still says tonight after the Eastern sports date has passed,
// relabel it in the browser. The build is what sets the title crawlers store.
(function () {
  var today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
  var liveWord = /\b(?:tonight|today)\b/i;

  function past(el) {
    var d = el.getAttribute("data-board-date") || el.getAttribute("data-live-until");
    return !!(d && d < today);
  }

  function noindex(el) {
    if (el.getAttribute("data-expire-index") !== "noindex") return;
    var robots = document.querySelector('meta[name="robots"]');
    if (robots) robots.setAttribute("content", "noindex, follow");
  }

  function retitle(next) {
    if (next && liveWord.test(document.title)) document.title = next;
  }

  document.querySelectorAll(".tonight-board").forEach(function (el) {
    if (!past(el)) return;
    var notice = el.querySelector(".board-stale-notice");
    var heading = el.querySelector(".board-heading");
    if (notice) notice.hidden = false;
    if (heading && heading.getAttribute("data-stale-text")) {
      heading.textContent = heading.getAttribute("data-stale-text");
    }
    retitle(el.getAttribute("data-archive-title"));
    noindex(el);
  });

  document.querySelectorAll("[data-archive-h1]").forEach(function (el) {
    if (!past(el)) return;
    var next = el.getAttribute("data-archive-h1");
    if (next) el.textContent = next;
    retitle(el.getAttribute("data-archive-title") || next);
    noindex(el);
  });

  document.querySelectorAll("[data-archive-banner]").forEach(function (el) {
    if (!past(el)) return;
    el.hidden = false;
    retitle(el.getAttribute("data-archive-title"));
  });
})();
