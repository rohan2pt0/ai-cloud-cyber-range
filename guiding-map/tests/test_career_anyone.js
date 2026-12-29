// test_career_anyone: the Career screen starts from the person's own answers, for anyone anywhere. Six very different people
// get a sensible path in their own words; no one sees another's goal, a pay band, or a rule true only in India when they
// are elsewhere; a person's own career file loads, bad files are refused, text is never run, ticks are kept; and a ladder
// written for one kind of job can never be hard-coded into the app again. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const ops = fs.readFileSync(path.join(__dirname, "..", "ops.js"), "utf8");
const boot = (store) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { Object.keys(store || {}).forEach((k) => w.localStorage.setItem(k, JSON.stringify(store[k])));
    w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
    w.fetch = () => Promise.reject(new Error("offline")); w.URL.createObjectURL = () => "blob:x"; } });
const prof = (country, cur, extra) => Object.assign({ name: "Fake", dob: "1994-05-15", country, cur, kids: [], loans: [], example: false }, extra || {});
const PEOPLE = [
  { id: "domestic worker, Kenya", p: prof("Kenya", "KES", { net: 18000, exp: 15000, sav: 6000 }), kind: "employed", now: "I clean and cook in a family home", next: "Cook in a hotel kitchen", matter: "income" },
  { id: "student, Brazil", p: prof("Brazil", "BRL"), kind: "studying", now: "Studying at night", next: "", matter: "meaning" },
  { id: "engineer, Germany", p: prof("Germany", "EUR", { gross: 6000, net: 3900, exp: 2500, sav: 20000 }), kind: "employed", now: "Mechanical engineer", next: "Lead a small design team", matter: "hours" },
  { id: "shop owner, India", p: prof("India", "INR", { gross: 90000, net: 80000, exp: 50000, sav: 200000 }), kind: "self", now: "I run a hardware shop", next: "Open a second counter", matter: "own" },
  { id: "looking for work, no profile", p: null, kind: "looking", now: "Looking after my mother, no job", next: "Warehouse work nearby", matter: "steady" },
  { id: "executive, United Kingdom", p: prof("United Kingdom", "GBP", { gross: 40000, net: 24000, exp: 12000, sav: 900000 }), kind: "lead", now: "Managing director", next: "Chair a charity board", matter: "meaning" }];
const INDIAN = /₹|\b(PF|EPF|PPF|NPS|PRAN|CTC|SIP|FDs?|LFC|GST|PSU|44ADA)\b|gratuity|Form 16|\blakh|\bcrore|Mumbai|rupee/i;
const sec = (w) => { w.goTab("career"); const s = w.document.querySelector("#sections .section.active").cloneNode(true); s.querySelectorAll("script,style,textarea").forEach((x) => x.remove()); return s; };
const text = (w) => sec(w).textContent.replace(/\s+/g, " ");
// a guest who has not said where they are sees the app's default money sign; the words are what is checked for them
const checked = (p, s) => p ? s : s.replace(/₹/g, "");
const G = (w) => JSON.parse(w.localStorage.getItem("gm_career") || "{}");

const doms = PEOPLE.map((x) => boot(x.p ? { sovP: x.p, gm_calm: false, gm_calm_v: "2", gm_mine_done: true } : { gm_calm: false, gm_calm_v: "2" }));
const calm = boot({});
const BAKER = { kind: "securax-career", v: 1, unit: "coins a week", ladder: [
  { role: "Bake bread for a neighbour's shop", band: "3-5", by: "spring", proof: ["Twenty loaves the same size", "<img src=x onerror=\"window.pwned=1\">"] },
  { role: "My own bread stall", proof: ["Regulars on two days a week"] }],
  plan: [["offer-paper", "Agree the stall fee in a message", ["N", 7]], ["oven", "Test the oven with a full batch", ["J", 10]]],
  gaps: [["nums", "I know what one loaf costs me"], ["x-oven", "I can borrow a bigger oven"]] };
const old = new Date(Date.now() - 10 * 864e5).toISOString().slice(0, 10);
const oldUser = boot({ gm_calm: false, gm_calm_v: "2", gm_career: { cfg: { noticeStart: old, noticeMonths: 3 }, done: { "offer-paper": "2026-01-01" }, gaps: { nums: true },
    offers: [{ name: "Old offer", ctc: 500000, gates: { field: "y" } }] },
  gm_cal_seq: { "securax-gm-car-zz-gone": { s: "x", v: 1, d: old, n: "Career: a line from an older plan", g: "career" } },
  gm_matrix: { sched: { "dt-car-zz-gone": { d: old, n: "Career: a line from an older plan" } } } });

setTimeout(() => {
  try {
    const seen = [];
    PEOPLE.forEach((x, i) => {
      const w = doms[i].window, d = w.document;
      let s = sec(w);
      ok(x.id + ": the first thing asked is what they do now", /Question 1 of 3/.test(s.textContent) && /What do you do now\?/.test(s.textContent));
      ok(x.id + ": no offer table by default", !/Must-haves/.test(s.textContent));
      w.goTab("career"); d.getElementById("gmCarNowW").value = x.now; w.gmCarKind(x.kind);
      ok(x.id + ": then what they would like next", /Question 2 of 3/.test(text(w)));
      w.goTab("career");
      if (x.next) { d.getElementById("gmCarNextW").value = x.next; w.gmCarNextSave(); } else w.gmCarUnsure();
      ok(x.id + ": then what matters most", /Question 3 of 3/.test(text(w)));
      w.gmCarMatter(x.matter);
      s = sec(w);
      const lad = s.querySelector(".gm-car-ladder"), t = lad ? lad.textContent : "";
      ok(x.id + ": a path now, next step, after that", /Now/.test(t) && /Next step/.test(t) && /After that/.test(t) && !/Question \d of 3/.test(t), t.slice(0, 200));
      ok(x.id + ": in their own words", t.includes(x.now) && (x.next ? t.includes(x.next) : /Look around before choosing/.test(t)), t.slice(0, 200));
      ok(x.id + ": three proofs for each step ahead", lad.querySelectorAll("[data-onclick^=\"gmCarGap\"]").length === 6);
      ok(x.id + ": no pay band or age set for them", !/past this age|by \d\d\b|\d+-\d+ ?(L|k)\b/.test(t));
      PEOPLE.forEach((o, j) => { if (j !== i) ok(x.id + ": does not see " + o.id + "'s goal", !s.textContent.includes(o.now) && !(o.next && s.textContent.includes(o.next))); });
      const all = text(w);
      if (x.p && x.p.country === "India") ok(x.id + ": Indian items show in India", /PF|NPS/.test(all) && /CTC/.test(all));
      else ok(x.id + ": no rule or word true only in India", !INDIAN.test(checked(x.p, all)), (checked(x.p, all).match(new RegExp(".{0,60}(" + INDIAN.source + ").{0,40}", "i")) || [])[0]);
      w.gmCarAdd();
      const withOffer = text(w);
      ok(x.id + ": an offer brings the comparison", /Must-haves/.test(withOffer));
      if (!(x.p && x.p.country === "India")) ok(x.id + ": the offer too has nothing India-only", !INDIAN.test(checked(x.p, withOffer)), (checked(x.p, withOffer).match(new RegExp(".{0,60}(" + INDIAN.source + ").{0,40}", "i")) || [])[0]);
    });
    // their own currency and typed numbers, no country's tax assumed
    const de = doms[2].window; de.gmCarOffer(0, "take", 4500); de.gmCarOffer(0, "lliving", 200);
    const pay = de.gmOfferPay({ take: 4500, lliving: 200, health: true });
    ok("outside India: what reaches you, less what the job costs", pay.wealth === 4300 && pay.inh === 4500, JSON.stringify(pay));
    ok("...shown in euros", /€/.test(text(de)) && /Reaches you each month/.test(text(de)));
    // the next step is one tap on the calm tab
    const c = calm.window;
    ok("calm, first open: the question, not a payslip", /What do you do now\?/.test(text(c)) && !/payslip/i.test(sec(c).querySelector(".gm-car-lead").textContent));
    c.gmCarSkip(1); c.gmCarSkip(2); c.gmCarSkip(3);
    ok("skipping all three still gives a small exploring path", /Look around before choosing/.test(text(c)) && /After that/.test(text(c)));
    const card = sec(c).querySelector(".gm-calm-next");
    ok("...with one small thing to do next", !!card && card.getAttribute("data-next") === "step", card && card.textContent);
    c.gmCarGap("p-explore-1");
    ok("...and the next one follows the tick", /Talk to one person/.test(sec(c).querySelector(".gm-calm-next").textContent));

    // their own file
    const w = doms[1].window;
    w.gmCarGap("nums");
    ok("a career file loads", w.gmCarImport(JSON.stringify(BAKER)) === true);
    let t = text(w);
    ok("...the ladder is theirs", /My own bread stall/.test(t) && /coins a week/.test(t) && /Twenty loaves/.test(t));
    ok("...its gaps and plan show", /what one loaf costs me/.test(t) && /Test the oven/.test(t));
    ok("...ticks made before keep their ids", /1 of 2 in place/.test(t), (t.match(/\d of \d in place/) || [])[0]);
    ok("...its text is shown, never run", !w.pwned && !w.document.querySelector("#sections img[onerror]") && t.includes("<img src=x"));
    const kept = JSON.stringify(G(w).file);
    const bad = [["not json", "{"], ["no kind", JSON.stringify({ v: 1 })], ["wrong version", JSON.stringify(Object.assign({}, BAKER, { v: 2 }))],
      ["unknown entry", JSON.stringify(Object.assign({}, BAKER, { run: "alert(1)" }))], ["empty ladder", JSON.stringify(Object.assign({}, BAKER, { ladder: [] }))],
      ["bad anchor", JSON.stringify(Object.assign({}, BAKER, { plan: [["a", "x", ["Z", 1]]] }))], ["bad id", JSON.stringify(Object.assign({}, BAKER, { gaps: [["a')&&x('", "x"]] }))],
      ["reserved id", JSON.stringify(Object.assign({}, BAKER, { gaps: [["constructor", "x"]] }))], ["twice the same id", JSON.stringify(Object.assign({}, BAKER, { gaps: [["a", "x"], ["a", "y"]] }))],
      ["long text", JSON.stringify(Object.assign({}, BAKER, { ladder: [{ role: "x".repeat(500), proof: [] }] }))], ["too big", " ".repeat(70000) + JSON.stringify(BAKER)]];
    ok("a note to oneself does not stop the file, and is not kept", w.gmCarImport(JSON.stringify(Object.assign({}, BAKER, { note: "mine" }))) === true && JSON.stringify(G(w).file) === kept);
    bad.forEach(([n, f]) => ok("refused: " + n, w.gmCarImport(f) === false && JSON.stringify(G(w).file) === kept));
    w.gmCarFileRemove(); w.document.getElementById("gmYes").click();
    ok("removing the file brings their own path back, ticks kept", !G(w).file && G(w).gaps.nums === true && /Look around before choosing/.test(text(w)));

    // someone who used the screen before: numbers, offers and ticks stay; nothing retired comes back
    const o = oldUser.window; o.goTab("career");
    ok("old offers, ticks and gate answers stay", G(o).offers[0].name === "Old offer" && G(o).offers[0].gates.field === "y" && G(o).done["offer-paper"] && G(o).gaps.nums === true);
    ok("a step already ticked stays ticked", o.gmCareerDue(400).every((p) => p.id !== "offer-paper"));
    ok("due lines come only from the generic plan", o.gmCareerDue(400).every((p) => ["notice", "health", "papers", "d90"].includes(p.id)), o.gmCareerDue(400).map((p) => p.id).join());
    ok("no retired line in Coming up or the dated items", !o.gmDatedItems().some((x) => /older plan/.test(x.name)));
    const ics = o.gmCalendarDatedICS("career");
    ok("a retired step is cancelled in the calendar, without its old words", /UID:securax-gm-car-zz-gone@local/.test(ics) && /STATUS:CANCELLED/.test(ics) && !/older plan/.test(ics));

    // guard: no ladder for one kind of job is ever written into the app
    ok("no hard-coded ladder rows (a role with a pay band or a by-age)", !/\brole\s*:\s*["'][^"']+["']\s*,\s*(band|by)\s*:/.test(ops) && !/\bband\s*:\s*["']\s*\d/.test(ops));
    const block = ops.slice(ops.indexOf("9c. Career compass"), ops.indexOf("window.gmCareerHTML = careerHTML"));
    ok("the Career code holds no pay range and no by-age", block.length > 5000 && !/["']\s*\d{2,3}\s*-\s*\d{2,3}\s*["']/.test(block) && !/\bby\s*:\s*\d/.test(block));
  } catch (x) { F++; e.push("threw: " + (x && x.stack || x)); }
  console.log("test_career_anyone: " + P + " passed, " + F + " failed"); e.forEach((x) => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 2500);
