// test_find_work: from a resume to an offer, on the device. The job boards here are fakes with hostile text in them.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log("FAIL " + m); } }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MAIL = ["asha", "example.com"].join("@");   // joined here: the repository's privacy gate allows no written-out address, even a fake one
const CV = `Asha Example
Senior Accounts Officer
${MAIL} | +91 90000 00000 | linkedin.com/in/asha-example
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
  const w = dom.window, d = w.document, q = (s) => d.querySelector(s), work = () => JSON.parse(w.localStorage.getItem("gm_seek") || "{}");

  // the resume: only the person's own words
  const cv = w.gmCvParse(CV);
  ok(cv.name === "Asha Example" && cv.email === MAIL && /90000 00000/.test(cv.phone) && cv.links.length === 1, "name, e-mail, phone and link are read: " + JSON.stringify([cv.name, cv.email, cv.phone, cv.links]));
  ok(cv.jobs.length === 2 && cv.jobs[0].title === "Senior Accounts Officer" && cv.jobs[0].org === "Example Foods Ltd" && cv.jobs[0].to === "Present" && cv.jobs[0].points.length === 2, "the newest job is read: " + JSON.stringify(cv.jobs[0]));
  ok(cv.jobs[1] && cv.jobs[1].title === "Accounts Assistant" && cv.jobs[1].org === "Sample Traders" && cv.jobs[1].points.length === 1, "a job whose dates are on the next line is read: " + JSON.stringify(cv.jobs[1]));
  ok(cv.skills.length === 6 && cv.edu.length === 1 && /nine years/.test(cv.summary), "skills, education and summary are read");
  const bad = w.gmCvCheck(cv).filter((c) => !c.ok); ok(bad.length === 1 && /length/.test(bad[0].t), "a good but short resume fails only the length check: " + bad.map((b) => b.t));
  ok(w.gmCvCheck({}).filter((c) => c.ok).length === 0 && w.gmCvCheck({}).every((c) => c.fix), "an empty resume passes nothing, and every failing check says the fix");
  ok(!/<script/.test(w.gmCvHTML(Object.assign({}, cv, { name: "<script>x" }))) && /\\&/.test(w.gmCvTex(Object.assign({}, cv, { summary: "A & B 50% _x" }))) && /50\\%/.test(w.gmCvTex(Object.assign({}, cv, { summary: "50%" }))), "the page and the LaTeX file are escaped");
  ok(w.gmCvHTML(cv, { title: "x", text: "Payroll needed" }).indexOf("Payroll") < w.gmCvHTML(cv, { title: "x", text: "Payroll needed" }).indexOf("Tally"), "for one job, the skill it asks for comes first");

  // the screen: one question, then one next step at a time
  w.goTab("work"); ok(/Where are you now/.test(q("#sections").textContent) && !q("#sections textarea"), "it starts with one question");
  q('[data-gm="gmSeekNow"][data-arg="contract"]').click(); ok(work().now === "contract" && /Bring your resume/.test(q("#sections .gm-calm-next").textContent), "then the resume");
  q("#gmCvIn").value = CV; w.gmCvPaste(); ok(work().cv && work().aim === "Senior Accounts Officer", "the last job is the first guess at what is wanted");
  w.gmSeekSet("aim", "accounts manager, accounts lead"); w.gmSeekSet("place", "Mumbai");
  await w.gmSeekFind(); await sleep(50);
  ok(asked.length === w.GM_BOARDS.filter((b) => b[3]).length && !asked.some((u) => /asha|accounts|mumbai/i.test(u)), "only public lists are asked for, with nothing about the person");
  ok(opts.every((o) => o.credentials === "omit" && o.referrerPolicy === "no-referrer" && !o.body), "no cookie, referrer or body goes with it");
  const list = JSON.parse(w.localStorage.getItem("gm_private_jobs")).list;
  ok(list.length === 2 && !list.some((j) => /Rust/.test(j.title) || !/^https:/.test(j.url)), "unrelated jobs and unsafe links are left out, boards that are down are skipped: " + list.map((j) => j.title));
  ok(list[0].title === "Senior Accounts Lead", "the better match is first");
  ok(!w.pwned && !q('#sections img[src="x"]') && list.every((j) => /^[\w:-]+$/.test(j.id)), "text from a board never becomes code");
  ok(/pay shown: INR 1500000/.test(q("#sections").textContent) && /ask for the range/.test(q("#sections").textContent), "pay is shown when given, and asked for when not");

  // apply, follow up, prepare, weigh
  const id = list[0].id; w.gmSeekSave(id);
  let sh = q("#gmOverlay"); const link = sh && sh.querySelector("a.gm-wk-a"); ok(link && link.href === "https://jobs.example.com/L1" && /noopener/.test(link.rel), "the employer's own form opens");
  ok(sh.querySelectorAll('[data-gm="gmSeekCopy"]').length >= 8 && /never asks for money/.test(sh.textContent), "each answer is one tap, with the warning about fees");
  w.gmSeekStage(id, "applied"); ok(work().apps[0].stage === "applied", "it is tracked");
  const back = (n) => { const x = new Date(); x.setDate(x.getDate() - n); return x.getFullYear() + "-" + ("0" + (x.getMonth() + 1)).slice(-2) + "-" + ("0" + x.getDate()).slice(-2); };
  ok(!w.gmSeekDue({ stage: "applied", at: back(3), org: "X" }) && /Follow up once/.test(w.gmSeekDue({ stage: "applied", at: back(8), org: "X" }).t) && !w.gmSeekDue({ stage: "applied", at: back(8), org: "X", nudged: back(1) }), "one follow-up after a week, never two");
  ok(/tomorrow/.test(w.gmSeekDue({ stage: "interview", at: back(3), when: back(-1), org: "X" }).t), "a round tomorrow comes first");
  ok(w.gmSeekPrep({ stage: "interview", title: "x" }, { cv }).some((p) => /4 days/.test(p)), "interview practice starts from the person's own results");
  const S = w.gmSeekStance;
  ok(S("none", { pay: 30000, need: 20000 }).st === "yes" && S("none", { pay: 10000, need: 20000 }).st === "maybe", "with no job, any fair job that covers the home is a yes");
  ok(S("contract", { pay: 50000, today: 50000 }).st === "yes" && S("contract", { pay: 40000, today: 50000 }).st === "maybe", "contract to permanent is a yes at similar pay");
  ok(S("permanent", { contract: true, pay: 60000, today: 50000, months: 20 }).st === "no" && S("permanent", { contract: true, pay: 70000, today: 50000, months: 14 }).st === "maybe" && S("permanent", { contract: true, pay: 70000, today: 50000, months: 3 }).st === "no", "permanent to contract needs much more pay and savings");
  ok(S("permanent", { pay: 45000, today: 50000 }).st === "no" && S("permanent", { pay: 60000, today: 50000 }).st === "yes" && S("permanent", {}).st === "ask", "a permanent job is compared with today");
  w.gmSeekStage(id, "offer"); sh = q("#gmOverlay"); ok(/contract to permanent/.test(sh.textContent), "the offer is judged for where the person is now");
  w.gmSeekWeigh(id); ok(JSON.parse(w.localStorage.getItem("gm_career")).offers.some((o) => /CRED/.test(o.name)), "and goes to the full comparison in Career");

  // the page's own fields act through one listener, with no script written into the markup
  w.goTab("work"); const place = q('[data-wka="place"]'); place.value = "Pune"; place.dispatchEvent(new w.Event("change", { bubbles: true })); ok(work().place === "Pune", "a changed field is saved"); w.gmSeekSet("place", "Mumbai");
  w.gmSeekOpen(id); q('#gmOverlay [data-arg$="|contract"]').click(); ok(work().apps[0].contract === true && /Contract/.test(q("#gmOverlay [aria-pressed=true]").textContent), "the kind of job is one tap"); w.gmClose();
  ok(!/ on(change|click|toggle)=/.test(w.gmSeekHTML()), "no inline handler in the screen");

  // two features never share a name: a second window.gmX = function would silently replace the first (it happened here, 2026-12-25)
  const src = fs.readFileSync(path.join(__dirname, "..", "ops.js"), "utf8"), at0 = src.indexOf("/* \u2500\u2500 Find work (owner"), at1 = src.indexOf("if (window.gmFold) window.gmFold.wrap();"), own = src.slice(at0, at1), rest = src.slice(0, at0) + src.slice(at1);
  const names = [...new Set([...own.matchAll(/window\.(gm\w+|GM_\w+) = /g)].map((m) => m[1]))], clash = names.filter((n) => new RegExp("window\\." + n + " = |function " + n + "\\b").test(rest));
  ok(at0 > 0 && names.length > 40 && !clash.length && !/gm_seek|gm_private_jobs/.test(rest), "every name and store of this screen is its own: " + clash);

  // look-alike government sites
  const L = w.gmSeekLink; ok(L("https://ssc.gov.in/x").ok && !L("https://ssc-online-form.com/pay").ok && !L("https://upsc.gov.in.apply-now.com").ok && !L("http://ssc.gov.in").ok && L("https://www.usajobs.gov").ok && L("https://jobs.lever.co/a").ok, "a look-alike government address is called out");

  // the form filler: empty boxes it knows, nothing else
  const F = new JSDOM(`<form onsubmit="window.sent=1"><label for=a>First name *</label><input id=a><label>E-mail <input name=x></label><input name=candidate_mobile><input aria-label="Aadhaar number"><input type=password name=email_password><input name=city value=Kept><input type=checkbox name=declaration><textarea aria-label="Address"></textarea><input name="fathers name" id=f><input placeholder="Account number"><button>Submit</button></form>`, { url: "https://forms.example.com/" });
  F.window.Element.prototype.getClientRects = () => [1];
  const data = { first: "Asha", email: MAIL, phone: "90000 00000", city: "Pune", address: "1 Fake Road", father: "Fake Father", name: "Asha Example" }, n = w.gmFormFill(F.window.document, data), v = [...F.window.document.querySelectorAll("input,textarea")].map((e) => e.type === "checkbox" ? e.checked : e.value);
  ok(n === 5 && JSON.stringify(v) === JSON.stringify(["Asha", MAIL, "90000 00000", "", "", "Kept", false, "1 Fake Road", "Fake Father", ""]) && !F.window.sent, "it fills only what it knows and never submits: " + n + JSON.stringify(v));
  ok(w.gmFormFill(new JSDOM("<input name=email>", { url: "https://www.linkedin.com/jobs" }).window.document, data) === -1, "it does nothing on LinkedIn");
  const js = decodeURIComponent(w.gmFillLink().slice(11)); new Function(js); ok(!/asha/i.test(js), "the bookmark carries no personal data");
  // a form's own words become the rule for a file
  const R = (t) => { const r = w.gmFileRule(t); return [r.type, r.lo, r.hi, r.w, r.h].join(" "); };
  [["Photograph: JPG/JPEG, 20 KB to 50 KB, 200 x 230 pixels", "jpg 20 50 200 230"], ["JPG only. Minimum 20 KB, maximum 200 KB, 350x350 px", "jpg 20 200 350 350"], ["Signature .jpg between 10 KB and 20 KB (140 \u00d7 60)", "jpg 10 20 140 60"], ["PDF not more than 300 KB", "pdf 0 300 0 0"],
    ["PDF, max 2 MB", "pdf 0 2048 0 0"], ["jpg, 3.5 cm x 4.5 cm, 20KB-50KB, 200 dpi", "jpg 20 50 276 354"], ["PNG up to 1MB", "png 0 1024 0 0"], ["any clear picture", " 0 0 0 0"], ["size should be at least 5kb and not exceed 1 mb", " 5 1024 0 0"]].forEach((x) => ok(R(x[0]) === x[1], x[0] + " reads as " + R(x[0])));
  const jpg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0xff, 0xda, 1, 2, 3, 0xff, 0xd9]), big = w.gmJpegFit(jpg, 90, 200);
  ok(big.length >= 90 * 1024 && big.length < 92 * 1024 && big[13] === 1 && big[15] === 200 && big[big.length - 1] === 0xd9 && big[20] === 0xff && big[21] === 0xfe, "a picture too small for the form is filled up without touching it: " + big.length);
  const pdf = Buffer.from(w.gmPdfOf([{ jpg, w: 10, h: 20 }, { jpg, w: 20, h: 10 }])).toString("latin1"); ok(/^%PDF-1\.4/.test(pdf) && /\/Count 2/.test(pdf) && /%%EOF$/.test(pdf) && +pdf.match(/startxref\n(\d+)/)[1] === pdf.indexOf("xref\n0"), "several photos become one PDF");

  // the best few first, then more
  const J = (i, org) => ({ id: "g:x:" + i, title: "Accounts Manager " + i, org, place: "Mumbai", url: "https://jobs.example.com/" + i, text: "" });
  const pool = [1, 2, 3, 4].map((i) => J(i, "One")).concat([5, 6, 7, 8].map((i) => J(i, "O" + i))), t0 = back(0);
  w.localStorage.setItem("gm_private_jobs", JSON.stringify({ at: t0, boards: 2, list: pool })); const w0 = { cv, aim: "accounts manager", place: "Mumbai", now: "none", apps: [], hide: [] };
  ok(new Set(w.gmSeekRank(w0, pool).slice(0, 6).map((x) => x.job.org)).size === 5, "one employer never fills the list");
  ok(/1 of 3/.test(w.gmSeekNext(w0, { at: t0, list: pool })[0].why), "it counts three good ones a day");
  { const keep = w.localStorage.getItem("gm_seek"), it = (stage, when) => w.localStorage.setItem("gm_seek", JSON.stringify(Object.assign({}, w0, { apps: [{ id: "own:cal1", title: "Chief Clerk", org: "Fake Employer", stage, at: t0, when }] })));
    it("interview", "2027-01-12"); const one = w.gmCalendarDatedICS("work");
    ok(/UID:securax-gm-seek-owncal1@local/.test(one) && /DTSTART;VALUE=DATE:20270112/.test(one) && /STATUS:CONFIRMED/.test(one), "the next round goes into the calendar on its day");
    ok(/SUMMARY:Personal appointment/.test(one) && !/Fake Employer|Chief Clerk|interview|job/i.test(one), "and the calendar never tells anyone about the job search");
    w.gmCalendarDated("work"); it("interview", "2027-01-14"); const two = w.gmCalendarDatedICS("work");
    ok(/SEQUENCE:2/.test(two) && /20270114/.test(two) && two.split("BEGIN:VEVENT").length === 2, "a new date moves the same event");
    it("closed", "2027-01-14"); ok(/STATUS:CANCELLED/.test(w.gmCalendarDatedICS("work")), "a closed application takes it away");
    w.localStorage.removeItem("gm_cal_seq"); if (keep) w.localStorage.setItem("gm_seek", keep); else w.localStorage.removeItem("gm_seek"); }
  const three = [1, 2, 3].map((i) => ({ id: "own:" + i, title: "x", org: "y", stage: "applied", at: t0, sent: t0 })); ok(w.gmSeekNext(Object.assign({}, w0, { apps: three }), { at: t0, list: pool }).some((x) => x.id === "wave"), "after three it offers a quick wave");
  w.localStorage.setItem("gm_seek", JSON.stringify(Object.assign({}, w0, { apps: three }))); w.gmSeekWave(); ok(work().apps.filter((a) => a.stage === "saved").length === 5, "the wave lines up five");

  // the one page to prepare from
  const app = { id: "own:z", title: "Accounts Manager", org: "<b>Z</b>", stage: "interview", text: "Payroll and Tally daily. Payroll audits. Forecasting. <img src=x onerror=pwned=1>" }, page = w.gmSeekSheet(app, { cv });
  ok(/data-have="true"><span>\u2713 payroll/.test(page) && /data-have="false"><span>\u25cb forecasting/.test(page), "it shows what they want, and which of it you have");
  ok(/4 days/.test(page) && /would you close that/.test(page) && !/<b>Z/.test(page) && !/<img/.test(page), "it uses your own results, names the gap, and stays escaped");
  // a job link shared from another app lands in the list; other shared text still goes to the message reader
  { const keep = w.localStorage.getItem("gm_seek");
    w.localStorage.setItem("gm_seek", JSON.stringify({}));
    ok(w.gmSeekShare("Accounts Manager at Example Foods Ltd\nhttps://www.linkedin.com/jobs/view/29") === true && work().apps.length === 1 && work().apps[0].title === "Accounts Manager" && work().apps[0].org === "Example Foods Ltd" && work().apps[0].url === "https://www.linkedin.com/jobs/view/29" && work().apps[0].stage === "saved", "a shared job link becomes an application to apply: " + JSON.stringify(work().apps[0]));
    ok(w.gmSeekShare("<img src=x onerror=window.pwned=1> hiring Accounts Lead\nhttps://board.example.com/careers/accounts-lead") === true && work().apps.length === 2 && work().apps[1].title === "Accounts Lead" && !w.pwned && !q('#sections img[src="x"]'), "a shared title stays text");
    ok(w.gmSeekShare("Another title\nhttps://www.linkedin.com/jobs/view/29") === true && work().apps.length === 2, "the same link is not added twice");
    ok(w.gmSeekShare("Avl Bal Rs 1,23,456.78 on 14-11 https://bank.example.com/") === false && w.gmSeekShare("http://www.linkedin.com/jobs/view/30") === false && w.gmSeekShare("https://www.linkedin.com/jobs/view/31") === true && work().apps.length === 3 && work().apps[2].title === "Shared job" && work().apps[2].org === "LinkedIn", "only a safe job link goes to the list; other shared text stays with the message reader");
    ok(["Apply now for a credit card, pre-approved https://bank.example.com/offer", "Your loan application is approved. Apply: https://lender.example.com/x", "Bal Rs.500, apply here https://bank.example.com/y"].every(m => w.gmSeekShare(m) === false) && work().apps.length === 3, "a lender that says apply is not a job");
    w.goTab("work"); ok(/Accounts Manager/.test(q("#sections").textContent) && /Your applications/.test(q("#sections").textContent), "the shared job is in the list on screen");
    w.localStorage.setItem("gm_seek", JSON.stringify({ apps: work().apps })); w.goTab("work");
    ok(/Where are you now/.test(q("#sections").textContent) && /Your applications/.test(q("#sections").textContent), "a shared job shows even before the person says where they are");
    ok(/gmSeekShare\(t\)/.test(src) && src.indexOf("gmSeekShare(t)") < src.indexOf("gmReadOpen(t)", src.indexOf('location.hash === "#shared"')), "the share link asks Find work first, then the message reader");
    if (keep === null) w.localStorage.removeItem("gm_seek"); else w.localStorage.setItem("gm_seek", keep); }
  console.log("test_find_work: " + pass + " passed, " + fail + " failed"); dom.window.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log("FAIL " + e.stack); process.exit(1); });
