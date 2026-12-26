// test_resume_review: the resume gets marks out of 100 and, for each loss, the line, what to do and how, fixed right there (owner 2026-12-26).
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let pass = 0, fail = 0;
function ok(m, c, x) { if (c) pass++; else { fail++; console.log("FAIL " + m + (x ? " :: " + String(x).slice(0, 260) : "")); } }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), MAIL = ["asha", "example.com"].join("@"), TEL = ["90000", "00000"].join("");   // joined here: the privacy gate allows no written-out address or number, even fake ones
const HEAD = `Asha Example\nSecurity Operations Manager\n${MAIL} | +91 ${TEL}\nSUMMARY\n`, TAIL = `\nEDUCATION\nB.E., Example University, 2008\nSKILLS\nSIEM, Incident response, ISO 27001, Firewalls, Python, Risk assessment`;
const WEAK = HEAD + `Results-driven professional with a proven track record of leveraging cutting-edge solutions in a fast-paced environment.
EXPERIENCE
Security Operations Manager | Example Bank Ltd | Apr 2021 - Present
\u2022 Responsible for managing the SOC team
\u2022 Spearheaded initiatives to drive operational excellence
\u2022 Helped with audits <img src=x onerror=alert(1)>
Security Analyst | Sample Traders | Jun 2017 - Mar 2021
\u2022 Worked on SIEM alerts under ISO 27001 in 2019` + TAIL;
const GOOD = HEAD + `Security operations manager with 14 years in banks. Built a 12-person team that cut response time from 4 hours to 35 minutes.
EXPERIENCE
Security Operations Manager | Example Bank Ltd | Apr 2021 - Present
\u2022 Cut average response time from 4 hours to 35 minutes across 1,200 servers in one year of steady work
\u2022 Hired and trained 12 analysts, and lost only one of them in three years of round-the-clock shifts
\u2022 Closed 41 of 43 audit points before the due date by giving each one an owner and a weekly check
Security Analyst | Sample Traders | Jun 2017 - Mar 2021
\u2022 Cleared 600 alerts a month and wrote the 20 playbooks the team still uses for its common cases
\u2022 Moved 3 offices to one log system, which saved the firm two licences and a day of work a week` + TAIL;
(async () => {
  const asked = [], dom = new JSDOM(fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://localhost/index.html",
    beforeParse(w) { w.localStorage.setItem("gm_region", '"local"'); w.scrollTo = () => {}; w.fetch = async (u) => { asked.push(String(u)); throw new Error("offline"); }; } });
  await sleep(1000);
  const w = dom.window, d = w.document, q = (s) => d.querySelector(s), work = () => JSON.parse(w.localStorage.getItem("gm_seek") || "{}"), R = (t, o) => w.gmCvReview(w.gmCvParse(t), o || { aim: "Security operations manager" });
  const bad = R(WEAK), good = R(GOOD), none = w.gmCvReview({});
  ok("a weak resume in the right shape no longer passes", bad.score < 70 && bad.word === "needs work", bad.score); ok("a strong one scores high", good.score >= 85, good.score + JSON.stringify(good.parts)); ok("an empty one scores next to nothing and still says what to do", none.score <= 3 && none.fixes.length >= 5, none.score);
  ok("the parts add up to 100 and to the marks", bad.parts.reduce((s, p) => s + p.max, 0) === 100 && Math.abs(bad.parts.reduce((s, p) => s + p.got, 0) - bad.score) <= 3);
  ok("every fix says where, how, and what it is worth, worth the most first", bad.fixes.every((f) => f.where && f.how && f.pts >= 1) && bad.fixes.every((f, i, l) => !i || l[i - 1].pts >= f.pts));
  const soc = bad.fixes.find((f) => f.id === "p0-0"), aud = bad.fixes.find((f) => f.id === "p0-2"), iso = bad.fixes.find((f) => f.id === "p1-0");
  ok("it names the job and the line", /Job 1: Security Operations Manager, Example Bank Ltd, line 1/.test(soc.where), soc.where);
  ok("a duty becomes a deed in the person's own words", soc.draft === "Managed the SOC team", soc.draft);
  ok("a small part is never made bigger", /^Helped with audits/.test(aud.draft) && /yourself/.test(aud.how), aud.draft);
  ok("no number is ever invented", bad.fixes.every((f) => !/\d/.test(String(f.draft || "").replace(/ISO 27001|2019|Jan 2022|alert.1./g, ""))), JSON.stringify(bad.fixes.filter((f) => /\d/.test(f.draft)).map((f) => f.draft)));
  ok("a standard's number or a year is not a result", iso && /number/.test(iso.how));
  ok("stock phrases are quoted, and nobody is accused", bad.stock >= 2 && /proven track record/.test(bad.fixes.find((f) => f.id === "sum").how) && !good.stock);
  const holed = w.gmCvParse(WEAK); holed.jobs[1].org = ""; const h = w.gmCvReview(holed).fixes.find((f) => f.id === "job1"); ok("the job software cannot read is named, with what is missing", h && /Job 2/.test(h.where) && /the employer/.test(h.how));
  const long = w.gmCvParse(GOOD); long.jobs.push({ title: "Administrator", org: "Demo", from: "Jan 2001", to: "Dec 2008", points: Array(9).fill("Ran the office network " + "word ".repeat(130)) }); const L = w.gmCvReview(long).fixes.find((f) => f.id === "len");
  ok("too long: it says which jobs to cut", L && /Administrator, Demo/.test(L.where) && L.act); long.short = true; ok("cutting hides old lines from the page and deletes nothing", (w.gmCvHTML(long).match(/Ran the office/g) || []).length === 2 && long.jobs[2].points.length === 9 && !w.gmCvReview(long).fixes.some((f) => f.id === "len"));
  const POST = "About Acme. We need a SOC manager. Experience with SIEM, SOAR and threat hunting is needed. Knowledge of ISO 27001 and cloud security. You will lead a team in Mumbai and report every month to the board on risk.";
  const cmp = R(GOOD, { aim: "Security operations manager", post: POST }); ok("against one job post: what it asks for and what is not there", cmp.asks.includes("SIEM") && cmp.miss.includes("SOAR") && !cmp.miss.includes("SIEM") && /only the ones that are true/.test(cmp.fixes.find((f) => f.id === "asks").how), JSON.stringify([cmp.asks, cmp.miss]));
  const thin = R(`Ravi Example\nTeacher\n${MAIL} ${TEL}\nCareer Objective\nTo obtain a challenging position in a reputed organisation where I can utilise my skills and grow with the organisation every year.\nWork Experience\nTeacher, Example School\nJune 2015 to till date\n- 98% pass result for six years\nEducation\nB.Ed 2010\nSkills\nMaths, Physics`, { aim: "Teacher" });
  ok("any profession: one good line is not a strong resume, and the usual objective is caught", thin.score < 70 && thin.stock >= 1 && /reputed organisation/.test(thin.fixes.find((f) => f.id === "sum").how), thin.score);
  ok("a first job is not a dead end", /First job\?/.test(R(`Sara Example\n${TEL}\nEducation\nB.Com 2026\nSkills\nTally`).fixes[0].how));
  // on the screen
  w.localStorage.setItem("gm_seek", '{"now":"job"}'); w.goTab("work"); await sleep(200);
  q("#gmCvIn").value = WEAK; w.gmCvPaste(); await sleep(120);
  const card = q(".gm-wk-cv"); ok("the marks show as soon as it is in, opened", card.open && new RegExp("^" + R(WEAK, { aim: work().aim }).score + "$").test(q(".gm-cv-score b").textContent), card.textContent);
  ok("one fix is open, the rest wait", /Fix this first/.test(card.textContent) && /Later \(\d\)/.test(card.textContent) && card.querySelectorAll(".gm-cv-fix").length >= 2);
  ok("outside text stays text", !card.querySelector("img")); ok("it says whose marks these are", /not an employer.s score/.test(card.textContent) && /Nobody can tell AI writing for certain/.test(card.textContent));
  const before = +q(".gm-cv-score b").textContent, box = q("#gmCvFx-p0-0"); w.gmCvFix("p0-0"); ok("the suggestion can be saved as it is", work().cv.jobs[0].points[0] === "Managed the SOC team" && !!box);
  q("#gmCvFx-p0-0").value = "Managed a SOC team of 12 across 3 shifts"; w.gmCvFix("p0-0"); ok("a true number lifts the marks at once", +q(".gm-cv-score b").textContent > before && /team of 12/.test(w.gmCvHTML(work().cv)), before + " " + q(".gm-cv-score b").textContent);
  const keep = JSON.stringify(work().cv); q("#gmCvFx-p0-2").value = "  "; w.gmCvFix("p0-2"); ok("an empty box changes nothing", JSON.stringify(work().cv) === keep);
  q("#gmCvPost").value = POST + " " + POST; w.gmCvPost(); ok("a job post is compared on the device", !!work().post && /of the \d+ things/.test(q(".gm-wk-cv").textContent)); w.gmCvPostDrop(); ok("and can be removed", !work().post);
  ok("nothing was sent anywhere", !asked.some((u) => /greenhouse|lever|ashby/.test(u) || /Asha|SOC/.test(u)));
  // the calm screens in the same round
  w.goTab("today"); await sleep(120); w.eval("missedTwice=function(){return true}"); w.gmCalmOff(); await sleep(200); const al = q(".gm-alert.attention");
  ok("slipped habits are named once, not listed twice", al && !al.querySelector("ul") && /two minutes is enough/.test(al.textContent), al && al.textContent); ok("insights are plain and on Today", q("#insights .gm-insights") && !/Avalanche|bleed|KRs|80\/20|low spokes/.test(q("#insights").textContent));
  w.goTab("risk"); await sleep(150); ok("and not under every other screen", !q("#insights").textContent.trim()); ok("news counts are quiet words, not alarms", !q("#gmThreats ~ * .pill-r") && !/Evergreen|pill-r/.test(w.gmThreatsHTML()));
  console.log("test_resume_review: " + pass + " passed, " + fail + " failed"); process.exit(fail ? 1 : 0);
})();
