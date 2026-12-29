// test321: Ask, calm (owner 2026-12-10: "do the Ask and Notes tabs the same way" as Today). Like the best-loved assistants:
// one box and one Send, a few starters drawn from the person's own state, the privacy promise in one short sentence,
// everything else (the on-device tools, recent questions, Connection) folded. With no laptop (the phone on its own) the
// on-device decision tool leads, with its Keep as the one primary. Layout and words only: the trust rails (gateway, consent,
// what is sent) are untouched. Every action the tab had on origin/main is still in the DOM, at most two taps away.
const { JSDOM } = require("jsdom");
const fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const { budget, wordsShown } = require("./visual_budget"), BUD = budget("ask");   // the limits live in governance/visual_budget.json and only go down
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log("FAIL", m); } };
const tick = () => new Promise((r) => setTimeout(r, 80));
// Every action the Ask tab offered on origin/main (collected from the rendered tab, both states).
const BEFORE = ["gmAsk", "gmAskChange", "gmAskCopy", "gmAskFb", "gmAskGwSave", "gmAskKeySave", "gmAskShowConn", "gmGuardScan",
  "gmIntelAsk", "gmIntelGo"];
const BEFORE_IDS = ["askQ", "askBtn", "askOut", "askFb", "askStatus", "askOff", "askConn", "askMoreTools", "askGuardCard", "askIntelCard",
  "guardQ", "intelQuestion", "intelItems", "intelVocab", "askGwIn", "askKeyIn"];
let posts = 0;
const d = new JSDOM(html, { runScripts: "dangerously", url: "https://hub.securax.localhost/", pretendToBeVisual: true,
  beforeParse(w) { w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
    w.matchMedia = (q) => ({ matches: /max-width/.test(q), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("sovP", JSON.stringify({ name: "Test Person", dob: "1990-01-01", country: "IN" }));
    w.localStorage.setItem("gm_ask_hist", JSON.stringify([{ t: Date.now() - 864e5, q: "Fake question about a fake loan" }])); } });
const CTRL = "button,input,select,textarea,a[href],summary,[data-gm],[data-onclick]";
function hidden(w, el, root) {
  for (let p = el; p && p !== root.parentElement; p = p.parentElement) {
    if (p.hidden || (p.style && p.style.display === "none") || w.getComputedStyle(p).display === "none") return true;
    if (p !== el && p.tagName === "DETAILS" && !p.open && !(el.tagName === "SUMMARY" && el.parentElement === p)) return true;
  }
  return false;
}
function folds(el, root) { let n = 0; for (let p = el.parentElement; p && p !== root; p = p.parentElement) if (p.tagName === "DETAILS" && !p.open && !(el.tagName === "SUMMARY" && el.parentElement === p)) n++; return n; }
function visibleControls(w, root) {
  const seen = new Set();
  return [...root.querySelectorAll(CTRL)].filter((e) => { if (hidden(w, e, root)) return false; const k = e.closest("button,summary") || e; if (seen.has(k)) return false; seen.add(k); return true; });
}
function longParas(w, root) {
  const out = [];
  root.querySelectorAll("p,div,span,li,label,b,small,h2,h3,h4").forEach((el) => {
    if (hidden(w, el, root)) return;
    const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(" ").trim();
    if (own.split(/\s+/).filter(Boolean).length > BUD.paragraph_words) out.push(own.slice(0, 80));
  });
  return out;
}
const label = (e) => (e.textContent || e.placeholder || e.id || e.tagName).trim().slice(0, 20);
setTimeout(async () => {
  const w = d.window, doc = w.document;
  try {
    w.gmNavGo("ask"); await tick();   // let the first readiness check (offline) settle
    const sec = () => doc.querySelector("#sections .section.active");
    // 1. A laptop answers: the box leads
    w.fetch = (u, o) => { if (o && o.method === "POST") posts++; return Promise.resolve({ ok: true, json: () => Promise.resolve({}) }); };
    w.gmAskPing(); await tick();
    let s = sec(), vis = visibleControls(w, s);
    ok(vis.length <= BUD.controls, "with a laptop: at most " + BUD.controls + " controls before any fold, budget (got " + vis.length + ": " + vis.map(label).join(" | ") + ")");
    ok(vis[0] && vis[0].id === "askQ", "with a laptop: the question box is the first control (got " + (vis[0] && label(vis[0])) + ")");
    let prim = vis.filter((e) => e.matches(".sx-b-fill, .btn.primary, .btn-p"));
    ok(prim.length === 1 && prim[0].id === "askBtn" && /Send/.test(prim[0].textContent), "with a laptop: exactly one primary, Send (got " + prim.map(label).join("|") + ")");
    const promise = s.querySelector(".info");
    ok(promise && /nothing leaves your machines/.test(promise.textContent) && promise.textContent.trim().split(/\s+/).length <= 12, "the privacy promise is one short sentence");
    const st = [...s.querySelectorAll("#askStarters [data-gm=gmAskStarter]")];
    ok(st.length >= 1 && st.length <= 4, "one to four starters (got " + st.length + ")");
    ok(st.every((b) => b.textContent.length <= 80), "each starter is short");
    const lp = longParas(w, s);
    ok(lp.length === 0, "with a laptop: no paragraph over " + BUD.paragraph_words + " words: " + lp.join(" / "));
    // a starter fills the box and picks who answers; nothing is sent until Send
    const q = doc.getElementById("askQ");
    if (st[0]) st[0].click();
    ok(q.value === st[0].getAttribute("data-arg") && posts === 0, "a starter fills the box and sends nothing (posts " + posts + ")");
    w.gmAskStarter("How do I invest my money and grow my savings?");
    ok(/Finance|CFO/.test(doc.getElementById("askWho").textContent), "a starter picks who answers from its words");
    // recent questions: one fold inside More tools, one tap to ask again
    const hist = doc.getElementById("askHist");
    ok(hist && doc.getElementById("askMoreTools").contains(hist) && /Fake question about a fake loan/.test(hist.textContent), "recent questions wait inside More tools");
    // 2. No laptop (the phone on its own): the on-device decision tool leads
    w.fetch = () => Promise.reject(new Error("offline"));
    w.gmAskPing(); await tick();
    s = sec(); vis = visibleControls(w, s);
    ok(vis.length <= BUD.controls, "with no laptop: at most " + BUD.controls + " controls before any fold, budget (got " + vis.length + ": " + vis.map(label).join(" | ") + ")");
    ok(vis[0] && vis[0].id === "intelQuestion", "with no laptop: the decision box is the first control (got " + (vis[0] && label(vis[0])) + ")");
    prim = vis.filter((e) => e.matches(".sx-b-fill, .btn.primary, .btn-p"));
    ok(prim.length === 1 && prim[0].hasAttribute("data-intel-ask"), "with no laptop: exactly one primary, Keep this question (got " + prim.map(label).join("|") + ")");
    const nw = wordsShown(s, (el, r) => !hidden(w, el, r));
    ok(nw <= BUD.words, "with no laptop: at most " + BUD.words + " words, budget (got " + nw + ")");
    ok(longParas(w, s).length === 0, "with no laptop: no paragraph over " + BUD.paragraph_words + " words: " + longParas(w, s).join(" / "));
    ok(!hidden(w, doc.getElementById("askOff"), s), "with no laptop: the one quiet set-up line shows");
    // reachability: every earlier action, behind at most one fold (two taps)
    const all = [...s.querySelectorAll("[data-gm],[data-onclick]")];
    const missing = BEFORE.filter((fn) => !all.some((e) => (((e.getAttribute("data-gm") || "") + " " + (e.getAttribute("data-onclick") || "")).indexOf(fn) >= 0) && folds(e, s) <= 1));
    ok(missing.length === 0, "every earlier action is within two taps (missing: " + missing.join(", ") + ")");
    ok(BEFORE_IDS.every((id) => s.querySelectorAll("#" + id).length === 1), "every earlier element is still here once: " + BEFORE_IDS.filter((id) => s.querySelectorAll("#" + id).length !== 1).join(", "));
    ok(s.querySelectorAll('#askConn a[href^="https://"]').length === 4, "the four estate links are still inside Connection");
    // back with a laptop: the tools fold away again and Keep is quiet again
    w.fetch = () => Promise.resolve({ ok: true });
    w.gmAskPing(); await tick();
    ok(!doc.getElementById("askMoreTools").open && !doc.querySelector("[data-intel-ask]").classList.contains("sx-b-fill"), "with a laptop again: the tools fold and Keep is quiet");
    // phone-friendly: 16 px box, tokens only
    const css = [...doc.querySelectorAll("style")].map((x) => x.textContent).join("\n");
    ok(/\.gm-ask \.gm-ask-q\{[^}]*font-size:16px/.test(css), "the question box is 16 px text (no zoom on a phone)");
    const block = (css.match(/\.gm-ask \.gm-ask-q\{[^]*?\[data-intel-ask\]\.sx-b-fill\{[^}]*\}/) || [""])[0];
    ok(block && !/#[0-9a-f]{3,6}\b/i.test(block), "the new Ask styles use tokens only");
    // the trust rails are untouched: the question still goes only to the person's own gateway
    ok(/\/v1\/chat\/completions/.test(String(w.gmAsk)) && /askGw\(\)/.test(String(w.gmAsk)), "Send still goes only to the person's own gateway");
  } catch (e) { fail++; console.log("FAIL threw", e && e.stack); }
  console.log("test321 ask calm: " + pass + " passed, " + fail + " failed");
  process.exit(fail ? 1 : 0);
}, 1500);
