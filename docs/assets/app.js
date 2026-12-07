(function () {
  var PAGE = document.body.getAttribute("data-page");
  var NOW = Date.now();
  var TZ = "America/Los_Angeles";
  var SITES = window.SITES || [];
  var AVAILABLE = window.AVAILABLE || SITES.map(function (s) { return s.repo; });
  var ASSIGN = window.ASSIGNMENTS || [];
  var TOOLS = window.COURSE_TOOLS || {};

  var ARROW = '<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 L12 4 M6 4 H12 V10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var OUT = '<svg class="out" viewBox="0 0 16 16" aria-hidden="true"><path d="M9 3 H13 V7 M13 3 L7 9 M11 10 V13 H3 V5 H6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function $(id) { return document.getElementById(id); }
  function has(repo) { return AVAILABLE.indexOf(repo) !== -1; }
  function firstRepo(list) {
    if (!list) return null;
    for (var i = 0; i < list.length; i++) if (has(list[i])) return list[i];
    return null;
  }
  function ext(url, label, cls) {
    return '<a class="' + (cls || "") + '" href="' + esc(url) + '" target="_blank" rel="noopener">' + label + "</a>";
  }

  // Time helpers, always in Pacific time
  var fmtFull = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  var fmtDay = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short", month: "short", day: "numeric" });
  var fmtKey = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
  var rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  function dayIndex(t) { return Math.round(Date.parse(fmtKey.format(new Date(t)) + "T00:00:00Z") / 864e5); }
  function rel(t) {
    var ms = t - NOW;
    var abs = Math.abs(ms);
    if (abs < 36e5) return rtf.format(Math.round(ms / 6e4), "minute");
    if (abs < 12 * 36e5) return rtf.format(Math.round(ms / 36e5), "hour");
    return rtf.format(dayIndex(t) - dayIndex(NOW), "day");
  }
  function endOfDayPT(t) {
    // Last moment of the Pacific calendar day containing t
    var t2 = t;
    var d = dayIndex(t);
    while (dayIndex(t2 + 36e5) === d) t2 += 36e5;
    while (dayIndex(t2 + 6e4) === d) t2 += 6e4;
    return t2 + 6e4;
  }

  // Header nav state
  var navs = document.querySelectorAll("[data-nav]");
  function setNav(cur) {
    navs.forEach(function (a) {
      if (a.getAttribute("data-nav") === cur) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  // Assignment buckets
  function due(a) { return a.due ? Date.parse(a.due) : null; }
  function upcoming(list) {
    return list.filter(function (a) { return !a.submitted && !a.missing && a.due && due(a) > NOW; })
      .sort(function (a, b) { return due(a) - due(b); });
  }
  function overdue(list) {
    return list.filter(function (a) { return a.missing || (!a.submitted && a.due && due(a) <= NOW); })
      .sort(function (a, b) { return due(b) - due(a); });
  }
  function row(a, withRel) {
    var t = due(a);
    var when = t ? '<span class="when">' + esc(fmtFull.format(new Date(t))) + (withRel ? ' <b>' + esc(rel(t)) + "</b>" : "") + "</span>" : "";
    return '<li class="arow"><a href="' + esc(a.url) + '" target="_blank" rel="noopener">' +
      '<span class="course">' + esc(a.course) + "</span>" +
      '<span class="atitle">' + esc(a.title) + OUT + "</span>" + when + "</a></li>";
  }

  /* ---------- Home ---------- */
  if (PAGE === "home") {
    var now = new Date();
    var h = now.getHours();
    $("greet").textContent = h < 5 ? "Up late" : h < 12 ? "Morning" : h < 18 ? "Afternoon" : "Evening";
    $("today").textContent = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

    // Exam countdowns
    var clocks = $("clocks");
    var pad = function (n) { return n < 10 ? "0" + n : "" + n; };
    var tick = function () {
      var t = Date.now();
      var live = (window.EXAMS || []).filter(function (e) { return Date.parse(e.when) > t; });
      clocks.hidden = !live.length;
      clocks.innerHTML = live.map(function (e) {
        var ms = Date.parse(e.when) - t;
        var d = Math.floor(ms / 864e5), hr = Math.floor(ms / 36e5) % 24, mi = Math.floor(ms / 6e4) % 60;
        var big = d >= 1 ? d : hr;
        var unit = d >= 1 ? (d === 1 ? "day" : "days") : (hr === 1 ? "hour" : "hours");
        var rest = d >= 1 ? hr + " hr " + pad(mi) + " min" : pad(mi) + " min";
        var repo = firstRepo(e.repos);
        var tag = repo ? "a" : "div";
        return "<" + tag + ' class="clock"' + (repo ? ' href="' + repo + '/"' : "") + ">" +
          '<span class="c-name">' + esc(e.name) + "</span>" +
          '<span class="c-num"><b>' + big + "</b> " + unit + "</span>" +
          '<span class="c-rest">and ' + rest + "</span>" +
          '<span class="c-when">' + esc(e.label) + " PT</span></" + tag + ">";
      }).join("");
      return live.length > 0;
    };
    if (tick()) setInterval(tick, 30000);

    // Next three due
    var next = upcoming(ASSIGN).slice(0, 3);
    $("next-due").innerHTML = next.length
      ? '<div class="next-head"><h3>Due next</h3><a href="assignments.html">All assignments</a></div><ul class="alist">' + next.map(function (a) { return row(a, true); }).join("") + "</ul>"
      : '<div class="next-head"><h3>Due next</h3><a href="assignments.html">All assignments</a></div><p class="empty">Nothing due on bCourses right now.</p>';

    // Key dates
    var kd = (window.KEY_DATES || []).map(function (k) {
      var s = Date.parse(k.start);
      var hideAt = k.allDay ? endOfDayPT(s) : k.end ? Date.parse(k.end) : s;
      return { k: k, s: s, hideAt: hideAt };
    }).filter(function (x) { return x.hideAt > NOW; }).sort(function (a, b) { return a.s - b.s; });
    $("dates-list").innerHTML = kd.length ? kd.map(function (x) {
      var k = x.k;
      var parts = fmtDay.formatToParts(new Date(x.s));
      var get = function (type) { return (parts.filter(function (p) { return p.type === type; })[0] || {}).value || ""; };
      var repo = firstRepo(k.repos);
      var actions = (k.link ? ext(k.link.url, esc(k.link.label) + OUT, "pill") : "") +
        (repo ? '<a class="pill" href="' + repo + '/">Study site</a>' : "");
      var soon = x.s - NOW < 864e5 * 2 && x.s > NOW;
      return '<li class="kd' + (soon ? " soon" : "") + '">' +
        '<span class="kd-date"><span>' + esc(get("weekday")) + "</span><b>" + esc(get("day")) + "</b><span>" + esc(get("month")) + "</span></span>" +
        '<span class="kd-body"><span class="kd-title">' + esc(k.title) + "</span>" +
        '<span class="kd-meta">' + esc(k.course) + " &middot; " + esc(k.time) + (x.s > NOW ? " &middot; " + esc(rel(x.s)) : " &middot; happening now") + "</span></span>" +
        (actions ? '<span class="kd-act">' + actions + "</span>" : "") + "</li>";
    }).join("") : '<li class="empty">No key dates left this term.</li>';

    // Site cards
    var card = function (s) {
      var base = s.repo + "/";
      var links = s.links && s.links.length
        ? '<ul class="jump">' + s.links.map(function (l) { return '<li><a href="' + esc(base + l.path) + '">' + esc(l.label) + "</a></li>"; }).join("") + "</ul>"
        : "";
      return '<article class="card' + (s.tag ? " lead" : "") + '"><div class="card-top">' +
        (s.tag ? '<span class="tag">' + esc(s.tag) + "</span>" : "") +
        '<h4><a class="main" href="' + esc(base) + '">' + esc(s.title) + ARROW + "</a></h4>" +
        '<p class="blurb">' + esc(s.blurb) + "</p></div>" + links + "</article>";
    };
    ["classes", "banking"].forEach(function (sec) {
      var groups = [], byGroup = {};
      SITES.filter(function (s) { return s.section === sec && has(s.repo); }).forEach(function (s) {
        if (!byGroup[s.group]) { byGroup[s.group] = []; groups.push(s.group); }
        byGroup[s.group].push(s);
      });
      $(sec + "-body").innerHTML = groups.map(function (g) {
        var list = byGroup[g];
        var cls = list.length === 1 ? " solo" : list.length === 2 && !list.some(function (s) { return s.tag; }) ? " pair" : "";
        return '<div class="group">' + (g ? "<h3>" + esc(g) + "</h3>" : "") +
          '<div class="grid' + cls + '">' + list.map(card).join("") + "</div></div>";
      }).join("");
    });

    var targets = ["top", "classes", "banking"].map(function (id) { return $(id); });
    var mark = function () {
      var y = window.scrollY + window.innerHeight * 0.35, cur = "top";
      targets.forEach(function (el) { if (el.offsetTop <= y) cur = el.id; });
      if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) cur = "banking";
      setNav(cur);
    };
    window.addEventListener("scroll", mark, { passive: true });
    mark();
  } else {
    setNav(PAGE);
  }

  /* ---------- Assignments ---------- */
  if (PAGE === "assignments") {
    if (window.SYNCED) {
      var sd = new Date(window.SYNCED.replace(" ", "T"));
      $("synced").textContent = "Updated " + (isNaN(sd) ? window.SYNCED : sd.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })) + " from bCourses.";
    }
    var courses = [];
    Object.keys(TOOLS).concat(ASSIGN.map(function (a) { return a.course; })).forEach(function (c) {
      if (courses.indexOf(c) === -1) courses.push(c);
    });
    var filter = "All";
    var chips = $("chips");
    chips.innerHTML = ["All"].concat(courses).map(function (c) {
      return '<button type="button" class="chip" data-c="' + esc(c) + '" aria-pressed="' + (c === "All") + '">' + esc(c) + "</button>";
    }).join("");
    chips.addEventListener("click", function (e) {
      var b = e.target.closest(".chip");
      if (!b) return;
      filter = b.getAttribute("data-c");
      chips.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      render();
    });

    var block = function (title, note, items, withRel, open, collapsible) {
      var inner = (note ? '<p class="note">' + note + "</p>" : "") +
        (items.length ? '<ul class="alist">' + items.map(function (a) { return row(a, withRel); }).join("") + "</ul>" : '<p class="empty">Nothing here.</p>');
      if (!collapsible) {
        return '<section class="ablock"><h2>' + title + ' <span class="count">' + items.length + "</span></h2>" + inner + "</section>";
      }
      return '<details class="ablock"' + (open ? " open" : "") + '><summary><h2>' + title + ' <span class="count">' + items.length + "</span></h2></summary>" + inner + "</details>";
    };

    var render = function () {
      var list = ASSIGN.filter(function (a) { return filter === "All" || a.course === filter; });
      var up = upcoming(list);
      var od = overdue(list);
      var nodue = list.filter(function (a) { return !a.submitted && !a.missing && !a.due; });
      var done = list.filter(function (a) { return a.submitted && !a.missing; });
      var html = block("Due next", "", up, true, true, false);
      if (od.length) html += block("Overdue or missing", "bCourses shows no submission for these. Work turned in on Gradescope may not show up here.", od, true, true, false);
      html += block("No due date", "Open items with no date set on bCourses.", nodue, false, false, true);
      var byCourse = {};
      done.forEach(function (a) { (byCourse[a.course] = byCourse[a.course] || []).push(a); });
      var doneInner = courses.filter(function (c) { return byCourse[c]; }).map(function (c) {
        return "<h3>" + esc(c) + ' <span class="count">' + byCourse[c].length + '</span></h3><ul class="alist">' +
          byCourse[c].slice().sort(function (a, b) { return (due(b) || 0) - (due(a) || 0); }).map(function (a) { return row(a, false); }).join("") + "</ul>";
      }).join("");
      html += '<details class="ablock"><summary><h2>Done <span class="count">' + done.length + "</span></h2></summary>" + (doneInner || '<p class="empty">Nothing here.</p>') + "</details>";
      $("assign-body").innerHTML = html;
    };
    render();
  }

  /* ---------- Links ---------- */
  if (PAGE === "links") {
    $("general-links").innerHTML = (window.GENERAL_LINKS || []).map(function (l) {
      return '<li><a href="' + esc(l.url) + '" target="_blank" rel="noopener"><span class="ll">' + esc(l.label) + OUT + '</span><span class="ln">' + esc(l.note) + "</span></a></li>";
    }).join("");
    var NOTES = {
      "Home": ["bCourses home", "Course page"], "Files": ["Files", "Slides and handouts"],
      "Assignments": ["Assignments", "On bCourses"], "Gradescope": ["Gradescope", "Submissions"],
      "Ed Discussion": ["Ed", "Discussion board"], "Media Gallery": ["Media Gallery", "Lecture videos"],
      "Syllabus": ["Syllabus", "Course policies"], "Announcements": ["Announcements", "From the course staff"],
      "Quizzes": ["Quizzes", "On bCourses"], "Modules": ["Modules", "Weekly materials"], "Pages": ["Pages", "Course pages"],
      "Poll Everywhere": ["Poll Everywhere", "In-class polls"], "Drive Folder F26": ["Drive folder", "Shared course files"]
    };
    var studyFor = { "ECON 2": ["econ2-final"], "MATH 16A": ["math16a-final", "math16a-mt2"] };
    $("course-links").innerHTML = Object.keys(TOOLS).map(function (c) {
      var items = TOOLS[c].map(function (t) {
        var n = NOTES[t.label];
        var label = n ? n[0] : t.label;
        var note = n ? n[1] : "";
        var zoom = /zoom/i.exec(t.label);
        if (zoom) {
          var pc = /passcode:?\s*(\S+)/i.exec(t.label);
          label = "Class Zoom";
          note = pc ? "Passcode " + pc[1] : "Live sessions";
        }
        return '<li><a href="' + esc(t.url) + '" target="_blank" rel="noopener"><span class="ll">' + esc(label) + OUT + '</span><span class="ln">' + esc(note) + "</span></a></li>";
      });
      var repo = firstRepo(studyFor[c]);
      if (repo) {
        var s = SITES.filter(function (x) { return x.repo === repo; })[0];
        items.unshift('<li class="own"><a href="' + repo + '/"><span class="ll">' + esc(s ? s.title : "Study site") + ARROW + '</span><span class="ln">Study site, in Dev\'s Life</span></a></li>');
      }
      return '<section class="sec" aria-label="' + esc(c) + '"><div class="sec-head"><h2>' + esc(c) + '</h2></div><ul class="linkgrid">' + items.join("") + "</ul></section>";
    }).join("");
  }
})();
