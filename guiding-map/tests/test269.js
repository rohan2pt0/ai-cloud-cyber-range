// test269: a family earner is added with what kind of income it is. The add form asks the kind (Salary, Pension, Rent,
// Other, salary by default) and only what reaches the bank each month; pay before tax is optional and equals that when
// left blank. A parent's pension can be added from the bank credit alone. Fake data only.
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
  const missing = ["gmMemberAdd", "gmMembers", "gmMembersHTML"].filter(n => typeof w[n] !== "function");
  if (missing.length) { console.log("test269 income kinds: " + P + " passed, " + (F + missing.length) + " failed");
    missing.forEach(n => console.log("  missing " + n)); w.close(); process.exit(1); }
  // 1. the add form asks the kind of income, with Salary chosen by default
  const form = w.gmMembersHTML();
  const sel = (form.match(/<select[^>]*id="gmMemKind"[\s\S]*?<\/select>/i) || [""])[0];
  ok("the add form has a kind choice", !!sel, "no select#gmMemKind");
  if (sel) {
    ["Salary", "Pension", "Rent", "Other"].forEach(function (k) {
      ok("the kind choice offers " + k, sel.indexOf(">" + k + "<") >= 0, sel);
    });
    ok("the kind defaults to Salary", /<option[^>]*value="salary"[^>]*\bselected\b/i.test(sel) ||
      /<option[^>]*\bselected\b[^>]*value="salary"/i.test(sel), sel);
  }
  // 2. the money fields say what they mean: only the bank credit is required, pay before tax is optional
  ok("the take-home field is labelled Reaches the bank each month", form.indexOf("Reaches the bank each month") >= 0, "label missing");
  ok("the gross field is labelled Before tax (optional)", form.indexOf("Before tax (optional)") >= 0, "label missing");
  // 3. a pension added from the bank credit alone keeps its kind, and gross falls back to that amount
  w.gmMemberAdd({ name: "Fake Parent", kind: "pension", net: 40700 });
  const list = w.gmMembers(w.P);
  const third = list[2] || {};
  ok("the new member keeps its kind", third.kind === "pension", third.kind);
  ok("gross equals the bank credit when left blank", third.gross === 40700 && third.net === 40700, third.gross + "/" + third.net);
  // 4. every member carries a kind, salary for you and your partner
  ok("you have a kind", list[0] && list[0].kind === "salary", list[0] && list[0].kind);
  ok("your partner has a kind", list[1] && list[1].kind === "salary", list[1] && list[1].kind);
  ok("every member has a kind", list.length === 3 && list.every(m => m.kind), list.map(m => m.kind).join(","));
  // 5. the saved profile keeps the kind, and the member row shows it beside the name
  const saved = JSON.parse(w.localStorage.getItem("sovP"));
  ok("the kind is saved to sovP", saved.members && saved.members[2] && saved.members[2].kind === "pension", saved.members && saved.members[2] && saved.members[2].kind);
  ok("the member row shows the kind beside the name", /Fake Parent[\s\S]{0,200}Pension/.test(w.gmMembersHTML()), "no Pension beside Fake Parent");
  console.log("test269 income kinds: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  w.close(); process.exit(F ? 1 : 0);
}, 900);
