// The one door for acting on a ticket (review of the device-key slice, 2026-12-27): gmTicket.decide always answers with a promise, allows
// only what this device signed, decides on exactly what was verified, and a revoked ticket cannot be signed back to life. Fake data only.
const fs = require("fs"), path = require("path"), crypto = require("crypto"), { JSDOM } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("  FAIL " + n + (d !== undefined ? " :: " + d : "")); } };
const D = path.join(__dirname, ".."), html = fs.readFileSync(path.join(D, "index.html"), "utf8");
const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", beforeParse(w) {
  w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  Object.defineProperty(w, "crypto", { value: crypto.webcrypto, configurable: true }); } }).window;
setTimeout(async () => {
  try {
    const T = w.gmTicket, K = w.gmTicketKey, NOW = "2026-12-22T10:00:00.000Z", pay = { type: "payments", amount_inr: 500, payee: "Fake Utility" };
    const make = () => T.make({ purpose: "Fake bills", scopes: { payments: { max_inr: 20000, max_count: 3 } }, expiry: "2026-12-31T23:59:59.000Z" });
    const old = make(), a = T.decide(old, pay, NOW);
    ok("it always answers with a promise", typeof a.then === "function" && typeof T.decide(null, pay).then === "function");
    ok("an unsigned ticket is never allowed", (await a) === "deny" && T.check(old, pay, NOW) === "allow");
    const t = make(); await K.sign(t);
    ok("a ticket this device signed is allowed", (await T.decide(t, pay, NOW)) === "allow");
    const down = Object.assign({}, t); delete down.sig; T.sign(down);
    ok("taking the signature off does not get it through", (await T.decide(down, pay, NOW)) === "deny");
    const live = Object.assign({}, pay), wait = T.decide(t, live, NOW); live.amount_inr = 4000000; live.new_payee = true;
    ok("a change made during the check changes nothing", (await wait) === "allow");
    ok("the changed action itself is judged on its own", (await T.decide(t, live, NOW)) === "deny");
    const r = make(); T.revoke(r);
    ok("a revoked ticket cannot be signed again", (await K.sign(r)) === null && !r.sig);
    T.revoke(t); ok("a signed ticket can be revoked", (await T.decide(t, pay, NOW)) === "deny");
    const ops = fs.readFileSync(path.join(D, "ops.js"), "utf8");
    ok("nothing in the app acts on check() directly", (ops.match(/gmTicket\.check\(/g) || []).length === 1);
  } catch (e) { F++; console.log("  FAIL exception " + e.stack); }
  console.log("test_ticket_door: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 1500);
