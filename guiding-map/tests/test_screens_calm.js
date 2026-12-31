// test_screens_calm (owner 2026-12-27: mend every flaw a person would see): Plan opens the nearest stage and folds what comes after; Growth folds the
// boxes for bringing numbers in and stays as it was left; and only one page is called Command Center. Fake data, no network.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), M = path.join(__dirname, "..");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const errs = [], vc = new VirtualConsole(); vc.on("jsdomError", e => { if (!/Not implemented/.test(e.message)) errs.push(e.message); });
const dom = new JSDOM(fs.readFileSync(path.join(M, "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://app.example/index.html", virtualConsole: vc, beforeParse(w) { w.matchMedia = q => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} }); w.scrollTo = () => {}; w.localStorage.setItem("gm_mine_done", "true"); } });
setTimeout(() => {
  const w = dom.window, d = w.document, sec = () => d.getElementById("sections"), show = t => { w.goTab(t); w.renderAll(); return sec(); };
  let s = show("plan"); const open = s.querySelectorAll(".road > .road-col"), later = s.querySelector("details.gm-plan-later");
  ok("Plan: the later stages are in one fold, closed", later && !later.open, later && later.outerHTML.slice(0, 120));
  ok("Plan: one stage is in the open, three wait", open.length === 4 && later.querySelectorAll(".road-col").length === 3, open.length);
  ok("Plan: the fold says what is in it", /^After the first 30 days$/.test(later.querySelector("summary").textContent.trim()), later.querySelector("summary").textContent);
  ok("Plan: the quarter still stands beside it, not inside it", !later.querySelector(".gm-quarter") && !!s.querySelector(".gm-quarter"));
  s = show("growth"); let bring = s.querySelector("details.gm-bring");
  ok("Growth: the boxes to fill are one closed line", bring && !bring.open && /Bring your numbers in/.test(bring.querySelector("summary").textContent) && /not live connections/.test(bring.querySelector("summary").textContent));
  ok("Growth: the paste box and every source are in it", bring.querySelector(".gm-reader textarea") && bring.querySelectorAll(".kc button").length >= 5 && !s.querySelector(".gm-reader:not(.gm-bring .gm-reader)"), bring.querySelectorAll(".kc button").length);
  ok("Growth: the forecast and the routine are not", !bring.querySelector("#routine-progress") && !!s.querySelector("#routine-progress"));
  w.gmFoldKeep("_gmBring", true); s = show("growth"); ok("Growth: open, it stays open when the page is drawn again", s.querySelector("details.gm-bring").open);
  const title = f => fs.readFileSync(path.join(M, f), "utf8").match(/<title>([^<]*)/)[1];
  ok("one page is called Command Center, the other All apps", /Command Center/.test(title("command/index.html")) && !/Command Center/.test(title("hub.html")) && /All apps/.test(title("hub.html")), title("hub.html"));
  ok("no page errors", !errs.length, errs.join(" | "));
  console.log("test_screens_calm: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 1200);
