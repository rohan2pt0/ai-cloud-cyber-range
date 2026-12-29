// test354: the wide overview (owner 2026-12-21, queue lifeos-wide-overview). At 1024 px and wider the Life OS opens on one
// page of the whole life: a sidebar with the tabs, a greeting over a dusk sky and a grid of cards, each read from the engine
// that owns its figure (the Wheel, gm_trail, Today's next step and the daily three, gmMoney, gmRetirePlan, okrGrade, the
// money format). A phone (390 px) is unchanged: no sidebar, no overview, the same budgets. Each card has an empty state, the
// one filled action is Today's next step, and in Global USD no ₹ appears. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
const { budget, wordsShown } = require("./visual_budget");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const ops = fs.readFileSync(path.join(__dirname, "..", "ops.js"), "utf8");
const prof = { name: "Fake Person", dob: "1988-07-20", country: "India", cur: "INR", gross: 250000, net: 180000, exp: 110000, sav: 600000,
  nw: 4500000, kids: [], ret: 60, example: false, earners: 1 };
const mq = (wide) => (q) => ({ matches: wide && /min-width:\s*1024px/.test(String(q)), media: String(q), addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
const ym = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
const now = new Date(), last = new Date(now.getFullYear(), now.getMonth() - 1, 1);
// the money year starts on 1 April (Local mode); a snapshot there, when it is before this month, gives "since 1 April"
const fy = new Date(now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1, 3, 1), fyKey = ym(fy), fyBefore = fyKey < ym(now);
const trail = { [ym(last)]: { sav: 10, fixed: 50000, life: 50, w: { career: 4, money: 5 }, nw: 4000000, inv: 20000 } };
if (fyBefore && fyKey !== ym(last)) trail[fyKey] = { sav: 10, fixed: 50000, nw: 3500000, inv: 15000 };
const rlx = (n) => { const x = n / 1e5; return "₹" + (x >= 100 ? (x / 100).toFixed(2) + " Cr" : x.toFixed(1) + "L"); };
const boot = (p, wide, seed) => new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) {
    w.localStorage.setItem("sovP", JSON.stringify(p)); w.localStorage.setItem("gm_simple", "false"); w.localStorage.setItem("gm_mine_done", "true");
    w.localStorage.setItem("gm_quick_done", "true"); w.localStorage.setItem("gm_calm_v", "2");
    Object.keys(seed || {}).forEach((k) => w.localStorage.setItem(k, JSON.stringify(seed[k])));
    w.matchMedia = mq(wide);
    w.confirm = () => false; w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
  } });
const txt = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");
const dW = boot(prof, true, { gm_trail: trail }), dP = boot(prof, false), dE = boot(Object.assign({}, prof, { example: true }), true),
  dU = boot(Object.assign({}, prof, { country: "", cur: "USD" }), true);
setTimeout(() => {
  try {
    // 1. wide: the sidebar and every card, with real figures from their engines
    const w = dW.window, d = w.document;
    [3, 6, 8, 7, 5, 9, 6, 8].forEach((v, i) => w.whl(i, v));                       // the Wheel, scored by taps
    w.S.okrs = [{ o: "Fake goal one", at: Date.now(), krs: [{ t: "Fake result A", b: 0, c: 6, g: 10 }, { t: "Fake result B", b: 0, c: 2, g: 10 }] }];
    w.store("sovS", w.S); w.goTab("home");
    ok("a wide screen opens with the sidebar and the overview", d.body.classList.contains("gm-wide") && !!d.getElementById("gmSide") && !!d.querySelector("#sections .sx-ov"), d.body.className);
    const doors = [...d.querySelectorAll("#gmSide [data-gm=gmSideGo]")].map((b) => b.getAttribute("data-arg"));
    ok("the sidebar holds the main tabs, the overview first", ["home", "today", "inbox", "okr", "money", "life", "wheel", "ask"].every((x) => doors.includes(x)) && doors[0] === "home", doors.join());
    ok("the rest fold under All screens", !!d.querySelector("#gmSide details.sx-side-more") && doors.includes("risk"), doors.length);
    const cards = ["sx-ov-hero", "sx-ov-areas", "sx-ov-focus", "sx-ov-life", "sx-ov-week", "sx-ov-money", "sx-ov-goalc", "sx-ov-time", "sx-ov-cap"];
    ok("every card renders", cards.every((c) => d.querySelector("#sections .sx-ov ." + c)), cards.filter((c) => !d.querySelector("." + c)).join());
    const avg = Math.round([3, 6, 8, 7, 5, 9, 6, 8].reduce((a, b) => a + b, 0) / 8 * 10);
    ok("the life score is the Wheel's average, of 100", w.gmWheelNow().life === avg && txt(d.querySelector(".sx-ov-life .sx-ov-rn b")) === String(avg), txt(d.querySelector(".sx-ov-life")));
    ok("its base is named: from 8 of 8 areas", /From 8 of 8 areas\./.test(txt(d.querySelector(".sx-ov-life .sx-ov-base"))) && w.gmLifeScore().score === avg && w.gmLifeScore().known === 8, txt(d.querySelector(".sx-ov-life .sx-ov-base")));
    ok("and its change is against last month's snapshot", txt(d.querySelector(".sx-ov-life")).includes("+" + (avg - 50) + " since last month"), txt(d.querySelector(".sx-ov-life")));
    const car = d.querySelector('.sx-ov-area[data-area="career"]');
    ok("an area tile shows its score and its change", txt(car) === "Career 3 of 10 −1 vs last month", txt(car));
    ok("an area with no history shows no change", !/vs last month/.test(txt(d.querySelector('.sx-ov-area[data-area="health"]'))), txt(d.querySelector('.sx-ov-area[data-area="health"]')));
    const nw = w.gmMoney().netWorth, x = nw / 1e5, nwTxt = "₹" + (x >= 100 ? (x / 100).toFixed(2) + " Cr" : x.toFixed(1) + "L");
    ok("net worth is gmMoney's, in the money format", txt(d.querySelector(".sx-ov-money .sx-ov-big")) === nwTxt, txt(d.querySelector(".sx-ov-money .sx-ov-big")) + " vs " + nwTxt);
    // the life score card says what the eight numbers above it mean, and does not print them again (owner 2026-12-26: 80/20)
    const known = w.gmOverview().areas.filter((a) => a.v !== null), least = Math.min(...known.map((a) => a.v)), low = d.querySelector(".sx-ov-life .sx-ov-low");
    ok("the life score names the area that needs the person most, one tap from it", !!low && known.some((a) => a.v === least && txt(low) === a.name + " needs you most" && low.getAttribute("data-arg") === "area:" + a.key), txt(low));
    ok("each area's score is shown once on the page, on its tile", !d.querySelector(".sx-ov-lbars") && d.querySelectorAll(".sx-ov-area").length === known.length);
    // the vital few first, the four opened now and then under one line, nothing lost
    const seq = [...d.querySelectorAll("#sections .sx-ov > *")].map((x) => (/sx-ov-(hero|areas|focus|life|week|cap|money|fi|goalc|time|more)\b/.exec(x.className) || [])[1]).filter(Boolean).join();
    ok("the first screen holds the next step, the life score, the week and what is coming, in that order", seq === "hero,areas,focus,life,week,time,money,fi,goalc,cap,more", seq);
    const more = d.querySelector("details.sx-ov-more");
    ok("priorities, energy, family office and legacy fold under one line", !!more && !more.open && more.querySelectorAll(".sx-ov-more-g > section").length === 4 && !!more.querySelector(".sx-ov-mx") && !!more.querySelector(".sx-ov-te"), more && more.querySelectorAll("section").length);
    more.open = true; more.dispatchEvent(new w.Event("toggle")); w.renderAll();
    ok("opened once, it stays open", d.querySelector("details.sx-ov-more").open === true); w.localStorage.setItem("gm_ov_more", "false"); w.renderAll();
    // the net worth card: the year so far from gm_trail, owned and owed from the one money model
    const mn = w.gmMoneyNow(), nwc = d.querySelector(".sx-ov-money");
    ok("owned and owed come from the money model (owned less owed is net worth)", mn.assets - mn.liab === w.gmMoney().netWorth && txt(nwc.querySelector(".sx-ov-nwl div:first-child dd")) === rlx(mn.assets), txt(nwc.querySelector(".sx-ov-nwl")));
    const base = fyBefore ? (trail[fyKey] || trail[ym(last)]).nw : null, since = nwc.querySelector(".sx-ov-since");
    if (fyBefore) {
      const ch = mn.nw - base;
      ok("the change since 1 April is an amount with its base named", !!since && txt(since) === (ch >= 0 ? "+" : "−") + rlx(Math.abs(ch)) + " since 1 April, from " + rlx(base), txt(since));
      ok("no bare percent on the net worth card", !/%/.test(txt(nwc)), txt(nwc));
      const sp = nwc.querySelector("svg.sx-ov-spark");
      ok("a sparkline of the monthly snapshots, with a text summary", !!sp && sp.getAttribute("role") === "img" && /^Net worth by month: .*now ₹/.test(sp.getAttribute("aria-label")) && !!sp.querySelector("title"), sp && sp.getAttribute("aria-label"));
      const invSum = Object.keys(JSON.parse(w.localStorage.getItem("gm_trail"))).filter((k) => k >= fyKey).reduce((a, k) => a + (JSON.parse(w.localStorage.getItem("gm_trail"))[k].inv || 0), 0);
      ok("invested since 1 April adds the months recorded", txt(nwc.querySelector(".sx-ov-nwl div:last-child dd")).startsWith(rlx(invSum)), txt(nwc.querySelector(".sx-ov-nwl div:last-child")) + " vs " + rlx(invSum));
    } else ok("in April there is no earlier month yet: no change line", !since);
    const R = w.gmRetirePlan(w.P);
    ok("the way to freedom is the retirement engine's progress", R.ok && txt(d.querySelector(".sx-ov-fi .sx-ov-rn b")) === String(R.progress), R.progress);
    const bar = d.querySelector(".sx-ov-goals li .sx-ov-bar i");
    ok("a goal's bar is its grade (okrGrade)", !!bar && bar.style.width === Math.round(w.okrGrade(0) * 100) + "%", bar && bar.style.width);
    ok("and says its results on track", txt(d.querySelector(".sx-ov-goals .sx-ov-gr b")) === "1 of 2", txt(d.querySelector(".sx-ov-goals")));
    const O = w.gmOverview();
    ok("This week counts the results on track", O.week.krOn === 1 && O.week.krAll === 2 && txt(d.querySelector(".sx-ov-week")).includes("1 of 2"), txt(d.querySelector(".sx-ov-week")));
    ok("the timeline starts at Now and shows dated milestones", txt(d.querySelector(".sx-ov-tl li")).startsWith("Now") && d.querySelectorAll(".sx-ov-tl li").length >= 2, txt(d.querySelector(".sx-ov-tl")));
    ok("the milestones come in date order", O.timeline.every((t, i) => !i || O.timeline[i - 1].d <= t.d), O.timeline.map((t) => t.t).join(" | "));
    ok("quick capture has five kinds", [...d.querySelectorAll(".sx-ov-capb")].map((b) => b.getAttribute("data-arg")).join() === "note,task,goal,spend,idea");
    ok("buttons on the whole overview stay within the wide budget", d.querySelectorAll("#sections .sx-ov button").length <= budget("overview_wide").buttons, d.querySelectorAll("#sections .sx-ov button").length);
    const prim = [...d.querySelectorAll("#sections .sx-ov .btn-p, #sections .sx-ov .btn.btn-p")];
    ok("one filled action, and it is Today's next step", prim.length === 1 && !!prim[0].closest(".sx-ov-focus") && O.next && prim[0].textContent === O.next.btn, prim.length);
    ok("no inline handler on the overview or the sidebar", !d.querySelector("#sections .sx-ov [data-onclick], #gmSide [data-onclick]"));
    ok("the greeting sits on the sky, no photo", !!d.querySelector('.sx-ov-hero.sx-dusk[data-ov-sky="1"]') && !d.querySelector(".sx-ov img"));
    ok("the sky is the estate's own physical sky, drawn once (SXSky.vista)", typeof w.SXSky.vista === "function" && w.SXSky.vista(400, 200) === null, "jsdom has no canvas: the CSS dusk stays");
    ok("no mission written: none shown (never invented)", !d.querySelector(".sx-ov-quote"));
    w.localStorage.setItem("gm_mission", JSON.stringify("Fake mission line for the test")); w.goTab("home");
    ok("the person's own mission line shows under the greeting", txt(d.querySelector(".sx-ov-quote p")) === "\u201cFake mission line for the test\u201d", txt(d.querySelector(".sx-ov-quote")));
    w.localStorage.removeItem("gm_mission"); w.goTab("home");
    ok("each area tile wears its own accent token", [...d.querySelectorAll(".sx-ov-area")].every((t) => t.getAttribute("style") === "--sx-ov-c:var(--sx-area-" + t.getAttribute("data-area") + ")"));
    ok("the timeline ends in a flag", !!d.querySelector(".sx-ov-tl li.sx-ov-end i svg"));
    // one tap ticks a daily habit, and the card says so
    d.querySelector('.sx-ov-hab .sx-check[data-arg]').click();
    ok("one tap ticks the first of the daily three", w.todayChecks().includes("ex") && /1 of 3 done/.test(txt(d.querySelector(".sx-ov-focus"))), txt(d.querySelector(".sx-ov-focus .sx-ov-k2")));
    const snap = JSON.parse(w.localStorage.getItem("gm_trail"))[ym(now)];
    ok("this month's snapshot keeps the Wheel for next month's change", snap && typeof snap.life === "number" && snap.w && typeof snap.w.career === "number" && snap.sav !== undefined, JSON.stringify(snap));
    w.whl(0, 9); w.goTab("home");
    ok("taken once a month (a rescore later does not move it)", JSON.parse(w.localStorage.getItem("gm_trail"))[ym(now)].life === snap.life && w.gmLifeScore().score !== snap.life, JSON.stringify(snap));
    w.whl(0, 3); w.goTab("home");
    // the keyboard moves through the sidebar
    const sb = [...d.querySelectorAll("#gmSide .sx-side-b")]; sb[0].focus();
    sb[0].dispatchEvent(new w.KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    ok("Down moves to the next door", d.activeElement === sb[1], d.activeElement && d.activeElement.textContent);
    d.querySelector('#gmSide [data-arg="today"]').click();
    ok("a door opens its tab beside the sidebar", w.curTab === "today" && !d.querySelector(".sx-ov") && d.querySelector('#gmSide [aria-current="page"]').getAttribute("data-arg") === "today", w.curTab);
    ok("and does not bounce back to the overview", (w.renderAll(), w.curTab === "today"));

    // 2. a phone: unchanged
    const p = dP.window, pd = p.document;
    ok("a phone has no sidebar and no wide frame", !pd.getElementById("gmSide") && !pd.body.classList.contains("gm-wide"), pd.body.className);
    // the open door is gold on a wide screen (owner 2026-12-22, from the mockup), through its own token; phones stay soft blue
    ok("the wide sidebar's open door is gold, from --sx-nav-chosen", /html:root body #gmSide \.sx-side-b\.on\{background:var\(--sx-nav-chosen-bg\);color:var\(--sx-nav-chosen\)/.test(html)
      && /#gmSide \.sx-side-b\.on \.sx-side-i\{color:var\(--sx-nav-chosen\)\}/.test(html));
    const navGold = (html.match(/[^{}"]*\{[^{}]*var\(--sx-nav-chosen[^{}]*\}/g) || []).map((r) => r.slice(0, r.indexOf("{")).trim());
    ok("only the sidebar (which a phone never gets) uses the gold token; the phone tabs do not", navGold.length > 0 && navGold.every((x) => /#gmSide /.test(x)) && !navGold.some((x) => /#gmNav|#tabBar/.test(x)) && !pd.getElementById("gmSide"), navGold.join(" | "));
    ok("a phone opens on Today", p.curTab === "today" && !pd.querySelector(".sx-ov"), p.curTab);
    p.goTab("home");
    ok("the overview never shows on a phone (it falls back to Today)", p.curTab === "today" && !pd.querySelector(".sx-ov"), p.curTab);
    const sec = pd.querySelector("#sections .section.active");
    const shown = (el) => { for (let q = el; q && q !== pd.body; q = q.parentElement) { if (q.tagName === "DETAILS" && !q.open && el.closest("summary") === null) return false; if (q.hidden) return false; } return true; };
    ok("Today on a phone stays inside its own budget", !!sec && wordsShown(sec, shown) <= budget("today").words_busy_day, sec && wordsShown(sec, shown));
    const bw = budget("overview_wide");
    ok("the overview has its own wide budget, separate from the phone's", bw.words > budget("today").words && budget("today").screens <= 1.8, JSON.stringify(bw));

    // 3. each card's empty state: a new person on example numbers, nothing scored, no goals
    const ed = dE.window.document;
    dE.window.goTab("home");
    ["sx-ov-areas", "sx-ov-life", "sx-ov-goalc", "sx-ov-week", "sx-ov-money"].forEach((c) => ok("empty state: " + c, ed.querySelector("." + c + '[data-empty="1"]'), c));
    ok("the areas invite one quick scoring (in the life card while the score is unknown)", ed.querySelectorAll('.sx-ov [data-gm="gmOvScore"]').length === 1, ed.querySelectorAll('.sx-ov [data-gm="gmOvScore"]').length);
    ok("example money is labelled and correctable", /Example numbers/.test(txt(ed.querySelector(".sx-ov-money"))) && !!ed.querySelector('.sx-ov-money [data-gm="gmOvProfile"]'));
    ok("no goals: one quiet way to set the first", !!ed.querySelector('.sx-ov-goalc [data-gm="gmOvGoal"]') && !ed.querySelector(".sx-ov-goalc .btn-p"));
    ok("the timeline and the focus have their empty lines too", /Nothing dated yet/.test(ops) && /Every layer of your foundations is done\. The three below/.test(ops));
    const first = ["sx-ov-hero", "sx-ov-areas", "sx-ov-focus", "sx-ov-life", "sx-ov-week"].map((c) => [...ed.querySelectorAll("." + c + " button, ." + c + " a, ." + c + " input")].length).reduce((a, b) => a + b, 0);
    ok("controls in the first rows stay within the wide budget", first <= bw.controls, first + " > " + bw.controls);
    ok("measured areas are labelled, for the person to correct", /from your numbers/.test(txt(ed.querySelector(".sx-ov-areas"))) || !ed.querySelector(".sx-ov-area"), txt(ed.querySelector(".sx-ov-areas")));

    // 4. Global USD: the money format, never a rupee
    const ud = dU.window.document; dU.window.goTab("home");
    const ut = txt(ud.querySelector("#sections .sx-ov"));
    // the never-0 rule for the life score: fewer than half the areas known shows "not known yet" and one quiet way to score the
    // rest; from half on, the average of the known areas only, with its base
    const uw = dU.window, L0 = uw.gmLifeScore();
    if (L0.known < 4) {
      const lc = ud.querySelector(".sx-ov-life");
      ok("too few areas known: the life score is not known yet", L0.score === null && /not known yet/.test(txt(lc.querySelector(".sx-ov-rn"))) && !/of 100/.test(txt(lc)), txt(lc));
      const q = lc.querySelector('[data-gm="gmOvScore"]');
      ok("one quiet action names how many are known", !!q && txt(q) === L0.known + " of 8 areas known · score the rest" && !lc.querySelector(".btn-p"), q && txt(q));
    } else ok("the fake USD profile already knows half its areas (nothing to check here)", true);
    const unk = []; for (let i = 0; i < 8 && uw.gmLifeScore().known < 5; i++) if (uw.wheelScore(i) === null) { uw.whl(i, 7); unk.push(i); }
    uw.goTab("home");
    const kv = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => uw.wheelScore(i)).filter(Boolean).map((x) => x.v), want = Math.round(kv.reduce((a, b) => a + b, 0) / kv.length * 10);
    ok("half or more known: the average of the known areas only, with its base", uw.gmLifeScore().score === want && txt(ud.querySelector(".sx-ov-life .sx-ov-rn b")) === String(want)
      && new RegExp("From " + kv.length + " of 8 areas").test(txt(ud.querySelector(".sx-ov-life .sx-ov-base"))), want + " / " + txt(ud.querySelector(".sx-ov-life")));
    ok("an unknown area says not scored, never 0", [...ud.querySelectorAll(".sx-ov-area")].every((x) => /Not scored/.test(txt(x)) || / [1-9]\d? of 10/.test(txt(x))), [...ud.querySelectorAll(".sx-ov-area")].map(txt).join("|"));
    ok("on a wide screen the + stands at the top right beside Search, clear of the cards, and stays there on scroll", /html body\.gm-wide #gmNoteFab\{[^}]*bottom:auto!important;inset-inline-end:118px[^}]*top:10px/.test(html) && /html body\.gm-wide #gmNoteFab:is\(\.gm-fab-away,\.gm-fab-under\)\{transform:none;opacity:1;visibility:visible/.test(html));
    const um = ud.querySelector(".sx-ov-money");
    ok("no history: no change line and no sparkline", !um.querySelector(".sx-ov-since") && !um.querySelector(".sx-ov-spark"), txt(um));
    ok("no history: invested says not known yet", /Invested since 1 April\s*not known yet/.test(txt(um)), txt(um));
    ok("no history: the life score shows no change", !/since last month/.test(txt(ud.querySelector(".sx-ov-life"))), txt(ud.querySelector(".sx-ov-life")));
    ok("example numbers keep no history", !JSON.stringify(JSON.parse(dE.window.localStorage.getItem("gm_trail") || "{}")).includes('"nw"'));
    ok("Global USD shows $ and no ₹", /\$/.test(txt(ud.querySelector(".sx-ov-money"))) && !/₹/.test(ut), txt(ud.querySelector(".sx-ov-money")));
    ok("no rupee sign is typed into the overview's code", !/₹|\\u20b9/i.test(ops.slice(ops.indexOf("The wide overview (owner 2026-12-21"), ops.indexOf("window.gmFitsTab = function"))));
    // liquid glass (owner 2026-12-22): the scrim is the least alpha at which every ink reads; the page goes glass only wide
    const S = w.SXSky;
    ok("the scrim solver: a dark scene needs no scrim for white words", S.glassAlpha([[10, 12, 30]], [[247, 248, 252]], [10, 13, 28], .14, 4.5) === .14);
    const aSun = S.glassAlpha([[250, 190, 110]], [[247, 248, 252], [205, 211, 226]], [10, 13, 28], .14, 4.5);
    ok("…a bright sunset behind white words needs a thicker dark scrim, never solid", aSun > .4 && aSun < .96, aSun);
    const mixed = (a) => { const b = [250, 190, 110].map((v, i) => v * (1 - a) + [10, 13, 28][i] * a), l = S.rlum(b), t = S.rlum([205, 211, 226]); return (t + .05) / (l + .05); };
    ok("…and the alpha it gives really reaches 4.5:1", mixed(aSun) >= 4.5, mixed(aSun));
    ok("…saturation is counted: a grey-blue backdrop saturated needs more scrim for dark words", S.glassAlpha([[63, 77, 84]], [[57, 65, 82]], [255, 255, 255], .2, 4.5, 1.8) >= S.glassAlpha([[63, 77, 84]], [[57, 65, 82]], [255, 255, 255], .2, 4.5, 1));
    ok("a test DOM (no canvas) keeps the tonal cards: no glass page", !d.body.classList.contains("gm-glass") && !d.querySelector(".sx-ov-card.sx-glass"));
    const realVista = S.vista; S.vista = () => d.createElement("canvas");   // a scene stand-in: the frame's wiring, not the pixels
    w.goTab("home"); w.renderAll();
    ok("with a scene, the wide overview turns glass: body.gm-glass, the scene behind, the sidebar and every card a .sx-glass panel",
      d.body.classList.contains("gm-glass") && !!d.querySelector("body > canvas.sx-scene-cv") && d.getElementById("gmSide").classList.contains("sx-glass")
      && [...d.querySelectorAll(".sx-ov-card, .sx-ov-area")].every((c) => c.classList.contains("sx-glass")), d.body.className);
    ok("…no glass inside glass: no panel holds another", ![...d.querySelectorAll(".sx-glass .sx-glass")].length);
    ok("…the greeting sits on the scene itself, with its soft scrim only behind the words", d.querySelector(".sx-ov-hero").classList.contains("sx-glass-clear") && !d.querySelector(".sx-ov-hero").classList.contains("sx-glass"));
    ok("…each panel names its inks for the scrim", w.gmGlassInfo().length >= 10);
    w.goTab("today"); w.renderAll();
    ok("…another screen drops it: no glass, no scene", !d.body.classList.contains("gm-glass") && !d.querySelector(".sx-scene-cv"));
    S.vista = realVista;
    ok("a phone never gets the glass page", !pd.body.classList.contains("gm-glass") && !pd.querySelector(".sx-glass, .sx-scene-cv"));
    ok("at most 9 script closings in the page", (html.match(/<\/script>/g) || []).length <= 9, (html.match(/<\/script>/g) || []).length);
  } catch (x) { ok("no exception", false, x.stack); }
  console.log("test354 wide overview: " + P + " passed, " + F + " failed"); e.forEach((x) => console.log("  " + x));
  process.exit(F ? 1 : 0);
}, 1500);
