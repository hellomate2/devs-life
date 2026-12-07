(function () {
  var ARROW = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 L12 4 M6 4 H12 V10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  // Greeting and date
  var now = new Date();
  var h = now.getHours();
  document.getElementById("greet").textContent = h < 5 ? "Up late" : h < 12 ? "Morning" : h < 18 ? "Afternoon" : "Evening";
  document.getElementById("today").textContent = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  // Sections
  function card(s) {
    var links = s.links && s.links.length
      ? '<ul class="jump">' + s.links.map(function (l) {
          return '<li><a href="' + esc(l.url) + '">' + esc(l.label) + "</a></li>";
        }).join("") + "</ul>"
      : "";
    return '<article class="card' + (s.tag ? " lead" : "") + '">' +
      '<div class="card-top">' +
        (s.tag ? '<span class="tag">' + esc(s.tag) + "</span>" : "") +
        '<h4><a class="main" href="' + esc(s.url) + '">' + esc(s.title) + ARROW + "</a></h4>" +
        '<p class="blurb">' + esc(s.blurb) + "</p>" +
        '<p class="host">' + esc(s.url.replace(/^https:\/\//, "").replace(/\/$/, "")) + "</p>" +
      "</div>" + links + "</article>";
  }

  ["classes", "banking"].forEach(function (sec) {
    var groups = [];
    var byGroup = {};
    window.SITES.filter(function (s) { return s.section === sec; }).forEach(function (s) {
      if (!byGroup[s.group]) { byGroup[s.group] = []; groups.push(s.group); }
      byGroup[s.group].push(s);
    });
    document.getElementById(sec + "-body").innerHTML = groups.map(function (g) {
      var list = byGroup[g];
      var pair = list.length === 2 && !list.some(function (s) { return s.tag; });
      return '<div class="group">' + (g ? "<h3>" + esc(g) + "</h3>" : "") +
        '<div class="grid' + (pair ? " pair" : "") + '">' +
        byGroup[g].map(card).join("") + "</div></div>";
    }).join("");
  });

  // Exam countdowns
  var clocks = document.getElementById("clocks");
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function tick() {
    var t = Date.now();
    var live = window.EXAMS.filter(function (e) { return new Date(e.when).getTime() > t; });
    if (!live.length) {
      clocks.innerHTML = '<p class="clear">No exams on the clock. Pick a section below.</p>';
      return false;
    }
    clocks.innerHTML = live.map(function (e) {
      var ms = new Date(e.when).getTime() - t;
      var d = Math.floor(ms / 864e5);
      var hr = Math.floor(ms / 36e5) % 24;
      var mi = Math.floor(ms / 6e4) % 60;
      var big = d >= 1 ? d : hr;
      var unit = d >= 1 ? (d === 1 ? "day" : "days") : (hr === 1 ? "hour" : "hours");
      var rest = d >= 1 ? hr + " hr " + pad(mi) + " min" : pad(mi) + " min";
      return '<a class="clock" href="' + esc(e.url) + '">' +
        '<span class="c-name">' + esc(e.name) + "</span>" +
        '<span class="c-num"><b>' + big + "</b> " + unit + "</span>" +
        '<span class="c-rest">and ' + rest + "</span>" +
        '<span class="c-when">' + esc(e.label) + " PT</span>" +
        "</a>";
    }).join("");
    return true;
  }
  if (tick()) setInterval(tick, 30000);

  // Active nav item
  var navs = document.querySelectorAll("[data-nav]");
  var targets = ["top", "classes", "banking"].map(function (id) { return document.getElementById(id); });
  function mark() {
    var y = window.scrollY + window.innerHeight * 0.35;
    var cur = "top";
    targets.forEach(function (el) { if (el.offsetTop <= y) cur = el.id; });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) cur = "banking";
    navs.forEach(function (a) {
      if (a.getAttribute("data-nav") === cur) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", mark, { passive: true });
  mark();
})();
