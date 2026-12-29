// test261: the bare-percent ratchet (queue lens-no-bare-percent). A percentage a person sees should say what it is of: either
// the rupee amount beside it, or a base in words ("40% of the score", "60% sure"). This test opens every main tab (the bottom
// bar and the More sheet), collects the text visible by default (each element with no element children), and counts blocks
// holding a number followed by % that name neither the money (₹ in the block or its parent row) nor the base (in the block
// itself). The count may only go down: lower BASELINE when a screen is fixed, never raise it. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
// A ratchet: BASELINE is today's count (0, hidden axis marks excluded; was 55 before the insurance cover, the savings rate and
// the plan-steps wording each named their rupee base, then 11 before the map weights, the confidence chips and the saving-rate
// sign named their base in words — queue lens-no-bare-percent). Lower it when a screen is fixed; never raise it.
const BASELINE = 0;
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000,
  sav: 400000, kids: [], ret: 60, loans: [{ type: "Home Loan", remaining: 1000000, rate: 8.5, emi: 20000, tenure: 120 }] };
const mm = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true"); w.localStorage.setItem("gm_more_all", "true");
    w.matchMedia = mm; w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline")); } });
// text visible by default: skip a hidden element, a closed <details> (keep its summary), scripts and styles
function shown(el) {
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
    const tag = n.tagName;
    if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || n.hidden) return false;
    if (/display\s*:\s*none/.test(n.getAttribute("style") || "")) return false;
    if (tag === "DETAILS" && !n.open) {
      const s = n.querySelector(":scope > summary");
      if (!(s && s.contains(el))) return false;
    }
    if (n.id === "sections") break;
  }
  return true;
}
const PCT = /\d[\d,.]*\s*%/, MONEY = /₹/, BASE = /%\s*(?:of|sure)\b/;
setTimeout(() => {
  const w = dom.window, d = w.document;
  let tabs = [];
  try { tabs = w.eval("TABS.map(function (x) { return x[0]; })"); } catch (er) {}
  // The bottom bar and the More sheet name the same top-level tabs; add any they list that TABS did not.
  try { w.gmNavMore(true); } catch (er) {}
  d.querySelectorAll("#gmMoreSheet [data-tab], #tabBar [data-onclick]").forEach((el) => {
    const m = /goTab\(['"]([^'"]+)['"]\)/.exec(el.getAttribute("data-onclick") || "");
    const id = el.getAttribute("data-tab") || (m && m[1]);
    if (id && tabs.indexOf(id) < 0) tabs.push(id);
  });
  // A plan line shows only once a step is ticked (test281, owner 2026-12-07), so tick one to see how it reads.
  try { w.eval("(function(){ var k=KPIs.filter(function(k){return k.steps&&k.steps.length;})[0]; S.checked['k:'+k.id]=[0]; })()"); } catch (er) {}
  const offenders = [];
  let allText = "";
  tabs.forEach((tab) => {
    try { w.goTab(tab); w.renderAll(); } catch (er) { ok("tab " + tab + " renders", false, er.message); return; }
    const box = d.getElementById("sections") || d.body;
    allText += " " + box.textContent;
    box.querySelectorAll("*").forEach((el) => {
      if (el.children.length) return;                  // a block: an element with no element children
      if (el.closest("[aria-hidden=true]")) return;     // a hidden scale mark (0% 50% 100%) is an axis, not a claim about money
      const text = (el.textContent || "").trim();
      if (!text || !PCT.test(text) || !shown(el)) return;
      if (MONEY.test(text) || BASE.test(text)) return;   // the block itself says what the percent is of
      let near = "";                                    // or in one of its three nearest ancestors (the row, the card)
      for (let a = el.parentElement, hop = 0; a && hop < 3; a = a.parentElement, hop++) near += a.textContent || "";
      if (MONEY.test(near)) return;
      offenders.push({ tab: tab, text: text.replace(/\s+/g, " ").slice(0, 160) });
    });
  });
  // The three worst screens must say what each percentage is of, in rupees (queue lens-no-bare-percent).
  const flat = allText.replace(/\s+/g, " ");
  // since test350 (owner 2026-12-16): the life cover card shows each person's need and cover held in rupees, never a household sum
  ok("insurance line shows the cover in rupees against the cover needed", /needs? ₹[\d.,]+[A-Za-z]* and ha(?:ve|s) ₹[\d.,]+/.test(flat),
    (flat.match(/[^.]*needs? ₹[^.]*and ha(?:ve|s)[^.]*/) || [""])[0].trim());
  ok("savings-rate line shows the rupees a month", /₹[\d.,]+[A-Za-z]* a month[^.]*?gate 20%/.test(flat),
    (flat.match(/[^.]*a month[^.]*gate 20%[^.]*/) || [""])[0].trim());
  ok("plan steps read as N of M", /Plan steps: \d+ of \d+ ticked/.test(flat));
  ok("plan steps have no bare percent", !/% ticked/.test(flat));
  ok("no '% weight' label survives", !/%\s*weight/.test(flat));
  const n = offenders.length;
  console.log("bare percentages (no money or base words): " + n + " (baseline " + BASELINE + ")");
  offenders.slice(0, 15).forEach((o, i) => console.log("  " + String(i + 1).padStart(2) + " [" + o.tab + "] " + o.text));
  ok("no more bare percentages than the baseline", n <= BASELINE, n + " > " + BASELINE);
  if (n < BASELINE) console.log("  note: " + n + " now sit under the baseline: lower BASELINE to lock the gain in");
  console.log("test261 bare-percent ratchet: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  w.close(); process.exit(F ? 1 : 0);
}, 500);
