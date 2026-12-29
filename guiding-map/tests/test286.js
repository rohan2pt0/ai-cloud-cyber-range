// v286: Systems asks one yes/no question at a time; the rest wait under one closed "Later (n)" fold.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d ? " :: " + d : ""))); };
const prof = { name: "Fake", dob: "1990-05-15", country: "India", city: "", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  nw: 2500000, rent1: 0, rent2: 0, pname: "", pdob: "", psal: 0, parents: false, kids: [], loans: [], ret: 50, tsav: 20,
  dream: "A calm life", goal: "Financial independence", example: false };
const dom = new JSDOM(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof));
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  w.goTab("systems");
  // Yes/No pairs that are visible: not inside a closed <details> within the facts card
  const view = () => {
    const card = [...d.querySelectorAll("#sections details")].find(x => /A few questions, once/.test((x.querySelector("summary") || {}).textContent || ""));
    if (!card) return null;
    const n = +/\((\d+)\)/.exec(card.querySelector("summary").textContent)[1];
    const visible = [...card.querySelectorAll('button[data-onclick^="gmSysFact("]')].filter(b => {
      for (let el = b.parentElement; el && el !== card; el = el.parentElement) if (el.tagName === "DETAILS" && !el.open) return false;
      return true; });
    const ids = [...new Set(visible.map(b => /gmSysFact\('([^']+)'/.exec(b.getAttribute("data-onclick"))[1]))];
    const later = [...card.querySelectorAll("details")].filter(x => /^Later/.test(x.querySelector("summary").textContent));
    return { n, ids, later };
  };
  let v = view();
  ok("facts card present", !!v);
  if (!v) { console.log("test286: card missing"); process.exit(1); }
  ok("several questions at start", v.n > 1, v.n);
  ok("exactly one question visible", v.ids.length === 1, v.ids.join(","));
  ok("one closed Later fold", v.later.length === 1 && !v.later[0].open);
  const lt = v.later[0] ? v.later[0].querySelector("summary").textContent.trim() : "";
  ok("Later reads (n-1)", lt === "Later (" + (v.n - 1) + ")", lt);
  const first = v.ids[0], n0 = v.n;
  w.gmSysFact(first, true);
  v = view();
  ok("after answering, count drops by one", v && v.n === n0 - 1, v && v.n);
  ok("next question becomes the visible one", v && v.ids.length === 1 && v.ids[0] !== first, v && v.ids.join(","));
  ok("no undefined", !/undefined/.test(d.getElementById("sections").textContent));
  console.log("test286 systems one question: " + P + " passed, " + F + " failed"); if (F) { console.log(e.join("\n")); process.exit(1); }
}, 600);
