// The Inbox mic never fails in silence, and never sends a voice out on a guess (review of the voice-first slice, 2026-12-29). Fake speech only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom"), html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + d : "")); } }, wait = ms => new Promise(r => setTimeout(r, ms));
const boot = async (avail) => {
  const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify({ name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 1, net: 1, exp: 1, sav: 1, kids: [], loans: [], earners: 1, ret: 60 })); w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_intro_seen", "true");
    w.matchMedia = () => ({ matches: false, addListener() {}, addEventListener() {}, removeEventListener() {} }); w.fetch = () => Promise.reject(new Error("offline")); w.scrollTo = () => {}; w.recs = [];
    w.SpeechRecognition = class { constructor() { this.processLocally = false; w.recs.push(this); } start() { this.started = true; } stop() { this.stopped = true; this.onend(); } }; if (avail) w.SpeechRecognition.available = o => { w.asked = o; return avail(); };
  } }).window; await wait(900); w.eval("goTab('inbox')"); await wait(300); return w;
};
(async () => {
  const mic = w => w.document.querySelector(".ibcap .gm-mic"), note = w => w.document.getElementById("ibMicNote").textContent, tap = async w => { mic(w).click(); await wait(20); return w.recs[w.recs.length - 1]; };
  let w = await boot(() => Promise.resolve("available")), r = await tap(w); ok("the mic is there", !!mic(w));
  ok("the browser is asked whether it can listen here, in this language", w.asked && w.asked.processLocally === true && w.asked.langs.length === 1); ok("it can: it listens on the device at once", r.started && r.processLocally === true && note(w) === "", note(w)); ok("the mic looks on while it listens", mic(w).getAttribute("aria-pressed") === "true");
  await tap(w); ok("a second tap stops it", r.stopped && mic(w).getAttribute("aria-pressed") === "false" && w.recs.length === 1);
  r = await tap(w); r.onerror({ error: "not-allowed" }); r.onend(); ok("a blocked mic says so, with the way out", /blocked/.test(note(w)) && /type instead/.test(note(w)), note(w)); r = await tap(w); r.onerror({ error: "no-speech" }); r.onend(); ok("silence says so", /Nothing was heard/.test(note(w)), note(w));
  r = await tap(w); r.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: " fake milk " }], { isFinal: true })] }); r.onend(); ok("words land once, from voice, and nothing is complained of", JSON.parse(w.localStorage.getItem("gm_inbox") || "[]").filter(x => x.t === "fake milk" && x.from === "voice").length === 1 && note(w) === "", w.localStorage.getItem("gm_inbox")); w.close();
  for (const a of [() => Promise.resolve("downloadable"), () => Promise.reject(new Error("no"))]) { w = await boot(a); r = await tap(w); ok("no language on the device: nothing starts, and it says where the voice would go", !r.started && /speech service/.test(note(w)), note(w)); r = await tap(w); ok("the second tap is the yes, and it does not claim to be on the device", r.started && !r.processLocally); w.close(); }
  console.log("test_inbox_mic_says: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL threw " + e.stack); process.exit(1); });
