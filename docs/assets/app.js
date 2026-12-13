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

  /* ---------- Upcoming data (deadlines, travel, admin) ---------- */
  var ZLABEL = { "America/Los_Angeles": "PT", "America/New_York": "ET" };
  var fmtTime = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" });
  function fmtIn(tz, opts) { return new Intl.DateTimeFormat("en-US", Object.assign({ timeZone: tz }, opts)); }
  var DEADLINE = { assignment: 1, project: 1, quiz: 1, form: 1 };
  function upItems() {
    var list = (window.UPCOMING || []).map(function (i) { return Object.assign({}, i); });
    var byUrl = {};
    ASSIGN.forEach(function (a) { if (a.url) byUrl[a.url] = a; });
    var seen = {};
    list.forEach(function (i) {
      if (!i.url) return;
      seen[i.url] = 1;
      var a = byUrl[i.url];
      // A fresh bCourses sync wins: drop work it shows as turned in
      if (a && a.submitted && i.kind !== "exam") i.status = "submitted";
    });
    // Dated bCourses work that the brief did not cover
    upcoming(ASSIGN).forEach(function (a) {
      if (seen[a.url]) return;
      list.push({ title: a.title, area: a.course, start: a.due, end: null, allDay: false, kind: "assignment",
        status: "open", note: "", url: a.url, section: "due", src: "bcourses" });
    });
    list.forEach(function (i) {
      i.s = i.start ? Date.parse(i.start) : null;
      i.e = i.end ? Date.parse(i.end) : null;
      i.hideAt = i.s === null ? Infinity : i.e !== null ? i.e : i.allDay ? endOfDayPT(i.s) : i.s;
    });
    return list.filter(function (i) { return i.hideAt > NOW && i.status !== "submitted"; })
      .sort(function (a, b) { return (a.s === null ? Infinity : a.s) - (b.s === null ? Infinity : b.s); });
  }
  function timeLabel(i) {
    if (i.flight) return fmtIn(i.flight.fromTz, { hour: "numeric", minute: "2-digit" }).format(new Date(i.s)) + " " + (ZLABEL[i.flight.fromTz] || "");
    if (i.allDay) return i.e && dayIndex(i.e) !== dayIndex(i.s) ? "Through " + fmtDay.format(new Date(i.e)) : "All day";
    var t = fmtTime.format(new Date(i.s));
    if (i.e && dayIndex(i.e) === dayIndex(i.s)) return t + " to " + fmtTime.format(new Date(i.e));
    return (DEADLINE[i.kind] ? "Due " : i.deadline ? "By " : "") + t;
  }
  function flightLines(i) {
    var f = i.flight;
    var at = function (t, tz) {
      var d = fmtIn(tz, { weekday: "short", month: "short", day: "numeric" }).format(new Date(t)).replace(",", "");
      return d + " at " + fmtIn(tz, { hour: "numeric", minute: "2-digit" }).format(new Date(t)) + " " + (ZLABEL[tz] || tz);
    };
    var dep = at(i.s, f.fromTz);
    var arr = i.e ? at(i.e, f.toTz) : "";
    return '<span class="fl"><span><b>Departs ' + esc(f.from) + "</b>" + (f.fromTerm ? " " + esc(f.fromTerm) : "") + ", " + esc(dep) + "</span>" +
      (arr ? '<span><b>Arrives ' + esc(f.to) + "</b>" + (f.toTerm ? " " + esc(f.toTerm) : "") + ", " + esc(arr) + "</span>" : "") + "</span>";
  }
  function tags(i) {
    var t = [];
    if (i.warn) t.push('<span class="utag warn">Heads up</span>');
    if (/optional/i.test(i.title)) t.push('<span class="utag">Optional</span>');
    if (i.onCalendar === false) t.push('<span class="utag">Not on calendar</span>');
    return t.join("");
  }
  function urow(i, mode) {
    // mode "day": time in the left column. mode "list": date in the left column.
    var left = mode === "day" ? esc(timeLabel(i))
      : i.s === null ? "No date" : esc(fmtDay.format(new Date(i.s))) + (i.allDay ? "" : '<span class="ut">' + esc(timeLabel(i)) + "</span>");
    var title = i.url ? '<a href="' + esc(i.url) + '" target="_blank" rel="noopener">' + esc(i.title) + OUT + "</a>" : esc(i.title);
    var relTxt = i.s !== null && i.s > NOW ? rel(i.s) : i.s !== null ? "now" : "";
    return '<li class="urow' + (i.warn ? " is-warn" : "") + '"><span class="uw">' + left + "</span>" +
      '<span class="ub"><span class="uh"><span class="ua">' + esc(i.area) + "</span>" + tags(i) + "</span>" +
      '<span class="utitle">' + title + "</span>" +
      (i.flight ? flightLines(i) : "") +
      (i.note ? '<span class="unote">' + esc(i.note) + "</span>" : "") + "</span>" +
      (mode === "list" && relTxt ? '<span class="urel">' + esc(relTxt) + "</span>" : "") + "</li>";
  }

  /* ---------- Home (dashboard widgets) ---------- */
  if (PAGE === "home") {
    setNav("top");
    var now = new Date();
    var h = now.getHours();
    $("greet").textContent = h < 5 ? "Up late" : h < 12 ? "Morning" : h < 18 ? "Afternoon" : "Evening";
    $("today").textContent = now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    var show = function (id, on) { var el = $(id); if (el) el.hidden = !on; };
    var stamp = function (s) {
      if (!s) return "";
      var d = new Date(String(s).replace(" ", "T"));
      return isNaN(d) ? s : d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
    };

    // Exam countdowns
    var clocks = $("clocks");
    var pad = function (n) { return n < 10 ? "0" + n : "" + n; };
    var tick = function () {
      var t = Date.now();
      var live = (window.EXAMS || []).filter(function (e) { return Date.parse(e.when) > t; })
        .sort(function (a, b) { return Date.parse(a.when) - Date.parse(b.when); });
      show("w-count", live.length > 0);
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

    // Today: mini timeline from the planned schedule
    var strip = $("today-strip");
    if (strip && window.SCHEDULE && window.SCHEDULE.length) {
      var NYR = window.SCHEDULE_NY || ["", ""];
      var offOf = function (iso) { var m = /([+-])(\d\d):(\d\d)$/.exec(iso); return m ? (m[1] === "-" ? -1 : 1) * (+m[2] * 60 + +m[3]) : 0; };
      var keyOf = function (ms) { return new Date(ms).toISOString().slice(0, 10); };
      var dOff = function (k) { return k >= NYR[0] && k <= NYR[1] ? -300 : -480; };
      var clk = function (ms, off) {
        var d = new Date(ms + off * 6e4), hr = d.getUTCHours(), mi = d.getUTCMinutes();
        return (hr % 12 || 12) + (mi ? ":" + (mi < 10 ? "0" : "") + mi : "") + (hr < 12 ? " AM" : " PM");
      };
      var drawStrip = function () {
        var n = Date.now(), base = n - 4 * 36e5;
        var key = dOff(keyOf(base - 300 * 6e4)) === -300 ? keyOf(base - 300 * 6e4) : keyOf(base - 480 * 6e4);
        var m0 = Date.parse(key + "T00:00:00Z") - dOff(key) * 6e4, ws = m0 + 7 * 36e5, we = m0 + 25 * 36e5;
        var evs = window.SCHEDULE.map(function (x) {
          return { t: x.title, c: x.cat, s: Date.parse(x.start), e: Date.parse(x.end), off: offOf(x.start), offE: offOf(x.end), all: x.allDay, k: x.start.slice(0, 10) };
        });
        var timed = evs.filter(function (x) { return !x.all && x.e > x.s && x.e > ws && x.s < we; }).sort(function (a, b) { return a.s - b.s; });
        if (!timed.length) { show("w-today", false); return; }
        var pct = function (t) { return Math.max(0, Math.min(100, (t - ws) / (we - ws) * 100)); };
        var segs = timed.map(function (x) {
          var a = pct(x.s), b = pct(x.e);
          return '<span class="ts-seg c-' + esc(x.c) + '" style="left:' + a + "%;width:" + (b - a) + '%" title="' + esc(x.t) + '"></span>';
        }).join("");
        var nowMark = n >= ws && n < we ? '<span class="ts-now" style="left:' + pct(n) + '%"></span>' : "";
        var ticks = [7, 13, 19, 25].map(function (hh) {
          var h2 = hh % 24;
          return '<span style="left:' + ((hh - 7) / 18 * 100) + '%">' + (h2 % 12 || 12) + (h2 < 12 ? " AM" : " PM") + "</span>";
        }).join("");
        var list = timed.filter(function (x) { return x.c !== "sleep"; });
        var past = list.filter(function (x) { return x.e <= n; });
        var ahead = list.filter(function (x) { return x.e > n; });
        var shown = ahead.slice(0, 8);
        var dues = evs.filter(function (x) { return (x.all || x.s === x.e) && x.k === key; });
        var d0 = new Date(key + "T12:00:00Z");
        var item = function (x) {
          var cls = x.s <= n && x.e > n ? " is-now" : x.e <= n ? " is-past" : "";
          return '<li class="tl-i c-' + esc(x.c) + cls + '"><span class="tl-t">' + esc(clk(x.s, x.off)) + '</span><span class="tl-x">' + esc(x.t) + "</span></li>";
        };
        strip.innerHTML =
          '<p class="ts-day">' + esc(d0.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", timeZone: "UTC" })) +
          " <span>" + (dOff(key) === -300 ? "Eastern" : "Pacific") + " time</span></p>" +
          '<a class="ts-track" href="calendar.html#' + key + '" aria-label="Open today in the calendar">' + segs + nowMark + "</a>" +
          '<div class="ts-ticks" aria-hidden="true">' + ticks + "</div>" +
          (dues.length ? '<ul class="ts-dues">' + dues.map(function (x) {
            return '<li class="c-' + esc(x.c) + '"><span class="ts-dot"></span>' + (x.c === "deadline" ? "Due: " : "") + esc(x.t) + (x.all ? "" : ", " + esc(clk(x.s, x.off))) + "</li>";
          }).join("") + "</ul>" : "") +
          (shown.length ? '<ol class="tl">' + shown.map(item).join("") + "</ol>" : '<p class="w-empty">Nothing else planned today.</p>') +
          (past.length || ahead.length > shown.length ? '<p class="tl-more">' +
            [past.length ? past.length + " earlier" : "", ahead.length > shown.length ? (ahead.length - shown.length) + " more later" : ""].filter(Boolean).join(", ") +
            ' &middot; <a href="calendar.html#' + key + '">Full day</a></p>' : "");
        show("w-today", true);
      };
      drawStrip();
      setInterval(drawStrip, 60000);
    }

    var items = upItems();
    var KIND_CAT = { exam: "deadline", assignment: "deadline", project: "deadline", quiz: "deadline", form: "deadline", travel: "travel", reply: "outreach", admin: "life", personal: "fun", event: "study" };
    var rowOf = function (i, k, extra) {
      var inner = '<span class="r-k">' + k + '</span><span class="r-t">' + esc(i.title) + (i.url ? OUT : "") + "</span>" +
        (i.s !== null && i.s > NOW ? '<span class="r-x">' + esc(rel(i.s)) + "</span>" : "<span></span>") +
        '<span class="r-m">' + esc(i.area) + (extra ? " &middot; " + extra : "") + "</span>";
      return "<li>" + (i.url ? '<a class="r' + (i.warn ? " is-warn" : "") + '" href="' + esc(i.url) + '" target="_blank" rel="noopener">' + inner + "</a>"
        : '<div class="r' + (i.warn ? " is-warn" : "") + '">' + inner + "</div>") + "</li>";
    };

    // Next deadlines
    var dueList = items.filter(function (i) { return i.section === "due" && i.s !== null; }).slice(0, 6);
    $("next-due").innerHTML = dueList.length
      ? '<ul class="rows">' + dueList.map(function (i) {
          return rowOf(i, esc(i.s < NOW ? "Now" : fmtDay.format(new Date(i.s)).replace(/^\w+, /, "")), esc(timeLabel(i)));
        }).join("") + "</ul>"
      : '<p class="w-empty">Nothing due right now.</p>';

    // This week: a 7-day strip, then the items in it
    var weekEl = $("week");
    var tKey = fmtKey.format(new Date(NOW));
    var DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    var cells = [];
    for (var di = 0; di < 7; di++) {
      var dd = new Date(Date.parse(tKey + "T12:00:00Z") + di * 864e5);
      cells.push({ key: dd.toISOString().slice(0, 10), dow: DOW[dd.getUTCDay()], n: dd.getUTCDate(), items: [] });
    }
    var wk = items.filter(function (i) { return i.s !== null && i.s < NOW + 7 * 864e5; });
    wk.forEach(function (i) {
      var k = i.s < NOW ? tKey : fmtKey.format(new Date(i.s));
      cells.forEach(function (c) { if (c.key === k) c.items.push(i); });
    });
    weekEl.innerHTML = '<div class="wstrip">' + cells.map(function (c, ix) {
      var tip = c.items.map(function (i) { return i.title; }).join("; ");
      return '<a class="wd' + (ix === 0 ? " is-today" : "") + '" href="calendar.html#' + c.key + '"' + (tip ? ' title="' + esc(tip) + '"' : "") + ">" +
        '<span class="wd-d">' + (ix === 0 ? "Today" : c.dow) + '</span><span class="wd-n">' + c.n + "</span>" +
        '<span class="wd-dots">' + c.items.slice(0, 4).map(function (i) { return '<i class="c-' + (KIND_CAT[i.kind] || "study") + '"></i>'; }).join("") + "</span></a>";
    }).join("") + "</div>" +
      (wk.length ? '<ul class="wk">' + wk.slice(0, 10).map(function (i) {
        var d = i.s < NOW ? "Now" : fmtDay.format(new Date(i.s));
        return '<li class="wk-i' + (i.warn ? " is-warn" : "") + '"><span class="wk-d">' + esc(d) + '</span><span class="wk-t">' + esc(i.allDay ? "All day" : timeLabel(i)) + "</span>" +
          '<span class="wk-x"><span class="ua">' + esc(i.area) + "</span> " + esc(i.title) + "</span></li>";
      }).join("") + "</ul>" : '<p class="w-empty">Nothing in the next week.</p>');

    // Travel and replies
    var of = function (s) { return items.filter(function (i) { return i.section === s; }); };
    var travel = of("travel");
    show("w-travel", travel.length > 0);
    $("travel-body").innerHTML = '<ul class="rows">' + travel.map(function (i) {
      return '<li><div class="r r-fl"><span class="r-t">' + esc(i.title) + "</span>" +
        (i.s > NOW ? '<span class="r-x">' + esc(rel(i.s)) + "</span>" : "") +
        (i.flight ? flightLines(i) : '<span class="r-m">' + esc(i.s === null ? "No date" : fmtDay.format(new Date(i.s)) + ", " + timeLabel(i)) + "</span>") + "</div></li>";
    }).join("") + "</ul>";
    var replies = of("reply");
    show("w-replies", replies.length > 0);
    $("replies-body").innerHTML = '<ul class="rows">' + replies.map(function (i) {
      return rowOf(i, i.s === null ? "Open" : esc(fmtDay.format(new Date(i.s)).replace(/^\w+, /, "")), i.note ? esc(i.note) : "");
    }).join("") + "</ul>";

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

    // Classes and banking
    var site = function (s) {
      var base = s.repo + "/";
      return '<div class="site"><div class="site-h"><a href="' + esc(base) + '">' + esc(s.title) + ARROW + "</a>" +
        (s.tag ? '<span class="site-tag">' + esc(s.tag) + "</span>" : "") + "</div>" +
        '<p class="site-b">' + esc(s.blurb) + "</p>" +
        (s.links && s.links.length ? '<ul class="jump">' + s.links.map(function (l) { return '<li><a href="' + esc(base + l.path) + '">' + esc(l.label) + "</a></li>"; }).join("") + "</ul>" : "") +
        "</div>";
    };
    ["classes", "banking"].forEach(function (sec) {
      var list = SITES.filter(function (s) { return s.section === sec && has(s.repo); });
      $(sec + "-body").innerHTML = list.length ? list.map(site).join("") : '<p class="w-empty">No sites yet.</p>';
    });

    // Quick links
    var QUICK = [
      ["bCourses", "https://bcourses.berkeley.edu"], ["Gmail", "https://mail.google.com"],
      ["bMail", "https://mail.google.com/a/berkeley.edu"], ["CalCentral", "https://calcentral.berkeley.edu"],
      ["Gradescope", "https://www.gradescope.com"], ["GoatCounter", "https://devstudy.goatcounter.com"]
    ];
    $("qlinks").innerHTML = QUICK.map(function (q) {
      return '<li><a href="' + q[1] + '" target="_blank" rel="noopener">' + q[0] + OUT + "</a></li>";
    }).join("");

    // Last synced
    $("synced-list").innerHTML = [
      ["Assignments", window.SYNCED, "bCourses"],
      ["Upcoming", window.UPCOMING_STAMP, "bCourses and email"],
      ["Calendar plan", window.SCHEDULE_STAMP, "Google Calendar"]
    ].filter(function (x) { return x[1]; }).map(function (x) {
      return "<li><b>" + x[0] + "</b> " + esc(stamp(x[1])) + ", from " + x[2] + "</li>";
    }).join("") || "<li>No sync stamps found.</li>";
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

  /* ---------- Upcoming page ---------- */
  if (PAGE === "upcoming") {
    if (window.UPCOMING_STAMP) {
      var ud = new Date(window.UPCOMING_STAMP.replace(" ", "T"));
      $("synced").textContent = "Built " + (isNaN(ud) ? window.UPCOMING_STAMP : ud.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })) +
        " from bCourses and email. Times are Pacific unless marked.";
    }
    var all = upItems();
    var LAST = Date.parse("2027-01-31T23:59:59-08:00");
    var today = dayIndex(NOW);

    // Day by day, today to Jan 31. Multi-day items that already started show on today.
    var days = {}, order = [];
    all.forEach(function (i) {
      if (i.s === null || i.s > LAST) return;
      var k = Math.max(dayIndex(i.s), today);
      if (!days[k]) { days[k] = []; order.push(k); }
      days[k].push(i);
    });
    order.sort(function (a, b) { return a - b; });
    var dayHtml = order.map(function (k) {
      var first = days[k][0];
      var at = k === dayIndex(first.s) ? first.s : NOW;
      var parts = fmtDay.formatToParts(new Date(at));
      var get = function (type) { return (parts.filter(function (p) { return p.type === type; })[0] || {}).value || ""; };
      var label = k === today ? "Today" : k === today + 1 ? "Tomorrow" : get("weekday");
      return '<li class="uday' + (k === today ? " is-today" : "") + '"><span class="kd-date"><span>' + esc(label) + "</span><b>" + esc(get("day")) + "</b><span>" + esc(get("month")) + "</span></span>" +
        '<ul class="ulist">' + days[k].map(function (i) { return urow(i, "day"); }).join("") + "</ul></li>";
    }).join("");
    var later = all.filter(function (i) { return i.s !== null && i.s > LAST; });

    var sect = function (id, title, note, list) {
      return '<section class="ablock" id="' + id + '"><h2>' + title + ' <span class="count">' + list.length + "</span></h2>" +
        (note ? '<p class="note">' + note + "</p>" : "") +
        (list.length ? '<ul class="ulist">' + list.map(function (i) { return urow(i, "list"); }).join("") + "</ul>" : '<p class="empty">Nothing here.</p>') + "</section>";
    };
    var of = function (s) { return all.filter(function (i) { return i.section === s; }); };

    $("up-body").innerHTML =
      '<section class="ablock" id="schedule"><h2>Day by day</h2><p class="note">From today through January 31. Past items drop off on their own.</p>' +
      (dayHtml ? '<ol class="udays">' + dayHtml + "</ol>" : '<p class="empty">Nothing left before February.</p>') +
      (later.length ? "<h3>After January</h3><ul class=\"ulist\">" + later.map(function (i) { return urow(i, "list"); }).join("") + "</ul>" : "") + "</section>" +
      sect("due", "Due soon", "Exams, assignments and forms. Rows with a link open bCourses.", of("due")) +
      sect("replies", "Replies waiting", "Emails that need an answer from you, or that you are waiting on.", of("reply")) +
      sect("travel", "Travel", "Each time is local to its airport.", of("travel")) +
      sect("admin", "Admin", "Housing, money, subscriptions and accounts.", of("admin"));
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
