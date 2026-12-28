// test375 ticket T3 step-up (owner 2026-12-22; queue id ticket-rail, slice 2 of 3). A T3 action (a legal signature, an
// identity record change) is allowed only right after the person confirms it is them with the passkey their device lock
// already uses. check() asks (reason step-up) until gmTicketStepUp asks the lock's passkey (userVerification required, a
// fresh random challenge plus the SHA-256 of the action); then check() allows that one action, once, within 120 seconds.
// A reused, late or other-action proof, or no lock passkey, denies (reason "turn on the lock first"); T4 stays deny.
// A proof is bound to its ticket, dies with the lock, cannot follow an action changed while the passkey is pending, and a
// rejected or null assertion leaves no usable proof. Fake data only.
const fs = require("fs"), path = require("path"), crypto = require("crypto"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const webcrypto = (typeof globalThis.crypto !== "undefined" && globalThis.crypto && globalThis.crypto.subtle)
  ? globalThis.crypto : crypto.webcrypto;
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 200000, net: 150000, exp: 90000,
  sav: 300000, kids: [], ret: 60, example: false, earners: 1, loans: [] };
// a real-looking but fake lock record: rec() only requires id, salt and hash to be non-empty strings
const LOCK = { id: Buffer.from([1, 2, 3, 4]).toString("base64url"), salt: "AQID", hash: "BAUG", idle: 300, at: Date.now() };
// canonical JSON: keys sorted at every depth, undefined omitted, as ops.js canon does
const canon = (v) => {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) return "[" + v.map(canon).join(",") + "]";
  return "{" + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ":" + canon(v[k])).join(",") + "}";
};
const dig = (a) => crypto.createHash("sha256").update(canon(a), "utf8").digest();
const boot = (seed, noLock) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof));
    Object.keys(seed || {}).forEach((k) => w.localStorage.setItem(k, JSON.stringify(seed[k])));
    if (!noLock) w.localStorage.setItem("gm_lock", JSON.stringify(LOCK));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeEventListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => { throw new Error("no Are you sure: Undo instead"); }; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline"));
    Object.defineProperty(w, "crypto", { value: webcrypto, configurable: true });
    w.PublicKeyCredential = function () {};
    w.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable = () => Promise.resolve(true);
    const gets = [];
    Object.defineProperty(w.navigator, "credentials", { configurable: true, value: {
      create: (o) => Promise.resolve({ rawId: new Uint8Array([1, 2, 3, 4]).buffer, getClientExtensionResults: () => ({}) }),
      get: (o) => { gets.push(o.publicKey); return Promise.resolve({ rawId: new Uint8Array([1, 2, 3, 4]).buffer }); }
    } });
    Object.defineProperty(w, "__stepUps", { value: gets, configurable: true });
  } });
const spec = { purpose: "Fake sign and share a deed", scopes: {}, expiry: "2099-12-31T23:59:59.000Z" };
const act = { type: "sign", target: "deed-123" };
const act2 = { type: "delete", target: "note-1" };
const act3 = { type: "share", target: "file-1" };
const dom = boot({});
setTimeout(async () => {
  try {
    const w = dom.window, T = w.gmTicket, S = w.gmTicketStepUp, gets = w.__stepUps;
    ok("window.gmTicketStepUp exists and window.gmTicket.check exists",
      typeof S === "function" && T && typeof T.check === "function");
    if (typeof S !== "function" || !T || typeof T.check !== "function")
      throw new Error("gmTicketStepUp or gmTicket.check is missing");

    const A = T.make(spec);

    // (a) check() on a T3 action asks, reason step-up, before any proof exists
    ok("check(): a T3 action asks before a step-up proof",
      (await T.check(A, act)) === "ask", "ask");
    ok("check(): the ask reason is step-up", T.lastReason === "step-up", String(T.lastReason));

    // (b) the step-up: asks the lock's passkey, userVerification required, a fresh random challenge plus SHA-256 of the action
    const r1 = await S(A, act);
    ok("gmTicketStepUp() succeeds when the lock is on", r1 === "ok", String(r1));
    const g = gets[0];
    ok("gmTicketStepUp() asks the lock passkey with userVerification required",
      g && g.userVerification === "required", g && JSON.stringify({ uv: g.userVerification }));
    ok("gmTicketStepUp() asks the stored credential by its id",
      g && Array.isArray(g.allowCredentials) && g.allowCredentials.length === 1 &&
      g.allowCredentials[0].type === "public-key" &&
      Buffer.from(g.allowCredentials[0].id).equals(Buffer.from([1, 2, 3, 4])),
      g && g.allowCredentials && JSON.stringify(g.allowCredentials.map((c) => ({ t: c.type, i: Buffer.from(c.id).toString("hex") }))));
    const ch = g && Buffer.from(g.challenge);
    ok("gmTicketStepUp() uses a fresh random challenge plus the SHA-256 of the action (64 bytes)",
      ch && ch.length === 64 && ch.subarray(32).equals(dig(act)), ch && ch.toString("hex"));
    // (b) its proof makes check() allow that one action, once
    ok("check(): the proof allows that one action", (await T.check(A, act)) === "allow");
    ok("check(): the proof works once only (reused gives deny)", (await T.check(A, act)) === "deny");

    // the next step-up's fresh random half must differ from the first
    await S(A, act2);
    const ch2 = Buffer.from(gets[1].challenge);
    ok("gmTicketStepUp(): each step-up uses a fresh random challenge",
      !ch2.subarray(0, 32).equals(ch.subarray(0, 32)), ch2.subarray(0, 32).toString("hex"));

    // (c) other-action: a proof for a different action does not allow this one
    ok("check(): a proof for another action gives deny",
      (await T.check(A, act3)) === "deny", "deny");

    // (c) late: a proof older than 120 seconds on the real clock gives deny, without a caller-supplied future time
    const lateNow = w.Date.now; let lateClock = lateNow(), lateProof, lateCheck;
    w.Date.now = () => lateClock;
    try {
      lateProof = await S(A, act3);
      lateClock += 121000;
      lateCheck = await T.check(A, act3);
    } finally { w.Date.now = lateNow; }
    ok("check(): a proof over 120 seconds old gives deny",
      lateProof === "ok" && lateCheck === "deny", "step-up=" + lateProof + ", check=" + lateCheck);

    // A caller's timestamp is for the ticket's validity, never a way to make a stale proof fresh again
    const staleNow = w.Date.now; let staleClock = staleNow(), staleProof, staleCheck;
    w.Date.now = () => staleClock;
    try {
      staleProof = await S(A, act);
      staleClock += 121000;
      staleCheck = await T.check(A, act, 0);
    } finally { w.Date.now = staleNow; }
    ok("check(): caller-supplied now=0 cannot make a stale proof fresh",
      staleProof === "ok" && staleCheck === "deny", "step-up=" + staleProof + ", check=" + staleCheck);

    // (d) no lock passkey: both step-up and check deny, reason "turn on the lock first"
    const dom2 = boot({}, true);
    await new Promise((r) => setTimeout(r, 1500));
    const w2 = dom2.window, T2 = w2.gmTicket, S2 = w2.gmTicketStepUp;
    const A2 = T2.make(spec);
    ok("no lock: gmTicketStepUp() denies with reason 'turn on the lock first'",
      (await S2(A2, act)) === "deny" && T2.lastReason === "turn on the lock first", String(T2.lastReason));
    ok("no lock: check() on a T3 action denies with reason 'turn on the lock first'",
      (await T2.check(A2, act)) === "deny" && T2.lastReason === "turn on the lock first", String(T2.lastReason));

    // (e) T4 stays deny
    ok("check(): a T4 action stays deny", (await T.check(A, { type: "will" })) === "deny");

    // (f) ticket binding: the same action under another ticket needs its own proof
    const B = T.make(Object.assign({}, spec, { purpose: "Fake sign a different deed" }));
    const ticketProof = await S(A, act), otherTicket = await T.check(B, act);
    ok("ticket binding: a proof for one ticket does not allow the same action under another ticket",
      ticketProof === "ok" && A.hash !== B.hash && otherTicket === "deny",
      "step-up=" + ticketProof + ", other ticket check=" + otherTicket);

    // (g) removing the lock after the proof must close it too
    const lockProof = await S(A, act);
    w.localStorage.removeItem("gm_lock");
    const withoutLock = await T.check(A, act);
    ok("lock removed after proof: check() denies with reason 'turn on the lock first'",
      lockProof === "ok" && withoutLock === "deny" && T.lastReason === "turn on the lock first",
      "step-up=" + lockProof + ", check=" + withoutLock + ", reason=" + String(T.lastReason));
    w.localStorage.setItem("gm_lock", JSON.stringify(LOCK));

    // (h) the proof must stay bound to the action whose digest went into the challenge, not a later mutation
    const passkeyGet = w.navigator.credentials.get;
    let releaseAssertion = null, pendingKey = null;
    w.navigator.credentials.get = (o) => {
      pendingKey = o.publicKey;
      return new Promise((resolve) => { releaseAssertion = resolve; });
    };
    const mutable = { type: "sign", target: "deed-before-assertion" }, beforeDigest = dig(mutable);
    const pending = S(A, mutable);
    mutable.target = "deed-after-assertion";
    releaseAssertion({ rawId: new Uint8Array([1, 2, 3, 4]).buffer });
    const pendingResult = await pending, changedAction = await T.check(A, mutable);
    w.navigator.credentials.get = passkeyGet;
    const originalChallenge = pendingKey && Buffer.from(pendingKey.challenge).subarray(32).equals(beforeDigest);
    ok("pending passkey: changing the action cannot create a proof for the changed action",
      originalChallenge && changedAction !== "allow",
      "challenge is original=" + originalChallenge + ", step-up=" + pendingResult + ", changed action check=" + changedAction);

    // (i) a failed retry must not leave the preceding, still-unused proof available to check()
    await S(A, act);
    w.navigator.credentials.get = () => Promise.reject(new Error("fake passkey rejection"));
    const rejected = await S(A, act), afterRejected = await T.check(A, act);
    ok("rejected passkey: denies and leaves no usable proof",
      rejected === "deny" && afterRejected !== "allow",
      "step-up=" + rejected + ", check=" + afterRejected);

    w.navigator.credentials.get = passkeyGet;
    await S(A, act);
    w.navigator.credentials.get = () => Promise.resolve(null);
    const nullAssertion = await S(A, act), afterNull = await T.check(A, act);
    ok("null passkey: denies and leaves no usable proof",
      nullAssertion === "deny" && afterNull !== "allow",
      "step-up=" + nullAssertion + ", check=" + afterNull);
    w.navigator.credentials.get = passkeyGet;

    // (j) only the newest pending attempt may complete: an older, late assertion cannot replace its consumed proof
    const releases = [];
    let newerResult, newerCheck, olderResult, olderCheck;
    w.navigator.credentials.get = () => new Promise((resolve) => { releases.push(resolve); });
    try {
      const olderPending = S(A, act), newerPending = S(A, act2);
      releases[1]({ rawId: new Uint8Array([1, 2, 3, 4]).buffer });
      newerResult = await newerPending;
      newerCheck = await T.check(A, act2);
      releases[0]({ rawId: new Uint8Array([1, 2, 3, 4]).buffer });
      olderResult = await olderPending;
      olderCheck = await T.check(A, act);
    } finally { w.navigator.credentials.get = passkeyGet; }
    ok("out-of-order step-up: a superseded older attempt denies and cannot install a proof",
      newerResult === "ok" && newerCheck === "allow" && olderResult === "deny" && olderCheck !== "allow",
      "newer=" + newerResult + "/" + newerCheck + ", older=" + olderResult + "/" + olderCheck);

    // (k) the 120-second window starts when the challenge is made, not when its assertion eventually returns
    const delayedNow = w.Date.now; let delayedClock = delayedNow(), releaseDelayed, delayedResult, delayedCheck;
    w.Date.now = () => delayedClock;
    w.navigator.credentials.get = () => new Promise((resolve) => { releaseDelayed = resolve; });
    try {
      const delayedPending = S(A, act3);
      delayedClock += 121000;
      releaseDelayed({ rawId: new Uint8Array([1, 2, 3, 4]).buffer });
      delayedResult = await delayedPending;
      delayedCheck = await T.check(A, act3);
    } finally {
      w.Date.now = delayedNow;
      w.navigator.credentials.get = passkeyGet;
    }
    ok("delayed passkey: an assertion over 120 seconds old denies and creates no proof",
      delayedResult === "deny" && delayedCheck !== "allow",
      "step-up=" + delayedResult + ", check=" + delayedCheck);

    // (l) the signed action door also consumes one proof exactly once under concurrent signature verification
    const C = T.make(Object.assign({}, spec, { purpose: "Fake signed decide door" }));
    const signed = await w.gmTicketKey.sign(C), signedStep = await S(C, act);
    const doorResults = await Promise.all([T.decide(C, act), T.decide(C, act)]);
    ok("signed decide(): two concurrent calls consume one proof exactly once",
      typeof signed === "string" && !!signed && signedStep === "ok" &&
      doorResults.filter((r) => r === "allow").length === 1 && doorResults.filter((r) => r === "deny").length === 1,
      "signed=" + (typeof signed === "string" && !!signed) + ", step-up=" + signedStep + ", decisions=" + doorResults.join(","));
  } catch (err) {
    F++; e.push("exception: " + (err && err.stack ? err.stack.split("\n").slice(0, 3).join(" | ") : err));
  }
  console.log("test375 ticket T3 step-up: " + P + " passed, " + F + " failed");
  e.forEach((m) => console.log("  FAIL: " + m));
  process.exit(F ? 1 : 0);
}, 1500);
