// One screenshot fills the money numbers (owner 2026-12-26: typing everything in "is too much tiring"). The words below are what the app's own
// reader really returned for two made-up screens, misreadings included. Nothing is saved before the person has seen it. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let P = 0, F = 0;
const ok = (n, c, x) => { c ? P++ : (F++, console.log("  FAIL " + n + (x !== undefined ? "  got " + x : ""))); };
const light = "Your net worth\n\n£28,47,428\nIndian Stocks %4,12,350\n12 stocks +8.2%\nMutual Funds %9,03,420\n7 funds +14.1%\nEPF\nUpdated today %12,40,118\nNPS %3,05,000\nFixed Deposits %2,00,000\n2 deposits\nBank Balance %1,86,540\n3 accounts\nL\n\noans -%4,00,000\n\nCar loan\n";
const dark = "Portfolio\n\n224.55L\nMutual funds %9.03L\n7 funds\nEPF %12.4L\nUS Stocks €1.25L\nSavings 1.87L\n";
const boot = (seed) => new Promise((r) => { const d = new JSDOM(html, { url: "https://x.example/", runScripts: "dangerously", pretendToBeVisual: true, beforeParse(w) {
  w.matchMedia = (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }); w.scrollTo = () => {};
  w.localStorage.setItem("gm_mine_done", "true"); Object.entries(seed || {}).forEach(([k, v]) => w.localStorage.setItem(k, JSON.stringify(v))); } }); setTimeout(() => r(d.window), 3000); });
const real = { name: "Fake", dob: "1986-05-10", country: "India", city: "", cur: "INR", gross: 200000, net: 150000, exp: 70000, sav: 100000, nw: 500000, earners: 1, mine: { epf: 500000, term: 10000000 }, partner: {}, kids: [], loans: [], ret: 58, tsav: 30, example: false };
(async () => {
  const w = await boot({ sovP: real, gm_props: [], gm_life: {} });
  let r = w.gmShotParse(light);
  ok("every row lands in its place", r.by.mf === 1315770 && r.by.epf === 1240118 && r.by.nps === 305000 && r.by.fd === 200000 && r.by.sav === 186540, JSON.stringify(r.by));
  ok("a loan split by the reader is still a loan, and never counted as savings", r.by.loan === 400000, JSON.stringify(r.rows));
  ok("the rows agree with the total on the screen", r.ok && r.total === 2847428 && !r.fixed, r.total + "/" + r.sum);
  r = w.gmShotParse(dark);
  ok("lakh amounts", r.by.mf === 1028000 && r.by.epf === 1240000 && r.by.sav === 187000, JSON.stringify(r.by));
  ok("the rupee sign read as a 2 is caught by the sum: 24.55 lakh, not 224.55", r.ok && r.fixed && r.total === 2455000, r.total);
  r = w.gmShotParse("Total ₹10,00,000\nEPF 26,00,000\nNPS ₹4,00,000");
  ok("a misread row is put right by the total", r.ok && r.fixed && r.by.epf === 600000, JSON.stringify(r));
  r = w.gmShotParse("Portfolio\n224.55L\nMutual funds %9.03L\nEPF %12.4L\nUS Stocks 1.25L\nSavings 21.87L");
  ok("the total and a row both misread", r.ok && r.fixed && r.total === 2455000 && r.by.sav === 187000, JSON.stringify(r));
  r = w.gmShotParse("Net worth ₹5,00,000\nEPF ₹3,00,000\nFixed D it:\nxe eposits %2,00,000");
  ok("a word the reader broke in two", r.ok && r.by.fd === 200000, JSON.stringify(r));
  r = w.gmShotParse("Net worth ₹20,00,000\nEPF ₹6,00,000\nNPS ₹4,00,000");
  ok("rows that do not add up are said to, never forced", !r.ok && !r.fixed && r.by.epf === 600000, JSON.stringify(r));
  r = w.gmShotParse("Mutual Funds ₹1.05Cr\nPPF ₹85,000\nCash 12.5K");
  ok("crore, plain and thousand", r.by.mf === 10500000 && r.by.ppf === 85000 && r.by.sav === 12500, JSON.stringify(r.by));
  r = w.gmShotParse("XIRR 14.2%\n12 stocks\n26 Dec 2026\nMutual funds ****");
  ok("percents, counts, dates and hidden amounts are not money", Object.keys(r.by).length === 0, JSON.stringify(r.by));
  ok("junk does no harm", w.gmShotParse("").rows.length === 0 && w.gmShotParse(null).rows.length === 0);

  w.gmShotShow(w.gmShotParse(light));
  const q = w.document.getElementById("gmOverlay");
  ok("it shows the rows and asks first", /Is this right/.test(q.textContent) && /add up to the total/.test(q.textContent) && q.querySelectorAll("input").length === 5);
  ok("a loan is seen and said, not saved as money", /not saved here: Loans/.test(q.textContent));
  ok("nothing is saved before Save", JSON.parse(w.localStorage.getItem("sovP")).mine.epf === 500000);
  w.document.getElementById("gmShot_nps").value = "3,10,000"; w.gmShotSave();
  const s = JSON.parse(w.localStorage.getItem("sovP"));
  ok("saved as the person left it", s.mine.epf === 1240118 && s.mine.nps === 310000 && s.mine.mf === 1315770 && s.mine.fd === 200000 && s.sav === 186540, JSON.stringify(s.mine));
  ok("what was not on the screen is untouched", s.mine.term === 10000000 && s.net === 150000 && s.exp === 70000);
  ok("net worth follows", w.gmMoney().invest === 1240118 + 310000 + 1315770 + 200000, w.gmMoney().invest);
  ok("one tap undoes it", !!w.localStorage.getItem("gm_undo") && /screenshot/.test(w.localStorage.getItem("gm_undo").slice(0, 200)));
  w.gmShotShow(null); ok("nothing readable: it says what to do next", /No amounts found/.test(w.document.getElementById("gmOverlay").textContent)); w.gmClose();

  // the five questions: a screenshot can answer the last two
  const n = await boot(); n.gmQuickSetup();
  for (const v of ["40", "150000", "70000"]) { n.document.getElementById("gmQin").value = v; n.document.getElementById("gmQok").click(); }
  ok("question four offers a screenshot instead", !!n.document.getElementById("gmQshot"));
  n.document.getElementById("gmQshot").click(); n.gmShotShow(n.gmShotParse(light)); n.gmShotSave();
  const a = JSON.parse(n.localStorage.getItem("sovP"));
  ok("the answers and the screenshot are both kept, the example is gone", !a.example && a.net === 150000 && a.exp === 70000 && a.sav === 186540 && a.mine.epf === 1240118 && !a.dream && n.gmMoney().netWorth === 1315770 + 1240118 + 305000 + 200000 + 186540, JSON.stringify([a.net, a.exp, a.sav, a.mine, a.dream, n.gmMoney().netWorth]));
  console.log("test_fill_by_photo: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
