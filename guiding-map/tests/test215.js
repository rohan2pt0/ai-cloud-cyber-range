// test215: the aura. The light behind the top of the page says the state before a word is read: "attention" when Today
// holds a red or amber number, "calm" when it does not, "working" while Ask is answering; it reads the same tiles Today
// shows, so the colour never disagrees with the numbers, and it sits behind the page (z-index -1, aria-hidden).
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let release = null;
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.scrollTo = () => {}; w.alert = () => {};
    w.fetch = (u) => /chat\/completions/.test(String(u)) ? new Promise(r => { release = () => r({ ok: true, json: () => ({}) }); }) : Promise.reject(new Error("offline")); } });
setTimeout(async () => {
  const w = dom.window, d = w.document, aura = () => d.documentElement.getAttribute("data-aura");
  try {
    w.goTab("today");
    const el = d.getElementById("sxAura");
    ok("the aura is on the page, hidden from screen readers", !!el && el.getAttribute("aria-hidden") === "true" && el.querySelectorAll("i").length === 5);
    const real = w.gmVitalsHTML;
    w.gmVitalsHTML = () => '<div id="gmVitals"><div data-state="good"></div><div data-state="low"></div></div>';
    ok("a red number makes it attention", w.gmAura() === "attention", aura());
    w.gmVitalsHTML = () => '<div id="gmVitals"><div data-state="watch"></div></div>';
    ok("an amber number makes it attention", w.gmAura() === "attention", aura());
    w.gmVitalsHTML = () => '<div id="gmVitals"><div data-state="good"></div><div data-state=""></div></div>';
    ok("with nothing red or amber it is calm", w.gmAura() === "calm", aura());
    w.gmVitalsHTML = () => { throw new Error("damaged"); };
    ok("a failure reads as calm, never a crash", w.gmAura() === "calm", aura());
    w.gmVitalsHTML = real;
    const pr = w.fetch("https://gw.example.invalid/v1/chat/completions", { method: "POST" });
    ok("while Ask answers it is working", aura() === "working", aura());
    release(); await pr; await new Promise(r => setTimeout(r, 0));
    ok("when the answer lands it releases once", aura() === "answered", aura());
    await new Promise(r => setTimeout(r, 1500));
    ok("after the release it goes back", aura() === "calm" || aura() === "attention", aura());
    const css = d.getElementById("sxLux") ? d.getElementById("sxLux").textContent : "";
    ok("the aura sits behind the page and holds still with reduced motion", /\.sx-aura\{[^}]*z-index:-1/.test(css) && /prefers-reduced-motion:reduce\)\{\.sx-aura i,\.sx-aura-h i[^{]*\{transition:none;animation:none!important\}/.test(css));
  } catch (err) { F++; e.push("threw " + err.message); }
  console.log("test215 aura: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 1500);
