// test346: the debt measure and the one education goal (audit docs/specs/lifeos-formula-audit.md F18 and F20, slice 5).
// F18: "Debt Avalanche 14%" for a home loan at 8.5% while step 3 on the same tab said "No loans above 10% - clear": the old
// formula ignored the rate. Now costly debt (10% a year or more) and EMIs above 40% of take-home pull it down; a home loan at a
// normal rate with a manageable EMI reads full, the same as step 3. F20: the education SIP read three values on three screens,
// the words said "stepped up" next to a level SIP, and the Life map printed "₹25L today" whatever was typed. Now one function
// feeds the Life map, the Kids tab and the Derived panel, the words say "the same amount every month", and a typed cost moves
// every screen. Expectations are recomputed here from first principles, not copied from the app. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
// the audit's fake India couple, with one child born 2019-09-01
const couple = { name: "Fake Person", dob: "1988-07-20", pname: "Fake Partner", pdob: "1990-02-11", country: "India", cur: "INR",
  gross: 250000, net: 180000, exp: 110000, sav: 600000, nw: 4500000, ret: 60, tsav: 25, example: false, earners: 2, psal: 90000,
  partner: { gross: 120000, net: 90000 }, kids: [{ name: "Fake Child", dob: "2019-09-01" }],
  loans: [{ type: "Home Loan", name: "Home Loan", emi: 43391, who: "me", remaining: 5000000, rate: 8.5, tenure: 240 }] };
const boot = (prof, life) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("gm_calm", "false"); w.localStorage.setItem("gm_calm_v", "2"); w.localStorage.setItem("gm_quick_done", "true");
    if (life) w.localStorage.setItem("gm_life", JSON.stringify(life));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  } });
// an independent education SIP: whole years of age from the same clock, cost grown 10% a year to 18, then a level monthly SIP
// at 12% a year (1% a month) paid at the start of each month, rounded to the nearest ₹100
function ageOn(dob) { const t = new Date(), b = new Date(dob); let a = t.getFullYear() - b.getFullYear(); const m = t.getMonth() - b.getMonth(); if (m < 0 || (m === 0 && t.getDate() < b.getDate())) a--; return a; }
function eduSip(costLakh, childAge) {
  const yrs = Math.max(1, 18 - childAge), fv = costLakh * 1e5 * Math.pow(1.1, yrs);
  let acc = 0; for (let k = 0; k < yrs * 12; k++) acc = (acc + 1) * 1.01;   // ₹1 each month, start of the month, grown to the end
  return Math.round(fv / acc / 100) * 100;
}
const inr = (v) => "₹" + v.toLocaleString("en-IN");
const debtVal = (w) => { w.engine(); const k = w.KPIs.filter((x) => x.id === "debt")[0]; return k ? k.val : null; };
const step3 = (w) => w.primeSteps(w.engine())[3];
const screens = (w) => {
  const d = w.document, out = {};
  w.goTab("life"); out.life = d.getElementById("sections").textContent;
  w.goTab("kids"); out.kids = d.getElementById("sections").textContent;
  w.goTab("ops"); out.ops = d.getElementById("sections").textContent;
  return out;
};
const sipOn = (t) => { const m = t.match(/about ₹([\d,]+) a month/); return m ? m[1] : null; };
const derivedSip = (t) => { const m = t.match(/Education SIP required\s*₹([\d,]+)\/mo/); return m ? m[1] : null; };

const dA = boot(couple), dCard = boot(Object.assign({}, couple, { loans: couple.loans.concat([{ type: "Credit Card", name: "Card", emi: 15000, who: "me", remaining: 400000, rate: 36, tenure: 36 }]) }));
const d40 = boot(couple, { edu: "40" });
setTimeout(() => {
  try {
    // 1. F18: the home loan at 8.5%, EMI ₹43,391 of ₹2,70,000 take-home, reads full and agrees with step 3
    const w = dA.window, v = debtVal(w), s3 = step3(w);
    ok("the debt measure exists", typeof v === "number", v);
    ok("a home loan at 8.5% with a 16% EMI share reads at or near full (was 14)", v >= 95, v);
    ok("step 3 says no costly loan", s3 && s3.done === true && /No loans above 10/.test(s3.d), s3 && s3.d);
    ok("the measure and step 3 agree", (v >= 95) === !!(s3 && s3.done), v + " / " + (s3 && s3.done));
    // 2. a fake credit card at 36% pulls it down, and step 3 then is not done either
    const wc = dCard.window, vc = debtVal(wc), sc = step3(wc);
    ok("a credit-card balance at 36% pulls the measure well down", typeof vc === "number" && vc <= 60 && vc < v, vc);
    ok("step 3 is open with the card", sc && sc.done === false, sc && sc.d);
    // a larger card balance pulls it further down
    wc.P.loans[1].remaining = 1200000; const vc2 = debtVal(wc);
    ok("a larger costly balance reads lower still", vc2 < vc, vc + " -> " + vc2);
    // EMIs far above take-home pull it down even at a normal rate
    w.P.loans[0].emi = 200000; const vEmi = debtVal(w); w.P.loans[0].emi = 43391;
    ok("EMIs at 74% of take-home pull a normal-rate loan down", vEmi <= 60, vEmi);

    // 3. F20: one education SIP on every screen, equal to the independent recomputation
    const ka = ageOn("2019-09-01"), want = inr(eduSip(25, ka)).slice(1);
    const sA = screens(w);
    ok("Life map shows the education SIP", sipOn(sA.life.slice(sA.life.indexOf("Children"))) === want, sipOn(sA.life.slice(sA.life.indexOf("Children"))) + " vs " + want);
    ok("Kids shows the same SIP", (sA.kids.match(/Education fund: about ₹([\d,]+) a month/) || [])[1] === want, (sA.kids.match(/Education fund: about ₹([\d,]+) a month/) || [])[0] + " vs " + want);
    ok("the Derived panel shows the same SIP", derivedSip(sA.ops) === want, derivedSip(sA.ops) + " vs " + want);
    // the words match the method: a level SIP, never "stepped up"
    ["life", "kids", "ops"].forEach((k) => {
      ok(k + ": no 'stepped up' next to a level SIP", !/stepped up/i.test(sA[k]), (sA[k].match(/.{40}stepped up.{20}/i) || [""])[0]);
    });
    ok("Life map says the same amount every month", /the same amount every month/.test(sA.life));
    ok("Kids says the same amount every month", /Education fund: about ₹[\d,]+ a month<?\/?b?>?,? the same amount every month/.test(sA.kids) || /a month, the same amount every month/.test(sA.kids));
    ok("an untyped cost is shown as an example", /an example: type yours/.test(sA.life));
    // the assumptions sit one tap away, changeable
    w.goTab("life");
    const how = w.document.querySelector("#sections details.gm-edu-how");
    ok("How we worked this out is one tap away, shut by default", !!how && !how.open);
    const inf = how && how.querySelector('input[data-gm-life="eduInfl"]'), ret = how && how.querySelector('input[data-gm-life="eduRet"]');
    ok("both assumptions are shown and can be changed", !!inf && !!ret && inf.value === "10" && ret.value === "12", inf && inf.value + "/" + (ret && ret.value));
    ok("no new inline handler on the assumptions", !!inf && !inf.hasAttribute("onchange") && !inf.hasAttribute("onclick"));
    // changing the return to 9% moves every screen to the recomputed value
    inf.value = "10"; ret.value = "9"; ret.dispatchEvent(new w.Event("change", { bubbles: true }));
    const yrs = Math.max(1, 18 - ka), fv = 25e5 * Math.pow(1.1, yrs); let acc = 0; for (let k = 0; k < yrs * 12; k++) acc = (acc + 1) * (1 + 0.09 / 12);
    const want9 = inr(Math.round(fv / acc / 100) * 100).slice(1), s9 = screens(w);
    ok("a changed return moves the Life map", sipOn(s9.life.slice(s9.life.indexOf("Children"))) === want9, sipOn(s9.life.slice(s9.life.indexOf("Children"))) + " vs " + want9);
    ok("a changed return moves Kids", (s9.kids.match(/Education fund: about ₹([\d,]+) a month/) || [])[1] === want9);
    ok("a changed return moves the Derived panel", derivedSip(s9.ops) === want9, derivedSip(s9.ops));

    // 4. a typed ₹40L moves every screen
    const w4 = d40.window, s4 = screens(w4), want40 = inr(eduSip(40, ka)).slice(1);
    ok("typed ₹40L: the Life map sentence reads ₹40L, not ₹25L", /costing ₹40,00,000 today/.test(s4.life) && !/₹25L today/.test(s4.life), (s4.life.match(/costing .{0,30}today/) || [""])[0]);
    ok("typed ₹40L: the Life map SIP", sipOn(s4.life.slice(s4.life.indexOf("Children"))) === want40, sipOn(s4.life.slice(s4.life.indexOf("Children"))) + " vs " + want40);
    ok("typed ₹40L: Kids", (s4.kids.match(/Education fund: about ₹([\d,]+) a month/) || [])[1] === want40 && /cost today of ₹40,00,000/.test(s4.kids));
    ok("typed ₹40L: the Derived panel", derivedSip(s4.ops) === want40, derivedSip(s4.ops));
    ok("typed ₹40L: not called an example", !/an example: type yours/.test(s4.life));
  } catch (x) { F++; e.push("threw: " + (x && x.stack || x)); }
  console.log("test346: " + P + " passed, " + F + " failed");
  if (F) { console.log(e.join("\n")); process.exit(1); }
  process.exit(0);
}, 400);
