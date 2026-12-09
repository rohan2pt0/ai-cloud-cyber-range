// Never paste the Microsoft client ID again (friction ms-client-id-paste; one-door, zero-setup): the app's own Microsoft id
// (brand.env MS_CLIENT_ID, stamped into the page by build.js) is the default, so Sign in with Microsoft is the only step.
// A pasted id still wins (another edition, a self-hoster), and the paste field folds under "Use a different Microsoft app".
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const brand = fs.readFileSync(path.join(__dirname, "..", "..", "brand.env"), "utf8");
const BUILTIN = ((brand.match(/^MS_CLIENT_ID=(.*)$/m) || [])[1] || "").trim().toLowerCase();
const OWN = "00000000-1111-2222-3333-444444444444";   // obviously fake
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
const d = new JSDOM(html, { runScripts: "dangerously", url: "https://securax.pages.dev/app/", pretendToBeVisual: true,
  beforeParse(w) { w.scrollTo = () => {}; w.URL.createObjectURL = () => "blob:x"; w.fetch = () => Promise.reject(new Error("offline"));
    w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); } });
setTimeout(() => {
  const w = d.window;
  ok(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(BUILTIN), "brand.env carries MS_CLIENT_ID as a GUID");
  ok(w.GM_MS_CLIENT === BUILTIN, "build.js stamps the brand.env id into the page");
  w.localStorage.removeItem("gm_ms_cfg");
  const c = w.gmMsCfg();
  ok(c && c.id === BUILTIN && c.builtin === true, "with nothing pasted, the built-in id is the default");
  const u = new w.URL(w.gmMsAuthUrl(c.id, "abc", ""));
  ok(u.origin + u.pathname === "https://login.microsoftonline.com/common/oauth2/v2.0/authorize", "the /common authorize endpoint");
  ok(u.searchParams.get("client_id") === BUILTIN, "the authorize URL carries the built-in client_id");
  ok(u.searchParams.get("redirect_uri") === "https://securax.pages.dev/app/", "the way back is this page, a registered redirect URI");
  ok(u.searchParams.get("code_challenge_method") === "S256", "PKCE S256");
  w.localStorage.setItem("gm_ms_cfg", JSON.stringify({ id: OWN }));
  const c2 = w.gmMsCfg();
  ok(c2.id === OWN && !c2.builtin, "a pasted id wins over the built-in one");
  ok(new w.URL(w.gmMsAuthUrl(c2.id, "abc", "")).searchParams.get("client_id") === OWN, "and the authorize URL carries the pasted id");
  w.localStorage.removeItem("gm_ms_cfg");
  // The Ops card: one Sign in button in plain sight, the paste folded away.
  const src = fs.readFileSync(path.join(__dirname, "..", "ops.js"), "utf8");
  const card = src.slice(src.indexOf("function msHTML()"), src.indexOf("/* ── 30. Push nudges"));
  ok(/Sign in with Microsoft<\/button>/.test(card), "the card offers Sign in with Microsoft");
  ok(/<details class="ms-own"[^]*<summary>Use a different Microsoft app<\/summary>[^]*\+ field \+ '<\/details>'/.test(card), "the paste field folds under Use a different Microsoft app");
  ok(!/Paste your Azure application \(client\) ID first/.test(src), "the old paste-first refusal is gone");
  console.log("test299 built-in Microsoft id: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1500);
