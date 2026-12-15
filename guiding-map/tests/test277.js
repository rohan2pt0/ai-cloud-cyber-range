// test277: the money flow picture looks and moves like a Google or Apple chart (owner 2026-12-05, queue flow-polish).
// Rounded bars, bands that fade from a source to a target --flow colour, a one-time grow that stills under reduced
// motion, and a band or bar a person can tap to read in words. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
function mediaBlocks(q) {
  const out = []; let i = 0;
  while ((i = html.indexOf(q, i)) !== -1) {
    const j = html.indexOf("{", i); let depth = 0, k = j;
    for (; k < html.length; k++) { if (html[k] === "{") depth++; else if (html[k] === "}") { depth--; if (!depth) break; } }
    out.push(html.slice(j + 1, k)); i = k + 1;
  }
  return out;
}
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  kids: [], loans: [{ type: "Home Loan", name: "Home Loan", remaining: 1000000, rate: 8.5, emi: 43137, tenure: 120 }], ret: 60, example: false };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  const m = w.gmFlowModel(w.P, {}, "household");
  const box = d.createElement("div"); box.innerHTML = w.gmSankey(m); d.body.appendChild(box);
  const svg = box.querySelector("svg.gmsankey");
  ok("the flow is one inline SVG", !!svg);
  // 1. look: rounded bars, calm bands, flow colours only
  const rects = svg ? [...svg.querySelectorAll("rect")] : [];
  ok("the bars are 10 units wide", rects.length > 0 && rects.every(r => r.getAttribute("width") === "10"), rects.map(r => r.getAttribute("width")).join(","));
  ok("the bars are rounded (rx 5)", rects.length > 0 && rects.every(r => r.getAttribute("rx") === "5"), rects.map(r => r.getAttribute("rx")).join(","));
  const bands = svg ? [...svg.querySelectorAll("path.gmflow-band")] : [];
  ok("the bands are calm, at 0.45", bands.length > 0 && bands.every(b => b.getAttribute("opacity") === "0.45"), bands.map(b => b.getAttribute("opacity")).join(","));
  const stops = svg ? [...svg.querySelectorAll("linearGradient stop")].map(s => s.getAttribute("stop-color") || "") : [];
  ok("gradient stops use only --flow tokens", stops.length >= 4 && stops.every(c => /^var\(--flow[1-4]\)$/.test(c)), stops.join(", "));
  // 2. motion: the grow is held by CSS and stills under reduced motion
  const rm = mediaBlocks("@media (prefers-reduced-motion:reduce)");
  ok("the grow is one 700ms ease-out animation", /\.gmflow-band\{[^}]*animation:gmflowgrow \.7s/.test(html) && /cubic-bezier/.test(html));
  ok("reduced motion turns every flow animation off",
    rm.some(b => /\.gmflow-band/.test(b) && /\.gmflow-bar/.test(b) && /animation:none!important/.test(b)), rm.join(" | ").slice(0, 160));
  // 3. focus: a band or bar lights, the rest dim, a caption says it in words, Escape clears
  const cap = svg ? svg.querySelector(".gmsankey-cap") : null;
  ok("the picture carries a caption line", !!cap);
  ok("the caption starts empty", !!cap && cap.textContent === "");
  ok("bands and bars are focusable and labelled", bands.length > 0 && bands.every(b => b.getAttribute("tabindex") === "0" && (b.getAttribute("aria-label") || "").length > 3)
    && rects.every(r => r.getAttribute("tabindex") === "0" && (r.getAttribute("aria-label") || "").length > 3));
  bands[0].dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
  ok("tapping a band writes the caption in words", !!cap && cap.textContent.length > 8 && /:/.test(cap.textContent), cap && cap.textContent);
  ok("the chosen band stays lit (0.85)", bands[0].style.opacity === "0.85", bands[0].style.opacity);
  ok("every other band dims to 0.15", bands.length > 1 && bands.slice(1).every(b => b.style.opacity === "0.15"), bands.map(b => b.style.opacity).join(","));
  ok("bars dim too", rects.every(r => r.style.opacity === "0.15"), rects.map(r => r.style.opacity).join(","));
  bands[0].dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  ok("Escape clears the caption", !!cap && cap.textContent === "", cap && cap.textContent);
  ok("Escape restores every band and bar", bands.every(b => b.style.opacity === "") && rects.every(r => r.style.opacity === ""), bands.map(b => b.style.opacity).join(","));
  console.log("test277 money flow polish: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  w.close(); process.exit(F ? 1 : 0);
}, 1200);
