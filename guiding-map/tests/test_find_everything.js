// test_find_everything (owner, 2026-12-29: "APAAR" was on a screen and Find said "Nothing matched"): every line on every screen, and the person's own
// notes, are found, forgiven a slip in spelling, and opened at the very line. The index is made by a crawl, and this fails when it has gone stale.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom"), { build } = require("./find_crawl.js");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + String(d).slice(0, 400) : "")); } };
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8"), index = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "find-index.json"), "utf8"));
const page = more => { let sent = 0; const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://hub.securax.localhost/", virtualConsole: new VirtualConsole(), beforeParse(w) {
  const put = (k, v) => w.localStorage.setItem(k, JSON.stringify(v)); put("gm_mine_done", true); put("gm_intro_seen", true); put("gm_region", "local");
  put("sovP", { name: "Fake", dob: "1985-01-01", pname: "Fakir", country: "India", gross: 1, net: 1, exp: 1, kids: [{ name: "Kiddo", dob: "2016-05-05", sex: "f" }], loans: [{ type: "Home Loan", name: "Nestbank home loan", remaining: 5, rate: 8, emi: 1 }], parents: [] });
  put("gm_inbox", [{ id: "n1", kind: "note", t: "Plumber\nthe grey valve behind the washing machine sticks" }, { id: "n2", kind: "note", t: "<img src=x onerror=alert(1)> zebra" }, { id: "n3", kind: "note", t: "\u0926\u0942\u0927 \u0906\u0923\u093e\u092f\u091a\u0947" }]);
  Object.entries(more || {}).forEach(([k, v]) => put(k, v)); w.fetch = () => { sent++; return Promise.reject(new Error("offline")); };
  w.scrollTo = () => {}; w.alert = () => {}; w.confirm = () => false; w.HTMLCanvasElement.prototype.getContext = () => null; w.Element.prototype.scrollIntoView = function () { w._at = this; };
} }).window; w._sent = () => sent; w.eval(fs.readFileSync(path.join(__dirname, "..", "find.js"), "utf8")); return w; };
const flat = r => r.reduce((a, g) => a.concat(g.items.map(x => ({ k: g.kind, ...x }))), []), top = (w, q) => flat(w.gmFind(q)), has = (w, q, rx) => top(w, q).some(x => rx.test(x.t + " " + x.sub));
(async () => {
  const w = page(), d = w.document, away = page({ gm_region: "global", sovP: { name: "Fake", dob: "1985-01-01", country: "Canada", gross: 1, net: 1, exp: 1, kids: [], loans: [], parents: [] } });
  const fresh = build(); await new Promise(r => setTimeout(r, 2500));
  ok("APAAR is found, for the child it is about", has(w, "APAAR", /Kiddo: APAAR ID/), JSON.stringify(top(w, "APAAR")));
  for (const [q, rx] of [["digilocker", /DigiLocker/i], ["apar id", /APAAR/], ["insurence", /insur/i], ["abha", /ABHA/i], ["emergancy fund", /emergency fund/i], ["how do i get my apaar id", /APAAR/], ["breathing", /breath/i], ["nominee", /nominee|nomination/i], ["password", /password/i]]) ok("found: " + q, has(w, q, rx), JSON.stringify(top(w, q).slice(0, 4)));
  ok("inside a note, not only its title", has(w, "grey valve", /Plumber/) && has(w, "washing", /Plumber/));
  ok("a note in Marathi", has(w, "\u0926\u0942\u0927", /\u0926\u0942\u0927/));
  ok("a loan and a partner by name", has(w, "nestbank", /Nestbank/) && has(w, "fakir", /partner/));
  const EVERYDAY = "cyber range,theatre,movie,film,chat,ask ai,command center,vault,photos,health,doctor,medicine,blood group,birthday,wifi password,bank account frozen,fraud,lost phone,lost wallet,emergency contact,will,nominee,insurance claim,term insurance,emi,credit card,credit score,tax,itr,salary,budget,spend,rent,tenant,passport renewal,driving licence,pan card,aadhaar,vaccine,school fees,education fund,ppf,retirement,gratuity,resume,find work,interview,leave,holiday,travel,sleep,meditation,workout,water,habits,goals,okr,weekly review,calendar,google calendar,outlook,notes,backup,sync,ipad,dark mode,language,marathi,font size,notifications,alerts,lock,fingerprint,sign in,export,erase,update,help,privacy,share,phishing,otp scam,digital arrest,parents,anxiety,stress,weight,electricity bill,earthquake,fire,first aid".split(",");
  const empty = EVERYDAY.filter(q => !top(w, q).length); ok("every everyday word finds something (21 of 86 found nothing before)", !empty.length, empty.join());
  ok("films lead to where films are, never to a guess at a spelling", /Theatre/.test(top(w, "film")[0].t + top(w, "film")[0].sub), JSON.stringify(top(w, "film")[0]));
  ok("nonsense still finds nothing", top(w, "qqzzxxv").length === 0);
  ok("every hit can open and says where it is", ["apaar", "loan", "sleep"].every(q => top(w, q).every(x => x.go && x.sub)));
  ok("India's own lines never show elsewhere", !has(away, "apaar", /APAAR/), JSON.stringify(top(away, "apaar")));
  w.gmFindOpen(); const i = d.getElementById("gmFindIn"); i.value = "zebra"; i.dispatchEvent(new w.Event("input"));
  ok("a crafted note stays text", !d.querySelector("#gmFindOut img") && /zebra/.test(d.getElementById("gmFindOut").textContent));
  ok("the word that matched is marked", (d.querySelector("#gmFindOut mark") || {}).textContent === "zebra");
  ok("the box sits at the top, above the keyboard", d.getElementById("gmOverlay").style.alignItems === "flex-start");
  i.value = "apaar"; i.dispatchEvent(new w.Event("input")); d.querySelector("#gmFindOut button").click(); await new Promise(r => setTimeout(r, 400));
  ok("a tap goes to the very line, unfolded and marked", w._at && /APAAR/.test(w._at.textContent) && w._at.classList.contains("gm-found") && !w._at.closest("details:not([open])"), w._at && w._at.textContent);
  const t0 = Date.now(); for (const q of ["a home", "loan", "insurance", "emergency fund", "sleep", "tax", "parent", "school", "passport", "retire"]) w.gmFind(q);
  ok("a search is quick: ten in under a second, even here", Date.now() - t0 < 1000, Date.now() - t0); const s0 = w._sent(); w.gmFind("grey valve"); await new Promise(r => setTimeout(r, 50)); ok("nothing leaves the device to be searched", w._sent() === s0);
  const now = await fresh, all = o => Object.entries(o).flatMap(([t, x]) => [...x.all, ...x.india, ...x.away].map(y => t + "|" + y)), was = new Set(all(index)), want = all(now), lost = want.filter(x => !was.has(x));
  ok("the crawl sees every screen", Object.keys(now).length >= 27 && want.length > 1500, want.length);
  ok("the index is up to date (else run: node tests/find_crawl.js && node build.js)", lost.length <= want.length * 0.02, lost.length + " new lines, such as " + lost.slice(0, 3).join(" / "));
  ok("nobody's invented life is in it", !/\b(Maya|Arun|Tara)\b/.test(JSON.stringify(index)));
  console.log("test_find_everything: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})();
