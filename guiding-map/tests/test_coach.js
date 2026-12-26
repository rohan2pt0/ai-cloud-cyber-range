// test_coach: the full-screen workout coach (owner 2026-12-26). One pure clock runs the athlete, the count, the words and the sound, so
// pause, skip and back cannot drift; the pace is slow; it closes the obvious ways; one move counts as the day's Move, once; and the
// pictures come in the size the device can carry. Fake data only.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const dom = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
  beforeParse(w) { w.scrollTo = () => {}; w.alert = () => {}; w.fetch = () => Promise.reject(new Error("offline")); w.HTMLCanvasElement.prototype.getContext = () => null; w.localStorage.setItem("gm_mine_done", "true"); } });
setTimeout(async () => {
  const w = dom.window, d = w.document, co = () => d.getElementById("gmCoach"), c = () => w.gmCoach.now, q = s => co().querySelector(s), tap = s => q(s).click();
  try {
    // ── the plan
    const one = w.gmCoachPlan("one", 0, 0), full = w.gmCoachPlan("full", 0, 0), two = w.gmCoachPlan("two", 0, 0);
    ok("one round is about ten minutes or less", one.total > 360 && one.total <= 660, one.total);
    ok("three rounds is a real workout, under 35 minutes", full.total > 1200 && full.total < 2100, full.total);
    ok("one move is about two minutes: the floor", two.total > 50 && two.total < 130, two.total);
    ok("the one move changes with the day", new Set([0, 1, 2, 3, 4].map(x => w.gmCoachPlan("two", 0, x).steps[0].id)).size === 5);
    for (const p of [one, full, two]) {
      ok(p.kind + ": steps join with no gap", p.steps.every((s, i) => !i || Math.abs(s.at - (p.steps[i - 1].at + p.steps[i - 1].s)) < 1e-6));
      ok(p.kind + ": events are in order and inside the session", p.events.every((x, i) => (!i || x.t >= p.events[i - 1].t) && x.t <= p.total + 1));
      const said = p.events.filter(x => x.say);
      ok(p.kind + ": no two sentences start on top of each other", said.every((x, i) => !i || x.t - said[i - 1].t >= 1.8), JSON.stringify(said.filter((x, i) => i && x.t - said[i - 1].t < 1.8).slice(0, 3)));
    }
    for (const id of Object.keys(w.GM_COACH)) { const m = w.GM_COACH[id];
      if (m.reps) ok(id + ": a slow pace, 5 seconds or more a repetition, the return at least 2 of them", m.a + m.b >= 5 && Math.min(m.a, m.b) >= 2);
      ok(id + ": says how, three times, and an easier way", m.tips.length === 3 && !!m.easy && !!m.view2 && !!w.gmMoves[id]); }
    // ── a moment of it
    const s1 = one.steps[1], m = w.GM_COACH.pushup, at = x => w.gmCoachAt(one, s1.at + x);
    ok("a push-up starts at the top", at(0).u === 0 && at(0).big === "1" && at(0).cue === "Lower slowly");
    ok("is down after the slow half", Math.abs(at(m.a + 0.2).u - 1) < 1e-6);
    ok("then says to push up, and ends at the top", at(m.a + 0.6).cue === "Push up" && at(m.a + m.b + 0.9).u < 0.01);
    ok("the second one counts two", at(m.a + m.b + 1.1).big === "2");
    let jump = 0; for (let x = 0; x < s1.s; x += 1 / 30) jump = Math.max(jump, Math.abs(at(x + 1 / 30).u - at(x).u)); ok("the body never jumps", jump < 0.04, jump);
    ok("before a move it shows that move and explains it", w.gmCoachAt(one, 1).cue === "Push-ups" && w.gmCoachAt(one, 1).tip && w.gmCoachAt(one, 1).big === "13", JSON.stringify(w.gmCoachAt(one, 1)));
    ok("a feeling changes the count, inside limits", w.gmCoachPlan("one", 1, 0).steps[1].reps === 14 && w.gmCoachPlan("one", -9, 0).steps[1].reps === 4 && w.gmCoachPlan("one", 99, 0).steps[1].reps === 24);
    // ── the device decides the picture
    const T = w.gmCoachTier;
    ok("a small phone gets the light picture", T({ mem: 2, cores: 8, px: 1080 }) === "lite" && T({ mem: 4, cores: 2, px: 700 }) === "lite");
    ok("an ordinary phone the standard one", T({ mem: 4, cores: 8, px: 1080 }) === "std");
    ok("a strong one, and an iPhone that hides its memory, the sharp one", T({ mem: 8, cores: 8, px: 1080 }) === "hi" && T({ cores: 6, px: 1170 }) === "hi");
    ok("data saver or a slow link never gets the sharp one", T({ mem: 8, cores: 8, px: 1440, save: true }) === "std" && T({ mem: 8, cores: 8, px: 1440, net: "3g" }) === "std");
    // ── the screen
    const moves = () => w.todayChecks().filter(x => x === "ex").length;
    w.gmCoach(); ok("it opens one full-screen dialog", !!co() && co().getAttribute("role") === "dialog" && co().getAttribute("aria-modal") === "true");
    ok("three lengths with their minutes, three kinds of sound, one Start", co().querySelectorAll("[data-kind]").length === 3 && /\d+ min/.test(q("[data-kind]").textContent) && co().querySelectorAll("[data-snd]").length === 3 && co().querySelectorAll(".co-go").length === 1);
    ok("the safety line is there", /Stop if something hurts/.test(co().textContent));
    tap('[data-kind="two"]'); tap('[data-snd="tones"]'); w.gmCoach.now.close(); w.gmCoach();
    ok("it remembers the last choice", q('[data-kind="two"]').getAttribute("aria-checked") === "true" && q('[data-snd="tones"]').getAttribute("aria-checked") === "true");
    tap('[data-kind="one"]'); tap('[data-co="start"]');
    ok("Start begins with getting ready, and shows what is next", c().at().k === "ready" && /Next: Push-ups/.test(co().textContent));
    ok("every control has a name", [...co().querySelectorAll("button")].every(b => b.getAttribute("aria-label") || b.textContent.trim()));
    c().tick(16); ok("then the work, with the words and the number on screen", c().at().k === "work" && /Lower slowly/.test(q(".co-cue").textContent) && /1/.test(q(".co-big").textContent));
    const t0 = c().time(); tap('[data-co="pause"]'); c().tick(5); ok("Pause stops the clock and says so", c().time() === t0 && q(".co-cue").textContent === "Paused"); tap('[data-co="pause"]'); c().tick(1); ok("and goes on from the same place", Math.abs(c().time() - t0 - 1) < 1e-6);
    tap('[data-co="next"]'); ok("Next goes to the rest", c().at().k === "rest" && !q('[data-co="more"]').hidden);
    const l0 = c().at().left, tot = c().plan().total; tap('[data-co="more"]'); ok("+15 s gives fifteen more, and moves the rest of the session with it", c().at().left === l0 + 15 && c().plan().total === tot + 15);
    ok("and the go signal moves with it", c().plan().events.some(x => x.snd === "go" && Math.abs(x.t - c().plan().steps[3].at) < 1e-6));
    tap('[data-co="prev"]'); ok("Back returns to the move", c().at().k === "work" && c().at().id === "pushup");
    ok("nothing ticked yet: the day's Move is earned", moves() === 0);
    c().seek(0); c().close(); ok("closing before a move counts nothing", moves() === 0 && !co());
    w.gmCoach(); tap('[data-co="start"]'); c().tick(14 + 60); d.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    ok("Escape closes it, and one move done counts as Move", !co() && moves() === 1, moves());
    w.gmCoach(); tap('[data-co="start"]'); c().tick(3000);
    ok("the end says done and asks how it was", /That is your Move for today/.test(co().textContent) && co().querySelectorAll("[data-feel]").length === 3);
    ok("a second workout does not untick the day", moves() === 1, moves());
    tap('[data-feel="1"]'); ok("Easy adds a little next time", JSON.parse(w.localStorage.getItem("gm_workout")).adj === 1 && !co());
    w.gmCoach(); w.dispatchEvent(new w.PopStateEvent("popstate", { state: null })); ok("the phone's Back closes it", !co());
    w.gmCoach(); tap('[data-co="close"]'); ok("Close closes it", !co());
    w.gmCoach(); w.gmCoach(); ok("never two of them", d.querySelectorAll("#gmCoach").length === 1); c().close();
    // ── where a person finds it
    w.goTab("guide"); ok("the strength guide starts it", !!d.querySelector('.guide-card [data-gm="gmCoach"]'));
    const css = d.getElementById("gmCoachCss").textContent; ok("safe areas and focus are handled", /safe-area-inset-top/.test(css) && /focus-visible/.test(css));
  } catch (err) { F++; e.push("threw " + err.stack.slice(0, 400)); }
  console.log("test_coach: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
}, 1500);
