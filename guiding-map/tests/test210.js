// test210: "Is this still worth doing?" so Notes never becomes a graveyard (queue still-worth-it, owner 2026-12-01).
// An open Inbox item older than three weeks, not kept since, asks one quiet line on Today: keep it or let it go. Keep
// resets the clock (asks again in three weeks); Let go drops it, restorable under "Let go (n)" on Notes for 30 days. No line when
// none wait. jsdom; fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const DAY = 864e5, now = Date.now();
const inbox = [
  { id: "fakeOldA", t: "Fake old note A", kind: "note", done: "", created: now - 30 * DAY },
  { id: "fakeOldB", t: "Fake old note B", kind: "note", done: "", created: now - 25 * DAY },
  { id: "fakeNewC", t: "Fake new note C", kind: "note", done: "", created: now - 1 * DAY }
];
const dom = new JSDOM(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("gm_inbox", JSON.stringify(inbox));
    w.localStorage.setItem("gm_intro_seen", "true");
    w.matchMedia = (q) => ({ matches: false, media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  const sec = () => d.getElementById("sections");
  const text = () => (sec().textContent || "").replace(/\s+/g, " ");
  const lineBtn = () => [...sec().querySelectorAll("button")].find(b => /gmStillWorthOpen/.test((b.getAttribute("data-onclick") || "") + (b.getAttribute("data-gm") || "")));
  const overlayBtn = (fn, id) => [...((d.getElementById("gmOverlay") || { querySelectorAll: () => [] }).querySelectorAll("button"))]
    .find(b => new RegExp(fn + "\\('" + id + "'\\)").test(b.getAttribute("data-onclick") || "") || (b.getAttribute("data-gm") === fn && b.getAttribute("data-arg") === id));
  try {
    w.goTab("today");
    ok("Today shows the quiet line for the two old notes", /2 notes waiting over 3 weeks · Keep or let go/.test(text()), text().slice(0, 220));
    ok("the new note is not counted", !/3 notes waiting/.test(text()));
    ok("the line is quiet, never a primary", !!lineBtn() && !/btn-p|primary/.test(lineBtn().className));
    lineBtn().click();
    const ov = d.getElementById("gmOverlay");
    ok("the line opens a sheet listing them", !!ov && /Fake old note A/.test(ov.textContent) && /Fake old note B/.test(ov.textContent), ov && ov.textContent);
    ok("each item has Keep and Let go", !!overlayBtn("gmStillWorthKeep", "fakeOldA") && !!overlayBtn("gmStillWorthDrop", "fakeOldA"));
    ok("the buttons are at least 44 px tall", /min-height:\s*44px/.test(overlayBtn("gmStillWorthKeep", "fakeOldA").getAttribute("style") || ""));
    overlayBtn("gmStillWorthKeep", "fakeOldA").click();
    ok("Keep hides one; the line now says one note waiting", /1 note waiting over 3 weeks/.test(text()) && !/2 notes waiting/.test(text()), text().slice(0, 220));
    ok("the sheet stays open while one still waits", !!overlayBtn("gmStillWorthDrop", "fakeOldB"));
    overlayBtn("gmStillWorthDrop", "fakeOldB").click();
    ok("Let go hides the line when none wait", !/waiting over 3 weeks/.test(text()), text().slice(0, 220));
    ok("Today has no Let go fold (it lives under Notes)", ![...sec().querySelectorAll("details summary")].some(x => /^Let go \(/.test(x.textContent || "")));
    w.goTab("inbox");
    const fold = [...sec().querySelectorAll("details")].find(x => /^Let go \(\d+\)/.test((x.querySelector("summary") || {}).textContent || ""));
    ok("the let-go item is listed under Let go", !!fold && /Let go \(1\)/.test(fold.querySelector("summary").textContent) && /Fake old note B/.test(fold.textContent), fold && fold.textContent);
    const back = fold && [...fold.querySelectorAll("button")].find(b => /gmStillWorthRestore/.test((b.getAttribute("data-onclick") || "") + (b.getAttribute("data-gm") || "")));
    ok("it can be brought back", !!back);
    if (back) back.click();
    w.goTab("today");
    ok("bringing it back makes it wait again", /1 note waiting over 3 weeks/.test(text()), text().slice(0, 220));
    console.log("test210 still worth it: " + P + " passed, " + F + " failed"); if (F) e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
  } catch (err) { console.log("test210 threw " + err.message); e.forEach(x => console.log("  " + x)); process.exit(1); }
}, 2000);
