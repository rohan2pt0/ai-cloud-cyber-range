// test311: a hosted copy (the phone PWA on a static host) never shows a laptop-only link (owner 2026-12-09: the installed app
// opened a dead tab at hub.securax.localhost). On https://securax.pages.dev the hub and the Ask tab carry no *.localhost or
// :port link; a home address (hub.securax.localhost, localhost:8088) still gets its service links. Real pages, fake hosts.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL", n, d === undefined ? "" : ":: " + d); } };
const root = path.join(__dirname, '..');
const hub = fs.readFileSync(path.join(root, 'hub.html'), 'utf8'), idx = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const feats = fs.readFileSync(path.join(root, 'features.js'), 'utf8');
const mm = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
const hostedFetches = [];
function boot(html, url, ask) {
  return new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url,
    beforeParse(w) {
      try { w.eval(feats); } catch (e) {}
      w.matchMedia = mm; w.scrollTo = () => {}; w.confirm = () => false; w.alert = () => {};
      try { Object.defineProperty(w, "crypto", { value: require("crypto").webcrypto, configurable: true }); } catch (e) {}
      w.fetch = (u) => { (/\/\/securax\.pages\.dev/.test(url) ? hostedFetches : []).push(String(u)); return Promise.reject(new Error("offline")); };
      if (ask) { w.localStorage.setItem("sovP", JSON.stringify({ name: "Test" })); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true"); }
    } });
}
const hrefs = d => [...d.querySelectorAll("a[href]")].map(a => a.getAttribute("href"));
const BAD = /\.localhost|:\d{2,5}\//;
const hosted = boot(hub, "https://securax.pages.dev/app/hub.html");
const hostedApp = boot(idx, "https://securax.pages.dev/app/", true);
const home = boot(hub, "https://hub.securax.localhost/hub.html");
const plain = boot(hub, "http://localhost:8088/hub.html");
setTimeout(() => {
  const hh = hrefs(hosted.window.document);
  ok("hosted hub: no localhost or port link", !hh.some(h => BAD.test(h)), hh.filter(h => BAD.test(h)).join(" "));
  const w = hostedApp.window; w.curTab = "ask"; w.renderAll();
  const d = w.document, ah = hrefs(d);
  ok("hosted Ask tab rendered", !!d.getElementById("askQ") || /Connection/.test(d.body.textContent));
  ok("hosted Ask tab: no localhost or port link", !ah.some(h => BAD.test(h)), ah.filter(h => BAD.test(h)).join(" "));
  ok("hosted Ask tab: no Launch the estate block", !/Launch the estate/.test(d.getElementById("sections").innerHTML));
  ok("hosted: no request to a localhost address", !hostedFetches.some(u => /localhost/.test(u)), hostedFetches.filter(u => /localhost/.test(u)).join(" "));
  ok("a home https address still links Chat by name", hrefs(home.window.document).some(h => /^https:\/\/chat\.securax\.localhost/.test(h)), hrefs(home.window.document).join(" "));
  ok("localhost still links the Chat port", hrefs(plain.window.document).some(h => /:3000\//.test(h)), hrefs(plain.window.document).join(" "));
  console.log(F ? "test311: " + F + " FAILED" : "test311: " + P + " passed");
  process.exit(F ? 1 : 0);
}, 1500);
