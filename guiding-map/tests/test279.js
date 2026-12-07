// test279: the System health panel tells the truth about OneDrive sync (owner 2026-12-05: "cross-device sync shows off
// even when I activated it on a laptop and iPad"). Before, it read only the estate way, so a OneDrive device read "off".
// Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const mm = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
function panel(seed) {
  const dom = new JSDOM(html, { runScripts: "dangerously", url: "https://example.test/", pretendToBeVisual: true,
    beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify({ name: "Test" })); w.localStorage.setItem("gm_simple", "false");
      w.localStorage.setItem("gm_mine_done", "true"); Object.keys(seed).forEach(k => w.localStorage.setItem(k, JSON.stringify(seed[k])));
      w.matchMedia = mm; w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
      w.fetch = () => Promise.reject(new Error("offline")); } });
  return dom;
}
const read = (dom) => { const w = dom.window; w.goTab("ops"); w.renderAll(); const b = w.document.body.cloneNode(true); b.querySelectorAll("script,style").forEach(s => s.remove()); return b.textContent; };
setTimeout(() => {
  const on = { gm_sync_od: { on: 1, since: "2026-12-01" }, gm_sync_odk: { k: "ZmFrZQ==", salt: "ZmFrZQ==" }, gm_ms_tok: { t: "fake", exp: 4102444800000 }, gm_sync_od_last: "2026-12-05 10:00" };
  let d = panel(on), t = read(d);
  ok("a OneDrive device reads synced", /Synced through OneDrive/.test(t), t.slice(0, 0));
  ok("a OneDrive device never reads off", !/Cross-device sync is off|Sync is off on this device/.test(t));
  d.window.close();
  d = panel({ gm_sync_od: on.gm_sync_od, gm_sync_odk: on.gm_sync_odk }); t = read(d);
  ok("a lapsed Microsoft sign-in reads paused, not off", /OneDrive sync is paused on this device/.test(t));
  d.window.close();
  d = panel({}); t = read(d);
  ok("a device that never joined says so and how to join", /Sync is off on this device/.test(t) && /Add another device/.test(t));
  d.window.close();
  console.log("test279 health reads OneDrive sync: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 1500);
