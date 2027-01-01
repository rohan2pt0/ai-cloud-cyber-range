// The big screen: it shows the earth, tells one true thing at a time, wanders when nobody asks for anything, and listens to the wands in the room. It knows
// nothing about the person: no name, no home, nothing from the estate, because a room is never one person (threat model living-globe).
import { open, station } from "./globe.js";
import { sun, height, light, clock, ago, pass, quakes, dayWord } from "./core.js";
import { controls } from "./controls.js";
import * as Score from "./score.js";
import * as Hindi from "./hindi.js";
import * as Marathi from "./marathi.js";
import { spoken } from "./spoken.js";
import { TONGUES } from "./tongues.js";
import { begin } from "./morning.js";
import * as News from "./news.js";
import { hands, word } from "./press.js";
const $ = id => document.getElementById(id), lang = navigator.language, tv = new URLSearchParams(location.search).has("tv") || /Tizen|SMART-TV|SmartTV|Web0S|BRAVIA|GoogleTV|AFT[A-Z]/i.test(navigator.userAgent), slow = matchMedia("(prefers-reduced-motion: reduce)").matches, QUAKES = "https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson", GROUND = "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg", HILLS = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png", STATION = "https://api.wheretheiss.at/v1/satellites/25544/tles";
let G = null, Q = [], S = null, step = 0, at = 0, rest = 0, turnQ = 0, live = null, cities = [], skyOf = "", M = null, soon = 0, link = null, day = null, save = null, waits = false, retell = null;
// The music of what is on the screen. A phone or a tablet starts it only when asked; the TV tries by itself, and says how when its browser wants a press first
const play = (mood, hit, after = 0, secs) => { clearTimeout(soon); if (!M) return; M.mood(mood, 5); if (hit) soon = setTimeout(() => M && M.hit(hit, secs), after); };
function sound() { if (!M) { Score.want(true); M = Score.open(); if (M) M.mood("space", 5); return !!M; } if (!M.on()) { M.wake(); M.sound(true); return true; } const on = !Score.wanted(); M.sound(on); return on; }
// Asked for from a phone, the big screen says what became of it, with a chime to hear; nobody has to guess whether it was on (the owner's TV, 2026-12-30)
let told = 0; async function soundCheck() {
  if (day && day.on() && M && M.on()) { sound(); return; } const again = M && M.on() && Score.wanted() && performance.now() - told < 20000; if (again) sound(); else { if (!M) sound(); if (M) { M.wake(); M.sound(true); M.mood("space", 1); } } await new Promise(y => setTimeout(y, 700)); at = 0; rest = performance.now() + 12000;
  if (again) { told = 0; return words("Sound", "Off", "Tap Sound on the phone to bring it back."); } if (!M) return words("Sound", "This TV’s browser has no sound for pages", "The words stay on the screen."); if (!M.on()) return words("Sound", "Press OK on the remote once", "Point at this screen first. The browser waits for that press.");
  told = performance.now(); M.hush(false); M.hit("round"); words("Sound", "On. Did you hear a chime?", "It goes left, right, then behind you. If it stays in front, press Surround on the home theatre's remote. If there is no sound, look at Settings, Sound, Sound Output, and at the volume.");
}
// One press starts everything (owner 2026-12-30: "Make it simpler and easy to use, we can't expect a person to be so much technical"). A TV's browser plays no sound and fills no screen before a press, so
// that press is the choice itself: big buttons on the TV, the best one already chosen, and OK gives the sound, the whole screen and the story. No phone is needed on a TV that is signed in or kept
let inside = null, fresh = false, paper = null; const DAYS = [["morning", "English"], ["morning-hi", "हिन्दी"], ["morning-mr", "मराठी"], ["morning-gu", "ગુજરાતી"], ["morning-bn", "বাংলা"], ["morning-ta", "தமிழ்"], ["morning-te", "తెలుగు"], ["morning-kn", "ಕನ್ನಡ"], ["morning-ml", "മലയാളം"], ["morning-pa", "ਪੰਜਾਬੀ"]]; let rests = 0;
// Five buttons at most: the day comes in the language chosen last, and the other languages wait behind one button
const PICKS = [["news", "The news"], ["morning", "The day in a minute"], ["langs", "अ · த · A"]];
const picks = langs => { const now = DAYS.find(d => d[0] === keep("sx-day-in")) || DAYS[0]; return langs ? DAYS : now === DAYS[0] ? PICKS : [PICKS[0], [now[0], "The day: " + now[1]], PICKS[2]]; };
function menu(on, langs) {
  const old = $("menu"); if (!on || !inside || (day && day.on()) || save) { if (old) old.remove(); document.body.classList.remove("choosing"); return; } if (old) return; const n = document.createElement("nav"); n.id = "menu"; if (langs) n.className = "langs"; n.setAttribute("aria-label", "What would you like?");
  for (const [v, name] of picks(langs)) { if (v === "news" && !fresh) continue; const b = document.createElement("button"); b.type = "button"; b.textContent = name; if (TOLD[v]) b.lang = TOLD[v].LANG; if (v === "news" && tongue()) { b.lang = tongue().LANG; b.textContent = News.IN[b.lang].name; b.setAttribute("aria-label", "The news: " + b.textContent); } if (v === "langs") b.setAttribute("aria-label", "In another language"); b.onclick = () => { waits = false; menu(false); if (v === "langs") return menu(true, true); if (v !== "news") keep("sx-day-in", v); move({ t: "show", v }); }; n.append(b); } if (!langs) { const g = document.createElement("button"); g.type = "button"; g.textContent = "Exercise"; g.onclick = exercise; n.insertBefore(g, n.children[1] || null); } if (!langs && /(^|; )sx_door=1(;|$)/.test(document.cookie)) { const b = document.createElement("button"); b.type = "button"; b.className = "me"; b.textContent = "My SecuRAX"; b.onclick = () => { mine(); }; n.append(b); } document.body.append(n); document.body.classList.add("choosing"); n.firstChild.focus({ preventScroll: true }); clearTimeout(rests); rests = setTimeout(() => { if (!waits) menu(false); }, 45000);   // left alone, the buttons go and the globe stays; OK brings them back
}
// The trainer for a screen that was let in, signed in or not (owner 2026-12-30: "The exercise option within TV didn't work": it led to the locked app). The door hands this screen a pass for his page alone
async function exercise() {
  waits = false; try { const r = await fetch("link/" + link.id + "/gym", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ screen: link.screen }) }); if (r.ok) { location.href = "gym/?app=tv#workout"; return; } } catch (e) {}
  if (await known()) { location.href = "../?app=tv#workout"; return; } menu(false); rest = performance.now() + 12000; at = 0; words("Exercise", "Not reachable right now", "Try again in a minute.");
}
// The mark in the browser says only that there was a sign-in here once; whether it still holds is asked. If not, the sign-in page opens, never an error
const known = async () => { try { return (await fetch("../build.json", { cache: "no-store" })).ok; } catch (e) { return false; } };
async function mine() { if (!(await known())) { location.href = "../door/"; return; } try { sessionStorage.setItem("sx_tv_app", "1"); } catch (e) {} location.href = "../?app"; }
async function ready(r) { inside = r; const p = await News.get(r, liked()); fresh = !!(p && p.stories.length); paper = p; menu(true); if (fresh) greet(); }
function tvSound() {
  if (Score.wanted()) M = Score.open(); const de = document.documentElement, full = () => !!(document.fullscreenElement || document.webkitFullscreenElement), can = () => (document.fullscreenEnabled || document.webkitFullscreenEnabled) && !full(), quiet = () => M && !M.on(); let b = null, tried = 0, off = 0;
  const show = () => { const t = quiet() && day && day.on() ? "Press OK to hear it" : ""; if (!t) { if (b) { b.remove(); b = null; } return; } if (b) return; b = document.createElement("button"); b.id = "ok"; b.type = "button"; b.textContent = t; document.body.append(b); b.focus({ preventScroll: true }); };
  // The remote's OK arrives as a click of its pointer on one TV and as a key on another; an arrow does not count as a press
  const press = e => {
    const key = e.type === "keydown", m = $("menu"); if (key && m && /^Arrow(Left|Right|Up|Down)$/.test(e.key)) { const l = [...m.children], at = l.indexOf(document.activeElement); l[(at + (/Right|Down/.test(e.key) ? 1 : l.length - 1)) % l.length].focus(); e.preventDefault(); e.stopPropagation(); return; }
    if (key && !/^(Enter|OK| |Accept|Select)$/.test(e.key)) return; const was = quiet(); if (M) M.wake(); if (can() && tried < 3) { tried++; try { const p = (de.requestFullscreen || de.webkitRequestFullscreen).call(de); if (p && p.catch) p.catch(() => {}); } catch (x) {} }
    if (m && m.contains(e.target)) return; e.preventDefault(); e.stopPropagation(); if (m && key) { m.firstChild.click(); return; } if (!b && inside && !(day && day.on())) return menu(true); setTimeout(() => { show(); if (was && M.on() && day && day.on() && retell) { day.stop(); retell(); } }, 700);
  };
  for (const k of ["click", "keydown"]) addEventListener(k, press, true); setInterval(show, 1000);
  addEventListener("pointermove", () => { de.classList.remove("still"); clearTimeout(off); off = setTimeout(() => de.classList.add("still"), 3000); });   // the arrow leaves the picture when nobody moves it
}
const keep = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; };
function words(k, h, s, now) { live = now || null; $("k").textContent = k; $("h").textContent = h; $("s").textContent = s; }
const sea = (lat, lon) => { let b = null, d = 1e9; for (const c of cities) { const x = (c[1] - lat) ** 2 + ((c[2] - lon) * Math.cos(lat * Math.PI / 180)) ** 2; if (x < d) { d = x; b = c; } } return b && d < 49 ? "near " + b[0] : "over open country or sea"; };

const SHOW = {
  station() { const p = S && G.follow(); if (!p) return words("The space station", "No word from it right now", "It needs a connection. It comes back by itself."); play("space", "orbit", 2500); words("The space station, now", "Seven kilometres and more, every second", "", () => { const n = G.where(); if (n) $("s").textContent = Math.round(n.km) + " km up, " + sea(n.lat, n.lon) + ". Once round the earth takes about 93 minutes."; }); return 20; },
  quake() { if (!Q.length) return words("Earthquakes today", "None of 4.5 or more has been reported", "The list looks back one day."); const q = Q[turnQ++ % Q.length]; G.go(q.lat, q.lon, 0.16, 6); play("quake", "ground", 5600); words("The ground moved", "Magnitude " + q.mag.toFixed(1), q.where + ", " + ago(Date.now() - q.at) + ". " + Q.length + (Q.length === 1 ? " like it" : " of 4.5 or more") + " in the last day."); return 15; },
  dawn() { const s = sun(new Date()), lon = ((s.lon - 90 + 540) % 360) - 180; G.go(12, lon + 12, 1.7); play("dawn", "arrive", 5000); words("Sunrise", "Morning is arriving here", "The line of dawn crosses the equator at about 1,670 km an hour."); return 13; },
  night() { const s = sun(new Date()), far = cities.slice(0, 160).filter(c => height(new Date(), c[1], c[2]) < -14), c = far[Math.floor(Math.random() * far.length)]; if (!c) return SHOW.whole(); G.go(c[1], c[2], 0.34, 5); play("night", "dive", 0, 5); words("Night", c[0], "Each light is a real town, as bright as it is large."); return 14; },
  whole() { const s = sun(new Date()); G.go(18, s.lon + 62, 3.0); play("space"); words(new Intl.DateTimeFormat(lang, { weekday: "long", day: "numeric", month: "long" }).format(new Date()), clock(new Date(), "", lang), "The earth, as it is this minute.", () => { $("h").textContent = clock(new Date(), "", lang); }); return 14; }
}, TOUR = ["whole", "station", "quake", "night", "dawn", "quake"];
function wander() { const n = TOUR[step++ % TOUR.length]; if ((n === "quake" && !Q.length) || (n === "station" && !S)) return wander(); at = performance.now() + (SHOW[n]() || 12) * 1000; }
// The day in a minute: someone tells it before the globe (morning.js). Any other move ends it, and the globe is yours
const TOLD = { "morning-hi": Hindi, "morning-mr": Marathi, ...Object.fromEntries(Object.keys(TONGUES).map(c => ["morning-" + c, TONGUES[c]])) };   // the languages it is told in beside English; each file says all it says
// The news follows the language chosen last, when stories of today are ready in it; else it is told in English
for (const c of Object.keys(TONGUES)) News.learn(c, TONGUES[c].NEWS);
const liked = () => (TOLD[keep("sx-day-in")] || {}).LANG, tongue = () => { const T = TOLD[keep("sx-day-in")]; return T && News.has(paper, T.LANG) ? T : null; };
// On a phone or a tablet a press is answered at once (owner 2026-12-30: "doesn't work at all after clicking it"): the buttons step aside, the first words are there, and one bar says what is happening and how to end it.
// The voice takes some seconds to be made; pressing again in that time used to end the story each time it began
let bar = null, since = -1e9, asked = 0;
function telling(on) {
  if (tv) return; if (bar) { bar.remove(); bar = null; } document.body.classList.toggle("telling", on); $("hand").inert = on; if (!on) return;
  const b = (t, f, l) => { const e = document.createElement("button"); e.type = "button"; e.className = "chip"; e.textContent = t; if (l) e.setAttribute("aria-label", l); e.onclick = f; return e; }, p = document.createElement("p"), opened = performance.now(), quiet = () => !M || !Score.wanted();
  const s = b("Sound", () => { const was = quiet(); sound(); face(); if (was && retell && day && day.on()) { day.stop(); retell(); } }), face = () => { s.setAttribute("aria-pressed", String(!quiet())); const o = $("snd"); if (o) o.setAttribute("aria-pressed", String(!quiet())); };
  bar = document.createElement("div"); bar.id = "tell"; p.setAttribute("role", "status"); p.textContent = quiet() ? "Sound is off. Read along" : "Getting the voice ready"; if (!quiet()) p.className = "soon"; bar.append(p, s, b("Stop", () => { if (performance.now() - opened < 700) return; asked++; if (day && day.on()) day.stop(); over(); })); face(); document.body.append(bar);
}
const hears = how => { if (!bar) return; const p = bar.firstChild; p.className = ""; p.textContent = how ? "" : "Read along"; }, early = () => performance.now() - since < 5000;   // a second press while it is still starting is impatience, not a wish to end it
function morning(hindi, told) {
  menu(false);
  retell = () => morning(hindi, told);
  if (day && day.on()) { if (early()) return; day.stop(); return over(); } since = performance.now(); if (!M && !tv && Score.wanted() && sound() && $("snd")) $("snd").setAttribute("aria-pressed", "true");   // to ask for someone who speaks is to ask for sound
  telling(true); at = rest = 0; document.body.classList.add("told"); $("say").lang = hindi ? hindi.LANG : "en"; const p = S && S.now(new Date());
  day = begin({ box: $("who"), reel: $("reel"), film: told ? (hindi ? { hi: "hi", mr: "mr" }[hindi.LANG] : "en") : "", tv, calm: slow, music: () => M, over, hears, wait: tv ? 9000 : 1500, words: (k, h, s) => words(k, h, s), lines: told, hindi, kept: hindi && hindi.CLIPS ? spoken("../moves/people/voice/" + hindi.VOICE + "/", hindi.CLIPS) : null, facts: () => ({ hindi: hindi || null, now: new Date(), cities, quakes: Q, station: p ? { km: p.km, over: sea(p.lat, p.lon) } : null }),
    look(l) { if (l.station) G.follow(); else G.go(l.lat, ((l.lon + 540) % 360) - 180, l.far, 5); if (l.mood) play(l.mood, l.hit, l.hit === "ground" ? 4600 : 2600); },
    async voice(text, voice, n = 0) { const r = await fetch(link ? "voice" : "../voice/say", { method: "POST", headers: { "Content-Type": "application/json", ...(link ? { "X-Room": link.id, "X-Screen": link.screen } : {}) }, body: JSON.stringify({ text, voice }) }); if (r.status === 429 && n < 3) { await new Promise(y => setTimeout(y, 1500 * (n + 1))); return this.voice(text, voice, n + 1); } return r.ok && /json/.test(r.headers.get("content-type") || "") ? r.json() : null; } });
}
// The news, from this machine's own page of it. A screen that was not let in gets none; one the owner keeps says good morning with it, once a day
async function news() {
  if (early()) return; if (day && day.on()) { day.stop(); return over(); } since = performance.now(); const me = ++asked; if (!tv) { if (!M && Score.wanted()) sound(); at = rest = 0; document.body.classList.add("told"); telling(true); words("The news", "One moment", ""); }
  const p = await News.get(link, liked()); if (me !== asked) return; since = -1e9; if (!p) { telling(false); document.body.classList.remove("told"); rest = performance.now() + 9000; return words("The news", "It is not here yet", "It is made on your own SecuRAX, every few hours."); }
  keep("sx-news-day", new Date().toDateString()); if (!tv) { const o = $("more"); if (o) o.remove(); $("hand").prepend(News.more(p)); } paper = p; const T = tongue(); const L = News.lines(p, new Date(), T && T.LANG), like = News.IN[liked()]; morning(T, !T && link && like && like.en ? News.soon(L, like.en) : L);
}
async function greet() {   // the browser may want one press before it lets a page sound; it is asked for once, and after a while the news comes in written words
  const h = new Date().getHours(); if (h < 4 || h > 11 || keep("sx-news-day") === new Date().toDateString() || (day && day.on())) return; for (let i = 0; i < 90 && M && !M.on(); i++) { if (day && day.on()) { waits = false; return; } if (!i) { at = rest = 0; const T = tongue(), g = T ? News.IN[T.LANG].press : ["Good morning", "Press OK to hear the news"]; $("say").lang = T ? T.LANG : "en"; words(g[0], g[1], ""); } waits = true; await new Promise(y => setTimeout(y, 500)); if (!waits) return; } waits = false; if (day && day.on()) return; menu(false); news();
}
// Hands that save, on the big screen: the see-through body answers each push a phone in the room feels (hands.js). The music stays with the phone, close to the hands
async function rescue() {
  if (save) return; at = rest = 0; const box = $("body"), c = document.createElement("canvas"), me = save = { h: hands(), B: null, c, last: performance.now() / 1000 }; box.replaceChildren(c); document.body.classList.add("told"); if (M) M.hush(true); words("Hands that save", "Kneel, arms straight", "Your pushes move the blood here, as they would in a chest.");
  try { const { open: body } = await import("../living/heart.js"), b = await body(c, { file: "../moves/3d/chest.bin" }); if (save !== me) return b.end(); me.B = b; box.classList.add("on"); } catch (e) {}
}
function pushed(r) { if (!save) rescue(); save.h.push(performance.now() / 1000); if (r) save.h.rate = r; }
function saved() { const s = save; save = null; $("body").classList.remove("on"); if (M) M.hush(false); setTimeout(() => { if (s.B) s.B.end(); s.c.remove(); }, 1500); }
function bodyDraw() { const s = save, now = performance.now() / 1000; s.h.step(Math.min(0.1, now - s.last), now); s.last = now; if (s.h.count > 2) { const w = s.h.since > 2.2 ? "Push. Do not stop." : word(s.h.rate), t = s.h.flow > 0.55 ? "The blood reaches the brain. " + Math.round(s.h.rate) + " a minute." : "The brain is waiting."; if ($("h").textContent !== w) $("h").textContent = w; if ($("s").textContent !== t) $("s").textContent = t; } if (s.h.since > 90 && s.h.count) return over(); if (s.B) s.B.draw({ bpm: 0, press: slow ? 25 : s.h.down * 54, flow: s.h.flow, wave: s.h.wave, sway: Math.sin(now * 0.15) * 0.25 + 0.15, shift: [0, 6] }); }
function over() { if (save) saved(); telling(false); document.body.classList.remove("told"); $("say").lang = "en"; rest = 0; wander(); if (tv) menu(true); }
// A move, from a wand or from this screen's own controls. After one, the globe waits for you a while before it wanders on
function move(m) {
  if (!G) return; if (m.t === "push") return pushed(m.r); if (save && m.v !== "sound" && m.v !== "hands") { saved(); document.body.classList.remove("told"); } if (bar && (m.t === "turn" || m.t === "zoom")) return; if (m.v === "news") return news(); if (m.v === "news-hi" || m.v === "news-mr") { keep("sx-day-in", "morning-" + m.v.slice(5)); return news(); } if (m.v === "morning" || TOLD[m.v]) { keep("sx-day-in", m.v); return morning(TOLD[m.v]); } if (day && day.on() && m.v !== "sound") { day.stop(); telling(false); document.body.classList.remove("told"); } if (m.v !== "sound" && m.v !== "home") menu(false); if (m.v !== "sound") { rest = performance.now() + (m.t === "go" ? 90000 : 60000); at = 0; }
  if (m.t === "turn") { G.turn(m.x, m.y); return; } if (m.t === "zoom") return G.zoom(m.k);
  if (m.t === "show") { if (m.v === "sound") return tv ? soundCheck() : sound(); if (m.v === "hands") return rescue(); if (m.v === "wander" || m.v === "home") { rest = 0; return wander(); } if (SHOW[m.v]) SHOW[m.v](); return; }
  if (m.t === "go") { const now = new Date(), h = height(now, m.lat, m.lon); G.here(m.lat, m.lon); G.go(m.lat, m.lon, 0.0042, 8); play("ground", "dive", 0, 7.5); setTimeout(() => M && $("h").textContent === m.n && M.hit("arrive"), 8200); words(m.in || "Here", m.n, "", null); const said = "It is " + (m.tz ? clock(now, m.tz, lang) + " there, " : "") + light(h) + "; the ground is shown as by day. "; $("s").textContent = said; setTimeout(() => { if ($("h").textContent !== m.n) return; const p = S && S.next(m.lat, m.lon, now); if (p) $("s").textContent = said + pass(p, now, m.tz, lang); }, 60); }
}

// The names of towns, the largest first, never one on top of another
let named = 0; function names(ms) { if (ms - named < 120 || !cities.length) return; named = ms; const box = $("names"), f = G.cam.far, most = f > 1.5 ? 0 : f > 0.5 ? 7 : 14, put = [], W = innerWidth, H = innerHeight, gap = Math.max(26, H / 24); let n = 0;
  if (most) for (const c of cities) { if (Math.abs(c[1] - G.cam.lat) > f * 60 + 6) continue; const p = G.screen(c[1], c[2]); if (!p || p[0] > W - 90 || (p[1] > H * 0.66 && p[0] < W * 0.5) || (p[1] > H * 0.56 && p[0] > W * 0.7) || p[1] < H * 0.12 || put.some(o => Math.abs(o[1] - p[1]) < gap && Math.abs(o[0] - p[0]) < 190)) continue; put.push(p); let e = box.children[n]; if (!e) { e = document.createElement("span"); box.append(e); } if (e.textContent !== c[0]) e.textContent = c[0]; e.style.transform = "translate(" + p[0].toFixed(1) + "px," + p[1].toFixed(1) + "px)"; e.style.opacity = 1; if (++n >= most) break; }
  for (let i = n; i < box.children.length; i++) box.children[i].style.opacity = 0; }

// Yesterday's whole earth as NASA's NOAA-20 satellite saw it, clouds and all. Today's is still being flown
async function sky() { const day = new Date(Date.now() - 1.25 * 864e5).toISOString().slice(0, 10); if (day === skyOf || !G) return; try { const r = await fetch("https://wvs.earthdata.nasa.gov/api/v1/snapshot?REQUEST=GetSnapshot&TIME=" + day + "&BBOX=-90,-180,90,180&CRS=EPSG:4326&LAYERS=VIIRS_NOAA20_CorrectedReflectance_TrueColor&FORMAT=image/jpeg&WIDTH=" + (tv ? "2048&HEIGHT=1024" : "4096&HEIGHT=2048"), { credentials: "omit", referrerPolicy: "no-referrer", cache: "force-cache" }); if (!r.ok || !/image/.test(r.headers.get("content-type") || "")) return; const b = await createImageBitmap(await r.blob()), c = document.createElement("canvas"); c.width = b.width; c.height = b.height; c.getContext("2d").drawImage(b, 0, 0); b.close(); G.sky(c); skyOf = day; } catch (e) {} }
async function facts() {   // two public lists, asked by this screen itself; the last answer stands in when there is no connection
  try { const d = await (await fetch(QUAKES, { referrerPolicy: "no-referrer", credentials: "omit" })).json(); Q = quakes(d); keep("sx-globe-q", Q); } catch (e) { Q = (keep("sx-globe-q") || []).filter(q => Date.now() - q.at < 864e5); } if (G) G.quakes(Q);
  const old = keep("sx-globe-s"); if (!S || !old || Date.now() - old.at > 6 * 36e5) { let t = null; try { const d = await (await fetch(STATION, { referrerPolicy: "no-referrer", credentials: "omit" })).json(); if (/^1 25544/.test(d.line1) && /^2 25544/.test(d.line2)) { t = { at: Date.now(), l1: d.line1, l2: d.line2 }; keep("sx-globe-s", t); } } catch (e) {} t = t || (old && Date.now() - old.at < 7 * 864e5 ? old : null); if (t) { S = station(t.l1, t.l2); if (G) G.station(S); } }
}
async function listen() {   // a code on the big screen, and an open ear for the wands; where this address has no door there is simply no code
  const key = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(18)))).replace(/\+/g, "-").replace(/\//g, "_"), post = (u, b) => fetch(u, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }); let room; try { const r = await post("link/new", { key, ...(keep("sx-tv") ? { tv: keep("sx-tv") } : {}) }); if (r.status === 404 || r.status === 405 || !/json/.test(r.headers.get("content-type") || "")) return false; if (!r.ok) throw new Error("busy"); room = await r.json(); link = room; } catch (e) { setTimeout(listen, 30000); return true; }
  $("qr").innerHTML = window.SXQR.svg(new URL("wand.html#" + room.id + "." + key, location.href).href, "Scan to turn the globe with your phone"); inside = null; $("ct").textContent = "Scan it with your phone to begin."; $("card").hidden = false; let lost = 0; if (link.open) ready(link);
  while (lost < 5) { try { const r = await post("link/" + room.id + "/hear", { screen: room.screen }); if (r.status === 404) break; if (!r.ok) throw new Error("line"); const rd = r.body.getReader(), dec = new TextDecoder(); let buf = ""; for (;;) { const { value, done } = await rd.read(); if (done) break; lost = 0; buf += dec.decode(value, { stream: true }); let k; while ((k = buf.indexOf("\n")) >= 0) { const l = buf.slice(0, k); buf = buf.slice(k + 1); if (!l) continue; const m = JSON.parse(l); if (m.t === "open" || (m.t === "ready" && m.open)) { $("ct").textContent = "Anyone here can scan it too."; $("card").classList.add("open"); if (!inside) ready(link); } else if (m.t === "keep") keep("sx-tv", m.v || null); else if (m.t !== "ready" && m.t !== "over") move(m); } } } catch (e) {} lost++; await new Promise(y => setTimeout(y, 1200 * lost)); }
  $("card").hidden = true; setTimeout(listen, 1500); return true;
}
async function start() {
  try { G = await open($("c"), { lite: tv || (navigator.deviceMemory || 8) <= 2, tv, calm: slow, pictures: GROUND, heights: HILLS }); }
  catch (e) { return words("The living globe", "This screen cannot draw it", tv ? "Its browser has no 3D. Show the globe from a phone instead: mirror the phone’s screen to this TV." : "This browser has no 3D. Try another browser or device."); }
  if (tv) document.body.classList.add("tv"); const beat = ms => { const who = !!(day && day.on()); G.busy(!!(day && day.drawn()) || !!save); const drew = day && day.filming() && $("reel").classList.contains("on") ? false : G.draw(ms); if (day) day.draw(ms); if (save) bodyDraw(); if (drew !== false && !(tv && who)) names(ms); if (live && ms % 1000 < 20) live(); if ((at && ms > at) || (rest && ms > rest)) { rest = 0; wander(); } requestAnimationFrame(beat); }; requestAnimationFrame(beat); setInterval(() => live && live(), 1000);
  fetch("cities.txt").then(r => r.text()).then(t => { cities = t.trim().split("\n").map(l => { const f = l.split("\t"); return [f[0], +f[1], +f[2]]; }); }).catch(() => {}); await Promise.race([facts(), new Promise(y => setTimeout(y, 2500))]); if (Q.length) G.quakes(Q); if (S) G.station(S); setInterval(facts, 5 * 60000); sky(); setInterval(sky, 36e5); wander();
  $("src").textContent = "Earth and clouds: NASA. Ground: Sentinel-2 cloudless by EOX (Copernicus data 2016, CC BY 4.0). Heights: Mapzen. Places: GeoNames (CC BY 4.0). Earthquakes: USGS";
  if (tv) listen().then(met => { if (!met) words("The living globe", "It wanders by itself here", "To turn it with a phone, open it at the address of your own SecuRAX."); });
  if (!tv) { document.body.classList.add("near"); $("x").hidden = false; $("hand").hidden = false; controls($("hand"), move, { sound }); } else { tvSound(); }
  const c = $("c"), F = new Map(); let gap = 0; c.onpointerdown = e => { c.setPointerCapture(e.pointerId); F.set(e.pointerId, [e.clientX, e.clientY]); gap = 0; if (bar) return; G.stop(); if (document.activeElement) document.activeElement.blur(); }; c.onpointerup = c.onpointercancel = e => { F.delete(e.pointerId); gap = 0; };
  c.onpointermove = e => { const o = F.get(e.pointerId); if (!o) return; F.set(e.pointerId, [e.clientX, e.clientY]); if (F.size === 2) { const [a, b] = [...F.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) move({ t: "zoom", k: gap / g }); gap = g; } else move({ t: "turn", x: (e.clientX - o[0]) * 0.006, y: (e.clientY - o[1]) * 0.006 }); }; c.onwheel = e => { e.preventDefault(); move({ t: "zoom", k: Math.exp(e.deltaY * 0.001) }); };
  addEventListener("keydown", e => { if (e.target.tagName === "INPUT") return; const k = { ArrowLeft: ["turn", 0.12, 0], ArrowRight: ["turn", -0.12, 0], ArrowUp: ["turn", 0, 0.12], ArrowDown: ["turn", 0, -0.12] }[e.key]; if (k) { e.preventDefault(); move({ t: "turn", x: k[1], y: k[2] }); } else if (e.key === "Enter" && e.target === document.body) { if (waits || (day && day.on())) return; rest = 0; wander(); } else if (e.key === "+" || e.key === "=") move({ t: "zoom", k: 0.7 }); else if (e.key === "-") move({ t: "zoom", k: 1.4 }); });
  try { await navigator.wakeLock.request("screen"); } catch (e) {}
}
start();
