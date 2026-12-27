// test231: the Menu places things by how often they are needed (owner 2026-12-02), and a pop-up can lead to another
// page. A backup takes the first tile only when one is due (never saved, or 30+ days); otherwise Find takes the tile
// and the backup is a quiet row that says when the last copy was saved. The monthly reminder skips a month that
// already has a recent copy. All apps leaves for hub.html without the Back step that cancelled the trip.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const ops = fs.readFileSync(path.join(__dirname, "..", "ops.js"), "utf8");
function boot(pre) {
  return new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) { w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline")); w.localStorage.setItem("gm_mine_done", "true"); pre(w); } });
}
// The app saves and reads gm_last_export as the person's local calendar day (ymd / gmDaysSince), so the test does too:
// a UTC date (toISOString) is a day off whenever the local date and the UTC date differ.
const day = n => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const never = boot(() => {}), recent = boot(w => w.localStorage.setItem("gm_last_export", JSON.stringify(day(3)))), old = boot(w => w.localStorage.setItem("gm_last_export", JSON.stringify(day(40))));
setTimeout(() => {
  try {
    const tiles = d => [...d.querySelectorAll("#gmOverlay .sx-tile")].map(x => x.textContent);
    const rows = d => [...d.querySelectorAll("#gmOverlay .sx-row b")].map(x => x.textContent);
    never.window.gmMenu(); recent.window.gmMenu(); old.window.gmMenu();
    ok("never saved: the backup is the first tile", /Back up/.test(tiles(never.window.document)[0]) && /never saved/.test(tiles(never.window.document)[0]), tiles(never.window.document).join("|"));
    ok("40 days: the backup is due again", /Back up/.test(tiles(old.window.document)[0]) && /40 days/.test(tiles(old.window.document)[0]));
    ok("saved 3 days ago: Find takes the tile", /Find/.test(tiles(recent.window.document)[0]), tiles(recent.window.document).join("|"));
    ok("saved 3 days ago: the backup is a quiet row that says when", rows(recent.window.document).includes("Save a copy") && /3 days ago/.test(recent.window.document.getElementById("gmOverlay").textContent));
    ok("a due backup has no second row", !rows(never.window.document).includes("Save a copy"));
    ok("All apps uses gmGo", (/onclick="gmGo\(\\'hub\.html\\'\)"/.test(ops) || /data-gm="gmGo" data-arg="hub\.html"/.test(ops)));
    ok("gmGo stops the closing Back step", /window\.gmGo = function \(url\) \{ _ovBack = true; ovClose\(\); location\.href = url; \}/.test(ops));
    // The Theatre (owner 2026-12-27: "I can't access theatre"): one tap from the Menu once this device knows a machine, and never before.
    const w = recent.window, list = v => { w.localStorage.setItem("securax-door-v1", v); return w.gmTheatre(); };
    ok("no machine, no Theatre row", !rows(w.document).includes("Theatre") && w.gmTheatre() === "");
    ok("a machine this device was told about opens its Theatre", list('[{"url":"https://hub.example.com/"},{"url":"https://box-1.tail0000.ts.net/"}]') === "https://box-1.tail0000.ts.net/watch/");
    ok("a wrong or outside address never does", list('[{"url":"https://box.tail0000.ts.net.evil.example/"},{"url":"javascript:alert(1)"},{"url":"http://a.b.ts.net/"},null]') === "" && list("not json") === "" && list("{}") === "");
    list('[{"url":"https://box-1.tail0000.ts.net/"}]'); w.gmMenu(); ok("then the Menu has it", rows(w.document).includes("Theatre"));
    const door = fs.readFileSync(path.join(__dirname, "../command/door.js"), "utf8"), page = fs.readFileSync(path.join(__dirname, "../command/index.html"), "utf8");
    ok("the Command Center page has it too", /"go-theatre", p\.theatre/.test(door) && /id="go-theatre"/.test(page));
    ok("the reminder skips a month with a recent copy", /!bkRecent && !inRecovery\(\)/.test(ops));
  } catch (x) { F++; e.push("threw " + x.message); }
  console.log("test231 menu by need: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 1800);
