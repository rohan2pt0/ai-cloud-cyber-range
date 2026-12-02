// test224: the aura is alive, like Gemini's light (owner 2026-12-02). It waits, drifting; it gathers ("listen") when the
// person types in a field and brightens a touch on each key; it rests 6 s after the last key or on leaving the field; a
// private field (a PIN, a card) never wakes it; it pauses while the app is hidden; and reduced motion stops the drift.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const css = fs.readFileSync(path.join(__dirname, "..", "shared", "lux.css"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
const wait = ms => new Promise(r => setTimeout(r, ms));
setTimeout(async () => {
  const w = dom.window, d = w.document, aura = () => d.documentElement.getAttribute("data-aura");
  try {
    w.goTab("today"); w.gmVitalsHTML = () => ""; w.gmAura();
    ok("it waits calm", aura() === "calm", aura());
    const f = d.createElement("textarea"); f.id = "t224"; d.body.appendChild(f);
    f.focus(); f.dispatchEvent(new w.FocusEvent("focusin", { bubbles: true }));
    ok("focusing a field makes it gather", aura() === "listen", aura());
    f.value = "a"; f.dispatchEvent(new w.InputEvent("input", { bubbles: true }));
    ok("a key brightens it", d.documentElement.style.getPropertyValue("--sx-pulse") === ".04");
    await wait(220);
    ok("the brightening settles", d.documentElement.style.getPropertyValue("--sx-pulse") === "0");
    f.blur(); f.dispatchEvent(new w.FocusEvent("focusout", { bubbles: true })); await wait(10);
    ok("leaving the field lets it rest", aura() === "calm", aura());
    f.focus(); f.dispatchEvent(new w.InputEvent("input", { bubbles: true }));
    ok("typing again gathers it", aura() === "listen", aura());
    await wait(6200);
    ok("6 s after the last key it rests", aura() === "calm", aura());
    const pin = d.createElement("input"); pin.setAttribute("aria-label", "PIN"); d.body.appendChild(pin);
    pin.focus(); pin.dispatchEvent(new w.FocusEvent("focusin", { bubbles: true })); pin.dispatchEvent(new w.InputEvent("input", { bubbles: true }));
    ok("a PIN field never wakes it", aura() === "calm", aura());
    const pw = d.createElement("input"); pw.type = "password"; d.body.appendChild(pw);
    pw.focus(); pw.dispatchEvent(new w.InputEvent("input", { bubbles: true }));
    ok("a password field never wakes it", aura() === "calm", aura());
    Object.defineProperty(d, "hidden", { configurable: true, get: () => true }); d.dispatchEvent(new w.Event("visibilitychange"));
    ok("hidden, it pauses", d.documentElement.classList.contains("gm-hidden"));
    Object.defineProperty(d, "hidden", { configurable: true, get: () => false }); d.dispatchEvent(new w.Event("visibilitychange"));
    ok("shown, it runs again", !d.documentElement.classList.contains("gm-hidden"));
    ok("the layers drift and shift hue", /@keyframes sx-drift/.test(css) && /@keyframes sx-hue/.test(css));
    ok("listen and answered have their own light", /\.a-listen\{background/.test(css) && /\.a-answered\{background/.test(css));
    ok("hidden pauses every layer", /html\.gm-hidden [^{]*\{animation-play-state:paused\}/.test(css));
    ok("reduced motion stops the drift", /prefers-reduced-motion:reduce\)\{[^}]*animation:none!important/.test(css));
  } catch (x) { F++; e.push("threw " + x.message); }
  console.log("test224 live aura: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 1500);
