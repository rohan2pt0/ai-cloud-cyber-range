// test_calendar_link_off: "Turn the private link off" wins over a sync that is still sending the dates. Before, the slow send
// landed after the removal and the old link worked again while the app said it was off. The estate here is a small fake whose sends are slow.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log("FAIL " + m); } }
const ORIGIN = "https://hub.securax.localhost", TOKEN = "fake".repeat(12), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f) => { for (let i = 0; i < 100; i++) { if (f()) return true; await sleep(50); } return false; };

(async () => {
  const kept = new Set([TOKEN]); let sends = 0, removals = 0, slow = 0, down = false;
  const answer = (o) => ({ ok: o, status: o ? 200 : 503, json: async () => ({}) });
  const dom = new JSDOM(fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), { runScripts: "dangerously", pretendToBeVisual: true, url: ORIGIN + "/index.html",
    beforeParse(w) {
      w.localStorage.setItem("gm_sync_cfg", JSON.stringify({ url: ORIGIN + "/sync", key: "fake-device-token", user: "fake-user" }));
      w.localStorage.setItem("gm_private_cal_feed", JSON.stringify(TOKEN));
      w.scrollTo = () => {}; w.confirm = () => true; w.alert = () => {};
      w.fetch = async (u, o) => {
        if (String(u).indexOf(ORIGIN + "/sync/calendar") !== 0) throw new Error("offline");
        if (o.method === "DELETE") { removals++; await sleep(20); if (down) return answer(false); kept.clear(); return answer(true); }
        sends++; const t = JSON.parse(o.body).token; await sleep(slow); kept.add(t); return answer(true);
      };
    } });
  await sleep(1200);
  const w = dom.window, d = w.document, has = (k) => !!w.localStorage.getItem(k);
  const offButton = () => d.querySelector('#sections [data-gm="gmPersonalFeedOff"]');
  w.goTab("ops");

  // the estate does not answer: the link is still on, and the app says so
  down = true; offButton().click();
  await until(() => removals === 1); await sleep(100);
  ok(has("gm_private_cal_feed") && !has("gm_private_cal_feed_off") && kept.has(TOKEN), "a removal the estate refused leaves the link on, and known");
  down = false; w.goTab("today"); w.goTab("ops");
  ok(offButton(), "it can be tried again");

  // a send is on its way when the person turns the link off
  slow = 400; const n = sends; w.gmPersonalFeedPublish(); await until(() => sends > n);
  offButton().click();
  ok(!has("gm_private_cal_feed"), "nothing can publish from the moment of the tap");
  w.gmPersonalFeedPublish();                    // another sync comes along
  await until(() => removals === 2); await sleep(700);
  ok(kept.size === 0, "the old link stays off after the slow send has landed");
  ok(sends === n + 1, "no send follows the tap, got " + (sends - n - 1));
  ok(!has("gm_private_cal_feed") && !has("gm_private_cal_feed_off"), "the token is forgotten");

  // the app was closed in the middle of turning it off: the button is still there to finish it
  w.localStorage.setItem("gm_private_cal_feed_off", JSON.stringify(TOKEN)); kept.add(TOKEN);
  w.goTab("today"); w.goTab("ops");
  ok(offButton(), "an unfinished removal can be finished");
  if (offButton()) offButton().click();
  await until(() => removals === 3); await sleep(100);
  ok(kept.size === 0 && !has("gm_private_cal_feed_off"), "and then the link is gone");
  console.log("test_calendar_link_off: " + pass + " passed, " + fail + " failed");
  dom.window.close(); process.exit(fail ? 1 : 0);
})().catch((e) => { console.log("FAIL " + e.stack); process.exit(1); });
