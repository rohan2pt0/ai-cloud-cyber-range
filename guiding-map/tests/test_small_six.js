// test_small_six (owner 2026-12-29, "complete the pending tasks"): text size, our promise, a score nobody gave, numbers and days that cannot be right, and
// the checklist before a device is sold. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 300) : "")); } };
const html = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8"), sleep = ms => new Promise(r => setTimeout(r, ms));
async function app(set) {
  const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://app.example.net/index.html", virtualConsole: new VirtualConsole(), beforeParse(w) {
    for (const k in set) w.localStorage.setItem(k, typeof set[k] === "string" ? set[k] : JSON.stringify(set[k])); w.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {} }); w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("off")); } }).window;
  await sleep(900); return w;
}
(async () => {
  let w = await app({}), d = w.document; const row = n => [...d.querySelectorAll("#gmOverlay .sx-row")].find(r => r.querySelector("b") && r.querySelector("b").textContent === n), S = () => w.eval("S");
  const css = () => d.getElementById("gmTextCss").textContent, size = () => row("Text size").querySelector(".sx-val").textContent;
  w.gmMenu(); ok("text size starts normal and changes nothing", size() === "Normal" && css() === "" && !d.documentElement.hasAttribute("data-text"));
  row("Text size").click(); ok("one tap: large, and it is kept", size() === "Large" && /zoom:1\.12/.test(css()) && d.documentElement.getAttribute("data-text") === "large" && w.localStorage.getItem("gm_text_size") === "1");
  row("Text size").click(); ok("then larger", size() === "Larger" && /zoom:1\.25/.test(css())); row("Text size").click(); ok("and back", size() === "Normal" && css() === "");
  ok("the calm Menu stays as it was decided", !row("Our promise to you")); const find = (q, n) => (w.gmFind(q) || []).find(x => new RegExp(n).test(JSON.stringify(x)));
  ok("both are found in the person's own words", !!find("promise", "Our promise to you") && !!find("sell my old phone", "Selling or giving away") && !!find("erase", "Selling or giving away"), JSON.stringify(w.gmFind("sell my old phone")).slice(0, 300));
  w.gmPromise(); await sleep(20); const li = [...d.querySelectorAll("#gmOverlay .gm-promise li")]; let out = 0; w.gmExportNow = () => { out++; };
  ok("our promise: five lines and one action", li.length === 5 && li.every(x => x.textContent.length < 70) && d.querySelectorAll("#gmOverlay .sx-b-fill").length === 1, li.length);
  d.querySelector("#gmOverlay .sx-b-fill").click(); await sleep(20); ok("which takes everything away", out === 1 && !d.querySelector("#gmOverlay .gm-promise"));

  const K = w.eval("KPIs"), i = K.findIndex(k => k.id === "sleep"); w.openK(i);
  ok("a score nobody gave is a dash, not a number", /not rated yet/.test(d.getElementById("m_s").textContent) && d.getElementById("mv").textContent === "\u2014" && !d.querySelector("#m_slider [aria-pressed=true]"), d.getElementById("m_s").textContent);
  d.querySelector('#m_slider [data-felt="7"]').click(); ok("one tap rates it, with the day", S().vals.sleep === 7 && /Rated today/.test(d.getElementById("m_slider").textContent) && /Now: 7/.test(d.getElementById("m_s").textContent));
  S().valsAt.sleep = undefined; w.eval("renderModalBody()"); ok("an old score without a day still shows", d.getElementById("mv").textContent === "7/10");
  ok("the other three are felt too", ["diet", "mental", "ikigai"].every(id => { w.openK(K.findIndex(k => k.id === id)); return d.querySelectorAll("#m_slider [data-felt]").length === 10; }));

  S().okrs = [{ o: "Fake goal", s: 5, at: Date.now(), krs: [{ t: "Fund from 2 to 4", v: 0, a: 2, b: 4, c: 2 }] }]; const kr = S().okrs[0].krs[0];
  for (const bad of ["abc", "1e999", "Infinity", "9e15"]) { w.setKRNow(0, 0, bad); w.setKR(0, 0, bad); } ok("a key result keeps its old number when the new one cannot be right", kr.c === 2 && kr.v === 0, JSON.stringify(kr));
  w.setKRNow(0, 0, "3"); ok("and takes a good one", kr.c === 3);
  const form = (st, dl) => { d.body.insertAdjacentHTML("beforeend", "<div id=ff><input id=c_goal value=Walk><input id=c_stake><input id=c_ref><input id=c_dl></div>"); const g = n => d.querySelector("#ff #" + n), o = d.getElementById; d.getElementById = function (n) { return /^c_/.test(n) ? g(n) : o.call(d, n); };
    g("c_stake").value = st; g("c_dl").value = dl; const n = S().commits.length; w.addCommit(); d.getElementById = o; d.getElementById("ff").remove(); return S().commits.length - n; };
  const day = n => { const x = new Date(); x.setDate(x.getDate() + n); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
  ok("a commitment: no day that has passed, none in 1970, no stake below zero", form("500", day(-1)) === 0 && form("500", "1970-01-01") === 0 && form("-500", day(30)) === 0 && form("\u20b9 -5", day(30)) === 0);
  ok("today, a good amount and plain words are kept", form("\u20b95,000", day(0)) === 1 && form("Dinner for two", day(30)) === 1);

  w.gmOldDevice(); await sleep(20); const t = d.querySelector("#gmOverlay").textContent;
  ok("before a device is sold: a copy, the accounts, SecuRAX, then erase", /Selling or giving away a device/.test(t) && t.indexOf("Save a copy") < t.indexOf("Sign out of your accounts") && t.indexOf("remove it there too") < t.indexOf("Erase it from its own settings"));
  d.querySelector("#gmOverlay .gm-pf-row").click(); await sleep(20); ok("a tick is kept", d.querySelectorAll('#gmOverlay .gm-pf-row[aria-pressed="true"]').length === 1); w.close();
  w = await app({ gm_text_size: '"x"' }); ok("a damaged choice means normal", w.document.getElementById("gmTextCss").textContent === ""); w.close();
  console.log("test_small_six: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
