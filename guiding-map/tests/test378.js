// test378: the Inbox mic takes one spoken line and lands it in the Inbox as text to decide, never acted on
// (owner 2026-12-22; queue id voice-first, slice 2 of 2). Typing always works; with no recognition API there is no mic.
// With it, one .gm-mic button starts recognition in the chosen language with processLocally true where supported.
// Where on-device is not supported, the first tap says the voice goes to the browser's speech service, and only a second
// tap starts recognition and is remembered in gm_mic_ok. A final result calls gmInboxAdd with the words and from "voice".
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 200000, net: 150000, exp: 90000,
  sav: 300000, kids: [], ret: 60, example: false, earners: 1, loans: [] };
const boot = (seed, SR) => new Promise((resolve) => {
  const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) {
      w.localStorage.setItem("sovP", JSON.stringify(prof));
      Object.keys(seed || {}).forEach((k) => w.localStorage.setItem(k, JSON.stringify(seed[k])));
      if (SR) w.SpeechRecognition = SR;
      w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.confirm = () => { throw new Error("no Are you sure: Undo instead"); }; w.alert = () => {}; w.scrollTo = () => {};
      w.fetch = () => Promise.reject(new Error("offline"));
    } });
  setTimeout(() => resolve(dom.window), 1200);
});
function fakeSR(local) {
  function SR() {
    this.lang = "";
    this.started = 0;
    this.onresult = null;
    SR.instances.push(this);
  }
  SR.instances = [];
  if (local) SR.prototype.processLocally = false;
  SR.prototype.start = function () { this.started++; };
  SR.prototype.stop = function () {};
  return SR;
}
(async () => {
  try {
    // 1. No recognition API: no mic button, and the text box works as before.
    const plain = await boot({});
    plain.gmNavGo("inbox");
    const docPlain = plain.document;
    ok("with no recognition API there is no .gm-mic button", !docPlain.querySelector(".gm-mic"));
    const box0 = docPlain.getElementById("ibText");
    ok("the text box is still there", !!box0);
    box0.value = "Renew the car insurance";
    plain.gmInboxCapture();
    const ib0 = JSON.parse(plain.localStorage.getItem("gm_inbox") || "[]");
    ok("typing still adds an Inbox item with no mic", ib0.length === 1 && ib0[0].t === "Renew the car insurance",
      JSON.stringify(ib0));

    // 2. On-device supported: one mic button, chosen language, processLocally true, final result adds with from voice.
    const SR1 = fakeSR(true);
    const w1 = await boot({ gm_lang: "hi" }, SR1);
    w1.gmNavGo("inbox");
    const doc1 = w1.document;
    const mics1 = doc1.querySelectorAll(".gm-mic");
    ok("with recognition there is exactly one .gm-mic button", mics1.length === 1, mics1.length + " buttons");
    const mic1 = mics1[0];
    ok("the mic uses data-gm, not inline onclick, and has an aria-label from gmT",
      !!mic1 && !!mic1.getAttribute("data-gm") && !mic1.getAttribute("onclick") &&
      mic1.getAttribute("aria-label") === w1.gmT("Speak"),
      mic1 && mic1.outerHTML);

    mic1.click();
    const rec1 = SR1.instances[0];
    ok("one tap starts recognition in the chosen language", !!rec1 && rec1.started === 1 && rec1.lang === "hi-IN",
      rec1 && rec1.started + " " + rec1.lang);
    ok("processLocally is true when on-device is supported", !!rec1 && rec1.processLocally === true,
      rec1 && String(rec1.processLocally));
    ok("a supported on-device tap needs no warning line", !(doc1.getElementById("ibMicNote") || {}).textContent);

    const added = [], realAdd = w1.gmInboxAdd;
    w1.gmInboxAdd = function (t, k, x) { added.push([t, k, x]); return realAdd.apply(this, arguments); };
    if (rec1 && rec1.onresult) {
      rec1.onresult({ resultIndex: 0, results: [{ isFinal: false, 0: { transcript: "half a line" } }] });
      rec1.onresult({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: "Pay the electricity bill" } }] });
    }
    ok("a final result calls gmInboxAdd once with the words and from voice",
      added.length === 1 && added[0][0] === "Pay the electricity bill" && added[0][2] && added[0][2].from === "voice",
      JSON.stringify(added));
    const ib1 = JSON.parse(w1.localStorage.getItem("gm_inbox") || "[]");
    ok("the spoken line lands in the Inbox as text, never acted on",
      ib1.length === 1 && ib1[0].t === "Pay the electricity bill" && ib1[0].from === "voice",
      JSON.stringify(ib1));

    // 3. On-device not supported: first tap warns, second tap starts and remembers gm_mic_ok.
    const SR2 = fakeSR(false);
    const w2 = await boot({ gm_lang: "mr" }, SR2);
    w2.gmNavGo("inbox");
    const doc2 = w2.document;
    const mic2 = doc2.querySelector(".gm-mic");
    ok("unsupported local speech still shows one .gm-mic button", !!mic2);
    if (mic2) mic2.click();
    const note = doc2.getElementById("ibMicNote");
    const noteTxt = note ? note.textContent : "";
    ok("the first tap shows one plain line that the voice goes to the browser's speech service",
      /browser/i.test(noteTxt) && /speech service/i.test(noteTxt), noteTxt);
    ok("recognition does not start on the first tap and gm_mic_ok is not yet set",
      SR2.instances.every((r) => r.started === 0) && w2.localStorage.getItem("gm_mic_ok") == null,
      w2.localStorage.getItem("gm_mic_ok"));
    if (mic2) mic2.click();
    const rec2 = SR2.instances[SR2.instances.length - 1];
    ok("the second tap starts recognition in the chosen language",
      !!rec2 && rec2.started === 1 && rec2.lang === "mr-IN", rec2 && rec2.started + " " + rec2.lang);
    ok("the second tap is remembered in gm_mic_ok",
      JSON.parse(w2.localStorage.getItem("gm_mic_ok") || "false") === true,
      w2.localStorage.getItem("gm_mic_ok"));
    ok("the warning line is gone once it starts", !(doc2.getElementById("ibMicNote") || {}).textContent,
      doc2.getElementById("ibMicNote") && doc2.getElementById("ibMicNote").textContent);
  } catch (err) { F++; e.push("threw: " + (err && err.stack || err)); }
  console.log("test378 voice-first inbox mic: " + P + " passed, " + F + " failed");
  if (F) { e.forEach((x) => console.log("  FAIL " + x)); process.exitCode = 1; }
  process.exit();
})();
