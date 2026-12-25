/* SecuRAX earned moments (principle masterpiece, owner 2026-12-25: "make such things a guiding principle"). The opening's gesture, small enough to
   live inside the apps: light, movement and the hand on ONE clock, with the opening's own heartbeat (two beats, 0.30 s apart).
     SXMoment.play("sunrise", card)   something done today: the sun rises inside the card, over its lower edge
     SXMoment.play("rainbow")         something hard and long is reached: a rainbow stands over the screen, then goes as rainbows do
   Rare on purpose: a kind shows at most once a day, because what plays everywhere means nothing anywhere. Silent (a person may be in a meeting),
   never in the way (it takes no touch and covers no word for long), only opacity and transform move, and it removes itself. Less motion,
   an automated browser or a hidden page: nothing is drawn, and play() says so with false. */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.SXMoment) return;
  var doc = document, BEAT = 300;
  // A rainbow as light makes it (Descartes; Bohren and Huffman): the primary bow 40.5 to 42.4 degrees from the point opposite the sun, violet inside and red
  // outside; the second at 50.4 to 53.5 degrees, fainter, its colours the other way round. Between them the sky is a little darker (Alexander's band).
  var BOW = [[40.5, "122,92,214", .5], [40.9, "74,120,235", .6], [41.2, "56,178,206", .62], [41.5, "86,196,110", .66], [41.8, "244,212,84", .72], [42.1, "245,150,64", .7], [42.4, "232,84,72", .62]];
  var SECOND = [[50.4, "232,84,72", .2], [51.2, "245,170,74", .22], [51.9, "120,200,120", .2], [52.7, "74,130,235", .18], [53.5, "122,92,214", .14]];
  var EDGE = 56;                                                                      // degrees at the edge of the drawn disc
  function bow() {
    var at = function (deg) { return (deg / EDGE * 100).toFixed(2) + "%"; }, s = ["transparent " + at(39.6)];
    BOW.forEach(function (b) { s.push("rgba(" + b[1] + "," + b[2] + ") " + at(b[0])); });
    s.push("rgba(20,28,60,.07) " + at(43.4), "rgba(20,28,60,.07) " + at(49.4));
    SECOND.forEach(function (b) { s.push("rgba(" + b[1] + "," + b[2] + ") " + at(b[0])); });
    return "radial-gradient(closest-side," + s.join(",") + ",transparent " + at(54.6) + ")";
  }
  function piece(layer, css) { var b = doc.createElement("i"); b.style.cssText = "position:absolute;display:block;pointer-events:none;opacity:0;will-change:transform,opacity;" + css; layer.appendChild(b); return b; }
  function calm() { return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) || doc.documentElement.classList.contains("gm-still"); }
  function today() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  var SCENES = {
    sunrise: function (layer) {
      var sun = piece(layer, "left:50%;bottom:0;width:min(96%,460px);aspect-ratio:1;margin-left:calc(min(96%,460px)/-2);margin-bottom:calc(min(96%,460px)/-2);border-radius:50%;background:radial-gradient(closest-side,rgba(255,250,236,.95) 0 6%,rgba(255,222,160,.55) 16%,rgba(255,178,104,.24) 42%,rgba(150,160,255,.10) 72%,transparent)");
      var ray = piece(layer, "left:0;right:0;bottom:0;height:3px;background:radial-gradient(closest-side,rgba(255,246,226,.95),rgba(255,206,140,.5) 45%,transparent)");
      return [[sun, [{ opacity: 0, transform: "translateY(34%) scale(.7)" }, { opacity: 1, transform: "translateY(12%) scale(1.04)", offset: .05 }, { opacity: .45, transform: "translateY(8%) scale(.97)", offset: .13 },
        { opacity: 1, transform: "translateY(4%) scale(1.1)", offset: .17 }, { opacity: .8, transform: "none", offset: .45 }, { opacity: 0, transform: "none" }], 2200],
        [ray, [{ opacity: 0, transform: "scaleX(.05)" }, { opacity: 1, transform: "scaleX(.6)", offset: .16 }, { opacity: .7, transform: "none", offset: .5 }, { opacity: 0, transform: "none" }], 2000]];
    },
    rainbow: function (layer) {
      // the bow stands over the upper half and fades into the air before the horizon, as a real one does
      var b = piece(layer, "left:50%;top:7vh;width:min(150vw,128vh);aspect-ratio:1;margin-left:calc(min(150vw,128vh)/-2);border-radius:50%;-webkit-mask-image:linear-gradient(#000 30%,transparent 50%);mask-image:linear-gradient(#000 30%,transparent 50%);background:" + bow());
      return [[b, [{ opacity: 0, transform: "scale(.965)" }, { opacity: .8, transform: "scale(.985)", offset: .2 }, { opacity: 1, transform: "none", offset: .42 }, { opacity: .95, transform: "none", offset: .66 }, { opacity: 0, transform: "none" }], 3800]];
    }
  };
  var busy = false;
  window.SXMoment = { kinds: Object.keys(SCENES), bow: bow, calm: calm,
    play: function (kind, el) {
      var scene = SCENES[kind], home = el || doc.body, key = "sx:moment:" + kind;
      if (!scene || busy || doc.hidden || !home || !home.animate || calm()) return false;
      if (navigator.webdriver && !window.__sxShowMoments) return false;
      try { if (localStorage.getItem(key) === today()) return false; localStorage.setItem(key, today()); } catch (e) {}
      busy = true;
      var layer = doc.createElement("div"); layer.className = "sx-moment"; layer.setAttribute("aria-hidden", "true");
      layer.style.cssText = "position:" + (el ? "absolute" : "fixed") + ";inset:0;overflow:hidden;pointer-events:none;border-radius:inherit;z-index:" + (el ? 1 : 9000);
      if (el && getComputedStyle(el).position === "static") el.style.position = "relative";
      home.appendChild(layer);
      var t0 = doc.timeline && doc.timeline.currentTime, long = 0;                      // one clock for every part
      scene(layer).forEach(function (p) { var a = p[0].animate(p[1], { duration: p[2], easing: "linear", fill: "both" }); if (t0 != null) a.startTime = t0; long = Math.max(long, p[2]); });
      setTimeout(function () { busy = false; if (layer.parentNode) layer.parentNode.removeChild(layer); }, long + 60);
      return true;
    },
    beat: [16, BEAT - 16, 34] };                                                       // the same two beats for the hand (navigator.vibrate)
})();
