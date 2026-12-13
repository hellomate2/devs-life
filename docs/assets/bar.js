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

  // Same three presets as the hub pages; the choice is shared through localStorage on this origin.
  var THEMES = {
    night: ["#11151c", "#e1e6ee", "#848ea0", "#86b3f7", "#262d39", "rgba(225,230,238,.08)"],
    paper: ["#ffffff", "#1b2029", "#626b7b", "#2b5fc4", "#d9dde4", "rgba(27,32,41,.06)"],
    ember: ["#16120e", "#eee5d8", "#978a77", "#eba45f", "#33291f", "rgba(238,229,216,.08)"]
  };
  var theme = "night";
  try { var saved = localStorage.getItem("devslife-theme"); if (THEMES[saved]) theme = saved; } catch (e) {}
  var T = THEMES[theme];

  var css = [
    ":host{all:initial;display:block;position:relative;z-index:2147483000}",
    ".b{--bg:" + T[0] + ";--fg:" + T[1] + ";--mut:" + T[2] + ";--acc:" + T[3] + ";--rule:" + T[4] + ";--hov:" + T[5] + ";",
    "display:flex;align-items:stretch;gap:0 22px;flex-wrap:wrap;min-height:42px;padding:0 16px;box-sizing:border-box;",
    "background:var(--bg);color:var(--fg);border-bottom:1px solid var(--rule);",
    "font:500 13px/1.2 'Schibsted Grotesk',system-ui,-apple-system,'Segoe UI',sans-serif;-webkit-font-smoothing:antialiased}",
    ".id{display:flex;align-items:center;gap:8px;min-width:0;flex:0 1 auto}",
    ".brand{color:var(--fg);text-decoration:none;font-weight:700;font-size:14.5px;white-space:nowrap}",
    ".brand i{font-style:normal;color:var(--acc);margin-left:.25em}",
    ".site{color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}",
    ".site:before{content:'/';margin-right:8px;opacity:.6}",
    "nav{display:flex;gap:2px;overflow-x:auto;scrollbar-width:none;flex:1 1 auto;min-width:0}",
    "nav::-webkit-scrollbar{display:none}",
    "nav a{display:flex;align-items:center;color:var(--mut);text-decoration:none;padding:0 9px;white-space:nowrap;border-bottom:2px solid transparent}",
    "nav a:hover{color:var(--fg);border-bottom-color:var(--acc)}",
    "a:focus-visible{outline:2px solid var(--acc);outline-offset:-2px}",
    "@media (max-width:640px){.b{padding:0 12px}.id{flex-basis:100%;height:34px}nav{height:34px;margin:0 -9px}}",
    "@media print{:host{display:none}}"
  ].join("");

  var links = [
    ["Home", ""], ["Calendar", "calendar.html"], ["Upcoming", "upcoming.html"],
    ["Assignments", "assignments.html"], ["Log", "tracker.html"], ["Links", "links.html"]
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
