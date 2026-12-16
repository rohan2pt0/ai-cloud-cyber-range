// test338: Money in one screen of what matters (queue lifeos-money-short, owner 2026-12-15; frictions kz1-money-length and
// kz1-two-of-you-dashes). The full Money view was seven screens on a phone: the hero said "Go to step 2" but the steps sat
// near the bottom, under the paste box, the card guide and long tables. Now the step the hero points to sits right under
// it, and the paste box, the card guide and the long tables fold under one plain line each, shut by default, their content
// unchanged. The two-of-you table shows only the rows that have a number, and one action to add balances. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const base = { name: "Fake", dob: "1990-05-15", pname: "Fake Partner", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 120000,
  sav: 300000, nw: 2500000, kids: [], ret: 60, tsav: 20, example: false, earners: 2, psal: 110000,
  partner: { gross: 150000, net: 110000 }, loans: [{ type: "Home Loan", name: "Home Loan", emi: 40000, who: "partner", remaining: 1000000, rate: 8.5, tenure: 120 }] };
const boot = (prof, calm) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("gm_calm", calm ? "true" : "false"); w.localStorage.setItem("gm_calm_v", "2");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  } });
const before = (w, a, b) => !!(a && b && (a.compareDocumentPosition(b) & w.Node.DOCUMENT_POSITION_FOLLOWING));
function hidden(el, root) {
  for (let p = el.parentElement; p && p !== root.parentElement; p = p.parentElement) if (p.tagName === "DETAILS" && !p.open && !(el.tagName === "SUMMARY" && el.parentElement === p)) return true;
  return false;
}
const outer = (el) => { let f = null; for (let p = el; p; p = p.parentElement) if (p.tagName === "DETAILS" && p.classList.contains("gm-mfold")) f = p; return f; };
const dFull = boot(base, false), dCalm = boot(base, true);
const one = Object.assign({}, base, { mine: { ppf: 100000 } });   // one fake balance
const dOne = boot(one, false);
setTimeout(() => {
  try {
    // 1. The full view: the step the hero points to sits right under the hero
    const w = dFull.window, d = w.document; w.goTab("money");
    const sec = d.querySelector("#sections .section.active"), hero = sec.querySelector(":scope > .gm-hero");
    const cur = sec.querySelector(".gm-pd-list .pd-step.current");
    const go = hero && [...hero.querySelectorAll("button")].find((b) => /Go to step/.test(b.textContent));
    ok("the hero points to a step", !!go, hero && hero.textContent.trim().slice(0, 80));
    ok("the pointed-to step is the current one", !!cur && !!go && go.textContent.indexOf(cur.querySelector(".pd-ico").textContent.trim()) > -1, cur && cur.id);
    ok("the steps follow the hero directly", !!hero && hero.nextElementSibling && hero.nextElementSibling.classList.contains("gm-pd-list"), hero && hero.nextElementSibling && hero.nextElementSibling.className);
    ok("the current step is the first thing in the steps and is in view", !!cur && cur.parentElement.firstElementChild === cur && !hidden(cur, sec));
    const restF = sec.querySelector(".gm-pd-list > details.gm-mfold[data-fold=steps]");
    ok("the other steps sit one tap away, under one line", !!restF && !restF.open && /^All \d+ steps · \d+ done$/.test(restF.querySelector("summary").textContent.trim()), restF && restF.textContent.slice(0, 60));
    ok("no step is lost", sec.querySelectorAll(".pd-step").length === 7, sec.querySelectorAll(".pd-step").length);
    // 2. The paste box, the card guide and the long tables come after the step, each folded under one plain line, shut
    const paste = d.getElementById("gmSpendIn"), cards = sec.querySelector(".gm-cards"), flow = sec.querySelector(".gm-money-top .reveal"),
      two = sec.querySelector(".gm-two"), mh = sec.querySelector(".gm-mh"), csp = sec.querySelector(".gm-csp");
    [["the paste box", paste], ["the card guide", cards], ["the where-it-goes tables", flow], ["the two-of-you table", two], ["money health", mh], ["the four-number budget", csp]].forEach(([n, el]) => {
      const f = el && outer(el), s = f && f.querySelector(":scope > summary");
      ok(n + " exists", !!el);
      ok(n + " comes after the current step", before(w, cur, el));
      ok(n + " is folded shut by default", !!f && !f.open && hidden(el, sec));
      ok(n + ": its fold is one plain line", !!s && s.textContent.trim().length > 3 && s.textContent.trim().length <= 40 && !/[%<>]/.test(s.textContent), s && s.textContent);
    });
    // opens in one tap, content unchanged
    const pf = outer(paste); pf.querySelector(":scope > summary").click();
    ok("one tap opens the paste box", pf.open === true && !hidden(paste, sec));
    ok("the paste box keeps its own words", /Paste or share/.test(pf.textContent));
    pf.open = false;
    // 3. One primary action in view
    const prim = [...sec.querySelectorAll(".btn-p, .btn.primary, .sx-b-fill")].filter((b) => !hidden(b, sec));
    ok("at most one primary action in view", prim.length <= 1, prim.map((b) => b.textContent.trim()).join("|"));
    // 4. Two of you with no balances: only the rows with a number, then one action to add balances
    const rows = [...sec.querySelectorAll(".gm-two tbody tr")];
    const dashOnly = rows.filter((r) => [...r.cells].slice(1).every((c) => /^[\s—]*$/.test(c.textContent)));
    ok("no balances: no row of dashes", dashOnly.length === 0, dashOnly.map((r) => r.cells[0].textContent).join("|"));
    ok("no balances: the rows with a number stay (pay before and after tax)", rows.length === 2 && /Gross/.test(rows[0].textContent) && /Net/.test(rows[1].textContent), rows.map((r) => r.cells[0].textContent).join("|"));
    const add = sec.querySelector(".gm-two .gm-two-add");
    ok("no balances: one action to add balances", !!add && /Add balances/.test(add.textContent) && add.getAttribute("data-gm") === "editProfile" && typeof w.editProfile === "function" && !add.hasAttribute("onclick"));
    // the empty state: no row has a number -> the action alone
    w.P.psal = 0; w.P.partner = { gross: 0, net: 0 }; w.P.mine = {}; w.P.earners = 2; w.P.net = 0; w.P.gross = 0;
    const box = d.createElement("div"); box.innerHTML = w.gmTwoOfYouHTML();
    if (w.gmEarners(w.P) === 2) {
      ok("no number at all: no table, the action alone", !box.querySelector("table") && !!box.querySelector(".gm-two-add"), box.innerHTML.slice(0, 200));
    } else ok("no number at all: the block is not shown for one earner", box.innerHTML === "");
    // 5. One fake balance shows its row
    const w1 = dOne.window; w1.goTab("money");
    const r1 = [...w1.document.querySelectorAll("#sections .gm-two tbody tr")].map((r) => r.cells[0].textContent.replace(/\?/g, "").trim());
    ok("one balance: its row shows", r1.indexOf("PPF") > -1, r1.join("|"));
    ok("one balance: the empty balance rows stay out", r1.indexOf("NPS") < 0 && r1.indexOf("EPF") < 0, r1.join("|"));
    const a1 = w1.document.querySelector("#sections .gm-two .gm-two-add");
    ok("one balance: the action says update", !!a1 && /Update balances/.test(a1.textContent));
    // 6. The calm tab's "More" fold holds the same short order: the current step first
    const wc = dCalm.window, dc = wc.document; wc.goTab("money");
    const more = dc.querySelector("#sections details.gm-calm-more"), inn = more && more.querySelector(".gm-calm-in");
    const first = inn && inn.firstElementChild;
    ok("calm: inside More, the steps come first", !!first && first.classList.contains("gm-pd-list") && !!first.querySelector(":scope > .pd-step.current"), first && first.className);
    ok("calm: More still names its parts", /where it goes/.test(more.querySelector("summary").textContent) && /two of you/.test(more.querySelector("summary").textContent), more && more.querySelector("summary").textContent);
    // 7. A fold the person opened stays open through a re-render, and a new tab closes it
    const tf = d.querySelector("#sections details.gm-mfold[data-fold=two]");
    tf.open = true; tf.dispatchEvent(new w.Event("toggle"));
    w.renderAll();
    ok("an opened fold stays open after a re-render", d.querySelector("#sections details.gm-mfold[data-fold=two]").open === true);
    w.goTab("today"); w.goTab("money");
    ok("a new visit opens folded", d.querySelector("#sections details.gm-mfold[data-fold=two]").open === false);
  } catch (x) { F++; e.push("threw: " + (x && x.stack || x)); }
  console.log("test338 money short: " + P + " passed, " + F + " failed"); if (F) { console.log("  " + e.join("\n  ")); process.exit(1); } process.exit(0);
}, 1500);
