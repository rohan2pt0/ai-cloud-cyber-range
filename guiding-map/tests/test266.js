// test266: one card at the top of the money view gives the household's 40,000-foot picture: five vital numbers
// (saving rate, fixed costs, EMI load, emergency months, on track to retire), each with its rupee amount, its healthy
// band in rupees and the rupee gap from gmLens, ranked by rupees at stake (biggest gap first). The card shows exactly
// one primary action (the top row's fix) and folds the rest under "Later (n)", and it follows the Household / You /
// Partner view. gmVitals is pure. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000,
  exp: 120000, sav: 300000, kids: [], earners: 2, partner: { gross: 150000, net: 110000 },
  loans: [{ type: "Home Loan", name: "Home Loan", remaining: 1000000, rate: 8.5, emi: 40000, tenure: 120, who: "partner" }],
  ret: 60, example: false };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  ok("gmVitals exists", typeof w.gmVitals === "function", typeof w.gmVitals);
  if (typeof w.gmVitals !== "function") {
    console.log("test266 vital few money card: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
    w.close(); process.exit(1);
  }
  const L = JSON.parse(w.localStorage.getItem("gm_life") || "{}");
  const house = w.gmVitals(w.P, L, "household");
  ok("gmVitals returns five rows", Array.isArray(house) && house.length === 5, house && house.length);
  const KEYS = ["saving rate", "fixed costs", "emi load", "emergency months", "retire"];
  const keys = house.map(r => r.key);
  ok("the five vital keys are saving rate, fixed costs, EMI load, emergency months and retirement",
    KEYS.every(k => keys.indexOf(k) >= 0), keys.join(" | "));
  ok("each row carries its rupee amount, healthy band in rupees and a rupee gap from gmLens",
    // audit F2/F23: a floor reads "at least ₹", a ceiling "up to ₹"; with no plan typed the saving row says the money is not known
    house.every(r => /^₹/.test(r.amount) && typeof r.gapValue === "number" && (r.key === "saving rate" && r.status === "Not known"
      ? / not known yet$/.test(r.amount) && r.band === "" : /^(Target |at least |up to )?₹/.test(r.band) && (r.gap === "" || /₹/.test(r.gap)))),
      JSON.stringify(house.map(r => [r.key, r.amount, r.band, r.gap])));
  // review fix: a lump sum (the retirement pot, an emergency shortfall) never outranks a monthly gap raw; rows rank by rupees a month
  ok("rows are ranked by rupees a month at stake, biggest first",
    house.every((r, i) => i === 0 || house[i - 1].monthly >= r.monthly), house.map(r => r.monthly).join(", "));
  const ret = house.find(r => r.key === "retire");
  ok("retirement speaks of a pot and a monthly amount, never a crore a month",
    !!ret && /^Target ₹/.test(ret.band) && /a month until/.test(ret.gap) && ret.monthly < 200000, ret && JSON.stringify(ret));
  ok("at least one row names the rupees at stake", house.some(r => r.gapValue > 0 && /₹/.test(r.gap)), house.map(r => r.gap).join(" | "));
  // the partner-paid Home Loan is in the household EMI load and leaves Your view
  const emiHouse = house.find(r => r.key === "emi load"), emiMe = w.gmVitals(w.P, L, "me").find(r => r.key === "emi load");
  ok("the household EMI load carries the partner's Home Loan", emiHouse && emiHouse.value === 40000, emiHouse && emiHouse.value);
  ok("the You view has no partner EMI, so the numbers change", emiMe && emiMe.value === 0 && emiMe.amount !== emiHouse.amount,
    emiMe && [emiMe.value, emiMe.amount]);
  // the card itself, above the money picture
  w.goTab("life");
  const card = d.getElementById("gmVitCard") || d.querySelector(".gm-vitals");
  const swipe = d.querySelector(".gm-swipe");
  ok("the vital card sits above the money picture", !!card && !!swipe
    && !!(card.compareDocumentPosition(swipe) & w.Node.DOCUMENT_POSITION_FOLLOWING), card ? card.textContent.slice(0, 120) : "no card");
  const prim = card ? card.querySelectorAll(".gm-vitals-primary") : [];
  ok("the card shows exactly one primary action", prim.length === 1, prim.length);
  ok("the primary action is the top row's fix", !!prim[0] && prim[0].textContent.indexOf(house[0].fix) >= 0,
    prim[0] ? prim[0].textContent.slice(0, 120) + " :: " + house[0].fix : "none");
  ok("the other four fold under Later (4)", !!card && /Later \(4\)/.test(card.textContent), card ? card.textContent.slice(0, 300) : "none");
  const before = card ? card.textContent : "";
  w.gmFlowSet("me");
  const card2 = d.getElementById("gmVitCard");
  ok("switching to You changes the card's numbers", !!card2 && card2.getAttribute("data-view") === "me" && card2.textContent !== before,
    card2 ? card2.textContent.slice(0, 200) : "no card after the swipe");
  console.log("test266 vital few money card: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  w.close(); process.exit(F ? 1 : 0);
}, 900);
