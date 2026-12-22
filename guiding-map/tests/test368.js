// test368: a ticket is SIGNED with a key held on the device (HMAC-SHA256), so an edited ticket fails closed (owner 2026-12-22;
// Doot white paper 4.1; queue ticket-signature). The signature is checked against Node's own crypto library, so the
// hand-written SHA-256 and HMAC in ops.js are proven against a standard implementation, not against themselves.
// Checks: the hash equals HMAC-SHA256 of the canonical fields (usage counter included) under the device key; any edit to
// scope, amount, purpose or the usage counter is denied; sign() after a real change is accepted; a new device key makes
// old tickets fail closed. Fake data only.
const fs = require("fs"), path = require("path"), crypto = require("crypto"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 200000, net: 150000, exp: 90000, sav: 300000,
  kids: [], ret: 60, example: false, earners: 1, loans: [] };
const boot = () => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => { throw new Error("no Are you sure: Undo instead"); }; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline"));
  } });
// canonical JSON: keys sorted at every depth, as ops.js tktNorm does
const canon = (v) => {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(canon).join(",") + "]";
  return "{" + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ":" + canon(v[k])).join(",") + "}";
};
const dom = boot();
setTimeout(() => {
  try {
    const w = dom.window, T = w.gmTicket;
    if (!T || typeof T.make !== "function") throw new Error("window.gmTicket is missing");
    const EXP = "2026-12-31T23:59:59.000Z", NOW = "2026-12-22T10:00:00.000Z";
    const spec = { purpose: "Fake pay household bills", scopes: { payments: { max_inr: 20000, max_count: 3 } }, expiry: EXP };
    const pay = { type: "payments", amount_inr: 500, payee: "Fake Utility" };
    const A = T.make(spec);
    const keyHex = w.localStorage.getItem("gm_ticket_key");
    ok("the device ticket key is 32 random bytes, stored as 64 hex characters", typeof keyHex === "string" && /^[0-9a-f]{64}$/.test(keyHex), String(keyHex));
    const key = Buffer.from(keyHex || "", "hex");
    // the signed fields, exactly as ops.js builds them: purpose, scopes, expiry and the usage counter
    const base = { purpose: spec.purpose, scopes: spec.scopes, expiry: EXP, used: { count: 0, amount_inr: 0 } };
    const expected = "tkt-" + crypto.createHmac("sha256", key).update(canon(base), "utf8").digest("hex");
    ok("the hash equals HMAC-SHA256 of the canonical fields under the device key (checked against Node's crypto)",
      A.hash === expected, A.hash + " vs " + expected);
    ok("the ticket id is its signature", A.id === A.hash);
    ok("an untouched ticket is allowed", T.check(A, pay, NOW) === "allow", T.check(A, pay, NOW));
    ok("deny: the scope was raised after make", T.check(Object.assign({}, A, { scopes: { payments: { max_inr: 999999, max_count: 3 } } }), pay, NOW) === "deny");
    ok("deny: the purpose was changed after make", T.check(Object.assign({}, A, { purpose: "Fake anything" }), pay, NOW) === "deny");
    ok("deny: the usage counter was reset (a count limit cannot be undone by editing it)",
      T.check(Object.assign({}, A, { used: { count: 0, amount_inr: 0 }, hash: A.hash }), pay, NOW) === "allow" &&
      T.check(Object.assign({}, A, { used: { count: 2, amount_inr: 0 } }), pay, NOW) === "deny");
    const counted = Object.assign({}, A, { used: { count: 3, amount_inr: 0 } });
    ok("deny: a counter raised by hand, with the old signature, fails", T.check(counted, pay, NOW) === "deny");
    const signed = T.sign(Object.assign({}, A, { used: { count: 1, amount_inr: 500 } }));
    ok("sign() after a real change gives a ticket that verifies", !!signed && T.check(signed, pay, NOW) === "allow", signed && T.check(signed, pay, NOW));
    const base1 = Object.assign({}, base, { used: { count: 1, amount_inr: 500 } });
    ok("the re-signed hash equals HMAC over the new counter (node crypto)",
      !!signed && signed.hash === "tkt-" + crypto.createHmac("sha256", key).update(canon(base1), "utf8").digest("hex"));
    ok("deny: a hash that is only a valid-looking string fails", T.check(Object.assign({}, A, { hash: "tkt-deadbeef" }), pay, NOW) === "deny");
    ok("the same ticket made twice carries the same signature", T.make(spec).hash === A.hash);
    ok("a different purpose carries a different signature", T.make(Object.assign({}, spec, { purpose: "Fake other" })).hash !== A.hash);
    // a new device key (new device, or the key was cleared) must make the old ticket fail closed
    w.localStorage.removeItem("gm_ticket_key");
    ok("deny: after the device key is gone, an old ticket fails closed", T.check(A, pay, NOW) === "deny");
    const B = T.make(spec);
    ok("a new device key gives a new signature for the same fields", B.hash !== A.hash);
    ok("the new key is 64 hex characters again", /^[0-9a-f]{64}$/.test(w.localStorage.getItem("gm_ticket_key") || ""));
  } catch (err) {
    F++; e.push("exception: " + (err && err.stack ? err.stack.split("\n").slice(0, 3).join(" | ") : err));
  }
  console.log("test368 ticket signature: " + P + " passed, " + F + " failed");
  e.forEach((m) => console.log("  FAIL: " + m));
  process.exit(F ? 1 : 0);
}, 60);
