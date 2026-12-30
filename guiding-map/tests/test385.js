// test385 (queue ticket-predicates, owner 2026-12-22): each scheme on the vital IDs card says why it fits as yes/no facts ("age 60 or more", "a student"),
// never the birth date, the exact age or an ID number, so the reason can be shown to anyone. Invented people only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), root = path.join(__dirname, "..");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const w = new JSDOM(fs.readFileSync(path.join(root, "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", virtualConsole: new VirtualConsole(), beforeParse(w) {
  w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_intro_seen", "true"); w.fetch = () => Promise.reject(new Error("offline")); w.scrollTo = () => {}; w.alert = () => {}; w.HTMLCanvasElement.prototype.getContext = () => null;
} }).window, d = w.document, T = "2026-12-30";
setTimeout(() => {
  try {
    const f = w.gmFacts({ dob: "1960-01-01" }, T);
    ok("facts are only yes or no", Object.values(f).every(v => v === true || v === false), JSON.stringify(f));
    ok("the facts asked for are there", ["age60plus", "age18to50", "age18to70", "student", "child", "earner"].every(k => k in f));
    ok("a person born in 1960", f.age60plus && f.age18to70 && !f.age18to50 && !f.child && !f.age70plus);
    const no = w.gmFacts({}, T); ok("nothing known, nothing claimed", Object.values(no).every(v => v === false), JSON.stringify(no));
    const v = w.gmVitalIds({ name: "Fake", dob: "1960-01-01", salaried: true, staff: true, pname: "Fake Partner", policies: 1, kids: [{ name: "Fake Girl", dob: "2019-05-01", sex: "f" }], parents: [{ name: "Fake Elder", age: 87 }] }, T, {});
    ok("every item says why, in words", v.items.length > 25 && v.items.every(i => Array.isArray(i.because) && i.because.length && i.because.every(b => typeof b === "string" && b.length > 3)));
    const of = (m, id) => (v.items.find(i => i.member === m && i.id === id) || {}).because;
    ok("the senior scheme says age 60 or more", String(of("me", "scss")) === "age 60 or more", of("me", "scss"));
    ok("the hospital card says age 70 or more", String(of("parent:0", "vayvandana")) === "age 70 or more");
    ok("a salaried person and a student say so", String(of("me", "uan")) === "paid a salary" && String(of("kid:fake girl", "apaar")) === "a student");
    ok("an age nobody gave is never claimed", /no birth date/.test(of("partner", "pmjjby")), of("partner", "pmjjby"));
    const because = v.items.map(i => i.because.join(" ")).join(" | "), text = JSON.stringify(v.items.map(i => [i.label, i.why, i.action, i.because]));
    ok("no birth year, no exact age, no ID number", !/1960|2019/.test(text) && !/\b(66|87)\b/.test(text) && !/\b7 years/.test(because) && !/\d{12}/.test(text));
    const html = w.gmVitalHTML(v); ok("the card shows the reason once per scheme, as a quiet line", /Fits because: age 60 or more/.test(html) && !/undefined/.test(html));
    ok("an item for everyone does not say so on every row", !/for everyone/.test(html)); ok("an assumed age is not shown as the person's", !/Fake \u00b7 30|Fake<\/div>.*\u00b7 30/.test(html) && !/ \u00b7 30</.test(html));
  } catch (e) { ok("threw " + e.stack, false); }
  console.log("test385: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 1500);
