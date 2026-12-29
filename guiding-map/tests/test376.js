// test376: each pending agent ticket waits at the top of the Inbox as one calm yes/no card drawn only from the ticket's
// own fields (purpose, cap, count, expiry, tier), never AI text (owner 2026-12-22; queue id ticket-card, slice 2 of 5).
// The card keeps the shown hash, Allow refuses if the ticket changed since it was shown, Not now leaves nothing allowed,
// riskiest tier first, and T4 has no Allow. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const prof = { name: "Fake Person", dob: "1990-05-15", country: "India", cur: "INR", gross: 200000, net: 150000, exp: 90000, sav: 300000,
  kids: [], ret: 60, example: false, earners: 1, loans: [] };
const boot = (seed) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(prof));
    Object.keys(seed || {}).forEach((k) => w.localStorage.setItem(k, JSON.stringify(seed[k])));
    w.matchMedia = () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    w.confirm = () => { throw new Error("no Are you sure: Undo instead"); }; w.alert = () => {}; w.scrollTo = () => {};
    w.fetch = () => Promise.reject(new Error("offline"));
  } });
const dom = boot({});
const box = (w, card) => { const d = w.document.createElement("div"); d.innerHTML = card; w.document.body.appendChild(d); return d; };
setTimeout(() => {
  try {
    const w = dom.window, T = w.gmTicket;
    if (!T || typeof T.make !== "function") throw new Error("window.gmTicket is missing");
    const EXP = "2026-12-31T23:59:59.000Z";
    const mk = (purpose, scopes) => T.make({ purpose, scopes, expiry: EXP });

    ok("window.gmTicketCard is exposed", typeof w.gmTicketCard === "function");
    if (typeof w.gmTicketCard !== "function") throw new Error("window.gmTicketCard is missing");
    const P_HTML = 'Pay <b>rent</b> and <a href="https://bad.example/x">visit</a>';
    const A = mk(P_HTML, { payments: { max_inr: 20000, max_count: 3 } });
    const cardHTML = w.gmTicketCard(A);
    const card = box(w, cardHTML).firstChild;
    ok("card shows the purpose as plain escaped text, not markup or a link",
      card.textContent.indexOf(P_HTML) >= 0 && !card.querySelector("b") && !card.querySelector("a") && cardHTML.indexOf("onclick") < 0,
      card.innerHTML);
    ok("card keeps shownHash = the ticket hash", card.getAttribute("data-shown-hash") === A.hash, card.getAttribute("data-shown-hash") + " vs " + A.hash);
    ok("card names the purpose, cap, count and expiry in plain words",
      card.textContent.indexOf("20,000") >= 0 && card.textContent.indexOf("3") >= 0 && card.textContent.indexOf("31 Dec 2026") >= 0, card.textContent);
    const allowBtn = card.querySelector('[data-gm="gmTicketAllow"]'), notNowBtn = card.querySelector('[data-gm="gmTicketNotNow"]');
    ok("Allow and Not now each use data-gm, no inline onclick", !!allowBtn && !!notNowBtn && cardHTML.indexOf("onclick") < 0);

    // Allow succeeds when the ticket is unchanged, and marks it allowed.
    w.localStorage.removeItem("gm_tickets_allowed");
    w.localStorage.setItem("gm_tickets_pending", JSON.stringify([A]));
    const c1 = box(w, w.gmTicketCard(A));
    c1.querySelector('[data-gm="gmTicketAllow"]').click();
    const afterAllow = JSON.parse(w.localStorage.getItem("gm_tickets_pending") || "[]");
    const allowed = JSON.parse(w.localStorage.getItem("gm_tickets_allowed") || "[]");
    ok("Allow on an unchanged ticket removes it from pending and records it as allowed",
      afterAllow.length === 0 && allowed.length === 1 && allowed[0] === A.hash, JSON.stringify({ afterAllow, allowed }));

    // Allow refuses if the pending ticket changed since the card was shown.
    w.localStorage.removeItem("gm_tickets_allowed");
    w.localStorage.setItem("gm_tickets_pending", JSON.stringify([A]));
    const c2 = box(w, w.gmTicketCard(A));
    const B = mk("Pay a different fake bill", { payments: { max_inr: 20000, max_count: 3 } });
    w.localStorage.setItem("gm_tickets_pending", JSON.stringify([B]));
    c2.querySelector('[data-gm="gmTicketAllow"]').click();
    const stillPending = JSON.parse(w.localStorage.getItem("gm_tickets_pending") || "[]");
    const allowed2 = JSON.parse(w.localStorage.getItem("gm_tickets_allowed") || "[]");
    ok("Allow refuses if the ticket changed since it was shown",
      stillPending.length === 1 && stillPending[0].hash === B.hash && allowed2.length === 0,
      JSON.stringify({ stillPending, allowed2 }));

    // Not now leaves nothing allowed.
    const N = mk("Send a fake reminder", { reminder: {} });
    w.localStorage.removeItem("gm_tickets_allowed");
    w.localStorage.setItem("gm_tickets_pending", JSON.stringify([N]));
    const c3 = box(w, w.gmTicketCard(N));
    c3.querySelector('[data-gm="gmTicketNotNow"]').click();
    const pending3 = JSON.parse(w.localStorage.getItem("gm_tickets_pending") || "[]");
    const allowed3 = JSON.parse(w.localStorage.getItem("gm_tickets_allowed") || "[]");
    ok("Not now removes the pending card and leaves nothing allowed", pending3.length === 0 && allowed3.length === 0,
      JSON.stringify({ pending3, allowed3 }));

    // Riskiest tier first at the top of the Inbox.
    const T1 = mk("Send a fake reminder", { reminder: {} });
    const T3 = mk("Move fake money", { transfer: {} });
    w.localStorage.setItem("gm_tickets_pending", JSON.stringify([T1, T3]));
    const inbox = w.inboxHTML();
    const i3 = inbox.indexOf("Move fake money"), i1 = inbox.indexOf("Send a fake reminder"), iSearch = inbox.indexOf('id="ibFind"');
    ok("two pending tickets show T3 above T1", i3 >= 0 && i1 >= 0 && i3 < i1, i3 + " " + i1);
    ok("pending cards sit at the top of the Inbox", i3 >= 0 && iSearch >= 0 && i3 < iSearch, i3 + " " + iSearch);

    // T4: no Allow, only the plain warning.
    const T4 = mk("Make a fake will", { will: {} });
    const card4 = box(w, w.gmTicketCard(T4)).firstChild;
    ok("a T4 ticket shows no Allow, only the plain warning",
      !card4.querySelector('[data-gm="gmTicketAllow"]') && card4.textContent.indexOf("This can't be handed to an agent") >= 0,
      card4.innerHTML);
  } catch (err) { F++; e.push("threw: " + (err && err.stack || err)); }
  console.log("test376 agent ticket card: " + P + " passed, " + F + " failed");
  if (F) { e.forEach((x) => console.log("  FAIL " + x)); process.exitCode = 1; }
  process.exit();
}, 1500);
