// test241: the Life map and the Today "Us" card respect the five-tap answers. When the person answered No to a partner or
// to children, the Spouse section, the Us weekly check-in and the Children section do not show (queue clutter-audit, slice 1 of 3).
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
const prof = { name: "Fake Person", dob: "1985-04-10", pname: "FakePartner", pdob: "1988-01-01", country: "India", cur: "INR",
  gross: 200000, net: 150000, exp: 80000, sav: 500000, nw: 3000000, kids: [{ name: "FakeKid", dob: "2015-03-01" }],
  loans: [], ret: 55, tsav: 20, example: false };
const run = (facts) => new Promise((res) => {
  const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) { w.localStorage.setItem("sovP", JSON.stringify(prof));
      w.localStorage.setItem("gm_facts", JSON.stringify(facts));
      w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
      w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline")); w.URL.createObjectURL = () => "blob:x"; } });
  setTimeout(() => { const w = dom.window; w.goTab("life"); w.renderAll(); res({ w, html: w.document.getElementById("sections").innerHTML }); }, 700);
});
(async () => {
  const no = await run({ partner: false, kids: false });
  ok(!/Spouse/.test(no.html), "no Spouse heading when the answer is No to a partner");
  ok(!/Us · this week/.test(no.html), "no Us weekly check-in when there is no partner");
  ok(!/Children/.test(no.html), "no Children heading when the answer is No to children");
  ok(no.w.gmUsTodayHTML() === "", "the Today Us card is empty with no partner");

  const yes = await run({ partner: true, kids: true });
  ok(/Spouse/.test(yes.html), "the Spouse heading shows when there is a partner");
  ok(/Us · this week/.test(yes.html), "the Us weekly check-in shows when there is a partner");
  ok(/Children/.test(yes.html), "the Children heading shows when there are children");
  ok(yes.w.gmUsTodayHTML() !== "", "the Today Us card shows with a partner");

  const none = await run({});
  ok(/Spouse/.test(none.html) && /Children/.test(none.html), "with no answer the sections still show");

  console.log("test241 life map respects the five-tap answers: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
})();
