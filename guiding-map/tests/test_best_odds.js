// test_best_odds: the lawful routes to a medical seat and the sport for a child, worked out from official 2026 numbers.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log("FAIL " + m); } }
const page = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const open = (store, zone) => new Promise((yes) => { const dom = new JSDOM(page, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://localhost/index.html", beforeParse(w) {
  Object.entries(store).forEach(([k, v]) => w.localStorage.setItem(k, JSON.stringify(v))); w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  const DTF = w.Intl.DateTimeFormat; w.Intl.DateTimeFormat = Object.assign(function (...a) { const f = new DTF(...a), ro = f.resolvedOptions.bind(f); f.resolvedOptions = () => Object.assign(ro(), { timeZone: zone }); return f; }, { supportedLocalesOf: DTF.supportedLocalesOf, prototype: DTF.prototype }); } }); setTimeout(() => yes(dom), 1200); });
(async () => {
  const [dom, abroad] = await Promise.all([open({}, "Asia/Kolkata"), open({ gm_region: "global" }, "Europe/London")]), w = dom.window, d = w.document, q = (s) => d.querySelector(s), F = w.gmOddsMbbs, D = w.GM_MBBS_MH;
  // the numbers
  ok(Object.keys(D.g).length === 10 && Object.values(D.g).every((x) => x[1] >= x[0] && x[2] > 0), "closing ranks only move outward from round 1 to round 3");
  ok(w.gmOddsRank(534) === 51356 && w.gmOddsMarks(51356) === 534 && Math.abs(w.gmOddsMarks(w.gmOddsRank(495)) - 495) <= 1 && w.gmOddsRank(400) > w.gmOddsRank(500), "marks and ranks turn into each other");
  const open1 = F({ cat: "OPEN", is: {}, marks: 520 }), ews = F({ cat: "OPEN", is: { ews: 1 }, marks: 520 });
  ok(open1.st === "private" && !open1.routes.length && ews.st === "edge" && ews.routes[0].id === "ews" && ews.routes[0].gain >= 20, "an Open family that truly qualifies for EWS finds the seat it was missing: " + open1.st + " " + ews.st + " " + JSON.stringify(ews.routes[0] && ews.routes[0].gain));
  const hill = F({ cat: "OPEN", is: { hilly: 1 } }).routes[0]; ok(hill.id === "hilly" && hill.gain > 2 && hill.gain < 12, "the hilly-area gain is stated as small as it is: " + hill.gain);
  ok(!F({ cat: "NTC", is: { hilly: 1 } }).routes.length && !F({ cat: "NTB", is: { hilly: 1 } }).routes.length, "where the hilly seats closed earlier, no gain is claimed");
  ok(!F({ cat: "SC", is: { ews: 1 } }).routes.length, "EWS is never offered to a reserved category");
  const r = F({ cat: "OPEN", is: { d1: 1, ews: 1, hilly: 1 } }).routes.map((x) => x.id); ok(r.join() === "d1,ews,hilly", "the strongest route is first: " + r);
  ok(F({ cat: "SEBC", is: { girl: 1 } }).base === 63953 && F({ cat: "SEBC", is: {} }).base === 57212, "a girl is offered the better of both lists");
  ok(F({ cat: "OPEN", rank: 40000, is: {} }).st === "in" && F({ cat: "OPEN", rank: 250000, is: {} }).st === "late" && F({ cat: "OPEN", rank: 900000, is: {} }).st === "out" && F({ cat: "x", is: {} }).cat === "OPEN", "every rank gets an honest answer");
  // the mocks
  const T = w.gmOddsTrend([420, 430, 440, 450, 460], 10); ok(T.now === 460 && T.pace === 10 && T.at === 510 && T.lo < 510 && T.hi > 510, "the mocks draw a line at half pace, with a range: " + JSON.stringify(T));
  ok(w.gmOddsTrend([400, 500], 10) === null && w.gmOddsTrend([700, 705, 712, 719], 100).hi <= 720, "too few mocks say nothing, and nobody passes 720");
  // the sport
  const kid = w.gmOddsSport({ age: 4.5, budget: 5000, both: true }), at = (id) => kid.findIndex((x) => x.s.id === id);
  ok(kid.find((x) => x.s.id === "swim").wait === 0 && kid.find((x) => x.s.id === "shoot").wait === 5.5 && at("shoot") > at("swim") && at("shoot") > at("fence"), "at 4 and a half: swimming now, shooting waits, and the crowded costly one is not on top: " + kid.map((x) => x.s.id));
  ok(w.GM_SPORTS.every((s) => s.why && s.know), "every sport says what to know first");
  ok(kid[0].s.id === "swim" && kid.find((x) => x.s.crowd <= 2 && x.s.start > 5).s.id === "fence", "swimming first, with fencing as the uncrowded bet");
  // the screen
  w.goTab("odds"); ok(/What are you planning for/.test(q("#sections").textContent), "one question first");
  q('[data-gm="gmOddsMode"][data-arg="seat"]').click(); const box = q('[data-odds="score"]'); box.value = "520"; box.dispatchEvent(new w.Event("change", { bubbles: true })); q('[data-gm="gmOddsIs"][data-arg="ews"]').click();
  const t = q("#sections").textContent; ok(/at the edge/.test(t) && /Claim the EWS seats/.test(t) && /Use only what is true/.test(t) && /can be a crime/.test(t), "it shows the route, the papers and the warning");
  ok(/nothing for SEBC, NT-B and NT-C/.test(t), "the hilly-area note names who gains nothing: " + (t.match(/on 27 seats, and .{0,40}/) || [""])[0]);
  ok([...d.querySelectorAll("#sections .gm-od a")].every((a) => /^https:/.test(a.href) && /noopener/.test(a.rel)) && !/ on(change|click|toggle)=/.test(w.gmOddsHTML()), "links are safe and no script sits in the markup");
  q('[data-gm="gmOddsMode"][data-arg="sport"]').click(); const a = q('[data-odds="age"]'); a.value = "4.5"; a.dispatchEvent(new w.Event("change", { bubbles: true }));
  const u = q("#sections").textContent; ok(/The best plan at 4/.test(u) && /under-17 ones do not/.test(u) && /Did you have fun/.test(u), "the child\u2019s plan, the job rule and what parents can do");
  // elsewhere in the world: no Indian rule is shown
  const g = abroad.window; g.goTab("odds"); g.gmOddsSet("age", "6"); const gt = g.document.querySelector("#sections").textContent; ok(!/Maharashtra|NEET|quota/.test(gt) && /The best plan at 6/.test(gt), "abroad it is the sport plan only");
  // names and store are its own
  const src = fs.readFileSync(path.join(__dirname, "..", "ops.js"), "utf8"), i0 = src.indexOf("/* \u2500\u2500 Beat the odds"), i1 = src.indexOf("if (window.gmFold) window.gmFold.wrap();"), own = src.slice(i0, i1), rest = src.slice(0, i0) + src.slice(i1), names = [...new Set([...own.matchAll(/window\.(gm\w+|GM_\w+) = /g)].map((m) => m[1]))], clash = names.filter((n) => new RegExp("window\\." + n + " = |function " + n + "\\b").test(rest));
  ok(i0 > 0 && names.length > 10 && !clash.length && !/"gm_odds"/.test(rest), "no name is shared with another feature: " + clash);
  console.log("test_best_odds: " + pass + " passed, " + fail + " failed"); dom.window.close(); abroad.window.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log("FAIL " + e.stack); process.exit(1); });
