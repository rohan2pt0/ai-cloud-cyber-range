/* The diagram program (Mermaid, about 1 MB) used to come with every page and hold it back for five seconds on a slow phone, though two pages have
   diagrams (measured 2026-12-27). The theme asks this small stand-in instead; the first diagram that is drawn brings the real one, from this same site. */
(function () {
  "use strict";
  var base = document.currentScript.src.replace(/[^/]*$/, ""), real = null, setup = null;
  function bring() {
    return real || (real = new Promise(function (ok, no) {
      var s = document.createElement("script"); s.src = base + "mermaid-11.17.2.min.js"; s.onerror = no;
      delete window.mermaid; s.onload = function () { var m = window.mermaid; if (setup) m.initialize(setup); ok(m); }; document.head.appendChild(s);
    }));
  }
  window.mermaid = { initialize: function (c) { setup = c; }, render: function (id, text, box) { return bring().then(function (m) { return m.render(id, text, box); }); } };
  function name() { var d = document.querySelector(".md-search[role=dialog]"); if (d && !d.hasAttribute("aria-label")) d.setAttribute("aria-label", "Search"); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", name); else name();
})();
