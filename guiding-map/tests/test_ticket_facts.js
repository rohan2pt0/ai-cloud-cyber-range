// What an agent may know about you (owner 2026-12-22; queue id ticket-predicates, slice 2): only the yes/no facts your ticket names, never a birth date, an exact age, a name or an ID number. Fake data only.
const fs = require("fs"), path = require("path"), crypto = require("crypto"), { JSDOM } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("  FAIL " + n + (d !== undefined ? " :: " + d : "")); } };
const w = new JSDOM(fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", beforeParse(w) {
  w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
  w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  Object.defineProperty(w, "crypto", { value: crypto.webcrypto, configurable: true }); } }).window;
setTimeout(async () => {
  try {
    const T = w.gmTicket, K = w.gmTicketKey, NOW = "2026-12-22T10:00:00.000Z", LATE = "2027-02-01T10:00:00.000Z", J = JSON.stringify;
    const make = (facts, more) => T.make(Object.assign({ purpose: "Fake scheme check", scopes: { facts }, expiry: "2027-01-31T00:00:00.000Z" }, more)), signed = async (...a) => { const t = make(...a); await K.sign(t); return t; };
    const old = { name: "Fake Elder", dob: "1950-03-03", age: 76, aadhaar: "fake", pan: "fake", role: "parent" }, kid = { name: "Fake Child", age: 12, student: true };
    const t = await signed(["age60plus", "student"]);
    ok("exactly the facts the ticket names, as yes or no", J(await T.read(t, old, NOW)) === J({ age60plus: true, student: false }) && J(await T.read(t, kid, NOW)) === J({ age60plus: false, student: true }), J(await T.read(t, old, NOW)));
    const raw = await signed(["dob", "age", "aadhaar", "pan", "name", "toString", "__proto__", "age70plus"]), said = await T.read(raw, old, NOW);
    ok("a birth date, an age, a name or a number is never told, even when a ticket asks", J(said) === J({ age70plus: true }), J(said));
    ok("nor can they be asked for as an action", ["dob", "age", "aadhaar", "pan", "name"].every(type => T.check(make(["age60plus"]), { type }, NOW) === "deny"));
    ok("an age nobody gave is not said, not even as a no", J(await T.read(t, { role: "me", age: 30, assumed: true }, NOW)) === J({ student: false }));
    ok("no facts in the ticket, or no person: nothing", J(await T.read(await signed(undefined), old, NOW)) === "{}" && J(await T.read(t, null, NOW)) === "{}" && J(await T.read(await signed("age60plus"), old, NOW)) === "{}");
    ok("an ended ticket tells nothing", J(await T.read(t, old, LATE)) === "{}"); ok("nor one this device did not sign", J(await T.read(make(["age60plus"]), old, NOW)) === "{}" && J(await T.read(null, old, NOW)) === "{}");
    const wider = JSON.parse(J(t)); wider.scopes.facts.push("age70plus"); ok("adding a fact breaks the ticket: the list is part of what was signed", J(await T.read(wider, old, NOW)) === "{}" && T.digest(wider) !== t.hash);
    const only = await signed(["age60plus"], { models: ["fake/model"] }); ok("a ticket for one model answers only that model", J(await T.read(only, old, NOW)) === "{}" && J(await T.read(only, old, NOW, "fake/model")) === J({ age60plus: true }));
    T.revoke(t); ok("a ticket taken back tells nothing", J(await T.read(t, old, NOW)) === "{}");
  } catch (e) { F++; console.log("  FAIL exception " + e.stack); }
  console.log("test_ticket_facts: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 1500);
