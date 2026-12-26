// test_thoughts: a new thought at every opening (owner 2026-12-26: "I would like to see inspirational or motivational thoughts whenever I open an app").
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom"), { execFileSync } = require("child_process"); let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + JSON.stringify(d) : "")); } };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
try { execFileSync("python3", [path.join(__dirname, "..", "..", "tools", "thoughts_build.py"), "--check"]); ok("the list is built from its text file", true); } catch (e) { ok("the list is built from its text file", false, String(e.stderr || e).slice(0, 200)); }
const dom = new JSDOM(html, { url: "https://example.org/", runScripts: "dangerously", pretendToBeVisual: true, beforeParse(w) { w.scrollTo = () => {}; w.localStorage.setItem("gm_mine_done", "true"); w.localStorage.setItem("gm_thoughts", '{"seen":["gone-1"],"next":{"id":"growth-3","text":"x","who":"y"}}'); } }), w = dom.window, d = w.document;
setTimeout(() => {
  try {
    const all = w.GM_THOUGHTS.thoughts, get = () => JSON.parse(w.localStorage.getItem("gm_thoughts")), card = () => d.querySelector(".gm-thought");
    ok("five hundred or more, none twice", all.length >= 500 && new Set(all.map(t => t.text.toLowerCase())).size === all.length, all.length);
    ok("every one says who and where from", all.every(t => t.who && t.src && t.text.length <= 140));
    ok("the opening screen carries the line it was given", /d\.innerHTML='<div class="v">[^\n]*'\+say\+'/.test(fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8")));   // a merge once dropped it without a word
    ok("enough kind ones for a heavy day", all.filter(t => t.mood === "heavy").length >= 30);
    w.goTab("today"); w.renderAll(); ok("Today carries on with the line the opening showed", card().querySelector("blockquote").textContent === all.find(t => t.id === "growth-3").text);
    const first = [...d.querySelectorAll(".section.active .gm-thought, .section.active [data-gm]")].filter(e => !e.closest(".gm-greet")); ok("and it stands at the top, before anything to do", first[0] === card() || card().contains(first[0]));
    const seen = new Set(["growth-3"]); let twice = 0; for (let i = 1; i < all.length; i++) { const t = w.gmThoughtOpen(); if (seen.has(t.id)) twice++; seen.add(t.id); } ok("none comes back until every one has been seen", twice === 0 && seen.size === all.length, [twice, seen.size]);
    ok("then it goes round again", !!w.gmThoughtOpen() && get().seen.length < 5, get().seen.length); ok("the next is ready for the opening screen", !!get().next.text && get().next.id !== get().seen[get().seen.length - 1]);
    ok("it stays on this device", w.gmStaysHere("gm_thoughts")); ok("the opening screen reads it safely", /esc\(nt\.text\)/.test(html) && /nt\.text\.length<=90/.test(html));
    w.gmMindPick ? w.gmMindPick("heavy") : 0; ok("the menu opens the story in one step", /gmGoPage\('story\.html'\)/.test(html) && fs.existsSync(path.join(__dirname, "..", "story.html")) && !/gmClose\(\);location\.href/.test(html));
  } catch (e) { F++; console.log("FAIL threw " + e.stack.slice(0, 400)); }
  console.log("test_thoughts: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
}, 1500);
