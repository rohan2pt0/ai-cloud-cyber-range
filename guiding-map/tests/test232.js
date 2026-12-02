// test232: Life OS one fact at a time (owner 2026-12-02: "he cannot see what to fill or recheck, and filling is too much
// friction"). Today carries one card: the heaviest missing-or-example fact, one input of the right type, Save writes it into
// the profile the way Edit profile does and moves to the next fact, Not now hides the card for three days, and a count line
// shows how many facts are done. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  try {
    w.curTab = "today"; w.renderAll();
    // with the worked example, the heaviest fact is asked first
    const f0 = w.gmNextFact();
    ok("the heaviest example fact is asked first", f0 && f0.key === "net" && f0.kind === "money", JSON.stringify(f0));
    const card = d.getElementById("gmFactCard");
    ok("Today shows one 'make this yours' card", !!card && /One thing to make this yours/.test(card.textContent));
    ok("the card names the fact and what it unlocks", card && /take-home/i.test(card.textContent) && /runway and budget/i.test(card.textContent), card && card.textContent.slice(0, 200));
    ok("the card shows how many facts are done", card && /Your data: 0 of \d+ done/.test(card.textContent), card && (card.textContent.match(/Your data:[^<]*/) || [""])[0]);
    const inp = d.getElementById("gmFactIn");
    ok("the input is the right type for money", inp && inp.getAttribute("type") === "number");
    // Save writes the profile the same way Edit profile does, stamps it, and the next fact shows
    inp.value = "90000"; inp.dispatchEvent(new w.Event("input", { bubbles: true }));
    d.getElementById("gmFactSave").click();
    ok("Save writes the fact into the profile", w.P.net === 90000, w.P.net);
    ok("Save stamps when it was updated", !!JSON.parse(w.localStorage.getItem("gm_fact_at") || "{}").net);
    const f1 = w.gmNextFact();
    ok("the next heaviest fact shows", f1 && f1.key === "exp", JSON.stringify(f1));
    const card2 = d.getElementById("gmFactCard");
    ok("the card moved to the next fact", card2 && /spend/i.test(card2.textContent) && /Your data: 1 of \d+ done/.test(card2.textContent), card2 && card2.textContent.slice(0, 200));
    // Not now hides it for three days
    d.getElementById("gmFactLater").click();
    ok("Not now hides the card", !d.getElementById("gmFactCard"));
    ok("Not now holds for three days", !!(w.gmFactSnoozed && w.gmFactSnoozed() === true));
  } catch (x) { F++; e.push("threw " + x.message); }
  console.log("test232 one fact at a time: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 1200);
