// test331: a shuffle button on the Thought for today (owner 2026-12-10, "like Spotify"; pattern shuffle in
// governance/patterns.json). One quiet 44 px button deals another line, never the one on screen; it swaps the card alone
// (no page re-render); it is a delegated data-gm button, not an inline handler; and the guardrail holds: nothing is
// stored, so the daily line comes back tomorrow and after a reload. Fake data only.
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d !== undefined ? " :: " + d : ""))); };
const prof = { name: "Fake", dob: "1990-05-15", country: "India", cur: "INR", gross: 300000, net: 200000, exp: 90000, sav: 400000,
  nw: 2500000, kids: [], loans: [], ret: 50, tsav: 20, example: false };
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
function boot() {
  return new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/",
    beforeParse(w) {
      w.localStorage.setItem("sovP", JSON.stringify(prof));
      w.alert = () => {}; w.scrollTo = () => {}; w.fetch = () => Promise.reject(new Error("offline"));
      w.location.reload = () => {};
    } });
}
const dom = boot();
setTimeout(() => {
  const w = dom.window, d = w.document;
  w.goTab("today"); w.renderAll();
  const card = () => d.querySelector(".gm-thought");
  const text = () => (card() && card().querySelector("blockquote") || {}).textContent || "";
  const st0 = JSON.parse(w.localStorage.getItem("gm_thoughts"));
  ok("this opening's thought shows first", card() && w.GM_THOUGHTS.thoughts.find(t => t.id === st0.seen[st0.seen.length - 1]).text === text(), text());
  const b = card() && card().querySelector("button.gm-thought-shuffle");
  ok("the card has one shuffle button", !!b && card().querySelectorAll("button").length === 1);
  ok("it is named for a screen reader", b && b.getAttribute("aria-label") === "Another thought");
  ok("it is a delegated button, not an inline handler", b && b.getAttribute("data-gm") === "gmThoughtShuffle" && !b.hasAttribute("onclick"));
  ok("its icon is a line icon hidden from a screen reader", b && b.querySelector("svg[aria-hidden='true'][fill='none']"));
  ok("the line is announced politely when it changes", card().querySelector("blockquote[aria-live='polite']"));
  // a real tap through the shared listener
  const before = d.querySelectorAll(".section").length, keepSection = d.querySelector(".section.active");
  const seen = new Set([text()]);
  let changedEveryTime = true;
  for (let i = 0; i < 12; i++) {
    const prev = text();
    card().querySelector("button.gm-thought-shuffle").dispatchEvent(new w.MouseEvent("click", { bubbles: true }));
    if (text() === prev || !text()) changedEveryTime = false;
    seen.add(text());
  }
  ok("every tap deals another line, never the one on screen", changedEveryTime);
  ok("taps reach beyond the daily pool (the whole set)", seen.size >= 5, seen.size);
  ok("the card is swapped alone, not the page", d.querySelector(".section.active") === keepSection && d.querySelectorAll(".section").length === before);
  ok("the source still shows under the new line", /·/.test(card().querySelector("figcaption").textContent));
  ok("focus stays on the shuffle button", d.activeElement && d.activeElement.classList.contains("gm-thought-shuffle"));
  // a re-render keeps the dealt line for today
  const dealt = text(); w.renderAll();
  ok("a re-render keeps today's dealt line", text() === dealt);
  // guardrail: a shuffle is never counted; only the openings are remembered, so none repeats (owner 2026-12-26)
  ok("nothing about the shuffle is stored", w.localStorage.getItem("gm_thoughts") === JSON.stringify(st0));
  // the Menu switch still hides the whole card
  w.localStorage.setItem("gm_thought_off", "true"); w.renderAll();
  ok("the switch (gm_thought_off) still hides it", !card());
  w.localStorage.removeItem("gm_thought_off");
  // a reload brings back the daily line
  const dom2 = boot();
  setTimeout(() => {
    const w2 = dom2.window; w2.goTab("today"); w2.renderAll();
    const t2 = (w2.document.querySelector(".gm-thought blockquote") || {}).textContent;
    const s2 = JSON.parse(w2.localStorage.getItem("gm_thoughts")); ok("after a reload, that opening's own thought", t2 === w2.GM_THOUGHTS.thoughts.find(t => t.id === s2.seen[s2.seen.length - 1]).text, t2);
    // the button is finger-sized and uses tokens only
    const css = html.match(/\.gm-thought-shuffle\{[^}]*\}/);
    ok("the button is 44 px", css && /width:44px/.test(css[0]) && /height:44px/.test(css[0]));
    ok("no hard-coded colour on the button", css && !/#[0-9a-f]{3,6}|rgb\(/i.test(css[0]));
    ok("reduced motion turns the swap animation off", /prefers-reduced-motion:reduce\)\{\.gm-thought-in blockquote/.test(html));
    console.log("test331 thought shuffle: " + P + " passed, " + F + " failed"); e.forEach(x => console.log("  " + x)); process.exit(F ? 1 : 0);
  }, 4000);
}, 4000);
