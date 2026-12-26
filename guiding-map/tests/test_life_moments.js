// test_life_moments: a friend, a thinking partner and a guide, personal on the device (owner: "tiles and options
// reposition, show, hide or prioritise per person ... with no external dependency"). Twelve invented people of different
// ages, countries and facts use the app differently over eight weeks on a simulated calendar. Held: each gets a clearly
// different order; safety is always there; the order changes at most once a week by itself; nothing becomes unreachable;
// no home goal under 18; a heavy day shrinks Today; the new words hold nothing about partners, money signs or one
// country's schemes. Fake data only, no network.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const HTML = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
// Each part runs in its own process (PART), as many at once as the machine has cores; the first process only adds up.
const PART = process.env.LM_PART || "";
const PARTS = ["weeks", "screens", "walk0", "walk1", "walk2", "walk3", "systems"];   // taken from the end: the long ones first
const is = (name) => PART === name;
const DAY = 864e5, START = new Date(2027, 0, 4, 10, 0, 0).getTime();   // a Monday
const dob = (age) => (2026 - age) + "-03-10";

function boot(person, seed) {
  return new JSDOM(HTML, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) {
      const RD = w.Date;
      w.__at = START;
      w.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(w.__at); } static now() { return w.__at; } };
      const set = (k, v) => w.localStorage.setItem(k, JSON.stringify(v));
      set("sovP", { name: "Fake", dob: dob(person.age), country: person.country, cur: person.cur, gross: 3000, net: 2000, exp: 900, sav: 400,
        nw: 2500, kids: [], loans: [], ret: 70, tsav: 20, example: false });
      set("gm_mine_done", true); set("gm_quick_done", true); set("gm_region", "global"); set("gm_simple", !!person.simple);
      set("gm_facts", person.facts || {});
      Object.keys(seed || {}).forEach((k) => set(k, seed[k]));
      w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
    } });
}
// invented people: age, place, facts, what is on their mind, what they open
const PEOPLE = [
  { id: "p1", age: 16, country: "Ghana", cur: "GHS", facts: { stage: "student" }, goals: ["job"], uses: ["guide", "wheel"] },
  { id: "p2", age: 18, country: "Kenya", cur: "KES", facts: { stage: "student", kids: false }, goals: ["job", "health"], uses: ["career", "book"] },
  { id: "p3", age: 22, country: "Peru", cur: "PEN", facts: { stage: "salaried" }, goals: ["safety"], uses: ["money", "arch"] },
  { id: "p4", age: 27, country: "Vietnam", cur: "VND", facts: { stage: "independent", kids: false }, goals: ["home", "safety"], uses: ["score", "plan"] },
  { id: "p5", age: 35, country: "Brazil", cur: "BRL", facts: { stage: "salaried", kids: true }, goals: ["kids", "safety"], uses: ["kids", "money"] },
  { id: "p6", age: 41, country: "Egypt", cur: "EGP", facts: { stage: "business", parents: true }, goals: ["parents", "health"], uses: ["inbox", "systems"] },
  { id: "p7", age: 50, country: "Germany", cur: "EUR", facts: { stage: "salaried", parents: true, home: true }, goals: ["parents"], uses: ["breaks", "cal"] },
  { id: "p8", age: 58, country: "Mexico", cur: "MXN", facts: { stage: "salaried" }, goals: ["health", "safety"], uses: ["wheel", "stack"] },
  { id: "p9", age: 67, country: "Japan", cur: "JPY", facts: { stage: "retired", kids: true }, goals: ["health"], uses: ["cal", "breaks"] },
  { id: "p10", age: 74, country: "France", cur: "EUR", facts: { stage: "retired", kids: false }, goals: [], uses: ["map", "arch"] },
  { id: "p11", age: 30, country: "Canada", cur: "CAD", facts: { stage: "salaried" }, goals: [], uses: ["commit", "all"], simple: true },
  { id: "p12", age: 45, country: "Indonesia", cur: "IDR", facts: { stage: "business", kids: true }, goals: ["safety"], uses: ["life", "ops"], simple: true }
];
const sheet = (w) => { w.gmNavMore(false); w.gmNavMore(true); return [...w.document.querySelectorAll("#gmMoreSheet [data-tab]")].map((b) => b.getAttribute("data-tab")); };
const forYou = (w) => { sheet(w); const out = []; for (let x = w.document.querySelector("#gmMoreSheet .gm-more-h").nextElementSibling; x && x.hasAttribute("data-tab"); x = x.nextElementSibling) out.push(x.getAttribute("data-tab")); return out; };
const ymd = (ms) => { const d = new Date(ms); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
const doms = !is("weeks") ? [] : PEOPLE.map((p) => boot(p, { gm_lm: p.goals.length ? { asked: ymd(START), goals: p.goals } : { asked: ymd(START) }, gm_use_since: ymd(START) }));
const H = is("screens") && boot(PEOPLE[4], { gm_lm: { asked: ymd(START), goals: ["kids"] }, gm_last_export: ymd(START),
  gm_inbox: [{ id: "fakeLate", t: "Fake late step", kind: "action", area: "", due: "2026-12-01", next: "", done: "", created: START - 40 * DAY }] });
const Y = is("screens") && boot({ age: 16, country: "Ghana", cur: "GHS" }, { gm_lm: { asked: ymd(START), goals: ["home", "job"] } });
const N = is("screens") && boot(PEOPLE[4]);
const Q = is("screens") && boot(PEOPLE[1]);
const E = is("screens") && boot(PEOPLE[2]);   // an existing person who has never met the question
const M = (is("screens") || is("systems")) && boot({ age: 15, country: "Ghana", cur: "GHS" }, { gm_lm: { asked: ymd(START), goals: ["safety"] } });
// the four people in the pictures
const FOUR = !is("screens") ? [] : [["student", PEOPLE[1]], ["parent", PEOPLE[4]], ["carer", PEOPLE[6]], ["retiree", PEOPLE[8]]].map((x) =>
  [x[0], boot(x[1], { gm_lm: { asked: ymd(START), goals: x[1].goals } })]);
// seasons: the same July and January day in five time zones, each in its own process (the zone is fixed per process)
// the systems a chosen answer runs: invented people in India and elsewhere, one answer each
const PROF = (o) => Object.assign({ name: "Fake", dob: dob(40), country: "Kenya", cur: "KES", gross: 3000, net: 2000, exp: 900, sav: 400,
  nw: 2500, kids: [], loans: [], ret: 70, tsav: 20, example: false }, o);
const one = (goal, prof, seed) => boot({ age: 40, country: "Kenya", cur: "KES" },
  Object.assign({ gm_lm: { asked: ymd(START), goals: [goal] }, sovP: PROF(prof || {}), gm_region: /India/.test((prof || {}).country || "") ? "local" : "global" }, seed || {}));
const IN = { country: "India", cur: "INR", net: 90000, exp: 50000, sav: 120000, gross: 110000, nw: 900000 };
const LOANS = [{ type: "Personal loan", remaining: 500, rate: 16, emi: 40, tenure: 24 }];
const SYS = !is("systems") ? {} : {
  map: one("safety"), tick: one("safety", IN), lead: one("safety", Object.assign({ loans: LOANS }, IN, { sav: 250000 })),
  debtKE: one("safety", { loans: LOANS, sav: 40000 }), ex: one("health"), fin: one("health", { dob: dob(67), country: "Japan", cur: "JPY" }),
  exIN: one("safety", IN, { sovP: PROF(Object.assign({}, IN, { net: 95000, exp: 60000, sav: 35000 })) }),
  job: one("job", { dob: dob(21) }), jobIN: one("job", Object.assign({ dob: dob(21) }, IN)), heavy: one("health"),
  teen: one("health", { dob: dob(15) }), week: one("safety", IN),
  carer: one("parents", { country: "Germany", cur: "EUR", parents: true })
};
// one phone per country, its answer changed for each walk
const GOALS = ["job", "safety", "home", "kids", "parents", "health"];
const WALK = /^walk(\d)$/.test(PART) ? +PART.slice(4) : -1;   // walk0/1: Kenya, walk2/3: Germany, three answers each
const ABROAD = (WALK < 0 ? [] : [[["Kenya", "KES"], ["Germany", "EUR"]][WALK >> 1]]).map((c) =>
  [c[0], one("job", { country: c[0], cur: c[1], parents: true, pname: "Zed", loans: LOANS, kids: [{ name: "Kid", dob: dob(6) }] })]);
const SEASON = [["Africa/Nairobi", "Kenya", "", ""], ["America/Sao_Paulo", "Brazil", "Winter", "Summer"], ["Europe/Berlin", "Germany", "Summer", "Winter"],
  ["Asia/Tokyo", "Japan", "Summer", "Winter"], ["Asia/Kolkata", "India", "Monsoon", "Winter"]];

function report() {
  console.log("LM_RESULT " + JSON.stringify({ P: P, F: F, e: e })); process.exit(0);
}
function gather() {
  const { spawn } = require("child_process"), todo = PARTS.slice(), cores = Math.max(2, require("os").cpus().length);
  let running = 0, left = PARTS.length;
  const next = () => {
    while (running < cores && todo.length) {
      const part = todo.pop(); running++; let out = "";
      const c = spawn(process.execPath, [__filename], { env: Object.assign({}, process.env, { LM_PART: part }) });
      c.stdout.on("data", (d) => { out += d; }); c.stderr.on("data", (d) => { out += d; });
      c.on("close", (code) => {
        const m = out.match(/LM_RESULT (.*)/);
        if (m && code === 0) { const r = JSON.parse(m[1]); P += r.P; F += r.F; e = e.concat(r.e); }
        else ok("the part ran: " + part, false, "exit " + code + " " + out.slice(-400));
        running--; if (--left) return next();
        console.log("test_life_moments: " + P + " passed, " + F + " failed"); if (F) { e.forEach((x) => console.log("  " + x)); process.exit(1); } process.exit(0);
      });
    }
  };
  next();
}
if (!PART) gather(); else setTimeout(() => {
  try {
    if (is("weeks")) {
    // 1. eight weeks of different use
    const final = {};
    PEOPLE.forEach((p, n) => {
      const w = doms[n].window; let week = null, seen = null;
      for (let day = 0; day < 56; day++) {
        w.__at = START + day * DAY;
        const order = sheet(w), key = order.join(",");
        if (day % 7 === 0) { week = key; }
        // the person's own use this week must not move anything under the thumb
        p.uses.forEach((t, i) => { if (day % (i + 1) === 0) w.gmUse("tab:" + t); });
        const again = sheet(w).join(",");
        // the simple view gains one door a week by itself; that lands on a new week too in this calendar
        if (again !== week && seen === null) seen = "day " + day + ": " + week + " -> " + again;
      }
      ok(p.id + ": the order changes at most once a week", seen === null, seen);
      final[p.id] = sheet(w);
      const all = w.eval("TABS.map(function (t) { return t[0]; })"), bar = ["today", "inbox", "okr", "money"];
      if (!p.simple) {
        const miss = all.filter((t) => bar.indexOf(t) < 0 && final[p.id].indexOf(t) < 0 && !(t === "kids" && p.facts.kids === false) && t !== "prop");
        ok(p.id + ": every screen is still in More", !miss.length, miss.join(" "));
        const six = forYou(w);
        ok(p.id + ": at most six under For you, safety among them", six.length <= 6 && six.indexOf("deadlines") >= 0 && six.indexOf("risk") >= 0, six.join());
        if (p.goals.length) ok(p.id + ": safety does not lead a person with something on their mind", six[0] !== "deadlines" && six[0] !== "risk", six.join());
      }
      ok(p.id + ": no screen twice", new Set(final[p.id]).size === final[p.id].length, final[p.id].join());
    });
    const keys = PEOPLE.map((p) => final[p.id].join(","));
    ok("twelve people, twelve different orders", new Set(keys).size === 12, new Set(keys).size);
    const tops = PEOPLE.map((p) => final[p.id].filter((t) => t !== "risk" && t !== "deadlines").slice(0, 3).join(","));
    ok("…clearly different at the top too", new Set(tops).size >= 9, tops.join(" | "));
    PEOPLE.filter((p) => !p.simple).forEach((p) => ok(p.id + ": what they use is near the top", p.uses.some((t) => final[p.id].slice(0, 8).indexOf(t) >= 0), final[p.id].slice(0, 8).join()));

    // 2. the pure order: safety, pin, chosen answer, use, then a stage guess that fades
    const w = doms[0].window, ids = (r) => r.shown.map((x) => x.id);
    const items = ["map", "wheel", "money", "career", "risk", "arch"].map((id) => ({ id }));
    const base = { goals: [], pins: [], hidden: {}, use: {}, today: "2027-03-01", since: "2027-03-01", age: null, stages: [] };
    const c = (o) => Object.assign({}, base, o);
    ok("with nothing known, only safety moves", ids(w.gmPersonalOrder(items, c({ today: "2027-05-01" }))).join() === "risk,map,wheel,money,career,arch");
    const s = ids(w.gmPersonalOrder(items, c({ pins: ["arch"], goals: ["job"], use: { "tab:map": { d: ["2027-03-01", "2027-02-27"] } } })));
    ok("safety, pin, answer, use", s.slice(0, 4).join() === "risk,arch,career,map", s.join());
    const young = c({ age: 20 });
    ok("a stage guess leads at first", ids(w.gmPersonalOrder(items, young))[1] === "career");
    ok("…and is gone after four weeks", ids(w.gmPersonalOrder(items, c({ age: 20, today: "2027-04-01" })))[1] === "map");
    const h = w.gmPersonalOrder(items, c({ hidden: { map: "2027-02-01", risk: "2027-02-01" } }));
    ok("a hidden screen leaves the list; a safety one cannot", h.hidden.map((x) => x.id).join() === "map" && ids(h)[0] === "risk");

    // 3. pin, hide, why, one use brings it back, reset
    const v = doms[4].window, dv = v.document;
    v.__at = START + 60 * DAY;
    v.gmItemMenu("arch");
    ok("the small menu says why, and offers pin and hide", /Why is this here\?/.test(dv.getElementById("gmOverlay").textContent) && !!dv.querySelector('[data-gm="gmHide"]') && !!dv.querySelector('[data-gm="gmPin"]'));
    dv.querySelector('#gmOverlay [data-gm="gmHide"]').click();
    let box = (sheet(v), dv.getElementById("gmMoreSheet"));
    const hid = box.querySelector('[data-tab="arch"]').closest("details");
    ok("a hidden screen is kept under Hidden in More", !!hid && /^Hidden/.test(hid.querySelector("summary").textContent));
    ok("…and search still finds it", v.gmMoreFind("Archive") > 0);
    v.goTab("arch");
    ok("opening it once brings it back", !JSON.parse(v.localStorage.getItem("gm_lm")).hidden.arch);
    v.gmItemMenu("risk");
    ok("a safety screen offers no Hide", !dv.querySelector('#gmOverlay [data-gm="gmHide"]'));
    v.gmPin("map");
    ok("a pinned screen comes up", sheet(v).indexOf("map") < 5, sheet(v).slice(0, 6).join());
    v.document.querySelector("#gmMoreSheet .gm-arr").click();
    v.document.querySelector('#gmMoreSheet [data-tab="life"]').click();   // Money moved to the bottom bar (2026-12-25)
    ok("Pin or hide: a tap on a screen opens its menu, not the screen", /Why is this here/.test((dv.getElementById("gmOverlay") || {}).textContent || ""));
    v.gmLmReset();
    const after = JSON.parse(v.localStorage.getItem("gm_lm"));
    ok("Reset to normal clears picks, pins and hidden", !after.goals && !after.pins && !after.hidden && !!after.from, JSON.stringify(after));

    }
    if (is("screens")) {
    const ids = (r) => r.shown.map((x) => x.id), c = (o) => Object.assign({ goals: [], pins: [], hidden: {}, use: {}, today: "2027-03-01", since: "2027-03-01", age: null, stages: [] }, o);
    const w = Y.window;
    // 4. under 18
    ok("under 18: no home goal offered", w.gmLmChoices(16, {}).indexOf("home") < 0);
    ok("adults are offered at most six", w.gmLmChoices(35, { kids: true }).length === 6 && w.gmLmChoices(35, { kids: false }).indexOf("kids") < 0);
    const y = Y.window; y.goTab("today"); y.renderAll();
    const card = y.document.querySelector("#sections .gm-t2-next");
    ok("under 18: a stored home goal is not shown", !!card && !/A home/.test(y.document.getElementById("sections").textContent) && card.querySelector(".gm-t2-k").textContent === "First job or career");
    ok("under 18: no money screen is pushed by a guess", ids(y.gmPersonalOrder([{ id: "map" }, { id: "money" }, { id: "growth" }], c({ age: 16, goals: ["home"] })))[0] === "map");

    // 5. the question, the mood line, the heavy day
    const q = Q.window, dq = q.document;
    q.gmMindOpen();
    let opts = [...dq.querySelectorAll('#gmOverlay [data-gm="gmMindPick"]')];
    ok("at most six answers, none impossible", opts.length && opts.length <= 6 && !opts.some((b) => /My children/.test(b.textContent)), opts.map((b) => b.textContent).join());
    opts.slice(0, 4).forEach((b) => b.click());
    ok("three at most", dq.querySelectorAll('#gmOverlay [aria-pressed="true"]').length === 3);
    dq.querySelector('#gmOverlay [data-gm="gmMindSave"]').click();
    ok("saved on the device", JSON.parse(q.localStorage.getItem("gm_lm")).goals.length === 3 && !dq.getElementById("gmOverlay"));
    const x = E.window, dx = x.document; x.goTab("today"); x.renderAll();
    const line = () => dx.querySelectorAll("#sections .gm-mind-ask");
    ok("someone who never met the question sees one line, with answer and dismiss", line().length === 1 && /What\u2019s on your mind\?/.test(line()[0].textContent) && line()[0].querySelectorAll("button").length === 2);
    ok("…under the next step card, so it never pushes it down", !!(dx.querySelector("#sections .gm-t2-next").compareDocumentPosition(line()[0]) & 4));
    line()[0].querySelector('[data-gm="gmMindLater"]').click();
    ok("dismissed for good: no line, and no mood line without a chosen answer", !line().length && !dx.querySelector("#sections .gm-mood"));
    const n = N.window; n.goTab("today"); n.renderAll();
    n.document.querySelector('#sections .gm-mind-ask [data-gm="gmMindOpen"]').click();
    ok("one tap opens the question", !!n.document.querySelector('#gmOverlay [data-gm="gmMindPick"]'));
    q.goTab("today"); q.renderAll();
    const sec = () => dq.getElementById("sections");
    ok("then one line: How are you today?", sec().querySelectorAll(".gm-mood").length === 1 && sec().querySelectorAll(".gm-mood button").length === 3);
    q.gmMood("okay");
    ok("answered: the line is gone for the day", !sec().querySelector(".gm-mood"));

    const hw = H.window; hw.goTab("today"); hw.renderAll();
    const hs = () => hw.document.getElementById("sections");
    const shown = () => [...hs().querySelectorAll("button, summary, a[href]")].filter((el) => { for (let x = el; x && x !== hs(); x = x.parentElement) { if (x.hidden) return false; if (x.tagName === "DETAILS" && !x.open && !(x.querySelector(":scope > summary") || {}).contains?.(el)) return false; } return true; }).length;
    const before = shown();
    const cands = hw.gmTodayCands(), gi = cands.findIndex((x) => x.goal);
    ok("the goal step competes for Today", gi >= 0);
    ok("…never ahead of an overdue or safety item", gi > cands.findIndex((x) => x.id === "ib-fakeLate") && cands.slice(gi + 1).every((x) => !/^(ib|cu)-|^unsaved|^debt|^drift/.test(x.id)), cands.map((x) => x.id).join());
    hw.gmMood("heavy");
    ok("a heavy day shows far less", shown() < before / 2, shown() + " of " + before);
    ok("…one step, and the overdue one stays in sight", hs().querySelectorAll(":scope .gm-t2 > .gm-t2-next").length === 1 && /Fake late step/.test(hs().querySelector(".gm-t2 > .gm-t2-next").textContent));
    ok("…everything else folded, with a kind line and a way to help", !hs().querySelector(".gm-heavy-rest").open && !!hs().querySelector('[data-gm="gmTalk"]') && !!hs().querySelector('.gm-mood-on [data-gm="gmHelpNow"]'));
    ok("…and nothing is lost", !!hs().querySelector(".gm-heavy-rest .gm-t2-habits") && !!hs().querySelector(".gm-heavy-rest .gm-t2-more"));
    ok("the thought fits the day", JSON.parse(require("fs").readFileSync(require("path").join(__dirname, "..", "thoughts", "thoughts.json"), "utf8")).thoughts.some((x) => x.mood === "heavy" && x.text === hs().querySelector(".gm-thought blockquote").textContent), hs().querySelector(".gm-thought blockquote").textContent);
    hw.gmHelpNow();
    const help = hw.document.getElementById("gmOverlay").textContent;
    ok("help: local emergency number and a directory, no invented number", /local emergency number/.test(help) && !!hw.document.querySelector('#gmOverlay a[href="https://findahelpline.com"]') && !/\d{3}/.test(help));
    hw.gmClose(); hw.gmMood("okay");

    // 6. Today differs per person: the chosen answer's step is the main card, the foundations step one line under it
    const titles = FOUR.map(([name, dom]) => {
      const w4 = dom.window; w4.goTab("today"); w4.renderAll();
      const s = w4.document.getElementById("sections"), card = s.querySelector(".gm-t2 > .gm-t2-next");
      const also = s.querySelector(".gm-t2 > .gm-also");
      ok(name + ": the card holds the step, when, and I did it", !!card && card.querySelectorAll('[data-gm="gmStepWhen"]').length === 3 && !!card.querySelector('[data-gm="gmStepDone"]'));
      ok(name + ": the foundations step stays in sight with its action", !!also && /^Also worth doing: /.test(also.textContent) && !!also.querySelector("button") && !also.closest("details"));
      ok(name + ": not listed twice", !s.querySelector('[data-sec="goal"]') && !!s.querySelector('[data-sec="reflect"]'));
      return card.querySelector(".gm-t2-k").textContent + " | " + card.querySelector(".gm-t2-t").textContent;
    });
    ok("the four picture people have different main cards", new Set(titles).size === 4, titles.join(" / "));
    hw.goTab("today"); hw.renderAll();
    ok("an overdue item takes the card back", /Fake late step/.test(hw.document.querySelector("#sections .gm-t2 > .gm-t2-next").textContent) && !hw.document.querySelector("#sections .gm-also") && !!hw.document.querySelector('#sections [data-sec="goal"]'));
    const st = FOUR[1][1].window;
    st.localStorage.setItem("gm_first_open", JSON.stringify("2026-11-01")); st.localStorage.removeItem("gm_last_export"); st.renderAll();
    ok("so does a copy never saved", /live only on this phone/.test(st.document.querySelector("#sections .gm-t2-next").textContent));

    // 7. under 18: no investing, loan or insurance step, the existing ones included
    const m = M.window, BAD = /\b(SIP|invest\w*|loans?|insur\w*|cover|policy|top-up|credit cards?)\b/i;
    const stack = JSON.parse(JSON.stringify(m.gmStackOpen({ all: true }))).map((x) => x.text);
    ok("under 18: none is offered from the foundations", stack.length > 3 && !stack.some((t) => BAD.test(t)), stack.filter((t) => BAD.test(t)).join(" | "));
    m.goTab("today"); m.renderAll();
    const today = [...m.document.querySelectorAll("#sections .gm-t2-next, #sections .gm-also, #sections .gm-t2-later")].map((el) => el.textContent).join(" ");
    ok("under 18: none in the next step, Later or the foundations line", today.length > 40 && !BAD.test(today), (today.match(BAD) || [""])[0]);

    // 8. the season is never wrong
    const code = "const {JSDOM}=require('jsdom'),fs=require('fs');const d=new JSDOM(fs.readFileSync('index.html','utf8'),{runScripts:'dangerously',pretendToBeVisual:true,url:'https://hub.securax.localhost/',"
      + "beforeParse(w){w.Intl=Intl;w.localStorage.setItem('sovP',JSON.stringify({name:'Fake',country:process.argv[1],example:false,dob:'1990-01-01'}));w.localStorage.setItem('gm_region',JSON.stringify('local'));w.scrollTo=()=>{};w.matchMedia=()=>({matches:false,addListener(){},addEventListener(){}});w.fetch=()=>Promise.reject(1)}});"
      + "setTimeout(()=>{const w=d.window;console.log('SEASON:'+[new w.Date(2027,6,15),new w.Date(2027,0,15)].map(x=>w.gmSeasonLine(x).split(' \\u00b7 ')[0]).join(','));process.exit(0)},1200)";
    SEASON.forEach(([tz, country, jul, jan]) => {
      const out = require("child_process").spawnSync(process.execPath, ["-e", code, country], { cwd: path.join(__dirname, ".."), env: Object.assign({}, process.env, { TZ: tz }), encoding: "utf8" }).stdout || "";
      ok("season in " + tz, (out.match(/SEASON:(.*)/) || [])[1] === jul + "," + jan, out.slice(-80));
    });

    // 9. the guide: steps, when, done, weekly question
    hw.gmStepWhen("kids:evening");
    ok("an if-then choice is kept", JSON.parse(hw.localStorage.getItem("gm_lm")).when.kids === "evening");
    hw.gmStepDone("kids");
    ok("done: the next step waits for another day", !hw.gmTodayCands().some((x) => x.goal) && /Family time: 1 of \d steps built/.test(hs().querySelector('[data-sec="goal"]').textContent));
    hw.document.getElementById("gmReflect").value = "Fake good moment"; hw.gmReflectSave();
    ok("the weekly line is kept on the device", Object.values(JSON.parse(hw.localStorage.getItem("gm_lm")).notes).join() === "Fake good moment");

    }
    // 11. goals run the systems the app already has (goTab draws the screen)
    const cardOf = (w) => { w.goTab("today"); return w.document.querySelector("#sections .gm-t2 > .gm-t2-next"); };
    const goalOf = (w) => w.gmTodayCands().filter((x) => x.goal)[0];
    const sysOf = (w) => (goalOf(w) || {}).sys;
    if (is("systems")) {
    const read = (w, k, d) => JSON.parse(w.localStorage.getItem(k) || JSON.stringify(d));
    const ticks = (w, k) => (read(w, "sovS", {}).checked || {})[k] || [];
    const mw = SYS.map.window, map = mw.gmLmMap(), lists = mw.eval("({ k: KPIs, r: RISKS, h: HABITS.map(function (x) { return x.id; }) })");
    const cals = mw.gmCalendarRegistry().map((x) => x.id);
    const find = (id) => lists[id.indexOf("r_") === 0 ? "r" : "k"].filter((x) => x.id === id)[0];
    ok("every answer maps to systems", Object.keys(map.goals).sort().join() === "health,home,job,kids,parents,safety");
    Object.keys(map.goals).forEach((g) => map.goals[g].forEach((id) => ok("mapped system exists: " + id, !!map.sys[id] && !!find(id))));
    Object.keys(map.sys).forEach((id) => {
      const m = map.sys[id], n = id === "debt" ? SYS.lead.window.eval("KPIs.filter(function (k) { return k.id === 'debt'; })[0].steps.length") : (find(id) || { steps: [] }).steps.length;
      ok(id + ": every step id exists", m.order.every((i) => i < n), n);
      ok(id + ": habit and review exist", (!m.habit || lists.h.indexOf(m.habit) >= 0) && (map.review[m.review].cal === "family" || cals.indexOf(map.review[m.review].cal) >= 0), m.habit + " " + m.review);
    });

    // a tick on Today is the system screen's tick, and the reverse
    const t = SYS.tick.window; let cc = cardOf(t);
    ok("the card names the system and its progress", /Emergency fund: 0 of \d steps built/.test(cc.textContent.replace(/\?/g, "")) && sysOf(t).id === "emergency", cc.textContent.slice(0, 120));
    ok("…with one primary action and a way to the system", cc.querySelectorAll(".btn-p").length === 1 && !!cc.querySelector('[data-gm="gmSysSee"]'));
    cc.querySelector('[data-gm="gmStepDone"]').click();
    ok("ticked on Today, ticked in the system", ticks(t, "k:emergency").join() === "0", ticks(t, "k:emergency").join());
    const i = t.eval("KPIs.map(function (k) { return k.id; })").indexOf("emergency");
    t.openK(i);
    ok("…and shown ticked on the system screen", t.document.querySelectorAll("#m_sys .step input")[0].checked);
    t.document.querySelectorAll("#m_sys .step input")[1].click(); t.closeM();
    t.__at = START + DAY;
    ok("ticked on the system screen, Today moves past it", sysOf(t).done.length === 2 && sysOf(t).next === 2, JSON.stringify(sysOf(t).done));
    cardOf(t).querySelector('[data-gm="gmSysSee"]').click();
    ok("See my system opens that system at the step", t.document.getElementById("mo").classList.contains("open") && /Emergency Fund/.test(t.document.getElementById("m_t").textContent)
      && t.document.querySelectorAll("#m_sys .step")[2].classList.contains("gm-lm-here"));
    t.closeM(); t.gmStepBack("safety");
    ok("Go back one step unticks what Today ticked", ticks(t, "k:emergency").join() === "1", ticks(t, "k:emergency").join());

    // the lead follows the person's own numbers: half a cushion and a costly loan puts the loan first
    ok("no numbers against it: the emergency fund leads", sysOf(SYS.tick.window).id === "emergency");
    ok("a part-built cushion and a costly loan: the loan leads", sysOf(SYS.lead.window).id === "debt", sysOf(SYS.lead.window).id);
    ok("a cushion already full is skipped", sysOf(SYS.debtKE.window).id === "debt", sysOf(SYS.debtKE.window).id);

    // a finished system is said once and moves on
    const f = SYS.fin.window; let guard = 0;
    ok("health starts with exercise, smallest step first", sysOf(f).id === "exercise" && sysOf(f).next === 4, JSON.stringify([sysOf(f).id, sysOf(f).next]));
    ok("over 60: no interval set, no pull-up bar", sysOf(f).steps.indexOf(3) < 0 && sysOf(f).steps.indexOf(0) < 0);
    const exIdx = f.eval("KPIs.map(function (k) { return k.id; })").indexOf("exercise");
    while (sysOf(f) && sysOf(f).id === "exercise" && guard++ < 9) {
      const x = goalOf(f);
      if (x.gm === "gmStepDone") f.gmStepDone("health"); else { f.openK(exIdx); f.tg("k", exIdx, x.sys.next); f.closeM(); }
      f.__at += DAY;
    }
    cc = cardOf(f);
    ok("a finished system moves to the second (over 50 the checks weigh more than sleep)", sysOf(f).id === "checkups", cc.textContent.slice(0, 160));
    ok("a done-marker is not shown as done", !/Q\d done/.test(cc.querySelector(".gm-t2-t").textContent), cc.querySelector(".gm-t2-t").textContent);
    ok("…says so, with what keeps it running", /Weekly exercise: every step is built\. Your daily habit, Move, and the Sunday Pulse now keep it running\./.test(cc.textContent), cc.textContent);
    f.__at += DAY;
    ok("…once", !/every step is built/.test(cardOf(f).textContent));

    // the smallest step, one short sentence, shown whole
    const ex = SYS.ex.window; cc = cardOf(ex);
    const step = find("exercise").steps[4];
    ok("the step is one short sentence, shown whole", step.length <= 90 && cc.querySelector(".gm-t2-t").textContent === step, cc.querySelector(".gm-t2-t").textContent);
    ok("the habit already on Today is pointed to, not repeated", /Daily habit: Move, in the three small things below\./.test(cc.textContent));
    ex.tgHabit(0); cc = cardOf(ex);
    ok("once ticked: the next review, with add to calendar", /Next review: /.test(cc.textContent) && !!cc.querySelector('[data-gm="gmSysCal"]'));
    cc.querySelector('[data-gm="gmSysCal"]').click();
    ok("…added: the offer goes", !cardOf(ex).querySelector('[data-gm="gmSysCal"]') && !!ex.localStorage.getItem("gm_cal_exported_weekly"));

    // when will you do it: kept, and brought back kindly once
    ex.gmStepWhen("health:evening");
    ok("the chosen time is shown", /When: Evening/.test(cardOf(ex).textContent) && !!cardOf(ex).querySelector('[data-gm="gmStepWhenAgain"]'));
    ex.__at = START + DAY;
    ok("not done: it comes back kindly", /still waiting, and that is fine/.test(cardOf(ex).textContent));
    ex.__at = START + 2 * DAY;
    ok("…only once", !/still waiting/.test(cardOf(ex).textContent));

    // a heavy day: only the smallest version
    const hv = SYS.heavy.window; cardOf(hv); hv.gmMood("heavy"); cc = cardOf(hv);
    ok("heavy: the habit's smallest version only", /Shoes on, one set\. That counts\./.test(cc.textContent) && !cc.querySelector(".gm-lm-when") && !/steps built/.test(cc.textContent), cc.textContent);
    cc.querySelector('[data-gm="gmHabitDone"]').click();
    ok("…one tap ticks the habit", ((read(hv, "sovS", {}).daily || {})[ymd(START)] || []).indexOf("ex") >= 0);

    }
    // India and elsewhere: walk every step each person is shown
    const LOCAL = /\u20B9|rupee|lakh|crore|\b(EPF|PPF|NPS|SIPs?|ULIPs?|EMIs?|FDs?|IMPS|SEBI|AMFI|RBI|CIBIL|LIQUID FUND|SWEEP|Thyrocare|DigiLocker|FASTag|80C|Zerodha|Groww|floater)\b|India/;
    let day = 0;
    ABROAD.forEach(([country, dom]) => GOALS.slice((WALK % 2) * 3, (WALK % 2) * 3 + 3).forEach((g) => {
      const w = dom.window, name = g + " " + country; let bad = "", n = 0;
      w.eval("S.checked = {}; S.daily = {}");
      w.localStorage.setItem("gm_lm", JSON.stringify({ asked: ymd(START), goals: [g] }));
      w.localStorage.setItem("gm_last_export", JSON.stringify(ymd(START + (day + 1) * DAY)));
      for (let d = 0; d < 16; d++) {
        w.__at = START + ++day * DAY;
        const el = cardOf(w), x = goalOf(w), row = w.document.querySelector('#sections [data-sec="goal"]');
        if (!x) break;
        const text = (el.querySelector(".gm-lm-sys, .gm-lm-when") ? el.textContent : "") + " " + (row ? row.textContent : "");
        const m = text.match(LOCAL) || text.match(/\bZed\b/); if (m) bad = bad || m[0] + " in " + text;
        n++;
        // the tap redraws the whole screen; the next turn draws it again before reading, so skip the first drawing
        const draw = w.renderAll; w.renderAll = () => {};
        if (x.gm === "gmStepDone") w.gmStepDone(g);
        else { const s = x.sys, j = s.f.i; (s.f.t === "r" ? w.openR : w.openK)(j); w.tg(s.f.t, j, s.next); w.closeM(); }
        w.renderAll = draw;
      }
      ok(name + ": walked its steps", n > 0, n);
      ok(name + ": no local money, scheme or partner name on the card", !bad, bad);
    }));
    if (is("systems")) {
    let cc = cardOf(SYS.jobIN.window);
    ok("a student in India starts on new skills", sysOf(SYS.jobIN.window).id === "skills", cc.textContent.slice(0, 80));
    ok("…and elsewhere too, now that its steps travel", sysOf(SYS.job.window).id === "skills", sysOf(SYS.job.window).id);
    ok("a carer's family steps are the parent-fitting ones", sysOf(SYS.carer.window).id === "family" && sysOf(SYS.carer.window).steps.join() === "2,3,5,1", sysOf(SYS.carer.window).steps.join());

    // never the example person's numbers
    const e2 = SYS.exIN.window; cardOf(e2);
    ok("example numbers: no step quotes them", sysOf(e2).steps.indexOf(0) >= 0 && !/60K|95K|35K/.test(cardOf(e2).textContent), cardOf(e2).textContent);
    ok("own numbers: the step quotes theirs", /50K/.test(cardOf(SYS.week.window).textContent));

    // under 18: no money system, the plain lines stay
    ok("under 18: health still runs a system", sysOf(SYS.teen.window).id === "exercise");
    ok("under 18: no money system", !M.window.gmTodayCands().some((x) => x.sys));

    // the weekly line
    const wk = SYS.week.window; cardOf(wk); wk.gmStepDone("safety"); cardOf(wk);
    const wkLine = wk.document.querySelector('#sections [data-sec="week"]').textContent;
    ok("This week says the chosen answer's progress and next thing", /Money safety: 1 of \d steps built\. Next: /.test(wkLine), wkLine.slice(0, 200));
    const wx = SYS.ex.window; cardOf(wx);
    ok("…and habit days", /My health: 0 of \d steps built\. Move on 1 day\. Next: /.test(wx.document.querySelector('#sections [data-sec="week"]').textContent), wx.document.querySelector('#sections [data-sec="week"]').textContent.slice(0, 200));

    }
    if (is("screens")) {
    // 10. the words
    const src = fs.readFileSync(path.join(__dirname, '..', 'ops.js'), 'utf8');
    const block = src.slice(src.indexOf("/* ── Life moments:"), src.indexOf("/* ── A thought for the day"));
    const words = (block.replace(/\/\/[^\n"']*$/gm, "").match(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g) || []).join("\n");
    ok("the new words were read", words.length > 3000, words.length);
    ok("nothing about marriage or partners", !/marri|marry|spouse|partner|wedding|bride|groom|dating|husband|wife/i.test(words));
    ok("no money sign", !/[₹€£¥]|\$\d|rupee|dollar/i.test(words));
    ok("no one country's scheme, tax or product", !/\b(tax|EPF|PPF|NPS|401k|ISA|SIP|mutual fund|insurance policy|Aadhaar|UPI|NHS)\b/i.test(words));
    ok("never You must", !/you must/i.test(words));
    ok("the thoughts live in their one catalogue, not here (owner 2026-12-26: a huge catalogue; tests/test_thoughts.js holds it)", JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'thoughts', 'thoughts.json'))).thoughts.length >= 500);
    }
  } catch (x) { ok("the test ran", false, x && x.stack); }
  report();
}, 2500);
