// find_crawl: reads every screen the way a person would, so Find knows what is on it (owner, 2026-12-29: "APAAR" was on a screen and Find said
// "Nothing matched"). It opens the built app with the invented example family (shared/demo.js: nothing real, nothing sent), once in India and once
// elsewhere, walks every tab and keeps each line of plain text. Nobody writes keywords by hand, so a new screen can never be forgotten.
// `node tests/find_crawl.js` rewrites find-index.json (then `node build.js`, which puts it in find.js); tests/test_find_everything.js fails when it has gone stale.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
const ROOT = path.join(__dirname, "..");
const BLOCK = /^(DIV|P|LI|TD|TH|TR|SUMMARY|H[1-6]|BUTTON|A|LABEL|SECTION|DETAILS|UL|OL|TABLE|TBODY|DD|DT)$/;
const INVENTED = /\b(Maya|Arun|Tara)\b/;
function lines(root) {
  const out = [];
  (function walk(el) {
    let run = ""; const flush = () => { const t = run.replace(/\s+/g, " ").replace(/^[^A-Za-z0-9\u0900-\u097f(\u201c"]+/, "").trim(); if (t) out.push(t); run = ""; };
    const add = x => { run += (/[a-z.)]$/.test(run) && /^[A-Z]/.test(x) ? " \u00b7 " : "") + x; };
    for (const n of el.childNodes) {
      if (n.nodeType === 3) { add(n.nodeValue); continue; }
      if (n.nodeType !== 1 || /^(SCRIPT|STYLE|SVG|CANVAS|TEXTAREA|SELECT|INPUT)$/i.test(n.tagName)) continue;
      if (BLOCK.test(n.tagName) || n.querySelector("div,p,li,td,summary,button,label,details")) { flush(); walk(n); } else add(n.textContent);
    }
    flush();
  })(root);
  return out;
}
// A line earns its place when it is words, not a number, a date or the example family's own facts.
function keep(t) {
  if (t.length < 4 || t.length > 420 || INVENTED.test(t)) return false;
  const letters = (t.match(/[A-Za-z\u0900-\u097f]/g) || []).length, digits = (t.match(/\d/g) || []).length;
  return letters >= 4 && digits * 4 <= letters && !/[\u20b9$]\s?\d/.test(t) && !/\b20\d\d-/.test(t);
}
// The same fixed days every time, so the index is the same file on every machine; a line that changes with the day (a quote, a season) is not on both.
function crawl(zone, day) {
  return new Promise(res => {
    process.env.TZ = zone;
    const dom = new JSDOM(fs.readFileSync(path.join(ROOT, "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/?demo", virtualConsole: new VirtualConsole(),
      beforeParse(w) { const D = w.Date, off = new D(day).getTime() - D.now(); w.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } }; w.Math.random = () => 0.42; w.scrollTo = () => {}; w.alert = () => {}; w.confirm = () => false; w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); w.URL.createObjectURL = () => "blob:x"; } });
    setTimeout(() => {
      const w = dom.window, tabs = w.eval("TABS.map(function(t){return t[0]})"), out = {};
      for (const t of [...new Set([...tabs, "prop"])]) {
        try { w.goTab(t); } catch (e) { continue; }
        const s = w.document.getElementById("sections"); out[t] = [...new Set(lines(s).filter(keep))];
      }
      w.close(); res(out);
    }, 2500);
  });
}
async function build() {
  const [a, b, away] = [await crawl("Asia/Kolkata", "2026-06-10T10:00:00+05:30"), await crawl("Asia/Kolkata", "2026-12-17T18:00:00+05:30"), await crawl("Europe/London", "2026-06-10T10:00:00+01:00")], india = {}, out = {};
  for (const t of Object.keys(a)) { const later = new Set(b[t] || []); india[t] = a[t].filter(x => later.has(x)); }
  for (const t of Object.keys(india)) {
    const far = new Set(away[t] || []), near = new Set(india[t]);
    out[t] = { all: india[t].filter(x => far.has(x)), india: india[t].filter(x => !far.has(x)), away: (away[t] || []).filter(x => !near.has(x)) };
  }
  return out;
}
module.exports = { build, lines, keep };
if (require.main === module) build().then(o => {
  fs.writeFileSync(path.join(ROOT, "find-index.json"), JSON.stringify(o, null, 0).replace(/\],"/g, '],\n"') + "\n");
  for (const t of Object.keys(o)) console.log(t.padEnd(10), o[t].all.length, o[t].india.length, o[t].away.length); process.exit(0);
});
