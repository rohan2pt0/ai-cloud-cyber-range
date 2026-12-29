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
  // one plan for every person: never a menu
  const who = ["school", "plus", "grad", "work"], pull = ["build", "heal", "serve", "earn", "unsure"], all = [];
  who.forEach((a) => pull.forEach((b) => { const r = w.gmOddsPlan({ who: a, pull: b, local: true }); all.push(r); if (!(r.plan && r.plan.t && r.plan.net && r.plan.way.length === 4 && r.plan.edge.length >= 2 && r.plan.edge.length <= 3 && r.plan.week[0] && r.plan.src.length)) ok(false, a + " " + b + " has no whole plan"); }));
  ok(all.length === 20 && new Set(all.map((r) => r.id)).size === 7, "twenty people, twenty whole plans: " + [...new Set(all.map((r) => r.id))]);
  const id = (a, b, x) => w.gmOddsPlan(Object.assign({ who: a, pull: b, local: true }, x)).id;
  ok(id("plus", "build") === "eng" && id("plus", "heal") === "med" && id("grad", "serve") === "civ" && id("school", "serve") === "civ0" && id("grad", "build") === "abr" && id("work", "earn") === "job", "the route follows the pull and the stage");
  ok(id("grad", "build", { tight: true }) === "job", "with savings for under three months, work comes before a course abroad");
  ok(who.every((a) => pull.every((b) => ["job", "abr"].includes(id(a, b, { local: false })))), "elsewhere no Indian exam is offered");
  // the daily word can add a link, never change a plan
  const N = w.gmOddsNews({ goals: { eng: [{ title: "Round 2 schedule <img src=x>", link: "https://josaa.nic.in/a.pdf", from: "JoSAA" }, { title: "Fake result today", link: "https://josaa.nic.in.evil.com/a" }, { title: "Another fake", link: "javascript:alert(1)" }, { title: "Round 3 schedule", link: "https://josaa.nic.in/b.pdf" }, { title: "Round 4 schedule", link: "https://josaa.nic.in/c.pdf" }] } }, "eng");
  ok(N.length === 2 && N.every((x) => /^https:\/\/josaa\.nic\.in\//.test(x.link)) && !w.gmOddsNews({ goals: { eng: "x" } }, "eng").length && !w.gmOddsNews(null, "eng").length, "only links on official hosts are shown, two at most");
  const J = w.gmOddsJee, I = w.GM_IIT;
  ok(typeof J === "function" && J({ rank: I.open[0], is: {} }).st === "in" && J({ rank: I.open[1], is: {} }).st === "edge" && J({ rank: 25000, is: {} }).st === "nit" && J({ rank: I.vnit.other + 1, is: {} }).st === "out" && J({ rank: 25000, is: { girl: 1 } }).st === "girl" && J({ rank: I.girls + 1, is: { girl: 1 } }).st === "nit" && J({ rank: 50000, is: { home: 1 } }).st === "home" && J({ rank: I.vnit.home + 1, is: { home: 1 } }).st === "out" && J({ rank: 60000, is: { girl: 1, home: 1 } }).st === "out" && J({ is: {} }).st === "", "the JEE rank falls into its own band against last year's closing ranks");

  // the screen
  w.goTab("odds"); ok(/Who is this for/.test(q("#sections").textContent) && !q("#sections input"), "one question first");
  q('[data-gm="gmOddsWho"][data-arg="plus"]').click(); ok(/What pulls you most/.test(q("#sections").textContent), "then one more");
  q('[data-gm="gmOddsPull"][data-arg="build"]').click(); let t = q("#sections").textContent;
  ok(/Your best route/.test(t) && /JEE Advanced/.test(t) && /Safety net/.test(t) && !/NEET/.test(t.replace(/Why this and not[\s\S]*/, "")) && d.querySelectorAll("#sections .gm-od .btn-p").length === 1, "one route, one net, one button");
  const er = q('[data-odds="jeerank"]');
  ok(!!er && !q('[data-odds="score"]') && /JoSAA/.test(t) && /round 5/i.test(t) && !/NEET|MBBS/.test(t) && !!q('[data-gm="gmOddsIs"][data-arg="girl"]') && !!q('[data-gm="gmOddsIs"][data-arg="home"]') && !q('[data-gm="gmOddsIs"][data-arg="ews"]') && !q('[data-gm="gmOddsIs"][data-arg="hilly"]') && !q('[data-gm="gmOddsIs"][data-arg="d1"]') && !q('[data-gm="gmOddsIs"][data-arg="mkb"]') && d.querySelectorAll("#sections .gm-od .btn-p").length === 1 && [...d.querySelectorAll("#sections .gm-od a")].every((a) => /^https:/.test(a.href) && /noopener/.test(a.rel)) && !/ on(change|click|toggle)=/.test(w.gmOddsHTML()), "the engineering plan asks for a JEE rank, draws its own bar and offers only its own facts");
  if (er) {
    er.value = "18000"; er.dispatchEvent(new w.Event("change", { bubbles: true }));
    const et0 = q("#sections").textContent;
    ok(JSON.parse(w.localStorage.getItem("gm_odds")).jeerank === 18000 && d.querySelectorAll("#sections .gm-od-sc .gm-od-b").length === 1 && /15,934/.test(et0) && /18,637/.test(et0) && !/NEET|MBBS/.test(et0), "the JEE rank is kept in gm_odds, drawn on the same bar, with last year's closing ranks");
    q('[data-gm="gmOddsIs"][data-arg="home"]').click(); const et1 = q("#sections").textContent;
    ok(/53,933/.test(et1) && /45,437/.test(et1) && /NIT/i.test(et1), "ticking home-state shows the NIT home and other-state closing ranks");
    q('[data-gm="gmOddsIs"][data-arg="girl"]').click(); const et2 = q("#sections").textContent;
    ok(/29,824/.test(et2) && /girl/i.test(et2), "ticking girl shows the 2026 girls' IIT closing rank");
  }
  w.gmOddsPull("heal"); const box = q('[data-odds="score"]'); box.value = "520"; box.dispatchEvent(new w.Event("change", { bubbles: true })); q('[data-gm="gmOddsIs"][data-arg="ews"]').click();
  t = q("#sections").textContent; ok(/at the edge/.test(t) && /Claim the EWS seats/.test(t) && /Use only what is true/.test(t) && /can be a crime/.test(t), "for medicine it adds your marks, the routes, the papers and the warning");
  ok(/nothing for SEBC, NT-B and NT-C/.test(t), "the hilly-area note names who gains nothing: " + (t.match(/on 27 seats, and .{0,40}/) || [""])[0]);
  ok([...d.querySelectorAll("#sections .gm-od a")].every((a) => /^https:/.test(a.href) && /noopener/.test(a.rel)) && !/ on(change|click|toggle)=/.test(w.gmOddsHTML()), "links are safe and no script sits in the markup");
  ok(!!q('[data-odds="score"]') && !q('[data-odds="jeerank"]') && !q('[data-gm="gmOddsIs"][data-arg="home"]') && d.querySelectorAll("#sections .gm-od-sc .gm-od-b").length === 1 && /NEET/.test(q("#sections").textContent), "medicine keeps its marks line and never gets engineering's home chip or a second bar");
  q('[data-gm="gmOddsAgain"]').click(); q('[data-gm="gmOddsWho"][data-arg="kid"]').click(); const a = q('[data-odds="age"]'); a.value = "4.5"; a.dispatchEvent(new w.Event("change", { bubbles: true }));
  const u = q("#sections").textContent; ok(/The best plan at 4/.test(u) && /under-17 ones do not/.test(u) && /Did you have fun/.test(u), "the child\u2019s plan, the job rule and what parents can do");
  // elsewhere in the world: no Indian rule is shown
  const g = abroad.window; g.goTab("odds"); g.gmOddsWho("kid"); g.gmOddsSet("age", "6"); let gt = g.document.querySelector("#sections").textContent; g.gmOddsWho("plus"); g.gmOddsPull("heal"); gt += g.document.querySelector("#sections").textContent; ok(!/Maharashtra|NEET|quota|JEE|UPSC/.test(gt) && /The best plan at 6/.test(gt) && /Work first/.test(gt), "abroad no Indian exam or rule appears");
  // names and store are its own
  const src = fs.readFileSync(path.join(__dirname, "..", "ops.js"), "utf8"), i0 = src.indexOf("/* \u2500\u2500 Beat the odds"), i1 = src.indexOf("if (window.gmFold) window.gmFold.wrap();"), own = src.slice(i0, i1), rest = src.slice(0, i0) + src.slice(i1), names = [...new Set([...own.matchAll(/window\.(gm\w+|GM_\w+) = /g)].map((m) => m[1]))], clash = names.filter((n) => new RegExp("window\\." + n + " = |function " + n + "\\b").test(rest));
  ok(i0 > 0 && names.length > 10 && !clash.length && !/"gm_odds"/.test(rest), "no name is shared with another feature: " + clash);
  console.log("test_best_odds: " + pass + " passed, " + fail + " failed"); dom.window.close(); abroad.window.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log("FAIL " + e.stack); process.exit(1); });
