// test315: the Edge-on-Android install tip (owner 2026-12-10). Edge on Android only makes a home-screen shortcut, so Today says,
// once and quietly, "open this page in Chrome and tap Install app" - only in Edge on Android, only when not already installed,
// and Hide keeps it gone. Real pages, fake data.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL", n, d === undefined ? "" : ":: " + d); } };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const feats = fs.readFileSync(path.join(__dirname, '..', 'features.js'), 'utf8');
const EDGE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36 EdgA/130.0.0.0";
const CHROME = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
function boot(ua, standalone) {
  return new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/", userAgent: ua,
    beforeParse(w) {
      try { w.eval(feats); } catch (e) {}
      w.matchMedia = q => ({ matches: !!standalone && /standalone/.test(q), addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      Object.defineProperty(w.navigator, "userAgent", { value: ua, configurable: true });
      w.scrollTo = () => {}; w.confirm = () => false; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
      w.localStorage.setItem("sovP", JSON.stringify({ name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000, kids: [], ret: 60 }));
      w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
    } });
}
const edge = boot(EDGE, false), chrome = boot(CHROME, false), installed = boot(EDGE, true);
const tip = w => { w.curTab = "today"; w.renderAll(); return w.document.querySelector("[data-edge-tip]"); };
setTimeout(() => {
  const t = tip(edge.window);
  ok("Edge on Android shows the tip", !!t);
  ok("it says Chrome and Install app", !!t && /open this page in Chrome and tap Install app/.test(t.textContent), t && t.textContent);
  ok("tip text is 15 px or more, no filled button", !!t && /font-size:15px/.test(t.innerHTML) && !/background:(?!none)/.test(t.querySelector("button").getAttribute("style")));
  ok("Hide is a 44 px target", !!t && /min-height:44px/.test(t.querySelector("button").getAttribute("style")));
  ok("Chrome on Android: no tip", !tip(chrome.window));
  ok("installed (standalone) Edge: no tip", !tip(installed.window));
  const w = edge.window; w.document.querySelector('[data-gm="gmEdgeTipOff"]').click();
  ok("Hide removes it", !w.document.querySelector("[data-edge-tip]"));
  ok("and it stays gone after another render", !tip(w));
  ok("the dismissal is stored", w.localStorage.getItem("gm_edge_tip_off") === "true");
  console.log(F ? "test315: " + F + " FAILED" : "test315: " + P + " passed");
  process.exit(F ? 1 : 0);
}, 1500);
