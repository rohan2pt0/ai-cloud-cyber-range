// test240: light on the phone (owner 2026-12-02). The big aura layers move by transform only (no animated colour filter),
// every aura animation pauses while the page scrolls, and the header blur is light. Reduced motion stops the drift.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const css = fs.readFileSync(path.join(__dirname, "..", "shared", "lux.css"), "utf8");
ok("the big glow layers drift by transform only", /\.sx-aura i,\.sx-aura-h i\{animation:sx-drift 14s ease-in-out infinite alternate!important\}/.test(css));
ok("aura animations hold still while scrolling", /html\.gm-scrolling \.sx-aura i[^{]*\{animation-play-state:paused!important\}/.test(css));
ok("the header blur is light", /header\{-webkit-backdrop-filter:blur\(8px\)!important;backdrop-filter:blur\(8px\)!important\}/.test(css));
ok("reduced motion stops the drift", /prefers-reduced-motion:reduce\)\{\.sx-aura i,\.sx-aura-h i\{animation:none!important\}/.test(css));
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline")); w.localStorage.setItem("gm_mine_done", "true"); } });
setTimeout(async () => {
  const w = dom.window, r = w.document.documentElement;
  w.dispatchEvent(new w.Event("scroll"));
  ok("scrolling marks the page", r.classList.contains("gm-scrolling"));
  await new Promise(x => setTimeout(x, 260));
  ok("160 ms after the scroll stops it moves again", !r.classList.contains("gm-scrolling"));
  console.log("test240 light on the phone: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 1500);
