// The home page never says All clear when most of its checks gave no reading (found in the declutter round, 2026-12-29). Invented readings only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom"), root = path.join(__dirname, "..");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + d : "")); } };
const open = st => new Promise(done => { const metrics = st.map((s, i) => ({ id: "m" + i, label: "Check " + i, value: "x", status: s, urgent: false, importance: 1, action: "", cmd: "" }));
  const w = new JSDOM(fs.readFileSync(path.join(root, "hub.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://box.fake.ts.net/hub.html", beforeParse(w) { w.eval(fs.readFileSync(path.join(root, "features.js"), "utf8"));
    w.fetch = u => Promise.resolve(/cockpit\.json/.test(String(u)) ? { ok: true, status: 200, json: () => Promise.resolve({ ts: Date.now() / 1000, metrics }) } : { ok: /_up/.test(String(u)), status: /_up/.test(String(u)) ? 200 : 404, json: () => Promise.resolve({}) }); } }).window;
  setTimeout(() => done([w.document.getElementById("postureText").textContent, w.document.getElementById("postureSub").textContent, w.document.getElementById("lamp").className]), 900); });
(async () => {
  const [blind, some, all] = await Promise.all([open(["green", "unknown", "unknown", "unknown"]), open(["green", "green", "green", "unknown"]), open(["green", "green"])]);
  ok("mostly no reading is not an all clear, and the lamp is not green", blind[0] === "Most checks have no reading" && /3 of 4/.test(blind[1]) && !/green/.test(blind[2]), blind.join(" | "));
  ok("a few missing are counted out loud", some[0] === "All clear" && /1 could not be read/.test(some[1]), some.join(" | ")); ok("all read and fine is all clear", all[0] === "All clear" && !/could not be read/.test(all[1]) && /green/.test(all[2]), all.join(" | "));
  console.log("test_no_false_clear: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
