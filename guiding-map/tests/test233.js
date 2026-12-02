// test233: Life OS one fact at a time, slice 2 (owner 2026-12-02). A changing fact older than its rhythm is asked
// "Still X?" with Yes, still right (stamps it fresh and moves on) and Update (shows the one input); "Fill the rest now"
// walks the remaining facts one per step in a sheet (label, what it unlocks, one input, Next or Skip, a step count,
// Done at the end); and Edit profile shows "updated N days ago" next to each fact's field. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
function ymd(off) { const x = new Date(); x.setDate(x.getDate() - (off || 0)); return x.getFullYear() + "-" + ("0" + (x.getMonth() + 1)).slice(-2) + "-" + ("0" + x.getDate()).slice(-2); }
setTimeout(() => {
  const w = dom.window, d = w.document;
  try {
    // ---- 1. a fact older than its rhythm asks "Still Rs X?", and Yes stamps it fresh
    w.P.example = false;
    w.P.net = 90000; w.P.exp = 60000; w.P.sav = 35000; w.P.nw = 1500000;
    w.localStorage.setItem("gm_fact_at", JSON.stringify({ net: ymd(40), exp: ymd(1), sav: ymd(1), nw: ymd(1), loans: ymd(1), dob: ymd(1), ret: ymd(1), pname: ymd(1) }));
    const f0 = w.gmNextFact();
    ok("a changing fact older than its rhythm is the one asked", f0 && f0.key === "net" && !!f0.changes, JSON.stringify(f0));
    w.curTab = "today"; w.renderAll();
    const card = d.getElementById("gmFactCard");
    ok("the stale card asks Still ...?", card && /Still/.test(card.textContent) && /90,000/.test(card.textContent), card && card.textContent.slice(0, 160));
    ok("the stale card offers Yes, still right and Update", card && /Yes, still right/.test(card.textContent) && /Update/.test(card.textContent), card && card.textContent.slice(0, 200));
    d.getElementById("gmFactYes").click();
    ok("Yes stamps the fact fresh", JSON.parse(w.localStorage.getItem("gm_fact_at")).net === ymd(0));
    ok("Yes moves on to the next thing (the fact leaves Today)", !d.getElementById("gmFactCard"), d.getElementById("gmFactCard") && d.getElementById("gmFactCard").getAttribute("data-fact"));
    // 3. the stamp is shown next to the field in Edit profile
    w.editProfile();
    const age = d.getElementById("gmAge_net");
    ok("Edit profile shows when the fact was last confirmed", age && /updated/.test(age.textContent), age && age.textContent);
    // ---- 2. "Fill the rest now" walks the remaining facts one per step, saves each, and ends with Done
    w.P.example = false;
    ["net", "exp", "sav", "nw", "dob", "ret", "pname"].forEach((k) => { w.P[k] = ""; });
    w.P.net = 0; w.P.exp = 0; w.P.sav = 0; w.P.nw = 0; w.P.ret = 0; w.P.loans = [];
    w.localStorage.setItem("gm_fact_at", "{}");
    w.curTab = "today"; w.renderAll();
    const c3 = d.getElementById("gmFactCard");
    ok("the card offers Fill the rest now", c3 && /Fill the rest now/.test(c3.textContent), c3 && c3.textContent.slice(0, 200));
    [...c3.querySelectorAll("button")].find(b => /Fill the rest now/.test(b.textContent)).click();
    const sheet = d.getElementById("gmOverlay");
    ok("Fill the rest opens a sheet with a step count", sheet && /1 of 8/.test(sheet.textContent), sheet && sheet.textContent.slice(0, 120));
    let steps = 0;
    while (d.getElementById("gmWalkIn") && steps < 20) {
      d.getElementById("gmWalkIn").value = String(1000 + steps);
      d.getElementById("gmWalkNext").click();
      steps++;
    }
    ok("the walk asks each remaining fact in turn", steps === 8, steps);
    const sheet2 = d.getElementById("gmOverlay");
    ok("the walk ends with Done", sheet2 && /Done/.test(sheet2.textContent), sheet2 && sheet2.textContent.slice(0, 120));
    ok("the walk saves each step", w.P.net === 1000 && w.P.exp === 1001, w.P.net + "," + w.P.exp);
    // 4. saving the profile stamps a real fact fresh but never claims an example one
    w.P.example = false; w.P.net = 90000; w.P.exp = 60000; w.localStorage.setItem("gm_fact_at", "{}");
    w.gmMarkExample(["net"]); w.gmFactStampAll();
    const at2 = JSON.parse(w.localStorage.getItem("gm_fact_at") || "{}");
    ok("saving the profile stamps a real fact", at2.exp === ymd(0), JSON.stringify(at2));
    ok("saving the profile never claims an example fact", !at2.net, JSON.stringify(at2));
    w.gmClearExample("net");
  } catch (x) { F++; e.push("threw " + x.message); }
  console.log("test233 one fact at a time, slice 2: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 1200);
