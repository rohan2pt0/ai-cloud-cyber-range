// test371: a ticket names its purpose from a short plain list and the AI models that may act under it
// (owner 2026-12-22; queue id ticket-manifest, slice 1 of 2). make() refuses an unknown purpose code, signs the
// purpose and models so an edit fails closed, and check() denies an action from another model or purpose, or one
// with no model field. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 200000, net: 150000, exp: 90000, sav: 300000,
  kids: [], ret: 60, example: false, earners: 1, loans: [] };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => { throw new Error("no Are you sure: Undo instead"); }; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline"));
  } });
setTimeout(() => {
  try {
    const w = dom.window, T = w.gmTicket;
    if (!T || typeof T.make !== "function") throw new Error("window.gmTicket is missing");
    const CODE_LIST = ["money-plan", "bills", "health-booking", "travel", "papers", "learning", "family", "other"];
    const EXP = "2026-12-31T23:59:59.000Z", NOW = "2026-12-22T10:00:00.000Z";

    ok("gmTicket.PURPOSES is a frozen list of the short plain purpose codes",
      Array.isArray(T.PURPOSES) && Object.isFrozen(T.PURPOSES) && T.PURPOSES.length === CODE_LIST.length &&
      CODE_LIST.every((c) => T.PURPOSES.some((p) => p && p.code === c)),
      JSON.stringify(T.PURPOSES));
    ok("every purpose carries a plain label and is frozen",
      Array.isArray(T.PURPOSES) && T.PURPOSES.every((p) => Object.isFrozen(p) && typeof p.label === "string" && p.label.trim().length > 0),
      JSON.stringify(T.PURPOSES));

    let threw = false;
    try { T.make({ purpose: "not-a-real-purpose", scopes: {}, expiry: EXP, models: ["fake/helper@1"] }); } catch (err) { threw = true; }
    ok("make() throws for an unknown purpose code", threw);

    const spec = { purpose: "bills", scopes: { payments: { max_inr: 20000, max_count: 3 } }, expiry: EXP, models: ["fake/helper@1"] };
    const A = T.make(spec);
    ok("a known purpose code and the allowed models are kept on the ticket",
      A.purpose === "bills" && Array.isArray(A.models) && A.models.length === 1 && A.models[0] === "fake/helper@1",
      JSON.stringify({ purpose: A.purpose, models: A.models }));
    const B = T.make(Object.assign({}, spec, { models: ["fake/other@1"] }));
    ok("changing the allowed models changes the ticket hash", B.hash !== A.hash, A.hash + " vs " + B.hash);
    const C = T.make(Object.assign({}, spec, { purpose: "travel" }));
    ok("changing the purpose code changes the ticket hash", C.hash !== A.hash, A.hash + " vs " + C.hash);

    const act = (model, extra) => Object.assign({ type: "read", target: "Fake file", model: model }, extra || {});
    ok("check() allows an action whose model is on the ticket's list",
      T.check(A, act("fake/helper@1"), NOW) === "allow", T.check(A, act("fake/helper@1"), NOW));
    ok("check() denies an action from a model not on the ticket's list",
      T.check(A, act("fake/other@1"), NOW) === "deny", T.check(A, act("fake/other@1"), NOW));
    ok("check() denies an action with no model field",
      T.check(A, { type: "read", target: "Fake file" }, NOW) === "deny", T.check(A, { type: "read", target: "Fake file" }, NOW));
    const empty = T.make(Object.assign({}, spec, { models: [] }));
    ok("an empty models list allows an action from any named model",
      T.check(empty, act("any/model@9"), NOW) === "allow", T.check(empty, act("any/model@9"), NOW));
    ok("an empty models list still denies an action with no model field",
      T.check(empty, { type: "read", target: "Fake file" }, NOW) === "deny");
    ok("replacing the models list after make fails the signature",
      T.check(Object.assign({}, A, { models: ["fake/other@1"] }), act("fake/other@1"), NOW) === "deny");
    ok("check() denies an action that names another purpose",
      T.check(A, act("fake/helper@1", { purpose: "travel" }), NOW) === "deny",
      T.check(A, act("fake/helper@1", { purpose: "travel" }), NOW));
    ok("check() allows an action that names the ticket's own purpose",
      T.check(A, act("fake/helper@1", { purpose: "bills" }), NOW) === "allow",
      T.check(A, act("fake/helper@1", { purpose: "bills" }), NOW));
  } catch (err) { F++; e.push("threw: " + (err && err.stack || err)); }
  console.log("test371 ticket manifest: " + P + " passed, " + F + " failed");
  if (F) { e.forEach((x) => console.log("  FAIL " + x)); process.exitCode = 1; }
  process.exit();
}, 60);
