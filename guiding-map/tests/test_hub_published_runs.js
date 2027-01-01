// test_hub_published_runs (2027-01-01: the published All apps page refused three of its own scripts, because the page brought one list of fingerprints and the published copy, shortened, another):
// where the published copy's policy tag is present the page adds none of its own; where it is not, the page guards itself.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), html = fs.readFileSync(path.join(__dirname, "..", "hub.html"), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const open = page => { const w = new JSDOM(page, { runScripts: "dangerously", url: "https://a.example/app/hub.html", virtualConsole: new VirtualConsole(), beforeParse(w) { w.fetch = () => Promise.reject(new Error("offline")); w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); } }).window; return w.document.querySelectorAll("#sxCode"); };
const own = open(html); ok("on a machine of one's own the page guards itself, once", own.length === 1 && /script-src 'self' 'sha256-/.test(own[0].content || own[0].getAttribute("content")), own.length);
const pub = html.replace(/<meta charset="utf-8">/i, m => m + "\n<meta http-equiv=\"Content-Security-Policy\" content=\"script-src 'self'\">"); ok("the test's published copy differs", pub !== html); ok("the published copy's one policy stands alone", open(pub).length === 0);
console.log("test_hub_published_runs: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
