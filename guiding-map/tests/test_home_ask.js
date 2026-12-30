// Property: one question at a time instead of a form (owner 2026-12-30: "reduce all such complexities and frictions to the human to the minimal").
// Fake data only. The tab opens with no box to fill; a new home is asked its facts one by one; a loan the profile knows is never asked again;
// a loan statement or a rent agreement answers several at once, shown before it is kept.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const { budget, wordsShown } = require("./visual_budget");
let P = 0, F = 0;
const ok = (n, c, x) => { c ? P++ : (F++, console.log("  FAIL " + n + (x !== undefined ? "  got " + x : ""))); };
const prof = { name: "Fake Person", dob: "1988-03-10", country: "India", cur: "INR", gross: 180000, net: 120000, exp: 80000, sav: 200000, kids: [], ret: 60, example: false, earners: 1, loans: [], mine: {}, partner: {} };
const boot = (seed) => new Promise((r) => { const d = new JSDOM(html, { url: "https://x.example/", runScripts: "dangerously", pretendToBeVisual: true, beforeParse(w) {
  w.matchMedia = (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }); w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true"); Object.entries(seed).forEach(([k, v]) => w.localStorage.setItem(k, JSON.stringify(v))); } });
  setTimeout(() => { d.window.goTab("prop"); d.window.renderAll(); r(d.window); }, 500); });
const hid = (n) => { for (let e = n; e; e = e.parentElement) { const x = e.parentElement && e.parentElement.closest("details:not([open])"); if (!x) return false; if (!(e.tagName === "SUMMARY" && e.parentElement === x)) return true; e = x; } return false; };
const homes = (w) => JSON.parse(w.localStorage.getItem("gm_props")).map((h) => Object.fromEntries(Object.entries(h).map(([k, v]) => [k, String(v)])));   // a figure may be kept as a number or its text
const q = (w) => { const e = w.document.querySelector(".gm-home-q"); return e ? e.getAttribute("data-q") : ""; };
const say = (w, v) => { w.document.getElementById("gmHqIn").value = v; w.document.getElementById("gmHqOk").click(); };
const tap = (w, v) => [...w.document.querySelectorAll(".gm-home-q .gm-qtap")].find((b) => b.getAttribute("data-v") === v).click();
(async () => {
  let w = await boot({ sovP: prof, gm_props: [] }), d = w.document;
  // a new home, from one tap
  [...d.querySelectorAll("#sections button")].find((b) => /Add a property/.test(b.textContent)).click();
  ok("adding a home asks how it is used, with taps and no box", q(w) === "use" && !d.getElementById("gmHqIn") && d.querySelectorAll(".gm-home-q .gm-qtap").length === 4, q(w));
  tap(w, "letout"); const seen = [];
  ok("then its name", q(w) === "n"); say(w, "Fake flat A");
  [["val", "75"], ["rent", "18000"], ["loan", "32"], ["emi", "26000"], ["rate", "7.25"], ["out", "48000"], ["trend", null], ["rentDay", "5"]].forEach(([k, v]) => {
    seen.push(q(w)); ok("one box at a time: " + k, q(w) === k && d.querySelectorAll(".gm-home-q input").length === 1, q(w)); if (v === null) tap(w, "3"); else say(w, v); });
  ok("last, the agreement, and it says so", q(w) === "start" && /Last question/.test(d.querySelector(".gm-home-q").textContent));
  d.getElementById("gmHqSkip").click();
  const h = homes(w)[0];
  ok("every answer is kept", h.n === "Fake flat A" && h.val === "75" && h.rent === "18000" && h.loan === "32" && h.emi === "26000" && h.rate === "7.25" && h.trend === "3" && h.rentDay === "5" && !h.start, JSON.stringify(h));
  ok("it closes by itself", !d.getElementById("gmOverlay"));
  ok("the home then reads in rupees, and offers the one question left", /Fake flat A/.test(d.querySelector(".gm-pr-name").textContent) && /₹/.test(d.querySelector(".gm-pr-res").textContent) && /One short question/.test(d.querySelector(".gm-home-ask").textContent), [".gm-pr-name", ".gm-pr-res", ".gm-home-ask"].map((x) => (d.querySelector(x) || {}).textContent).join(" | "));
  ok("no box is in sight on the tab", ![...d.querySelectorAll("#sections input, #sections select, #sections textarea")].some((x) => !hid(x)));
  d.querySelector(".gm-prop-details").open = true;
  ok("Details opens on facts to tap, still with no box", ![...d.querySelectorAll(".gm-prop-details input")].some((x) => !hid(x)) && d.querySelectorAll(".gm-home-fact").length >= 9);
  const rent = d.querySelector('.gm-home-fact[data-q="rent"]'); ok("a fact says its value in words", /Rent\s*₹18,000 a month/.test(rent.textContent), rent.textContent);
  rent.click(); ok("tapping it asks just that, filled in", q(w) === "rent" && d.getElementById("gmHqIn").value === "18000");
  say(w, "19000"); ok("changed, and closed", homes(w)[0].rent === "19000" && !d.getElementById("gmOverlay"));
  ok("one Undo for it", /changed Fake flat A/.test((w.localStorage.getItem("gm_undo") || "").slice(0, 300)));
  w.gmHomeAsk(0, "rent"); d.getElementById("gmHqSkip").click(); ok("Cancel changes nothing", homes(w)[0].rent === "19000" && !d.getElementById("gmOverlay"));
  w.gmHomeAsk(0, "rentDay"); say(w, "40"); ok("an answer that cannot be right is put right or asked again, never kept", num(homes(w)[0].rentDay) <= 28, homes(w)[0].rentDay);
  function num(x) { return Number(x) || 0; }
  w.gmHomeAsk(0, "loan"); tap(w, "0"); ok("no loan is one tap, and its EMI and rate are asked no more", homes(w)[0].loan === "0" && !d.querySelector('.gm-home-fact[data-q="emi"]'));
  w.close();

  // what the profile knows is never asked twice; other uses ask less
  w = await boot({ sovP: Object.assign({}, prof, { loans: [{ type: "Home loan", remaining: 3200000, emi: 26000, rate: 7.25, who: "me" }] }), gm_props: [{ n: "Fake flat B", use: "letout", val: "75", rent: "18000", loan: "32", vac: "1" }] });
  if (w.gmPropCalc(homes(w)[0]).emiFrom) ok("the EMI is in the loans already: not asked", !w.gmHomeMissing(0).includes("emi"), w.gmHomeMissing(0).join());
  w.gmPropSet(0, "use", "self"); ok("a home they live in: no rent, no rent day, no agreement", !w.gmHomeMissing(0).some((k) => /rent|start/.test(k)), w.gmHomeMissing(0).join());
  w.gmPropSet(0, "use", "rented"); ok("a home they rent: nothing to ask", w.gmHomeMissing(0).length === 0, w.gmHomeMissing(0).join());

  // papers
  const st = w.gmHomeRead("HOME LOAN STATEMENT\nPrincipal Outstanding: Rs. 31,85,420.00\nEMI Amount Rs 26,150\nRate of Interest 7.40 % p.a.\nLoan tenure 240 months");
  ok("a loan statement gives the loan, the EMI and the rate", st.loan === "31.85" && st.emi === "26150" && st.rate === "7.40" && !st.rent, JSON.stringify(st));
  const ag = w.gmHomeRead("LEAVE AND LICENCE AGREEMENT for a period of 11 months commencing from 1st April 2026.\nThe Licensee shall pay a monthly rent of Rs. 18,500 and an interest free refundable deposit of Rs. 55,000.");
  ok("a rent agreement gives the rent, the deposit and the start", ag.rent === "18500" && ag.deposit === "55000" && ag.start === "2026-04-01", JSON.stringify(ag));
  ok("words with no amounts give nothing", Object.keys(w.gmHomeRead("The EMI is due every month. Rent of the flat for 11 months. Interest rate as agreed.")).length === 0 && Object.keys(w.gmHomeRead(null)).length === 0, JSON.stringify(w.gmHomeRead("The EMI is due every month. Rent of the flat for 11 months.")));
  w.gmPropSet(0, "use", "letout"); w.gmHomePaperShow(0, st);
  ok("what was read is shown before it is kept", w.document.querySelectorAll("[data-hp]").length === 3 && homes(w)[0].loan === "32");
  w.document.querySelector('[data-hp="emi"]').value = "26000"; w.document.getElementById("gmHpOk").click();
  ok("kept as the person left it", homes(w)[0].loan === "31.85" && homes(w)[0].emi === "26000" && homes(w)[0].rate === "7.4", JSON.stringify(homes(w)[0]));
  w.gmHomePaperShow(0, {}); ok("nothing readable: it says what to do", /flatter, brighter/.test(w.document.getElementById("gmOverlay").textContent)); w.close();

  // closed halfway: what was answered is on the screen, and nothing claims to be finished
  w = await boot({ sovP: prof, gm_props: [] }); w.gmPropAdd(); tap(w, "letout"); say(w, "Fake flat C"); say(w, "60"); w.gmClose();
  const top = w.document.querySelector(".gm-prop-top").textContent;
  ok("closed halfway: the tab shows what was answered, and says one home is to be finished", /Fake flat C/.test(w.document.querySelector(".gm-pr-name").textContent) && /one home to finish/.test(top) && !/₹0|nothing needs you/.test(top), top); w.close();

  // two homes stay within the tab's budget, and only the first that needs the person shows its step
  const two = (n, k) => ({ n, use: "letout", val: "75", rent: "18000", loan: "32", rate: "7.25", emi: "26000", out: "48000", vac: "1", trend: k, rentDay: "5", start: "2026-06-01", registered: "2026-06-02", police: "2026-06-02" });
  w = await boot({ sovP: prof, gm_props: [two("Fake flat D", "5"), two("Fake flat E", "6")] });
  const secT = w.document.querySelector("#sections"), n2 = wordsShown(secT, (e) => !hid(e) && !/^(STYLE|SCRIPT)$/.test(e.tagName)), B = budget("prop");
  ok("two homes stay within the budget", n2 <= B.words_two_homes, n2 + " > " + B.words_two_homes);
  ok("one step in view, the second home's a tap away", secT.querySelectorAll(".gm-pf-head").length > 1 && [...secT.querySelectorAll(".gm-pf")].filter((e) => !hid(e)).length === 1, [...secT.querySelectorAll(".gm-pf")].filter((e) => !hid(e)).length); w.close();

  // the examples step aside
  w = await boot({ gm_props: [] }); w.gmTplProp(); w.goTab("prop"); w.renderAll();
  const b = [...w.document.querySelectorAll("#sections button")].find((x) => /Put in my own home/.test(x.textContent));
  ok("example homes are called examples, with one button to replace them", !!b && /examples/.test(b.parentNode.textContent)); b.click();
  ok("then only the person's own home is there, and the first question is up", homes(w).length === 1 && !/Example/.test(homes(w)[0].n) && q(w) === "use");
  console.log("test_home_ask: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
