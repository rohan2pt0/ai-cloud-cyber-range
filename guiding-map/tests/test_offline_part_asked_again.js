// test_offline_part_asked_again (2026-12-28): on a first open the browser once neither registered the offline worker nor refused it, and the app never asked
// again, so it did not open without a signal until the next visit. A silent ask now counts as a failed one, and a failed one is asked again. Fake timers.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), sleep = ms => new Promise(r => setTimeout(r, ms));
async function open(answer) {
  const asked = [], have = {}, w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://x.test/", virtualConsole: new VirtualConsole(), beforeParse(w) {
    const real = w.setTimeout.bind(w); w.setTimeout = (f, ms, ...a) => real(f, ms >= 1000 ? ms / 200 : ms, ...a);          // a minute passes in 100 ms
    const every = w.setInterval.bind(w); w.setInterval = (f, ms, ...a) => every(f, ms === 60000 ? 100 : ms, ...a);
    w.fetch = u => /build\.json/.test(String(u)) ? Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ commit: "abc", label: "x" }) }) : Promise.reject(new Error("offline"));
    Object.defineProperty(w.navigator, "serviceWorker", { configurable: true, value: { controller: null, ready: new Promise(() => {}), addEventListener() {}, getRegistration: () => Promise.resolve(have.r), register: u => { asked.push(String(u)); const a = answer(asked.length); a.then(r => { have.r = r; }, () => {}); return a; } } });
  } }).window;
  await sleep(1500); return { asked, why: w.gmSwWhy, close: () => w.close() };
}
(async () => {
  const reg = { update() {} }, [silent, refused, good] = await Promise.all([open(n => n < 2 ? new Promise(() => {}) : Promise.resolve(reg)), open(n => n < 7 ? Promise.reject(new Error("network changed")) : Promise.resolve(reg)), open(() => Promise.resolve(reg))]);
  ok("an ask that never answers is asked again", silent.asked.length === 2 && silent.why === "", silent.asked.length + " " + silent.why);
  ok("it does not give up after half a minute", refused.asked.length >= 6, refused.asked.length + " " + refused.why);
  ok("and the reason is kept, to be read when it matters", refused.asked.length >= 7 || /^try \d+: network changed$/.test(refused.why), refused.why);
  ok("one that works is asked once, for its own build", good.asked.length === 1 && good.asked[0] === "sw.js?b=abc" && good.why === "", good.asked);
  console.log("test_offline_part_asked_again: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
