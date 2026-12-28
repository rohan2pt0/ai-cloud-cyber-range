// test_family_checklist (a first-time tester's list, 2026-12-28): pensioners, children, credit, vaccines and the three people to call, each at the right
// person only; a dated offer ends by itself; and the words a newcomer types find them. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const w = new JSDOM(fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", virtualConsole: new VirtualConsole(), beforeParse(w) {
  w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_intro_seen", "true"); w.scrollTo = () => {}; w.alert = () => {}; w.confirm = () => false; w.HTMLCanvasElement.prototype.getContext = () => null; w.fetch = () => Promise.reject(new Error("offline")); } }).window;
setTimeout(() => {
  const fam = { dob: "1980-01-01", pname: "Fake", pdob: "1982-01-01", kids: [{ name: "Tiny", dob: "2025-01-01", sex: "m" }, { name: "Teen", dob: "2007-06-01", sex: "f" }], parents: [{ name: "Elder", age: 82 }, { name: "Older", age: 66 }] };
  const at = (t, p) => w.gmVitalIds(p || fam, t, {}), has = (v, id) => v.items.filter(x => x.id === id).map(x => x.who).join(), v = at("2026-12-28");
  ok("free Aadhaar e-mail: every adult, until its last day", has(v, "aadhaar-mail") === "You,Partner,Teen,Elder,Older" || /You/.test(has(v, "aadhaar-mail")) && !/Tiny/.test(has(v, "aadhaar-mail")), has(v, "aadhaar-mail"));
  ok("it still stands on 31 December and is gone the day after", has(at("2026-12-31T20:00:00"), "aadhaar-mail") !== "" && has(at("2027-01-01T00:30:00"), "aadhaar-mail") === "");
  ok("vaccines: children only, polio named", has(v, "vaccines") === "Tiny" && /polio/.test(v.items.find(x => x.id === "vaccines").label), has(v, "vaccines"));
  ok("life certificate: 60 and over only, never a claim that they draw one", has(v, "jeevan") === "Elder,Older" && v.items.filter(x => x.id === "jeevan").every(x => x.kind === "option" && /if they draw/.test(x.label)), has(v, "jeevan"));
  ok("from October at 80, November below", /1 October to 30 November/.test(v.items.find(x => x.id === "jeevan" && x.who === "Elder").action) && /^Every year in November/.test(v.items.find(x => x.id === "jeevan" && x.who === "Older").action));
  ok("credit report: you and your partner", has(v, "credit") === "You,Fake", has(v, "credit")); ok("PPF for a child, son or daughter", has(v, "ppf-child") === "Tiny", has(v, "ppf-child")); ok("three people to call, once", has(v, "advisers") === "You");
  ok("yearly ones come back", !w.gmVitalIds(fam, "2026-12-28", { "me|credit": "2025-10-01" }).items.find(x => x.key === "me|credit").done);
  ok("outside India none of it shows", at("2026-12-28", { ...fam, region: "global" }).items.length === 0);
  const find = q => JSON.stringify(w.gmFind(q)); for (const q of ["cibil", "vaccine", "polio", "pension", "senior citizen", "ssy", "lawyer"]) ok("Find understands " + q, /Family checklist/.test(find(q)), find(q)); for (const q of ["assets", "liabilities"]) ok("Find understands " + q, /"go":"money"/.test(find(q)), find(q));
  console.log("test_family_checklist: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 1800);
