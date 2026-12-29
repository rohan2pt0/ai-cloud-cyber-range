/* What a tap does, without inline code (owner's yes, 2026-12-29; queue csp-lifeos-handlers). A button carries data-onclick="gmThing('a',2)" as plain text. One listener reads
   it and calls the app's own function with those plain values, so the page's policy can refuse every inline script and an injected one never runs. The reader knows
   calls and a few safe reads, nothing else: what it cannot read whole does nothing at all, and the browser's own functions (eval, fetch, open) are refused. */
(function () {
  "use strict";
  if (window.SXDo) return;
  var TYPES = ["click", "change", "input", "keydown", "toggle", "focus"];
  var STR = /^'((?:[^'\\\n]|\\.)*)'/, NUM = /^[+-]?\d+(?:\.\d+)?(?:e[+-]?\d+)?(?![\w$.])/i, NAME = /^(?:window\.)?([A-Za-z_$][\w$]*)\s*\(/;
  var READ = [   // the only things a value can be read from: the control itself, and a named field
    [/^\+this\.value(?![\w$.(])/, function (el) { return +el.value; }], [/^this\.value(?![\w$.(])/, function (el) { return el.value; }],
    [/^this\.checked(?![\w$.(])/, function (el) { return el.checked; }], [/^this\.open(?![\w$.(])/, function (el) { return el.open; }],
    [/^\+this\.getAttribute\('([\w-]+)'\)/, function (el, m) { return +el.getAttribute(m[1]); }], [/^this\.getAttribute\('([\w-]+)'\)/, function (el, m) { return el.getAttribute(m[1]); }],
    [/^document\.getElementById\('([^'\\]+)'\)\.value(?![\w$.(])/, function (el, m) { return document.getElementById(m[1]).value; }],
    [/^this(?![\w$.(])/, function (el) { return el; }], [/^event(?![\w$.(])/, function (el, m, ev) { return ev; }],
    [/^true(?![\w$.(])/, function () { return true; }], [/^false(?![\w$.(])/, function () { return false; }], [/^null(?![\w$.(])/, function () { return null; }]
  ];
  function unq(s) { return s.replace(/\\(?:x([0-9a-f]{2})|u([0-9a-f]{4})|(.))/gi, function (m, x, u, c) { return x || u ? String.fromCharCode(parseInt(x || u, 16)) : c === "n" ? "\n" : c === "t" ? "\t" : c; }); }
  // text -> a list of steps, or null when any part of it is not one of the known shapes
  function parse(code) {
    var s = String(code == null ? "" : code).trim(), out = [], m, i;
    if (!s || s.length > 4000) return null;
    while (s) {
      if ((m = /^return false\s*(?:;|$)/.exec(s))) { out.push({ stop: 1 }); s = s.slice(m[0].length).trim(); continue; }
      if ((m = /^event\.(preventDefault|stopPropagation)\(\)\s*(?:;|$)/.exec(s))) { out.push({ ev: m[1] }); s = s.slice(m[0].length).trim(); continue; }
      m = NAME.exec(s); if (!m) return null;
      var step = { fn: m[1], args: [] }; s = s.slice(m[0].length).trim();
      while (s[0] !== ")") {
        if (step.args.length) { if (s[0] !== ",") return null; s = s.slice(1).trim(); }
        if ((m = STR.exec(s))) step.args.push([null, unq(m[1])]); else if ((m = NUM.exec(s))) step.args.push([null, +m[0]]);
        else { for (i = 0, m = null; i < READ.length && !m; i++) if ((m = READ[i][0].exec(s))) step.args.push([READ[i][1], m]); if (!m) return null; }
        s = s.slice(m[0].length).trim(); if (!s) return null;
      }
      s = s.slice(1).trim(); if (s && s[0] !== ";") return null; s = s.slice(1).trim(); out.push(step);
    }
    return out;
  }
  // Only the app's own functions: every name the browser came with was there before the app and is refused for good (eval, fetch, open, setTimeout, Function).
  var BORN = Object.create(null); for (var o = window; o; o = Object.getPrototypeOf(o)) Object.getOwnPropertyNames(o).forEach(function (n) { BORN[n] = 1; });
  function own(name) { var f = !BORN[name] && Object.prototype.hasOwnProperty.call(window, name) && window[name]; return typeof f === "function" ? f : null; }
  function check(code) { var p = parse(code); return !!p && p.every(function (x) { return !x.fn || !!own(x.fn); }); }
  function run(code, el, ev) {
    var p = parse(code); if (!p || !p.every(function (x) { return !x.fn || !!own(x.fn); })) { if (window.console) console.warn("SXDo: not run", String(code).slice(0, 80)); return false; }
    if (el) keep();
    p.forEach(function (x) { if (x.stop) { if (ev) ev.preventDefault(); } else if (x.ev) { if (ev) ev[x.ev](); } else own(x.fn).apply(window, x.args.map(function (a) { return a[0] ? a[0](el, a[1], ev) : a[1]; })); });
    return true;
  }
  function one(el, ev) {
    if (ev.currentTarget !== el) try { Object.defineProperty(ev, "currentTarget", { value: el, configurable: true }); } catch (e) { /* the target is still there */ }   // as a handler on the control itself would see it
    var c = el.getAttribute && el.getAttribute("data-on" + ev.type); if (c) run(c, el, ev);
    if (ev.type === "click" && ev.target === el && (c = el.getAttribute && el.getAttribute("data-onself"))) run(c, el, ev);   // a tap on the dim part around a sheet, not on the sheet
    if (ev.type === "keydown" && el.getAttribute) {   // data-onpress: Enter or Space on something that acts as a button; data-onenter: Enter alone
      if ((ev.key === "Enter" || ev.key === " ") && (c = el.getAttribute("data-onpress"))) { ev.preventDefault(); run(c, el, ev); }
      if (ev.key === "Enter" && (c = el.getAttribute("data-onenter"))) run(c, el, ev);
    }
  }
  // One press may redraw the row, and a second press already on its way then lands on the control that was redrawn away: it no longer reaches the page, so it is heard on the
  // control itself, as a handler written on it would be. Set just before an action runs, once for each control on the page.
  var KEPT = new WeakSet(), SEL = TYPES.map(function (t) { return "[data-on" + t + "]"; }).join(",") + ",[data-onpress],[data-onenter]";
  function away(ev) { if (!this.isConnected) one(this, ev); }
  function keep() { Array.prototype.forEach.call(document.querySelectorAll(SEL), function (el) { if (KEPT.has(el)) return; KEPT.add(el); TYPES.forEach(function (t) { el.addEventListener(t, away); }); }); }
  TYPES.forEach(function (t) {
    document.addEventListener(t, function (ev) { if (!ev.bubbles && ev.target && ev.target.nodeType === 1) one(ev.target, ev); }, true);   // toggle and focus do not travel up: heard on the way down
    document.addEventListener(t, function (ev) {
      var path = ev.composedPath ? ev.composedPath() : [ev.target]; for (var i = 0; i < path.length && path[i] !== document; i++) { if (path[i].nodeType === 1) one(path[i], ev); if (ev.cancelBubble) break; }
    });
  });
  window.SXDo = { parse: parse, check: check, run: run };
})();
