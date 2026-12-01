// test198: Find anything forgives typos and puts the best match first (queue find-fuzzy, slice 1 of 1; owner 2026-12-01).
// A one-letter typo in a word of four or more letters still matches (two typos from eight letters); a word prefix
// matches; within a group an exact match ranks above a prefix and a prefix above a typo; a two-letter query still needs
// an exact match; sensitive fields stay unread; three hundred items answer in under fifty milliseconds. Pure: no network.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const t = new Date(), iso = (days) => { const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + days); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const prof = { name: "Fake Person", dob: iso(-Math.round(38.5 * 365.25)), country: "India", cur: "INR", gross: 180000, net: 120000, exp: 50000, sav: 300000,
  kids: [], loans: [], ret: 60, tsav: 20, example: false, earners: 1 };
const home = (n, more) => Object.assign({ n: n, use: "letout", val: 75, rent: 18000, loan: 0, rate: 0, emi: 0, out: 0, vac: "1",
  owner: "me", tenant: "Tenant A", rentDay: 5, start: "2025-06-01", months: 11, pin: "4433", acct: "1234567890" }, more);
const props = [home("Insurance House"), home("Mumbai Flat"), home("Bungalow"), home("Term"), home("Terminal One"),
  home("Tern"), home("Goa Retreat")];
for (let i = 1; i <= 300; i++) props.push(home("Flat " + i));
const mh = { policies: [{ type: "term", who: "me", sa: 10000000, prem: 14000, start: iso(-365), term: 25 }], funds: [], macro: {}, alloc: {}, bench: {} };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_props", JSON.stringify(props));
    w.localStorage.setItem("gm_people", JSON.stringify([{ n: "Asha", m: 3, d: 14 }])); w.localStorage.setItem("gm_simple", "false");
    w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true"); w.localStorage.setItem("gm_mhealth", JSON.stringify(mh));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window;
  const titles = (r, kind) => { const g = r.find(x => x.kind === kind); return g ? g.items.map(x => x.t) : []; };

  // 1. a one-letter typo in a word of four or more letters still matches
  ok("a one-letter typo finds the word", titles(w.gmFind("insurnce"), "Homes").includes("Insurance House"), JSON.stringify(titles(w.gmFind("insurnce"), "Homes")));
  // the typo may be a swap of two neighbouring letters, the commonest kind a person makes
  ok("a swapped pair is one typo", titles(w.gmFind("mumbia"), "Homes").includes("Mumbai Flat"), JSON.stringify(titles(w.gmFind("mumbia"), "Homes")));
  // 2. two typos are forgiven once the word has eight or more letters
  ok("two typos match a word of eight letters", titles(w.gmFind("bangelow"), "Homes").includes("Bungalow"), JSON.stringify(titles(w.gmFind("bangelow"), "Homes")));
  ok("three typos in a short word still miss", !titles(w.gmFind("xxsuranc"), "Homes").some(x => /Insurance/.test(x)));

  // 3. a word prefix matches
  ok("a word prefix matches", titles(w.gmFind("insur"), "Homes").includes("Insurance House"), JSON.stringify(titles(w.gmFind("insur"), "Homes")));

  // 4. within a group an exact match ranks above a prefix, and a prefix above a typo
  const termHomes = titles(w.gmFind("term"), "Homes");
  ok("exact word ranks first", termHomes[0] === "Term", JSON.stringify(termHomes));
  ok("a prefix ranks above a typo", termHomes.indexOf("Terminal One") >= 0 && termHomes.indexOf("Tern") >= 0 && termHomes.indexOf("Terminal One") < termHomes.indexOf("Tern"), JSON.stringify(termHomes));

  // 5. a two-letter query still needs an exact match (no typo, no loose prefix)
  ok("a two-letter exact query matches", titles(w.gmFind("go"), "Homes").includes("Goa Retreat"), JSON.stringify(titles(w.gmFind("go"), "Homes")));
  ok("a two-letter near-miss finds nothing", w.gmFind("gp").length === 0, JSON.stringify(w.gmFind("gp")));

  // 6. sensitive fields stay unread
  ok("a PIN is never found", w.gmFind("4433").length === 0, JSON.stringify(w.gmFind("4433")));
  ok("a PIN's near-miss is never found", w.gmFind("4432").length === 0, JSON.stringify(w.gmFind("4432")));
  ok("an account number is never found", w.gmFind("1234567890").length === 0, JSON.stringify(w.gmFind("1234567890")));

  // 7. still at most eight per group, and the best of them kept
  const flat = titles(w.gmFind("flat"), "Homes");
  ok("at most eight per group", flat.length === 8, flat.length);

  // 8. three hundred items answer in under fifty milliseconds
  let best = Infinity;
  for (let i = 0; i < 5; i++) { const t0 = Date.now(); w.gmFind("flat"); const dt = Date.now() - t0; if (dt < best) best = dt; }
  ok("300 items answer in under 50 ms", best < 50, best + " ms");

  console.log("test198 find fuzzy: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 400);
