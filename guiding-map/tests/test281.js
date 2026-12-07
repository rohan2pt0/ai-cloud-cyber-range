// test281: Govern marks reach the machine (queue govern-on-device, threat model govern-on-device). govern.html keeps when each
// mark was made, and "Send to my estate" PUTs one key (securax-govern-sync-v1: ids, states and times only) through the pairing
// the Life OS already holds on this address (gm_sync_cfg): the device token, or the sign-in cookie with no token at all.
// Not paired: nothing is sent, the button is hidden and the page says plainly that the marks stay on this phone.
// Real page, fake host, fake fetch: no network.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const HTML = fs.readFileSync(path.join(__dirname, "..", "govern.html"), "utf8");
const KEY = "securax-govern-sync-v1";

function page(cfg, reply) {
  const calls = [];
  const dom = new JSDOM(HTML, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://estate.example.test/app/govern.html",
    beforeParse(w) {
      w.scrollTo = () => {};
      if (cfg) w.localStorage.setItem("gm_sync_cfg", JSON.stringify(cfg));
      w.fetch = (url, opt) => { calls.push({ url, opt }); return reply(); };
    } });
  return { dom, w: dom.window, d: dom.window.document, calls };
}
const tick = (ms) => new Promise(r => setTimeout(r, ms || 0));
function markFirst(d, state) {
  d.querySelector("#areas .tile").click();
  d.querySelector('#caps .cap .mark[data-state="' + state + '"]').click();
  return d.querySelector("#caps .cap").getAttribute("data-id");
}

(async () => {
  try {
    // 1. Guest, no machine: unchanged, nothing sent, and said plainly.
    {
      const { w, d, calls } = page(null, () => Promise.reject(new Error("no")));
      await tick(10);
      ok("not paired: the send button is hidden", d.getElementById("estSend").hidden === true);
      const msg = d.getElementById("estMsg").textContent;
      ok("not paired: says the marks stay on this phone", /stay on this phone/i.test(msg), msg);
      ok("not paired: one link to pair in the Life OS", !!d.querySelector('#estMsg a[href="index.html"]'));
      const id = markFirst(d, "done");
      ok("a mark keeps its time", +JSON.parse(w.localStorage.getItem("securax-govern-at-v1"))[id] > 0);
      ok("a mark still saves on the device as before", JSON.parse(w.localStorage.getItem("securax-govern-v1"))[id] === "done");
      await tick(3200);
      ok("not paired: nothing is ever sent", calls.length === 0, calls.length);
    }
    // 2. Paired by device token: one tap sends one key, ids, states and times only.
    {
      const { w, d, calls } = page({ url: "https://estate.example.test/sync", user: "me", key: "fake-token-for-test" },
        () => Promise.resolve({ ok: true, status: 200 }));
      await tick(10);
      ok("paired: the send button shows", d.getElementById("estSend").hidden === false);
      const id = markFirst(d, "partial");
      d.getElementById("estSend").click();
      await tick(20);
      const c = calls[0] || { opt: {} };
      ok("paired: one PUT to the estate's own sync state", calls.length === 1 && c.opt.method === "PUT" && c.url === "https://estate.example.test/sync/state?user=me", calls.length + " " + c.url);
      ok("paired by token: sent as a bearer token", (c.opt.headers || {}).Authorization === "Bearer fake-token-for-test");
      const b = JSON.parse(c.opt.body || "{}");
      ok("only the one Govern key is sent", Object.keys(b.payload || {}).join() === KEY && Object.keys(b.meta || {}).join() === KEY, Object.keys(b.payload || {}).join());
      ok("its time is a number", typeof b.meta[KEY] === "number" && b.meta[KEY] > 0);
      const v = JSON.parse(b.payload[KEY]);
      ok("versioned shape", v.v === 1 && typeof v.marks === "object");
      ok("the mark is there with its state and time", v.marks[id] && v.marks[id].state === "partial" && v.marks[id].at > 0, JSON.stringify(v.marks[id]));
      ok("ids, states and times only: no notes, no names", Object.values(v.marks).every(m => Object.keys(m).sort().join() === "at,state"));
      const msg = d.getElementById("estMsg").textContent;
      ok("says what happened and the rule", /Sent 1 mark/.test(msg) && /later mark wins/i.test(msg), msg);
      ok("the button is ready again", d.getElementById("estSend").disabled === false);
      await tick(3200);
      ok("a mark made while paired is also sent by itself once", calls.length === 2, calls.length);
      void w;
    }
    // 3. Paired by sign-in (one door): no token at all.
    {
      const { d, calls } = page({ url: "https://estate.example.test/sync", user: "me", access: true }, () => Promise.resolve({ ok: true, status: 200 }));
      await tick(10);
      markFirst(d, "done");
      d.getElementById("estSend").click();
      await tick(20);
      const h = (calls[0] || { opt: {} }).opt.headers || {};
      ok("paired by sign-in: no Authorization header, the cookie goes with it", calls.length === 1 && !("Authorization" in h) && calls[0].opt.credentials === "same-origin");
    }
    // 3b. Nothing marked: nothing is sent, and it says how to start.
    {
      const { d, calls } = page({ url: "https://estate.example.test/sync", user: "me", key: "k" }, () => Promise.resolve({ ok: true, status: 200 }));
      await tick(10);
      d.getElementById("estSend").click();
      await tick(20);
      ok("nothing marked: nothing is sent", calls.length === 0, calls.length);
      ok("nothing marked: says how to start", /Nothing is marked yet/.test(d.getElementById("estMsg").textContent));
    }
    // 4. Fails well: away, refused.
    {
      const { d } = page({ url: "https://estate.example.test/sync", user: "me", key: "k" }, () => Promise.reject(new Error("offline")));
      await tick(10);
      markFirst(d, "done");
      d.getElementById("estSend").click();
      await tick(20);
      const msg = d.getElementById("estMsg").textContent;
      ok("away: says the estate did not answer and the marks are safe", /did not answer/i.test(msg) && /safe on this phone/i.test(msg), msg);
      ok("away: the button is ready again", d.getElementById("estSend").disabled === false);
    }
    {
      const { d } = page({ url: "https://estate.example.test/sync", user: "me", key: "k" }, () => Promise.resolve({ ok: false, status: 401 }));
      await tick(10);
      markFirst(d, "done");
      d.getElementById("estSend").click();
      await tick(20);
      ok("refused: says to pair again, with the one link", /did not accept/i.test(d.getElementById("estMsg").textContent) && !!d.querySelector('#estMsg a[href="index.html"]'));
    }
  } catch (x) { F++; e.push("threw: " + (x && x.stack || x)); }
  console.log("test281 (Govern marks to the machine): " + P + " passed, " + F + " failed");
  if (F) { e.forEach(x => console.log("  FAIL " + x)); process.exit(1); }
  process.exit(0);
})();
