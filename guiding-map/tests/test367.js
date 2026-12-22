// test367: an agent may act only inside a ticket the person set once (purpose, amount cap, count, expiry) and code says
// allow, ask or deny (owner 2026-12-22; queue id ticket-engine, slice 1 of 5). gmTicket is pure: make() gives the same
// stable hash for the same fields whatever the key order, tier() maps an action to T0 to T4 by a fixed table, and
// check() allows a payment under the cap and count, asks for a new payee or above the T2 amount, and denies after expiry,
// after revoke, past the count, for an unknown field and for any T4 type. Revoked ids only in localStorage gm_tickets.
// Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 200000, net: 150000, exp: 90000, sav: 300000,
  kids: [], ret: 60, example: false, earners: 1, loans: [] };
const boot = (seed) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof));
    Object.keys(seed || {}).forEach((k) => w.localStorage.setItem(k, JSON.stringify(seed[k])));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => { throw new Error("no Are you sure: Undo instead"); }; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline"));
  } });
const dom = boot({});
setTimeout(() => {
  try {
    const w = dom.window, T = w.gmTicket;
    ok("window.gmTicket is exposed", !!(T && typeof T.make === "function" && typeof T.check === "function" && typeof T.tier === "function"));
    if (!T || typeof T.make !== "function") throw new Error("window.gmTicket is missing");
    const EXP = "2026-12-31T23:59:59.000Z", NOW = "2026-12-22T10:00:00.000Z";
    const spec = { purpose: "Fake pay household bills", scopes: { payments: { max_inr: 20000, max_count: 3 } }, expiry: EXP };
    const A = T.make(spec);
    ok("make returns a ticket with a purpose, scopes, expiry and a stable hash",
      A && typeof A.hash === "string" && A.hash.length > 0 && A.purpose === spec.purpose && A.expiry === EXP && A.scopes && A.scopes.payments.max_inr === 20000,
      JSON.stringify(A));
    const B = T.make({ expiry: EXP, scopes: { payments: { max_count: 3, max_inr: 20000 } }, purpose: "Fake pay household bills" });
    ok("same fields give the same hash (key order ignored)", A.hash === B.hash, A.hash + " vs " + B.hash);
    const C = T.make(Object.assign({}, spec, { purpose: "Fake pay a different bill" }));
    ok("a different purpose gives a different hash", A.hash !== C.hash, A.hash + " vs " + C.hash);
    ok("the same instant as a Date gives the same hash", T.make(Object.assign({}, spec, { expiry: new w.Date(EXP) })).hash === A.hash);
    const D = T.make(Object.assign({}, spec, { payees: ["Fake Shop"] }));
    ok("a payee list is part of a ticket: a listed payee is allowed", T.check(D, { type: "payments", amount_inr: 1000, payee: "Fake Shop" }, NOW) === "allow");
    ok("ask: a payee not on the ticket's list", T.check(D, { type: "payments", amount_inr: 1000, payee: "Fake Other" }, NOW) === "ask");

    // fixed tier table
    ok("tier: a read is T0", T.tier({ type: "read" }) === "T0", T.tier({ type: "read" }));
    ok("tier: a reminder is T1", T.tier({ type: "reminder" }) === "T1", T.tier({ type: "reminder" }));
    ok("tier: a payment is T2", T.tier({ type: "payments" }) === "T2", T.tier({ type: "payments" }));
    ok("tier: a transfer is T3", T.tier({ type: "transfer" }) === "T3", T.tier({ type: "transfer" }));
    ["will", "property", "nomination", "vote"].forEach((t) =>
      ok("tier: " + t + " is T4", T.tier({ type: t }) === "T4", T.tier({ type: t })));

    // check: allow, ask, deny
    const pay = { type: "payments", amount_inr: 1000, payee: "Fake Shop" };
    ok("allow: a payment under the cap and count, before expiry", T.check(A, pay, NOW) === "allow", T.check(A, pay, NOW));
    ok("allow: same action at the exact count below the max", T.check(T.sign(Object.assign({}, A, { used: { count: 2, amount_inr: 0 } })), pay, NOW) === "allow");
    ok("ask: a new payee", T.check(A, Object.assign({}, pay, { new_payee: true }), NOW) === "ask", T.check(A, Object.assign({}, pay, { new_payee: true }), NOW));
    ok("ask: above the T2 amount", T.check(A, { type: "payments", amount_inr: T.T2_MAX_INR + 1, payee: "Fake Shop" }, NOW) === "ask",
      T.check(A, { type: "payments", amount_inr: T.T2_MAX_INR + 1, payee: "Fake Shop" }, NOW));
    ok("deny: above the ticket's own cap", T.check(A, { type: "payments", amount_inr: 25000, payee: "Fake Shop" }, NOW) === "deny");
    ok("deny: after expiry", T.check(A, pay, "2027-01-01T00:00:00.000Z") === "deny", T.check(A, pay, "2027-01-01T00:00:00.000Z"));
    ok("deny: past the count", T.check(Object.assign({}, A, { used: { count: 3, amount_inr: 0 } }), pay, NOW) === "deny");
    ok("deny: a malformed used count fails closed", T.check(Object.assign({}, A, { used: { count: NaN, amount_inr: 0 } }), pay, NOW) === "deny");
    ok("deny: past the ticket's total amount", T.check(Object.assign({}, A, { used: { count: 1, amount_inr: 19500 } }), pay, NOW) === "deny");
    ok("allow: a payment that lands exactly on the total cap", T.check(T.sign(Object.assign({}, A, { used: { count: 1, amount_inr: 19000 } })), pay, NOW) === "allow");
    ok("deny: a tampered ticket (cap raised after make) fails the hash", T.check(Object.assign({}, A, { scopes: { payments: { max_inr: 999999, max_count: 3 } } }), pay, NOW) === "deny");
    ok("deny: a tampered hash fails verification", T.check(Object.assign({}, A, { hash: "tkt-deadbeef" }), pay, NOW) === "deny");
    ok("deny: an unknown field on the action", T.check(A, Object.assign({}, pay, { surprise: "x" }), NOW) === "deny");
    ["will", "property", "nomination", "vote"].forEach((t) =>
      ok("deny: any T4 type (" + t + ")", T.check(A, { type: t }, NOW) === "deny", T.check(A, { type: t }, NOW)));
    ok("deny: an unknown type", T.check(A, { type: "teleport" }, NOW) === "deny");

    // revoke: stored id only
    ok("revoke returns true and stores only the revoked id", T.revoke(A) === true && JSON.stringify(JSON.parse(w.localStorage.getItem("gm_tickets"))) === JSON.stringify([A.hash]),
      w.localStorage.getItem("gm_tickets"));
    ok("deny: after revoke", T.check(A, pay, NOW) === "deny");
    ok("a different ticket is still allowed after another is revoked", T.check(C, pay, NOW) === "allow");
  } catch (err) { F++; e.push("threw: " + (err && err.stack || err)); }
  console.log("test367 ticket engine: " + P + " passed, " + F + " failed");
  if (F) { e.forEach((x) => console.log("  FAIL " + x)); process.exitCode = 1; }
  process.exit();
}, 1500);
