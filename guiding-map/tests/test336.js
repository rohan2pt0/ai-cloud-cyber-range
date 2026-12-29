// test336: every number says one true thing (queue lifeos-honest-numbers, owner 2026-12-15; frictions kz1-networth-red,
// pillars-bar-mixes, kz1-prop-title-vs-verdict, kz1-levers-rs).
// 1. Retirement savings against the on-track mark for your age is a long-horizon number: on Today it is calm "building" with the distance in
//    plain words, never red and never "needs care".
// 2. A pillar measure at 100% has a full bar; the plan steps ticked are a separate small count.
// 3. A flat whose rent is below its EMI never has a green title over a verdict that says the rent does not cover it.
// 4. No lever text the person sees says "Rs ": money goes through the app's one formatter (₹).
// The on-track mark is read from the app's own clock and retirement engine (gmLifeFacts, audit F37: the age-by-pay ladder is
// gone and the tile is retirement savings, not net worth), so the test holds on any date. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const prof = { name: "Fake", dob: "1982-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  nw: 2500000, kids: [], loans: [], ret: 60, tsav: 20, example: false };
// a let-out flat whose rent (after one empty month) is well below its EMI
const flat = { n: "Fake flat", use: "letout", val: "75", rent: "18000", loan: "32", rate: "7.25", emi: "26000", out: "48000", vac: "1", trend: "5" };
// facts that match every lever whose own text carries an amount
const facts = { stages: ["salaried", "independent"], home: true, state: "MH", women: true, electricity: 3000, apartment: true, hufFit: true, parents: true };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof));
    w.localStorage.setItem("gm_props", JSON.stringify([flat]));
    w.localStorage.setItem("gm_facts", JSON.stringify(facts));
    w.localStorage.setItem("gm_life", JSON.stringify({ page: "75" }));
    w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
    w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
    w.fetch = () => Promise.reject(new Error("offline"));
  } });
setTimeout(() => {
  const w = dom.window, d = w.document, sec = () => d.querySelector("#sections .section.active");

  // 1. Retirement savings at 44% of the on-track mark
  let f = w.gmLifeFacts();
  w.P.nw = Math.max(0, w.P.nw + Math.round((0.44 * f.target - f.nw) * 1e5));
  f = w.gmLifeFacts();
  const pct = f.target ? Math.round(f.nw / f.target * 100) : 0;
  ok("the fake profile sits near 44% of its age benchmark", pct >= 42 && pct <= 46, pct + "%");
  w.goTab("today");
  const s = sec(), box = d.createElement("div"); box.innerHTML = w.gmVitalsHTML();
  const tile = [...box.querySelectorAll("#gmVitals > div")].filter(x => /^Retirement savings:/.test(x.getAttribute("aria-label") || ""))[0];
  ok("Today has a net worth tile", !!tile);
  ok("the net worth tile is calm: building, never low or red", !!tile && tile.getAttribute("data-state") === "building" && !/sx-state-(low|watch)/.test(tile.className)
    && !/var\(--red\)|var\(--amber\)/.test(tile.innerHTML), tile && tile.className + " " + tile.getAttribute("data-state"));
  ok("it says the distance in plain words", !!tile && /building, ₹[\d.]+ ?(L|Cr) to go/.test(tile.textContent), tile && tile.textContent);
  ok("Today shows no 'needs care' on the net worth number", !!s && ![...s.querySelectorAll("[aria-label^='Retirement savings']")].some(x => /needs care/.test(x.textContent) || x.getAttribute("data-state") === "low")
    && !(tile && /needs care/.test(tile.textContent + tile.getAttribute("aria-label"))));
  const attn = s && s.querySelector(".gm-vitals-attn");
  ok("net worth is not in the row of numbers that need a look", !attn || ![...attn.children].some(x => /^Retirement savings:/.test(x.getAttribute("aria-label") || "")));

  // 2. a pillar measure at 100% has a full bar
  const S = w.eval("S"), KPIs = w.eval("KPIs");
  const ki = KPIs.findIndex(k => !k.auto && k.goal > k.base && k.steps && k.steps.length > 1);
  ok("a pillar measure to fill exists", ki >= 0);
  if (ki >= 0) {
    const k = KPIs[ki]; S.vals[k.id] = k.goal; S.checked = {}; S.checked["k:" + k.id] = [0];
    w.goTab("all");
    const card = [...d.querySelectorAll(".kc")].filter(c => (c.getAttribute("data-onclick") || "") === "openK(" + ki + ")")[0];
    const fill = card && card.querySelector(".pfill");
    ok("the pillar at 100% renders a full bar", !!fill && fill.style.width === "100%", fill ? fill.style.width : "no bar");
    ok("its plan steps show as a separate small count", !!card && new RegExp("Plan steps: 1 of " + k.steps.length + " ticked").test(card.textContent), card && card.textContent);
  }

  // 3. the property title agrees with the verdict
  w.goTab("prop");
  const ps = sec(), row = ps && ps.querySelector(".gm-prop-row"), st = row && row.querySelector(".gm-pr-state"), res = row && row.querySelector(".gm-pr-res");
  ok("the property row shows a result and a state", !!res && !!st, row ? row.innerHTML.slice(0, 200) : "no row");
  ok("the verdict says the rent does not cover the EMI", !!ps && /does not cover|short of the EMI/i.test(ps.textContent));
  ok("the title has no green or good state", !!st && st.getAttribute("data-state") !== "good" && !/var\(--green\)/.test(row.querySelector("div").innerHTML), st && st.outerHTML);
  ok("the title says the verdict's own word", !!st && /Rent short of the EMI/.test(st.textContent), st && st.textContent);
  ok("the title's money has the verdict's sign (a cost, minus)", !!res && /^−/.test(res.textContent.trim()), res && res.textContent);
  const cf = [...ps.querySelectorAll(".gm-metric")].filter(m => /Monthly cash flow/.test(m.textContent))[0];
  ok("the cash flow measure is not green over that verdict", !cf || !cf.querySelector(".gm-v-g"), cf && cf.innerHTML.slice(0, 200));

  // 4. no lever text says "Rs "
  w.goTab("money");
  const withRs = (w.GM_LEVERS.levers || []).filter(lv => /\bRs[ .]/.test(JSON.stringify(lv))).map(lv => lv.id);
  const levs = [...d.querySelectorAll("[data-lever]")];
  ok("the levers with money in their text are shown", withRs.length > 0 && withRs.every(id => d.querySelector('[data-lever="' + id + '"]')),
    withRs.filter(id => !d.querySelector('[data-lever="' + id + '"]')).join(","));
  const text = levs.map(x => x.textContent + " " + [...x.querySelectorAll("textarea")].map(t => t.value).join(" ")).join(" ")
    + " " + [...d.querySelectorAll(".gm-lev-q")].map(x => x.textContent).join(" ");
  ok("no rendered lever text contains 'Rs '", levs.length > 0 && !/\bRs[ .]/.test(text), (text.match(/.{20}\bRs[ .].{20}/) || [""])[0]);
  ok("lever money reads in rupees", /₹/.test(text));

  console.log("test336 every number says one true thing: " + P + " passed, " + F + " failed"); if (F) { e.forEach(x => console.log("  " + x)); process.exit(1); } process.exit(0);
}, 1500);
