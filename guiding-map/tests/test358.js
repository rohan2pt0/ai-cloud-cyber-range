// test358: the Family Office and Legacy & Impact (owner 2026-12-21: "Build the Legacy and Family Office tiles next"; 2026-12-22:
// the Impact score). Code decides, no AI: the Family Office's figures are the engines' own (gmMoney, gmRetirePlan, the tax
// engine, the calendar's tax dates), the estate checklist's score and its weakest item come from facts already held (the
// shared will fact, the Vital IDs ticks, one answer each), and every open item has 2-3 fixes with sources. Legacy shows the
// 80G line only in Local mode, with its source and checked date; a new person sees labelled example data and one action;
// the Impact score is "not known yet" until a part is started, then the average of the parts. Nothing is stored that the
// person did not type, the letter never syncs, and the phone budgets stay as they were. Fake data only; no network.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const couple = { name: "Fake Person", dob: "1988-07-20", pname: "Fake Partner", pdob: "1990-02-11", country: "India", cur: "INR",
  gross: 250000, net: 180000, exp: 110000, sav: 600000, nw: 4500000, ret: 60, tsav: 25, example: false, earners: 2, psal: 90000,
  partner: { gross: 120000, net: 90000 }, mine: { epf: 900000, ppf: 400000, nps: 200000, mf: 1200000 },
  kids: [{ name: "FakeKid", dob: "2019-09-01" }],
  loans: [{ type: "Home Loan", name: "Home Loan", emi: 43391, remaining: 5000000, rate: 8.5, tenure: 240, who: "me" }] };
const boot = (prof, extra) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    if (prof) w.localStorage.setItem("sovP", JSON.stringify(prof));
    w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
    Object.keys(extra || {}).forEach((k) => w.localStorage.setItem(k, JSON.stringify(extra[k])));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {};
    w.fetch = () => Promise.reject(new Error("offline")); w.__errs = []; w.addEventListener("error", (x) => w.__errs.push(x.message));
  } });
const txt = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");
const pad = (n) => String(n).padStart(2, "0");
const today = new Date(), ymd = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const T = ymd(today);
const dA = boot(couple), dTax = boot(couple, { gm_facts: { regime: "new" } }), dNew = boot(null), dG = boot(couple, { gm_region: "global" });
const legacy = { causes: ["Fake school library"], plan: { kind: "amt", v: 10000 },
  gifts: [{ d: T, amt: 3000, to: "Fake school library", g80: true }, { d: T, amt: 2000, to: "Fake school library", g80: false }, { d: "2020-01-05", amt: 9000, to: "x", g80: true }],
  acts: [{ d: T, h: 3, to: "Fake school library" }],
  planet: { on: ["carry", "transit"], kept: { [T.slice(0, 7)]: ["carry"] } } };
const dL = boot(couple, { gm_legacy: legacy }), dLG = boot(couple, { gm_legacy: legacy, gm_region: "global" }), dLN = boot(couple, { gm_legacy: legacy, gm_facts: { regime: "new" } });
setTimeout(() => {
  try {
    const w = dA.window, d = w.document;
    // 1. the Family Office's figures are its source engines' own, for the audit couple
    const Fo = w.gmFamilyOffice(new Date(2026, 11, 22)), M = w.gmMoney(), R = w.gmRetirePlan(w.P), O = w.gmOverview();
    ok("net worth is gmMoney's", Fo.wealth.netWorth === Math.round(M.netWorth) && Fo.wealth.netWorth > 0, Fo.wealth.netWorth + " / " + M.netWorth);
    ok("financial independence is gmRetirePlan's", !!Fo.wealth.fi && Fo.wealth.fi.progress === R.progress && Fo.wealth.fi.target === R.target && Fo.wealth.fi.retAge === 60, JSON.stringify(Fo.wealth.fi));
    ok("and the overview shows the same two figures", O.money && O.money.netWorth === Fo.wealth.netWorth && O.money.fi.progress === Fo.wealth.fi.progress);
    const gross = 250000 * 12, nw = w.gmTaxNew(gross - 75000), od = w.gmTaxOld(gross - 50000);
    ok("no regime chosen: the cheaper one, from the tax engine", Fo.tax.regime === "" && Fo.tax.cheaper === (nw <= od ? "new" : "old") && Fo.tax.diff === Math.abs(nw - od), JSON.stringify(Fo.tax));
    ok("a chosen regime is said as chosen", dTax.window.gmFamilyOffice().tax.say === "The new regime this year");
    const n1 = w.gmFamilyOffice(new Date(2026, 11, 22)).tax.next, n2 = w.gmFamilyOffice(new Date(2026, 6, 1)).tax.next, n3 = w.gmFamilyOffice(new Date(2026, 2, 15)).tax.next;
    ok("next tax date: 15 March after 15 December", n1.date.getMonth() === 2 && n1.date.getDate() === 15 && n1.date.getFullYear() === 2027 && /last part/.test(n1.what), n1.what);
    ok("next tax date: the return on 31 July", n2.date.getMonth() === 6 && n2.date.getDate() === 31 && /return/.test(n2.what) && n2.days === 30, n2.what);
    ok("a date due today is today's", n3.days === 0 && n3.date.getMonth() === 2);
    const reg = w.gmCalendarRegistry().map((x) => x.id), ics = w.gmCalendarICS("tax-in");
    ok("the tax dates live in the calendar registry, one UID each", reg.includes("advance-tax") && reg.includes("itr-due") && /UID:securax-gm-advance-tax@local/.test(ics) && /BYMONTHDAY=15/.test(ics) && /BYMONTH=7;BYMONTHDAY=31/.test(ics));
    ok("Global mode: no Indian tax line and no Indian tax dates in the calendar", dG.window.gmFamilyOffice().tax === null && !/advance-tax/.test(dG.window.gmCalendarICS()), String(dG.window.gmFamilyOffice().tax));

    // 2. the estate checklist: its score and its weakest item
    let E = w.gmEstateNow();
    ok("the couple: 0 of 6 ready (will, guardian, nominees, home, e-insurance, digital list)", E.done === 0 && E.total === 6 && E.items.filter((x) => x.kind === "todo").map((x) => x.id).join() === "will,guardian,nominee,home,eia,digital", E.say + " " + E.items.map((x) => x.id));
    ok("the one action is the weakest item: the will", E.weakest.id === "will");
    w.gmEstateMark("will"); E = w.gmEstateNow();
    const links = JSON.parse(w.localStorage.getItem("gm_links"));
    ok("one tap marks the will: the shared fact the Stack and the Shield read", links.will && links.will.done === true && E.done === 1 && E.weakest.id === "guardian", JSON.stringify(links.will));
    w.gmEstateHome("clear"); w.gmEstateMark("digital");
    E = w.gmEstateNow();
    ok("an answer and a tick: 3 of 6, the guardian still the weakest", E.done === 3 && E.say === "3 of 6 ready" && E.weakest.id === "guardian", E.say);
    const est = JSON.parse(w.localStorage.getItem("gm_estate"));
    ok("only an answer and a date are kept", Object.keys(est).sort().join() === "digital,home" && est.home === "clear" && /^\d{4}-\d{2}-\d{2}$/.test(est.digital), JSON.stringify(est));
    const base = { will: true, willAt: "2026-01-01", nomDone: 1, nomAll: 2, eiaDone: 2, eiaAll: 2, minors: 0, home: "none", digital: "", guardian: "", hufFit: true, local: true };
    const pe = w.gmEstate(base, new Date(2026, 11, 22));
    ok("pure: no minors, no guardian item; no home owned, no home item; HUF is an option, never counted",
      !pe.items.some((x) => x.id === "guardian" || x.id === "home") && pe.items.some((x) => x.id === "huf" && x.kind === "option") && pe.total === 4 && pe.done === 2, pe.say);
    ok("a will last reviewed over three years ago is not ready", !w.gmEstate(Object.assign({}, base, { willAt: "2022-06-01" }), new Date(2026, 11, 22)).items.find((x) => x.id === "will").done);
    ok("Global: no nominee, e-insurance or HUF item", !w.gmEstate(Object.assign({}, base, { local: false }), new Date(2026, 11, 22)).items.some((x) => x.where === "IN"));
    ["will", "guardian", "nominee", "home", "eia", "digital"].forEach((id) => {
      const r = w.gmRemedies("estate-" + id, { local: true, will: false, nomDone: 0, nomAll: 2 });
      ok("estate-" + id + ": 2 or 3 fixes, each with a source", r.fixes.length >= 2 && r.fixes.length <= 3 && r.fixes.every((x) => x.source && x.title && x.impact.headline), r.fixes.length);
    });
    ok("the will's fixes include its review only once a will exists", !w.gmRemedies("estate-will", { local: true, will: false }).fixes.some((x) => x.id === "will-review") && w.gmRemedies("estate-will", { local: true, will: true }).fixes.some((x) => x.id === "will-review"));
    ok("Global hides the India-only fixes", w.gmRemedies("estate-nominee", { local: false }).fixes.length === 0 && w.gmRemedies("estate-will", { local: false }).fixes.every((x) => !x.where));

    // the section: in the Money tab's More, named in its list, closed by default; the one action is the weakest item
    w.goTab("money");
    const more = d.querySelector("#sections details.gm-calm-more"), fo = d.querySelector("#sections .gm-fo");
    ok("Family Office sits inside Money's More, named in its list", !!fo && more && more.contains(fo) && !more.open && /family office/.test(txt(more.querySelector("summary"))), more && txt(more.querySelector("summary")));
    ok("its one action is the weakest item, with fixes one tap away", /A guardian named for the children/.test(txt(fo.querySelector(".gm-fo-next"))) && fo.querySelector('.gm-fo-next [data-gm="gmEstateMark"][data-arg="guardian"]') && fo.querySelector(".gm-fo-next details.gm-fo-how"));
    ok("its figures in plain words, no bare percent", /Net worth/.test(txt(fo)) && /in 100 of the way/.test(txt(fo)) && !/\d\s*%/.test(txt(fo)), txt(fo).slice(0, 200));
    ok("no inline handlers in the new sections", !/onclick=/.test(w.gmFamilyOfficeHTML() + w.gmLegacyHTML() + w.gmFoTileHTML() + w.gmLegacyTileHTML()));

    // 3. Legacy: 80G only in Local mode, with its source and checked date
    const wl = dL.window, X = wl.gmLegacy();
    ok("giving this year: two gifts, ₹5,000 (last year's apart)", X.giving.total === 5000 && X.giving.count === 2 && X.giving.g80 === 3000, JSON.stringify(X.giving));
    const lh = wl.gmLegacyHTML();
    ok("Local: the 80G line with its source and checked date", /80G receipt/.test(lh) && /FAQs on section 80G/.test(lh) && /checked 2026-12-21/.test(lh) && /Form 10BE/.test(lh) && /data-where="IN"/.test(lh));
    ok("the source is the one in systems.json", wl.GM_SYSTEMS.sources["80g"].checked === "2026-12-21" && /incometax\.gov\.in/.test(wl.GM_SYSTEMS.sources["80g"].url));
    ok("new regime chosen: says gifts give no deduction", /give no tax deduction/.test(dLN.window.gmLegacyHTML()));
    ok("Global: no 80G line at all", !/80G/.test(dLG.window.gmLegacyHTML()) && dLG.window.gmLegacy().giving.g80 === 0);

    // the Impact score: the average of the parts started; the rule one tap away
    const I = wl.gmImpactScore();
    ok("impact: giving 5,000 of 10,000, 3 of 6 hours, 1 of 2 habits = 50 of 100", I.score === 50 && I.parts.map((p) => p.id).join() === "giving,community,planet", JSON.stringify(I));
    ok("the rule is shown one tap away", /How we worked this out/.test(lh) && lh.indexOf(wl.GM_IMPACT_RULE.slice(0, 40)) > 0);
    const only = wl.gmImpactScore({ gifts: [], acts: [], causes: [], plan: null, planetOn: ["carry"], kept: {} }, today, null);
    ok("one part started: the score is that part alone (0 is a real 0 here)", only.score === 0 && only.parts.length === 1);
    const pct = wl.gmImpactScore({ gifts: [{ d: T, amt: 6000 }], acts: [], causes: [], plan: { kind: "pct", v: 1 }, planetOn: [], kept: {} }, today, { v: 1200000, name: "x" });
    ok("a plan as a share of take-home: 6,000 of 12,000 = 50", pct.score === 50 && pct.target === 12000, JSON.stringify(pct));
    const Ov = wl.gmOverview(), ia = Ov.areas.find((a) => a.key === "impact");
    ok("Impact joins the overview's areas once known (5 of 10)", !!ia && ia.v === 5 && ia.name === "Impact", JSON.stringify(ia));
    const ovh = wl.gmOverviewHTML(), od2 = new dL.window.DOMParser().parseFromString(ovh, "text/html");
    ok("and the life score card's bars", !!od2.querySelector('.sx-ov-lbars li[data-area="impact"]') && od2.querySelector('.sx-ov-areas[data-n="9"]'));

    // 4. a new person: example data, labelled, one action; Impact not known yet, never 0
    const wn = dNew.window, nh = wn.gmLegacyHTML(), nd = new wn.DOMParser().parseFromString(nh, "text/html");
    ok("example data, labelled", !!nd.querySelector('[data-example="1"]') && /Example/.test(txt(nd.body)));
    ok("one action: name one cause", nd.querySelectorAll("button").length === 1 && txt(nd.querySelector("button")) === "Name one cause you care about");
    ok("Impact is not known yet, never 0", wn.gmImpactScore().score === null && wn.gmImpactScore().say === "not known yet" && /not known yet/.test(wn.gmLegacyTileHTML()));
    ok("unknown Impact is not an area and does not move the life score", !wn.gmOverview().areas.some((a) => a.key === "impact") && !w.gmOverview().areas.some((a) => a.key === "impact"));

    // 5. nothing stored beyond what the person typed
    const before = Object.keys(wn.localStorage).sort().join();
    ["money", "life", "today"].forEach((t) => { try { wn.goTab(t); } catch (x) {} });
    wn.gmFamilyOfficeHTML(); wn.gmLegacyHTML(); wn.gmOverviewHTML(); wn.gmEstateNow();
    const after = Object.keys(wn.localStorage).filter((k) => /^gm_(estate|legacy|private)/.test(k));
    ok("looking stores nothing new (no estate, legacy or private keys)", after.length === 0, after.join());
    w.gmLegacyHour();
    const lg = JSON.parse(w.localStorage.getItem("gm_legacy"));
    ok("one tap logs one hour: a date, the hours and the cause, nothing else", lg.acts.length === 1 && Object.keys(lg.acts[0]).sort().join() === "d,h,to" && lg.acts[0].h === 1 && lg.acts[0].d === T, JSON.stringify(lg));
    ok("the letter never syncs: every push and the estate copy skip gm_private_ keys", (html.match(/k\.indexOf\("gm_private_"\) !== 0/g) || []).length >= 2 && /if \(k\.indexOf\("gm_private_"\) === 0\) return;/.test(html));

    // 6. the wide overview: one tile each, a door into its section
    const t1 = w.gmOverviewHTML(), td = new w.DOMParser().parseFromString(t1, "text/html");
    ok("the overview holds the Family Office tile and the Legacy & Impact tile", !!td.querySelector('.sx-ov-fo [data-gm="gmFoOpen"]') && !!td.querySelector('.sx-ov-leg [data-gm="gmLegacyOpen"]'));
    ok("the Family Office tile draws gold bars (wealth against an aim)", /gold|sx-g/i.test(td.querySelector(".sx-ov-fo .sx-ov-tile-art").innerHTML) && td.querySelector(".sx-ov-fo .sx-ov-tile-art svg"));
    w.gmFoOpen();
    ok("its door opens Money with the section in view", w.curTab === "money" || d.querySelector(".tab.active[data-tab=money]") || !!d.querySelector("#sections details.gm-calm-more[open] .gm-fo"));

    // 7. the phone budgets are unchanged
    const B = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "governance", "visual_budget.json"), "utf8")).now;
    ok("Money's phone budget unchanged", JSON.stringify([B.money.screens, B.money.words, B.money.numbers, B.money.buttons, B.money.buttons_first_screen]) === "[0.9,109,14,2,2]", JSON.stringify(B.money));
    ok("the Life map's phone budget unchanged", JSON.stringify([B.life.screens, B.life.words, B.life.numbers, B.life.buttons, B.life.buttons_first_screen]) === "[1.2,142,18,3,3]", JSON.stringify(B.life));
    w.goTab("life");
    const lm = d.querySelector("#sections details.gm-calm-more");
    ok("Legacy sits inside the Life map's More, closed", lm && !lm.open && lm.querySelector(".gm-legacy") && /legacy/.test(txt(lm.querySelector("summary"))));
    ok("no page errors", ![dA, dNew, dL, dG].some((x) => x.window.__errs.length), [dA, dNew, dL, dG].map((x) => x.window.__errs.join("|")).join(" "));
  } catch (x) { ok("threw", false, x.stack); }
  console.log("test358: " + P + " passed, " + F + " failed");
  if (F) { e.forEach((m) => console.log("  FAIL " + m)); process.exit(1); }
  process.exit(0);
}, 3000);
