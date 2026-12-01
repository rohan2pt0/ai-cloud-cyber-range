// The Today insight cards read as clean single-colour line icons, never colour emoji (owner 2026-12-01: the cards
// "show colour emoji as icons and look cheap"). Every .in-i holds one inline SVG, and no colour emoji is left behind.
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const d = new JSDOM(html, { runScripts: "dangerously", url: "https://hub.securax.localhost/", pretendToBeVisual: true,
  beforeParse(w) { w.scrollTo = () => {}; w.URL.createObjectURL = () => "blob:x"; } });
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
setTimeout(() => {
  const w = d.window, doc = w.document;
  w.curTab = "today"; w.renderAll();
  const icons = [...doc.querySelectorAll(".insight .in-i")];
  ok(icons.length > 0, "Today shows insight cards");
  const picto = /\p{Extended_Pictographic}/u;
  icons.forEach((el, i) => {
    ok(!!el.querySelector("svg"), "insight " + i + " has an inline svg icon");
    ok(!picto.test(el.innerHTML), "insight " + i + " carries no colour emoji");
  });
  console.log("test220 insight line icons: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 900);
