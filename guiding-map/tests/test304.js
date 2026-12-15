// test304: two-way Microsoft To Do (owner 2026-12-09: "my Microsoft To Do ... reachable in the Life OS, and Life OS items
// visible in the Microsoft apps I already open"). No new permission. Ticking a To Do item here completes it in To Do; one
// completed in To Do leaves on the next refresh. An Inbox step the person chooses goes to a "Life OS" list made once; the
// Inbox keeps only the To Do id. Idempotent (no doubles on retry), last change wins per item, an offline queue with backoff,
// and a lapsed 24-hour sign-in shows one calm "Sign in again". Mocked Graph, fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const mm = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
let calls = [], G = null;
function graph() {        // a tiny fake To Do: lists, tasks, linked resources; flip `down` to answer like a dropped network
  return { down: false, failPostOnce: false, lists: [{ id: "L-def", displayName: "Tasks", wellknownListName: "defaultList" }],
    tasks: { "L-def": [{ id: "T-1", title: "Fake errand one", status: "notStarted", lastModifiedDateTime: "2026-12-01T10:00:00Z" },
                        { id: "T-2", title: "Fake errand two", status: "notStarted", lastModifiedDateTime: "2026-12-01T10:00:00Z" }] }, n: 0 };
}
const res = (status, j) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(j || {}) });
function app(seed) {
  calls = [];
  return new JSDOM(html, { runScripts: "dangerously", url: "https://example.test/", pretendToBeVisual: true,
    beforeParse(w) {
      w.localStorage.setItem("sovP", JSON.stringify({ name: "Test" })); w.localStorage.setItem("gm_simple", "false");
      w.localStorage.setItem("gm_mine_done", "true");
      Object.keys(seed).forEach(k => w.localStorage.setItem(k, JSON.stringify(seed[k])));
      Object.defineProperty(w, "crypto", { value: require("crypto").webcrypto, configurable: true });
      w.matchMedia = mm; w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
      w.fetch = (u, o) => {
        o = o || {}; const m = (o.method || "GET").toUpperCase(), url = String(u);
        calls.push({ u: url, m, body: o.body });
        if (!/graph\.microsoft\.com/.test(url)) return Promise.reject(new Error("offline"));
        if (G.down) return Promise.reject(new TypeError("Failed to fetch"));
        const p = url.replace(/^https:\/\/graph\.microsoft\.com\/v1\.0/, "").split("?")[0].split("/").map(decodeURIComponent);
        if (p[3] === "lists" && !p[4]) {
          if (m === "POST") { const b = JSON.parse(o.body), l = { id: "L-" + (++G.n), displayName: b.displayName }; G.lists.push(l); G.tasks[l.id] = []; return res(201, l); }
          return res(200, { value: G.lists });
        }
        const L = G.tasks[p[4]];
        if (!L) return res(404, { error: { code: "notFound" } });
        if (p[5] === "tasks" && !p[6]) {
          if (m === "POST") {
            const b = JSON.parse(o.body), t = Object.assign({ id: "T-" + (100 + (++G.n)), status: "notStarted", lastModifiedDateTime: new Date().toISOString() }, b);
            L.push(t);
            if (G.failPostOnce) { G.failPostOnce = false; return Promise.reject(new TypeError("connection reset")); }   // it landed, the answer was lost
            return res(201, t);
          }
          const open = /status ne 'completed'/.test(decodeURIComponent(url));
          return res(200, { value: L.filter(t => !open || t.status !== "completed") });
        }
        const t = L.find(x => x.id === p[6]);
        if (!t) return res(404, { error: { code: "notFound" } });
        if (m === "PATCH") { Object.assign(t, JSON.parse(o.body), { lastModifiedDateTime: new Date().toISOString() }); return res(200, t); }
        return res(200, t);
      };
    } });
}
const signedIn = { gm_ms_cfg: { id: "fake-client" }, gm_ms_tok: { access_token: "fake", refresh_token: "fake", expires_at: 4102444800000 } };
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const J = (w, k) => JSON.parse(w.localStorage.getItem(k) || "null");
(async () => {
  await wait(10);
  // 1. a pull shows open To Do items with their ids; ticking one completes it in To Do
  G = graph();
  let d = app(signedIn), w = d.window; await wait(300);
  ok("the To Do functions are exported", ["gmTodoTick", "gmTodoSend", "gmTodoFlush", "gmTodoMerge"].every(f => typeof w[f] === "function"));
  await w.gmMsPull(); await wait(50);
  let c = J(w, "gm_ms_cache");
  ok("open items arrive with their ids and list", c && c.tasks.length === 2 && c.tasks[0].id === "T-1" && c.tasks[0].list === "L-def", JSON.stringify(c && c.tasks));
  w.gmTodoTick("L-def", "T-1"); await wait(150);
  const patch = calls.filter(x => x.m === "PATCH");
  ok("one tick, one PATCH to completed", patch.length === 1 && /lists\/L-def\/tasks\/T-1$/.test(patch[0].u) && JSON.parse(patch[0].body).status === "completed", JSON.stringify(patch));
  ok("completed in To Do", G.tasks["L-def"][0].status === "completed");
  ok("gone from this screen at once", !J(w, "gm_ms_cache").tasks.some(t => t.id === "T-1"));
  ok("the queue is empty after it lands", J(w, "gm_ms_todo_q").length === 0);
  // 2. the reverse: completed in To Do, gone here on the next refresh
  G.tasks["L-def"][1].status = "completed";
  await w.gmMsPull(); await wait(50);
  ok("completed in To Do leaves on the next refresh", J(w, "gm_ms_cache").tasks.length === 0, JSON.stringify(J(w, "gm_ms_cache").tasks));
  // 3. a hostile id cannot run code: ids are reduced to safe characters before they reach the page
  ok("a crafted id is refused", w.gmTodoTick("L-def'),alert(1),('", "x\"><img") === true && !J(w, "gm_ms_todo_q").some(o => /['"<>()]/.test(o.task + o.list)));
  w.localStorage.setItem("gm_ms_todo_q", "[]"); d.window.close();

  // 4. send an Inbox step: a "Life OS" list made once, the task carries our mark, the Inbox keeps only the id
  G = graph();
  d = app(Object.assign({}, signedIn, { gm_inbox: [{ id: "ibfake1", t: "Renew the fake policy", kind: "action", due: "2026-12-20", next: "Call the fake insurer", done: "" },
                                                    { id: "ibfake2", t: "Second fake step", kind: "action", due: "", next: "", done: "" }] }));
  w = d.window; await wait(300);
  w.goTab("inbox"); await wait(50);
  ok("Send to To Do is offered on an Inbox step when signed in", !!w.document.querySelector('[data-td-send="ibfake1"]'));
  w.document.querySelector('[data-td-send="ibfake1"]').click(); await wait(200);
  const los = G.lists.filter(l => l.displayName === "Life OS");
  ok("one “Life OS” list was made", los.length === 1, JSON.stringify(G.lists));
  const sent = los[0] ? G.tasks[los[0].id] : [];
  ok("one task with the step and its date", sent.length === 1 && sent[0].title === "Call the fake insurer" && sent[0].dueDateTime.dateTime.slice(0, 10) === "2026-12-20", JSON.stringify(sent));
  ok("the task carries the Life OS mark", sent[0] && sent[0].linkedResources[0].externalId === "ibfake1" && sent[0].linkedResources[0].applicationName === "Life OS");
  const ib1 = J(w, "gm_inbox").find(x => x.id === "ibfake1");
  ok("the Inbox keeps only the To Do id, not a second copy", ib1.todo && ib1.todo.id === sent[0].id && ib1.t === "" && ib1.next === "" && ib1.done === "todo", JSON.stringify(ib1));
  ok("the list id is remembered", J(w, "gm_ms_todo_list").id === los[0].id);
  ok("sending twice does nothing", w.gmTodoSend("ibfake1") === false);
  // a second step goes to the SAME list (found, not made again)
  w.gmTodoSend("ibfake2"); await wait(200);
  w.goTab("inbox"); await wait(50);
  ok("a sent step leaves the Inbox", !w.document.querySelector('[data-td-send="ibfake1"]') && !/Call the fake insurer/.test(w.document.getElementById("tab-inbox") ? w.document.getElementById("tab-inbox").innerHTML : ""));
  ok("never a second Life OS list", G.lists.filter(l => l.displayName === "Life OS").length === 1 && G.tasks[los[0].id].length === 2);
  // the Life OS list shows in the Today strip on the next pull
  await w.gmMsPull(); await wait(50);
  ok("Life OS list items show here, marked", J(w, "gm_ms_cache").tasks.filter(t => t.los).length === 2);
  d.window.close();

  // 5. retry after a lost answer: the task landed, the reply did not; the retry finds it and never doubles
  G = graph(); G.failPostOnce = true;
  d = app(Object.assign({}, signedIn, { gm_inbox: [{ id: "ibfake3", t: "Fake retry step", kind: "action", due: "", next: "", done: "" }] }));
  w = d.window; await wait(300);
  w.gmTodoSend("ibfake3"); await wait(200);
  let q = J(w, "gm_ms_todo_q");
  ok("a failed send waits in the queue with a backoff", q.length === 1 && q[0].tries === 1 && q[0].next > Date.now() + 20000, JSON.stringify(q));
  q[0].next = 0; w.localStorage.setItem("gm_ms_todo_q", JSON.stringify(q));
  await w.gmTodoFlush(); await wait(50);
  const L3 = G.lists.find(l => l.displayName === "Life OS");
  ok("the retry adopts the task that landed: no double", G.tasks[L3.id].length === 1 && J(w, "gm_ms_todo_q").length === 0, G.tasks[L3.id].length);
  ok("the Inbox now points at it", J(w, "gm_inbox")[0].todo.id === G.tasks[L3.id][0].id);
  d.window.close();

  // 6. offline: the tick waits; backoff grows; it lands when the network is back
  G = graph(); G.down = true;
  d = app(signedIn); w = d.window; await wait(300);
  w.gmTodoTick("L-def", "T-2"); await wait(100);
  q = J(w, "gm_ms_todo_q");
  ok("offline: the tick waits in the queue", q.length === 1 && q[0].tries === 1);
  q[0].next = 0; w.localStorage.setItem("gm_ms_todo_q", JSON.stringify(q)); await w.gmTodoFlush();
  q = J(w, "gm_ms_todo_q");
  ok("the wait doubles", q[0].tries === 2 && q[0].next - Date.now() > 50000 && q[0].next - Date.now() <= 61000, q[0].next - Date.now());
  w.gmTodoTick("L-def", "T-2");
  ok("ticking again is still one change", J(w, "gm_ms_todo_q").length === 1);
  G.down = false; q = J(w, "gm_ms_todo_q"); q[0].next = 0; w.localStorage.setItem("gm_ms_todo_q", JSON.stringify(q));
  await w.gmTodoFlush(); await wait(150);
  ok("back online, it lands", G.tasks["L-def"][1].status === "completed" && J(w, "gm_ms_todo_q").length === 0);
  // 7. conflict: changed in To Do after the tick here, To Do wins; older than the tick, the tick wins
  w.localStorage.setItem("gm_ms_todo_q", JSON.stringify([{ k: "done:T-9", op: "done", list: "L-def", task: "T-9", at: Date.parse("2026-12-05T00:00:00Z"), tries: 1, next: 9e15 }]));
  let kept = w.gmTodoMerge([{ id: "T-9", t: "Fake", at: "2026-12-06T00:00:00Z" }]);
  ok("a later change in To Do wins over an older tick", kept.length === 1 && J(w, "gm_ms_todo_q").length === 0);
  w.localStorage.setItem("gm_ms_todo_q", JSON.stringify([{ k: "done:T-9", op: "done", list: "L-def", task: "T-9", at: Date.parse("2026-12-07T00:00:00Z"), tries: 1, next: 9e15 }]));
  kept = w.gmTodoMerge([{ id: "T-9", t: "Fake", at: "2026-12-06T00:00:00Z" }]);
  ok("a later tick here wins over an older To Do state", kept.length === 0 && J(w, "gm_ms_todo_q").length === 1);
  d.window.close();

  // 8. the 24-hour sign-out: nothing is lost, nothing is sent, one calm line
  G = graph();
  d = app(Object.assign({}, signedIn, { gm_ms_tok: { access_token: "fake", refresh_token: "fake", expires_at: 1, stale: 1 },
    gm_ms_cache: { at: 1, events: [], tasks: [{ id: "T-1", list: "L-def", t: "Fake errand one", at: "" }] },
    gm_ms_todo_q: [{ k: "done:T-2", op: "done", list: "L-def", task: "T-2", at: 1, tries: 0, next: 0 }] }));
  w = d.window; await wait(300);
  await w.gmTodoFlush();
  ok("a lapsed sign-in keeps the queue", J(w, "gm_ms_todo_q").length === 1 && !calls.some(x => x.m === "PATCH"));
  const strip = typeof w.msTodayHTML === "function" ? w.msTodayHTML() : w.document.body.innerHTML;
  ok("one calm Sign in again line", /Sign in again/.test(w.document.body.innerHTML + strip), "");
  ok("it never claims round-the-clock sync", !/24\/7|round the clock|always in sync/i.test(w.document.body.innerHTML));
  d.window.close();

  console.log(`test304 (two-way To Do): ${P} passed, ${F} failed`);
  if (F) { e.forEach(x => console.log("  FAIL " + x)); process.exit(1); }
  process.exit(0);
})().catch(err => { console.log("test304 crashed: " + err.stack); process.exit(1); });
