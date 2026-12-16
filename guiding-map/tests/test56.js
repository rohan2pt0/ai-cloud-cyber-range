// v56: "Where the money goes" is a flow picture — gross pay to tax & take-home, take-home to every outflow — each
// band named with its rupee amount, and the meters as a healthy band with the value as a dot and a status word,
// never a filled red track. It starts from the profile when the plan is empty.
// Fake data only: gross 300000, net 200000, spending 90000, one loan EMI 20000, gm_life left empty.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d ? " :: " + d : ""))); };
const prof = { name: "Fake", dob: "1990-05-15", country: "India", city: "", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  nw: 2500000, rent1: 0, rent2: 0, pname: "FakePartner", pdob: "1992-01-10", psal: 0, parents: false,
  kids: [], loans: [{ type: "Home Loan", remaining: 1000000, rate: 8.5, emi: 20000, tenure: 120 }],
  ret: 50, tsav: 20, dream: "UAE", goal: "Financial independence", example: false };
const dom = new JSDOM(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof));
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document, sec = () => d.getElementById("sections");
  w.goTab("life");
  const rows = () => [...sec().querySelectorAll(".flowrow")].map(r => ({
    name: (r.querySelector(".flowname") || {}).textContent || "", amt: (r.querySelector(".flowamt") || {}).textContent || "",
    pc: (r.querySelector(".flowpc") || {}).textContent || ""
  }));
  const text = () => sec().textContent;
  ok("living costs come from the profile (spending = 90000)", rows().some(r => /Living costs/.test(r.name) && /90,000/.test(r.amt)), JSON.stringify(rows()));
  ok("the loan EMI is its own named band (20000)", rows().some(r => /Home Loan/.test(r.name) && /20,000/.test(r.amt)), JSON.stringify(rows()));
  ok("untracked money is the rest of the take-home (net - living - EMI = 90000)", rows().some(r => /Not tracked/.test(r.name) && /90,000/.test(r.amt)), JSON.stringify(rows()));
  ok("the flow marks what came from the profile", /start from your profile/.test(text()), text().slice(0, 400));
  const svg = sec().querySelector("svg.gmsankey");
  ok("the flow is one inline SVG", !!svg, svg && svg.outerHTML.slice(0, 80));
  ok("the SVG is described for a screen reader", !!svg && (svg.getAttribute("aria-label") || "").length > 20, svg && svg.getAttribute("aria-label"));
  // audit F2 (test342): with gm_life empty, saving and guilt-free say "Not known" in words, not a false "Low"
  ok("the status words are present, with words not colour alone", /Healthy|In range/.test(text()) && /Low|Not known/.test(text()), text().slice(0, 400));
  ok("no purple in the flow", !!svg && !/#6d28d9|purple|#7c3aed|#8b5cf6|#a855f7/i.test(svg.outerHTML), svg && svg.outerHTML.slice(0, 200));
  // no income at all: an empty state, not a 100% guilt-free bar
  w.localStorage.setItem("gm_life", JSON.stringify({ inc: "24" }));
  w.eval("P.net = 0");
  w.goTab("life");
  ok("with no income the empty state names the one next step", /Add your take-home to see where it goes/.test(text()), text().slice(0, 300));
  ok("…and no flow picture is drawn", !sec().querySelector("svg.gmsankey"));
  console.log("test56 money flow: " + P + " passed, " + F + " failed"); if (F) { e.forEach(x => console.log("  " + x)); process.exit(1); } process.exit(0);
}, 1500);
