// test285: Govern marks travel both ways through the pairing the Life OS already holds (queue govern-on-device, threat
// model govern-on-device). govern.html keeps when each mark was made; "Send to my estate" PUTs one key
// (securax-govern-sync-v1: ids, states and times only) and opening the page GETs the same key and merges what the
// machine marked (later mark wins, an exact tie keeps the machine's mark). Not paired: nothing is sent or fetched, the
// button is hidden and the page says plainly that the marks stay on this phone. Real page, fake host, fake fetch: no network.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const HTML = fs.readFileSync(path.join(__dirname, "..", "govern.html"), "utf8");
const KEY = "securax-govern-sync-v1";

const CAT = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "..", "governance", "govern.json"), "utf8"));
const A = CAT.capabilities[0].id, B = CAT.capabilities[1].id, C = CAT.capabilities[2].id;
function page(cfg, reply, getReply, pre) {
  const calls = [];
  const dom = new JSDOM(HTML, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://estate.example.test/app/govern.html",
    beforeParse(w) {
      w.scrollTo = () => {};
      if (cfg) w.localStorage.setItem("gm_sync_cfg", JSON.stringify(cfg));
      if (pre) pre(w);
      w.fetch = (url, opt) => {
        calls.push({ url, opt });
        if (opt && opt.method === "GET" && !getReply) return Promise.resolve({ ok: false, status: 404 });
        return (opt && opt.method === "GET" ? getReply : reply)();
      };
    } });
  return { dom, w: dom.window, d: dom.window.document, calls };
}
const puts = (calls) => calls.filter(c => c.opt && c.opt.method === "PUT");
const gets = (calls) => calls.filter(c => c.opt && c.opt.method === "GET");
function stateResponse(marks, version) {
  const payload = {}; payload[KEY] = JSON.stringify({ v: 1, marks: marks });
  return () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ payload: payload, meta: {}, version: version || "v1" }) });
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
      const sent = puts(calls), c = sent[0] || { opt: {} };
      ok("paired: one PUT to the estate's own sync state", sent.length === 1 && c.opt.method === "PUT" && c.url === "https://estate.example.test/sync/state?user=me", sent.length + " " + c.url);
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
      ok("a mark made while paired is also sent by itself once", puts(calls).length === 2, puts(calls).length);
      void w;
    }
    // 3. Paired by sign-in (one door): no token at all.
    {
      const { d, calls } = page({ url: "https://estate.example.test/sync", user: "me", access: true }, () => Promise.resolve({ ok: true, status: 200 }));
      await tick(10);
      markFirst(d, "done");
      d.getElementById("estSend").click();
      await tick(20);
      const sent = puts(calls), h = (sent[0] || { opt: {} }).opt.headers || {};
      ok("paired by sign-in: no Authorization header, the cookie goes with it", sent.length === 1 && !("Authorization" in h) && sent[0].opt.credentials === "same-origin");
      ok("opening the page also checks the machine with the cookie and no token", gets(calls).length === 1 && !("Authorization" in (gets(calls)[0].opt.headers || {})));
    }
    // 3b. Nothing marked: nothing is sent, and it says how to start.
    {
      const { d, calls } = page({ url: "https://estate.example.test/sync", user: "me", key: "k" }, () => Promise.resolve({ ok: true, status: 200 }));
      await tick(10);
      d.getElementById("estSend").click();
      await tick(20);
      ok("nothing marked: nothing is sent", puts(calls).length === 0, puts(calls).length);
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
    // 5. Pull on open: the machine's marks come back to the phone through the same key.
    {
      const cfg = { url: "https://estate.example.test/sync", user: "me", key: "k" }, now = Date.now();
      const { w, d, calls } = page(cfg, () => Promise.reject(new Error("no send")),
        () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({ payload: { [KEY]: { v: 1, marks: { [A]: { state: "done", at: now - 1000 } } } }, meta: {}, version: "v1" }) }));
      await tick(30);
      const g = gets(calls);
      ok("open: one GET of the estate's own sync state", g.length === 1 && g[0].url === "https://estate.example.test/sync/state?user=me", g.length + " " + (g[0] && g[0].url));
      ok("open: paired by token, the GET carries the bearer token", (g[0].opt.headers || {}).Authorization === "Bearer k");
      ok("open: the machine's mark is saved on this phone", JSON.parse(w.localStorage.getItem("securax-govern-v1"))[A] === "done");
      ok("open: its time is kept too", +JSON.parse(w.localStorage.getItem("securax-govern-at-v1"))[A] === now - 1000);
      const msg = d.getElementById("estMsg").textContent;
      ok("open: says what came and that both match", /Took 1 mark/.test(msg) && /match/i.test(msg), msg);
      ok("open: pulling alone sends nothing back", puts(calls).length === 0, puts(calls).length);
    }
    // 5b. Later mark wins; an exact tie keeps the machine's mark; a newer phone mark stays.
    {
      const cfg = { url: "https://estate.example.test/sync", user: "me", key: "k" }, now = Date.now();
      const { w, d } = page(cfg, () => Promise.reject(new Error("no send")),
        stateResponse({ [A]: { state: "done", at: now }, [B]: { state: "done", at: now }, [C]: { state: "none", at: 0 } }),
        (win) => {
          win.localStorage.setItem("securax-govern-v1", JSON.stringify({ [A]: "partial", [B]: "partial", [C]: "partial" }));
          win.localStorage.setItem("securax-govern-at-v1", JSON.stringify({ [A]: now, [B]: now + 5000, [C]: now }));
        });
      await tick(30);
      const saved = JSON.parse(w.localStorage.getItem("securax-govern-v1"));
      ok("open: an exact tie keeps the machine's mark", saved[A] === "done", saved[A]);
      ok("open: a newer phone mark is not overwritten", saved[B] === "partial", saved[B]);
      ok("open: a mark with no time only fills a gap", saved[C] === "partial", saved[C]);
      ok("open: when a phone mark is newer, says to send it", /newer/i.test(d.getElementById("estMsg").textContent), d.getElementById("estMsg").textContent);
    }
    // 5c. Only catalogue ids, the three states and sane times from the estate are kept; nothing else lands.
    {
      const cfg = { url: "https://estate.example.test/sync", user: "me", key: "k" }, now = Date.now();
      const rawMarks = { [A]: { state: "done", at: now - 5 }, [B]: { state: "<script>", at: now }, [C]: { state: "done", at: now + 2 * 86400000 },
        "../../etc/passwd": { state: "done", at: now }, nope: "done" };
      const { w } = page(cfg, () => Promise.reject(new Error("no send")), stateResponse(rawMarks));
      await tick(30);
      const saved = JSON.parse(w.localStorage.getItem("securax-govern-v1") || "{}");
      ok("open: valid estate marks kept, invalid ones dropped", Object.keys(saved).join() === A && saved[A] === "done", Object.keys(saved).join());
      ok("open: no unknown id or wrong state reaches the phone store", !("../../etc/passwd" in saved) && !(B in saved) && !(C in saved));
    }
    // 5d. An empty estate (404) leaves the phone as it was.
    {
      const cfg = { url: "https://estate.example.test/sync", user: "me", key: "k" };
      const { w, calls } = page(cfg, () => Promise.reject(new Error("no send")), null,
        (win) => { win.localStorage.setItem("securax-govern-v1", JSON.stringify({ [A]: "partial" })); win.localStorage.setItem("securax-govern-at-v1", JSON.stringify({ [A]: 12 })); });
      await tick(30);
      ok("open: a 404 keeps the phone's own marks", JSON.parse(w.localStorage.getItem("securax-govern-v1"))[A] === "partial");
      ok("open: a 404 sends nothing", puts(calls).length === 0);
    }
    // 5e. Pull fails well: refused says pair again; away says marks are safe.
    {
      const cfg = { url: "https://estate.example.test/sync", user: "me", key: "k" };
      const { d } = page(cfg, () => Promise.reject(new Error("no")), () => Promise.resolve({ ok: false, status: 401 }));
      await tick(30);
      ok("open refused: says to pair again, with the one link", /did not accept/i.test(d.getElementById("estMsg").textContent) && !!d.querySelector('#estMsg a[href="index.html"]'));
    }
    {
      const cfg = { url: "https://estate.example.test/sync", user: "me", key: "k" };
      const { w, d } = page(cfg, () => Promise.reject(new Error("no")), () => Promise.reject(new Error("offline")),
        (win) => { win.localStorage.setItem("securax-govern-v1", JSON.stringify({ [A]: "done" })); });
      await tick(30);
      const msg = d.getElementById("estMsg").textContent;
      ok("open away: says the machine did not answer and the marks are safe", /did not answer/i.test(msg) && /safe on this phone/i.test(msg), msg);
      ok("open away: the phone's own marks stay", JSON.parse(w.localStorage.getItem("securax-govern-v1"))[A] === "done");
    }
  } catch (x) { F++; e.push("threw: " + (x && x.stack || x)); }
  console.log("test285 (Govern marks to the machine): " + P + " passed, " + F + " failed");
  if (F) { e.forEach(x => console.log("  FAIL " + x)); process.exit(1); }
  process.exit(0);
})();
