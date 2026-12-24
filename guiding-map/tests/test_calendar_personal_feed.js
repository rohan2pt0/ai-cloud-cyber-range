// test_calendar_personal_feed: the personal dates (renewals, the career plan) have their own feed on the person's estate,
// read only with an unguessable token made on the device. This runs the app (jsdom) against the REAL estate-sync service
// (needs python3 with apps/estate-sync/requirements.txt), so "refused without the token" is the server's own answer.
const fs = require("fs"), path = require("path"), net = require("net"), { spawn } = require("child_process");
const { JSDOM } = require("jsdom");
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log("FAIL " + m); } }

const root = path.join(__dirname, "..", "..");
const tmp = fs.mkdtempSync(path.join(__dirname, ".feed-tmp-"));
const ORIGIN = "https://hub.securax.localhost", DEVICE = "fake-device-token";
const iso = (d) => d.toISOString().slice(0, 10), plus = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
const career = { cfg: { noticeStart: plus(-10), noticeMonths: 3 }, done: {} };
const inbox = [{ id: "fakeRenew1", t: "Renew health insurance (fake-policy)", next: "Compare and renew it", kind: "issue", area: "Insurance", due: plus(20), from: "lifedocs" }];
const PERSONAL = ["UID:securax-gm-ib-fakeRenew1@local", "UID:securax-gm-car-offer-paper@local"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const freePort = () => new Promise((r) => { const s = net.createServer(); s.listen(0, "127.0.0.1", () => { const p = s.address().port; s.close(() => r(p)); }); });
async function until(f) { for (let i = 0; i < 150; i++) { const v = await f(); if (v) return v; await sleep(100); } return null; }

let server, dom, log = "";
async function main() {
  const port = await freePort(), base = "http://127.0.0.1:" + port;
  server = spawn("python3", ["-m", "uvicorn", "syncsvc.main:app", "--host", "127.0.0.1", "--port", String(port)], {
    cwd: path.join(root, "apps", "estate-sync"),
    env: Object.assign({}, process.env, { SYNC_TOKENS: DEVICE, SYNC_DB_PATH: path.join(tmp, "sync.db"), SYNC_PEERS: "", PYTHONDONTWRITEBYTECODE: "1" }) });
  server.stdout.on("data", (b) => { log += b; }); server.stderr.on("data", (b) => { log += b; });
  const up = await until(() => fetch(base + "/healthz").then((r) => r.ok, () => false));
  if (!up) { ok(false, "estate-sync did not start (pip install -r apps/estate-sync/requirements.txt): " + log.slice(-400)); return; }

  let copied = "", statePushes = "";
  dom = new JSDOM(fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: ORIGIN + "/index.html",
    beforeParse(w) {
      w.localStorage.setItem("gm_career", JSON.stringify(career));
      w.localStorage.setItem("gm_inbox", JSON.stringify(inbox));
      w.localStorage.setItem("gm_sync_cfg", JSON.stringify({ url: ORIGIN + "/sync", key: DEVICE, user: "fake-user" }));
      w.scrollTo = () => {}; w.confirm = () => true; w.alert = () => {};
      Object.defineProperty(w, "crypto", { configurable: true, value: require("crypto").webcrypto });
      Object.defineProperty(w.navigator, "clipboard", { configurable: true, value: { writeText: (t) => { copied = t; return Promise.resolve(); } } });
      w.fetch = (u, o) => {
        u = String(u);
        if (u.indexOf(ORIGIN + "/sync") !== 0) return Promise.reject(new Error("offline"));
        if (u.indexOf("/sync/state") > 0 && o && o.method === "PUT") statePushes += o.body;
        return fetch(base + u.slice(ORIGIN.length), o);
      };
    } });
  await sleep(1500);
  const w = dom.window, d = w.document;
  w.goTab("ops");
  const btn = d.querySelector('#sections [data-gm="gmPersonalFeed"]');
  ok(btn, "a paired device offers a private calendar link");
  if (!btn) return;
  btn.click();
  await until(() => copied);
  const m = /^webcal:\/\/hub\.securax\.localhost\/sync\/calendar\/([A-Za-z0-9_-]{43,})\.ics$/.exec(copied);
  ok(m, "the copied link carries a long random token, got " + copied);
  if (!m) return;
  const token = m[1];
  ok(String(w.localStorage.getItem("gm_private_cal_feed")).includes(token), "the token is kept on this device");
  ok(!w.location.href.includes(token) && !d.body.innerHTML.includes(token), "the token is never put in an address or a link on the page");

  const get = async (p) => { const r = await fetch(base + p); return { status: r.status, text: await r.text() }; };
  for (const p of ["/sync/calendar/.ics", "/sync/calendar/", "/sync/calendar/personal.ics", "/sync/calendar/" + "A".repeat(token.length) + ".ics"]) {
    const r = await get(p);
    ok([401, 404, 405].includes(r.status), "refused without the token: " + p + " answered " + r.status);
    ok(!r.text.includes("BEGIN:VCALENDAR"), "nothing is given away without the token: " + p);
  }
  let feed = await get("/sync/calendar/" + token + ".ics");
  ok(feed.status === 200 && feed.text.startsWith("BEGIN:VCALENDAR\r\n"), "the right token reads the feed, got " + feed.status);
  PERSONAL.forEach((uid) => ok(feed.text.includes(uid), "the personal feed has " + uid));

  const pub = fs.readFileSync(path.join(__dirname, "..", "calendar.ics"), "utf8");
  ok(PERSONAL.every((uid) => !pub.includes(uid)) && !/securax-gm-(ib|car)-/.test(pub) && !pub.includes("fake-policy"), "the public feed has no personal events");
  const anon = await fetch(base + "/sync/calendar?user=fake-user", { method: "PUT", body: JSON.stringify({ token, ics: "BEGIN:VCALENDAR\r\nEND:VCALENDAR\r\n" }) });
  ok(anon.status === 401, "writing a feed needs the device token, got " + anon.status);

  // a moved date reaches the subscriber under the same UID with a higher SEQUENCE
  const seq = (ics) => +(((ics.split("BEGIN:VEVENT").find((b) => b.includes(PERSONAL[0])) || "").match(/SEQUENCE:(\d+)/) || [])[1] || 0);
  const before = seq(feed.text);
  w.localStorage.setItem("gm_inbox", JSON.stringify([Object.assign({}, inbox[0], { due: plus(25) })]));
  w.gmPush();   // the next sync (a real browser does it on save; jsdom does not run that hook)
  feed = await until(async () => { const r = await get("/sync/calendar/" + token + ".ics"); return seq(r.text) > before ? r : null; });
  ok(before === 1 && feed && seq(feed.text) === 2, "a moved date reaches the feed with the next sync, SEQUENCE 1 then 2");
  ok(statePushes.length > 0 && !statePushes.includes(token), "the token never travels with the synced data");

  // turning it off removes the feed from the estate
  w.goTab("ops");
  const off = d.querySelector('#sections [data-gm="gmPersonalFeedOff"]');
  ok(off, "the link can be turned off");
  if (off) off.click();
  const gone = await until(async () => (await get("/sync/calendar/" + token + ".ics")).status === 404);
  ok(gone && !w.localStorage.getItem("gm_private_cal_feed"), "after turning it off the old link is refused and the token is forgotten");
  ok(log.includes("/sync/calendar/") && !log.includes(token), "the service's own log never holds the token");
}
main().catch((e) => ok(false, e.stack)).then(() => {
  if (dom) dom.window.close();
  if (server) server.kill();
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
});
