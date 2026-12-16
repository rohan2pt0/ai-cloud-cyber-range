// test287: the Career tab leads with one promise and one action, the offers come right after, and the long
// explanation is folded (owner 2026-12-08; friction kz1-career-wall). Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake", dob: "1989-05-15", country: "India", cur: "INR", gross: 200000, net: 150000, exp: 80000, sav: 500000,
  nw: 1500000, kids: [], loans: [], ret: 50, tsav: 20, example: false };
const mm = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_calm", "false"); w.localStorage.setItem("gm_calm_v", "2");   // the full layout; calm Career: test334
    w.localStorage.setItem("gm_mine_done", "true"); w.matchMedia = mm; w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  w.goTab("career"); w.renderAll();
  const sec = d.querySelector("#sections .section.active") || d.body;
  const all = [...sec.querySelectorAll("*")];
  const hero = sec.querySelector(".gm-hero");
  const opt = all.find(x => x.children.length === 0 && /Your options/.test(x.textContent));
  const num = all.find(x => x.children.length === 0 && /Your numbers/.test(x.textContent));
  ok("hero, options and numbers exist", !!hero && !!opt && !!num);
  if (hero && opt && num) {
    ok("Your options comes before Your numbers", !!(opt.compareDocumentPosition(num) & 4));
    const between = [...sec.querySelectorAll("button")].filter(b => (hero.compareDocumentPosition(b) & 4) && (b.compareDocumentPosition(opt) & 4));
    ok("exactly one button between the hero and Your options", between.length === 1 && /Add an offer/.test(between[0].textContent), between.map(b => b.textContent).join("|"));
  }
  const det = [...sec.querySelectorAll("details")].find(x => /Why these numbers\?/.test((x.querySelector("summary") || {}).textContent || ""));
  ok("a Why these numbers? fold exists", !!det);
  ok("the fold is closed", !!det && !det.open);
  ok("the fold holds the floor/target explanation", !!det && /Never accept less than the floor/.test(det.textContent));
  // the retirement rows now come from the one engine (audit F5, test345): "Retirement at 60: the pot needed" or what is missing
  const rows = [...sec.querySelectorAll("div")].filter(x => /Retirement at \d+: the pot needed|to see what retirement needs/.test(x.textContent) && x.children.length <= 3 && x.textContent.length < 260);
  ok("financial-independence rows sit inside the fold", rows.length > 0 && rows.every(r => det && det.contains(r)), rows.length);
  console.log("test287 career wall: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 800);
