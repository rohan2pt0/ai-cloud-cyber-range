// test306: the hosted doors come back (owner 2026-12-09: "many previous tabs are gone, like the estate map ... All apps twice").
// Cloudflare Pages answers every unknown address, /_up/ included, with the home page and a 200, so the Command Center never saw
// the 404 that switches on phone mode, and showed doors that need a home machine instead of the estate map and the rest.
// Held here: the hub knows a static host by its name; a home address still probes; All apps lives once (in the Menu); every
// Guide link goes to a doc that exists under docs/; the docs carry their own Mermaid so the diagrams draw under the strict
// script policy; the site ships a real 404 page. Real pages, fake hosts, no network.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
const ROOT = path.join(__dirname, '..', '..');
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL", n, d === undefined ? "" : ":: " + d); } };
const hub = fs.readFileSync(path.join(__dirname, '..', 'hub.html'), 'utf8');
const feats = fs.readFileSync(path.join(__dirname, '..', 'features.js'), 'utf8');
function boot(url, status) {
  const probes = [];
  const dom = new JSDOM(hub, { runScripts: "dangerously", pretendToBeVisual: true, url,
    beforeParse(w) { w.eval(feats);
      // the soft-404 host: every path answers 200 with the home page (status 200), unless a status is given
      w.fetch = (u) => { probes.push(String(u)); return Promise.resolve({ ok: (status || 200) < 400, status: status || 200, json: () => Promise.resolve({}), text: () => Promise.resolve("<html><title>Home</title></html>") }); }; } });
  return { dom, probes };
}
const hosts = ["https://securax.pages.dev/app/hub.html", "https://someone.github.io/repo/app/hub.html", "https://someone.gitlab.io/repo/app/hub.html"];
const runs = hosts.map(u => boot(u)), home = boot("https://hub.securax.localhost/", 200);
setTimeout(() => {
  runs.forEach((r, i) => {
    const d = r.dom.window.document, doors = [...d.querySelectorAll("#apps a.card")].map(a => a.getAttribute("href"));
    ok(hosts[i] + ": phone mode on a static host even when /_up/ answers 200", doors.includes("../portal/estate-map.html") && /without a laptop/i.test(d.getElementById("postureText").textContent), doors.join(" "));
    ok(hosts[i] + ": the architecture map is a door", doors.includes("../docs/securax/138-ARCHITECTURE-MAP/"));
    ok(hosts[i] + ": the cyber range results are a door", doors.includes("../assurance/"));
    ok(hosts[i] + ": no door needs a home machine", !doors.some(h => /\.localhost/.test(h)), doors.join(" "));
  });
  const hd = home.dom.window.document;
  ok("a home machine never links the hosted-only cyber range results", ![...hd.querySelectorAll("a")].some(a => /assurance/.test(a.getAttribute("href") || "")));
  ok("a home machine's address still probes its services (no phone mode)", home.probes.some(u => u.indexOf("/_up/") === 0) && !/without a laptop/i.test(hd.getElementById("postureText").textContent));
  // All apps lives once, in the Menu
  const ops = fs.readFileSync(path.join(__dirname, '..', 'ops.js'), 'utf8');
  ok("All apps is offered once in the app's source (the Menu tile)", (ops.match(/All apps</g) || []).length === 1, (ops.match(/All apps</g) || []).length);
  // every Guide link: under docs/, to a doc that exists
  const guides = [...new Set((feats.match(/"guide": *"[^"]+"/g) || []).map(s => s.replace(/^"guide": *"|"$/g, "")))];
  ok("features carry guide links", guides.length > 20, guides.length);
  const bad = guides.filter(g => { const m = /\/docs\/(.+)\/$/.exec(g); return !m || !fs.existsSync(path.join(ROOT, "docs", m[1] + ".md")); });
  ok("every Guide link is under docs/ and its doc exists", bad.length === 0, bad.slice(0, 3).join(" "));
  // the docs draw their diagrams with their own Mermaid
  const mk = fs.readFileSync(path.join(ROOT, "mkdocs.yml"), "utf8"), js = (/extra_javascript:\s*\n\s*-\s*(\S+)/.exec(mk) || [])[1] || "";
  ok("mkdocs loads a pinned local Mermaid", /^javascripts\/mermaid-\d+\.\d+\.\d+\.min\.js$/.test(js) && fs.existsSync(path.join(ROOT, "docs", js)), js);
  ok("its licence ships with it", fs.existsSync(path.join(ROOT, "docs", "javascripts", "mermaid-LICENSE.txt")));
  // a real 404 page, with the phone doors and no script (the site's policy is script-src 'self')
  const nf = fs.readFileSync(path.join(ROOT, "website", "404.html"), "utf8");
  ok("the site ships a 404 page with the estate and architecture maps", /estate-map\.html/.test(nf) && /138-ARCHITECTURE-MAP/.test(nf) && !/<script/i.test(nf));
  console.log("test306 hosted doors: " + P + " passed, " + F + " failed");
  process.exit(F ? 1 : 0);
}, 2500);
