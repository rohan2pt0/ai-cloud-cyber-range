/* The example life (owner 2026-12-29: "they just want to explore app with dummy data without adding any details"). Opened with ?demo. It lives
   in memory only: the real life on this device is not read, nothing is saved, and nothing can leave or arrive, because every way out is shut
   here, before anything else runs. A page on the person's own machine pairs itself, and a made-up family must never reach a real one.
   Everybody and everything in it is invented. Held by tests/test_first_minute.js. */
(function () {
  "use strict";
  var K = window.SXKeep;
  if (!K || !K.demo) return;   // shared/keep.js has already put a copy in memory in place of the real store, before anything else ran
  var no = function () { return Promise.reject(new TypeError("This is the example life: nothing is sent.")); };
  window.fetch = no; window.WebSocket = function () { throw new Error("example"); }; window.XMLHttpRequest = function () { throw new Error("example"); };
  try { Object.defineProperty(navigator, "sendBeacon", { value: function () { return false; }, configurable: true }); } catch (e) { /* not there */ }

  var DAY = 864e5, now = new Date(), two = function (n) { return (n < 10 ? "0" : "") + n; };
  function day(n) { var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + n); return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate()); }
  function born(years, plus) { var d = new Date(now.getFullYear() - years, now.getMonth(), now.getDate() + (plus || 40)); return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate()); }
  var zone = ""; try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { /* unknown */ }
  var india = /^Asia\/(Kolkata|Calcutta)$/.test(zone), m = india ? 1 : 0.05;                // the same family anywhere, in money that reads right there
  function r(x) { return Math.round(x * m); }
  function put(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
  put("sovP", { name: "Maya", dob: born(36), country: india ? "India" : "", city: "", cur: india ? "INR" : "USD", gross: r(150000), net: r(120000), exp: r(85000), sav: r(260000), nw: r(2400000), rent1: 0, rent2: 0,
    pname: "Arun", pdob: born(38, 90), psal: r(70000), parents: true, earners: 2,
    mine: { epf: r(600000), nps: r(150000), ppf: r(250000), mf: r(500000), fd: r(100000), term: r(10000000), health: r(1000000) },
    partner: { gross: r(85000), net: r(70000), epf: r(300000), nps: 0, ppf: r(100000), mf: r(250000), fd: r(150000), term: 0, health: r(500000) },
    kids: [{ name: "Tara", dob: born(7, 12) }], loans: [{ type: "Home Loan", remaining: r(2800000), rate: 8.5, emi: r(27000), tenure: 180 }], ret: 60, tsav: 30,
    dream: "A calm home, and work I am proud of", goal: "Six months of cover, and Tara's school paid for", example: false });
  var daily = {}, i, t;
  for (i = 1; i <= 24; i++) { t = ["sl", "ex", "rd"].filter(function (x, n) { return (i * 7 + n * 5) % 4; }); daily[day(-i)] = t; }
  put("sovS", { checked: {}, vals: {}, valsAt: {}, archived: [], pts: 140, daily: daily, wheel: null, commits: [], pdMatch: false, wheelBase: null, theme: undefined,
    okrs: [{ o: "Six months of cover if one income stops", at: +now - 40 * DAY, krs: [{ t: "Save every month on pay day", v: 0.5, at: +now - 40 * DAY }, { t: "Pause two things we do not use", v: 1, at: +now - 40 * DAY }] },
      { o: "More evenings together", at: +now - 20 * DAY, krs: [{ t: "Phones away at dinner, five days a week", v: 0.4, at: +now - 20 * DAY }] }] });
  put("gm_life", { age: "36", sage: "38", minc: String(r(190000)), inc: String(Math.round(r(190000) * 12 / 1e4) / 10), nw: String(Math.round(r(2400000) / 1e4) / 10), k1: "7", page: "66" });
  put("gm_inbox", [{ id: "demo-1", t: "Renew Arun's passport", next: "Book the appointment", due: day(41), kind: "task", at: +now - 3 * DAY }, { id: "demo-2", t: "Car insurance renewal", next: "Compare two quotes", due: day(12), kind: "task", at: +now - 2 * DAY },
    { id: "demo-3", t: "Tara's school fee, term 3", next: "Pay from the joint account", due: day(6), kind: "task", at: +now - DAY },
    { id: "demo-4", t: "Call Dad every week", next: "Call Dad", due: day(2), kind: "action", rep: { u: "w", n: 1 }, at: +now - DAY }]);
  put("gm_facts", { stages: ["salaried"], stage: "salaried", salaried: true, business: false, partner: true, kids: true, home: true, parents: true });
  put("gm_health", { m: [{ id: "demo-m1", n: "Vitamin D", per: 1, left: 12, at: day(-6) }], t: [{ k: "hba1c", v: 5.9, u: "%", d: day(-400) }, { k: "hba1c", v: 5.6, u: "%", d: day(-30) }, { k: "ldl", v: 138, u: "mg/dL", d: day(-400) }, { k: "ldl", v: 121, u: "mg/dL", d: day(-30) }] });
  put("gm_people", [{ n: "Leela (aunt)", m: new Date(+now + 9 * DAY).getMonth() + 1, d: new Date(+now + 9 * DAY).getDate() }]);
  ["gm_mine_done", "gm_quick_done"].forEach(function (k) { put(k, true); });

  function bar() {
    if (document.getElementById("sxDemo") || !document.body) return;
    var b = document.createElement("div"), s = document.createElement("span"), a = document.createElement("button");
    b.id = "sxDemo"; b.setAttribute("role", "region"); b.setAttribute("aria-label", "Example life");
    b.style.cssText = "position:fixed;z-index:430;inset-inline-start:12px;bottom:calc(90px + env(safe-area-inset-bottom));display:flex;align-items:center;justify-content:space-between;gap:10px;width:min(calc(100vw - 24px),400px);box-sizing:border-box;padding:4px 4px 4px 16px;border-radius:999px;background:#1b1a18;color:#fff;font:600 15px/1.25 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35)";
    s.textContent = "Example. Nothing is saved"; a.type = "button"; a.textContent = "Start mine";
    a.style.cssText = "min-height:44px;padding:0 16px;border:0;border-radius:999px;background:#fff;color:#1b1a18;font:700 15px/1 system-ui,sans-serif;cursor:pointer;white-space:nowrap";
    a.addEventListener("click", function () { location.replace(location.pathname); });
    b.appendChild(s); b.appendChild(a); document.body.appendChild(b);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bar); else bar();
})();
