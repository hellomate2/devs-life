// Dev's Life calendar: week view on wide screens, day view on phones.
// Reads window.SCHEDULE (inlined into the encrypted page at build time). No data lives in this file.
(function () {
  if (document.body.getAttribute("data-page") !== "calendar") return;
  var app = document.getElementById("cal-app");
  var dlg = document.getElementById("cal-dlg");
  var NY = window.SCHEDULE_NY || ["", ""];
  var START_H = 7, END_H = 25; // 7 AM to 1 AM
  var CATS = [
    ["class", "Class / exam"], ["study", "Study"], ["life", "Life"], ["sleep", "Sleep"], ["transfer", "Transfer"],
    ["outreach", "Outreach"], ["project", "Projects"], ["fitness", "Gym and runs"], ["fun", "Fun"], ["travel", "Travel"], ["deadline", "Deadline"]
  ];
  var CATNAME = {};
  CATS.forEach(function (c) { CATNAME[c[0]] = c[1]; });
  var DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function offOf(iso) {
    var m = /([+-])(\d\d):(\d\d)$/.exec(iso);
    return m ? (m[1] === "-" ? -1 : 1) * (+m[2] * 60 + +m[3]) : 0;
  }
  function zl(off) { return off === -300 ? "ET" : off === -480 ? "PT" : "UTC" + (off / 60); }
  function keyOf(ms) { return new Date(ms).toISOString().slice(0, 10); }
  function addDays(key, n) { return keyOf(Date.parse(key + "T00:00:00Z") + n * 864e5); }
  function dayOff(key) { return key >= NY[0] && key <= NY[1] ? -300 : -480; }
  function midnight(key) { return Date.parse(key + "T00:00:00Z") - dayOff(key) * 6e4; }
  function wall(ms, off) { return new Date(ms + off * 6e4); }
  function clock(ms, off, ampm) {
    var d = wall(ms, off), h = d.getUTCHours(), m = d.getUTCMinutes();
    var h12 = h % 12 || 12;
    return h12 + (m ? ":" + (m < 10 ? "0" : "") + m : "") + (ampm === false ? "" : h < 12 ? " AM" : " PM");
  }
  function ampmOf(ms, off) { return wall(ms, off).getUTCHours() < 12 ? "AM" : "PM"; }
  function dateLabel(ms, off) {
    var d = wall(ms, off);
    return DOW[d.getUTCDay()] + " " + MON[d.getUTCMonth()] + " " + d.getUTCDate();
  }
  function keyLabel(key, long) {
    var d = new Date(key + "T00:00:00Z");
    return (long ? DOW[d.getUTCDay()] + ", " : "") + MON[d.getUTCMonth()] + " " + d.getUTCDate();
  }
  function range(e) {
    // "3:00 to 4:30 PM PT", or with dates when it crosses days or zones
    if (e.allDay) return dateLabel(e.s, e.off) + ", all day";
    if (e.s === e.e) return "Due " + dateLabel(e.s, e.off) + ", " + clock(e.s, e.off) + " " + zl(e.off);
    var sameZone = e.off === e.offE;
    var sameDay = sameZone && keyOf(e.s + e.off * 6e4) === keyOf(e.e + e.off * 6e4 - 1);
    if (sameDay) {
      var a = ampmOf(e.s, e.off) === ampmOf(e.e, e.off) ? clock(e.s, e.off, false) : clock(e.s, e.off);
      return a + " to " + clock(e.e, e.off) + " " + zl(e.off);
    }
    return clock(e.s, e.off) + " " + zl(e.off) + " to " + clock(e.e, e.offE) + " " + zl(e.offE);
  }
  function longRange(e) {
    if (e.allDay || e.s === e.e) return range(e);
    var sameDay = e.off === e.offE && keyOf(e.s + e.off * 6e4) === keyOf(e.e + e.off * 6e4 - 1);
    if (sameDay) return dateLabel(e.s, e.off) + ", " + range(e);
    return dateLabel(e.s, e.off) + ", " + clock(e.s, e.off) + " " + zl(e.off) + " to " + dateLabel(e.e, e.offE) + ", " + clock(e.e, e.offE) + " " + zl(e.offE);
  }

  var EV = (window.SCHEDULE || []).map(function (x, i) {
    return { i: i, title: x.title, cat: x.cat || "life", note: x.note || "", url: x.url || "", allDay: !!x.allDay,
      s: Date.parse(x.start), e: Date.parse(x.end), off: offOf(x.start), offE: offOf(x.end), key: x.start.slice(0, 10) };
  });
  var keys = EV.map(function (e) { return e.key; }).sort();
  var FIRST = "2026-12-12", LAST = "2027-01-31";
  if (keys.length) { FIRST = keys[0] < FIRST ? FIRST : keys[0]; }

  function todayKey() {
    var now = Date.now() - 4 * 36e5; // a day runs until 4 AM
    var et = keyOf(now - 300 * 6e4);
    return dayOff(et) === -300 ? et : keyOf(now - 480 * 6e4);
  }
  function weekStart(key) {
    var dow = new Date(key + "T00:00:00Z").getUTCDay();
    return addDays(key, -((dow + 6) % 7));
  }
  function clampKey(k) { return k < FIRST ? FIRST : k > LAST ? LAST : k; }

  var phone = window.matchMedia("(max-width: 700px)");
  var hashKey = /^#(\d{4}-\d\d-\d\d)$/.exec(location.hash);
  var state = { view: phone.matches ? "day" : "week", anchor: clampKey(hashKey ? hashKey[1] : todayKey()) };
  var firstPaint = true;

  function visibleKeys() {
    if (state.view === "day") return [state.anchor];
    // Rolling week: the anchor day and the six after it, so "Today" always opens on today
    var ws = state.anchor < FIRST ? FIRST : state.anchor > addDays(LAST, -6) ? addDays(LAST, -6) : state.anchor, out = [];
    for (var i = 0; i < 7; i++) out.push(addDays(ws, i));
    return out;
  }

  function layoutColumn(key) {
    var m = midnight(key), ws = m + START_H * 36e5, we = m + END_H * 36e5;
    var segs = EV.filter(function (e) { return !e.allDay && e.e > e.s && e.e > ws && e.s < we; }).map(function (e) {
      return { ev: e, a: Math.max(e.s, ws), b: Math.min(e.e, we), clipTop: e.s < ws, clipBot: e.e > we };
    }).sort(function (x, y) { return x.a - y.a || (y.b - y.a) - (x.b - x.a); });
    // Bundle runs of short back-to-back blocks (under an hour each) into one 1 to 2 hour block.
    var H = 36e5, merged = [], run = [];
    function endRun() {
      if (run.length > 1) merged.push({ ev: run[0].ev, group: run.slice(), a: run[0].a, b: run[run.length - 1].b, clipTop: run[0].clipTop, clipBot: run[run.length - 1].clipBot });
      else if (run.length) merged.push(run[0]);
      run = [];
    }
    segs.forEach(function (sg) {
      var short = sg.b - sg.a < H && !sg.clipTop;
      if (!short) { endRun(); merged.push(sg); return; }
      if (run.length) {
        var last = run[run.length - 1], span = run[run.length - 1].b - run[0].a;
        var touches = sg.a >= last.b && sg.a - last.b <= 10 * 6e4;
        if (!touches || span >= H || sg.b - run[0].a > 2 * H) endRun();
      }
      run.push(sg);
    });
    endRun();
    segs = merged;
    // Overlap-safe lanes: within each cluster of touching blocks, give each block the first free lane.
    var cluster = [], clusterEnd = -Infinity, out = [];
    function flush() {
      var lanes = [];
      cluster.forEach(function (s) {
        var l = 0;
        while (lanes[l] !== undefined && lanes[l] > s.a) l++;
        lanes[l] = s.b; s.lane = l;
      });
      cluster.forEach(function (s) { s.lanes = lanes.length; out.push(s); });
      cluster = [];
    }
    segs.forEach(function (s) {
      if (cluster.length && s.a >= clusterEnd) flush();
      cluster.push(s);
      clusterEnd = cluster.length === 1 ? s.b : Math.max(clusterEnd, s.b);
    });
    if (cluster.length) flush();
    return { segs: out, ws: ws, we: we };
  }

  // Check-off state lives in the private daily record (window.DL, localStorage only)
  var DLX = window.DL;
  function stateOf(i) {
    if (!DLX) return { s: "", n: "" };
    var ref = DLX.blockIdOf(i);
    return ref ? DLX.blockState(ref.day, ref.id) : { s: "", n: "" };
  }
  function setState(i, st, note) {
    var ref = DLX && DLX.blockIdOf(i);
    if (ref) DLX.setBlock(ref.day, ref.id, st, note);
  }
  var CK = { "": "Not checked", done: "Done", skipped: "Skipped" };

  function block(s, ws) {
    if (s.group) return groupBlock(s, ws);
    var e = s.ev, hrs = 36e5;
    var top = (s.a - ws) / hrs, h = (s.b - s.a) / hrs;
    var mins = (s.b - s.a) / 6e4;
    var st = stateOf(e.i).s;
    var cls = "ev c-" + e.cat + (mins < 40 ? " ev-short" : "") + (mins < 22 ? " ev-tiny" : "") + (s.clipTop ? " clip-top" : "") + (s.clipBot ? " clip-bot" : "") +
      (st ? " is-" + st : "");
    var w = 100 / s.lanes;
    var pos = "top:calc(" + top + " * var(--hh));";
    var ck = DLX && !s.clipTop ? '<button type="button" class="ev-ck' + (st ? " is-" + st : "") + (mins < 22 ? " ev-ck-tiny" : "") + '" data-ck="' + e.i + '" style="' + pos +
      "left:calc(" + ((s.lane + 1) * w) + '% - 27px)" aria-label="' + esc(e.title) + ": " + CK[st] + '. Tap to change." title="' + CK[st] + '">' +
      (st === "done" ? "&#10003;" : st === "skipped" ? "&#8211;" : "") + "</button>" : "";
    return '<button type="button" class="' + cls + '" data-i="' + e.i + '" style="' + pos + "height:calc(" + h + ' * var(--hh) - 2px);left:' + (s.lane * w) + "%;width:calc(" + w + '% - 3px)">' +
      '<span class="ev-t">' + esc(e.title) + '</span><span class="ev-time">' + esc(range(e)) + "</span></button>" + ck;
  }

  function groupBlock(s, ws) {
    var hrs = 36e5, top = (s.a - ws) / hrs, h = (s.b - s.a) / hrs, w = 100 / s.lanes;
    var rows = s.group.map(function (g) {
      var e = g.ev, st = stateOf(e.i).s;
      var ck = DLX ? '<button type="button" class="evg-ck' + (st ? " is-" + st : "") + '" data-ck="' + e.i + '" aria-label="' + esc(e.title) + ": " + CK[st] + '. Tap to change.">' +
        (st === "done" ? "&#10003;" : st === "skipped" ? "&#8211;" : "") + "</button>" : "";
      return '<div class="evg-row c-' + e.cat + (st ? " is-" + st : "") + '">' + ck + '<button type="button" class="evg-t" data-i="' + e.i + '">' + esc(e.title) + '<span class="ev-time">' + esc(clock(e.s, e.off)) + "</span></button></div>";
    }).join("");
    return '<div class="ev evg c-' + s.ev.cat + '" style="top:calc(' + top + " * var(--hh));height:calc(" + h + ' * var(--hh) - 2px);left:' + (s.lane * w) + "%;width:calc(" + w + '% - 3px)">' + rows + "</div>";
  }

  function reviewKey() {
    if (state.view === "day") return state.anchor;
    var t = todayKey();
    return t >= FIRST && t <= LAST ? t : state.anchor;
  }
  function reviewPanel() {
    if (!DLX) return "";
    var k = reviewKey(), pr = DLX.dayProgress(k), r = DLX.day(k);
    var open = DLX.blocksFor(k).filter(function (b) { return !b.sleep && (r.b[b.id] || {}).s !== "done"; });
    var streaks = DLX.STREAK_TYPES.map(function (t) {
      var n = DLX.streak(t[0]);
      return '<li><b>' + n + "</b><span>" + esc(t[1]) + "</span></li>";
    }).join("");
    return '<section class="tk-card cal-review" aria-labelledby="rv-h"><div class="tk-head"><h2 id="rv-h" class="tk-h2">Daily review, ' + esc(keyLabel(k, true)) + "</h2>" +
      '<a class="tk-link" href="goals.html">Goals</a></div>' +
      '<div class="rv-bar"><i style="width:' + pr.pct + '%"></i></div>' +
      '<p class="rv-sum"><b>' + pr.pct + " percent done.</b> " + pr.done + " of " + pr.planned + " planned blocks done" + (pr.skipped ? ", " + pr.skipped + " skipped" : "") + ". Tap the small box on any block to check it off.</p>" +
      (open.length ? '<details class="rv-open"><summary>Not done yet (' + open.length + ")</summary><ul>" + open.map(function (b) {
        var st = (r.b[b.id] || {}).s;
        return '<li><button type="button" class="rv-ck' + (st ? " is-" + st : "") + '" data-ck="' + b.i + '" aria-label="Check off ' + esc(b.title) + '">' + (st === "skipped" ? "&#8211;" : "") + "</button>" + esc(b.title) + (st === "skipped" ? ' <span class="tk-muted">skipped</span>' : "") + "</li>";
      }).join("") + "</ul></details>" : "") +
      '<div class="rv-fields" data-rv="' + k + '">' +
      '<label class="tk-field"><span>Wins</span><input type="text" data-f="wins" value="' + esc(r.rv.wins || "") + '" placeholder="What went well"></label>' +
      '<label class="tk-field"><span>Misses</span><input type="text" data-f="misses" value="' + esc(r.rv.misses || "") + '" placeholder="What slipped, and why"></label>' +
      '<label class="tk-field"><span>One line for tomorrow</span><input type="text" data-f="tomorrow" value="' + esc(r.rv.tomorrow || "") + '" placeholder="The one thing that matters most"></label></div>' +
      '<h3 class="tk-h3">Streaks (days in a row)</h3><ul class="tk-streaks">' + streaks + "</ul></section>";
  }

  function render() {
    var ks = visibleKeys(), today = todayKey();
    var label = state.view === "day" ? keyLabel(state.anchor, true)
      : keyLabel(ks[0]) + " to " + keyLabel(ks[6]);
    var hours = "";
    for (var h = START_H; h < END_H; h++) {
      var hh = h % 24, t = (hh % 12 || 12) + (hh < 12 ? " AM" : " PM");
      hours += '<span class="cal-hr" style="top:calc(' + (h - START_H) + ' * var(--hh))">' + (h === START_H ? "" : t) + "</span>";
    }
    var head = '<div class="cal-corner"></div>', allday = '<div class="cal-corner cal-ad-l">All day</div>', cols = "";
    var nowMs = Date.now();
    ks.forEach(function (k) {
      var d = new Date(k + "T00:00:00Z");
      var isToday = k === today;
      head += '<button type="button" class="cal-dh' + (isToday ? " is-today" : "") + '" data-day="' + k + '"><span class="cal-dow">' + DOW[d.getUTCDay()] + '</span><b>' + d.getUTCDate() + '</b><span class="cal-tz">' + zl(dayOff(k)) + "</span></button>";
      var chips = EV.filter(function (e) { return (e.allDay || e.s === e.e) && e.key === k; });
      allday += '<div class="cal-ad">' + chips.map(function (e) {
        return '<button type="button" class="chipev c-' + e.cat + '" data-i="' + e.i + '">' + (e.allDay ? "" : '<span class="chip-t">' + esc(clock(e.s, e.off)) + " " + zl(e.off) + "</span> ") + esc(e.title) + "</button>";
      }).join("") + "</div>";
      var L = layoutColumn(k);
      var now = "";
      if (nowMs >= L.ws && nowMs < L.we) now = '<div class="cal-now" style="top:calc(' + ((nowMs - L.ws) / 36e5) + ' * var(--hh))"></div>';
      cols += '<div class="cal-col' + (isToday ? " is-today" : "") + '" data-day="' + k + '">' + L.segs.map(function (s) { return block(s, L.ws); }).join("") + now + "</div>";
    });
    var inRange = ks[ks.length - 1] >= FIRST && ks[0] <= LAST;
    app.innerHTML =
      '<div class="cal-bar">' +
      '<div class="cal-nav"><button type="button" class="cbtn" data-go="-1" aria-label="Previous">&#8249;</button>' +
      '<button type="button" class="cbtn" data-go="today">Today</button>' +
      '<button type="button" class="cbtn" data-go="1" aria-label="Next">&#8250;</button></div>' +
      '<h2 class="cal-range" aria-live="polite">' + esc(label) + "</h2>" +
      '<div class="cal-views" role="group" aria-label="View"><button type="button" class="cbtn" data-view="week" aria-pressed="' + (state.view === "week") + '">Week</button>' +
      '<button type="button" class="cbtn" data-view="day" aria-pressed="' + (state.view === "day") + '">Day</button></div></div>' +
      '<ul class="cal-legend" aria-label="Colors">' + CATS.map(function (c) { return '<li class="c-' + c[0] + '"><i></i>' + esc(c[1]) + "</li>"; }).join("") + "</ul>" +
      (inRange ? "" : '<p class="empty">The plan covers Dec 12 to Jan 31.</p>') +
      '<div class="cal cal-' + state.view + '" style="--cols:' + ks.length + '">' +
      '<div class="cal-head">' + head + "</div>" +
      '<div class="cal-allrow">' + allday + "</div>" +
      '<div class="cal-body" id="cal-body"><div class="cal-gutter">' + hours + "</div>" + cols + "</div></div>" +
      reviewPanel() +
      '<p class="cal-foot">Each block shows its own time zone. Columns from Dec 18 to Jan 17 run on New York time (ET), the rest on Pacific time (PT). Swipe or use the arrows to move.</p>';
    if (firstPaint) {
      firstPaint = false;
      var nl = app.querySelector(".cal-now");
      if (nl && state.view === "day") {
        var y = nl.getBoundingClientRect().top + window.scrollY - window.innerHeight / 3;
        if (y > 0) window.scrollTo(0, y);
      }
    }
  }

  function go(step) {
    if (step === "today") state.anchor = clampKey(todayKey());
    else state.anchor = clampKey(addDays(state.anchor, step * (state.view === "day" ? 1 : 7)));
    history.replaceState(null, "", "#" + state.anchor);
    render();
  }

  function open(i) {
    var e = EV[i];
    dlg.innerHTML = '<form method="dialog" class="dlg-in c-' + e.cat + '">' +
      '<p class="dlg-cat"><i></i>' + esc(CATNAME[e.cat] || e.cat) + "</p>" +
      '<h2 id="cal-dlg-t">' + esc(e.title) + "</h2>" +
      '<p class="dlg-when">' + esc(longRange(e)) + "</p>" +
      (e.note ? '<p class="dlg-note">' + esc(e.note) + "</p>" : "") +
      (e.url ? '<p><a class="pill" href="' + esc(e.url) + '" target="_blank" rel="noopener">Open link</a></p>' : "") +
      (DLX && !e.allDay && e.s !== e.e ? (function () {
        var st = stateOf(i);
        return '<div class="dlg-ck" role="group" aria-label="Status">' + ["done", "skipped", ""].map(function (v) {
          return '<button type="button" class="cbtn" data-st="' + v + '" aria-pressed="' + (st.s === v) + '">' + (v === "" ? "Clear" : CK[v]) + "</button>";
        }).join("") + "</div>" +
          '<label class="tk-field dlg-noteinp"><span>Note (optional)</span><input type="text" maxlength="140" data-note="' + i + '" value="' + esc(st.n || "") + '"></label>';
      })() : "") +
      '<button class="cbtn dlg-x" value="close" aria-label="Close">Close</button></form>';
    dlg.setAttribute("data-open-i", i);
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
  }
  dlg.addEventListener("click", function (ev) {
    if (ev.target === dlg) { dlg.close(); return; }
    var b = ev.target.closest("[data-st]");
    if (b) {
      var i = +dlg.getAttribute("data-open-i");
      setState(i, b.getAttribute("data-st"));
      dlg.querySelectorAll("[data-st]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); });
      render();
    }
  });
  dlg.addEventListener("input", function (ev) {
    var t = ev.target;
    if (t.hasAttribute("data-note")) setState(+t.getAttribute("data-note"), undefined, t.value);
  });
  dlg.addEventListener("close", function () { render(); });
  app.addEventListener("input", function (ev) {
    var t = ev.target, wrap = t.closest("[data-rv]");
    if (!wrap || !DLX) return;
    var k = wrap.getAttribute("data-rv"), r = DLX.day(k);
    r.rv[t.getAttribute("data-f")] = t.value;
    DLX.saveDay(k, r);
  });

  app.addEventListener("click", function (ev) {
    var c = ev.target.closest("[data-ck]");
    if (c) {
      var ci = +c.getAttribute("data-ck"), cur = stateOf(ci).s;
      setState(ci, cur === "" ? "done" : cur === "done" ? "skipped" : "");
      var y = window.scrollY, openRv = app.querySelector(".rv-open[open]");
      render();
      if (openRv) { var o = app.querySelector(".rv-open"); if (o) o.open = true; }
      window.scrollTo(0, y);
      return;
    }
    var t = ev.target.closest("[data-go],[data-view],[data-i],[data-day]");
    if (!t) return;
    if (t.hasAttribute("data-go")) { var g = t.getAttribute("data-go"); go(g === "today" ? g : +g); }
    else if (t.hasAttribute("data-view")) { state.view = t.getAttribute("data-view"); render(); }
    else if (t.hasAttribute("data-i")) open(+t.getAttribute("data-i"));
    else if (t.classList.contains("cal-dh") && state.view === "week") { state.anchor = t.getAttribute("data-day"); state.view = "day"; render(); }
  });

  // Swipe left or right on the grid to move a day (or a week)
  var sx = null, sy = 0;
  app.addEventListener("touchstart", function (ev) {
    if (!ev.target.closest(".cal")) return;
    sx = ev.touches[0].clientX; sy = ev.touches[0].clientY;
  }, { passive: true });
  app.addEventListener("touchend", function (ev) {
    if (sx === null) return;
    var dx = ev.changedTouches[0].clientX - sx, dy = ev.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
  }, { passive: true });
  document.addEventListener("keydown", function (ev) {
    if (dlg.open || /input|textarea|select/i.test(ev.target.tagName)) return;
    if (ev.key === "ArrowLeft") go(-1);
    else if (ev.key === "ArrowRight") go(1);
  });
  phone.addEventListener("change", function () { state.view = phone.matches ? "day" : "week"; render(); });

  if (window.SCHEDULE_STAMP) {
    var sd = new Date(window.SCHEDULE_STAMP.replace(" ", "T"));
    document.getElementById("synced").textContent = "Planned " + (isNaN(sd) ? window.SCHEDULE_STAMP : sd.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })) +
      " from your calendar, bCourses and email. Tap any block for details.";
  }
  render();
  // Keep the red now-line moving; redraw fully only when the day rolls over.
  var lastToday = todayKey();
  setInterval(function () {
    if (todayKey() !== lastToday) { lastToday = todayKey(); if (!dlg.open) render(); return; }
    app.querySelectorAll(".cal-col").forEach(function (col) {
      var L = midnight(col.getAttribute("data-day")), ws = L + START_H * 36e5, we = L + END_H * 36e5, n = Date.now();
      var line = col.querySelector(".cal-now");
      if (n >= ws && n < we) {
        if (!line) { line = document.createElement("div"); line.className = "cal-now"; col.appendChild(line); }
        line.style.top = "calc(" + ((n - ws) / 36e5) + " * var(--hh))";
      } else if (line) line.remove();
    });
  }, 60000);
})();
