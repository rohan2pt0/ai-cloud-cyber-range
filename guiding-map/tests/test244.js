// test244: Bring my life here on a laptop or a new phone (owner 2026-12-02; queue move-to-laptop). Moving a phone's life to a
// laptop used to open a bare file chooser and then, if anything, a code box later; on a device with no camera there was no way
// to see both steps. Now one dialog holds both steps at once: choose (or drop) the move file, and type the four groups (or scan
// where the browser can). The same sealed file and one-time code carry the life across. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom'), { webcrypto } = require('crypto');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const mm = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
function boot(prof, seed, opts) {
  opts = opts || {};
  return new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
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

const A = boot({ name: "Fake Origin", example: false, country: "India", cur: "INR" }, { gm_fake_moved: "carried" });
const B = boot({ name: "Fake New", example: true, country: "India", cur: "INR" });
const C = boot({ name: "Fake New Two", example: true, country: "India", cur: "INR" });
const D = boot({ name: "Fake Camera", example: true, country: "India", cur: "INR" }, null, { camera: true });

setTimeout(async () => {
  try {
    const wa = A.window;
    // 0. the old device seals a move file under a one-time code
    const made = await wa.gmMoveMake();
    const code = made.code, fileText = made.text, codeIn = "SXMOVE1:" + code;

    // 1. gmMoveIn opens ONE dialog with both steps in view, never a bare file chooser
    const wb = B.window, db = wb.document;
    wb.gmMoveIn();
    const ov = db.getElementById("gmOverlay");
    const txt = ov ? ov.textContent : "";
    ok("gmMoveIn opens a dialog with Bring my life here", !!ov && /Bring my life here/.test(txt), txt.slice(0, 80));
    ok("it offers a Choose the file button", !!db.getElementById("gmMvPick") && /Choose the file/.test(txt));
    ok("it shows a drop area", !!db.getElementById("gmMvDrop") && /drop the move file here/i.test(txt));
    ok("the code box is in view at once", !!db.getElementById("gmMvCode"));
    ok("a device without BarcodeDetector is not offered Scan the code", !/Scan the code/.test(txt));

    // 2. Bring it here with no file yet says choose the file first and changes nothing
    const before = allValues(wb);
    await wb.gmMoveCode(codeIn);
    const toast = db.getElementById("gmToast");
    ok("no file yet: it says choose the file first", !!toast && /Choose the file first/i.test(toast.textContent), toast && toast.textContent);
    ok("no file yet: nothing was changed", allValues(wb) === before && before.indexOf("Fake Origin") < 0);

    // 3. a dropped real move file plus its code brings the life in
    const file = new wb.File([fileText], "life-os-move.json", { type: "application/json" });
    const ev = new wb.Event("drop", { bubbles: true, cancelable: true });
    Object.defineProperty(ev, "dataTransfer", { value: { files: [file] } });
    db.getElementById("gmMvDrop").dispatchEvent(ev);
    await ready(wb);
    const res = await wb.gmMoveCode(codeIn);
    const pb = JSON.parse(wb.localStorage.getItem("sovP") || "{}");
    ok("the dropped file plus its code brings the life in", !!res && res.ok === true && pb.name === "Fake Origin" && wb.localStorage.getItem("gm_fake_moved") === "carried", JSON.stringify(res));
    ok("the example data gives way to the moved life", !!res && res.fresh === true && pb.example === false);

    // 4. a chosen (file input) real move file also works
    const wc = C.window, dc = wc.document;
    wc.gmMoveIn();
    const inp = dc.getElementById("gmMvFile");
    ok("the dialog has a hidden file input for Choose the file", !!inp && inp.type === "file");
    Object.defineProperty(inp, "files", { value: [new wc.File([fileText], "life-os-move.json", { type: "application/json" })], configurable: true });
    inp.dispatchEvent(new wc.Event("change", { bubbles: true }));
    await ready(wc);
    const res2 = await wc.gmMoveCode(codeIn);
    ok("the chosen file plus its code brings the life in", !!res2 && res2.ok === true && JSON.parse(wc.localStorage.getItem("sovP") || "{}").name === "Fake Origin", JSON.stringify(res2));

    // 5. Scan the code shows only where the browser can read one
    const wd = D.window, dd = wd.document;
    wd.gmMoveIn();
    const txtd = (dd.getElementById("gmOverlay") || {}).textContent || "";
    ok("with BarcodeDetector, Scan the code is offered", /Scan the code/.test(txtd) && !!dd.querySelector("[onclick=\"gmMoveScan()\"]"));
  } catch (x) { ok("no exception", false, x && x.stack); }
  console.log("test244 move to laptop: " + P + " passed, " + F + " failed");
  e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 1800);
