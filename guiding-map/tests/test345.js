// test345: one retirement engine (audit F5, slice 4 of queue lifeos-formula-fixes). The vital few once spread today's age
// benchmark gap over the years to 60 with no growth ("₹38,045 a month until 60"), Career said ₹1,04,151 for the same person and
// Two of you used a third base. Now one engine answers for every screen. This test:
//   1. reads the monthly figure off the vital few, Career and Two of you, and checks all three are the same;
//   2. recomputes it here, from the same published assumptions, with its own arithmetic (never the app's function);
//   3. changes the retirement age and the spending and checks all three move together, to the new recomputed figure;
//   4. with no birth date and no spending, checks each screen says what is missing instead of a number.
// The audit's fake couple; fake data only. Ages come from the same clock and zone as the app.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const couple = { name: "Fake One", pname: "Fake Two", dob: "1988-07-20", pdob: "1990-02-11", country: "India", cur: "INR",
  gross: 250000, net: 180000, psal: 90000, partner: { gross: 120000, net: 90000 }, earners: 2, exp: 110000, sav: 600000, nw: 4500000,
  mine: { epf: 900000, ppf: 400000, nps: 200000, mf: 1200000 }, ret: 60, tsav: 25, example: false,
  kids: [{ name: "Fake Kid", dob: "2019-09-01" }],
  loans: [{ type: "Home Loan", name: "Home Loan", emi: 43391, who: "me", remaining: 5000000, rate: 8.5, tenure: 240 }] };
const boot = (prof) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("gm_calm", "false"); w.localStorage.setItem("gm_calm_v", "2"); w.localStorage.setItem("gm_flowview", "household");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  } });
// The assumptions as published (RBI band top for prices; the rest are stated assumptions): recomputed here by hand.
const INFL = 0.06, PRE = 0.10, POST = 0.07, LIFE = 85;
const ageOn = (dob) => { const n = new Date(), [y, m, d] = dob.split("-").map(Number); let a = n.getFullYear() - y;
  if (n.getMonth() + 1 < m || (n.getMonth() + 1 === m && n.getDate() < d)) a--; return a; };
function expected(p) {
  const age = ageOn(p.dob), page = ageOn(p.pdob), years = p.ret - age;
  const inRetirement = LIFE - p.ret + Math.max(0, age - page);
  // first year's spending at retirement, then the pot to pay it each year, rising with prices (taken at each year's start)
  let first = p.exp * 12; for (let k = 0; k < years; k++) first *= 1 + INFL;
  let need = 0, pay = first, disc = 1; for (let k = 0; k < inRetirement; k++) { need += pay / disc; pay *= 1 + INFL; disc *= 1 + POST; }
  let grown = p.nw; for (let k = 0; k < years; k++) grown *= 1 + PRE;
  // the level monthly amount that, saved at the end of each month and growing at the same yearly rate, closes the gap
  const mr = Math.pow(1 + PRE, 1 / 12) - 1; let fv1 = 0; for (let k = 0; k < years * 12; k++) fv1 = fv1 * (1 + mr) + 1;
  return Math.round(Math.max(0, need - grown) / fv1);
}
const rupees = (t) => (String(t).match(/₹[\d,]+/g) || []).map((x) => Number(x.replace(/[₹,]/g, "")));
function read(w) {
  const d = w.document, out = {};
  w.goTab("money");
  const vr = d.querySelector('#sections #gmVitCard .gm-vital-row[data-key="retire"]');
  const vg = vr && vr.children[1] ? vr.children[1].textContent : "";
  out.vital = /a month until/.test(vg) ? rupees(vg.split("a month until")[0]).pop() : null; out.vitalTxt = vr ? vr.children[1].textContent : "(no row)";
  const tw = d.querySelector("#sections .gm-two-ret");
  const tt = tw ? tw.firstChild && tw.textContent.split("How we worked")[0] : "";
  out.two = /a month/.test(tt) ? rupees(tt.split("a month")[0]).pop() : null; out.twoTxt = tt || "(no line)";
  w.goTab("career");
  const cr = d.querySelector("#sections .gm-car-ret");
  out.career = cr && /needed every month/.test(cr.textContent) ? rupees(cr.textContent).pop() : null; out.careerTxt = cr ? cr.textContent : "(no line)";
  return out;
}
const near = (a, b) => typeof a === "number" && Math.abs(a - b) <= 1;
const dom = boot(couple), empty = boot(Object.assign({}, couple, { dob: "", exp: 0 }));
setTimeout(() => {
  try {
    const w = dom.window;
    // 1-2. the same figure on all three screens, equal to the independent recomputation
    let want = expected(couple), r = read(w);
    ok("the expected figure is a real monthly amount", want > 10000 && want < 1000000, want);
    ok("the vital few show the engine's monthly figure", near(r.vital, want), r.vitalTxt + " vs " + want);
    ok("Career shows the same monthly figure", near(r.career, want), r.careerTxt + " vs " + want);
    ok("Two of you shows the same monthly figure", near(r.two, want), r.twoTxt + " vs " + want);
    ok("each screen says whose figure it is", /for the household/.test(r.vitalTxt) && /for the household/.test(r.careerTxt) && /for the household/.test(r.twoTxt));
    ok("no retirement row says 'by now' next to 'until'", !/by now/.test(r.vitalTxt), r.vitalTxt);
    // the assumptions sit one tap away, each with its source, the unsourced ones marked as assumptions the person can change
    const how = w.document.querySelector("#sections .gm-car-ret") && w.document.querySelector("#sections .gm-ret-fold");
    ok("How we worked this out sits one tap away, shut", !!how && !how.open && /How we worked this out/.test(how.querySelector("summary").textContent));
    ok("it names the Reserve Bank's band as the inflation source", !!how && /Reserve Bank of India/.test(how.textContent));
    ok("it marks the returns and the life span as assumptions you can change", !!how && (how.textContent.match(/An assumption you can change/g) || []).length === 3);
    // 3. the retirement age and the spending move all three the same way
    [["retire at 55", { ret: 55 }], ["spend ₹1,40,000", { exp: 140000 }]].forEach(([n, ch]) => {
      Object.assign(w.P, ch); w.localStorage.setItem("sovP", JSON.stringify(w.P)); w.renderAll();
      const p2 = Object.assign({}, couple, w.P), want2 = expected(p2), r2 = read(w);
      ok(n + ": the figure changes", want2 !== want, want2);
      ok(n + ": the vital few follow", near(r2.vital, want2), r2.vitalTxt + " vs " + want2);
      ok(n + ": Career follows", near(r2.career, want2), r2.careerTxt + " vs " + want2);
      ok(n + ": Two of you follows", near(r2.two, want2), r2.twoTxt + " vs " + want2);
      want = want2;
    });
    // 4. no birth date and no spending: say what is missing, never a number
    const re = read(empty.window);
    [["the vital few", re.vitalTxt], ["Career", re.careerTxt], ["Two of you", re.twoTxt]].forEach(([n, t]) => {
      ok(n + ": with no data it says what is missing", /date of birth/.test(t) && /spends each month/.test(t), t);
      ok(n + ": with no data it shows no monthly figure", !/₹[\d,]+ a month/.test(t), t);
    });
  } catch (x) { F++; e.push("threw: " + (x && x.stack || x)); }
  console.log("test345 one retirement engine: " + P + " passed, " + F + " failed"); if (F) { console.log("  " + e.join("\n  ")); process.exit(1); } process.exit(0);
}, 1500);
