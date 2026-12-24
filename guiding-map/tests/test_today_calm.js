// test_today_calm: Today on a phone is calm and current (owner 2026-12-24: "very cluttered, calendar not updated").
// A calendar read on another day (or before the time-zone fix) is never shown as today's: one line, one button. A failed
// read keeps the earlier events and their time. More for today starts closed on each open, one closed row per part. A
// done block is one line. No ISO date is printed. Fake data and a fake sign-in only; fetch is mocked.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const INDEX = path.join(__dirname, '..', 'index.html');
const ago = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d; };
const ymd = (d) => d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
const prof = { name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  nw: 2500000, kids: [], loans: [], ret: 50, tsav: 20, example: false };
const HAB = ["Fake old meeting", "Fake old lunch"];
const oldAt = ago(15).getTime();
const stale = () => ({ at: oldAt, events: [{ s: HAB[0], t: "00:45" }, { s: HAB[1], t: "all day" }], tasks: [{ id: "T-1", list: "L-1", t: "Fake errand", due: ymd(ago(3)), at: "" }] });
const soon = Date.now() + 3600e3;
const fresh = () => ({ at: Date.now(), events: [{ s: "Fake next thing", t: "10:00", ms: soon, end: soon + 1800e3 }], tasks: [] });

function boot(seed, fetchImpl) {
  return new JSDOM(fs.readFileSync(INDEX, 'utf8'), { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) {
      const set = (k, v) => w.localStorage.setItem(k, JSON.stringify(v));
      set("sovP", prof); set("gm_mine_done", true); set("gm_quick_done", true); set("gm_more_today", true);
      set("gm_last_export", ymd(ago(2)));
      Object.keys(seed || {}).forEach((k) => set(k, seed[k]));
      w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
      w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
      w.fetch = fetchImpl || (() => Promise.reject(new Error("offline")));
    } });
}
const tok = () => ({ access_token: "fake-token", refresh_token: "fake-refresh", expires_at: Date.now() + 864e5 });
const calls = [];
// a calendar that cannot be read (an error answer), with To Do answering nothing
const calFails = (url) => { calls.push(String(url));
  const body = /calendarview/i.test(url) ? { error: { code: "fake" } } : { value: [] };
  return Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body), text: () => Promise.resolve(JSON.stringify(body)) }); };

const inbox = [{ id: "fakeLate", t: "Fake late step", kind: "action", area: "", due: ymd(ago(12)), next: "", done: "", created: Date.now() }];
const A = boot({ gm_ms_cache: stale(), gm_inbox: inbox, gm_car: { cfg: { noticeStart: ymd(ago(40)), join: ymd(ago(5)) }, done: {} } });
const B = boot({ gm_ms_cache: fresh(), gm_ms_cfg: { id: "fake-client-id" }, gm_ms_tok: tok() });
const C = boot({ gm_ms_cfg: { id: "fake-client-id" }, gm_ms_tok: tok(), gm_ms_cache: { at: oldAt, events: fresh().events, tasks: [] } }, calFails);
const N = boot({});

const today = (dom) => { const w = dom.window; w.goTab("today"); w.renderAll(); return w.document.getElementById("sections"); };
const tick = () => new Promise((r) => setTimeout(r, 30));

setTimeout(async () => {
  try {
    // 1. a stale legacy cache: no old event anywhere, one line, one button
    let box = today(A), d = A.window.document;
    ok("no event from a stale cache anywhere in Today", HAB.every((s) => box.textContent.indexOf(s) < 0), box.textContent.match(/Fake old[^<]{0,20}/));
    let lines = box.querySelectorAll(".gm-t2-stale");
    ok("one quiet line says when the calendar was last read", lines.length === 1 && /Calendar last read \d{1,2} \w{3,4}/.test(lines[0].textContent), lines.length && lines[0].textContent);
    ok("…with one button: sign in again (no token)", lines.length === 1 && lines[0].querySelectorAll("button").length === 1 && lines[0].querySelector("button").hasAttribute("data-td-signin"));
    ok("tasks still show", /Fake errand/.test(box.textContent));
    ok("one sign-in prompt only", box.querySelectorAll("[data-td-signin]").length === 1);
    // 2. More for today
    const more = box.querySelector("details.gm-t2-more");
    ok("More starts closed though it was stored open", !!more && !more.open);
    const rows = [...more.querySelectorAll(":scope > details.gm-t2-sec")];
    ok("its parts are closed rows with a plain title", rows.length >= 4 && rows.every((r) => !r.open && r.getAttribute("name") === "gm-t2-sec" && r.querySelector(":scope > summary").textContent.trim()), rows.length);
    ok("…and it counts what it holds", +((more.querySelector(":scope > summary").textContent.match(/\((\d+)\)/) || [])[1]) === more.children.length - 1);
    ok("Due now is one row with its count", rows.some((r) => /^Due now \([1-9]\d*\)$/.test(r.querySelector("summary").textContent)));
    // opening holds across a re-render, one row at a time
    more.open = true; await tick(); rows[0].open = true; await tick(); rows[1].open = true; await tick();
    box = today(A);
    const again = box.querySelector("details.gm-t2-more"), openRows = [...again.querySelectorAll("details.gm-t2-sec[open]")];
    ok("More stays open within the visit", again.open);
    ok("only the last opened row stays open", openRows.length === 1 && openRows[0].getAttribute("data-sec") === rows[1].getAttribute("data-sec"), openRows.length);
    A.window.gmMxOpen(); await tick();
    box = d.getElementById("sections");
    const mx = box.querySelector(".gm-mx");
    ok("the way in to What to do first opens More and its row", !!mx && mx.closest("details.gm-t2-sec").open && mx.closest("details.gm-t2-more").open);
    // 3. dates
    ok("no ISO date in Today's words", !/\d{4}-\d{2}-\d{2}/.test(box.textContent), (box.textContent.match(/.{0,40}\d{4}-\d{2}-\d{2}.{0,20}/) || [""])[0]);
    ok("a late step says since a friendly date", /Late since \d{1,2} \w{3,4}/.test(box.textContent));
    // 4. all done: one line each, still un-tickable
    ok("not done: the three show as they are", !box.querySelector(".gm-t2-done"));
    A.window.eval("(function(){ S.daily[dKey(new Date())] = HABITS.map(function (h) { return h.id; }); store('sovS', S); })()");
    box = today(A);
    const done = [...box.querySelectorAll("details.gm-t2-done")];
    for (let i = 0; i < 100 && done.some((x) => x.open); i++) await tick(50);   // seen for a moment, then folded (owner 2026-12-24)
    ok("all done: two one-line blocks, closed", done.length === 2 && done.every((x) => !x.open) && /Three small things: done/.test(done[0].textContent) && /Also today/.test(done[1].querySelector("summary").textContent), done.length);
    ok("…and every tick is still there to undo", done.length === 2 && done[0].querySelectorAll(".gm-d3 .tile").length === 3 && done[1].querySelectorAll(".gm-t2-chk").length === 2);

    // 5. a fresh cache still shows Next up
    box = today(B);
    const cal = box.querySelector(".gm-t2-cal");
    ok("a fresh cache shows Next up", !!cal && !cal.classList.contains("gm-t2-stale") && /Next up/.test(cal.textContent) && /Fake next thing/.test(cal.textContent));
    // 6. never connected: nothing about a calendar
    box = today(N);
    ok("someone who never connected sees no calendar line", !box.querySelector(".gm-t2-cal"));
    // 7. a failed read keeps the earlier events and their time
    await C.window.gmMsPull();
    const c = JSON.parse(C.window.localStorage.getItem("gm_ms_cache"));
    ok("a failed read keeps the earlier events", c.events.length === 1 && c.events[0].s === "Fake next thing", JSON.stringify(c.events));
    ok("…and is not stamped fresh", c.at === oldAt, c.at);
    const n = calls.filter((u) => /calendarview/i.test(u)).length;
    await tick();
    ok("…and does not try again by itself", calls.filter((u) => /calendarview/i.test(u)).length === n && n <= 2, n);
    box = today(C);
    const l = box.querySelector(".gm-t2-stale button");
    ok("with a good sign-in the button is Refresh", !!l && l.getAttribute("data-gm") === "gmMsPull" && /Refresh/.test(l.textContent));
  } catch (x) { ok("the test ran", false, x && x.stack); }
  console.log("test_today_calm: " + P + " passed, " + F + " failed"); if (F) { e.forEach((x) => console.log("  " + x)); process.exit(1); } process.exit(0);
}, 1500);
