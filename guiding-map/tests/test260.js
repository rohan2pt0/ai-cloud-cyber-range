// test260: a family can add more than two earners, and every screen reads one members list. gmMembers returns the
// profile's own members array when it has one, else builds it from "you" and the partner exactly as before; it is
// pure (never touches the profile). gmHouseholdIncome sums the members' take-home, so one, two and three earners
// all read from the same list. Fake data only.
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
  ok("gmMembers exists", typeof w.gmMembers === "function", typeof w.gmMembers);
  if (typeof w.gmMembers !== "function") { console.log("test260 members list: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); w.close(); process.exit(1); }
  // 1. the two-earner profile reads as two members, "me" and "partner", with their own pays
  const two = w.gmMembers(prof);
  const ids = two.map(m => m.id), nets = two.map(m => m.net), grosses = two.map(m => m.gross);
  ok("two earners give two members", two.length === 2, two.length);
  ok("the ids are me and partner", ids[0] === "me" && ids[1] === "partner", ids.join(", "));
  ok("each member carries its own take-home", nets[0] === 200000 && nets[1] === 110000, nets.join(", "));
  ok("each member carries its own gross", grosses[0] === 300000 && grosses[1] === 150000, grosses.join(", "));
  // 2. a profile with its own members returns all of them, more than two included
  const threeProf = { gross: 500000, net: 350000, earners: 3, members: [
    { id: "me", name: "Fake Person", earner: true, gross: 300000, net: 200000 },
    { id: "p2", name: "Fake Second", earner: true, gross: 150000, net: 100000 },
    { id: "p3", name: "Fake Third", earner: true, gross: 90000, net: 50000 } ] };
  const three = w.gmMembers(threeProf);
  ok("a members list of three returns three", three.length === 3, three.length);
  ok("all three ids are kept", three.map(m => m.id).join(",") === "me,p2,p3", three.map(m => m.id).join(","));
  ok("all three pays are kept", three.map(m => m.net).join(",") === "200000,100000,50000", three.map(m => m.net).join(","));
  // 3. gmMembers never changes the profile it reads
  const before = JSON.stringify(prof), beforeThree = JSON.stringify(threeProf);
  w.gmMembers(prof); w.gmMembers(threeProf);
  ok("gmMembers does not change a built profile", JSON.stringify(prof) === before);
  ok("gmMembers does not change a members profile", JSON.stringify(threeProf) === beforeThree);
  // 4. household income sums the members' take-home for 1, 2 and 3 members
  const oneProf = { gross: 300000, net: 200000, earners: 1 };
  const sum = p => w.gmMembers(p).reduce((a, m) => a + (+m.net || 0), 0);
  ok("one earner: household income equals the members' net", w.gmHouseholdIncome(oneProf) === sum(oneProf) && sum(oneProf) === 200000, w.gmHouseholdIncome(oneProf));
  ok("two earners: household income equals the members' net", w.gmHouseholdIncome(prof) === sum(prof) && sum(prof) === 310000, w.gmHouseholdIncome(prof));
  ok("three earners: household income equals the members' net", w.gmHouseholdIncome(threeProf) === sum(threeProf) && sum(threeProf) === 350000, w.gmHouseholdIncome(threeProf));
  console.log("test260 members list: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  w.close(); process.exit(F ? 1 : 0);
}, 900);
