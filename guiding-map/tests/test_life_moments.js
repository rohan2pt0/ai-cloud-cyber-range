// test_life_moments: a friend, a thinking partner and a guide, personal on the device (owner: "tiles and options
// reposition, show, hide or prioritise per person ... with no external dependency"). Twelve invented people of different
// ages, countries and facts use the app differently over eight weeks on a simulated calendar. Held: each gets a clearly
// different order; safety is always there; the order changes at most once a week by itself; nothing becomes unreachable;
// no home goal under 18; a heavy day shrinks Today; the new words hold nothing about partners, money signs or one
// country's schemes. Fake data only, no network.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const HTML = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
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
const ymd = (ms) => { const d = new Date(ms); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
const doms = PEOPLE.map((p) => boot(p, { gm_lm: p.goals.length ? { asked: ymd(START), goals: p.goals } : { asked: ymd(START) }, gm_use_since: ymd(START) }));
const H = boot(PEOPLE[4], { gm_lm: { asked: ymd(START), goals: ["kids"] }, gm_last_export: ymd(START),
  gm_inbox: [{ id: "fakeLate", t: "Fake late step", kind: "action", area: "", due: "2026-12-01", next: "", done: "", created: START - 40 * DAY }] });
const Y = boot({ age: 16, country: "Ghana", cur: "GHS" }, { gm_lm: { asked: ymd(START), goals: ["home", "job"] } });
const N = boot(PEOPLE[4]);
const Q = boot(PEOPLE[1]);

setTimeout(() => {
  try {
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
      const all = w.eval("TABS.map(function (t) { return t[0]; })"), bar = ["today", "inbox", "okr", "ask"];
      if (!p.simple) {
        const miss = all.filter((t) => bar.indexOf(t) < 0 && final[p.id].indexOf(t) < 0 && !(t === "kids" && p.facts.kids === false) && t !== "prop");
        ok(p.id + ": every screen is still in More", !miss.length, miss.join(" "));
        ok(p.id + ": safety and deadlines are at the top", final[p.id].slice(0, 2).sort().join() === "deadlines,risk", final[p.id].slice(0, 4).join());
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
    v.document.querySelector('#gmMoreSheet [data-tab="money"]').click();
    ok("Pin or hide: a tap on a screen opens its menu, not the screen", /Why is this here/.test((dv.getElementById("gmOverlay") || {}).textContent || ""));
    v.gmLmReset();
    const after = JSON.parse(v.localStorage.getItem("gm_lm"));
    ok("Reset to normal clears picks, pins and hidden", !after.goals && !after.pins && !after.hidden && !!after.from, JSON.stringify(after));

    // 4. under 18
    ok("under 18: no home goal offered", w.gmLmChoices(16, {}).indexOf("home") < 0);
    ok("adults are offered at most six", w.gmLmChoices(35, { kids: true }).length === 6 && w.gmLmChoices(35, { kids: false }).indexOf("kids") < 0);
    const y = Y.window; y.goTab("today"); y.renderAll();
    const goalRow = y.document.querySelector('[data-sec="goal"]');
    ok("under 18: a stored home goal is not shown", !!goalRow && !/A home/.test(goalRow.textContent) && /First job/.test(goalRow.textContent));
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
    const n = N.window; n.goTab("today"); n.renderAll();
    ok("before anyone is asked, Today has no new line", !n.document.querySelector("#sections .gm-mood"));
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
    ok("the thought fits the day", /Some things are yours|quiet room|one step|do less/.test(hs().querySelector(".gm-thought blockquote").textContent));
    hw.gmHelpNow();
    const help = hw.document.getElementById("gmOverlay").textContent;
    ok("help: local emergency number and a directory, no invented number", /local emergency number/.test(help) && !!hw.document.querySelector('#gmOverlay a[href="https://findahelpline.com"]') && !/\d{3}/.test(help));
    hw.gmClose(); hw.gmMood("okay");

    // 6. the guide: steps, when, done, weekly question
    hw.gmStepWhen("kids:evening");
    ok("an if-then choice is kept", JSON.parse(hw.localStorage.getItem("gm_lm")).when.kids === "evening");
    hw.gmStepDone("kids");
    ok("done: the next step waits for another day", !hw.gmTodayCands().some((x) => x.goal) && /step 2 of 5/.test(hs().querySelector('[data-sec="goal"]').textContent));
    hw.document.getElementById("gmReflect").value = "Fake good moment"; hw.gmReflectSave();
    ok("the weekly line is kept on the device", Object.values(JSON.parse(hw.localStorage.getItem("gm_lm")).notes).join() === "Fake good moment");

    // 7. the words
    const src = fs.readFileSync(path.join(__dirname, '..', 'ops.js'), 'utf8');
    const block = src.slice(src.indexOf("/* ── Life moments:"), src.indexOf("/* ── A thought for the day"));
    const words = (block.replace(/\/\/[^\n"']*$/gm, "").match(/"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g) || []).join("\n");
    ok("the new words were read", words.length > 3000, words.length);
    ok("nothing about marriage or partners", !/marri|marry|spouse|partner|wedding|bride|groom|dating|husband|wife/i.test(words));
    ok("no money sign", !/[₹€£¥]|\$\d|rupee|dollar/i.test(words));
    ok("no one country's scheme, tax or product", !/\b(tax|EPF|PPF|NPS|401k|ISA|SIP|mutual fund|insurance policy|Aadhaar|UPI|NHS)\b/i.test(words));
    ok("never You must", !/you must/i.test(words));
    ok("no quote was added", JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'thoughts', 'thoughts.json'))).thoughts.length === 24);
  } catch (x) { ok("the test ran", false, x && x.stack); }
  console.log("test_life_moments: " + P + " passed, " + F + " failed"); if (F) { e.forEach((x) => console.log("  " + x)); process.exit(1); } process.exit(0);
}, 2500);
