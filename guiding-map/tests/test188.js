// test188: Something changed, the life event engine (queue life-events, slice 1; owner 2026-11-30). One tap on the Life map
// lists, from the person's own profile, the few things a new job or a new baby touches across the app, each with its one
// action: a baby checks life cover, nominees and the emergency fund; a new job checks the tax regime and the old employer's
// cover ending. The engine is pure (same ctx, same answer; ctx unchanged) and offline. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const t = new Date(), iso = (days) => { const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + days); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const prof = { name: "Fake Person", dob: iso(-Math.round(40 * 365.25)), country: "India", cur: "INR", gross: 180000, net: 120000, exp: 50000, sav: 300000, pname: "Fake Partner",
  kids: [{ name: "Kid A", dob: "2018-01-01" }], ret: 60, tsav: 20, example: false, earners: 1, mine: { mf: 1400000, epf: 600000 },
  loans: [{ type: "Personal loan", remaining: 200000, emi: 10000, rate: 14, tenure: 20 }] };
const mh = { policies: [{ type: "health", who: "family", sa: 500000, prem: 18000, start: iso(-355) }],
  funds: [{ name: "Example Index Fund", value: 600000, plan: "direct" }],
  macro: {}, alloc: {}, bench: {} };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("gm_quick_done", "true"); w.localStorage.setItem("gm_mhealth", JSON.stringify(mh));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.URL.createObjectURL = () => "blob:x";
    w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  w.S = w.S || { okrs: [] }; w.S.okrs = [];

  const ctx = { kids: 1, income: 180000, spend: 60000, efMonths: 3, regime: "old" };
  const before = JSON.stringify(ctx);
  const call = (id) => { try { return w.gmLifeEvent(id, ctx); } catch (err) { return null; } };
  const job1 = call("new-job"), job2 = call("new-job"), baby = call("baby");

  ok("the life event engine exists", typeof w.gmLifeEvent === "function");
  ok("a new job lists 3 to 7 things", Array.isArray(job1) && job1.length >= 3 && job1.length <= 7, job1 && job1.length);
  ok("a baby lists 3 to 7 things", Array.isArray(baby) && baby.length >= 3 && baby.length <= 7, baby && baby.length);
  const shape = (x) => !!(x && x.title && x.why && x.tab);
  ok("every thing names a title, a one-line why and a tab", (job1 || []).concat(baby || []).every(shape));
  ok("same ctx, same answer", JSON.stringify(job1) === JSON.stringify(job2));
  ok("ctx is not changed", JSON.stringify(ctx) === before);
  const has = (arr, re) => (arr || []).some((x) => re.test(x.title + " " + x.why));
  ok("a baby asks about life cover", has(baby, /life cover/i));
  ok("a baby asks about nominees", has(baby, /nominee/i));
  ok("a baby asks about the emergency fund", has(baby, /emergency fund/i));
  ok("a new job asks about the tax regime", has(job1, /tax regime/i));
  ok("a new job asks about the old employer's cover ending", has(job1, /employer/i) && has(job1, /cover/i));

  w.goTab("life"); w.renderAll();
  const btn = [...d.querySelectorAll("button")].find((b) => (b.textContent || "").trim() === "Something changed");
  ok("the Life map shows a Something changed button", !!btn);
  ok("it is at least 44px tall", !!btn && (/min-height:\s*44px/.test(btn.getAttribute("style") || "") || btn.classList.contains("gm-quiet")));
  if (btn) {
    btn.click();
    const out = d.getElementById("gmLifeEvOut");
    ok("it first asks what changed, with one choice per event", !!out && !out.hidden && /what changed/i.test(out.textContent) && /new job/i.test(out.textContent) && /new baby/i.test(out.textContent));
    ok("no list shows before a choice (one list in view, never all at once)", !!out && !/emergency fund/i.test(out.textContent) && !/tax regime/i.test(out.textContent));
    w.gmLifeEventPick("baby");
    ok("picking a baby shows only the baby's list", /emergency fund/i.test(out.textContent) && !/tax regime/i.test(out.textContent));
    const opens = [...out.querySelectorAll("button")].filter((b) => (b.textContent || "").trim() === "Open");
    ok("every Open button is at least 44px tall", opens.length > 0 && opens.every((b) => /min-height:\s*44px/.test(b.getAttribute("style") || "")));
    ok("no line claims the maternity waiting period starts now", !/maternity waiting period starts now/i.test(out.textContent));
  } else { F++; e.push("it opens the list of what changed :: no button"); }

  console.log("test188 life events: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 400);
