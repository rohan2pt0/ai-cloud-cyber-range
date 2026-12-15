// test254: the phone's own camera carries the move code, laptop to phone (owner 2026-12-03: "use the QR code with the camera
// in my laptop"). A laptop camera cannot read a code in most browsers, so the laptop makes the one-time code and shows it as a
// link (QR) to this same app with the code after #. The phone's camera opens it, the phone seals its life with that code, and
// the file, chosen on the laptop, opens there by itself. The code never touches storage on either side (threat model
// move-phone, mv-i5 and mv-s3). Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom'), { webcrypto } = require('crypto');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const mm = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
function boot(prof, seed, opts) {
  opts = opts || {};
  return new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: opts.url || "https://pages.example/app/",
    beforeParse(w) {
      Object.defineProperty(w, "crypto", { value: webcrypto });
      w.matchMedia = mm; w.scrollTo = () => {}; w.alert = () => {}; w.confirm = () => true;
      w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true"); w.localStorage.setItem("gm_simple", "false");
      if (prof) w.localStorage.setItem("sovP", JSON.stringify(prof));
      Object.keys(seed || {}).forEach(k => w.localStorage.setItem(k, seed[k]));
      // a static host with no estate: every path is a 404 page
      w.fetch = () => Promise.resolve({ ok: false, status: 404, json: () => Promise.reject(new Error("not json")), text: () => Promise.resolve("<h1>404</h1>") });
      if (opts.camera) w.BarcodeDetector = function () { this.detect = () => Promise.resolve([]); };
    } });
}
const allValues = (w) => { let s = ""; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); s += k + "=" + w.localStorage.getItem(k) + "\n"; } return s; };
// the dialog fills the "file ready" line only once the FileReader has read the dropped or chosen file
const ready = (w, ms) => new Promise((res, rej) => { const t0 = Date.now(); (function tick() {
  const el = w.document.getElementById("gmMvReady");
  if (el && /ready/i.test(el.textContent)) return res();
  if (Date.now() - t0 > (ms || 4000)) return rej(new Error("the move file never became ready"));
  setTimeout(tick, 30);
})(); });

const L = boot({ name: "Fake Laptop", example: true, country: "India", cur: "INR" });
const O = boot({ name: "Fake Origin", example: false, country: "India", cur: "INR" }, { gm_fake_moved: "carried" });
const H = boot({ name: "Fake Plain", example: true, country: "India", cur: "INR" }, null, { url: "http://localhost/app/" });
let PH = null;
setTimeout(async () => {
  try {
    const wl = L.window, dl = wl.document;
    // 1. the laptop offers the camera route and makes a link with a fresh code after #
    wl.gmMoveIn();
    ok("the receive dialog offers the phone-camera route on https", !!dl.getElementById("gmMvInvite"));
    const link = wl.gmMoveInvite();
    const m = /#sxmove=([A-Z0-9]{16})$/.exec(link || "");
    ok("the link is this app's own address with a 16-symbol code after #", !!m && link.indexOf("https://pages.example/app/#sxmove=") === 0, link);
    ok("the dialog shows the link as a QR code", !!dl.querySelector(".gm-mv-inv svg"));
    ok("the laptop never stores the code", !!m && allValues(wl).indexOf(m[1]) < 0);
    const code = m ? m[1] : "";

    // 2. the phone opens the link: the code leaves the address bar at once and the sealing step opens with the laptop's words
    PH = boot({ name: "Fake Origin", example: false, country: "India", cur: "INR" }, { gm_fake_moved: "carried" }, { url: "https://pages.example/app/#sxmove=" + code });
    await new Promise(r => setTimeout(r, 2600));
    const wp = PH.window, dp = wp.document;
    ok("the phone drops the code from the address bar", wp.location.hash === "", wp.location.href);
    const atxt = (dp.getElementById("gmOverlay") || {}).textContent || "";
    ok("the phone asks first, naming the code's last four", /Send your life to your laptop\?/.test(atxt) && atxt.indexOf(code.slice(-4)) >= 0, atxt.slice(0, 90));
    ok("nothing is sealed before Yes (no Share button yet)", !dp.getElementById("gmMvShare"));
    dp.getElementById("gmMvLinkYes").click();
    await new Promise(r => setTimeout(r, 2500));
    const ptxt = (dp.getElementById("gmOverlay") || {}).textContent || "";
    ok("after Yes the phone seals and opens the send step", /Send your life to your laptop/.test(ptxt) && !!dp.getElementById("gmMvShare"), ptxt.slice(0, 90));
    ok("the phone never stores the code", allValues(wp).indexOf(code) < 0);

    // 3. a file sealed with the laptop's code opens on the laptop by itself, with no typing
    const made = await O.window.gmMoveMake(code);
    ok("sealing with a given code uses exactly that code", made.code === code);
    const inp = dl.getElementById("gmMvFile");
    Object.defineProperty(inp, "files", { value: [new wl.File([made.text], "life-os-move.json", { type: "application/json" })], configurable: true });
    inp.dispatchEvent(new wl.Event("change", { bubbles: true }));
    await new Promise(r => setTimeout(r, 2500));
    const pl = JSON.parse(wl.localStorage.getItem("sovP") || "{}");
    ok("the chosen file opens on the laptop by itself", pl.name === "Fake Origin" && wl.localStorage.getItem("gm_fake_moved") === "carried", JSON.stringify(pl).slice(0, 80));
    ok("the code is dropped after the move", allValues(wl).indexOf(code) < 0);

    const BAD = boot({ name: "Fake Bad", example: true, country: "India", cur: "INR" }, null, { url: "https://pages.example/app/#sxmove=<b>x</b>" });
    await new Promise(r => setTimeout(r, 1500));
    ok("a malformed move link is dropped from the address bar and opens nothing", BAD.window.location.hash === "" && !BAD.window.document.getElementById("gmMvLinkYes"));
    // 4. a bad or short code in a link does nothing; a page not on https offers no camera route
    ok("a malformed code is refused by the sealing step", (await O.window.gmMoveMake("NOT-A-CODE")).code !== "NOT-A-CODE");
    H.window.gmMoveIn();
    ok("off https (a phone could not open the link) the camera route is not offered", !H.window.document.getElementById("gmMvInvite"));
  } catch (x) { ok("no exception", false, x && x.stack); }
  console.log("test254 phone camera carries the move code: " + P + " passed, " + F + " failed");
  e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 1800);
