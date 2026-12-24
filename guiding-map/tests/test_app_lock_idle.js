// test_app_lock_idle: the Life OS privacy lock also locks an open, untouched screen after the idle time (queue app-lock; threat lifeos-lock lk-i1).
const fs = require("fs"), path = require("path"), nodeCrypto = require("crypto"); const { JSDOM } = require("jsdom");
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL " + m); } };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const b64 = (b) => Buffer.from(b).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const CODE = "ABCD-EFGH-JKLM-NPQR", salt = Buffer.from("fake-salt-fake-1");
const hash = b64(nodeCrypto.pbkdf2Sync("ABCDEFGHJKLMNPQR", salt, 310000, 32, "sha256"));
const REC = { id: b64(Buffer.from("fake-credential-id")), salt: b64(salt), hash, idle: 300, at: 1 };
// a clock the test moves, and the long timers the app arms
let now = Date.now(); const timers = new Map(); let seq = 1e6;
const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://localhost/",
  beforeParse(w) { w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {} }); w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
    w.localStorage.setItem("gm_intro_seen", "true"); w.localStorage.setItem("gm_lock", JSON.stringify(REC));
    Object.defineProperty(w, "crypto", { value: nodeCrypto.webcrypto, configurable: true });
    w.Date.now = () => now;
    const st = w.setTimeout.bind(w), ct = w.clearTimeout.bind(w);
    w.setTimeout = (fn, ms, ...a) => { if (ms >= 30000) { timers.set(++seq, { fn, at: now + ms }); return seq; } return st(fn, ms, ...a); };
    w.clearTimeout = (id) => { if (!timers.delete(id)) ct(id); }; } }).window;
const pass_ = (sec) => { const end = now + sec * 1000; for (;;) { const next = [...timers].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0]; if (!next) break; timers.delete(next[0]); now = next[1].at; next[1].fn(); } now = end; };
const touch = () => w.document.dispatchEvent(new w.Event("pointerdown", { bubbles: true }));
setTimeout(async () => {
  try {
    const d = w.document;
    ok(await w.gmUnlockCode(CODE) === true && !w.gmIsLocked(), "opened with the recovery code");
    pass_(200); touch(); pass_(200);
    ok(!w.gmIsLocked(), "a touch starts the idle time again");
    pass_(101);
    ok(w.gmIsLocked() && !!d.getElementById("gmLock") && d.documentElement.classList.contains("gm-locked"), "untouched for the idle time: the lock screen appears");
    ok(await w.gmUnlockCode("ZZZZ-ZZZZ-ZZZZ-ZZZZ") === false && w.gmIsLocked() && !!d.getElementById("gmLock"), "a wrong unlock is refused");
    ok(await w.gmUnlockCode(CODE) === true && !w.gmIsLocked(), "the right code opens it again");
    w.gmLockIdle(60); pass_(61);
    ok(w.gmIsLocked(), "a shorter idle time counts at once");
  } catch (e) { fail++; console.log("FAIL " + (e && e.stack || e)); }
  console.log("test_app_lock_idle: " + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
}, 300);
