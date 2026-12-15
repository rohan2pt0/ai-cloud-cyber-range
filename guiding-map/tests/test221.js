// test221: the Life OS header. The round search and menu are flat 44 px circles with one hairline edge and no shadow, so
// nothing paints a light crescent beneath them (the keycap lift used to); the app name stays on one line and trims with an
// ellipsis rather than wrapping to two.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  try {
    w.curTab = "today"; w.renderAll();
    const hdr = d.querySelector("#dash header");
    ok(hdr, "the header is present");
    const find = hdr && hdr.querySelector(".gm-find-btn");
    const menu = hdr && hdr.querySelector(".gm-menu-btn");
    ok(find && menu, "the round search and menu buttons are in the header");
    [["search", find], ["menu", menu]].forEach(function (pair) {
      const name = pair[0], b = pair[1];
      if (!b) return;
      const cs = w.getComputedStyle(b);
      ok(name + " draws no shadow, so no crescent sits beneath it", cs.boxShadow === "none", cs.boxShadow);
      ok(name + " is a circle", cs.borderRadius === "50%", cs.borderRadius);
      ok(name + " has one hairline edge", cs.borderTopColor === "rgba(255, 255, 255, 0.14)", cs.borderTopColor);
      ok(name + " is a 44 px square target", cs.width === "44px" && cs.height === "44px", cs.width + " x " + cs.height);
      ok(name + " centres its icon", /flex/.test(cs.display) && cs.alignItems === "center" && cs.justifyContent === "center", cs.display + "/" + cs.alignItems);
    });
    // the dark theme adds its own glow on these buttons; it too must give way to the flat circle
    d.documentElement.setAttribute("data-theme", "dark");
    [["search", find], ["menu", menu]].forEach(function (pair) {
      if (!pair[1]) return;
      ok(pair[0] + " draws no shadow in the dark theme either", w.getComputedStyle(pair[1]).boxShadow === "none", w.getComputedStyle(pair[1]).boxShadow);
    });
    const lt = d.getElementById("d_name");
    const cs2 = w.getComputedStyle(lt);
    ok("the app name stays on one line", cs2.whiteSpace === "nowrap", cs2.whiteSpace);
    ok("the app name trims with an ellipsis", cs2.overflow === "hidden" && cs2.textOverflow === "ellipsis", cs2.overflow + "/" + cs2.textOverflow);
    const wrap = w.getComputedStyle(lt.parentElement);
    ok("the name's flex item may shrink", /^0(px)?$/.test(wrap.minWidth), wrap.minWidth);
  } catch (err) { F++; e.push("threw " + err.message); }
  console.log("test221 header round buttons: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 1500);
