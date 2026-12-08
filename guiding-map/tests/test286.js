// test286: the estate map reads on a phone (owner 2026-12-08). Labels appear by zoom: only the hubs (platform services)
// at fit, every component once zoomed in; no two shown labels overlap; every shown label is at least 12px on screen.
// The graph fills the first screen under a one-line promise; the intro, search and filter pills fold under one line.
const fs = require("fs"), os = require("os"), path = require("path"), cp = require("child_process"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const repo = path.join(__dirname, "..", "..");
const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "emap-")), "estate-map.html");
cp.execFileSync("python3", [path.join(repo, "tools", "estate_map.py"), out], { stdio: "pipe" });
const html = fs.readFileSync(out, "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/estate-map.html" });
const tick = (ms) => new Promise(r => setTimeout(r, ms || 30));
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
setTimeout(async () => {
  const w = dom.window, d = w.document, M = w.EstateMap;
  try {
    const shown = () => M.nodes().filter(n => M.labelShown(n.id));
    const noOverlap = () => { const b = shown().map(n => M.labelBox(n.id)); for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) if (overlap(b[i], b[j])) return false; return true; };
    // 1. At fit: hubs only, none overlapping, all >= 12px.
    M.fit(false); M.relabel();
    const atFit = shown();
    ok("at fit some labels show", atFit.length > 0, atFit.length);
    ok("at fit only hubs are labelled", atFit.every(n => n.kind === "service"), atFit.filter(n => n.kind !== "service").map(n => n.id).join(","));
    ok("at fit no two labels overlap", noOverlap());
    ok("labels are at least 12px on screen", atFit.every(n => M.labelPx(n.id) >= 12), atFit.map(n => M.labelPx(n.id)).join(","));
    // 2. Zoomed in: components appear, still no overlap, still >= 12px.
    const v = M.view(); M.zoomAt(195, 330, 4, false); M.relabel();
    const zin = shown();
    ok("zoomed in, components are labelled", zin.some(n => n.kind === "component"), zin.length);
    ok("zoomed in, no two labels overlap", noOverlap());
    ok("zoomed in, labels stay at least 12px", zin.every(n => M.labelPx(n.id) >= 12));
    ok("label size does not grow with zoom (counter-scaled)", zin.every(n => M.labelPx(n.id) < 16), zin.map(n => M.labelPx(n.id)).slice(0, 3).join(","));
    // 3. A selected node and its neighbours are labelled even at fit.
    M.fit(false); const hub = M.nodes().find(n => n.kind === "service"); const c = M.neighbours(hub.id)[0];
    M.select(c); await tick(500); M.relabel();
    ok("the selected node is labelled", M.labelShown(c));
    M.close(); await tick(60);
    // 4. The first screen: a one-line promise, then the graph; the intro, search and pills fold under one line.
    const h1 = d.querySelector("header h1");
    ok("a one-line promise heads the page", !!h1 && h1.textContent.trim().length > 0 && h1.textContent.trim().length <= 60, h1 && h1.textContent);
    const fold = d.querySelector("details#more");
    ok("the intro, search and filters fold under one line", !!fold && !fold.open && !!fold.querySelector("#q") && !!fold.querySelector("#chips") && !!fold.querySelector(".intro"));
    ok("nothing but the promise and the fold sits above the graph", !d.querySelector("header p.sub") && !d.querySelector("body > .bar") && !d.querySelector("body > .legend"));
    ok("the graph fills the rest of the screen", /body\{[^}]*height:100dvh/.test(html) && /#stage\{[^}]*flex:1/.test(html));
  } catch (err) { F++; e.push("threw: " + (err && err.stack || err)); }
  console.log(`test286 estate map readable: ${P} passed, ${F} failed`); e.forEach(x => console.log("  ✗ " + x));
  process.exit(F ? 1 : 0);
}, 300);
