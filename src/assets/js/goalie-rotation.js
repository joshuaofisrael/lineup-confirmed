(function () {
  var PIN_KEY = "lc-goalie-pins";
  var list = document.getElementById("rotation-list");
  var filter = document.getElementById("rotation-filter");
  var empty = document.getElementById("rotation-empty");
  if (!list) return;

  function readPins() {
    try {
      var raw = window.localStorage.getItem(PIN_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter(function (slug) { return typeof slug === "string"; }) : [];
    } catch (err) {
      return [];
    }
  }

  function writePins(pins) {
    try {
      window.localStorage.setItem(PIN_KEY, JSON.stringify(pins));
    } catch (err) {
      /* Private mode can block storage; the cards still work. */
    }
  }

  function cards() {
    return Array.prototype.slice.call(list.querySelectorAll(".rotation-card"));
  }

  var originalOrder = cards();

  function applyPins() {
    var pins = readPins();
    var pinSet = {};
    pins.forEach(function (slug) { pinSet[slug] = true; });
    var ordered = originalOrder.slice().sort(function (a, b) {
      var ap = pinSet[a.getAttribute("data-team")] ? 0 : 1;
      var bp = pinSet[b.getAttribute("data-team")] ? 0 : 1;
      if (ap !== bp) return ap - bp;
      return originalOrder.indexOf(a) - originalOrder.indexOf(b);
    });
    ordered.forEach(function (card) {
      list.appendChild(card);
      var slug = card.getAttribute("data-team");
      var shortName = card.getAttribute("data-short") || slug;
      var button = card.querySelector("[data-pin]");
      var pinned = Boolean(pinSet[slug]);
      card.classList.toggle("is-pinned", pinned);
      if (button) {
        button.setAttribute("aria-pressed", pinned ? "true" : "false");
        button.textContent = (pinned ? "Unpin " : "Pin ") + shortName;
      }
    });
  }

  function applyFilter() {
    var query = ((filter && filter.value) || "").trim().toLowerCase();
    var shown = 0;
    cards().forEach(function (card) {
      var hay = (card.getAttribute("data-team-name") || card.textContent || "").toLowerCase();
      var ok = !query || hay.indexOf(query) !== -1;
      card.hidden = !ok;
      if (ok) shown += 1;
    });
    if (empty) empty.hidden = shown !== 0;
  }

  function focusTeam(slug) {
    if (!slug) return;
    var card = document.getElementById(slug);
    if (!card) return;
    card.classList.add("is-target");
    if (typeof card.scrollIntoView === "function") card.scrollIntoView({ block: "start" });
  }

  list.addEventListener("click", function (event) {
    var pin = event.target.closest("[data-pin]");
    if (pin) {
      var slug = pin.getAttribute("data-pin");
      var pins = readPins();
      var index = pins.indexOf(slug);
      if (index === -1) pins.unshift(slug);
      else pins.splice(index, 1);
      writePins(pins);
      applyPins();
      applyFilter();
      return;
    }
    var share = event.target.closest("[data-share]");
    if (!share) return;
    var team = share.getAttribute("data-share");
    var url = window.location.origin + window.location.pathname + "?team=" + encodeURIComponent(team) + "#" + team;
    function done() {
      share.textContent = "Link copied";
      window.setTimeout(function () { share.textContent = "Copy status link"; }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(function () {
        window.prompt("Copy this status link", url);
      });
    } else {
      window.prompt("Copy this status link", url);
    }
  });

  if (filter) filter.addEventListener("input", applyFilter);

  applyPins();
  applyFilter();

  var params = new URLSearchParams(window.location.search);
  var preset = params.get("team") || (window.location.hash || "").replace(/^#/, "");
  if (preset) focusTeam(preset);
})();
