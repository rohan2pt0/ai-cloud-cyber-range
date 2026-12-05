// test280: the iPad fixes (owner 2026-12-05: "why does the flag position change by itself on my iPad"). WebKit (Safari and every
// iPad browser) paints a canvas inside a scaled SVG at the wrong offset, so the cloth overlay is skipped there and the exactly
// placed SVG flag shows; a young age no longer reads "Infinity%" net worth; the mountain is not capped at a phone width.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const UA = {
  ipad: "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  ipadDesktop: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15",
  chromeIos: "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Mobile/15E148 Safari/604.1",
  android: "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36"
};
const mm = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
function load(ua, prof) {
  return new JSDOM(html, { runScripts: "dangerously", url: "https://example.test/", pretendToBeVisual: true,
    beforeParse(w) { Object.defineProperty(w.navigator, "userAgent", { get: () => ua }); w.localStorage.setItem("sovP", JSON.stringify(prof || { name: "Test" })); w.localStorage.setItem("gm_simple", "false");
      w.localStorage.setItem("gm_mine_done", "true"); w.matchMedia = mm; w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
      w.fetch = () => Promise.reject(new Error("offline")); } });
}
setTimeout(() => {
  const seen = {};
  Object.keys(UA).forEach(k => { const d = load(UA[k]); const C = d.window.SXCloth; seen[k] = C && C.webkitFo ? C.webkitFo() : "missing"; d.window.close(); });
  ok("Safari on iPad skips the cloth overlay", seen.ipad === true, seen.ipad);
  ok("iPad in desktop mode skips it too", seen.ipadDesktop === true, seen.ipadDesktop);
  ok("Chrome on iPad (WebKit too) skips it", seen.chromeIos === true, seen.chromeIos);
  ok("Chrome on Android keeps the real cloth", seen.android === false, seen.android);
  ok("the mountain is not capped at a phone width", /class="gm-mtn"[^>]*max-width:560px/.test(html) || /gm-mtn" width="100%"[\s\S]{0,400}max-width:560px/.test(html));
  const d = load(UA.android, { name: "Young", dob: "2004-01-01", gross: 100000, net: 80000, exp: 40000, sav: 50000 });
  const w = d.window; w.renderAll();
  const b = w.document.body.cloneNode(true); b.querySelectorAll("script,style").forEach(s => s.remove());
  ok("a young age never reads Infinity%", !/Infinity%|NaN%/.test(b.textContent));
  w.close();
  console.log("test280 iPad fixes: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 1500);
