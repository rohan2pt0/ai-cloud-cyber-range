// test242: the monthly backup toast stays away from a new person's first visit (it covered "That's me — make it fit") and from the set-up sheet.
// Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const RealDate = Date;
function run(done, sheet) {
  return new Promise((res) => {
    const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
      beforeParse(w) {
        const fixed = new RealDate(2031, 4, 2, 10, 0, 0).getTime();
        class FakeDate extends RealDate { constructor(...a) { super(...(a.length ? a : [fixed])); } static now() { return fixed; } }
        w.Date = FakeDate; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
        if (done) w.localStorage.setItem("gm_mine_done", "true");
        w.addEventListener("load", () => { const o = w.gmToast; w.gmToast = function (m) { if (/Monthly ritual/.test(m)) w.__bk = true; return o && o.apply(this, arguments); }; });
        if (sheet) w.addEventListener("load", () => { const d = w.document.createElement("div"); d.id = "gmMineSheet"; w.document.body.appendChild(d); });
      } });
    const w = dom.window; 
    setTimeout(() => { const shown = !!w.__bk, seen = w.localStorage.getItem("gm_backup_seen"); w.close(); res({ seen, shown }); }, 4000);
  });
}
(async () => {
  const a = await run(false, false);
  ok("a fresh profile gets no backup toast", !a.shown);
  ok("a fresh profile does not mark the month seen", !a.seen, a.seen);
  const b = await run(true, false);
  ok("after set-up it shows once a month as before", b.shown);
  ok("and marks the month seen", JSON.parse(b.seen || '""') === "2031-5", b.seen);
  const c = await run(true, true);
  ok("never while the set-up sheet is open", !c.shown);
  console.log("test242 backup toast first visit: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
})();
