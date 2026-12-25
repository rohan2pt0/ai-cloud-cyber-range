// test_find_work: from a resume to an offer, on the device. The job boards here are fakes with hostile text in them.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log("FAIL " + m); } }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CV = `Asha Example
Senior Accounts Officer
asha@example.com | +91 90000 00000 | linkedin.com/in/asha-example
SUMMARY
Accounts professional with nine years in payables, month-end close and audits for mid-sized firms in two cities.
EXPERIENCE
Senior Accounts Officer | Example Foods Ltd | Apr 2021 - Present
\u2022 Closed the books in 4 days, down from 9
\u2022 Led a team of 3 for payables
Accounts Assistant, Sample Traders
Jun 2017 to Mar 2021
\u2022 Cleared 600 invoices a month
EDUCATION
B.Com, Example University, 2017
SKILLS
Tally, GST returns, Excel, SAP, Bank reconciliation, Payroll`;
(async () => {
  const asked = [], opts = [];
  const dom = new JSDOM(fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://localhost/index.html",
    beforeParse(w) {
      w.localStorage.setItem("gm_region", '"local"'); w.scrollTo = () => {}; w.confirm = () => true; w.alert = () => {};
      const DTF = w.Intl.DateTimeFormat; w.Intl.DateTimeFormat = Object.assign(function (...a) { const f = new DTF(...a), ro = f.resolvedOptions.bind(f); f.resolvedOptions = () => Object.assign(ro(), { timeZone: "Asia/Kolkata" }); return f; }, { supportedLocalesOf: DTF.supportedLocalesOf, prototype: DTF.prototype });
      w.fetch = async (u, o) => { u = String(u);
        if (!/greenhouse|lever|ashby/.test(u)) throw new Error("offline");
        asked.push(u); opts.push(o || {});
        if (/boards\/okta\//.test(u)) return { ok: true, json: async () => ({ jobs: [
          { id: "1');window.pwned=1;//", title: 'Accounts Manager <img src=x onerror="window.pwned=1">', location: { name: "Mumbai, India" }, absolute_url: "https://jobs.example.com/1" },
          { id: 2, title: "Accounts Manager", location: { name: "Pune" }, absolute_url: "javascript:window.pwned=1" }, { id: 3, title: "Rust Engineer", location: { name: "Mumbai" }, absolute_url: "https://jobs.example.com/3" }] }) };
        if (/postings\/cred/.test(u)) return { ok: true, json: async () => [{ id: "L1", text: "Senior Accounts Lead", categories: { location: "Mumbai" }, hostedUrl: "https://jobs.example.com/L1", descriptionPlain: "Needs Tally, SAP and Excel", salaryRange: { currency: "INR", min: 1500000, max: 2000000 } }] };
        throw new Error("down"); };
    } });
  await sleep(1200);
  const w = dom.window, d = w.document, q = (s) => d.querySelector(s), work = () => JSON.parse(w.localStorage.getItem("gm_work") || "{}");

  // the resume: only the person's own words
  const cv = w.gmCvParse(CV);
  ok(cv.name === "Asha Example" && cv.email === "asha@example.com" && /90000 00000/.test(cv.phone) && cv.links.length === 1, "name, e-mail, phone and link are read: " + JSON.stringify([cv.name, cv.email, cv.phone, cv.links]));
  ok(cv.jobs.length === 2 && cv.jobs[0].title === "Senior Accounts Officer" && cv.jobs[0].org === "Example Foods Ltd" && cv.jobs[0].to === "Present" && cv.jobs[0].points.length === 2, "the newest job is read: " + JSON.stringify(cv.jobs[0]));
  ok(cv.jobs[1] && cv.jobs[1].title === "Accounts Assistant" && cv.jobs[1].org === "Sample Traders" && cv.jobs[1].points.length === 1, "a job whose dates are on the next line is read: " + JSON.stringify(cv.jobs[1]));
  ok(cv.skills.length === 6 && cv.edu.length === 1 && /nine years/.test(cv.summary), "skills, education and summary are read");
  const bad = w.gmCvCheck(cv).filter((c) => !c.ok); ok(bad.length === 1 && /length/.test(bad[0].t), "a good but short resume fails only the length check: " + bad.map((b) => b.t));
  ok(w.gmCvCheck({}).filter((c) => c.ok).length === 0 && w.gmCvCheck({}).every((c) => c.fix), "an empty resume passes nothing, and every failing check says the fix");
  ok(!/<script/.test(w.gmCvHTML(Object.assign({}, cv, { name: "<script>x" }))) && /\\&/.test(w.gmCvTex(Object.assign({}, cv, { summary: "A & B 50% _x" }))) && /50\\%/.test(w.gmCvTex(Object.assign({}, cv, { summary: "50%" }))), "the page and the LaTeX file are escaped");
  ok(w.gmCvHTML(cv, { title: "x", text: "Payroll needed" }).indexOf("Payroll") < w.gmCvHTML(cv, { title: "x", text: "Payroll needed" }).indexOf("Tally"), "for one job, the skill it asks for comes first");

  // the screen: one question, then one next step at a time
  w.goTab("work"); ok(/Where are you now/.test(q("#sections").textContent) && !q("#sections textarea"), "it starts with one question");
  q('[data-gm="gmWorkNow"][data-arg="contract"]').click(); ok(work().now === "contract" && /Bring your resume/.test(q("#sections .gm-calm-next").textContent), "then the resume");
  q("#gmCvIn").value = CV; w.gmCvPaste(); ok(work().cv && work().aim === "Senior Accounts Officer", "the last job is the first guess at what is wanted");
  w.gmWorkSet("aim", "accounts manager, accounts lead"); w.gmWorkSet("place", "Mumbai");
  await w.gmWorkFind(); await sleep(50);
  ok(asked.length === w.GM_BOARDS.filter((b) => b[3]).length && !asked.some((u) => /asha|accounts|mumbai/i.test(u)), "only public lists are asked for, with nothing about the person");
  ok(opts.every((o) => o.credentials === "omit" && o.referrerPolicy === "no-referrer" && !o.body), "no cookie, referrer or body goes with it");
  const list = JSON.parse(w.localStorage.getItem("gm_private_jobs")).list;
  ok(list.length === 2 && !list.some((j) => /Rust/.test(j.title) || !/^https:/.test(j.url)), "unrelated jobs and unsafe links are left out, boards that are down are skipped: " + list.map((j) => j.title));
  ok(list[0].title === "Senior Accounts Lead", "the better match is first");
  ok(!w.pwned && !q('#sections img[src="x"]') && list.every((j) => /^[\w:-]+$/.test(j.id)), "text from a board never becomes code");
  ok(/pay shown: INR 1500000/.test(q("#sections").textContent) && /ask for the range/.test(q("#sections").textContent), "pay is shown when given, and asked for when not");

  // apply, follow up, prepare, weigh
  const id = list[0].id; w.gmWorkSave(id);
  let sh = q("#gmOverlay"); const link = sh && sh.querySelector("a.gm-wk-a"); ok(link && link.href === "https://jobs.example.com/L1" && /noopener/.test(link.rel), "the employer's own form opens");
  ok(sh.querySelectorAll('[data-gm="gmWorkCopy"]').length >= 8 && /never asks for money/.test(sh.textContent), "each answer is one tap, with the warning about fees");
  w.gmWorkStage(id, "applied"); ok(work().apps[0].stage === "applied", "it is tracked");
  const back = (n) => { const x = new Date(); x.setDate(x.getDate() - n); return x.getFullYear() + "-" + ("0" + (x.getMonth() + 1)).slice(-2) + "-" + ("0" + x.getDate()).slice(-2); };
  ok(!w.gmWorkDue({ stage: "applied", at: back(3), org: "X" }) && /Follow up once/.test(w.gmWorkDue({ stage: "applied", at: back(8), org: "X" }).t) && !w.gmWorkDue({ stage: "applied", at: back(8), org: "X", nudged: back(1) }), "one follow-up after a week, never two");
  ok(/tomorrow/.test(w.gmWorkDue({ stage: "interview", at: back(3), when: back(-1), org: "X" }).t), "a round tomorrow comes first");
  ok(w.gmWorkPrep({ stage: "interview", title: "x" }, { cv }).some((p) => /4 days/.test(p)), "interview practice starts from the person's own results");
  const S = w.gmWorkStance;
  ok(S("none", { pay: 30000, need: 20000 }).st === "yes" && S("none", { pay: 10000, need: 20000 }).st === "maybe", "with no job, any fair job that covers the home is a yes");
  ok(S("contract", { pay: 50000, today: 50000 }).st === "yes" && S("contract", { pay: 40000, today: 50000 }).st === "maybe", "contract to permanent is a yes at similar pay");
  ok(S("permanent", { contract: true, pay: 60000, today: 50000, months: 20 }).st === "no" && S("permanent", { contract: true, pay: 70000, today: 50000, months: 14 }).st === "maybe" && S("permanent", { contract: true, pay: 70000, today: 50000, months: 3 }).st === "no", "permanent to contract needs much more pay and savings");
  ok(S("permanent", { pay: 45000, today: 50000 }).st === "no" && S("permanent", { pay: 60000, today: 50000 }).st === "yes" && S("permanent", {}).st === "ask", "a permanent job is compared with today");
  w.gmWorkStage(id, "offer"); sh = q("#gmOverlay"); ok(/contract to permanent/.test(sh.textContent), "the offer is judged for where the person is now");
  w.gmWorkWeigh(id); ok(JSON.parse(w.localStorage.getItem("gm_career")).offers.some((o) => /CRED/.test(o.name)), "and goes to the full comparison in Career");

  // look-alike government sites
  const L = w.gmWorkLink; ok(L("https://ssc.gov.in/x").ok && !L("https://ssc-online-form.com/pay").ok && !L("https://upsc.gov.in.apply-now.com").ok && !L("http://ssc.gov.in").ok && L("https://www.usajobs.gov").ok && L("https://jobs.lever.co/a").ok, "a look-alike government address is called out");

  // the form filler: empty boxes it knows, nothing else
  const F = new JSDOM(`<form onsubmit="window.sent=1"><label for=a>First name *</label><input id=a><label>E-mail <input name=x></label><input name=candidate_mobile><input aria-label="Aadhaar number"><input type=password name=email_password><input name=city value=Kept><input type=checkbox name=declaration><textarea aria-label="Address"></textarea><input name="fathers name" id=f><input placeholder="Account number"><button>Submit</button></form>`, { url: "https://forms.example.com/" });
  F.window.Element.prototype.getClientRects = () => [1];
  const data = { first: "Asha", email: "asha@example.com", phone: "90000 00000", city: "Pune", address: "1 Fake Road", father: "Fake Father", name: "Asha Example" }, n = w.gmFormFill(F.window.document, data), v = [...F.window.document.querySelectorAll("input,textarea")].map((e) => e.type === "checkbox" ? e.checked : e.value);
  ok(n === 5 && JSON.stringify(v) === JSON.stringify(["Asha", "asha@example.com", "90000 00000", "", "", "Kept", false, "1 Fake Road", "Fake Father", ""]) && !F.window.sent, "it fills only what it knows and never submits: " + n + JSON.stringify(v));
  ok(w.gmFormFill(new JSDOM("<input name=email>", { url: "https://www.linkedin.com/jobs" }).window.document, data) === -1, "it does nothing on LinkedIn");
  const js = decodeURIComponent(w.gmFillLink().slice(11)); new Function(js); ok(!/asha/i.test(js), "the bookmark carries no personal data");
  console.log("test_find_work: " + pass + " passed, " + fail + " failed"); dom.window.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log("FAIL " + e.stack); process.exit(1); });
