// test348: vital IDs and government schemes for every family member (owner 2026-12-16: "APAAR ID and Bima Central logins
// for all, and all such vital things ... schemes like Ayushman Bharat for everyone"). gmVitalIds is pure code over the
// profile the person already filled in: the right items by age and role, ranked by risk x reach / effort, the vital few
// in view and the rest under "Later (n)". Only a done flag per item per member is kept, never an ID number. Every item is
// India-only, so Global mode shows none. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const prof = { name: "Fake Person", dob: "1980-03-10", pname: "Fake Partner", pdob: "1974-06-01", country: "India", cur: "INR", gross: 200000, net: 140000,
  exp: 80000, sav: 300000, earners: 1, ret: 60, example: false, loans: [],
  kids: [{ name: "Kid Daughter", dob: "2017-02-01", sex: "f" }, { name: "Kid Son", dob: "2008-01-15", sex: "m" }] };
const boot = (extra) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_quick_done", "true");
    w.localStorage.setItem("gm_life", JSON.stringify({ page: 75 })); w.localStorage.setItem("gm_facts", JSON.stringify({ parents: true, salaried: true }));
    Object.keys(extra || {}).forEach((k) => w.localStorage.setItem(k, JSON.stringify(extra[k])));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = function () {}; w.fetch = () => Promise.reject(new Error("offline"));
  } });
const dA = boot(), dG = boot({ gm_region: "global" });
setTimeout(() => {
  try {
    const w = dA.window, d = w.document, T = "2026-12-16";
    const ids = (v, key) => { const m = v.members.find((x) => x.key === key); return m ? m.items.map((x) => x.id) : null; };
    const fam = { name: "Fake", dob: "1974-01-01", pname: "Fake Partner", pdob: "1990-01-01", salaried: true,
      kids: [{ name: "Fake Girl", dob: "2017-05-01", sex: "f" }], parents: [{ name: "Fake Elder", age: 75 }] };
    const v = w.gmVitalIds(fam, T, {});
    // 1. the right items by age and role
    ok("everyone in the profile is a member (me, partner, child, parent)", v.members.map((m) => m.role).join(",") === "me,partner,kid,parent", v.members.map((m) => m.role).join(","));
    const par = ids(v, "parent:0");
    ok("a 75-year-old parent gets the Ayushman Vay Vandana card", par.includes("vayvandana"), par);
    ok("a 75-year-old parent gets the Senior Citizens' Savings Scheme as an option", par.includes("scss"));
    ok("a 75-year-old gets neither PMJJBY nor PMSBY", !par.includes("pmjjby") && !par.includes("pmsby"), par);
    const kid = ids(v, "kid:fake girl");
    ok("a 9-year-old daughter gets APAAR", kid.includes("apaar"), kid);
    ok("a 9-year-old daughter gets Sukanya Samriddhi", kid.includes("sukanya"), kid);
    ok("a 9-year-old gets NPS Vatsalya as an option", kid.includes("npsvatsalya"));
    ok("a child gets no PAN, nominee or life cover", !kid.includes("pan") && !kid.includes("nominee") && !kid.includes("pmjjby"), kid);
    const me = ids(v, "me");
    ok("a 52-year-old gets PMSBY", me.includes("pmsby"), me);
    ok("a 52-year-old gets no PMJJBY entry (it is joined by 50)", !me.includes("pmjjby"), me);
    const pt = ids(v, "partner");
    ok("a 36-year-old partner gets PMJJBY and PMSBY", pt.includes("pmjjby") && pt.includes("pmsby"), pt);
    ok("everyone gets Aadhaar, ABHA and DigiLocker", v.members.every((m) => ["aadhaar", "abha", "digilocker"].every((i) => m.items.some((x) => x.id === i))));
    ok("each adult with policies gets one e-insurance account", me.includes("eia") && pt.includes("eia"));
    ok("the salaried person gets one UAN", me.includes("uan") && !pt.includes("uan"));
    ok("PM-JAY is only a check, never a claim of eligibility", v.items.filter((x) => x.id === "pmjay").every((x) => x.kind === "option" && /check/i.test(x.label)));
    ok("APAAR asks for consent and is never called mandatory", v.items.filter((x) => x.id === "apaar").every((x) => /consent/i.test(x.why + x.action) && !/mandatory|compulsory(?! )/i.test(x.label)));
    ok("the cheap covers are a backstop, never a replacement", v.items.filter((x) => /^pm(jj|s)by$/.test(x.id)).every((x) => /backstop/i.test(x.why)));
    ok("no helpers in the profile: one folded 'Your helpers' item", me.includes("helpers") && v.later.some((x) => x.id === "helpers") && !v.members.some((m) => m.role === "help"));
    const vh = w.gmVitalIds(Object.assign({}, fam, { staff: true }), T, {});
    ok("with helpers: e-Shram, PMSBY and Atal Pension for them", ["eshram", "pmsby-help", "apy"].every((i) => ids(vh, "help").includes(i)));
    ok("every item carries where IN, a source and an action", v.items.every((x) => x.where === "IN" && x.src && x.action && x.why && x.label));
    const sys = w.GM_SYSTEMS, src = sys.sources;
    ok("every source is in systems.json with this year's check", v.items.concat(vh.items).every((x) => src[x.src] && /^\d{4}-\d{2}-\d{2}$/.test(src[x.src].checked)), v.items.filter((x) => !src[x.src]).map((x) => x.src));
    ok("the vital-ids system is on the family spoke with its floor", sys.systems.some((s) => s.id === "vital-ids" && s.spoke === "family" && /one ID for one person/i.test(s.floor)));
    // 2. ranking and folding: the vital few in view, the rest under Later (n)
    ok("at most three in the vital few, all to-dos", v.vital.length === 3 && v.vital.every((x) => x.kind === "todo"), v.vital.map((x) => x.key));
    const vIds = v.vital.map((x) => x.id);
    ok("the vital few never repeat one task", new Set(vIds).size === vIds.length, vIds);
    ok("the vital few are the highest scores", v.vital.every((x) => v.later.filter((y) => y.kind === "todo" && !vIds.includes(y.id)).every((y) => y.score <= x.score)));
    ok("me is shown as You", v.members[0].name === "You");
    const nl = w.gmVitalIds({ dob: "1990-01-01", kids: [{ name: "\u0905\u0928\u0941", dob: "2018-01-01" }] }, T, {});
    ok("a child's name in any script still gets a key that can be ticked", nl.members[1] && nl.members[1].key === "kid:1", nl.members.map((m) => m.key));
    ok("Vay Vandana for the 75-year-old is in the vital few", v.vital.some((x) => x.key === "parent:0|vayvandana"), v.vital.map((x) => x.key));
    ok("vital and later together are every open item", v.vital.length + v.later.length === v.items.filter((x) => !x.done).length);
    // 3. the done count
    const st = { "me|aadhaar": "2026-12-01", "parent:0|vayvandana": "2026-12-02" };
    const v2 = w.gmVitalIds(fam, T, st);
    ok("the done count reads the device state", v2.done === 2 && v2.total === v.total, v2.done + " of " + v2.total);
    ok("a done item leaves the vital few", !v2.vital.some((x) => x.key === "parent:0|vayvandana"));
    ok("options never count as to-dos", v.total === v.items.filter((x) => x.kind === "todo").length && v.items.some((x) => x.kind === "option"));
    const v3 = w.gmVitalIds(fam, T, { "me|lostmoney": "2025-01-01" });
    ok("the yearly search for lost money comes back after a year", !v3.items.find((x) => x.key === "me|lostmoney").done);
    // 4. Global hides every India-only item
    const g = w.gmVitalIds(Object.assign({}, fam, { region: "global" }), T, {});
    ok("Global mode shows no India-only item", g.items.length === 0 && g.vital.length === 0 && g.later.length === 0);
    const wg = dG.window; wg.goTab("life");
    ok("Global mode: no Vital IDs card on the Life map", !wg.document.querySelector("#sections .gm-vital"));
    // 5. the card, from the profile on the device
    w.goTab("life");
    let card = d.querySelector("#sections .gm-vital");
    ok("the Life map holds the Vital IDs card", !!card);
    ok("the card says we never keep the numbers", card && /We never keep your numbers/.test(card.textContent));
    ok("the card ends on a count for the family", card && /\d+ of \d+ done for the family/.test(card.textContent), card && card.textContent.slice(0, 120));
    ok("the 75-year-old parent from the Life map gets Vay Vandana", w.gmVitalNow().items.some((x) => x.key === "parent:0|vayvandana"));
    ok("the profile's 9-year-old daughter gets Sukanya", w.gmVitalNow().items.some((x) => x.key === "kid:kid daughter|sukanya"));
    ok("the profile's son gets no Sukanya", !w.gmVitalNow().items.some((x) => x.key === "kid:kid son|sukanya"));
    ok("the rest folds under Later (n), closed", card && !!card.querySelector("details.gm-vital-later:not([open])") && /Later \(\d+\)/.test(card.querySelector("details.gm-vital-later summary").textContent));
    ok("three Done buttons in view, no inline handler", card && card.querySelectorAll(":scope > .gm-vital-i [data-gm='gmVitalDone']").length === 3 && !card.querySelector("[data-onclick]"));
    ok("the yearly check can go in the calendar", card && !!card.querySelector("[data-gm='gmCalendar'][data-arg='vital']"));
    ok("the calendar registry has the permanent id vital-ids", w.gmCalendarRegistry().some((x) => x.id === "vital-ids" && x.group === "vital"));
    // 5b. the compact card on the calm Life tab, in plain sight (owner 2026-12-16: "put the vital IDs card on the Life tab")
    const life = d.querySelector("#sections .section.active"), mini = life.querySelector(":scope > .gm-vital-mini");
    const hidden = (el) => { for (let p = el.parentElement; p && p !== life; p = p.parentElement) if (p.tagName === "DETAILS" && !p.open) return true; return false; };
    ok("the compact card sits on the Life tab, outside every fold", !!mini && !hidden(mini) && !mini.closest("details.gm-calm-more"));
    ok("it comes after Do this next and before the one fold", !!mini && mini.previousElementSibling && !!life.querySelector(".gm-calm-next")
      && life.querySelector(".gm-calm-next").compareDocumentPosition(mini) & 4 && mini.nextElementSibling && mini.nextElementSibling.matches("details.gm-calm-more"));
    ok("the Life tab still has one primary action and one More fold", life.querySelectorAll(":scope > details.gm-calm-more").length === 1
      && [...life.querySelectorAll(".btn-p")].filter((b) => !hidden(b)).length === 1);
    const vn = w.gmVitalNow();
    ok("it shows the family count", mini && mini.textContent.includes(vn.done + " of " + vn.total + " done"), mini && mini.textContent.slice(0, 80));
    const miniDone = mini && [...mini.querySelectorAll("[data-gm='gmVitalDone']")].filter((b) => !hidden(b));
    ok("exactly one item in view, the top of the vital few, with one Done", miniDone.length === 1 && miniDone[0].getAttribute("data-arg") === vn.vital[0].key
      && mini.textContent.includes(vn.vital[0].label), miniDone.map((b) => b.getAttribute("data-arg")));
    const seeAll = mini && mini.querySelector(":scope > details.gm-vital-more");
    ok("one tap opens the full list with Later (n), closed until then", !!seeAll && !seeAll.open && /See all \(\d+\)/.test(seeAll.querySelector("summary").textContent)
      && !!seeAll.querySelector(".gm-vital details.gm-vital-later"));
    w.gmVitalOpen();
    const seeAll2 = d.querySelector("#sections details.gm-vital-more");
    ok("Vital IDs (from Health or Money) opens the full list in place", !!seeAll2 && seeAll2.open && seeAll2.querySelector("details.gm-vital-later").open);
    w.goTab("life");
    const firstKey = vn.vital[0].key, d0 = vn.done;
    d.querySelector("#sections .gm-vital-mini > .gm-vital-mini-row [data-gm='gmVitalDone']").click();
    const mini2 = d.querySelector("#sections .gm-vital-mini");
    ok("one tap on Done counts it and moves to the next item", w.gmVitalNow().done === d0 + 1 && mini2.textContent.includes((d0 + 1) + " of ")
      && mini2.querySelector(".gm-vital-mini-row [data-gm='gmVitalDone']").getAttribute("data-arg") !== firstKey);
    w.gmVitalDone(firstKey);
    const allDone = {}; w.gmVitalNow().items.filter((x) => x.kind === "todo").forEach((x) => { allDone[x.key] = "2026-12-01"; });
    w.localStorage.setItem("gm_vital", JSON.stringify(allDone)); w.goTab("life");
    const win = d.querySelector("#sections .gm-vital-mini");
    ok("everything done: one calm win line, no buttons", !!win && win.getAttribute("data-state") === "done" && /all \d+ done for the family/.test(win.textContent) && !win.querySelector("button, details"));
    w.localStorage.removeItem("gm_vital"); w.goTab("life");
    ok("Global mode: no compact card on the Life tab", !wg.document.querySelector("#sections .gm-vital-mini"));
    card = d.querySelector("#sections .gm-vital");
    const before = w.gmVitalNow().done, key = card.querySelector(".gm-vital-i [data-gm='gmVitalDone']").getAttribute("data-arg");
    card.querySelector(".gm-vital-i [data-gm='gmVitalDone']").click();
    const saved = JSON.parse(w.localStorage.getItem("gm_vital") || "{}");
    ok("one tap marks it done", w.gmVitalNow().done === before + 1 && /^\d{4}-\d{2}-\d{2}$/.test(saved[key]), JSON.stringify(saved));
    ok("only member|item keys and dates are kept, never a number", Object.keys(saved).every((k) => /^[a-z0-9: .'-]+\|[a-z0-9-]+$/i.test(k) && /^\d{4}-\d{2}-\d{2}$/.test(saved[k])));
    ok("no 12-digit run anywhere in the saved state", !/\d{10,}/.test(JSON.stringify(saved)));
    ok("the card has no input that could take an ID number", !d.querySelector("#sections .gm-vital input, #sections .gm-vital textarea"));
    w.gmVitalDone(key);
    ok("a second tap undoes it", w.gmVitalNow().done === before);
    w.gmVitalDone("bad key with <script>");
    ok("a malformed key is refused", !/script/.test(w.localStorage.getItem("gm_vital") || ""));
    // 6. one line on Health (ABHA) and on Money (the eIA and the cheap covers)
    w.goTab("cal");
    ok("Health shows one ABHA line", d.querySelectorAll("#sections .gm-vital-abha").length === 1 && /ABHA/.test(d.querySelector("#sections .gm-vital-abha").textContent));
    const mh = w.gmMoneyHealthHTML();
    ok("Money health carries the e-insurance account and the low-cost covers", /gm-vital-money/.test(mh) && /e-insurance account/.test(mh));
    ok("no undefined or NaN on the card", !/undefined|NaN/.test(card.textContent));
  } catch (x) { F++; e.push("threw: " + (x && x.stack || x)); }
  console.log("test348 vital IDs: " + P + " passed, " + F + " failed"); if (F) { e.forEach((x) => console.log("  " + x)); process.exit(1); } process.exit(0);
}, 1500);
