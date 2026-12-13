// ECON 2 final v2: small helpers only.
(function () {
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var page = location.pathname.split("/").pop() || "index.html";

  // highlight current nav link
  document.querySelectorAll(".bar nav a").forEach(function (a) {
    if (a.getAttribute("href") === page) a.classList.add("on");
  });

  // multiple choice: <ol class="ch" data-correct="3"> with <li><label><input type="radio">...</label></li>
  document.querySelectorAll("ol.ch[data-correct]").forEach(function (ol, qi) {
    var right = parseInt(ol.getAttribute("data-correct"), 10);
    ol.querySelectorAll("input[type=radio]").forEach(function (inp, i) {
      inp.name = "mc-" + qi;
      inp.addEventListener("change", function () {
        ol.querySelectorAll("label").forEach(function (l) { l.classList.remove("right", "wrong"); });
        var lab = inp.closest("label");
        lab.classList.add(i + 1 === right ? "right" : "wrong");
        if (i + 1 !== right) ol.querySelectorAll("label")[right - 1].classList.add("right");
        var q = ol.closest(".q"); var d = q && q.querySelector("details.ans"); if (d) d.open = true;
      });
    });
  });

  // every answer you pick or type is saved in this browser and comes back when you return
  var radios = Array.prototype.slice.call(document.querySelectorAll("input[type=radio]"));
  var groups = {};
  radios.forEach(function (r, i) {
    var g = r.closest("ol") || r.parentNode; var gi = Array.prototype.indexOf.call(document.querySelectorAll("ol"), g);
    var k = "e2f-" + page + "-pick-" + (gi >= 0 ? gi : "x" + i);
    (groups[k] = groups[k] || []).push(r);
  });
  Object.keys(groups).forEach(function (k) {
    var list = groups[k], v = store(k);
    if (v !== null && v !== "" && list[+v]) { list[+v].checked = true; list[+v].dispatchEvent(new Event("change")); }
    list.forEach(function (r, i) { r.addEventListener("change", function () { if (r.checked) { store(k, String(i)); stamp(); } }); });
  });
  function stamp() { store("e2f-" + page + "-saved", new Date().toISOString()); note(); }
  var boxes = document.querySelectorAll("textarea, input[type=radio]");
  if (boxes.length) {
    var bar = document.createElement("div"); bar.className = "save-bar";
    bar.innerHTML = '<span class="save-note"></span> <button type="button" class="btn save-clear">Clear my answers on this page</button>';
    var host = document.querySelector("main") || document.body; host.insertBefore(bar, host.firstChild);
    bar.querySelector(".save-clear").addEventListener("click", function () {
      if (!confirm("Erase every answer you saved on this page?")) return;
      try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("e2f-" + page + "-") === 0) localStorage.removeItem(k); }); } catch (e) {}
      location.reload();
    });
    document.querySelectorAll(".q textarea").forEach(function (t) { t.addEventListener("input", stamp); });
    note();
  }
  function note() {
    var n = document.querySelector(".save-note"); if (!n) return;
    var t = store("e2f-" + page + "-saved");
    n.textContent = t ? "Your answers save automatically on this device. Last saved " + new Date(t).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + "." : "Your answers save automatically on this device.";
  }

  // answer boxes keep what you typed
  document.querySelectorAll(".q textarea").forEach(function (t, i) {
    var k = "e2f-" + page + "-" + i; var v = store(k); if (v) t.value = v;
    t.addEventListener("input", function () { store(k, t.value); });
  });

  // show / hide all answers
  var all = document.getElementById("toggle-all");
  if (all) all.addEventListener("click", function () {
    var open = all.dataset.open !== "1";
    document.querySelectorAll("details.ans").forEach(function (d) { d.open = open; });
    all.dataset.open = open ? "1" : ""; all.textContent = open ? "Hide all answers" : "Show all answers";
  });
})();
