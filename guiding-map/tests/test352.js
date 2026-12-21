// test352: the Life OS leftovers (owner 2026-12-21, queue lifeos-formula-fixes items 4 to 6). (1) No unsourced insurance price:
// the term cover per ₹1,000 and the super top-up rate were invented defaults; IRDAI publishes no market rate table, so they are
// now the person's own quotes or unknown, and the comparisons ask for a quote instead of showing a price. (2) EPF counts as
// saving when it is known: a payslip figure typed once, or 12% of a basic pay the profile holds (the EPF Act, section 6), joins
// the named saving as "EPF (from your pay)" and the base, so the saving rate counts it. (3) The jargon baseline is locked at
// today's lower counts. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const couple = { name: "Fake Person", dob: "1988-07-20", pname: "Fake Partner", pdob: "1990-02-11", country: "India", cur: "INR",
  gross: 250000, net: 180000, exp: 110000, sav: 600000, nw: 4500000, kids: [{ name: "Kid A", dob: "2019-09-01" }], ret: 60, tsav: 25, example: false,
  earners: 2, psal: 90000, partner: { gross: 120000, net: 90000 }, mine: { epf: 900000, ppf: 400000, nps: 200000, mf: 1200000 },
  loans: [{ type: "Home Loan", name: "Home Loan", emi: 43391, remaining: 5000000, rate: 8.5, tenure: 240 }] };
const boot = (prof, calm, mh) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("gm_quick_done", "true"); w.localStorage.setItem("gm_calm", calm ? "true" : "false"); w.localStorage.setItem("gm_calm_v", "2");
    if (mh) w.localStorage.setItem("gm_mhealth", JSON.stringify(mh));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  } });
const iso = (days) => { const t = new Date(), d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + days); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const mh = { policies: [
  { type: "pli", who: "me", sa: 500000, prem: 24000, start: iso(-2740), term: 20, ppt: 20, sv: 110000, pu: 180000 },
  { type: "ulip", who: "me", sa: 300000, prem: 50000, start: iso(-700), term: 10, ppt: 5 },
  { type: "health", who: "family", sa: 500000, prem: 18000, start: "2017-06-01" },
  { type: "health", who: "family", sa: 500000, prem: 21000, start: "2023-06-01" }], funds: [], alloc: {}, bench: {} };
const PRICE = /term buys about|at about ₹[\d,.]+ per ₹10 lakh|₹[\d,.]+ a year per ₹10 lakh|of term cover per ₹1,000 at your age/;
const dP = boot(couple, false, mh);
const life = { fEF: 10000, fSip: 25000 };
const dE = boot(couple, false), dB = boot(Object.assign({}, couple, { basic: 150000 }), false), dN = boot(couple, false);
setTimeout(() => {
  try {
    // 1. no unsourced price
    const w = dP.window, c = w.gmMhCtx();
    ok("no default term or super top-up price", c.cpk === null && c.stu === null, JSON.stringify([c.cpk, c.stu]));
    w.goTab("money"); w.document.querySelectorAll("#sections details").forEach((x) => { x.open = true; });
    const mt = (w.document.querySelector("#sections .gm-mh") || {}).textContent || "";
    ok("Money health shows no invented price", !!mt && !PRICE.test(mt), (mt.match(PRICE) || [""])[0]);
    const L = w.gmMhScan(c), ids = L.map((f) => f.issue);
    ok("the endowment comparison still runs on its own return", ids.includes("endow-low-return"), ids.join());
    ok("the endowment line asks for a term quote", /a term quote shows what the same premium buys/.test(L.find((f) => f.issue === "endow-low-return").line));
    ok("a ULIP with cover under 10 years of premium is still flagged", ids.includes("ulip-cover"), ids.join());
    const ov = L.find((f) => f.issue === "health-overlap");
    ok("overlapping health: no saving claimed without a quote", ov && ov.freedYear === 0 && /super top-up quote/.test(ov.line), ov && ov.line);
    const R = w.gmRemedies("health-overlap", Object.assign({}, c, ov.ctx, { key: "t" })), mg = R.fixes.find((x) => x.id === "health-merge");
    ok("the merge fix asks for a quote, no price", mg && /quote/.test(mg.impact.headline + mg.impact.how) && !PRICE.test(mg.impact.how), mg && mg.impact.how);
    const q = Object.assign({}, c, { stu: 1500, cpk: 700000 }), Lq = w.gmMhScan(q), ovq = Lq.find((f) => f.issue === "health-overlap");
    ok("a typed quote still drives the comparison", ovq && Math.abs(ovq.freedYear - (21000 - 750)) < 1 && /your term quote buys/.test(Lq.find((f) => f.issue === "endow-low-return").line), ovq && ovq.freedYear);
    const bench = [...w.document.querySelectorAll('#sections input[data-mk="cpk"], #sections input[data-mk="stu"]')].map((x) => x.placeholder);
    ok("the assumption fields ask for a quote, with no price as a placeholder", bench.length === 2 && bench.every((p) => /quote/.test(p) && !/₹/.test(p)), bench.join(" | "));
    ok("no invented price function is left", !/mhCpkFor|mhStuFor/.test(html));

    // 2. EPF counts when known
    const set = (d, l) => { d.window.localStorage.setItem("gm_life", JSON.stringify(l)); };
    set(dE, Object.assign({}, life, { fEpf: 21600 })); set(dB, life); set(dN, life);
    const vE = dE.window.gmMoneyView("household"), vB = dB.window.gmMoneyView("household"), vN = dN.window.gmMoneyView("household");
    ok("without EPF: nothing assumed", vN.epf === 0 && !/EPF/.test(vN.baseName), JSON.stringify([vN.epf, vN.baseName]));
    ok("a typed payslip EPF counts as saving", vE.epf === 21600 && vE.save === vN.save + 21600, JSON.stringify([vE.epf, vE.save, vN.save]));
    ok("and joins the base, named", vE.base === vN.base + 21600 && /plus EPF/.test(vE.baseName), JSON.stringify([vE.base, vN.base, vE.baseName]));
    ok("the saving rate counts it", vE.savePct === Math.round(vE.save / vE.base * 100) && vE.savePct > vN.savePct, JSON.stringify([vE.savePct, vN.savePct]));
    ok("it is listed as EPF (from your pay)", vE.saveParts.some((x) => x[0] === "EPF (from your pay)" && x[1] === 21600), JSON.stringify(vE.saveParts));
    ok("12% of a basic pay in the profile counts with nothing typed", vB.epf === 18000, vB.epf);
    dE.window.goTab("money");
    const ms = [...dE.window.document.querySelectorAll("#sections .meter-sub")].map((x) => x.textContent).join(" | ");
    ok("the meters name the base: take-home plus EPF", /take-home plus EPF/.test(ms), ms.slice(0, 200));
    const field = dE.window.document.querySelector('#sections input[aria-label^="EPF from your pay"]');
    ok("one optional field, in Edit the numbers, no new form", !!field && !!field.closest("details"), field && field.getAttribute("aria-label"));

    // 2b. one saving rate on every screen once EPF is known (#731 review): Money, Pillars/Scorecard, Today, the Life map's tile,
    // the monthly snapshot and the one helper every other screen reads
    const wE = dE.window, want = vE.savePct;
    ok("the expected rate is the EPF-inclusive one", want === 19, want);
    const eng = wE.engine();
    ok("Pillars/Scorecard: the same saving rate", eng.savRate === want, eng.savRate);
    ok("Today (gmMoney): the same saving rate", wE.gmMoney().save === want, wE.gmMoney().save);
    ok("the one helper: the same rate, the same base", wE.gmSaveRate().pct === want && wE.gmSaveRate().base === vE.base, JSON.stringify(wE.gmSaveRate()));
    wE.localStorage.removeItem("gm_trail"); wE.goTab("today"); wE.goTab("ops");
    const trail = JSON.parse(wE.localStorage.getItem("gm_trail") || "{}"), snap = trail[Object.keys(trail).sort().pop()];
    ok("the monthly snapshot stores the same rate", !!snap && snap.sav === want, JSON.stringify(trail));
    const vb = wE.document.createElement("div"); vb.innerHTML = wE.gmVitalsHTML();
    const tile = [...vb.querySelectorAll("*")].filter((x) => /Saving/.test(x.textContent) && /of take-home( plus EPF)? saved/.test(x.textContent) && !/Runway/.test(x.textContent)).map((x) => x.textContent).sort((a, b) => a.length - b.length)[0] || "";
    ok("the vital-few Saving tile (the Life map's trajectory figure) shows the same rate", new RegExp("\\b" + want + "%").test(tile), tile || vb.textContent.slice(0, 200));
    ok("no screen still adds only the emergency fund and the SIP over the take-home", !/\(num\(l\.fEF\) \+ num\(l\.fSip\)\) \/ (inc|minc)/.test(html.replace(/function gmSaveRate[\s\S]*?window\.gmSaveRate/, "")));

    // 3. the jargon baseline is locked at today's lower counts
    const jb = JSON.parse(fs.readFileSync(path.join(__dirname, "jargon-baseline.json"), "utf8")).tabs;
    ok("jargon baseline locked: book 2, life, career and all 0", jb.book === 2 && jb.life === 0 && jb.career === 0 && jb.all === 0, JSON.stringify(jb));
  } catch (x) { F++; e.push("threw: " + (x && x.stack || x)); }
  console.log("test352: " + P + " passed, " + F + " failed");
  if (F) { e.forEach((x) => console.log("  FAIL " + x)); process.exitCode = 1; }
  [dP, dE, dB, dN].forEach((d) => d.window.close());
}, 1500);
