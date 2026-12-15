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
// The light follows the person's local time (owner 2026-12-02; crossfade queue aura-crossfade): a gradient cannot be
// interpolated, so each time palette is its own <i> layer on the aura and on the header's aura. Only the layer matching
// the current html[data-aura-time] is lit, so the change of hour crossfades by opacity alone. The layers hold still and
// carry no filter, and no time-of-day rule paints the aura itself. In the dark theme the header blends in screen and the
// bottom bar catches a soft glow along its top edge, so the aura glows instead of muddying.
const timeRules = (css.match(/[^{}]*\{[^{}]*\}/g) || []).filter((r) => /\.t-(dawn|day|dusk|night)/.test(r));
const timeStyle = timeRules.join("\n");
ok("a layer for each time of day on both auras", ["dawn", "day", "dusk", "night"].every((t) =>
  new RegExp('html\\[data-aura-time=["\']?' + t + '["\']?\\] \\.sx-aura \\.t-' + t).test(css)
  && new RegExp('html\\[data-aura-time=["\']?' + t + '["\']?\\] \\.sx-aura-h \\.t-' + t).test(css)));
ok("only the matching time layer is lit, by an opacity transition",
  /\.t-(dawn|day|dusk|night)[^{]*\{[^}]*transition:opacity/.test(css) && /html\[data-aura-time[^{]*\{opacity:1\}/.test(css));
ok("the time layers carry no animation and no filter",
  !/animation:sx-/.test(timeStyle) && !/filter:(?!none)/.test(timeStyle)
  && /animation:none/.test(timeStyle) && /filter:none/.test(timeStyle));
const timeBg = (css.match(/[^{}]*\{[^{}]*\}/g) || []).filter((r) => /data-aura-time/.test(r) && /background\s*:/.test(r));
ok("no time-of-day rule paints the aura itself", timeBg.every((r) => !/\.sx-aura(?:-h)?\s*[,{]/.test(r)));
ok("in the dark theme the header glows in screen blend", /html\[data-theme=["']?dark["']?\][^{]*\.sx-aura-h[^{]*\{[^}]*mix-blend-mode:screen/.test(css));
ok("in the dark theme the bottom bar catches a top-edge glow", /html\[data-theme=["']?dark["']?\][^{]*#gmNav[^{]*\{[^}]*box-shadow/.test(css));
// When an answer lands the aura gives a clear, joyful release (owner 2026-12-02, slice 3 of 3): a bright bloom from the
// header that expands and settles in about 1.2 s. The sx-release keyframes move transform and opacity only, starting
// brighter than they settle, and the answered state lights the answer layer on the page and inside the header in both
// themes.
const release = (css.match(/@keyframes sx-release\{(?:[^{}]|\{[^{}]*\})*\}/) || [""])[0];
const relStops = [...release.matchAll(/([\d.]+)%\{([^}]*)\}/g)].map((m) => ({ p: parseFloat(m[1]), b: m[2] }));
const relOpacity = (s) => { const m = s.b.match(/opacity:\s*([\d.]+)/); return m ? parseFloat(m[1]) : null; };
ok("sx-release scales and fades, transform and opacity only",
  relStops.length >= 2 && relStops.every((s) => /transform[^;{}]*scale/.test(s.b) && relOpacity(s) !== null) && !/filter\s*:/.test(release));
ok("sx-release starts brighter than it settles",
  relStops.length >= 2 && relStops[0].p === 0 && relStops[relStops.length - 1].p === 100
  && relOpacity(relStops[0]) > relOpacity(relStops[relStops.length - 1]));
const answered = (css.match(/[^{}]*\{[^{}]*\}/g) || []).filter((r) => /data-aura\s*=\s*["']?answered/.test(r) && /\.a-answered/.test(r));
ok("the answered state lights the answer layer on the page and in the header",
  /\.sx-aura(?![-.\w])/.test(answered.join(" ")) && /\.sx-aura-h/.test(answered.join(" ")));
ok("the answered light lands in both themes",
  answered.some((r) => /:not\(\[data-theme=["']?dark["']?\]\)/.test(r) && /background/.test(r))
  && answered.some((r) => /\[data-theme=["']?dark["']?\]/.test(r) && /background/.test(r)));
const sig = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "governance", "signatures.json"), "utf8"));
const aura = (sig.features || []).find((f) => f.id === "living-aura");
ok("the living aura is a listed signature feature, proved by this test",
  !!aura && Array.isArray(aura.proof) && aura.proof.includes("guiding-map/tests/test239.js"));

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
    // the tabs' own cards (gm-greet, road-col, gm-hero...) bloom too: a real-browser run found the five main tabs had none
    w.goTab("today");
    const sec = d.querySelector("#sections .section"), card = sec && sec.firstElementChild;
    if (card) card.dispatchEvent(new w.PointerEvent("pointerdown", { bubbles: true, clientX: 200, clientY: 300 }));
    ok("a press on a Today card lights the bloom there", !!card && d.querySelector(".sx-bloom").style.getPropertyValue("--bx") === "200px");
    const H = w.gmAuraTime || (() => "?");
    ok("gmAuraTime names dawn, day, dusk and night", H(6) === "dawn" && H(9) === "day" && H(18) === "dusk" && H(2) === "night");
    ok("gmAuraTime holds at its edges", H(5) === "dawn" && H(7) === "dawn" && H(8) === "day" && H(16) === "day" && H(17) === "dusk" && H(19) === "dusk" && H(20) === "night" && H(4) === "night" && H(0) === "night");
    w.gmAura();
    ok("the page carries the time of day", d.documentElement.getAttribute("data-aura-time") === H(new Date().getHours()), d.documentElement.getAttribute("data-aura-time"));
    ok("each aura holds the four time layers", !!d.querySelector(".sx-aura") && ["t-dawn", "t-day", "t-dusk", "t-night"].every((c) => !!d.querySelector(".sx-aura ." + c) && !!d.querySelector(".sx-aura-h ." + c)));
    d.documentElement.setAttribute("data-aura-time", "stale");
    d.dispatchEvent(new w.Event("visibilitychange"));
    ok("coming back re-reads the time", d.documentElement.getAttribute("data-aura-time") === H(new Date().getHours()));
  } catch (err) { F++; e.push("threw " + err.message); }
  console.log("test239 living aura: " + P + " passed, " + F + " failed"); e.forEach((x) => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 1500);
