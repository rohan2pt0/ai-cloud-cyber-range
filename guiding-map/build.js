// Rebuilds the self-contained index.html after editing ops.js.
// Usage: node build.js
//
// Inlines ops.js between the marker's <script> and the Failsafe <script>, using plain
// string slicing (NOT String.replace with the ops as the replacement) — replacement
// strings interpret $-sequences ($&, $', $1, $$), and ops.js contains regex literals with
// `$`, which previously caused the ops block to be duplicated and leak as raw page text.
// This version is $-safe and self-heals a previously corrupted index.html.
const fs = require("fs");
// Every built file is written beside its place and then moved in whole. A full disk once cut index.html short; the build then kept its own damaged ending
// and the page lost its start-up safety net (2026-12-29).
const put = (f, d) => { const t = f + ".part"; try { fs.writeFileSync(t, d); } catch (e) { try { fs.unlinkSync(t); } catch (x) { /* it was never made */ } throw e; } fs.renameSync(t, f); };
process.chdir(__dirname);   // works from any folder, as the docs print it (the nightly translation failed two nights on this)
// The sealed store (vault.js; threat model lifeos-vault) must be the page's FIRST script: the app reads its state when it
// starts, so the storage layer is in place before any read. Re-running the build replaces the block, never stacks it.
// The estate's one crypto helper (shared/seal.js, SXSeal) goes just before it, so the store seals with the same code as the kit apps.
const SEAL_FILE = require("path").join(__dirname, "shared", "seal.js");
if (!fs.existsSync(SEAL_FILE)) { console.error("The shared crypto helper (shared/seal.js) is missing — aborting."); process.exit(1); }
// The guard notices a page the browser killed (shared/guard.js, SXGuard): in the head here, and on hub, govern and the command door too.
const GUARD_JS = fs.readFileSync(require("path").join(__dirname, "shared", "guard.js"), "utf8");
put(require("path").join(__dirname, "command", "guard.js"), GUARD_JS);
// First of all: somewhere to write, whatever the browser allows (shared/keep.js, SXKeep).
const VAULT_JS = (fs.readFileSync(require("path").join(__dirname, "shared", "keep.js"), "utf8") + GUARD_JS + fs.readFileSync(SEAL_FILE, "utf8") + fs.readFileSync("vault.js", "utf8"))
.replace(/<\/(script)/gi, "<\\/$1");
const VAULT_RE = /<script id="gmVaultJs">[\s\S]*?<\/script>\n/;
const html0 = fs.readFileSync("index.html", "utf8");
const VAULT_TAG = '<script id="gmVaultJs">\n' + VAULT_JS + '</script>\n';
// Where the page may send anything (shared/egress.js): the last thing in the small script that follows the opening picture, so the first paint does not wait for it, and
// before the app itself.
// The way to the person's own pages (shared/way.js) travels in the same block, so no page can have links to a machine and not have it.
const WAY_JS = fs.readFileSync(require("path").join(__dirname, "shared", "way.js"), "utf8");
put(require("path").join(__dirname, "command", "way.js"), WAY_JS);
const EG_A = "/* gm:egress */\n", EG_B = "/* gm:egress end */\n", EGRESS_JS = EG_A + fs.readFileSync(require("path").join(__dirname, "shared", "egress.js"), "utf8").replace(/<\/(script)/gi, "<\\/$1") + WAY_JS + EG_B;
// The example life (shared/demo.js) goes with it in the Life OS alone; the other pages do not carry its weight.
const EG_LIFE = EG_A + fs.readFileSync(require("path").join(__dirname, "shared", "demo.js"), "utf8").replace(/<\/(script)/gi, "<\\/$1") + EGRESS_JS.slice(EG_A.length, -EG_B.length) + fs.readFileSync(require("path").join(__dirname, "shared", "do.js"), "utf8") + EG_B;   // what a tap does, without inline code: heard before anything else is drawn
const html1 = VAULT_RE.test(html0) ? html0.replace(VAULT_RE, () => VAULT_TAG) : html0.replace('<meta charset="UTF-8">\n', () => '<meta charset="UTF-8">\n' + VAULT_TAG);
const SCENE_1 = html1.indexOf("</script>", html1.indexOf("<style>#gmOpen")) + 9, SCENE_END = html1.indexOf("</script>", SCENE_1), EG_AT = html1.indexOf(EG_A);
const html = EG_AT >= 0 ? html1.slice(0, EG_AT) + EG_LIFE + html1.slice(html1.indexOf(EG_B, EG_AT) + EG_B.length) : html1.slice(0, SCENE_END) + "\n" + EG_LIFE + html1.slice(SCENE_END);
if (!html.includes('<script id="gmVaultJs">') || html.indexOf("<style>#gmOpen") < 0) { console.error("Could not place the sealed store (vault.js) in the head — aborting."); process.exit(1); }
const ops = fs.readFileSync("ops.js", "utf8");

const MARK = "<!-- ops.js INLINED below by build.js";
const OPEN = "<script>\n";
const FAILSAFE = "<script>\n/* Failsafe";

const markAt = html.indexOf(MARK);
if (markAt < 0) { console.error("Marker not found — aborting, nothing changed."); process.exit(1); }
const openAt = html.indexOf(OPEN, markAt);
if (openAt < 0) { console.error("Opening <script> after marker not found — aborting."); process.exit(1); }
// Use the LAST Failsafe block as the clean tail, so any prior duplication/corruption
// between the ops script and the final Failsafe is discarded.
const failsafeAt = html.lastIndexOf(FAILSAFE);
if (failsafeAt < 0 || failsafeAt < openAt) { console.error("Failsafe block not found — aborting."); process.exit(1); }

const before = html.slice(0, openAt + OPEN.length);   // …marker + "<script>\n"
if (!/<\/script>\s*<\/body>\s*<\/html>\s*$/.test(html)) { console.error("index.html ends too early (a write was cut short). Restore it from git, then build again. Nothing changed."); process.exit(1); }
const tail = html.slice(failsafeAt);                  // "<script>\n/* Failsafe … </script>" + rest
// Life OS languages: every guiding-map/i18n/lifeos.<lang>.json is inlined as window.GM_I18N, so they work offline and from file://.
const I18N_DIR = require("path").join(__dirname, "i18n"), CATS = {};
if (fs.existsSync(I18N_DIR)) fs.readdirSync(I18N_DIR).filter(f => /^lifeos\.[a-z]{2}\.json$/.test(f)).sort().forEach(f => { CATS[f.split(".")[1]] = JSON.parse(fs.readFileSync(require("path").join(I18N_DIR, f), "utf8")); });
// The other languages are one file each (i18n/more/<lang>.json), fetched only by the person who chooses one, then kept offline.
const MORE_DIR = require("path").join(I18N_DIR, "more"), MORE = fs.existsSync(MORE_DIR) ? fs.readdirSync(MORE_DIR).filter(f => /^[a-z]{2}\.json$/.test(f)).sort().map(f => f.slice(0, 2)) : [];
const I18N_JS = "window.GM_I18N = " + JSON.stringify(CATS).replace(/<\/(script)/gi, "<\\/$1") + ";\nwindow.GM_I18N_MORE = " + JSON.stringify(MORE) + ";\n";
// Life systems: the recipes (facts, systems, projects, sources) travel with the app as window.GM_SYSTEMS, so they work offline.
const SYS_FILE = require("path").join(__dirname, "systems", "systems.json");
const SYSTEMS = fs.existsSync(SYS_FILE) ? JSON.parse(fs.readFileSync(SYS_FILE, "utf8")) : { systems: [], events: [], facts: [], sources: {} };
const SYS_JS = "window.GM_SYSTEMS = " + JSON.stringify(SYSTEMS).replace(/<\/(script)/gi, "<\\/$1") + ";\n";
// Savings levers: the verified ways to cut costs and tax travel with the app as window.GM_LEVERS, so they work offline.
const LEV_FILE = require("path").join(__dirname, "levers", "levers.json");
const LEVERS = fs.existsSync(LEV_FILE) ? JSON.parse(fs.readFileSync(LEV_FILE, "utf8")) : { levers: [] };
const LEV_JS = "window.GM_LEVERS = " + JSON.stringify(LEVERS).replace(/<\/(script)/gi, "<\\/$1") + ";\n";
// The landlord desk: duties, rules and ready messages for a let-out home (window.GM_LANDLORD), offline like the levers.
const LL_FILE = require("path").join(__dirname, "levers", "landlord.json");
const LANDLORD = fs.existsSync(LL_FILE) ? JSON.parse(fs.readFileSync(LL_FILE, "utf8")) : { duties: [] };
const LL_JS = "window.GM_LANDLORD = " + JSON.stringify(LANDLORD).replace(/<\/(script)/gi, "<\\/$1") + ";\n";
// The expert council's household systems (window.GM_COUNCIL), offline like the levers.
const CO_FILE = require("path").join(__dirname, "levers", "council.json");
const COUNCIL = fs.existsSync(CO_FILE) ? JSON.parse(fs.readFileSync(CO_FILE, "utf8")) : { spof: [] };
const CO_JS = "window.GM_COUNCIL = " + JSON.stringify(COUNCIL).replace(/<\/(script)/gi, "<\\/$1") + ";\n";
// The renewals desk: the things that expire travel with the app (window.GM_RENEWALS), offline like the levers.
const RENEW_FILE = require("path").join(__dirname, "levers", "renewals.json");
const RENEWALS = fs.existsSync(RENEW_FILE) ? JSON.parse(fs.readFileSync(RENEW_FILE, "utf8")) : { renewals: [] };
const RENEW_JS = "window.GM_RENEWALS = " + JSON.stringify(RENEWALS).replace(/<\/(script)/gi, "<\\/$1") + ";\n";
// A thought for the day: the seed lines travel with the app (window.GM_THOUGHTS), offline like the renewals.
const THOUGHT_FILE = require("path").join(__dirname, "thoughts", "thoughts.json");
const THOUGHTS = fs.existsSync(THOUGHT_FILE) ? JSON.parse(fs.readFileSync(THOUGHT_FILE, "utf8")) : { thoughts: [] };
const THOUGHT_JS = "window.GM_THOUGHTS = " + JSON.stringify(THOUGHTS).replace(/<\/(script)/gi, "<\\/$1") + ";\n";
// Threats in the news: the curated drills travel with the app (offline); the hosted intel.json adds live headlines and ranking.
const INTEL_FILE = require("path").join(__dirname, "..", "intel", "threat-patterns.json");
const INTEL_LIB = fs.existsSync(INTEL_FILE) ? JSON.parse(fs.readFileSync(INTEL_FILE, "utf8")) : { patterns: [] };
const INTEL = { version: INTEL_LIB.version || 1, generated: "", heat_days: 30, patterns: INTEL_LIB.patterns.map(p => ({ id: p.id, name: p.name, where: p.where, severity: p.severity, story: p.story, signs: p.signs, drills: p.drills, heat: 0, news: [] })) };
const INTEL_JS = "window.GM_INTEL = " + JSON.stringify(INTEL).replace(/<\/(script)/gi, "<\\/$1") + ";\n";
// The built-in Microsoft app (one-door, zero-setup; friction ms-client-id-paste): brand.env MS_CLIENT_ID, or the same name
// in the environment (which wins), so Sign in with Microsoft needs no Azure portal and no paste. It is a public identifier
// (it travels in every sign-in address), never a secret. Only a GUID is accepted; anything else ships no default.
const MS_CLIENT = (() => {
  let v = process.env.MS_CLIENT_ID || "";
  const BRAND = require("path").join(__dirname, "..", "brand.env");
  if (!v && fs.existsSync(BRAND)) fs.readFileSync(BRAND, "utf8").split(/\r?\n/).forEach(l => { const m = l.split(" #")[0].match(/^\s*MS_CLIENT_ID\s*=\s*(.*?)\s*$/); if (m) v = m[1].replace(/^["']|["']$/g, ""); });
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v) ? v.toLowerCase() : "";
})();
const MS_JS = "window.GM_MS_CLIENT = " + JSON.stringify(MS_CLIENT) + ";\n";
// The SecuRAX shared look (guiding-map/shared/lux.css): ONE source every app builds in (reuse-first). It loads before the
// app's own styles, so an app adds context on top and never keeps a private copy of a shared primitive.
const SX_FILE = require("path").join(__dirname, "shared", "lux.css");
// The shared sans (Google Sans Flex, SIL OFL 1.1, guiding-map/fonts; owner 2026-12-01: "the professionalism of their
// typography") rides with the shared look as a data URI, so it works offline. One variable file (Latin), weights 100-1000.
const SX_FONT = "/* Google Sans Flex, SIL Open Font License 1.1: guiding-map/fonts/GoogleSansFlex-OFL.txt */@font-face{font-family:'Google Sans Flex';font-style:normal;font-weight:100 1000;font-display:swap;src:url(data:font/woff2;base64," + fs.readFileSync(require("path").join(__dirname, "fonts", "GoogleSansFlex-Latin.woff2")).toString("base64") + ") format('woff2')}\n";
const SX_JS = fs.existsSync(SX_FILE) ? "(function(){try{var s=document.createElement('style');s.id='sxLux';s.textContent=" + JSON.stringify(SX_FONT + fs.readFileSync(SX_FILE, "utf8")).replace(/<\/(style|script)/gi, "<\\/$1") + ";document.head.appendChild(s);}catch(e){}})();\n" : "";
// The SecuRAX shared scripts (shared/*.js: the night sky, touch and light): the same engines every app builds in (reuse-first).
const SHARED_DIR = require("path").join(__dirname, "shared");
const SKY_JS = fs.readdirSync(SHARED_DIR).filter(f => f.endsWith(".js") && !["seal.js", "keep.js", "demo.js", "egress.js", "do.js"].includes(f)).sort()   // seal.js is already in the head
  .map(f => fs.readFileSync(require("path").join(SHARED_DIR, f), "utf8").replace(/<\/(script)/gi, "<\\/$1")).join("\n") + "\n";
const DOOR_JS = ["door-logic.js", "door.js"].map(f => fs.readFileSync(require("path").join(__dirname, "command", f), "utf8").replace(/<\/(script)/gi, "<\\/$1")).join("\n") + "\n";
// Find (owner 2026-12-29): the search engine and the date reader (vendor/, MIT) and what is on every screen (find-index.json, made by
// tests/find_crawl.js) are a file of their own, find.js, fetched once the app has opened: the first download stays inside its budget.
const V = f => fs.readFileSync(require("path").join(__dirname, "vendor", f), "utf8") + "\n", IDX = require("path").join(__dirname, "find-index.json");
const FIND_FILE = V("minisearch.min.js") + V("chrono-en.min.js") + "window.GM_FIND_INDEX = " + (fs.existsSync(IDX) ? JSON.stringify(JSON.parse(fs.readFileSync(IDX, "utf8"))) : "{}") + ";\n";
put(require("path").join(__dirname, "find.js"), FIND_FILE);
const FIND_JS = "window.GM_FIND_SRC = \"find.js?h=" + require("crypto").createHash("sha256").update(FIND_FILE).digest("hex").slice(0, 12) + "\";\n";
// The list of apps is opened on a phone far from the machine: the same look, without the notes to its makers (about 8 KB less on the way).
const SX_LEAN = SX_JS.replace(/\/\*(?! Google Sans)(?:(?!\*\/)[\s\S])*\*\/(?:\\n)?/g, "");
const built = before + SX_JS + SKY_JS + DOOR_JS + I18N_JS + MS_JS + SYS_JS + LEV_JS + LL_JS + CO_JS + RENEW_JS + THOUGHT_JS + INTEL_JS + FIND_JS + ops + "\n</script>\n" + tail;

// Stamp the visible version badge from the repo's single source of truth (../VERSION) so the app can
// never show a version the product doesn't have. (It once said "v13.0.2" — a hardcoded legacy string.)
const VERSION_FILE = require("path").join(__dirname, "..", "VERSION");
if (!fs.existsSync(VERSION_FILE)) { console.error("VERSION file not found at " + VERSION_FILE + " — aborting."); process.exit(1); }
const VERSION = fs.readFileSync(VERSION_FILE, "utf8").trim();
const BADGE = /(id="app_ver"[^>]*>)v[^<]*(<\/span>)/;
if (!BADGE.test(built)) { console.error('Version badge (id="app_ver") not found in index.html — aborting.'); process.exit(1); }
const out = built.replace(BADGE, (_m, open, close) => open + "v" + VERSION + close);   // fn replacer: $-safe

// The page's own rule about code (2026-12-29): only the scripts built here, by their fingerprint, and files from this same address. Anything put into the page later does
// not run. It sits in the page itself, so it holds on the owner's server and in the phone apps too; tools/pages_csp.py writes the fuller policy for the public copy.
const RULE = /\n<meta http-equiv="Content-Security-Policy" content="[^"]*">/, bare = out.replace(RULE, "");
const printsOf = page => [...new Set([...page.matchAll(/<!--[\s\S]*?-->|<(script|style)\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/\1\s*>/gi)].filter(m => (m[1] || "").toLowerCase() === "script" && !/\bsrc\s*=/i.test(m[2]) && !/\btype\s*=\s*["']?[^"'\s>]*json/i.test(m[2]))
  .map(m => "'sha256-" + require("crypto").createHash("sha256").update(m[3]).digest("base64") + "'"))].sort().join(" ");
put("index.html", bare.replace(/<meta charset="UTF-8">/, t => t + "\n<meta http-equiv=\"Content-Security-Policy\" content=\"script-src 'self' 'wasm-unsafe-eval' " + printsOf(bare) + "; worker-src 'self' blob:; object-src 'none'; base-uri 'self'\">"));
{ // the incident clock's rules: the very files the machine uses (governance/regulators), in one, so the phone has them with no signal
  const p = require("path"), d = p.join(__dirname, "../governance/regulators"), all = {};
  if (fs.existsSync(d)) { for (const f of fs.readdirSync(d).filter(f => f.endsWith(".json") && !f.endsWith(".example.json")).sort()) { const r = JSON.parse(fs.readFileSync(p.join(d, f), "utf8")); all[r.id] = r; } put(p.join(__dirname, "clock", "rules.json"), JSON.stringify(all) + "\n"); }
}
// The subscribe feed (calendar.ics): the same writer and registry as the download, taken from ops.js, so the UIDs and
// SEQUENCE numbers can never differ. A fixed DTSTAMP keeps the committed file unchanged until the registry changes.
const icsFrom = ops.indexOf("  function icsDate("), icsTo = ops.indexOf("  // Subscribe once:");
if (icsFrom < 0 || icsTo < icsFrom) { console.error("Calendar writer not found in ops.js — aborting."); process.exit(1); }
const feedWin = {};
require("vm").runInNewContext(ops.slice(icsFrom, icsTo), { window: feedWin, location: { origin: "", protocol: "file:" }, G: () => null });
put("calendar.ics", feedWin.gmCalendarICS("rhythm").replace(/DTSTAMP:\w+/g, "DTSTAMP:20260101T000000"));
console.log("index.html rebuilt with current ops.js (" + ops.length + " chars).");

// The Command Center (hub.html) wears the same shared look: write the one SX_JS block between its
// <!-- sx-lux:start --> and <!-- sx-lux:end --> markers, by plain string slicing (never a replace
// with SX_JS as the replacement, which would interpret its $-sequences). Re-running build.js
// replaces the block, so it is never duplicated.
if (SX_JS) {
  const HUB_START = "<!-- sx-lux:start -->", HUB_END = "<!-- sx-lux:end -->";
  const hub = fs.readFileSync("hub.html", "utf8");
  const hs = hub.indexOf(HUB_START), he = hub.indexOf(HUB_END);
  if (hs < 0 || he < 0 || he < hs) { console.error("hub.html sx-lux markers not found — aborting, nothing changed."); process.exit(1); }
  const hubOut = hub.slice(0, hs + HUB_START.length) + "\n<script>\n" + SX_LEAN + GUARD_JS + "</script>\n" + hub.slice(he);   // a script, never bare text in the page
  put("hub.html", hubOut);
  console.log("hub.html shared look rebuilt (" + SX_LEAN.length + " chars).");
}

// The Govern page (govern.html) wears the same shared look and carries the Govern catalogue inline, so it works
// hosted and offline. Both blocks are written by plain string slicing (never a replace with the payload, which
// would interpret its $-sequences), and re-running build.js replaces each block, so neither is ever duplicated.
if (SX_JS) {
  const GOV_CAT_FILE = require("path").join(__dirname, "..", "governance", "govern.json");
  const GOV_CAT = fs.existsSync(GOV_CAT_FILE) ? JSON.parse(fs.readFileSync(GOV_CAT_FILE, "utf8")) : { capabilities: [] };
  const GOV_JS = "window.GM_GOVERN = " + JSON.stringify(GOV_CAT).replace(/<\/(script)/gi, "<\\/$1") + ";\n";
  const fillBlock = (text, start, end, payload, label) => {
    const s = text.indexOf(start), e = text.indexOf(end);
    if (s < 0 || e < 0 || e < s) { console.error(label + " markers not found — aborting, nothing changed."); process.exit(1); }
    return text.slice(0, s + start.length) + "\n<script>\n" + payload + "</script>\n" + text.slice(e);
  };
  let gov = fs.readFileSync("govern.html", "utf8");
  gov = fillBlock(gov, "<!-- sx-govern:start -->", "<!-- sx-govern:end -->", GOV_JS, "govern.html sx-govern");
  gov = fillBlock(gov, "<!-- sx-lux:start -->", "<!-- sx-lux:end -->", GUARD_JS + SX_JS, "govern.html sx-lux");
  put("govern.html", gov);
  // Both pages read the same storage as the app, so the same rule says where they may send anything (queue egress-every-page), first in their head.
  for (const page of ["hub.html", "govern.html"]) put(page, fillBlock(fs.readFileSync(page, "utf8"), "<!-- sx-egress:start -->", "<!-- sx-egress:end -->", "window.SX_OWN_ONLY = 1;\n" + EGRESS_JS, page + " sx-egress"));
  console.log("govern.html catalogue and shared look rebuilt.");
}

// The Command Center door (command/index.html) wears the same shared look: write command/lux.css (the shared font-face
// plus shared/lux.css) as one file the door links before its own door.css, under its strict CSP (no inline styles).
if (fs.existsSync(SX_FILE)) {
  const CMD_LUX = require("path").join(__dirname, "command", "lux.css");
  // The door's CSP allows fonts only from itself (font-src 'self'), never a data: URI: so the font goes out as its own file,
  // sans.woff2, and the face points at it (review fix: a data: font there would be silently refused).
  const fontB64 = (SX_FONT.match(/base64,([A-Za-z0-9+\/=]+)\)/) || [])[1];
  if (!fontB64) { console.error("the shared font face has no base64 woff2 in it — aborting the door build."); process.exit(1); }
  put(require("path").join(__dirname, "command", "sans.woff2"), Buffer.from(fontB64, "base64"));
  put(CMD_LUX, SX_FONT.replace(/url\(data:font\/woff2;base64,[A-Za-z0-9+\/=]+\)/, 'url("sans.woff2")') + fs.readFileSync(SX_FILE, "utf8"));
  console.log("command/lux.css shared look rebuilt.");
}

// All apps, Govern and the story read what the app keeps, so they carry the same rule about code (queue egress-every-page): only the scripts shipped here, each by its
// fingerprint, and files from this address. It has its own name (#sxCode), because the published copy's plain tag is how a page knows it is public.
// Where that plain tag is there, it already holds the fingerprints of the copy as it was published (shortened), so this one steps aside: two lists would refuse the page's own scripts.
// All apps is published word for word (test_pwa_publish), so its source carries no tag: its rule about addresses, at the top of the head, lays the same rule down before the page itself runs.
{ const open = "<!-- sx-egress:start -->\n<script>\n", close = "</script>\n<!-- sx-egress:end -->", mark = /(?:if \([^\n]{0,140}?\) )?\(function \(\) \{ var m = document\.createElement\("meta"\); m\.id = "sxCode";[^\n]*\n/;
  const page = fs.readFileSync("hub.html", "utf8").replace(/\n<meta id="sxCode"[^>]*>/, "").replace(mark, ""), s = page.indexOf(open), e = page.indexOf(close);
  if (s < 0 || e < s || (page.slice(0, s).match(/<script/g) || []).length > 1 || /<body/.test(page.slice(0, s))) { console.error("hub.html: the rule about addresses is not at the top of the head. Nothing changed."); process.exit(1); }
  const rest = page.slice(0, s) + page.slice(e + close.length);   // every script but this one, which is already running
  put("hub.html", page.slice(0, s + open.length) + 'if (!document.querySelector(\'meta[http-equiv="Content-Security-Policy"]:not(#sxEgress):not(#sxCode)\')) (function () { var m = document.createElement("meta"); m.id = "sxCode"; m.httpEquiv = "Content-Security-Policy"; m.content = "script-src \'self\' ' + printsOf(rest) + "; worker-src 'self'; object-src 'none'; base-uri 'self'\"; document.head.appendChild(m); })();\n" + page.slice(s + open.length)); }
for (const page of ["govern.html", "story.html"]) {
  const own = /\n<meta id="sxCode"[^>]*>/, text = fs.readFileSync(page, "utf8").replace(own, "");
  if (!/<meta charset="utf-8">/i.test(text)) { console.error(page + ": no charset line to stand the rule after. Nothing changed."); process.exit(1); }
  put(page, text.replace(/<meta charset="utf-8">/i, m => m + "\n<meta id=\"sxCode\" http-equiv=\"Content-Security-Policy\" content=\"script-src 'self' " + printsOf(text) + "; worker-src 'self'; object-src 'none'; base-uri 'self'\">"));
}
