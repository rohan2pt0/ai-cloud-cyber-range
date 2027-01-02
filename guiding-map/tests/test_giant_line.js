// What big companies learned, under the one Stack layer a person is on (owner 2027-01-02): one quiet closed line, never on the others.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom"), D = path.join(__dirname, ".."), html = fs.readFileSync(path.join(D, "index.html"), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d ? " " + d : "")); } };
(async () => {
  const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://own.example/", beforeParse(w) { w.localStorage.setItem("gm_mine_done", "true"); w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } }).window;
  await new Promise(r => setTimeout(r, 1200));
  const go = () => { w.goTab("stack"); return [...w.document.querySelectorAll("#sections details.gm-how")].filter(d => /big companies/.test(d.textContent)); };
  ok("without its words the Stack still draws", go().length === 0 && /Identity/.test(w.document.querySelector("#sections").textContent));
  const el = w.document.createElement("script"); el.textContent = fs.readFileSync(path.join(D, "how.js"), "utf8"); w.document.head.appendChild(el);
  let g = go(); ok("one line, closed", g.length === 1 && !g[0].open, String(g.length));
  ok("it sits in the layer you are on", g[0] && /^L0/.test(g[0].parentElement.querySelector("summary").textContent.trim()));
  ok("protection first: one question and one step", g[0] && /Ask yourself:/.test(g[0].textContent) && /second step for your email/.test(g[0].textContent));
  const st = {}; for (let l = 0; l < 5; l++) { st["L" + l] = {}; for (let i = 0; i < 12; i++) st["L" + l][i] = true; }
  w.localStorage.setItem("gm_stack", JSON.stringify(st)); if (w.renderAll) w.renderAll(); g = go();
  ok("when all five are done: grow stronger from shocks", g.length === 1 && /last bad week/.test(g[0].textContent), g.map(x => x.textContent.slice(0, 80)).join("|"));
  ok("the legacy card has its own", /one page: where things are/.test(w.gmLegacyHTML()), "");
  ok("an unknown layer gets nothing", w.SXGiant("L9") === "");
  console.log("test_giant_line: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL 1 " + e.stack); process.exit(1); });
