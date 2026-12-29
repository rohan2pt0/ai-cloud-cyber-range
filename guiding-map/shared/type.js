/* What a person types, understood on the device (owner 2026-12-29: borrow the best of every phone system). Two small pure readers, no AI, nothing sent:
   SXType.sum("18% of 45,000") does arithmetic, lakhs and crores, and everyday units, with its own parser: typed text is never run as code.
   SXType.when("renew passport next friday 5pm") finds a date by chrono (vendor/, MIT), and the commonest Marathi and Hindi words for days.
   It only ever offers what it understood; the person's tap decides. Held by tests/test_just_type.js. */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.SXType) return;
  var UNIT = {};
  function kind(k, list) { list.forEach(function (u) { u[0].split(" ").forEach(function (n) { UNIT[n] = { k: k, f: u[1], say: u[2] }; }); }); }
  kind("length", [["mm", 0.001, "mm"], ["cm", 0.01, "cm"], ["m metre metres meter meters", 1, "m"], ["km kms kilometre kilometres kilometer kilometers", 1000, "km"], ["in inch inches", 0.0254, "inches"], ["ft foot feet", 0.3048, "feet"], ["yd yard yards", 0.9144, "yards"], ["mile miles mi", 1609.344, "miles"]]);
  kind("weight", [["g gm gram grams", 1, "g"], ["kg kgs kilo kilos kilogram kilograms", 1000, "kg"], ["lb lbs pound pounds", 453.59237, "lb"], ["oz ounce ounces", 28.349523125, "oz"], ["tola tolas", 11.6638038, "tola"]]);
  kind("area", [["sqft", 0.09290304, "sq ft"], ["sqm", 1, "sq m"], ["acre acres", 4046.8564224, "acres"], ["hectare hectares ha", 10000, "hectares"], ["guntha gunthas", 101.17141056, "guntha"]]);
  kind("volume", [["ml", 0.001, "ml"], ["l litre litres liter liters", 1, "litres"], ["gallon gallons", 3.785411784, "US gallons"], ["cup cups", 0.24, "cups"]]);
  kind("time", [["minute minutes min mins", 60, "minutes"], ["hour hours hr hrs", 3600, "hours"], ["day days", 86400, "days"], ["week weeks", 604800, "weeks"]]);
  kind("temperature", [["c celsius", 0, "\u00b0C"], ["f fahrenheit", 0, "\u00b0F"]]);
  var BIG = { k: 1e3, thousand: 1e3, lakh: 1e5, lakhs: 1e5, lac: 1e5, million: 1e6, crore: 1e7, crores: 1e7, cr: 1e7, billion: 1e9 };

  function calc(s) {   // expression := term (+|- term)*, term := power (*|/ power)*, power := unary (^ power)?; "a + 18%" means 18% of a
    var toks = s.match(/\d+(?:\.\d+)?|\.\d+|[a-z]+|[-+*\/^()%]/g) || [], i = 0, ops = 0;
    if (toks.join("") !== s.replace(/\s+/g, "") || toks.length > 80) return null;
    function atom() {
      var t = toks[i++], v; if (t === "(") { v = expr(); if (v === null || toks[i++] !== ")") return null; }
      else if (t === "-") { v = atom(); return v === null ? null : { v: -v.v, p: v.p }; }
      else if (/^[\d.]/.test(t || "")) v = { v: +t, p: false }; else return null;
      while (BIG[toks[i]]) { v = { v: v.v * BIG[toks[i++]], p: false }; ops++; }
      if (toks[i] === "%") { i++; ops++; v = { v: v.v / 100, p: true }; if (toks[i] === "of") { i++; var w = term(); if (w === null) return null; return { v: v.v * w.v, p: false }; } }
      return v;
    }
    function power() { var a = atom(); if (a && toks[i] === "^") { i++; ops++; var b = power(); return b && { v: Math.pow(a.v, b.v), p: false }; } return a; }
    function term() { var a = power(); while (a && (toks[i] === "*" || toks[i] === "/")) { var o = toks[i++], b = power(); ops++; if (!b) return null; a = { v: o === "*" ? a.v * b.v : a.v / b.v, p: false }; } return a; }
    function expr() { var a = term(); while (a && (toks[i] === "+" || toks[i] === "-")) { var o = toks[i++], b = term(); ops++; if (!b) return null; var x = b.p && !a.p ? a.v * b.v : b.v; a = { v: o === "+" ? a.v + x : a.v - x, p: a.p && b.p }; } return a; }
    var r = expr(); return r && i === toks.length && ops && isFinite(r.v) ? r.v : null;
  }
  function show(n) { var a = Math.abs(n), d = a >= 1000 ? 2 : a >= 1 ? 4 : 6; return new Intl.NumberFormat(undefined, { maximumFractionDigits: d }).format(Math.abs(n) < 1e-12 ? 0 : n); }
  function tidy(q) { return String(q).toLowerCase().replace(/[\u20b9$\u20ac\u00a3=?]|\brs\.?(?=\s*\d)/g, " ").replace(/(\d),(?=\d)/g, "$1").replace(/[\u00d7]/g, "*").replace(/(\d)\s*x\s*(?=\d)/g, "$1*").replace(/\u00f7/g, "/").replace(/[\u2212\u2013]/g, "-").replace(/\bsq(?:uare)?\.?\s*(ft|feet|foot)\b/g, "sqft").replace(/\bsq(?:uare)?\.?\s*(m|metres?|meters?)\b/g, "sqm").replace(/\s+/g, " ").trim(); }
  function sum(q) {
    if (String(q).length > 120 || /\d{1,4}[-\/]\d{1,2}[-\/]\d{2,4}/.test(q) || /^\s*\+?[\d\s-]{7,}$/.test(q)) return null;   // a date or a phone number is not a sum
    var s = tidy(q), m = /^(.+?)\s*([a-z]+)(?:\s+(\d+(?:\.\d+)?)\s*([a-z]+)?)?\s+(?:in|to|into|as)\s+([a-z]+)$/.exec(s);
    if (m) {
      var a = UNIT[m[2]], b = UNIT[m[5]], n = /^-?[\d.]+$/.test(m[1]) ? +m[1] : calc(m[1]), c = m[3] ? UNIT[m[4] || (a && a.say === "feet" ? "in" : "")] : null;   // "5 ft 8 in cm": 5 feet 8 inches
      if (!a && !b) return null; if (!a || !b || a.k !== b.k || n === null || isNaN(n) || (m[3] && (!c || c.k !== a.k))) return null;
      var v = a.k === "temperature" ? (a.say === b.say ? n : b.say === "\u00b0F" ? n * 9 / 5 + 32 : (n - 32) * 5 / 9) : (n * a.f + (c ? +m[3] * c.f : 0)) / b.f;
      return { value: v, text: show(v) + " " + b.say };
    }
    m = /^(\d+(?:\.\d+)?)\s*(?:ft|feet|foot)\s*(\d+(?:\.\d+)?)\s*(?:in|to)\s*(?:in\s+|to\s+)?(cm|m)$/.exec(s);   // "5 ft 8 in cm"
    if (m) { var l = (+m[1] * 0.3048 + +m[2] * 0.0254) / UNIT[m[3]].f; return { value: l, text: show(l) + " " + UNIT[m[3]].say }; }
    var r = calc(s); return r === null ? null : { value: r, text: show(r) };
  }

  // Days in Marathi and Hindi, in either script. "Kal" is also yesterday in Hindi: a plan looks ahead, so it is tomorrow here, and shown before it is kept.
  var DAYS = [["\u0906\u091c|aaj", "today"], ["\u0909\u0926\u094d\u092f\u093e|udya|\u0915\u0932|kal", "tomorrow"], ["\u092a\u0930\u0935\u093e|parva|\u092a\u0930\u0938\u094b\u0902|parson", "in 2 days"],
    ["\u0938\u094b\u092e\u0935\u093e\u0930|somvar|somwar", "monday"], ["\u092e\u0902\u0917\u0933\u0935\u093e\u0930|\u092e\u0902\u0917\u0932\u0935\u093e\u0930|mangalvar|mangalwar", "tuesday"], ["\u092c\u0941\u0927\u0935\u093e\u0930|budhvar|budhwar", "wednesday"],
    ["\u0917\u0941\u0930\u0941\u0935\u093e\u0930|\u0917\u0941\u0930\u0942\u0935\u093e\u0930|guruvar|guruwar", "thursday"], ["\u0936\u0941\u0915\u094d\u0930\u0935\u093e\u0930|shukravar|shukrawar", "friday"], ["\u0936\u0928\u093f\u0935\u093e\u0930|shanivar|shaniwar", "saturday"], ["\u0930\u0935\u093f\u0935\u093e\u0930|ravivar|raviwar", "sunday"]]
    .map(function (x) { return [new RegExp("(^|[\\s,.])(?:" + x[0] + ")(?=$|[\\s,.])", "gi"), "$1" + x[1]]; });
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function when(text, now) {
    text = String(text || "").slice(0, 400); if (!window.SXChrono || !text.trim()) return null; now = now || new Date();
    DAYS.forEach(function (x) { text = text.replace(x[0], x[1]); });
    var us = false; try { us = /-US$/.test(navigator.language || ""); } catch (e) {}
    var hits = []; try { hits = window.SXChrono.parse(text, now, { forwardDate: true }, us); } catch (e) { return null; }
    var today = iso(now), h = hits.filter(function (r) {
      if (/^(now|second|may|march|sun|sat|mon|wed|fri)$/i.test(r.text.trim())) return false;   // everyday words that only look like a time
      if (/\b(second|minute|min|hour|hr)s?\b/i.test(r.text)) return false;   // "valid 10 minutes" is a code's life, not a plan
      var s = r.start; if (!s.isCertain("year") && s.isCertain("month") && s.date() - now > 300 * 864e5) return false;   // "paid on 12 Dec", said in late December, has been
      return (s.isCertain("day") || s.isCertain("weekday") || /\b(today|tomorrow|tonight|week|month|day|days|weeks|months|year|years)\b/i.test(r.text)) && iso(r.start.date()) >= today;
    })[0]; if (!h) return null;
    var d = h.start.date(), rest = (text.slice(0, h.index) + " " + text.slice(h.index + h.text.length)).replace(/\s+/g, " ").replace(/^(?:please\s+)?(?:remind me (?:to|about)|remember to|reminder:?)\s+/i, "").replace(/\s+(?:on|by|at|before|due|for)\s*$/i, "").replace(/^[\s,.:-]+|[\s,:-]+$/g, "");
    var time = h.start.isCertain("hour") ? ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2) : "";
    return { date: iso(d), time: time, rest: rest, read: h.text, say: d.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: d.getFullYear() === now.getFullYear() ? undefined : "numeric" }) + (time ? ", " + d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) : "") };
  }
  window.SXType = { sum: sum, when: when };
})();
