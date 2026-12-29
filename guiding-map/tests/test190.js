// test190: the Property tab is calm at a glance (principle human-first, owner 2026-11-26). With two let-out homes the tab
// shows one calm line on top (how many homes, the monthly result in rupees, how many need you) and one short row per home
// (name, its monthly result, a status word). Each home's use choice, papers, tenant and dates, numbers and the rest fold
// under its own closed "Details", so nothing is open and no input is shown until the person asks; the two reading blocks
// fold under one closed "Learn (3)". Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const t = new Date(); const iso = (days) => { const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + days); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const prof = { name: "Fake", dob: "1990-05-15", gross: 300000, net: 200000, exp: 90000, sav: 400000, nw: 2500000, kids: [], loans: [], ret: 50, example: false };
const homeA = { n: "Fake flat A", use: "letout", val: "60", rent: "18000", tenant: "Fake Tenant", rentDay: 5, start: iso(-330), months: 11, maint: 2500, maintDay: 10, taxDue: iso(-20), registered: "", police: "" };
const homeB = { n: "Fake flat B", use: "letout", val: "80", rent: "15000", loan: "60", emi: "50000", out: "30000", vac: "1", start: iso(-100), months: 11 };
const mm = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_props", JSON.stringify([homeA, homeB]));
    w.localStorage.setItem("gm_facts", JSON.stringify({ state: "MH" })); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.matchMedia = mm; w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  w.goTab("prop"); w.renderAll();
  const sec = d.getElementById("sections");
  const hidden = (el) => { for (let n = el; n; n = n.parentElement) { if (n.tagName === "DETAILS" && !n.open) return true; } return false; };
  const vis = (function (root) {
    const out = [];
    (function walk(n) {
      if (n.nodeType === 3) { out.push(n.textContent); return; }
      if (n.nodeType !== 1 || n.tagName === "SCRIPT" || n.tagName === "STYLE") return;
      if (n.tagName === "DETAILS") { const s = n.querySelector(":scope > summary"); if (!n.open) { if (s) out.push(s.textContent); return; } }
      n.childNodes.forEach(walk); out.push(" ");
    })(root);
    return out.join(" ");
  })(sec);

  // 1. one calm line on top: the homes, a monthly result in rupees, how many need you
  const top = sec.querySelector(".gm-prop-top");
  ok("one calm line on top names the homes, a monthly figure and how many need you",
    !!top && /2 homes/.test(top.textContent) && /\u20b9/.test(top.textContent) && /needs? you/.test(top.textContent), top && top.textContent);
  ok("that summary line appears once", sec.querySelectorAll(".gm-prop-top").length === 1, sec.querySelectorAll(".gm-prop-top").length);

  // 2. one short row per home, with a name, a monthly result and a status word, finger-tall
  const rows = [...sec.querySelectorAll(".gm-prop-row")];
  ok("one row per home", rows.length === 2, rows.length);
  ok("each row carries the home's name, its result and a status word",
    rows.length === 2 && rows.every(r => r.querySelector(".gm-pr-name") && r.querySelector(".gm-pr-res") && r.querySelector(".gm-pr-state")),
    rows.map(r => r.textContent.replace(/\s+/g, " ").trim()).join(" | "));
  ok("each row names its own home",
    rows.length === 2 && /Fake flat A/.test(rows[0].textContent) && /Fake flat B/.test(rows[1].textContent),
    rows.map(r => (r.querySelector(".gm-pr-name") || {}).textContent).join(","));
  ok("each row is at least a finger tall (44px)", rows.every(r => /min-height:\s*44px/.test(r.getAttribute("style") || "")),
    rows.map(r => r.getAttribute("style")).join(" | "));
  ok("the home that needs you shows its worst problem in its own row, not buried",
    rows.length === 2 && !!rows[1].querySelector('.gm-pf[data-issue="dscr-low"]'), rows.length === 2 ? rows[1].querySelectorAll(".gm-pf").length : -1);

  // 3. nothing is open, and no input is shown, until the person taps Details
  const details = [...sec.querySelectorAll("details.gm-prop-details")];
  ok("each home has one Details", details.length === 2, details.length);
  ok("no home is open by default", details.every(x => !x.open), details.map(x => x.open).join(","));
  const inputs = [...sec.querySelectorAll("input")];
  ok("no input is shown until Details is tapped", inputs.length > 0 && inputs.every(hidden), inputs.length);
  ok("tapping Details shows that home's use choice, papers and numbers, and its Remove",
    !!details[0] && (details[0].open = true, !!details[0].querySelector("button[aria-pressed]") && !!details[0].querySelector(".gm-papers") && !!details[0].querySelector(".gm-prop-nums") && !!details[0].querySelector('button[data-onclick^="gmPropDel"]')));
  if (details[0]) details[0].open = false;

  // 4. every reading block (the question, the correction, the annual rent discipline) folds under one closed "Learn (3)"
  const learn = sec.querySelector("details.gm-prop-learn");
  ok("the three reading blocks fold under one closed 'Learn (3)', none outside it",
    !!learn && !learn.open && /Learn \(3\)/.test(learn.querySelector(":scope > summary").textContent) &&
    learn.querySelectorAll("details.gm-why").length === 3 && sec.querySelectorAll("details.gm-why").length === 3 &&
    ![...sec.querySelectorAll(".cat-t")].some(x => /rent discipline/i.test(x.textContent)),
    learn && learn.querySelector(":scope > summary").textContent + " / whys " + sec.querySelectorAll("details.gm-why").length);

  // 5. the default view stays calm: few buttons in sight
  const buttons = [...sec.querySelectorAll("button")].filter(b => !hidden(b));
  ok("few buttons stay in view (one action per home, plus Add)", buttons.length < 8, buttons.map(b => b.textContent.trim()).join(" | "));

  console.log("test190 calm property tab: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 600);
