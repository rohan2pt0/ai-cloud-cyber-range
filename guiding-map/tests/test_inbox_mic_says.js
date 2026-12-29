// The Inbox mic never fails in silence, and never sends a voice out on a guess (review of the voice-first slice, 2026-12-29). Fake speech only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom"), html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + d : "")); } }, wait = ms => new Promise(r => setTimeout(r, ms));
const boot = async (brand, died) => {
  const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify({ name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 1, net: 1, exp: 1, sav: 1, kids: [], loans: [], earners: 1, ret: 60 })); w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_intro_seen", "true");
    w.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {}, removeEventListener() {} }); w.fetch = () => Promise.reject(new Error("offline")); w.scrollTo = () => {}; w.recs = []; if (brand) Object.defineProperty(w.navigator, "userAgentData", { value: { brands: [{ brand: "Chromium" }, { brand }] } }); if (died) w.localStorage.setItem("gm_mic_try", "true");
    w.SpeechRecognition = class { constructor() { this.processLocally = false; w.recs.push(this); } start() { this.started = true; } stop() { this.stopped = true; this.onend(); } }; w.SpeechRecognition.available = () => { w.asked = true; return Promise.resolve("available"); };
  } }).window; await wait(900); w.eval("goTab('inbox')"); await wait(300); return w;
};
(async () => {
  const mic = w => w.document.querySelector(".ibcap .gm-mic"), note = w => w.document.getElementById("ibMicNote").textContent, tap = async w => { mic(w).click(); await wait(20); return w.recs[w.recs.length - 1]; };
  let w = await boot(), r = await tap(w); ok("the mic is there", !!mic(w));
  ok("the browser is never asked beforehand: in some builds that question ends the page", !w.asked); ok("it it listens on the device at once", r.started && r.processLocally === true && note(w) === "", note(w)); ok("the mic looks on while it listens", mic(w).getAttribute("aria-pressed") === "true");
  await tap(w); ok("a second tap stops it", r.stopped && mic(w).getAttribute("aria-pressed") === "false" && w.recs.length === 1);
  r = await tap(w); r.onerror({ error: "not-allowed" }); r.onend(); ok("a blocked mic says so, with the way out", /blocked/.test(note(w)) && /type instead/.test(note(w)), note(w)); r = await tap(w); r.onerror({ error: "no-speech" }); r.onend(); ok("silence says so", /Nothing was heard/.test(note(w)), note(w));
  r = await tap(w); r.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: " fake milk " }], { isFinal: true })] }); r.onend(); ok("words land once, from voice, and nothing is complained of", JSON.parse(w.localStorage.getItem("gm_inbox") || "[]").filter(x => x.t === "fake milk" && x.from === "voice").length === 1 && note(w) === "", w.localStorage.getItem("gm_inbox")); w.close();
  for (const why of ["language-not-supported", "service-not-allowed"]) {
    w = await boot(); r = await tap(w); r.onerror({ error: why }); r.onend(); ok("the device cannot (" + why + "): it says where the voice would go, and nothing else starts", /speech service/.test(note(w)) && w.recs.length === 1, note(w));
    r = await tap(w); ok("the second tap is the yes, and it does not claim to be on the device", r.started && !r.processLocally && JSON.parse(w.localStorage.getItem("gm_mic_ok")) === true); r.onerror({ error: "service-not-allowed" }); r.onend(); ok("refused there too: it says so and stops asking", /blocked/.test(note(w)), note(w)); w.close(); }
  for (const [name, brand, died, near] of [["Chrome itself", "Google Chrome", false, true], ["a browser made from its parts", "Other", false, false], ["a device where the page once ended", "Google Chrome", true, false]]) {
    w = await boot(brand, died); r = await tap(w); ok(name + ": on the device " + (near ? "at once" : "is never touched, the other way is offered"), near ? r.started && r.processLocally === true && w.localStorage.getItem("gm_mic_try") === "true" : !r.started && !r.processLocally && /speech service/.test(note(w)), note(w));
    if (near) { await wait(1700); ok("the page lived: the mark is taken away", w.localStorage.getItem("gm_mic_try") === "false"); } w.close(); }
  console.log("test_inbox_mic_says: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL threw " + e.stack); process.exit(1); });
