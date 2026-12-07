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
