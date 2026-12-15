// test317: calendar times in the person's own time zone (owner 2026-12-10: Today showed 00:45 HIIT, 01:15 Shower... for
// events at 06:15 and 06:45 in India, 5 h 30 min early). Microsoft Graph's calendarView answers in UTC
// ({dateTime: "...T00:45:00.0000000", timeZone: "UTC"}); the time used to be cut out of that string. Run under
// TZ=Asia/Kolkata (package.json does): the pull keeps the instant, and Today draws it with the device's local clock.
// Fake events and a fake sign-in only; fetch is mocked, nothing leaves the machine.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const tzOk = new Date(Date.UTC(2026, 11, 10, 0, 45)).getHours() === 6;   // 00:45 UTC is 06:15 in India
ok("the test runs in India's time zone (TZ=Asia/Kolkata)", tzOk, Intl.DateTimeFormat().resolvedOptions().timeZone);
// two fake events later today, given the way Graph gives them: in UTC, seven-digit fractions, no Z
const base = new Date(); base.setHours(0, 0, 0, 0);
const at = (h, m) => new Date(base.getTime() + (h * 60 + m) * 60000);
const later = new Date(Math.max(Date.now() + 3600e3, at(6, 15).getTime()));   // in the future, so it is "next up"
later.setSeconds(0, 0);
const utcStr = (d) => d.toISOString().slice(0, 19) + ".0000000";
const pad = (n) => ("0" + n).slice(-2), clock = (d) => pad(d.getHours()) + ":" + pad(d.getMinutes());
const value = [
  { subject: "Fake workout", isAllDay: false, start: { dateTime: utcStr(later), timeZone: "UTC" }, end: { dateTime: utcStr(new Date(later.getTime() + 1800e3)), timeZone: "UTC" } },
  { subject: "Fake holiday", isAllDay: true, start: { dateTime: utcStr(base), timeZone: "UTC" }, end: { dateTime: utcStr(new Date(base.getTime() + 864e5)), timeZone: "UTC" } }
];
const calls = [];
const dom = new JSDOM(fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    const set = (k, v) => w.localStorage.setItem(k, JSON.stringify(v));
    set("sovP", { name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000, nw: 2500000, kids: [], loans: [], ret: 50, tsav: 20, example: false });
    set("gm_mine_done", true); set("gm_quick_done", true);
    set("gm_ms_cfg", { id: "fake-client-id" });
    set("gm_ms_tok", { access_token: "fake-token", refresh_token: "fake-refresh", expires_at: Date.now() + 864e5 });
    // a cache from before the fix: the UTC clock, no instant; the app reads the calendar again because of it
    set("gm_ms_cache", { at: Date.now(), events: [{ s: "Fake old event", t: "00:45" }], tasks: [] });
    w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = (url) => { calls.push(String(url));
      const body = /calendarview/i.test(url) ? { value: value } : { value: [] };
      return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body), text: () => Promise.resolve(JSON.stringify(body)) }); };
  } });
setTimeout(() => {
  const w = dom.window, d = w.document;
  // 1. the one place that reads an event: UTC in, local clock out
  const ev = w.gmMsEvent({ subject: "Fake standup", isAllDay: false, start: { dateTime: "2026-12-10T00:45:00.0000000", timeZone: "UTC" }, end: { dateTime: "2026-12-10T01:15:00.0000000", timeZone: "UTC" } });
  ok("00:45 UTC reads as 06:15 in India", ev.t === "06:15", ev.t);
  ok("…and keeps the instant, so a trip abroad draws it right", ev.ms === Date.UTC(2026, 11, 10, 0, 45) && w.gmMsClock(ev) === "06:15", ev.ms);
  ok("an event already carrying an offset is read as given", w.gmMsEvent({ subject: "x", start: { dateTime: "2026-12-10T06:15:00+05:30", timeZone: "India Standard Time" } }).t === "06:15");
  ok("an all-day event says so", w.gmMsEvent({ subject: "x", isAllDay: true, start: { dateTime: "2026-12-10T00:00:00.0000000", timeZone: "UTC" } }).t === "all day");
  // 2. the stale cache (UTC clock, no instant) made the app read the calendar again on open
  ok("a cache from before the fix is read again on open", calls.some((u) => /calendarview/i.test(u)), calls.join(" "));
  const run = (w.gmMsPull ? w.gmMsPull() : Promise.resolve());
  run.then(() => {
    const c = JSON.parse(w.localStorage.getItem("gm_ms_cache"));
    const wk = c.events.find((x) => x.s === "Fake workout");
    ok("the pull stores the local clock and the instant", !!wk && wk.t === clock(later) && wk.ms === later.getTime(), JSON.stringify(wk));
    ok("…and the old UTC clock is gone", !c.events.some((x) => x.s === "Fake old event"));
    // 3. Today's Next up draws the local time
    w.goTab("today"); w.renderAll();
    const cal = d.querySelector("#sections .gm-t2-cal");
    const rows = cal ? [...cal.querySelectorAll(".gm-t2-ev")].map((x) => x.textContent) : [];
    ok("Next up shows the workout at its local time", rows.some((t) => t.indexOf(clock(later)) === 0 && /Fake workout/.test(t)), rows.join(" | "));
    ok("…never the UTC clock", !rows.some((t) => t.indexOf(clock(new Date(later.getTime() - 330 * 60000))) === 0), rows.join(" | "));
    ok("the all-day event is in Next up too", rows.some((t) => /all day/.test(t) && /Fake holiday/.test(t)), rows.join(" | "));
    // 4. the full calendar under See all reads the same clock
    const all = cal && cal.querySelector("details");
    ok("See all lists the same local time", !!all && all.textContent.indexOf(clock(later)) >= 0, all && all.textContent.slice(0, 120));
    console.log("test317 calendar in local time: " + P + " passed, " + F + " failed"); if (F) { e.forEach((x) => console.log("  " + x)); process.exit(1); } process.exit(0);
  }).catch((x) => { console.log("test317 error", x && x.message); process.exit(1); });
}, 1500);
