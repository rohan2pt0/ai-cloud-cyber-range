// The news in seven more languages (owner 2026-12-30: "the news in the other seven languages"): whole in one language, in its own script, and made only when somebody asks for it.
const fs = require("fs"), path = require("path"), os = require("os"), { pathToFileURL } = require("url"), D = path.join(__dirname, ".."), rd = f => fs.readFileSync(path.join(D, f), "utf8");
const SCRIPT = { gu: "Gujarati", bn: "Bengali", ta: "Tamil", te: "Telugu", kn: "Kannada", ml: "Malayalam", pa: "Gurmukhi" };
let P = 0, F = 0; const ok = (n, c, d) => { c ? P++ : (F++, console.log("  ✗ " + n + (d === undefined ? "" : " :: " + String(d).slice(0, 300)))); };
(async () => {
  const t = fs.mkdtempSync(path.join(os.tmpdir(), "nine-")); fs.writeFileSync(path.join(t, "package.json"), '{"type":"module"}'); const mod = f => { const o = path.join(t, path.basename(f)); fs.copyFileSync(path.join(D, f), o); return import(pathToFileURL(o)); };
  await mod("wall/core.js"); const N = await mod("wall/news.js"), { TONGUES } = await mod("wall/tongues.js"), voice = rd("../apps/voice/voicesvc/speak.py"), door = rd("../apps/front-door/doorsvc/wall.py"), wall = rd("wall/wall.js");
  ok("until a language is learnt the news is English", !N.has({ made: 1, stories: [] }, "ta")); for (const c of Object.keys(TONGUES)) N.learn(c, TONGUES[c].NEWS); ok("all seven, and the two before them", Object.keys(N.IN).sort().join() === [...Object.keys(SCRIPT), "hi", "mr"].sort().join());
  const s = (c, n, x) => ({ kind: "India", title: "Story " + n, what: "The fund gave money.", why: "", at: [20, 78], from: ["The Hindu", "BBC News"], link: "https://example.test/" + n, [c]: { title: TONGUES[c].NEWS.kinds.India, what: TONGUES[c].NEWS.quiet[1] + " ₹7,175, 40%.", why: TONGUES[c].NEWS.end }, ...x }), page = (now, ...l) => ({ made: now / 1000 - 3600, stories: l });
  for (const [c, script] of Object.entries(SCRIPT)) {
    const own = new RegExp("^[\\p{Script=" + script + "}\\p{Script=Inherited}\\p{Script=Common}]+$", "u"), at = h => new Date(2026, 11, 30, h, 5), all = [];
    for (const h of [7, 19]) for (let n = 1; n < 6; n++) for (const left of [0, 1, 2]) all.push(...N.lines(page(at(h), ...Array.from({ length: n }, (_, i) => s(c, i)), ...Array.from({ length: left }, (_, i) => s(c, i, { [c]: undefined }))), at(h), c));
    all.push(...N.lines(page(at(7)), at(7), c), ...N.lines({ made: at(7) / 1000 - 40 * 3600, stories: [s(c, 1)] }, at(7), c));
    ok(c + ": only its own script is said or stands in the heading", all.every(l => own.test(l.say) && own.test(l.h) && !/undefined|NaN/.test(l.say + l.h + l.k)), JSON.stringify(all.find(l => !own.test(l.say) || !own.test(l.h) || /undefined/.test(l.k))));
    const L = N.lines(page(at(7), s(c, 1), s(c, 2)), at(7), c); ok(c + ": a greeting with the day, the stories, an end", L.length === 6 && L[0].say.includes("30") && L[5].say.endsWith(TONGUES[c].NEWS.end) && N.lines(page(at(19), s(c, 1)), at(19), c)[0].say.slice(0, 6) !== L[0].say.slice(0, 6), L[0].say);
    ok(c + ": which story, and who reported it, stand on the screen", /1/.test(L[1].k) && /2/.test(L[1].k) && L[1].k.includes("The Hindu") && L[1].k.includes("BBC News"), L[1].k); ok(c + ": every line fits the voice", all.every(l => l.say.length <= 400));
    ok(c + ": the machine has the voice, the door knows the language, the TV asks for OK in it", voice.includes('"' + c + '"') && TONGUES[c].SPEAKS === c + "_rasa" && door.includes('"' + c + '"') && own.test(TONGUES[c].NEWS.press[0]) && /OK/.test(TONGUES[c].NEWS.press[1]));
  }
  const sent = []; global.fetch = async (u, o) => { sent.push(o.headers); return { ok: true, headers: { get: () => "application/json" }, json: async () => ({ made: 5, stories: [] }) }; };
  await N.get({ id: "r", screen: "s" }, "ta"); await N.get(null); ok("the screen says which language it likes, and nothing more", sent[0]["X-News-In"] === "ta" && Object.keys(sent[0]).length === 3 && !("X-News-In" in sent[1]));
  const E = N.soon(N.lines(page(new Date(), s("ta", 1, { ta: undefined })), new Date(), "ta"), "Tamil"); ok("the first time it is told in English, and says when Tamil comes", /Tamil is being prepared now/.test(E[0].say) && !/Tamil/.test(E[1].say) && /News\.soon\(L, like\.en\)/.test(wall));
  console.log("test_news_nine: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL threw " + e.stack); process.exit(1); });
