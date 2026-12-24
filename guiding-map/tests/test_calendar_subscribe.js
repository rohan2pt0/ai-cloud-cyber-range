// test_calendar_subscribe: beside the calendar download there is one Subscribe link (webcal), and the feed it points at
// is the same calendar as the download: the same permanent UIDs and SEQUENCE numbers, so nothing is ever doubled.
const fs = require("fs"), path = require("path");
const { JSDOM } = require("jsdom");
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log("FAIL " + m); } }
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/app/index.html",
  beforeParse(w) { w.scrollTo = () => {}; w.confirm = () => false; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline")); } });
setTimeout(() => {
  try {
    const w = dom.window, d = w.document;
    w.goTab("ops");
    const dl = d.querySelector('#sections [data-gm="gmCalendar"][data-arg="rhythm"]');
    ok(dl, "the download button is there");
    const sub = dl && dl.parentNode.querySelector('a[href^="webcal:"]');
    ok(sub, "a subscribe link sits beside the download");
    const href = sub ? sub.getAttribute("href") : "";
    ok(href === "webcal://hub.securax.localhost/app/calendar.ics", "it points at the feed next to the app, got " + href);

    const file = path.join(__dirname, "..", "calendar.ics");
    const feed = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
    ok(feed.startsWith("BEGIN:VCALENDAR\r\n"), "the feed starts with BEGIN:VCALENDAR");
    const download = w.gmCalendarICS("rhythm");
    const take = (s, re) => (s.match(re) || []).join("|");
    ok(take(feed, /UID:[^\r\n]+/g) === take(download, /UID:[^\r\n]+/g) && /UID:/.test(feed), "the same UIDs as the download");
    ok(take(feed, /(SEQUENCE|DTSTART|RRULE|STATUS):[^\r\n]+/g) === take(download, /(SEQUENCE|DTSTART|RRULE|STATUS):[^\r\n]+/g),
      "the same versions, dates and rules as the download");
  } catch (e) { fail++; console.log("FAIL " + e.stack); }
  console.log(pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1500);
