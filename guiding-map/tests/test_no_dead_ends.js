// No dead ends (first-time-user test, 2026-12-26): every "Add" with an empty box says what it needs, reminders start with what everyone has,
// and the build works from any folder. Fake data only.
const fs = require("fs"), path = require("path"), cp = require("child_process"), { JSDOM } = require("jsdom");
const root = path.join(__dirname, ".."), html = fs.readFileSync(path.join(root, "index.html"), "utf8");
let P = 0, F = 0;
const ok = (n, c, x) => { c ? P++ : (F++, console.log("  FAIL " + n + (x !== undefined ? "  got " + x : ""))); };
const d = new JSDOM(html, { url: "https://x.example/", runScripts: "dangerously", pretendToBeVisual: true, beforeParse(w) {
  w.innerWidth = 390; w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }); w.scrollTo = () => {};
  const s = (k, v) => w.localStorage.setItem(k, JSON.stringify(v));
  s("sovP", { name: "Fake", dob: "1988-05-10", country: "India", cur: "INR", gross: 120000, net: 100000, exp: 60000, sav: 400000, nw: 1000000, earners: 1, mine: { health: 1000000 }, partner: {}, kids: [], loans: [], example: false });
  s("gm_mine_done", true); s("gm_quick_done", true); s("gm_simple", false);
} });
setTimeout(async () => {
  const w = d.window, D = w.document, said = []; w.gmToast = (t) => said.push(t); w.alert = (t) => said.push("ALERT " + t);
  w.goTab("money"); D.querySelectorAll("#sections details").forEach((x) => { x.open = true; });
  const n0 = (JSON.parse(w.localStorage.getItem("gm_fixed") || "[]")).length;
  w.gmFixedAdd(-1);
  ok("an empty bill says what it needs", /name first/.test(said.join()) && (JSON.parse(w.localStorage.getItem("gm_fixed") || "[]")).length === n0, said.join());
  ok("and the cursor is there", !D.getElementById("gmFxOwn") || D.activeElement.id === "gmFxOwn", D.activeElement.id);
  said.length = 0; w.gmMemberAddFromForm();
  ok("an empty member says what it needs", /name first/.test(said.join()), said.join());
  D.activeElement.blur();   // a tap elsewhere leaves the box; the page never redraws under a cursor
  w.goTab("ops"); // the folded parts are drawn when a person opens them, one level at a time
  for (let i = 0; i < 4; i++) { D.querySelectorAll("#sections .section.active details:not([open])").forEach((x) => { if (/engineers|computer or a server/.test((x.querySelector("summary") || {}).textContent || "")) return; x.open = true; x.dispatchEvent(new w.Event("toggle")); }); await new Promise((r) => setTimeout(r, 300)); }
  const s = D.querySelector("#sections .section.active"), b = [...s.querySelectorAll("button")].find((x) => /Remind me from my calendar/.test(x.textContent));
  ok("reminders start with the phone's own calendar", !!b && b.getAttribute("data-gm") === "gmCalendar", s.innerHTML.length + " " + /Nudges/.test(s.innerHTML));
  const eng = [...s.querySelectorAll("details")].find((x) => /computer or a server/.test((x.querySelector(":scope > summary") || {}).textContent || ""));
  ok("a terminal and an address to paste wait one tap away", !!eng && !eng.open && /ntfy/.test(eng.textContent) && !eng.contains(b));
  said.length = 0; w.gmPushOn("worker"); ok("no pop-up asks a person for a Worker URL", !/ALERT|Worker URL/.test(said.join()), said.join());
  const before = fs.readFileSync(path.join(root, "index.html"));
  const r = cp.spawnSync(process.execPath, [path.join(root, "build.js")], { cwd: require("os").tmpdir(), encoding: "utf8" });
  ok("the build works from any folder", r.status === 0, (r.stderr || "").slice(0, 200));
  ok("and builds the same page", before.equals(fs.readFileSync(path.join(root, "index.html"))));
  console.log("test_no_dead_ends: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 3500);
