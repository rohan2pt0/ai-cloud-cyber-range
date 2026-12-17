// test347: one money format for the world, and no NaN on an empty profile (audit F12, F10, F9; queue lifeos-formula-fixes).
// (a) A fake Global profile in US dollars shows dollars with US grouping on every tab: no rupee sign on the person's
//     own money and no lakh grouping, except India-only rules tagged data-where="IN".
// (b) The same fake Indian profile shows exactly the money strings it showed before (recorded from the build before this change).
// (c) An empty profile and an all-zero profile show no "NaN", "Infinity" or "undefined" on any tab.
// (d) An empty parent's age stays empty (it was shown as "eldest 30", the lowest allowed age). Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const india = { name: "Fake", dob: "1988-05-15", pname: "Fake Partner", country: "India", cur: "INR", gross: 370000, net: 270000, exp: 110000,
  sav: 430000, nw: 4500000, kids: [{ name: "Kid", dob: "2019-03-01" }], ret: 60, tsav: 20, example: false, earners: 2, psal: 110000,
  partner: { gross: 150000, net: 110000 }, mine: { epf: 900000, mf: 1200000 },
  loans: [{ type: "Home Loan", name: "Home Loan", emi: 43391, who: "me", remaining: 5000000, rate: 8.5, tenure: 240 }] };
const usd = Object.assign({}, india, { country: "United States", cur: "USD" });
const zero = { name: "Zero", dob: "1990-01-01", cur: "INR", gross: 0, net: 0, exp: 0, sav: 0, nw: 0, tsav: 0, kids: [], example: false };
const boot = (prof, region, life) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("gm_calm", "false"); w.localStorage.setItem("gm_calm_v", "2");
    if (region) w.localStorage.setItem("gm_region", JSON.stringify(region));
    if (life) w.localStorage.setItem("gm_life", JSON.stringify(life));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  } });
const tabsOf = (w) => w.TABS.map((t) => t[0]).concat(["career", "life", "ops", "prop", "systems"]);
// every tab's visible text, every fold open; India-only rules (data-where) left out when asked
function texts(w, dropWhere) {
  const out = {};
  tabsOf(w).forEach((t) => {
    try { w.goTab(t); } catch (x) { out[t] = "ERROR " + x.message; return; }
    const sec = w.document.getElementById("sections").cloneNode(true);
    if (dropWhere) sec.querySelectorAll("[data-where]").forEach((x) => x.remove());
    sec.querySelectorAll("script,style").forEach((x) => x.remove());
    out[t] = sec.textContent.replace(/\s+/g, " ");
  });
  return out;
}
const dUsd = boot(usd, "global"), dIn = boot(india), dInG = boot(india, "global"), dEmpty = boot({}), dZero = boot(zero),
  dPar = boot(india, null, { page: "" }), dPar2 = boot(india, null, { page: "72" });
setTimeout(() => {
  try {
    // (a) Global, US dollars
    const wu = dUsd.window, tu = texts(wu, true), all = Object.values(tu).join(" | ");
    ok("USD: the shared formatter writes dollars with US grouping", wu.gmRsX(831600) === "$831,600" && wu.gmRs(831600) === "$831,600", wu.gmRsX(831600) + " / " + wu.gmRs(831600));
    ok("USD: abbreviations are thousand and million, never lakh or crore", wu.money(4930000) === "$4.9M" && wu.gmRsShort(1e6) === "$1M" && wu.gmRsShort(0) === "$0", wu.money(4930000) + " " + wu.gmRsShort(1e6) + " " + wu.gmRsShort(0));
    Object.keys(tu).forEach((t) => {
      const g = tu[t].match(/.{0,30}\d,\d\d,\d{3}.{0,10}/);
      ok("USD " + t + ": no lakh grouping", !g, g && g[0]);
      const r = tu[t].match(/.{0,30}₹ ?(49,30,000|49\.3 ?L|4,930,000|2,70,000|270,000|2,26,609|9,00,000|162 ?L)\b.{0,10}/);
      ok("USD " + t + ": the person's own money has no rupee sign", !r, r && r[0]);
      ok("USD " + t + ": no NaN", !/NaN|Infinity/.test(tu[t]), (tu[t].match(/.{0,40}(NaN|Infinity).{0,20}/) || [])[0]);
    });
    [["life", "What you own, by kind · $4,930,000"], ["life", "Each bar is $1M"], ["life", "You hold $"], ["money", "To emergency fund ($)"],
      ["money", "Your surplus: $226.6K"], ["career", "Today's real value / month$270,000"], ["life", "Target $3,056,600"]].forEach(([t, s]) => {
      ok("USD " + t + " shows " + s, tu[t].indexOf(s) > -1, (tu[t].match(new RegExp(".{0,40}" + s.slice(0, 12).replace(/[$().?*+]/g, "\\$&") + ".{0,30}")) || [])[0]);
    });
    ok("USD: the Indian tax-regime estimate stays in rupees and is tagged India", (() => { wu.goTab("money"); const x = wu.document.querySelector("#sections .gm-lev-est"); return !x || (x.getAttribute("data-where") === "IN" && x.textContent.indexOf("$") < 0); })());
    // (b) India, Local and Global: exactly the strings of the build before this change
    [["Local", dIn.window], ["Global", dInG.window]].forEach(([nm, w]) => {
      const ti = texts(w, false);
      ok("India " + nm + ": the shared formatter is unchanged", w.gmRsX(831600) === "₹8,31,600" && w.gmRs(831600) === "₹8,31,600" && w.money(4930000) === "₹49.3L" && w.money(15000000) === "₹1.50Cr",
        w.gmRsX(831600) + " " + w.gmRs(831600) + " " + w.money(4930000));
      // the Life map line is now retirement savings against the on-track path (audit F37, test349): "You hold ₹…", in full rupees
      [["life", "What you own, by kind · ₹49,30,000"], ["life", "Funds and stocks73% · ₹36,00,000"], ["life", "Each bar is ₹10 lakh"], ["life", "You hold ₹"],
        ["money", "Your surplus: ₹2.3L"], ["money", "Target ₹1.5L"], ["money", "Saving rate₹2,26,609"], ["money", "To emergency fund (₹)"],
        ["career", "Today's real value / month₹2,70,000"], ["career", "₹44.4L"], ["ops", "Education SIP required₹26,000"]].forEach(([t, s]) => {
        ok("India " + nm + " " + t + " still shows " + s, ti[t].indexOf(s) > -1, (ti[t].match(new RegExp(".{0,40}" + s.slice(0, 10).replace(/[$().?*+₹]/g, "\\$&") + ".{0,30}")) || [])[0]);
      });
    });
    // (c) empty and all-zero profiles: never NaN, Infinity or undefined
    [["empty", dEmpty.window], ["all-zero", dZero.window]].forEach(([nm, w]) => {
      const tz = texts(w, false);
      Object.keys(tz).forEach((t) => {
        const m = tz[t].match(/.{0,40}(NaN|Infinity|undefined).{0,20}/);
        ok(nm + " " + t + ": no NaN, Infinity or undefined", !m, m && m[0]);
      });
      ok(nm + ": the saving target falls back to the 15% floor", w.gmTsav() === 15, w.gmTsav());
    });
    // (d) an empty parent's age stays empty
    const tp = texts(dPar.window, false).life, tp2 = texts(dPar2.window, false).life;
    ok("an empty parent's age shows no parents block", !/Parents · eldest/.test(tp), (tp.match(/Parents · eldest.{0,10}/) || [])[0]);
    ok("a typed parent's age still shows", /Parents · eldest 72/.test(tp2), (tp2.match(/Parents · eldest.{0,10}/) || [])[0]);
  } catch (x) { F++; e.push("threw: " + x.stack); }
  console.log("test347 " + (F ? "FAIL" : "PASS") + " " + P + "/" + (P + F)); e.forEach((m) => console.log("  - " + m));
  process.exit(F ? 1 : 0);
}, 400);
