// test239: living aura (owner 2026-12-02). A finger touching a card, tile, sheet or the header gets a soft radial light
// bloom from that exact point. ONE node is reused, moved by --bx/--by (never a rAF loop), and it expands and fades in
// about 600 ms on transform and opacity only. It holds still while the page scrolls or is hidden, and reduced motion
// leaves it off. The aura states themselves are untouched.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const css = fs.readFileSync(path.join(__dirname, "..", "shared", "lux.css"), "utf8");
const bloomRules = (css.match(/[^{}]*\{[^{}]*\}/g) || []).filter((r) => /\.sx-bloom/.test(r)).join("\n");
ok("the bloom is a soft radial light under the finger", /\.sx-bloom[^{]*\{[^}]*radial-gradient\(/.test(bloomRules) && /pointer-events:none/.test(bloomRules));
ok("the bloom animates transform and opacity only", /animation:sx-bloom\b/.test(bloomRules) && !/filter\s*:/.test(bloomRules) && !/backdrop-filter/.test(bloomRules));
ok("its keyframes carry transform and opacity", /@keyframes sx-bloom\{[^}]*transform[^}]*\}/.test(css) && /@keyframes sx-bloom\{[^}]*opacity[^}]*\}/.test(css));
ok("a scroll or a hidden app holds the bloom still", /html\.gm-scrolling[^{]*\.sx-bloom/.test(css) && /html\.gm-hidden[^{]*\.sx-bloom/.test(css));
ok("reduced motion leaves the bloom off", /prefers-reduced-motion:reduce\)\{[^@]*\.sx-bloom[^}]*animation:none/.test(css));

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline")); w.localStorage.setItem("gm_intro_seen", "true"); w.localStorage.setItem("gm_mine_done", "true"); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  try {
    const inp = d.createElement("input"); inp.type = "text"; d.body.appendChild(inp);
    inp.dispatchEvent(new w.PointerEvent("pointerdown", { bubbles: true, clientX: 5, clientY: 5 }));
    ok("a finger in a field leaves no bloom", !d.querySelector(".sx-bloom"));
    const tile = d.createElement("div"); tile.className = "sx-tile"; d.body.appendChild(tile);
    tile.dispatchEvent(new w.PointerEvent("pointerdown", { bubbles: true, clientX: 120, clientY: 80 }));
    const b = d.querySelector(".sx-bloom");
    ok("a press on a tile lights one bloom", !!b && b.classList.contains("sx-bloom-on"));
    ok("it sits at the touch point through --bx/--by", !!b && b.style.getPropertyValue("--bx") === "120px" && b.style.getPropertyValue("--by") === "80px");
    tile.dispatchEvent(new w.PointerEvent("pointerdown", { bubbles: true, clientX: 30, clientY: 40 }));
    ok("a second press reuses the same node", d.querySelectorAll(".sx-bloom").length === 1 && d.querySelector(".sx-bloom").style.getPropertyValue("--bx") === "30px");
  } catch (err) { F++; e.push("threw " + err.message); }
  console.log("test239 living aura: " + P + " passed, " + F + " failed"); e.forEach((x) => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 1500);
