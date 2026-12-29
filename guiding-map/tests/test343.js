// test343: Career's runway reads the profile's loans (audit F6, docs/specs/lifeos-formula-audit.md, slice 3). Career used to
// ignore the EMI already in the profile and ask for it again, so the audit's fake couple saw a ₹20,000 gap and 30.0 months of
// runway. Now the gap and months come from the one engine, gmRunway("me"): ₹63,391 and 9.5 months. There is no EMI input
// on Career; an EMI typed there before moves once into a profile with no EMI, never over one. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
// the audit's India couple (fake): spending ₹1,10,000 not counting EMIs, home-loan EMI ₹43,391, partner take-home ₹90,000, savings ₹6,00,000
const couple = { name: "Fake", dob: "1988-07-20", pdob: "1990-02-11", pname: "Fake Partner", country: "India", cur: "INR", gross: 250000, net: 180000,
  partner: { gross: 120000, net: 90000 }, psal: 90000, earners: 2, exp: 110000, sav: 600000, nw: 4500000, tsav: 25, ret: 60, example: false,
  kids: [{ name: "FakeKid", dob: "2019-09-01" }], loans: [{ type: "Home Loan", name: "Home Loan", remaining: 5000000, rate: 8.5, tenure: 240, emi: 43391 }] };
const boot = (prof, extra) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    Object.keys(extra || {}).forEach((k) => w.localStorage.setItem(k, JSON.stringify(extra[k])));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  } });
const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
const G = (w, k) => JSON.parse(w.localStorage.getItem(k) || "null");
const dA = boot(couple);
const noLoan = Object.assign({}, couple, { loans: [] });
const dB = boot(noLoan, { gm_career: { house: { emi: 25000 } } });                         // typed in Career before, profile has no EMI
const dC = boot(couple, { gm_career: { house: { emi: 9999 } } });                           // the profile's EMI wins
const dD = boot(noLoan, { gm_career: { house: { emi: 25000 } }, gm_example_fields: { emi: 1 } });   // a worked example's figure never moves
const dE = boot(couple, { gm_career: { house: { exp: 50000, wife: 10000, ef: 900000 } } });   // an older Career copy never beats the profile
const noPsal = Object.assign({}, couple); delete noPsal.psal;
const dF = boot(noPsal);
const single = Object.assign({}, couple, { earners: 1, partner: {}, psal: 0 });
const dG = boot(single, { gm_career: { house: { wife: 40000 } } });                         // a partner's pay typed only in Career moves once                                                                     // the partner's pay read as the money model reads it
setTimeout(() => {
  try {
    // 1. Career shows the same gap and months as gmRunway, with the profile's EMI
    const w = dA.window, d = w.document; w.goTab("career");
    const rw = w.gmRunway("me"), worst = d.querySelector(".gm-car-worst"), t = worst ? worst.textContent : "";
    ok("gmRunway('me') gives the audit's gap, ₹63,391", rw && rw.gapM === 63391, rw && rw.gapM);
    ok("gmRunway('me') gives the audit's months, 9.5", rw && rw.months.toFixed(1) === "9.5", rw && rw.months);
    ok("Career shows the same monthly gap as gmRunway", t.includes(inr(rw.gapM)) && t.includes("₹63,391"), t.slice(0, 300));
    ok("Career shows the same months as gmRunway", t.includes(rw.months.toFixed(1) + " months") && t.includes("9.5 months"), t.slice(0, 300));
    ok("never the old wrong figures (₹20,000, 30.0 months)", !/₹20,000\b/.test(t) && !t.includes("30.0 months"));
    ok("the base is shown: spending with the EMI and the pay that keeps coming", t.includes("₹1,53,391") && t.includes("₹43,391") && t.includes("₹90,000"), t.slice(0, 400));
    ok("the base of the months is shown: savings at the gap", t.includes("₹6,00,000 in savings") && /at ₹63,391 a month/.test(t));
    // The SIP now comes from the one retirement engine (audit F5, test345), so the in-hand is spending with the EMI (₹1,53,391)
    // plus the SIP Career shows, less the pay that stays (₹90,000); it was ₹1,67,542 with the old SIP of ₹1,04,151.
    const nt = d.querySelector(".gm-car-nums").textContent, sipM = /needed every month[^₹]*₹([\d,]+)/.exec(nt), sipV = sipM ? Number(sipM[1].replace(/,/g, "")) : NaN;
    ok("the FI in-hand counts the EMI (spending ₹1,53,391 + SIP − ₹90,000)", sipV > 0 && nt.includes(inr(153391 + sipV - 90000)), nt.slice(0, 300));
    // 2. no EMI input on Career; the EMI is a line read from the loans
    const inp = d.querySelector(".gm-car-in"), inputs = [...inp.querySelectorAll("input")];
    ok("no EMI input on Career", !inputs.some((i) => /house\.emi/.test(i.getAttribute("data-onchange") || "")) && ![...inp.querySelectorAll("label")].some((l) => /EMI/.test(l.textContent) && l.querySelector("input")));
    ok("the EMI shows once, from the loans", (inp.textContent.match(/EMIs, from your loans: ₹43,391/g) || []).length === 1, inp.textContent.slice(0, 400));
    ok("no source line in ops.js asks for house.emi", !/\["EMIs", "house\.emi"/.test(fs.readFileSync(path.join(__dirname, "..", "ops.js"), "utf8")));
    // 3. an old Career EMI moves once into a profile with no EMI
    const wb = dB.window; wb.goTab("career"); wb.goTab("career");
    const pb = G(wb, "sovP"), lb = (pb.loans || []).filter((x) => +x.emi > 0);
    ok("an old Career EMI moves into the empty profile's loans", lb.length === 1 && lb[0].emi === 25000, JSON.stringify(pb.loans));
    ok("the old Career key is gone after the move", !(G(wb, "gm_career").house || {}).hasOwnProperty("emi"), JSON.stringify(G(wb, "gm_career")));
    ok("the moved EMI counts in the runway", wb.gmRunway("me").emi === 25000, wb.gmRunway("me").emi);
    wb.renderAll && wb.renderAll();
    ok("the move happens once", (G(wb, "sovP").loans || []).filter((x) => +x.emi > 0).length === 1);
    // 4. never over an existing EMI
    const wc = dC.window; wc.goTab("career");
    const pc = G(wc, "sovP");
    ok("an old Career EMI never lands over the profile's", pc.loans.length === 1 && pc.loans[0].emi === 43391, JSON.stringify(pc.loans));
    ok("the old Career key is dropped there too", !(G(wc, "gm_career").house || {}).hasOwnProperty("emi"));
    ok("the runway still uses the profile's EMI", wc.document.querySelector(".gm-car-worst").textContent.includes("₹63,391"));
    // 5. a worked example's figure never moves
    const wd = dD.window; wd.goTab("career");
    ok("a worked example's EMI never moves into the profile", !(G(wd, "sovP").loans || []).some((x) => +x.emi > 0), JSON.stringify(G(wd, "sovP").loans));
    // 6. the profile wins over an older Career copy, and the copy goes
    const we = dE.window; we.goTab("career");
    ok("an older Career copy of spending, partner pay and savings never changes the runway", we.document.querySelector(".gm-car-worst").textContent.includes("₹63,391") && we.document.querySelector(".gm-car-worst").textContent.includes("9.5 months"));
    ok("the older Career copies are dropped", !["exp", "wife", "partner", "ef"].some((k) => (G(we, "gm_career").house || {}).hasOwnProperty(k)), JSON.stringify(G(we, "gm_career")));
    ok("the profile is unchanged by them", G(we, "sovP").exp === 110000 && G(we, "sovP").sav === 600000);
    // 7. a profile with the partner's pay under partner.net: Career reads it, never asks it again
    const wf = dF.window; wf.goTab("career");
    const inF = wf.document.querySelector(".gm-car-in").textContent;
    ok("the partner's take-home is read from the profile", /Partner take-home: ₹90,000 from your profile/.test(inF), inF.slice(0, 500));
    ok("and the runway is the same", wf.document.querySelector(".gm-car-worst").textContent.includes("₹63,391"));
    const wg = dG.window; wg.goTab("career");
    ok("a partner's pay typed only in Career moves into the profile as a second earner", G(wg, "sovP").psal === 40000 && G(wg, "sovP").earners === 2, JSON.stringify([G(wg, "sovP").psal, G(wg, "sovP").earners]));
    ok("and the runway counts it", wg.gmRunway("me").secure === 40000, wg.gmRunway("me").secure);
  } catch (err) { ok("no exception", false, err.stack); }
  console.log("test343 (Career runway reads the profile's loans): " + P + " passed, " + F + " failed");
  if (F) { console.log(e.join("\n")); process.exitCode = 1; }
  process.exit(process.exitCode || 0);
}, 500);
