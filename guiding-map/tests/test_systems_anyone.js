// test_systems_anyone: the systems the goals run read plainly for anyone, anywhere (owner 2026-12-24: "local plus global,
// useful for the rags as well as the riches"). Eight invented people: different leading steps by how long their own
// savings would last, only free steps under a month, nothing true in one country shown in another, short plain
// sentences, ticks kept, their own money. Then three new people who leave the country blank. Fake data, no network.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const HTML = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const START = new Date(2027, 0, 4, 10, 0, 0).getTime();
function boot(prof, seed) {
  return new JSDOM(HTML, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) {
      const RD = w.Date;
      w.Date = class extends RD { constructor(...a) { if (a.length) super(...a); else super(START); } static now() { return START; } };
      const set = (k, v) => w.localStorage.setItem(k, JSON.stringify(v));
      if (prof) { set("sovP", Object.assign({ name: "Fake", gross: 0, net: 0, exp: 0, sav: 0, nw: 0, kids: [], loans: [], ret: 70, tsav: 10, example: false }, prof)); set("gm_quick_done", true); }
      set("gm_mine_done", true);
      Object.keys(seed || {}).forEach((k) => set(k, seed[k]));
      w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
    } });
}
const IDS = ["emergency", "debt", "savings", "skills", "network", "family", "exercise", "sleep", "checkups", "r_health", "r_legal"];
const LINES = [6, 6, 6, 5, 5, 6, 6, 6, 4, 7, 8];   // ticks are stored by index: a list never grows, shrinks or moves
const INDIA = /\u20B9|rupee|lakh|crore|\b(EPF|PPF|NPS|SIPs?|ULIPs?|EMIs?|FDs?|IMPS|SEBI|AMFI|IRDAI|RBI|CIBIL|UPI|PAN|Aadhaar|Ayushman|Thyrocare|DigiLocker|FASTag|80C|Zerodha|Groww|floater|chai)\b|India|Mumbai|sub-registrar/;
const SHAME = /\b(poor|rich|wealthy|low[- ]income|poverty|band|broke)\b/i;
const JARGON = /\b(SIP|EMI|FD|ULIP|EPF|PPF|AWS|PSM|VO2|ZONE|HbA1c|CBC|TSH|LFT|KFT|USPSTF|NSDR|sweep|liquid fund|avalanche|snowball|APR|corpus|ROI|LinkedIn|Toastmasters|Coursera|Google|plank|probate|nominee)\b|[@≥≤≈→+×]|\dx\b|\bx\/|—/;
const P8 = [
  { id: "kenya", prof: { country: "Kenya", cur: "KES", dob: "2000-05-15", net: 14000, exp: 13500, sav: 0, loans: [{ type: "Phone loan", remaining: 5000, rate: 40, emi: 900, tenure: 6 }] }, goals: ["safety"], band: "now", lead: ["debt", 5] },
  { id: "brazil", prof: { country: "Brazil", cur: "BRL", dob: "2007-05-15", net: 900, exp: 800, sav: 200 }, goals: ["job"], band: "now", lead: ["skills", 0] },
  { id: "dayworker", prof: { country: "India", cur: "INR", dob: "1992-05-15", net: 9000, exp: 8500, sav: 500 }, goals: ["safety"], band: "now", lead: ["emergency", 0] },
  { id: "parent", prof: { country: "India", cur: "INR", dob: "1988-05-15", net: 90000, exp: 50000, sav: 120000, pname: "Fake Two", kids: [{ name: "Kid", dob: "2019-01-01" }] }, goals: ["kids"], band: "build", lead: ["family", 5] },
  { id: "nurse", prof: { country: "Germany", cur: "EUR", dob: "1990-05-15", net: 2800, exp: 1900, sav: 6000 }, goals: ["health"], band: "build", lead: ["exercise", 4] },
  { id: "shop", prof: { country: "Indonesia", cur: "IDR", dob: "1982-05-15", net: 8000000, exp: 6000000, sav: 9000000 }, goals: ["safety"], band: "build", lead: ["emergency", 0] },
  { id: "japan", prof: { country: "Japan", cur: "JPY", dob: "1956-05-15", net: 250000, exp: 200000, sav: 3000000 }, goals: ["safety"], band: "grow", lead: ["savings", 2] },
  { id: "usa", prof: { country: "United States", cur: "USD", dob: "1975-05-15", net: 60000, exp: 25000, sav: 2000000, nw: 30000000 }, goals: ["safety"], band: "free", lead: ["r_legal", 0] }
];
const itemOf = (w, id) => w.eval((id.indexOf("r_") === 0 ? "RISKS" : "KPIs") + ".filter(function (x) { return x.id === '" + id + "'; })[0]");
function screen(w, id) {
  const list = id.indexOf("r_") === 0 ? "RISKS" : "KPIs", i = w.eval(list + ".map(function (x) { return x.id; }).indexOf('" + id + "')");
  (list === "RISKS" ? w.openR : w.openK)(i);
  const t = ["m_t", "m_sys", "m_tip"].map((n) => w.document.getElementById(n).textContent).join(" "); w.closeM(); return t;
}
const card = (w) => { w.goTab("today"); return w.document.querySelector("#sections .gm-t2 > .gm-t2-next"); };
function words(w, who) {
  IDS.forEach((id, n) => {
    const it = itemOf(w, id);
    if (!it) return;
    if (id !== "debt" || (w.P.loans || []).length) ok(who + " " + id + ": as many lines as ever", it.steps.length === LINES[n], it.steps.length);
    const long = it.steps.filter((s) => s.length > 90);
    ok(who + " " + id + ": every step is at most 90 characters", !long.length, long.join(" | "));
    const all = [it.label, it.sysT, it.sysD, it.tip].concat(it.steps, it.stepWhy || []);
    const bad = all.filter((s) => s && JARGON.test(s));
    ok(who + " " + id + ": plain words, no shorthand", !bad.length, bad.join(" | "));
    const sh = all.filter((s) => s && SHAME.test(s));
    ok(who + " " + id + ": no shaming word", !sh.length, sh.join(" | "));
  });
}
function blank() {   // a new person who leaves the country blank, in the zone this process runs in
  const zone = process.env.TZ, w = boot(null).window;
  setTimeout(() => {
    try {
      const d = w.document, cur = { "Africa/Nairobi": "KES", "Europe/Berlin": "EUR", "Asia/Kolkata": "INR" }[zone], india = zone === "Asia/Kolkata";
      w.editProfile();
      ok(zone + ": the form starts with their own money", d.getElementById("w_cur").value === cur, d.getElementById("w_cur").value);
      d.getElementById("w_name").value = "Fake"; d.getElementById("w_country").value = ""; d.getElementById("w_dob").value = "1995-01-01";
      d.getElementById("w_net").value = "1000"; d.getElementById("w_exp").value = "900"; d.getElementById("w_sav").value = "100";
      w.buildDash();
      const p = JSON.parse(w.localStorage.getItem("sovP"));
      ok(zone + ": no country is stored that they did not give", p.country === "" && p.cur === cur, p.country + " " + p.cur);
      w.localStorage.setItem("gm_lm", JSON.stringify({ asked: "2027-01-04", goals: ["safety"] })); w.renderAll();
      const t = IDS.map((id) => itemOf(w, id) ? screen(w, id) : "").join(" ") + card(w).textContent;
      ok(zone + (india ? ": the India version" : ": the version true anywhere"), india ? /provident fund/.test(t) : !INDIA.test(t), (t.match(INDIA) || [""])[0]);
    } catch (x) { ok(zone + " ran", false, x.stack); }
    console.log("BLANK " + JSON.stringify({ P: P, F: F, e: e })); process.exit(0);
  }, 1200);
}
function main() {
  const doms = P8.map((p) => boot(p.prof, { gm_lm: { asked: "2027-01-04", goals: p.goals } }));
  // an earlier version's ticks, stored by index
  const before = { "k:emergency": [0, 2], "k:exercise": [4], "r:r_legal": [1, 4] };
  const old = boot(P8[4].prof, { gm_lm: { asked: "2027-01-04", goals: ["health"] }, sovS: { checked: before } });
  const kept = boot({ country: "India", cur: "INR", dob: "1990-01-01" });
  setTimeout(() => {
    try {
      const leads = [];
      P8.forEach((p, n) => {
        const w = doms[n].window, abroad = p.prof.country !== "India";
        const c = card(w), x = w.gmTodayCands().filter((y) => y.goal)[0], s = x && x.sys;
        ok(p.id + ": how long their savings last is read from their numbers", w.gmLmBand() === p.band, w.gmLmBand());
        ok(p.id + ": the leading step", !!s && s.id === p.lead[0] && s.next === p.lead[1], s && s.id + " " + s.next);
        if (!s) return;
        leads.push(c.querySelector(".gm-t2-t").textContent);
        ok(p.id + ": heading, progress, step, button, when and loop are on the card", !!c.querySelector(".gm-lm-sys") && c.querySelectorAll(".btn-p").length === 1
          && c.querySelectorAll('[data-gm="gmStepWhen"]').length === 3 && !!c.querySelector(".gm-lm-loop") && !c.querySelector(".gm-lm-more"));
        ok(p.id + ": no shaming word on the card", !SHAME.test(c.textContent), c.textContent);
        words(w, p.id);
        const all = IDS.map((id) => screen(w, id)).join(" ");
        if (abroad) {
          ok(p.id + ": nothing from India on the card", !INDIA.test(c.textContent), c.textContent);
          ok(p.id + ": nothing from India on any system screen", !INDIA.test(all), (all.match(new RegExp(".{0,60}(" + INDIA.source + ").{0,60}")) || [""])[0]);
        } else ok(p.id + ": the India version shows", /provident fund|rupee|\u20B9|lakh/.test(all));
        if (p.band === "now") {
          IDS.forEach((id) => {
            const it = itemOf(w, id), shown = it.steps.filter((t, i) => !it.stepLater[i]);
            const buy = shown.filter((t) => /\b(invest\w*|buy|percent|fund)\b|%/i.test(t) && !/^(Never|Card debt)|provident fund/.test(t));
            ok(p.id + " " + id + ": free steps only", !buy.length, buy.join(" | "));
          });
          ok(p.id + ": the step shown is not one left for later", !s.f.item.stepLater[s.next]);
          ok(p.id + ": later steps say so on the screen", /For later, when there is money to spare\./.test(screen(w, "savings")));
        }
        if (p.lead[0] === "emergency") ok(p.id + ": the amount is their own, in their own money", c.textContent.indexOf(w.money(p.prof.exp)) >= 0 || p.band === "now", c.textContent);
        if (p.prof.cur !== "INR") ok(p.id + ": their own currency, never rupees", all.indexOf("\u20B9") < 0 && (!p.prof.sav || screen(w, "emergency").indexOf(w.money(p.prof.exp)) >= 0));
      });
      ok("eight people, at least seven different first steps", new Set(leads).size >= 7, leads.join(" | "));
      const us = doms[2].window;
      ok("under a month: the card says where help is", /local welfare office or charity/.test(card(us).textContent), card(us).textContent);

      const o = old.window; card(o);
      ok("old ticks are kept as they were stored", JSON.stringify(JSON.parse(o.localStorage.getItem("sovS")).checked) === JSON.stringify(before), o.localStorage.getItem("sovS"));
      const ix = o.eval("KPIs.map(function (x) { return x.id; }).indexOf('emergency')"); o.openK(ix);
      const boxes = [...o.document.querySelectorAll('#m_sys .step input')].map((b) => b.checked);
      ok("…and mean the same lines", boxes.join() === "true,false,true,false,false", boxes.join());
      ok("…the same month of costs, the same low-risk fund", /one month of basic costs/.test(itemOf(o, "emergency").steps[0]) && /low-risk fund/.test(itemOf(o, "emergency").steps[2]));
      ok("a ticked first step is passed over", o.gmTodayCands().filter((y) => y.goal)[0].sys.next === 2);
      ok("the will's witness line still ticks with its twin in the foundations", o.checkedArr("r", "r_legal").indexOf(4) >= 0);

      const k = kept.window;
      ok("a stored India stays India", JSON.parse(k.localStorage.getItem("sovP")).country === "India" && k.gmPlace() === "IN" && !k.gmAway());
      // Plain words must never cost an Indian person the useful detail (owner 2026-12-24: "I don't want to miss any good
      // functionality which was there specifically customized for the Indian person"). This list only grows.
      const parentIN = doms[3].window, KEEP = { emergency: [/sweep-in/, /liquid fund.*\u20B950,000/, /index fund SIP/, /PPF, EPF and ULIPs/],
        savings: [/standing instruction/, /Freedom Fund/], skills: [/SWAYAM/, /AWS/, /Coursera/, /Toastmasters/], checkups: [/HbA1c.*Thyrocare/, /gynaecologist/],
        r_health: [/room rent limit/, /restoration/, /36 months/, /sub-limits/, /\u20B95 lakh family floater.*\u20B920 lakh super top-up/, /oldest person/, /TPA/],
        r_legal: [/demat, EPF, PPF/, /executor/, /two witnesses/, /sub-registrar/, /nominee on bank/] };
      Object.keys(KEEP).forEach((id) => { const t = screen(parentIN, id); KEEP[id].forEach((rx) => ok("India keeps its detail: " + id + " " + rx, rx.test(t), t.slice(0, 200))); });
      ok("a person elsewhere sees none of India's detail", IDS.every((id) => !/sweep-in|SWAYAM|super top-up|GST|room rent|demat|36 months/.test(screen(doms[4].window, id) + screen(doms[7].window, id))));
      // it speaks as a local would: the country is never announced (owner 2026-12-24)
      ok("no line says \"in India\"", IDS.every((id) => !/\bin India\b|Indian law/i.test(screen(parentIN, id))));
      ok("Today keeps the plain sentence alone", !card(parentIN).querySelector(".gm-step-more"));
      const src = fs.readFileSync(path.join(__dirname, '..', 'ops.js'), 'utf8');
      ok("India's words sit in their own table, apart from the words true anywhere",
        !INDIA.test(src.slice(src.indexOf("var SYS_WORDS = {"), src.indexOf("var SYS_LOCAL = {"))));
    } catch (x) { ok("the test ran", false, x && x.stack); }
    ["Africa/Nairobi", "Europe/Berlin", "Asia/Kolkata"].forEach((z) => {
      const out = require("child_process").spawnSync(process.execPath, [__filename], { env: Object.assign({}, process.env, { TZ: z, SYS_BLANK: "1" }), encoding: "utf8" }).stdout || "";
      const m = out.match(/BLANK (.*)/);
      if (m) { const r = JSON.parse(m[1]); P += r.P; F += r.F; e = e.concat(r.e); } else ok("blank country in " + z + " ran", false, out.slice(-300));
    });
    console.log("test_systems_anyone: " + P + " passed, " + F + " failed"); if (F) { e.forEach((x) => console.log("  " + x)); process.exit(1); } process.exit(0);
  }, 2500);
}
if (process.env.SYS_BLANK) blank(); else main();
