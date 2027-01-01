// The news on the big screen (owner 2026-12-30): the few stories that matter this morning, told by a person before the turning earth, which flies to each place. It ends, and says so.
// This machine picked them from public feeds and wrote them anew (intel/newswatch.py). Here they only become lines: said, shown, and never without who reported them.
const PART = h => (h < 4 ? "Hello" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"), COUNT = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven"], nth = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
export const both = l => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
// As a voice says it: money and shares in words, no sign it would stumble on
export const aloud = s => String(s).replace(/₹\s?([\d.,]*\d)(\s?(?:lakh crore|crore|lakh|thousand|billion|million))?/g, "$1$2 rupees").replace(/\$\s?([\d.,]*\d)(\s?(?:billion|million|trillion))?/g, "$1$2 dollars").replace(/(\d),(?=\d)/g, "$1").replace(/(\d)\s?%/g, "$1 percent").replace(/&/g, " and ").replace(/(\d)[–-](?=\d)/g, "$1 to ").replace(/[^\p{L}\p{N} .,'’?!:;()-]/gu, " ").replace(/\s+/g, " ").trim();
const cut = s => (s.length <= 380 ? s : s.slice(0, 380).replace(/[^.!?।]*$/, "") || s.slice(0, 380));
export function fit(p) { return p && Array.isArray(p.stories) && p.made > 0 ? { made: p.made, stories: p.stories.filter(s => s && typeof s.title === "string" && s.title && Array.isArray(s.from) && s.from.length).slice(0, 7), week: Array.isArray(p.week) ? p.week.slice(0, 30) : [] } : null; }
// The same news in Hindi and Marathi (owner 2026-12-30). The stories come already told in them (intel/newswatch.py); here is only what stands around them. The voice says numbers and money in words by itself
const DAYS = { hi: "रविवार सोमवार मंगलवार बुधवार गुरुवार शुक्रवार शनिवार", mr: "रविवार सोमवार मंगळवार बुधवार गुरुवार शुक्रवार शनिवार" }, MONTHS = { hi: "जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर", mr: "जानेवारी फेब्रुवारी मार्च एप्रिल मे जून जुलै ऑगस्ट सप्टेंबर ऑक्टोबर नोव्हेंबर डिसेंबर" };
const date = (d, c, mid) => DAYS[c].split(" ")[d.getDay()] + mid + ", " + d.getDate() + " " + MONTHS[c].split(" ")[d.getMonth()];
export const IN = {
  hi: { name: "समाचार", quiz: ["आपके हफ़्ते से तीन सवाल", "कौन सी ख़बर इस वजह से ज़रूरी थी?", "सही जवाब है N:"], press: ["सुप्रभात", "समाचार सुनने के लिए OK दबाइए"], n: " एक दो तीन चार पाँच छह सात".split(" "), hello: d => (d.getHours() > 3 && d.getHours() < 12 ? "सुप्रभात। " : "नमस्ते। ") + "आज " + date(d, "hi", " है") + "। ", late: d => "ये ख़बरें " + date(d, "hi", "") + " की हैं; उसके बाद की पढ़ी नहीं जा सकीं। ",
    few: n => (n === "एक" ? "जानने लायक एक बात, और बस।" : "जानने लायक " + n + " बातें, और बस।"), many: n => (n === "एक" ? "एक ख़बर" : n + " ख़बरें"), of: (i, n) => n + " में से " + i, and: " और ", kinds: { "The world": "दुनिया", India: "भारत", "Science and technology": "विज्ञान और तकनीक", Money: "पैसा" },
    left: n => (n === "एक" ? "एक और ख़बर अभी सिर्फ़ अंग्रेज़ी में है। " : n + " और ख़बरें अभी सिर्फ़ अंग्रेज़ी में हैं। "), end: "बस इतना ही। पूरी ख़बरें आपके फ़ोन पर हैं। आपका दिन शुभ हो।", done: "बस इतना ही", quiet: ["शांत दिन", "आज ऐसी कोई ख़बर नहीं है जिसे शिक्षकों ने चुना हो या दो समाचार संस्थाओं ने बताया हो। यह भी अच्छी ख़बर है।"] },
  mr: { name: "बातम्या", quiz: ["तुमच्या आठवड्यातून तीन प्रश्न", "कोणती बातमी या कारणामुळे महत्त्वाची होती?", "बरोबर उत्तर आहे N:"], press: ["सुप्रभात", "बातम्या ऐकण्यासाठी OK दाबा"], n: " एक दोन तीन चार पाच सहा सात".split(" "), hello: d => (d.getHours() > 3 && d.getHours() < 12 ? "सुप्रभात. " : "नमस्कार. ") + "आज " + date(d, "mr", "") + ". ", late: d => "या बातम्या " + date(d, "mr", "") + " या दिवशीच्या आहेत; त्यानंतरच्या वाचता आल्या नाहीत. ",
    few: n => (n === "एक" ? "जाणून घ्यावी अशी एक गोष्ट, आणि मग झालं." : "जाणून घ्याव्यात अशा " + n + " गोष्टी, आणि मग झालं."), many: n => (n === "एक" ? "एक बातमी" : n + " बातम्या"), of: (i, n) => n + " पैकी " + i, and: " आणि ", kinds: { "The world": "जग", India: "भारत", "Science and technology": "विज्ञान आणि तंत्रज्ञान", Money: "पैसा" },
    left: n => (n === "एक" ? "आणखी एक बातमी सध्या फक्त इंग्रजीत आहे. " : "आणखी " + n + " बातम्या सध्या फक्त इंग्रजीत आहेत. "), end: "एवढंच. सविस्तर बातम्या तुमच्या फोनवर आहेत. तुमचा दिवस छान जावो.", done: "एवढंच", quiet: ["शांत दिवस", "आज शिक्षकांनी निवडलेली किंवा दोन वृत्तसंस्थांनी दिलेली एकही बातमी नाही. हीसुद्धा चांगलीच बातमी आहे."] },
};
// Another language brings its own words (tongues.js); this file stays one that needs no other
export const learn = (c, words) => { IN[c] = words; };
const told = (s, c) => !!(s[c] && ["title", "what"].every(k => typeof s[c][k] === "string" && s[c][k].trim()));
// The language the news can be told in now: the one asked for, or none when no story of today has it yet (it is then told in English)
export const has = (p, c) => !!(p && IN[c] && (!p.stories.length || p.stories.some(s => told(s, c)))), tidy = s => String(s).replace(/[^\p{L}\p{M}\p{N}\u200c\u200d .,'’?!:;()₹%$/–।-]/gu, " ").replace(/\s+/g, " ").trim();
export const soon = (l, en) => l.map((x, i) => (i ? x : { ...x, say: x.say + " " + en + " is being prepared now. It is usually ready within three hours." }));
function linesIn(p, now, c) {
  const T = IN[c], all = p.stories.filter(s => told(s, c)), n = all.length, left = p.stories.length - n, made = new Date(p.made * 1000), whole = { lat: 14, lon: 78, far: 3, mood: "dawn" };
  if (!n) return [{ look: whole, k: T.name, h: T.quiet[0], say: T.hello(now) + T.quiet[1] }]; const out = [{ look: whole, k: T.name, h: T.many(T.n[n]), say: T.hello(now) + (now - made > 30 * 36e5 ? T.late(made) : "") + T.few(T.n[n]) }];
  all.forEach((s, i) => { const look = s.at ? { lat: s.at[0], lon: s.at[1], far: 0.62, mood: i % 2 ? "night" : "space", hit: "arrive" } : { ...whole, mood: "space" }, k = T.of(i + 1, n) + " · " + (T.kinds[s.kind] || T.name) + " · " + s.from.join(", ").replace(/, ([^,]*)$/, T.and + "$1"), h = s[c].title; out.push({ look, k, h, say: cut(tidy(s[c].what)) }); if (s[c].why) out.push({ look: { ...look, far: look.far * 0.8, hit: "" }, k, h, say: cut(tidy(s[c].why)) }); });
  out.push({ look: { ...whole, far: 3.2, hit: "good" }, k: T.name, h: T.done, say: (left ? T.left(T.n[left]) : "") + T.end }); return out;
}
// On Sunday, after the news: three questions from the week, asked aloud, a pause to call out the answer, and the answer. Nothing to press and no score. Code makes them from what was told: why it mattered,
// and three headlines to choose from; so nothing can be made up. What was told today is not asked
const QUIZ = ["Three questions from your week", "Which news mattered for this reason?", "It was number N:"];
export function quiz(p, now, lang, rnd = Math.random) {
  if (now.getDay() !== 0) return []; const c = has(p, lang) ? lang : "", say = c ? tidy : aloud, today = new Set(p.stories.map(s => s.id)), of = w => (c ? w[c] : w), stop = t => t.replace(/[.?!।]*$/, "") + ".", T = c ? IN[c].quiz : QUIZ;
  const all = (Array.isArray(p.week) ? p.week : []).filter(w => w && !today.has(w.id) && of(w) && typeof of(w).title === "string" && of(w).title && typeof of(w).why === "string" && of(w).why), mix = l => l.map(x => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); if (all.length < 4) return [];
  const out = []; for (const w of mix(all)) { const i = out.length / 2; if (i === 3) break; const others = mix(all.filter(x => x !== w)).sort((a, b) => (a.kind === w.kind) - (b.kind === w.kind)).slice(0, 2), three = mix([w, ...others]), at = three.indexOf(w) + 1, look = { lat: 14, lon: 78 + i * 40, far: 2.6, mood: "space" }, k = T[0] + " · " + (i + 1) + "/3";
    const list = three.map((x, n) => n + 1 + ". " + stop(of(x).title)), ask = (i ? "" : stop(T[0]) + " ") + T[1] + " " + stop(say(of(w).why)) + " " + list.map(say).join(" "); if (ask.length > 380) continue;   // a question is said whole or not at all
    out.push({ look: { ...look, hit: i ? "" : "arrive" }, k, h: T[1], say: ask, show: stop(of(w).why) + "\n" + list.join("\n"), wait: 7000 }, { look: { ...look, hit: "good" }, k, h: of(w).title, say: cut(T[2].replace("N", at) + " " + say(stop(of(w).title))) }); }
  return out.length === 6 ? out : [];
}
export function lines(p, now, lang) { const l = tell(p, now, lang), q = p.stories.length ? quiz(p, now, lang) : []; return q.length ? [...l.slice(0, -1), ...q, l[l.length - 1]] : l; }
function tell(p, now, lang) {
  if (has(p, lang)) return linesIn(p, now, lang);
  const day = d => d.toLocaleDateString("en-GB", { weekday: "long" }) + ", the " + nth(d.getDate()) + " of " + d.toLocaleDateString("en-GB", { month: "long" }), made = new Date(p.made * 1000), late = now - made > 30 * 36e5, n = p.stories.length, out = [];
  const whole = { lat: 14, lon: 78, far: 3, mood: "dawn" }, w = COUNT[n] || String(n), hi = PART(now.getHours()) + ". It is " + day(now) + ". ";
  if (!n) return [{ look: whole, k: "The news", h: "A quiet day", say: hi + "Nothing today was picked by the teachers or reported by two newsrooms. That is good news too." }];
  out.push({ look: whole, k: "The news", h: w + (n === 1 ? " story" : " stories"), say: hi + (late ? "This news is from " + day(made) + ", the last that could be read. " : "") + w + (n === 1 ? " thing" : " things") + " worth knowing, and then you are done." });
  p.stories.forEach((s, i) => {
    const look = s.at ? { lat: s.at[0], lon: s.at[1], far: 0.62, mood: i % 2 ? "night" : "space", hit: "arrive" } : { ...whole, mood: "space" }, k = i + 1 + " of " + n + " · " + s.kind + " · " + both(s.from);
    out.push({ look, k, h: s.title, say: s.what ? cut(aloud(s.what)) : aloud(s.title.replace(/[.?!]*$/, "") + ". Reported by " + both(s.from) + ".") }); if (s.why) out.push({ look: { ...look, far: look.far * 0.8, hit: "" }, k, h: s.title, say: cut(aloud(s.why)) });
  });
  out.push({ look: { ...whole, far: 3.2, mood: "dawn", hit: "good" }, k: "That is all", h: "You are up to date", say: "That is all that matters this morning. The full stories are on your phone. Go well.".replace("this morning", now.getHours() < 12 ? "this morning" : "today") }); return out;
}
// The screen looks again by itself (owner 2027-01-01: "The news doesn't updates itself"). What this screen has not told yet comes first; a headline says the hour it was made
export const first = (p, heard) => ({ ...p, stories: [...p.stories.filter(s => !heard.includes(s.id)), ...p.stories.filter(s => heard.includes(s.id))] });
export const LATEST = { en: "The latest", hi: "ताज़ा ख़बर", mr: "ताजी बातमी", gu: "તાજા સમાચાર" };
export function headline(p, n, lang, now = Date.now()) { if (!p || !p.stories.length || now - p.made * 1000 > 12 * 36e5) return null; const s = p.stories[n % p.stories.length], t = (lang && s[lang] && s[lang].title) || ""; return { k: (t && LATEST[lang]) || LATEST.en, h: t || s.title, s: new Date(p.made * 1000).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) + " · " + both(s.from), at: s.at, lang: t ? lang : "en" }; }
// lang: what this screen likes to hear. The door remembers that somebody asked for it, and the machine then has it ready (intel/newswatch.py)
export async function get(link, lang) { try { const r = await fetch("news", { cache: "no-store", headers: { ...(link ? { "X-Room": link.id, "X-Screen": link.screen } : {}), ...(lang ? { "X-News-In": lang } : {}) } }); return r.ok && /json/.test(r.headers.get("content-type") || "") ? fit(await r.json()) : null; } catch (e) { return null; } }
// What this home hears more or less of: four kinds, folded under one line, set once and kept at the own door. Only a signed-in phone gets it; anywhere else the line is not there
export async function taste(box, before) {
  let l; try { const r = await fetch("taste", { cache: "no-store", credentials: "same-origin" }); if (!r.ok || !/json/.test(r.headers.get("content-type") || "")) return; l = (await r.json()).kinds; } catch (e) { return; }
  const d = document.createElement("details"), s = document.createElement("summary"), note = document.createElement("small"); d.className = "taste"; s.className = "chip"; s.textContent = "What you hear"; note.setAttribute("role", "status"); note.textContent = "From the next news on. What everyone reports is always told."; d.append(s);
  for (const k of l) { const row = document.createElement("div"), name = document.createElement("b"); name.textContent = k.kind; row.setAttribute("role", "group"); row.setAttribute("aria-label", k.kind); const all = [[-1, "Less"], [0, "As it is"], [1, "More"]].map(([v, t]) => { const b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = t; b.setAttribute("aria-pressed", String(v === k.much));
    b.onclick = async () => { let ok = false; try { ok = (await fetch("taste", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: k.kind, much: v }) })).ok; } catch (e) {} if (ok) all.forEach(x => x.setAttribute("aria-pressed", String(x === b))); note.textContent = ok ? "Kept. From the next news on." : "That was not kept. Try again."; }; return b; }); row.append(name, ...all); d.append(row); }
  d.append(note); box.insertBefore(d, before || null);
}
// On the phone: each story's own page, at the maker's, to read in full
export function more(p) {
  const box = document.createElement("div"); box.id = "more"; box.className = "more"; for (const s of p.stories) { if (!/^https:\/\//.test(s.link || "")) continue; const a = document.createElement("a"), q = document.createElement("small"); a.href = s.link; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = s.title; q.textContent = s.from[0]; a.append(q); a.setAttribute("data-own", ""); box.append(a); } return box;
}
