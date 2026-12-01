// test216: the next thing, learned on this device. From past spends and notes, gmLikely ranks what a person is most likely
// to log again (recent, same hour, same weekday, repeated words) with no AI and nothing sent. In the + sheet, the top three
// sit above the tiles as one row of 44px chips: one tap logs the spend or saves the note; typing offers a past entry that
// starts with those words. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const when = (h, m) => new Date(2026, 10, 30, h, m).getTime();
const spend = (a, m, h, min) => ({ d: "2026-11-30", a: a, m: m, created: when(h, min) });
const seed = [spend(80, "auto", 7, 30), spend(80, "auto", 8, 0), spend(80, "auto", 8, 30), spend(250, "swiggy", 8, 10)];
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
    w.localStorage.setItem("gm_spend", JSON.stringify(seed)); w.localStorage.setItem("gm_inbox", "[]"); } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  const chips = () => d.querySelectorAll("#gmNoteChips .sx-chip");
  const spendStore = () => JSON.parse(w.localStorage.getItem("gm_spend") || "[]");
  try {
    // 1. gravity: three morning "80 auto" spends are the one thing not filtered by "seen twice", at 9 am
    const likely = w.gmLikely(new Date(2026, 10, 30, 9, 0));
    ok("at 9 am the first likely thing is ₹80 Auto", likely[0] && likely[0].label === "₹80 Auto", JSON.stringify(likely));
    ok("…a spend, so a tap can log it", likely[0] && likely[0].kind === "spend" && likely[0].text === "80 auto", likely[0] && likely[0].text);
    ok("…and a thing seen only once is not offered as likely", likely.length === 1, JSON.stringify(likely));
    // 2. the + sheet shows it as a chip above the tiles
    w.gmNoteSheet();
    const row = d.getElementById("gmNoteChips");
    ok("the likely row sits above the tiles", row && row.compareDocumentPosition(d.getElementById("gmNoteTiles")) & w.Node.DOCUMENT_POSITION_FOLLOWING);
    ok("one chip, the top likely thing", chips().length === 1 && /₹80 Auto/.test(chips()[0].textContent), row && row.textContent);
    ok("the chip is a finger-sized target and stays on one row", /\.sx-chip\{[^}]*min-height:44px/.test(d.getElementById("sxLux").textContent) && /\.sx-chips\{[^}]*display:flex/.test(d.getElementById("sxLux").textContent));
    // 3. one tap logs that spend, then closes
    chips()[0].click();
    const after = spendStore();
    ok("one tap logs one more ₹80 Auto spend", after.length === seed.length + 1 && after[0].a === 80 && after[0].m === "auto", JSON.stringify(after[0]));
    ok("…and the sheet closes", !d.getElementById("gmOverlay"));
    // 4. typing offers the best past entry starting with those words
    w.gmNoteSheet();
    const box = d.getElementById("gmNoteText");
    box.value = "sw"; box.dispatchEvent(new w.Event("input"));
    ok("typing sw offers Complete: ₹250 Swiggy", chips().length === 1 && chips()[0].textContent === "Complete: ₹250 Swiggy", d.getElementById("gmNoteChips").textContent);
    chips()[0].click();
    ok("the completion fills the box, so the Spend tile is ready", box.value === "250 swiggy" && /Log ₹250/.test(d.getElementById("gmNoteAsSpend").textContent), box.value);
    // 5. no history, nothing to offer
    w.localStorage.setItem("gm_spend", "[]"); w.localStorage.setItem("gm_inbox", "[]");
    w.gmNoteSheet();
    ok("with no history no chips show", chips().length === 0, d.getElementById("gmNoteChips").textContent);
    ok("…and gmLikely says nothing", w.gmLikely(new Date(2026, 10, 30, 9, 0)).length === 0);
  } catch (err) { F++; e.push("threw " + err.message); }
  console.log("test216 likely next: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 1500);