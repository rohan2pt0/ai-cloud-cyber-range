// The owner looked for "Allow alerts" and it was not there (2027-01-02). A device of a server is never left without the offer: one tap, or the one missing step. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), D = path.join(__dirname, "..");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const html = fs.readFileSync(path.join(D, "index.html"), "utf8"), how = fs.readFileSync(path.join(D, "how.js"), "utf8"), sleep = ms => new Promise(r => setTimeout(r, ms));
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 Version/26.1 Mobile/15E148 Safari/604.1";
async function open(o) {
  const calls = [], said = [];
  const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://own.example.test/app/", virtualConsole: new VirtualConsole(), beforeParse(w) {
    for (const [k, v] of Object.entries({ gm_mine_done: true, gm_intro_seen: true, ...o.store })) w.localStorage.setItem(k, JSON.stringify(v));
    if (o.door) w.document.cookie = "sx_door=1"; if (o.ua) Object.defineProperty(w.navigator, "userAgent", { value: o.ua });
    w.scrollTo = () => {}; w.alert = t => said.push(t); w.confirm = () => false; w.HTMLCanvasElement.prototype.getContext = () => null; w.WebSocket = function () { throw new Error("none"); };
    if (o.push) { w.PushManager = function () {}; w.Notification = { permission: o.perm || "default", requestPermission: () => { calls.push("ask"); return Promise.resolve("denied"); } }; w.navigator.serviceWorker = { ready: new Promise(() => {}), addEventListener() {}, register: () => Promise.reject(new Error("none")), getRegistrations: () => Promise.resolve([]) }; }
    w.fetch = u => { calls.push(String(u)); return /door\/pair/.test(u) && o.pair && calls.filter(c => /door\/pair/.test(c)).length >= o.pair ? Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ key: "fake", user: "me" }) }) : Promise.reject(new Error("offline")); }; } }).window;
  await sleep(1500); const el = w.document.createElement("script"); el.textContent = how; w.document.head.appendChild(el);
  w.gmMenu(); await sleep(100); const row = [...w.document.querySelectorAll(".sx-row")].find(r => /alerts on this device/i.test(r.textContent));
  const tap = async () => { row.click(); await sleep(300); return w.document.body.textContent.replace(/\s+/g, " "); };
  return { w, calls, said, row, tap };
}
(async () => {
  const PAIR = { gm_sync_cfg: { url: "https://own.example.test/sync", key: "fake", user: "me" } };
  const [iph, blocked, guest, late, on] = await Promise.all([open({ store: PAIR, ua: IPHONE, door: 1 }), open({ push: 1, perm: "denied", store: PAIR, door: 1 }), open({ push: 1, store: {} }), open({ push: 1, door: 1, pair: 2, store: {} }), open({ push: 1, perm: "granted", door: 1, store: { ...PAIR, gm_push_on: true } })]);
  ok("an iPhone in the browser still sees the offer", !!iph.row); const a = await iph.tap();
  ok("and is told the one thing: the Home Screen", /Add to Home Screen/.test(a) && /Allow alerts on this device/.test(a) && !/Open your own SecuRAX address/.test(a) && !iph.said.length, iph.said.join());
  const g = [...blocked.w.document.querySelectorAll(".sx-row")].length && blocked.w.gmAlertsGap(); blocked.w.gmAlertsHelp(); await sleep(200);
  ok("switched off in the phone's settings: it says so, and does not ask in vain", g === "blocked" && /switched off in this device/.test(blocked.w.document.body.textContent) && !blocked.calls.includes("ask"));
  ok("someone with no server is not bothered in the Menu", !guest.row); guest.w.gmAlertsHelp(); await sleep(200);
  ok("who asks for it all the same gets an answer, never a request for an address to paste", /not joined to your server/.test(guest.w.document.body.textContent) && !guest.said.length);
  ok("at the own front door, not joined yet: the tap joins and asks at once", !!late.row); await late.tap(); await sleep(300);
  ok("joined and asked", !!late.w.localStorage.getItem("gm_sync_cfg") && late.calls.includes("ask"), late.calls.join());
  ok("once on, the offer is gone", !on.row);
  ok("whether alerts are on stays on its own device", ["gm_push_on", "gm_push_via"].every(on.w.gmStaysHere));
  // another device's "on" came with the sync; this phone was never asked (the owner's own phone, 2027-01-02)
  const two = await open({ push: 1, door: 1, store: { ...PAIR, gm_push_on: true, gm_push_via: "estate" } });
  ok("a copied \"on\" hides nothing on a phone that was never asked", !!two.row && /^Allow alerts on this device/.test(two.row.textContent.trim()), two.row && two.row.textContent);
  await two.tap(); ok("and the tap asks", two.calls.includes("ask"));
  const reg = sub => ({ ready: Promise.resolve({ pushManager: { getSubscription: () => Promise.resolve(sub) } }) }), w3 = on.w;
  w3.navigator.serviceWorker = Object.assign(reg(null), { addEventListener() {} }); await w3.gmPushCheck();
  ok("allowed once, but the address is gone: offered again", !w3.gmPushHere());
  w3.navigator.serviceWorker = Object.assign(reg({ endpoint: "https://fcm.example/1", toJSON() { return { endpoint: this.endpoint }; } }), { addEventListener() {} }); w3.localStorage.setItem("gm_push_via", '"estate"');
  const sent = []; w3.fetch = (u, x) => { if (/push\/key/.test(u)) return Promise.resolve({ ok: true, json: () => Promise.resolve({ key: "BA" }) }); sent.push([u, x]); return Promise.resolve({ ok: true }); }; await w3.gmPushCheck(); await w3.gmPushCheck();
  ok("one that is on tells the server its address again, once a day", w3.gmPushHere() && sent.length === 1 && /push\/subscribe/.test(sent[0][0]) && sent[0][1].method === "POST", sent.length);
  // The front door knows a person by a cookie (the owner's phone was refused, 2027-01-02): a server that wants it, as the real one does.
  const door = await open({ push: 1, perm: "granted", door: 1, store: { ...PAIR, gm_push_on: true, gm_push_via: "estate" } }), dw = door.w, log = [], toast = [];
  let ring = 200, keyNow = "AAEC", made = 0; const addr = k => ({ endpoint: "https://fcm.example/" + k, options: { applicationServerKey: new dw.Uint8Array([0, 1, 2]).buffer }, toJSON() { return { endpoint: this.endpoint }; }, unsubscribe: () => { made--; return Promise.resolve(true); } });
  dw.navigator.serviceWorker = { addEventListener() {}, ready: Promise.resolve({ pushManager: { getSubscription: () => Promise.resolve(addr("old")), subscribe: () => { made += 10; return Promise.resolve(addr("new")); } } }) };
  dw.gmToast = t => toast.push(t); dw.fetch = (u, x) => { const path = String(u).replace(/^.*\/sync/, "").replace(/\?.*/, ""), okd = x.credentials !== "omit" && /Bearer/.test(x.headers.Authorization); log.push([path, okd, x.body || ""]);
    const st = !okd ? 401 : path === "/push/test" ? ring : 200; return Promise.resolve({ ok: st === 200, status: st, json: () => Promise.resolve({ key: keyNow }) }); };
  await dw.gmPushTest();
  ok("the sign-in goes along with every request about alerts, and a test rings", log.map(l => l[0]).join() === "/push/key,/push/subscribe,/push/test" && log.every(l => l[1]) && /Sent/.test(toast.join()), JSON.stringify(log) + toast.join());
  ok("no request to the own server leaves the sign-in out", !/credentials: sc\.access \? "include" : "omit"/.test(html));
  dw.gmMenu(); await sleep(100); ok("the Menu says they are on, and how to try", [...dw.document.querySelectorAll(".sx-row")].some(r => /Alerts are on/.test(r.textContent) && /send a test/.test(r.textContent)));
  keyNow = "BBBB"; log.length = 0; await dw.gmPushCheck(true); ok("an address made for another server's key is made anew", made === 9 && /new/.test(log[1][2]), made + JSON.stringify(log)); keyNow = "AAEC";
  ring = 429; await dw.gmPushTest(); ok("twice at once: it says to wait", /just sent/.test(toast.pop()));
  dw.fetch = () => Promise.resolve({ ok: false, status: 401, json: () => Promise.resolve({}) }); await dw.gmPushCheck(true); ok("refused by the server: it no longer says on, and offers again", !dw.gmPushHere() && dw.gmAlertsMay());
  ok("the words hold no script from an address", !/javascript:/.test(iph.w.SXAlerts("home", "https://x.example/", false)) && /href="https:\/\/x.example\/"/.test(iph.w.SXAlerts("home", "https://x.example/", false)));
  console.log("test_alerts_in_sight: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL 1 " + e.stack); process.exit(1); });
