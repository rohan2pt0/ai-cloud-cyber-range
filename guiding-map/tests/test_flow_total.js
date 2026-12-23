// test_flow_total: the Money tab's first screen shows exactly one total, in words: money in minus money out this month,
// above the next step (queue flow-total, owner 2026-12-05). Fake data only.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log("FAIL " + m); } }
const prof = { name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000,
  exp: 90000, sav: 400000, nw: 2500000, kids: [], ret: 60, tsav: 20, example: false,
  loans: [{ type: "Home Loan", name: "Home Loan", remaining: 1000000, rate: 8.5, emi: 40000, tenure: 120 }] };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof));
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline"));
  } });
const rupees = (t) => +((t.match(/₹\s*([\d,]+)/) || [])[1] || "").replace(/,/g, "");
setTimeout(() => {
  try {
    const w = dom.window, d = w.document;
    w.goTab("money");
    const s = d.querySelector("#sections .section.active"), m = w.gmMoney();
    const totals = [...s.querySelectorAll(".gm-money-total")].filter((el) => !el.closest("details"));
    ok(totals.length === 1, "one total on the first screen, got " + totals.length);
    const t = totals[0] || d.createElement("div");
    ok(/Left over each month/.test(t.textContent), "the total is labelled in words: " + t.textContent);
    ok(m.income - m.spend === 70000 && rupees(t.textContent) === m.income - m.spend, "it equals money in minus spending: " + t.textContent);
    ok(!/%/.test(t.textContent), "no percentage");
    const next = s.querySelector(".gm-calm-next");
    ok(totals[0] && next && (totals[0].compareDocumentPosition(next) & w.Node.DOCUMENT_POSITION_FOLLOWING), "the total sits above the next step");
  } catch (e) { fail++; console.log("FAIL " + e.stack); }
  console.log("test_flow_total: " + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
}, 1500);
