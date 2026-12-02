// Material 3 tonal surfaces (owner 2026-12-02): every plain card on the Life OS is ONE surface — the card tone, a 20px
// radius, no border and no gradient — so the estate reads calm like the Google surfaces beside it. Scoped to #dash so the
// shared premium pages (hub, the kit editions) keep their own palette.
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const d = new JSDOM(html, { runScripts: "dangerously", url: "https://hub.securax.localhost/", pretendToBeVisual: true,
  beforeParse(w) { w.scrollTo = () => {}; w.URL.createObjectURL = () => "blob:x"; w.fetch = () => Promise.reject(new Error("offline")); } });
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
setTimeout(() => {
  const w = d.window, doc = w.document;
  w.curTab = "today"; w.renderAll();
  const surface = (el) => {
    const cs = w.getComputedStyle(el);
    return { radius: cs.borderRadius, border: cs.borderTopWidth, style: cs.borderTopStyle, img: cs.backgroundImage, bg: cs.backgroundColor, shadow: cs.boxShadow };
  };
  const ins = doc.querySelector("#dash .insight");
  ok(ins, "Today shows an insight card");
  if (ins) {
    const s = surface(ins);
    ok(s.radius === "20px", "an insight card has a 20px radius, got " + s.radius);
    ok(s.border === "0px" && (s.style === "none" || s.style === ""), "an insight card has no border, got " + s.border + " " + s.style);
    ok(s.img === "none", "an insight card has no gradient, got " + s.img);
  }
  const sec = doc.querySelector("#dash #sections");
  const card = doc.createElement("div");
  card.className = "card"; card.textContent = "x";
  sec.appendChild(card);
  const cs = surface(card);
  ok(cs.radius === "20px", "a .card has a 20px radius, got " + cs.radius);
  ok(cs.border === "0px" && (cs.style === "none" || cs.style === ""), "a .card has no border, got " + cs.border + " " + cs.style);
  ok(cs.img === "none", "a .card has no gradient, got " + cs.img);
  ok(cs.bg === "rgb(255, 255, 255)", "a light .card is the white tonal surface, got " + cs.bg + " (page " + w.getComputedStyle(doc.body).backgroundColor + ")");
  ok(cs.shadow === "rgba(60, 64, 67, 0.08) 0px 1px 2px", "a light .card casts the one tonal shadow, got " + cs.shadow);
  doc.documentElement.setAttribute("data-theme", "dark");
  const ds = surface(card);
  ok(ds.bg === "rgb(30, 31, 34)", "a dark .card is the elevated tonal surface, got " + ds.bg);
  ok(ds.shadow === "none", "a dark .card casts no shadow, got " + ds.shadow);
  ok(ds.radius === "20px", "a dark .card still has a 20px radius, got " + ds.radius);
  console.log("test228 material 3 tonal surfaces: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1500);
