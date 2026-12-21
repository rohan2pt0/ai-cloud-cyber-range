// test314: the Today screen's calm bars (owner 2026-12-10, phone screenshot). The Undo bar reads as a sentence for both kinds of
// label ("before ..." restore points and past-tense actions), is one quiet line with a text-only Undo and a 44 px Hide target;
// the "See the signs" notice uses the quiet link and a calm dot-and-word status; the vital tiles say months and name their base.
// Real pages, fake data.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL", n, d === undefined ? "" : ":: " + d); } };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const ops = fs.readFileSync(path.join(__dirname, '..', 'ops.js'), 'utf8');
const feats = fs.readFileSync(path.join(__dirname, '..', 'features.js'), 'utf8');
const mm = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
function boot(label, extra) {
  return new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
    beforeParse(w) {
      try { w.eval(feats); } catch (e) {}
      w.matchMedia = mm; w.scrollTo = () => {}; w.confirm = () => false; w.alert = () => {};
      w.fetch = () => Promise.reject(new Error("offline"));
      const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000, kids: [], ret: 60 };
      w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
      w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
      if (label) w.localStorage.setItem("gm_undo", JSON.stringify({ at: Date.now(), label, data: {} }));
      if (extra) extra(w);
    } });
}
const a = boot("before bringing your life from another phone"), b = boot("marked a ritual done"), c = boot("redo — marked a ritual done");
const st = boot(null, w => { w.localStorage.setItem("gm_life", JSON.stringify({ age: "36", sage: "33", inc: "23", nw: "12", ef: "0.3", fFixed: "110000", minc: "195000", fEF: "20000", fSip: "15000" })); });
setTimeout(() => {
  for (const [w, want, not] of [[a.window, "Restore point saved before bringing your life from another phone", "You just before"],
    [b.window, "You marked a ritual done", "You just"], [c.window, "Redone: marked a ritual done", "You just redo"]]) {
    w.curTab = "today"; w.renderAll();
    const d = w.document, ub = d.querySelector('[data-gm="gmUndo"]'), box = d.querySelector('[data-undo-bar]');
    ok("undo bar shown for " + want, !!ub && !!box);
    const t = box ? box.textContent.replace(/\s+/g, " ") : "";
    ok("sentence: " + want, t.indexOf(want) >= 0, t);
    ok("never '" + not + "'", t.indexOf(not) < 0, t);
    if (ub) {
      ok("Undo has no inline background fill", !/background:\s*(?!none)/.test(ub.getAttribute("style") || ""), ub.getAttribute("style"));
    }
    const x = d.querySelector('[data-gm="gmUndoDismiss"]');
    ok("x is labelled Hide", !!x && x.getAttribute("aria-label") === "Hide");
    ok("x is a 44 px target", !!x && /min-width:\s*44px/.test(x.getAttribute("style") || "") && /min-height:\s*44px/.test(x.getAttribute("style") || ""));
    ok("bar text 15 px or more", !!box && /font-size:\s*1[5-6]px/.test(box.innerHTML));
    ok("bar uses no amber fill", !!box && !/amberBg|var\(--amber\)/.test(box.outerHTML));
  }
  // 2. the signs notice
  { const i = ops.indexOf('class="road-col gm-sign-today"'), seg = ops.slice(i, i + 900);
    ok("signs notice: link keeps the quiet gm-inl class", /class="gm-inl gm-sign-link"/.test(seg));
    ok("signs notice: no loud pill", !/swBadge\("low"/.test(seg) && /statusHTML\(/.test(seg));
    ok("signs notice: text 15 px or more", /font-size:1[5-6]px/.test(seg.slice(0, 200)));
    ok("quiet link has a token colour and a 44 px target", /\.gm-sign-today \.gm-inl\{[^}]*color:var\(--sx-sel-solid\)[^}]*min-height:44px/.test(html));
  }
  // 3. the vital tiles
  { const w = st.window; w.curTab = "today"; w.renderAll();
    const d = w.document, tmp = d.createElement("div"); tmp.innerHTML = w.gmVitalsHTML();
    const tiles = [...tmp.firstChild.children], texts = tiles.map(t => t.textContent.replace(/\s+/g, " ").trim());
    ok("five tiles", tiles.length === 5, texts.join(" | "));
    ok("no tile shows a percent without its base in words", !texts.some(t => /\d\s*%/.test(t) && !/%.*of (income|take-home( plus EPF)?) saved/.test(t)), texts.join(" | "));
    const buf = texts.find(t => /Buffer|Runway/.test(t)) || "";
    ok("buffer tile says months", /month/.test(buf), buf);
    ok("no tile shows an 'Nm' unit", !texts.some(t => /\d(\.\d)?m\b/.test(t)), texts.join(" | "));
    ok("tiles carry no saturated status fill on Today", /#gmVitals\.gm-inline > div\.sx-state-low[^{]*\{[^}]*background:var\(--card\)/.test(html));
  }
  console.log(F ? "test314: " + F + " FAILED" : "test314: " + P + " passed");
  process.exit(F ? 1 : 0);
}, 1500);
