// test307: OneNote notes in the Life OS, read-only (owner 2026-12-09: "my Microsoft To Do, OneNote and sticky notes reachable
// in the Life OS"; threat model life-os-onenote). Notes.Read is asked ONLY by the sign-in started from "My OneNote notes"
// (incremental consent) and remembered from the token's scope. One section is picked once; its page titles, dates and an
// "Open in OneNote" link show, with a search over titles on this device. Titles are escaped, ids cut to safe characters,
// links only https or onenote:. A 401/403 shows one plain line and the To Do fallback; offline keeps the last list with its
// age. No new inline handlers. Sticky Notes has no API, so nothing claims it. Mocked Graph, fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ops = fs.readFileSync(path.join(root, 'ops.js'), 'utf8');
const mm = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
let calls = [], N = null, nav = null;
function onenote() {
  return { down: false, deny: 0,
    sections: [{ id: "0-FAKE!11", displayName: "Fake ideas", parentNotebook: { displayName: "Fake notebook" } },
               { id: "0-FAKE!12", displayName: "Fake <b>trips</b>", parentNotebook: { displayName: "Fake notebook" } }],
    pages: { "0-FAKE!11": [
      { title: "Fake plan <img src=x onerror=alert(1)>", lastModifiedDateTime: "2026-12-01T10:00:00Z",
        links: { oneNoteWebUrl: { href: "https://example.test/fake/1" }, oneNoteClientUrl: { href: "onenote:https://example.test/fake/1" } } },
      { title: "Fake shopping list", lastModifiedDateTime: "2026-11-20T10:00:00Z",
        links: { oneNoteWebUrl: { href: "javascript:alert(1)" }, oneNoteClientUrl: { href: "onenote:https://example.test/fake/2" } } },
      { title: "Fake hostile link", lastModifiedDateTime: "2026-11-19T10:00:00Z",
        links: { oneNoteWebUrl: { href: "data:text/html,x" }, oneNoteClientUrl: { href: "https://example.test/a\"onmouseover=\"x" } } }] } };
}
const res = (status, j) => Promise.resolve({ ok: status < 400, status, json: () => Promise.resolve(j || {}) });
function app(seed, session) {
  calls = []; nav = null;
  return new JSDOM(html, { runScripts: "dangerously", url: "https://example.test/", pretendToBeVisual: true,
    beforeParse(w) {
      w.localStorage.setItem("sovP", JSON.stringify({ name: "Test" })); w.localStorage.setItem("gm_simple", "false");
      w.localStorage.setItem("gm_mine_done", "true");
      Object.keys(seed).forEach(k => w.localStorage.setItem(k, JSON.stringify(seed[k])));
      Object.keys(session || {}).forEach(k => w.sessionStorage.setItem(k, session[k]));
      Object.defineProperty(w, "crypto", { value: require("crypto").webcrypto, configurable: true });
      w.matchMedia = mm; w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
      w.fetch = (u, o) => {
        o = o || {}; const m = (o.method || "GET").toUpperCase(), url = String(u);
        calls.push({ u: url, m, body: o.body });
        if (!/graph\.microsoft\.com|login\.microsoftonline\.com/.test(url)) return Promise.reject(new Error("offline"));
        if (N.down) return Promise.reject(new TypeError("Failed to fetch"));
        if (/oauth2\/v2\.0\/token/.test(url)) return res(200, { access_token: "fake2", refresh_token: "fake2", expires_in: 3600,
          scope: N.grant || "openid profile offline_access Calendars.Read Tasks.ReadWrite Files.ReadWrite.AppFolder" });
        const p = decodeURIComponent(url.replace(/^https:\/\/graph\.microsoft\.com\/v1\.0/, "").split("?")[0]).split("/");
        if (p[2] !== "onenote") return res(200, { value: [] });
        if (N.deny) return res(N.deny, { error: { code: "40001", message: "fake refusal" } });
        if (p[3] === "sections" && !p[4]) return res(200, { value: N.sections });
        if (p[3] === "sections" && p[5] === "pages") return res(200, { value: N.pages[p[4]] || [] });
        return res(404, {});
      };
    } });
}
const signedIn = { gm_ms_cfg: { id: "fake-client" }, gm_ms_tok: { access_token: "fake", refresh_token: "fake", expires_at: 4102444800000 } };
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const J = (w, k) => JSON.parse(w.localStorage.getItem(k) || "null");
(async () => {
  await wait(10);
  // 1. signed in, not yet granted: Notes.Read is NOT in the scopes; one quiet "My OneNote notes" line, no OneNote call
  N = onenote();
  let d = app(signedIn), w = d.window; await wait(300);
  ok("the OneNote functions are exported", ["gmOnOn", "gmOnTap", "gmOnPull", "gmOnPick", "gmOnHTML", "gmOnLink"].every(f => typeof w[f] === "function"));
  ok("Notes.Read is not asked up front", !/Notes\.Read/.test(w.gmMsAuthUrl("fake-client", "x", "")));
  let h = w.gmOnHTML();
  ok("one quiet line invites, read-only said plainly", /data-on-open/.test(h) && /My OneNote notes/.test(h) && /Read-only/.test(h), h);
  await w.gmMsPull(); await wait(50);
  ok("no OneNote call before consent", !calls.some(c => /onenote/.test(c.u)));
  // 2. the tap starts the one sign-in that asks Notes.Read (incremental), and only that sign-in
  w.sessionStorage.setItem("gm_ms_notes_ask", "1");
  ok("the sign-in from Notes asks Notes.Read", /Notes\.Read/.test(decodeURIComponent(w.gmMsAuthUrl("fake-client", "x", ""))));
  w.gmMsConnect(); await wait(20);
  ok("any other sign-in drops the Notes ask", w.sessionStorage.getItem("gm_ms_notes_ask") === null && !/Notes\.Read/.test(decodeURIComponent(w.gmMsAuthUrl("fake-client", "x", ""))));
  d.window.close();

  // 3. back from Microsoft with a code: a declined Notes.Read is not remembered; a granted one is
  N = onenote();
  d = app({ gm_ms_cfg: { id: "fake-client" } }, { gm_ms_notes_ask: "1", gm_pkce: "fake-verifier" });
  w = d.window; w.history.replaceState({}, "", "/?code=fake-code"); w.dispatchEvent(new w.Event("load")); await wait(300);
  ok("declined in the consent screen: not remembered", calls.some(c => /oauth2\/v2\.0\/token/.test(c.u)) && J(w, "gm_ms_notes") !== true && w.sessionStorage.getItem("gm_ms_notes_ask") === null);
  d.window.close();
  N = onenote(); N.grant = "openid profile offline_access Calendars.Read Tasks.ReadWrite Files.ReadWrite.AppFolder Notes.Read";
  d = app({ gm_ms_cfg: { id: "fake-client" } }, { gm_ms_notes_ask: "1", gm_pkce: "fake-verifier" });
  w = d.window; w.history.replaceState({}, "", "/?code=fake-code"); w.dispatchEvent(new w.Event("load")); await wait(400);
  ok("granted: remembered from the token's scope", J(w, "gm_ms_notes") === true);
  ok("after that, renewals keep asking Notes.Read", /Notes\.Read/.test(decodeURIComponent(w.gmMsAuthUrl("fake-client", "x", ""))));
  ok("the sections are fetched once granted", calls.some(c => /\/me\/onenote\/sections\?/.test(c.u)));
  d.window.close();

  // 4. pick a section once; titles, dates and links show; hostile titles, ids and links are neutralised
  N = onenote();
  d = app(Object.assign({}, signedIn, { gm_ms_notes: true })); w = d.window; await wait(300);
  await w.gmOnPull(); await wait(30);
  h = w.gmOnHTML();
  ok("the sections are offered to pick once", /data-on-sec="0-FAKE!11"/.test(h) && /You choose once/.test(h), h.slice(0, 400));
  ok("a section name is escaped", !/<b>trips<\/b>/.test(h) && /&lt;b&gt;trips/.test(h));
  ok("a crafted section id is refused", w.gmOnPick("0-FAKE!11\"><img src=x>") === false && J(w, "gm_on_sec") === null);
  ok("picking a section remembers its id", w.gmOnPick("0-FAKE!11") === true && J(w, "gm_on_sec").id === "0-FAKE!11");
  await wait(150);
  const pg = calls.filter(c => /\/pages\?/.test(c.u));
  ok("pages asked with titles, dates and links only", pg.length === 1 && /\$select=title,lastModifiedDateTime,links/.test(decodeURIComponent(pg[0].u)) && /\$top=50/.test(pg[0].u), pg.map(c => c.u).join(" "));
  ok("never a page's content", !calls.some(c => /\/content/.test(c.u)));
  h = w.gmOnHTML();
  ok("titles and dates show", /Fake shopping list/.test(h) && /2026-11-20/.test(h) && /updated just now/.test(h));
  ok("a hostile title is escaped", !/<img src=x onerror/.test(h) && /&lt;img src=x onerror/.test(h));
  ok("Open in OneNote uses the web link", /href="https:\/\/example\.test\/fake\/1"/.test(h) && /Open in OneNote/.test(h));
  ok("a javascript: web link falls back to the onenote: one", !/javascript:/i.test(h) && /href="onenote:https:\/\/example\.test\/fake\/2"/.test(h));
  ok("data: and quote-breaking links are dropped", !/data:text/.test(h) && !/onmouseover/.test(h));
  ok("the link helper allows only https and onenote", w.gmOnLink("https://a.test/x") && w.gmOnLink("onenote:https://a.test/x") && !w.gmOnLink("javascript:alert(1)") && !w.gmOnLink("http://a.test/") && !w.gmOnLink("https://a.test/\"x"));
  ok("no new inline handler in the Notes panel", !/\son[a-z]+="/i.test(h.replace(/&lt;[^]*?&gt;/g, "")));
  // the search box filters titles on this device, no Graph call
  const host = w.document.createElement("div"); host.innerHTML = h; w.document.body.appendChild(host);
  const q = host.querySelector("[data-on-q]"), n0 = calls.length;
  q.value = "shopping"; q.dispatchEvent(new w.Event("input", { bubbles: true }));
  const vis = Array.from(host.querySelectorAll(".on-row")).filter(r => !r.hidden).map(r => r.textContent);
  ok("search filters titles", vis.length === 1 && /Fake shopping list/.test(vis[0]), JSON.stringify(vis));
  q.value = "open"; q.dispatchEvent(new w.Event("input", { bubbles: true }));
  ok("search reads the title, not the link text", Array.from(host.querySelectorAll(".on-row")).every(r => r.hidden));
  ok("search never calls Microsoft", calls.length === n0);
  host.remove();

  // 5. offline: the last list stays with its age
  const cache = J(w, "gm_on_cache"); cache.at = Date.now() - 3 * 3600e3; w.localStorage.setItem("gm_on_cache", JSON.stringify(cache));
  N.down = true; await w.gmOnPull().catch(() => {}); await wait(30);
  h = w.gmOnHTML();
  ok("offline shows the last list with its age", /Fake shopping list/.test(h) && /updated 3 h ago/.test(h), h.slice(0, 300));
  N.down = false;

  // 6. a refusing account (persistent 401 on some personal accounts): one plain line and the To Do fallback
  N.deny = 401; await w.gmOnPull().catch(() => {}); await wait(30);
  h = w.gmOnHTML();
  ok("401: one plain line", /OneNote does not let this app read notes on this account yet/.test(h));
  ok("401: the To Do fallback is named", /To Do/.test(h) && /data-on-retry/.test(h));
  ok("401: never a broken panel", !/Fake shopping list/.test(h) && !/undefined|\[object/.test(h));
  N.deny = 403; await w.gmOnPull().catch(() => {}); await wait(30);
  ok("403: the same plain line", /does not let this app read notes/.test(w.gmOnHTML()));
  N.deny = 0; await w.gmOnPull(); await wait(30);
  ok("when OneNote lets us in again, the list comes back", /Fake shopping list/.test(w.gmOnHTML()) && J(w, "gm_on_denied") === null);

  // 7. Disconnect forgets the Notes grant, section and list
  w.gmMsOff(); await wait(30);
  ok("disconnect forgets Notes", ["gm_ms_notes", "gm_on_sec", "gm_on_cache", "gm_on_denied"].every(k => w.localStorage.getItem(k) === null));
  ok("guest: no Notes panel", w.gmOnHTML() === "");
  d.window.close();

  // 8. honest claims, in the code that ships
  ok("never claims round-the-clock sync", !/24\/7|round the clock|always in sync/i.test(ops.slice(ops.indexOf("OneNote notes, read-only"), ops.indexOf("OneDrive backups that take themselves"))));
  ok("Sticky Notes is not offered", !/data-on-[a-z]+="[^"]*sticky/i.test(ops) && !/gmSticky/.test(ops));

  console.log(`test307 (OneNote read): ${P} passed, ${F} failed`);
  if (F) { e.forEach(x => console.log("  FAIL " + x)); process.exit(1); }
  process.exit(0);
})().catch(err => { console.log("test307 crashed: " + err.stack); process.exit(1); });
