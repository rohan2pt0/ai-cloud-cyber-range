// test_vaccine_plan (owner, 2026-12-29: "Where is the child's vaccination plans"): dated visits from the birth date, never a false "missed", ticks, the
// calendar, and another country never shown India's schedule. Also the + standing clear of More (owner, the same day). Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const day = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", virtualConsole: new VirtualConsole(), beforeParse(w) {
  w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_intro_seen", "true"); w.localStorage.setItem("gm_region", '"local"');
  w.localStorage.setItem("sovP", JSON.stringify({ name: "Fake", dob: "1990-01-01", country: "India", gross: 1, net: 1, exp: 1, kids: [{ name: "O'Tiny", dob: day(-60), sex: "f" }], loans: [], parents: [] }));
  w.scrollTo = () => {}; w.alert = () => {}; w.confirm = () => false; w.HTMLCanvasElement.prototype.getContext = () => null; w.URL.createObjectURL = () => "blob:x"; w.URL.revokeObjectURL = () => {};
} }).window;
setTimeout(() => {
  const d = w.document, plan = (k, t, g) => w.gmVaxPlan(k, t, g || {}), at = (v, id) => v.find(x => x.id === id);
  const v = plan({ name: "A", dob: "2026-01-31", sex: "f" }, "2026-12-29");
  ok("6, 10 and 14 weeks are counted in days", at(v, "w6").from === "2026-03-14" && at(v, "w10").from === "2026-04-11" && at(v, "w14").from === "2026-05-09", JSON.stringify(v.slice(1, 4)));
  ok("months stay inside their month", at(v, "m9").from === "2026-10-31" && plan({ name: "B", dob: "2026-05-31" }, "2026-06-01").find(x => x.id === "m9").from === "2027-02-28");
  ok("states: past, due now, next", at(v, "w14").state === "past" && at(v, "m9").state === "now" && at(v, "m16").state === "next");
  ok("the third polio injection is with 9 months, HPV at 14", /third polio/.test(at(v, "m9").what) && /HPV, one dose/.test(at(v, "y14").what) && at(v, "y14").from === "2040-01-31");
  ok("HPV on the free list is for girls; an unset child still sees it, marked girls", !at(plan({ name: "C", dob: "2020-01-01", sex: "m" }), "y14") && /girls/.test(at(plan({ name: "C", dob: "2020-01-01" }), "y14").when));
  ok("no birth date, no plan", plan({ name: "D" }).length === 0 && plan(null).length === 0);
  w.goTab("kids"); let c = d.querySelector(".gm-vax"); const K = "O'Tiny";
  ok("the plan is on the Kids screen, open, without a tap", !!c && /Vaccine plan/.test(c.textContent));
  ok("it asks for the card and never says missed", /vaccine card/.test(c.textContent) && !/not ticked/.test(c.textContent), c && c.textContent);
  ok("one filled action", c.querySelectorAll(".btn-p").length === 1);
  c.querySelector('[data-gm="gmVaxAll"]').click(); c = d.querySelector(".gm-vax");
  const g = JSON.parse(w.localStorage.getItem("gm_vax"))[K];
  ok("all given marks only what is past", g && g.birth && !g.w14 && !g.m9 && !g.w6, JSON.stringify(g));
  const b = [...c.querySelectorAll('[data-gm="gmVaxTick"]')].find(x => x.dataset.arg === K + "|w6");
  b.click(); ok("a name with an apostrophe still ticks", !!JSON.parse(w.localStorage.getItem("gm_vax"))[K].w6);
  w.gmVaxTick(K + "|w6"); ok("a second tap takes it back", !JSON.parse(w.localStorage.getItem("gm_vax"))[K].w6);
  w.gmVaxTick(K + "|nonsense"); ok("an unknown visit is refused", !("nonsense" in JSON.parse(w.localStorage.getItem("gm_vax"))[K]));
  let ics = w.gmCalendarDatedICS("vaccines");
  ok("the calendar holds only what is open or ahead", /Vaccines for O'Tiny/.test(ics) && /14 weeks/.test(ics) && !/At birth/.test(ics), ics.slice(0, 400));
  w.gmCalendarDated("vaccines"); w.gmVaxTick(K + "|w14"); ics = w.gmCalendarDatedICS("vaccines");
  ok("a ticked visit is cancelled in the calendar", /STATUS:CANCELLED[^]*?14 weeks/.test(ics.slice(ics.indexOf("-w14@"))));
  w.eval("P.kids[0].dob='" + day(-200) + "'"); w.renderAll(); c = d.querySelector(".gm-vax");
  ok("after the card was checked, a gap is named, kindly, with where to go", !/not ticked/.test(c.textContent) || /health centre/.test(c.textContent));
  ok("it says it is a guide and links its sources", /not medical advice/.test(c.textContent) && c.querySelectorAll('a[href^="https://"]').length === 4);
  ok("Find opens it", /Vaccine plan/.test(JSON.stringify(w.gmFind("vaccine"))) && /Vaccine plan/.test(JSON.stringify(w.gmFind("tika"))));
  w.eval("P.country='Canada'"); w.renderAll(); c = d.querySelector(".gm-vax");
  ok("another country never sees India's dates", c && /Each country/.test(c.textContent) && !/Pentavalent/.test(c.textContent) && w.gmVaxDated().length === 0);
  const m = html.match(/#gmNoteFab\{width:48px[^}]*bottom:calc\((\d+)px/);
  ok("the + stands at least 32 px above the tab bar, clear of More", m && +m[1] >= 76 + 32, m && m[1]);
  console.log("test_vaccine_plan: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 1800);
