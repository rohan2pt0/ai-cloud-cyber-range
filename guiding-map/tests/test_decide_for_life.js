// test_decide_for_life: the ultimate goal (owner 2026-12-25). A life plan is one decision that is ready for the worst and the best:
// a route, a net, the early sign and what to do that day, what to do with luck, a named source and a review date.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let pass = 0, fail = 0; function ok(c, m) { if (c) pass++; else { fail++; console.log("FAIL " + m); } }
const P = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "governance", "principles.json"), "utf8")).principles.find((x) => x.id === "decide-for-life");
ok(P && /never a menu/.test(P.text) && /worst case/.test(P.text) && /best case/.test(P.text) && /lawful/.test(P.text) && /promises nothing/.test(P.text), "the principle is written down");
const dom = new JSDOM(fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://localhost/index.html", beforeParse(w) { w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  const DTF = w.Intl.DateTimeFormat; w.Intl.DateTimeFormat = Object.assign(function (...a) { const f = new DTF(...a), ro = f.resolvedOptions.bind(f); f.resolvedOptions = () => Object.assign(ro(), { timeZone: "Asia/Kolkata" }); return f; }, { supportedLocalesOf: DTF.supportedLocalesOf, prototype: DTF.prototype }); } });
setTimeout(() => {
  const w = dom.window, plans = w.GM_LIFE_PLANS || {}, ids = Object.keys(plans), long = (t) => typeof t === "string" && t.length > 20;
  ok(ids.length >= 7, "the plans are there");
  ids.forEach((k) => { const p = plans[k]; ok(long(p.t) && long(p.why) && long(p.net) && p.worst.length === 2 && p.worst.every(long) && long(p.best) && p.week[0] && p.edge.length <= 3 && p.src.length && p.src.every((s) => /^https:/.test(s[1])) && /^20\d\d-\d\d-\d\d$/.test(p.review), k + " carries a route, a net, the worst, the best, a source and a review date");
    ok(!/guarantee|sure shot|100%/i.test(JSON.stringify(p)), k + " promises nothing"); });
  w.goTab("odds"); w.gmOddsWho("plus"); w.gmOddsPull("heal"); const t = w.document.querySelector("#sections").textContent;
  ok((t.match(/Your best route/g) || []).length === 1 && /The early sign/.test(t) && /What to do that day/.test(t) && /If it goes better than planned/.test(t) && /14416/.test(t), "the person sees one decision, both cases, and where to turn under pressure");
  console.log("test_decide_for_life: " + pass + " passed, " + fail + " failed"); w.close(); process.exit(fail ? 1 : 0);
}, 1200);
