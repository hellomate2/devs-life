// Dev's Life bar. The build adds this script to every copied page.
// It renders inside a shadow root so the page's CSS and the bar's CSS never touch.
(function () {
  if (window.__devsLifeBar) return;
  window.__devsLifeBar = true;

  var me = document.currentScript;
  var site = (me && me.getAttribute("data-site")) || "";
  var base = "/devs-life/";
  if (me && me.src) {
    var m = me.src.match(/^(.*\/)assets\/bar\.js/);
    if (m) base = m[1].replace(/^https?:\/\/[^/]+/, "");
  }

  var css = [
    ":host{all:initial;display:block;position:relative;z-index:2147483000}",
    ".b{--bg:#1f1b16;--fg:#f5f0e6;--mut:#b9ae9f;--acc:#e3876a;--hov:rgba(245,240,230,.1);",
    "display:flex;align-items:center;gap:6px 14px;flex-wrap:wrap;min-height:40px;padding:4px 16px;box-sizing:border-box;",
    "background:var(--bg);color:var(--fg);font:500 13px/1.2 system-ui,-apple-system,'Segoe UI',sans-serif;-webkit-font-smoothing:antialiased}",
    "@media (prefers-color-scheme:dark){.b{--bg:#0e0c0a;--hov:rgba(245,240,230,.08)}}",
    ".id{display:flex;align-items:baseline;gap:8px;min-width:0;flex:1 1 auto}",
    ".brand{color:var(--fg);text-decoration:none;font:500 17px/1 'Newsreader',Georgia,serif;white-space:nowrap}",
    ".brand i{color:var(--acc)}",
    ".site{color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}",
    ".site:before{content:'/';margin-right:8px;opacity:.6}",
    "nav{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;max-width:100%}",
    "nav::-webkit-scrollbar{display:none}",
    "nav a{color:var(--mut);text-decoration:none;padding:6px 10px;border-radius:999px;white-space:nowrap}",
    "nav a:hover{color:var(--fg);background:var(--hov)}",
    "a:focus-visible{outline:2px solid var(--acc);outline-offset:2px}",
    "@media (max-width:640px){.b{padding:6px 12px 4px}nav{width:calc(100% + 16px);max-width:none;margin:0 -8px;justify-content:space-between}.id{flex-basis:100%}}",
    "@media (max-width:380px){nav a{padding:6px 6px;font-size:12.5px}}",
    "@media print{:host{display:none}}"
  ].join("");

  var links = [
    ["Home", ""], ["Classes", "#classes"], ["Banking", "#banking"],
    ["Assignments", "assignments.html"], ["Upcoming", "upcoming.html"], ["Calendar", "calendar.html"], ["Links", "links.html"]
  ];

  function mount() {
    if (document.querySelector("devs-life-bar")) return;
    var host = document.createElement("devs-life-bar");
    var root = host.attachShadow({ mode: "open" });
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
    root.innerHTML = "<style>" + css + "</style>" +
      '<div class="b" role="navigation" aria-label="Dev\'s Life">' +
      '<span class="id"><a class="brand" href="' + base + '">Dev\'s <i>Life</i></a>' +
      (site ? '<span class="site">' + esc(site) + "</span>" : "") + "</span>" +
      "<nav>" + links.map(function (l) { return '<a href="' + base + l[1] + '">' + l[0] + "</a>"; }).join("") + "</nav></div>";
    document.body.insertBefore(host, document.body.firstChild);
  }
  if (document.body) mount();
  else document.addEventListener("DOMContentLoaded", mount);
})();
