// test_essentials_first: the profile opens with how many essentials are still missing and exactly one next value to
// enter; the others are folded under Later (queue essentials-first, owner 2026-11-15). Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log("FAIL " + m); } }
const prof = { name: "Fake", dob: "1990-05-15", country: "India", city: "", cur: "INR", gross: 0, net: 0,
  exp: 90000, sav: 0, nw: 2500000, rent1: 0, rent2: 0, pname: "FakePartner", pdob: "1992-01-10", psal: 0,
  parents: false, kids: [], loans: [], ret: 50, tsav: 20, dream: "UAE", goal: "Financial independence", example: false };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof));
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline"));
  } });
setTimeout(() => {
  try {
    const w = dom.window, d = w.document;
    w.editProfile();
    const box = () => d.querySelector("#wiz #gmEssentials");
    ok(box(), "the profile shows the essentials box");
    // missing: take-home, savings, loans
    ok(/3 essentials still missing/.test(box().textContent), "it counts the missing essentials: " + box().textContent);
    ok(box().querySelectorAll("[data-gm=gmEssentialGo]").length === 1, "exactly one next prompt");
    ok(/take-home/i.test(box().querySelector(".gm-ess-next").textContent), "the heaviest missing value is next");
    const later = box().querySelector("details");
    ok(later && !later.open && /Later \(2\)/.test(later.querySelector("summary").textContent), "the rest are folded under Later (2)");
    box().querySelector("[data-gm=gmEssentialGo]").click();
    ok(d.activeElement === d.getElementById("w_net"), "the prompt takes you to the field");
    w.editProfile();
    ok(d.querySelectorAll("#gmEssentials").length === 1, "opening the profile again never stacks a second box");
    Object.assign(w.P, { net: 200000, sav: 400000, loans: [{ type: "Home", remaining: 1000000, rate: 8, emi: 10000, tenure: 100 }] });
    w.editProfile();
    ok(/All essentials filled/.test(box().textContent) && !box().querySelector("[data-gm]"), "when nothing is missing it says so, with no prompt");
  } catch (e) { fail++; console.log("FAIL threw " + e.message); }
  console.log("test_essentials_first: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1200);
