// test265: a family adds a third earner in one tap, and every household total includes them. gmMemberAdd migrates the
// two-earner profile (me + partner, from P.partner) into P.members and appends the new earner, saves it, and
// gmMemberRemove takes one back without ever removing "me"; the partner fields are left as they were. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  kids: [], earners: 2, partner: { gross: 150000, net: 110000 }, ret: 60, example: false };
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://pages.example/app/",
  beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_simple", "false");
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window;
  const missing = ["gmMemberAdd", "gmMemberRemove"].filter(n => typeof w[n] !== "function");
  if (missing.length) { console.log("test265 add a member: " + P + " passed, " + (F + missing.length) + " failed");
    missing.forEach(n => console.log("  missing " + n)); w.close(); process.exit(1); }
  // 1. the profile shows "Add a member" while it holds no members list of its own
  ok("the profile shows Add a member", String(w.gmTwoOfYouHTML()).indexOf("Add a member") >= 0, "no Add a member in the profile render");
  // 2. adding a member migrates me + partner and appends the new one
  w.gmMemberAdd({ name: "Fake Parent", net: 50000, gross: 60000 });
  const list = w.gmMembers(w.P);
  ok("three members after adding one", list.length === 3, list.length);
  ok("me is first", list[0] && list[0].id === "me", list[0] && list[0].id);
  ok("the partner is migrated", list[1] && list[1].id === "partner", list[1] && list[1].id);
  const third = list[2] || {};
  ok("the new member carries the name", third.name === "Fake Parent", third.name);
  ok("the new member carries take-home and gross", third.net === 50000 && third.gross === 60000, third.net + "/" + third.gross);
  // 3. it is saved to localStorage under sovP
  const saved = JSON.parse(w.localStorage.getItem("sovP"));
  ok("P.members is saved to sovP", Array.isArray(saved.members) && saved.members.length === 3, saved.members && saved.members.length);
  // 4. household income includes the new member's take-home
  ok("household income includes the new member", w.gmHouseholdIncome(w.P) === 360000, w.gmHouseholdIncome(w.P));
  // 5. the existing partner fields are untouched
  ok("the partner fields still read the same", w.P.partner && w.P.partner.net === 110000 && w.P.partner.gross === 150000, JSON.stringify(w.P.partner));
  // 6. removing a member takes only that one, and it never removes "me"
  w.gmMemberRemove(third.id);
  const after = w.gmMembers(w.P);
  ok("removing one leaves two", after.length === 2, after.length);
  ok("the removed member is gone", !after.some(m => m.id === third.id), after.map(m => m.id).join(","));
  w.gmMemberRemove("me");
  const still = w.gmMembers(w.P);
  ok("me is never removed", still.some(m => m.id === "me"), still.map(m => m.id).join(","));
  console.log("test265 add a member: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  w.close(); process.exit(F ? 1 : 0);
}, 900);
