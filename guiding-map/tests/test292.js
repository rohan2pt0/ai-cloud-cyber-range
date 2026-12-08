// test292: the estate map looks premium and calm (owner 2026-12-08: "gradients or transparent glass colours would make it
// beautiful"). Holds: an aurora gradient behind the graph in both themes; glass panels (backdrop-filter) with a solid
// fallback under prefers-reduced-transparency; a soft glow per group colour; curved, low-opacity edges; the premium tokens
// from governance/design.json; reduced motion stops the drift; a press on a dot answers at once.
const fs = require("fs"), os = require("os"), path = require("path"), cp = require("child_process"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const repo = path.join(__dirname, "..", "..");
const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "emap-")), "estate-map.html");
cp.execFileSync("python3", [path.join(repo, "tools", "estate_map.py"), out], { stdio: "pipe" });
const html = fs.readFileSync(out, "utf8"), css = (html.match(/<style>([\s\S]*?)<\/style>/) || [, ""])[1];
const design = JSON.parse(fs.readFileSync(path.join(repo, "governance", "design.json"), "utf8")).premium.tokens;
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/estate-map.html" });
setTimeout(() => {
  const w = dom.window, d = w.document, M = w.EstateMap;
  try {
    // 1. The aurora: layered gradients behind the graph, in both themes.
    const dark = css.split("@media (prefers-color-scheme: light)")[0], light = css.split("@media (prefers-color-scheme: light)")[1] || "";
    ok("an aurora gradient in the dark theme", (dark.match(/radial-gradient/g) || []).length >= 3);
    ok("an aurora gradient in the light theme", /--aurora:[^;]*radial-gradient/.test(light));
    // 2. Glass with a solid fallback.
    ok("the panels are glass", (css.match(/backdrop-filter:blur/g) || []).length >= 1 && /\.sx-liquid\{/.test(css));
    for (const id of ["sheet", "zin", "zout", "zfit"]) ok(id + " is glass", d.getElementById(id).closest(".sx-liquid") !== null);
    ok("the Find fold is glass", !!d.querySelector("#more .fold.sx-liquid") && !!d.querySelector("#more > summary.sx-liquid"));
    const rt = css.split("prefers-reduced-transparency: reduce")[1] || "";
    ok("a solid fallback under reduced transparency", /backdrop-filter:none/.test(rt.slice(0, 400)) && /\.sx-liquid\{[^}]*background-color:var\(--sx-lg-solid\)/.test(rt.slice(0, 400)));
    ok("the glass is the shared liquid material (lux.css), with no glass on glass", /liquid-glass:start/.test(css) && [...d.querySelectorAll(".sx-liquid")].every(x => !x.parentElement.closest(".sx-liquid")));
    const more = d.getElementById("more"), anyHub = M.nodes().find(x => x.kind === "service").id;
    more.open = true; M.select(anyHub);
    ok("opening the sheet folds Find away (never glass on glass)", !more.open && M.isOpen());
    more.open = true; more.dispatchEvent(new w.Event("toggle"));
    ok("opening Find closes the sheet", !M.isOpen());
    more.open = false;
    ok("a solid fallback where glass is not supported", /@supports not \(\(backdrop-filter:blur\(1px\)\) or \(-webkit-backdrop-filter:blur\(1px\)\)\)/.test(css));
    // 3. Soft glows: one radial gradient per group colour, a halo behind each dot.
    const grads = d.querySelectorAll("#svg defs radialGradient[id^=glow]");
    ok("one glow per colour", grads.length === new Set(M.nodes().map(n => n.color)).size, grads.length);
    ok("every dot has its halo", M.nodes().every(n => n._h && /url\(#glow/.test(n._h.getAttribute("fill"))));
    // 4. Curved, low-opacity edges.
    const edges = d.querySelectorAll("#cam path.edge");
    ok("the edges are curves", edges.length > 0 && [...edges].every(p => / Q /.test(p.getAttribute("d"))), edges.length);
    const eo = (css.match(/\.edge\{[^}]*stroke-opacity:([0-9.]+)/) || [])[1];
    ok("the edges are low-opacity", eo !== undefined && +eo <= 0.4, eo);
    // 5. The premium tokens, both themes, from governance/design.json.
    for (const t of ["--ink", "--mut", "--accent"]) {
      ok(t + " (dark) is design.json's", css.indexOf(t + ":" + design.dark[t]) >= 0, design.dark[t]);
      ok(t + " (light) is design.json's", light.indexOf(t + ":" + design.light[t]) >= 0, design.light[t]);
    }
    ok("chosen is soft blue, from lux.css", /--sel:#8ab4f8/.test(css) && /--sel:#0b57d0/.test(light));
    ok("no font file and no image fetched", !/@font-face|url\(http/.test(css));
    // 6. Calm: reduced motion stops the drift and the pulse.
    const rm = css.split("prefers-reduced-motion: reduce")[1] || "";
    ok("the aurora drifts", /@keyframes drift/.test(css));
    ok("reduced motion stops it", css.split("prefers-reduced-motion: reduce").slice(1).some(c => /animation:none/.test(c.slice(0, 300))));
    // 7. Reactive touch: a press on a dot answers at once.
    const n = M.nodes()[0], s = M.toScreen(n.x, n.y);
    d.getElementById("stage").dispatchEvent(Object.assign(new w.MouseEvent("pointerdown", { bubbles: true, cancelable: true, clientX: s.x, clientY: s.y }), { pointerId: 5, pointerType: "touch" }));
    ok("a pressed dot answers at once", n._g.classList.contains("press"));
    d.getElementById("stage").dispatchEvent(Object.assign(new w.MouseEvent("pointerup", { bubbles: true, cancelable: true, clientX: s.x, clientY: s.y }), { pointerId: 5, pointerType: "touch" }));
    ok("and lets go when released", !n._g.classList.contains("press"));
  } catch (err) { F++; e.push("threw: " + (err && err.stack || err)); }
  console.log(`test292 estate map look: ${P} passed, ${F} failed`); e.forEach(x => console.log("  ✗ " + x));
  process.exit(F ? 1 : 0);
}, 300);
