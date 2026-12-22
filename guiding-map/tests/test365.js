// test365: every Thought for today fits Today's clutter budget (owner 2026-12-22, "Cap the daily thought length"; #722 found
// Today at 168 words against 165 on 2026-12-15, because the line changes with the day and the clutter audit fixes the date).
// The cap is today.thought_words in governance/visual_budget.json: Today's words budget minus Today's words without the card,
// measured in a real browser (clutter_audit.py sweeps every thought through Today and fails when the cap no longer fits).
// Here, in jsdom, each thought is dealt into the real card by its own shuffle button and the card's words are counted as a
// person sees them (the label, the line, who and the source): every one must be within the cap. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const { budget } = require("./visual_budget"), BUD = budget("today");
const CAP = BUD.thought_words;
const SRC = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'thoughts', 'thoughts.json'), 'utf8')).thoughts;
const count = (s) => String(s || "").split(/\s+/).filter(Boolean).length;
const cardWords = (t) => count("Thought for today " + t.text + " " + t.who + " \u00b7 " + t.src);   // as the card shows it

ok("the cap is in the budget file and leaves room for the rest of Today", Number.isInteger(CAP) && CAP > 0 && CAP < BUD.words, CAP);
ok("there are thoughts to check", SRC.length >= 10, SRC.length);
// the source file itself, so a long line fails even before a build
SRC.forEach((t) => ok("thought " + t.id + " fits the cap (" + CAP + " words on its card)", cardWords(t) <= CAP, cardWords(t)));

const prof = { name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  nw: 2500000, kids: [], loans: [], ret: 50, tsav: 20, example: false };
const dom = new JSDOM(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), { runScripts: "dangerously", pretendToBeVisual: true,
  url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof));
    w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  w.goTab("today"); w.renderAll();
  const all = (w.GM_THOUGHTS && w.GM_THOUGHTS.thoughts) || [];
  ok("the built page carries the same thoughts as the file", all.length === SRC.length
    && all.every((t, i) => t.id === SRC[i].id && t.text === SRC[i].text && t.src === SRC[i].src), all.length + " vs " + SRC.length);
  const card = () => d.querySelector(".gm-thought");
  ok("Today shows the thought card", !!card());
  const onCard = () => { const c = card(); return c ? all.find((t) => t.text === c.querySelector("blockquote").textContent) : null; };
  const rand = w.Math.random, seen = {};
  all.forEach((target) => {
    const cur = onCard();
    if (!cur || cur.id !== target.id) {                               // deal this one with the card's own shuffle button
      const rest = all.filter((t) => !cur || t.id !== cur.id), i = rest.findIndex((t) => t.id === target.id);
      w.Math.random = () => (i + 0.5) / rest.length;
      card().querySelector("button.gm-thought-shuffle").dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
      w.Math.random = rand;
    }
    const now = onCard(), n = count([...card().querySelectorAll("*")].filter((x) => !x.children.length).map((x) => x.textContent).join(" "));   // each leaf, as read
    if (now && now.id === target.id) seen[target.id] = n;
    ok("the card shows " + target.id + " in at most " + CAP + " words", now && now.id === target.id && n <= CAP, n);
    ok("the card's words match the count the cap is held to (" + target.id + ")", n === cardWords(target), n + " vs " + cardWords(target));
  });
  ok("every thought was dealt into the card once", Object.keys(seen).length === all.length, Object.keys(seen).length);
  console.log(`test365: ${P} passed, ${F} failed`); if (F) { e.forEach((x) => console.log("FAIL:", x)); process.exit(1); }
  process.exit(0);
}, 400);
