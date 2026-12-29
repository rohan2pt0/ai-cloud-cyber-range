// test337: the first tap never fails (queue lifeos-ask-offline, owner 2026-12-15; friction kz1-ask-without-laptop).
// On the Ask tab, Send is the primary action only once a model is known to answer. While the app is still looking for the
// laptop, or when the laptop does not answer, the one primary is what works on the phone now (Keep this question), and
// the status line, in plain words, sits above it. Every control shown acts. Fake data and a fake estate only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const prof = { name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  nw: 2500000, kids: [], loans: [], ret: 60, tsav: 20, example: false };
let pending = null;   // a health check that never settles until the test lets it
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof)); w.localStorage.setItem("gm_mine_done", "true");
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => new Promise((res, rej) => { pending = { res, rej }; });
  } });
const tick = () => new Promise((r) => setTimeout(r, 80));
function hidden(w, el, root) {
  for (let p = el; p && p !== root.parentElement; p = p.parentElement) {
    if (p.hidden || (p.style && p.style.display === "none") || w.getComputedStyle(p).display === "none") return true;
    if (p !== el && p.tagName === "DETAILS" && !p.open && !(el.tagName === "SUMMARY" && el.parentElement === p)) return true;
  }
  return false;
}
const primaries = (w, s) => [...s.querySelectorAll(".sx-b-fill, .btn.primary, .btn-p")].filter((b) => !hidden(w, b, s));
const before = (w, a, b) => !!(a && b && (a.compareDocumentPosition(b) & w.Node.DOCUMENT_POSITION_FOLLOWING));
const JARGON = /gateway|endpoint|localhost|healthz|http|estate|model|offline|unreachable|error|failed/i;
setTimeout(async () => {
  const w = dom.window, doc = w.document;
  try {
    const sec = () => doc.querySelector("#sections .section.active");
    const check = (state) => {
      const s = sec(), prim = primaries(w, s), st = doc.getElementById("askStatus");
      ok(state + ": exactly one visible primary", prim.length === 1, prim.map((b) => b.textContent.trim()).join("|"));
      ok(state + ": the primary is the on-phone Keep, not the model Ask", prim[0] && prim[0].hasAttribute("data-intel-ask") && prim[0].getAttribute("data-gm") !== "gmAsk");
      ok(state + ": no visible primary sends to the model", !prim.some((b) => b.getAttribute("data-gm") === "gmAsk" || b.id === "askBtn"));
      ok(state + ": the status line shows", !!st && !hidden(w, st, s));
      ok(state + ": the status line comes before the primary in the page", before(w, st, prim[0]));
      ok(state + ": the status says the laptop and what still works, in plain words",
        /laptop/i.test(st.textContent) && /work/i.test(st.textContent) && !JARGON.test(st.textContent), st && st.textContent.trim());
      ok(state + ": the status holds no control of its own", st.querySelectorAll("button,a,input,[data-onclick],[data-gm]").length === 0);
      // every control shown acts: each data-gm names a real function, and Keep says something even when the box is empty
      const dead = [...s.querySelectorAll("[data-gm]")].filter((b) => !hidden(w, b, s) && typeof w[b.getAttribute("data-gm")] !== "function");
      ok(state + ": every shown button has an action", dead.length === 0, dead.map((b) => b.getAttribute("data-gm")).join(","));
      doc.getElementById("intelQuestion").value = "";
      prim[0].click();
      ok(state + ": Keep with an empty box says what to do", /Type the decision/.test(doc.getElementById("intelAskOut").textContent));
      const off = doc.getElementById("askOff");
      ok(state + ": the one set-up line shows and opens Connection", !hidden(w, off, s) && (off.querySelector("[data-gm]").click(), doc.getElementById("askConn").open === true));
      doc.getElementById("askConn").open = false;
    };

    // 1. Not known yet: the health check has not answered
    w.goTab("ask"); await tick();
    ok("the first health check is under way", !!pending);
    check("not known yet");
    ok("not known yet: the status says it is looking", /Looking for your laptop/.test(doc.getElementById("askStatus").textContent));

    // 2. The laptop does not answer
    pending.rej(new Error("no route")); await tick();
    check("laptop off");
    ok("laptop off: the status says so kindly", /Your laptop is off/.test(doc.getElementById("askStatus").textContent));

    // 3. A fake estate whose model answers: Send leads again, the status sits under it as before
    w.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
    w.gmAskPing(); await tick();
    let s = sec(), prim = primaries(w, s);
    ok("model answers: exactly one primary, Send", prim.length === 1 && prim[0].id === "askBtn" && prim[0].getAttribute("data-gm") === "gmAsk", prim.map((b) => b.textContent.trim()).join("|"));
    ok("model answers: the question box shows", !hidden(w, doc.getElementById("askQ"), s));
    ok("model answers: Keep is quiet again", !doc.querySelector("[data-intel-ask]").classList.contains("sx-b-fill"));
    ok("model answers: the status says ready", /Ready/.test(doc.getElementById("askStatus").textContent));

    // 4. The laptop is there but its AI is still starting: Send waits, the phone tools lead
    w.fetch = () => Promise.resolve({ ok: false, status: 503 });
    w.gmAskPing(); await tick();
    check("AI starting");
    ok("AI starting: the status says it is starting", /starting/.test(doc.getElementById("askStatus").textContent));

    // 5. The code holds no new inline handler on the status line
    ok("the status line is built without an inline onclick", !/askStatusHTML\([^)]*onclick/.test(String(w.gmAskPing)));
  } catch (x) { F++; e.push("threw " + (x && x.stack)); }
  console.log("test337 the first tap never fails: " + P + " passed, " + F + " failed");
  e.forEach((m) => console.log("  FAIL " + m));
  process.exit(F ? 1 : 0);
}, 1500);
