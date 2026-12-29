// test_just_type (owner, 2026-12-29: "research all phone operating systems and adopt their great features"): one box that searches, works out a sum and
// takes a reminder; a note that names a day offers it; a shared picture stays on the device; the icon's number is what is due. Fake data only.
const fs = require("fs"), path = require("path"), vm = require("vm"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const root = path.join(__dirname, ".."), badge = [], w = new JSDOM(fs.readFileSync(path.join(root, "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", virtualConsole: new VirtualConsole(), beforeParse(w) {
  const put = (k, v) => w.localStorage.setItem(k, JSON.stringify(v)); put("gm_mine_done", true); put("gm_intro_seen", true); put("sovP", { name: "Fake", dob: "1985-01-01", country: "India", gross: 1, net: 1, exp: 1, kids: [], loans: [], parents: [] });
  Object.defineProperty(w.navigator, "language", { value: "en-IN", configurable: true }); w.navigator.setAppBadge = n => { badge.push(n); return Promise.resolve(); }; w.navigator.clearAppBadge = () => { badge.push(0); return Promise.resolve(); };
  w.fetch = () => Promise.reject(new Error("offline")); w.scrollTo = () => {}; w.alert = () => {}; w.confirm = () => false; w.HTMLCanvasElement.prototype.getContext = () => null; w.Element.prototype.scrollIntoView = () => {};
} }).window;
const wait = ms => new Promise(r => setTimeout(r, ms)), box = () => JSON.parse(w.localStorage.getItem("gm_inbox") || "[]");
(async () => {
  await wait(1800); w.eval(fs.readFileSync(path.join(__dirname, "..", "find.js"), "utf8")); const d = w.document, S = q => (w.SXType.sum(q) || {}).value, now = new w.Date(2026, 11, 29, 10), W = q => w.SXType.when(q, now) || {};
  for (const [q, v] of [["18% of 45,000", 8100], ["45000 + 18%", 53100], ["2+3*4", 14], ["1.5 lakh * 12", 1800000], ["\u20b91,200 x 3", 3600], ["5 ft 8 in in cm", 172.72], ["100 c to f", 212], ["10 tola to g", 116.638038], ["-5+2", -3]]) ok("sum: " + q, Math.abs(S(q) - v) < 1e-6, S(q));
  for (const q of ["12", "loan", "alert(1)", "1/0", "2026-12-29", "98765 43210", "3 km", "5 kg in cm", "constructor", "(".repeat(200)]) ok("not a sum: " + q.slice(0, 20), w.SXType.sum(q) === null, S(q));
  ok("a day, a time and the rest", W("renew passport next friday 5pm").date === "2027-01-08" && W("renew passport next friday 5pm").time === "17:00" && W("renew passport next friday 5pm").rest === "renew passport", JSON.stringify(W("renew passport next friday 5pm")));
  ok("day first in India: 5/1 is 5 January", W("pay rent on 5/1").date === "2027-01-05", W("pay rent on 5/1").date);
  ok("Marathi and Hindi days", W("\u0909\u0926\u094d\u092f\u093e \u0926\u0942\u0927 \u0906\u0923\u093e\u092f\u091a\u0947").date === "2026-12-30" && W("doodh parva").date === "2026-12-31" && W("\u0936\u0941\u0915\u094d\u0930\u0935\u093e\u0930 \u092c\u0948\u0920\u0915").date === "2027-01-01");
  for (const q of ["meeting now", "may I go", "OTP 482913 valid 10 minutes", "450 paid on 12 Dec", "insurance expired 3 jan 2020", "buy milk", "second hand car"]) ok("no date read into: " + q, w.SXType.when(q, now) === null, JSON.stringify(W(q)));
  const type = q => { w.gmClose(); w.gmFindOpen(); const i = d.getElementById("gmFindIn"); i.value = q; i.dispatchEvent(new w.Event("input")); return d.getElementById("gmFindOut"); };
  ok("the sum is the first answer", /^\s*8,100/.test(type("18% of 45000").querySelector("button").textContent));
  let o = type("call the bank tomorrow"), b = o.querySelector("button"); ok("the reminder shows its day before it is kept", /Remind me: call the bank/.test(b.textContent) && !box().length, b.textContent);
  b.click(); const t = new w.Date(); t.setDate(t.getDate() + 1); ok("one tap keeps it, on that day", box().length === 1 && box()[0].t === "call the bank" && box()[0].due === t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0"), JSON.stringify(box()));
  w.gmUndo(); await wait(50); ok("and one tap takes it back", box().length === 0, JSON.stringify(box()));
  o = type("term insurance"); ok("a plain search still leads with what it found, can be kept or asked", /insurance/i.test(o.querySelector("button").textContent) && /Save as a note/.test(o.textContent) && /Ask SecuRAX/.test(o.textContent), o.textContent); w.gmClose();
  await wait(150); w.gmNoteEditor(); const n = d.getElementById("gmNoteBody"); n.value = "- [ ] water the plants\nschool form due next monday"; n.dispatchEvent(new w.Event("input")); await wait(500);
  const c = d.getElementById("gmNoteWhen"); ok("a note that names a day offers a reminder, and adds nothing by itself", c && /^Remind me: Mon/.test(c.textContent) && !box().length, c && c.textContent);
  c.click(); ok("a tap adds it once", box().length === 1 && /school form/.test(box()[0].t) && c.disabled, JSON.stringify(box())); n.value = "nothing"; n.dispatchEvent(new w.Event("input")); await wait(500); ok("no day, no button", !d.getElementById("gmNoteWhen"));
  w.gmNoteEditSave(); ok("a scanned paper that says next Friday is dated too", /^\d{4}-\d\d-\d\d$/.test(w.gmLensDate("parents meeting next friday")) && w.gmLensDate("hello there") === "");
  const y = new w.Date(); y.setDate(y.getDate() - 1); w.gmInboxAdd("late thing", "action", { due: y.toISOString().slice(0, 10), next: "x" }); w.gmBadge(); ok("the icon shows how many are due or late", badge[badge.length - 1] >= 1, badge.join());
  // the service worker keeps a shared picture on the device
  const kept = {}, calls = [], ctx = { URL, Response, Headers, setTimeout, clearTimeout, Promise, console, location: { origin: "https://h.test", href: "https://h.test/app/sw.js" }, fetch: (...a) => { calls.push(a); return Promise.reject(new Error("net")); }, Request, caches: { open: async () => ({ put: async (k, v) => { kept[k] = v; }, match: async () => undefined, keys: async () => [], delete: async () => true }), keys: async () => [], match: async () => undefined, delete: async () => true } }, on = {};
  ctx.self = { addEventListener: (k, f) => { on[k] = f; }, location: ctx.location, clients: { claim() {} }, skipWaiting() {}, registration: {} }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(root, "sw.js"), "utf8"), ctx);
  const send = async (files, url) => { const f = new FormData(); f.set("sx", "x".repeat(30000)); files.forEach(x => f.append("sf", x, "a")); let r; on.fetch({ request: { method: "POST", url: url || "https://h.test/app/share-in", formData: async () => f }, respondWith: p => { r = p; }, waitUntil() {} }); return r && await r; };
  let r = await send([new Blob(["pic"], { type: "image/png" })]); ok("a shared picture waits on the device and the app opens", r.status === 303 && /\/app\/#shared$/.test(r.headers.get("location")) && kept["./shared-file"] && (await kept["./shared-text"].text()).length === 20000);
  ok("nothing goes to the web host", calls.length === 0, calls.length); delete kept["./shared-file"];
  await send([new Blob(["<script>"], { type: "text/html" })]); ok("a web page or a program is not taken in", !kept["./shared-file"]);
  ok("only our own address is answered", (await send([], "https://other.test/share-in")) === undefined);
  const man = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8")).share_target; ok("the phone's share sheet offers SecuRAX for pictures and PDFs", man.method === "POST" && man.params.files[0].accept.join() === "image/*,application/pdf,text/plain");
  console.log("test_just_type: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL threw " + e.stack); process.exit(1); });
