/* SXFit: the studio's sense of place. One look at the device, and every film, picture and sound of ours takes the form that suits it, by
   itself (principle fits-by-itself). It reads only what any page may read, asks for no permission, stores and sends nothing.

     var f = SXFit();     { form: "tall" | "wide" | "square",  size: "phone" | "tablet" | "desk" | "tv",
                            quality: 1 light, 2 good, 3 full,  sound: "small" | "full",  still: true for less motion }
     SXFit.watch(fn)      calls fn(f) again when the screen turns, folds, or is resized
   A browser does not say whether headphones are in, so sound starts from the device's own speaker and one tap changes it. */
(function () {
  "use strict";
  function has(q) { try { return matchMedia(q).matches; } catch (e) { return false; } }
  function SXFit() {
    var w = innerWidth, h = innerHeight, n = navigator, a = w / h, low = Math.min(w, h), touch = has("(pointer: coarse)"), con = n.connection || {};
    var tv = /\b(SmartTV|SMART-TV|Tizen|Web0S|BRAVIA|GoogleTV|AFT[A-Z])/i.test(n.userAgent || "") || (w >= 1600 && has("(hover: none)") && !touch);
    var size = tv ? "tv" : touch && low < 600 ? "phone" : touch ? "tablet" : low < 500 && w < 600 ? "phone" : "desk";
    var weak = con.saveData || (n.deviceMemory && n.deviceMemory <= 2) || (n.hardwareConcurrency && n.hardwareConcurrency <= 2);
    return { form: a < .85 ? "tall" : a > 1.2 ? "wide" : "square", size: size, quality: weak || tv ? 1 : size === "desk" ? 3 : 2, sound: size === "phone" ? "small" : "full", still: has("(prefers-reduced-motion: reduce)") };
  }
  SXFit.watch = function (fn) { var t = 0, go = function () { clearTimeout(t); t = setTimeout(function () { fn(SXFit()); }, 120); }; addEventListener("resize", go); addEventListener("orientationchange", go); };
  window.SXFit = SXFit;
})();
