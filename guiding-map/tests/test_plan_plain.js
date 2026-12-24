// test_plan_plain: the Plan tab in plain words for ordinary working people (owner 2026-12-24). Four invented people: a UK
// parent, an Indian salaried person, a person in the Philippines, and someone with under a month of savings. No jargon
// and no other country's words by default, goals adopted once (old titles included), calls folded unless one is due,
// the quarter folded but printable, scores one tap deeper. Fake data, no network.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const HTML = fs.readFileSync(process.env.INDEX_HTML || path.join(__dirname, '..', 'index.html'), 'utf8');
const START = new Date(2027, 0, 4, 10, 0, 0).getTime();
function boot(prof, seed) {
  return new JSDOM(HTML, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) {
      const RD = w.Date;
      w.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(START); } static now() { return START; } };
      const set = (k, v) => w.localStorage.setItem(k, JSON.stringify(v));
      set("sovP", Object.assign({ name: "Fake", gross: 0, net: 0, exp: 0, sav: 0, nw: 0, kids: [], loans: [], ret: 67, tsav: 10, example: false }, prof));
      set("gm_quick_done", true); set("gm_mine_done", true); set("gm_simple", false);
      Object.keys(seed || {}).forEach((k) => set(k, seed[k]));
      w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); w.print = () => { w.__printed = true; };
    } });
}
const lm = (goals) => ({ gm_lm: { asked: "2027-01-04", goals: goals } });
const PEOPLE = {
  uk: { prof: { country: "United Kingdom", cur: "GBP", dob: "1989-05-15", net: 2600, exp: 2200, sav: 4000, kids: [{ name: "Kid", dob: "2019-01-01" }] }, goals: ["kids", "safety"] },
  in: { prof: { country: "India", cur: "INR", dob: "1993-05-15", net: 70000, exp: 45000, sav: 150000 }, goals: ["safety", "health"] },
  ph: { prof: { country: "Philippines", cur: "PHP", dob: "1999-05-15", net: 25000, exp: 20000, sav: 30000 }, goals: ["job"] },
  now: { prof: { country: "United Kingdom", cur: "GBP", dob: "1996-05-15", net: 1500, exp: 1450, sav: 200, loans: [{ type: "Card", remaining: 900, rate: 30, emi: 40, tenure: 24 }] }, goals: ["safety"] }
};
const JARGON = /antifragil|optionality|redundancy|\blevers?\b|liquid fund|\bSIPs?\b|\bAPR\b|key results?|\bOKRs?\b|second.residency|passport|timezone|hard.currency|foreign.currency|multi.currency|North star/i;
const INDIA = /\u20B9|rupee|lakh|crore|\b(EPF|PPF|NPS|FD|UPI|PAN|Aadhaar)\b|provident|India|sub-registrar/;
const INDIA_HELP = [/liquid fund/, /term cover/, /nominee/, /\bSIP\b/, /\u20B910 lakh/];
const COSTS = /open a savings account|to savings before|enjoy, and spend|extra money comes|low-risk|six months of costs|earn one certificate|deeper course|stretch strap|cover of at least|family cover/i;
// what a person reads without tapping: closed folds show their summary only
function visible(root) {
  const out = [];
  (function walk(n) {
    if (n.nodeType === 3) { out.push(n.textContent); return; }
    if (n.nodeType !== 1 || n.tagName === "STYLE" || n.tagName === "SCRIPT") return;
    if (n.tagName === "DETAILS" && !n.open) { const s = n.querySelector(":scope > summary"); if (s) out.push(s.textContent); return; }
    n.childNodes.forEach(walk);
    if (/^(DIV|BUTTON|SUMMARY|P)$/.test(n.tagName)) out.push("\n");
  })(root);
  return out.join("").replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
}
const plan = (w) => { w.goTab("plan"); return w.document.querySelector("#sections .gm-plan") || w.document.querySelector("#sections .section"); };
const lineText = (x) => { const c = x.cloneNode(true); c.querySelectorAll("*").forEach((b) => { if (b.textContent === "?" || b.className === "road-more") b.remove(); }); return c.textContent; };   // without the "?" word help
const doms = {}; Object.keys(PEOPLE).forEach((k) => { doms[k] = boot(PEOPLE[k].prof, lm(PEOPLE[k].goals)); });
const oldGoal = { o: "Build emergency fund to 6 months", at: 5, krs: [{ t: "Liquid buffer \u2265 6\u00D7 monthly expenses", v: 0.5, at: 5 }] };
const held = boot(PEOPLE.in.prof, Object.assign({ sovS: { okrs: [oldGoal] } }, lm(["safety"])));
const inNow = boot(Object.assign({}, PEOPLE.in.prof, { net: 9000, exp: 8800, sav: 300 }), lm(["safety"]));
const calls = boot(PEOPLE.uk.prof, Object.assign({ gm_calls: [{ id: "c1", text: "Fake future call", conf: 70, date: "2027-06-01", outcome: null, ts: 1 }] }, lm(["safety"])));
const due = boot(PEOPLE.uk.prof, Object.assign({ gm_calls: [{ id: "c2", text: "Fake due call", conf: 70, date: "2027-01-01", outcome: null, ts: 1 }] }, lm(["safety"])));
setTimeout(() => {
  try {
    // a step never points at something the plan has not reached yet
    const before = (w, x, y) => { const s = visible(plan(w)), i = s.search(x), j = s.search(y); return j < 0 || (i >= 0 && i < j); };
    ok("India: the savings account is opened before pay is moved to it", before(doms.in.window, /Open a savings account/, /On pay day, move/) && /Open a savings account/.test(visible(plan(doms.in.window))));
    ok("India: pay day saving starts before the last stage", before(doms.in.window, /On pay day, move/, /1 year/));
    ok("India: the nominee check waits for the last stage", before(doms.in.window, /1 year/, /matches your will/));
    ok("UK: the list comes before who gets each thing, and before where the papers are", before(doms.uk.window, /Write one list/, /Beside each thing/) && before(doms.uk.window, /Write one list/, /where these papers are/));
    ok("uneven pay is not a step for everyone", !/pay changes from month to month/.test(visible(plan(doms.in.window))));
    Object.keys(PEOPLE).forEach((k) => {
      const w = doms[k].window, sec = plan(w), t = visible(sec);
      if (process.env.SHOW) console.log("=== " + k + " ===\n" + t);
      const plain = k === "in" ? t.replace(/\bSIP\b|liquid fund/g, "") : t;   // the local names a person there would ask for
      ok(k + ": no jargon by default", !JARGON.test(plain), (plain.match(JARGON) || [""])[0]);
      if (k !== "in") ok(k + ": nothing true only in India", !INDIA.test(t), (t.match(INDIA) || [""])[0]);
      // the tab's own words: the 12 months repeat the system screens' steps, worded (and tested) there
      const mine = sec.cloneNode(true); mine.querySelectorAll(".road-more").forEach((x) => x.remove()); w.eval("[].concat.apply([], KPIs.concat(RISKS).map(function (x) { return x.steps || []; }))").forEach((s) => mine.querySelectorAll(".road-i").forEach((x) => { if (lineText(x) === s) x.remove(); }));
      const long = visible(mine).split(/\n|[.;?!](?:\s|$)|: /).filter((x) => x.trim().split(/\s+/).length > 15);
      ok(k + ": sentences of 15 words or fewer", !long.length, long.join(" | "));
      ok(k + ": no percentage", !/\d\s*%/.test(t), t.match(/.{0,30}\d\s*%/) + "");
      const cards = [...sec.querySelectorAll(".grid .kc")];
      ok(k + ": one to three goals to start with", cards.length >= 1 && cards.length <= 3, cards.length);
      ok(k + ": each has a title, a done line and a button", cards.every((c) => c.querySelector(".kl").textContent && /^Done when /.test(c.querySelector(".sys-prog").textContent) && c.querySelector("button")));
      const cols = [...sec.querySelectorAll(".road-col .road-h")].map((x) => x.textContent).filter((x) => /days|year/.test(x));
      ok(k + ": the four stages", cols.join() === "30 days,60 days,90 days,1 year", cols.join());
      const steps = new Set(w.eval("[].concat.apply([], KPIs.concat(RISKS).map(function (x) { return x.steps || []; }))"));
      const road = [...sec.querySelectorAll(".road .road-i")].map(lineText);
      ok(k + ": every line is a step the app already has, 2 or 3 a stage", road.length >= 8 && road.length <= 12 && road.every((x) => steps.has(x) || (k === "in" && /term cover/.test(x))), road.length + " " + road.filter((x) => !steps.has(x)).join(" | "));
      const help = INDIA_HELP.filter((r) => r.test([...sec.querySelectorAll(".road")].map((x) => x.textContent.replace(/\?/g, "")).join(" ")));
      ok(k + ": no country is named as a label", !/\bin India\b/i.test(t));
      ok(k + (k === "in" ? ": keeps the India help" : ": sees none of the India help"), help.length === (k === "in" ? INDIA_HELP.length : 0), help.join(" "));
      ok(k + ": order is goals, suggestions, 12 months, judgement, quarter", /Goals for this quarter[\s\S]*Good goals to start with[\s\S]*Your next 12 months[\s\S]*Test your judgement[\s\S]*Your quarter on one page/.test(t), t.slice(0, 300));
      const judge = sec.querySelector("details.gm-judge"), q = sec.querySelector("details.gm-quarter");
      ok(k + ": calls and the quarter are folded", !!judge && !judge.open && !!judge.querySelector(".gm-calls") && !!q && !q.open);
      ok(k + ": print is inside the quarter, with the scores one tap deeper", /Print \/ Save PDF/.test(q.textContent) && /out of 100/.test(q.querySelector("details.gm-plan-sum").textContent) && /Work on next/.test(q.textContent));
      q.querySelector("button").click();
      ok(k + ": printing opens the quarter first", w.__printed === true && q.open);
    });
    const now = visible(plan(doms.now.window));
    ok("under a month: nothing that costs money", !COSTS.test(now), (now.match(COSTS) || [""])[0]);
    { const t = visible(plan(inNow.window));
      ok("India under a month: the free help only", /term cover/.test(t) && /nominee/.test(t) && !/liquid fund|\bSIP\b|lakh/.test(t), t.slice(0, 600)); }
    { const w = doms.uk.window, sec = plan(w), title = sec.querySelector(".grid .kc .kl").textContent;
      w.adoptOKR(0);
      ok("adopting adds the goal with its done line", w.S.okrs.length === 1 && w.S.okrs[0].o === title && /^Done when /.test(w.S.okrs[0].krs[0].t), JSON.stringify(w.S.okrs));
      w.adoptOKR(0);
      ok("a second tap adds nothing", w.S.okrs.length === 1, w.S.okrs.length);
      const after = plan(w);
      ok("an adopted goal is not suggested again", [...after.querySelectorAll(".grid .kl")].every((x) => x.textContent !== title));
      ok("and shows on the quarter page", after.querySelector("details.gm-quarter").textContent.indexOf(title) >= 0); }
    { const w = held.window, t = visible(plan(w));
      ok("a goal held under its old title is not suggested again", !/Money for a bad month\n/.test(t.split("Your next 12 months")[0]), t.slice(0, 300));
      w.__sugCache = { picks: [{ id: "emergency", t: "Money for a bad month", kr: "Done when x." }] }; w.adoptOKR(0);
      ok("and is not added twice", w.S.okrs.length === 1, w.S.okrs.length);
      ok("the saved goal is untouched", w.S.okrs[0].o === oldGoal.o && w.S.okrs[0].krs[0].t === oldGoal.krs[0].t && w.S.okrs[0].krs[0].v === 0.5); }
    { const w = doms.in.window; const first = [...plan(w).querySelectorAll(".road .road-i")].map(lineText).filter((x) => !/term cover/.test(x))[0];
      const it = w.eval("KPIs.concat(RISKS)").filter((x) => (x.steps || []).indexOf(first) >= 0)[0];
      w.gmStepTick(w.eval("RISKS").indexOf(it) >= 0 ? "r" : "k", w.eval(w.eval("RISKS").indexOf(it) >= 0 ? "RISKS" : "KPIs").indexOf(it), it.steps.indexOf(first));
      ok("a ticked step leaves the 12 months", [...plan(w).querySelectorAll(".road .road-i")].every((x) => lineText(x) !== first), first); }
    { const sec = plan(calls.window);
      ok("a call not yet due stays folded", !!sec.querySelector("details.gm-judge") && !sec.querySelector("details.gm-judge").open && !/Fake future call/.test(visible(sec))); }
    { const sec = plan(due.window), t = visible(sec);
      ok("a due call is open, near the top", !sec.querySelector("details.gm-judge") && /Goals for this quarter[\s\S]*Fake due call[\s\S]*Good goals to start with/.test(t), t.slice(0, 300)); }
  } catch (x) { ok("ran", false, x.stack); }
  console.log("test_plan_plain the plan in plain words: " + P + " passed, " + F + " failed");
  e.forEach((x) => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 1800);
