// Do it here (owner 2027-01-01): a step never only names a place; the leak check sends five characters and no more.
const fs = require("fs"), path = require("path"), crypto = require("crypto"), { JSDOM } = require("jsdom"), D = path.join(__dirname, ".."), html = fs.readFileSync(path.join(D, "index.html"), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d ? " " + d : "")); } };
(async () => {
  const asked = [], pw = "password", hex = crypto.createHash("sha1").update(pw).digest("hex").toUpperCase();
  const w = new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true, url: "https://own.example/", beforeParse(w) { w.localStorage.setItem("gm_mine_done", "true"); w.scrollTo = () => {}; w.alert = () => {}; Object.defineProperty(w, "crypto", { value: crypto.webcrypto }); w.TextEncoder = TextEncoder; w.Uint8Array = Uint8Array; w.fetch = (u, o) => { asked.push([String(u), o]); return /pwnedpasswords/.test(u) ? Promise.resolve({ ok: true, text: () => Promise.resolve("0000:1\r\n" + hex.slice(5) + ":42\r\n") }) : Promise.reject(new Error("offline")); }; } }).window;
  await new Promise(r => setTimeout(r, 1200));
  const card = html.slice(html.indexOf('id:"r_cyber"')), steps = eval(card.slice(card.indexOf("steps:[") + 6, card.indexOf("],\n    tip:") + 1));
  ok("seven cyber steps", steps.length === 7); ok("every one can be done from here", steps.every(s => /Do it here/.test(w.gmHow(s))), steps.filter(s => !w.gmHow(s)).join(" | "));
  ok("an unrelated step is left alone", w.gmHow("Executor named") === ""); ok("links open safely and over https", steps.every(s => (w.gmHow(s).match(/<a [^>]*>/g) || []).every(a => /href="https:/.test(a) && /rel="noopener noreferrer"/.test(a))));
  ok("the password check is on the leak step only", steps.filter(s => /type="password"/.test(w.gmHow(s))).length === 1);
  asked.length = 0; const n = await w.gmLeaks(pw); ok("a leaked password is counted", n === 42, String(n)); ok("five characters leave, and no more", asked.length === 1 && asked[0][0] === "https://api.pwnedpasswords.com/range/" + hex.slice(0, 5) && !JSON.stringify(asked).includes(hex.slice(5)) && asked[0][1].credentials === "omit" && asked[0][1].referrerPolicy === "no-referrer");
  w.fetch = () => Promise.reject(new Error("offline")); ok("no line is said, not called clean", (await w.gmLeaks(pw)) === null);
  const box = w.document.createElement("div"); box.innerHTML = w.gmHow(steps[6]); w.document.body.append(box); const inp = box.querySelector("input"); inp.value = pw; box.querySelector(".gm-pw-go").click(); await new Promise(r => setTimeout(r, 100));
  ok("the box is emptied at once and nothing is kept", inp.value === "" && !Object.keys(w.localStorage).some(k => (w.localStorage.getItem(k) || "").includes(pw + '"')));
  // everywhere: every goal and risk checklist step that sends the person somewhere has its way there. A new one fails here until it has one.
  const OUT = /\b[a-z0-9-]+\.(com|in|org|net|io|gov\.in|co\.in)\b|\b(app|portal|website|online|download|install)\b|\b(CIBIL|EPFO|UAN|Aadhaar|DigiLocker|NPS|PPF|CAS|Kite|Zerodha|Groww|Bitwarden|Anki|Coursera|NPTEL|YouTube|Strava|WhatsApp|Google|LinkedIn|ITR|AIS|26AS|e-?filing|FASTag|PUC|RC|PAN|KYC|UPI|Policybazaar|ABHA)\b/i, bare = new Set(); let read = 0;
  for (const fn of ["openK", "openR"]) for (let i = 0; i < 60; i++) { try { w[fn](i); } catch (e) { continue; } for (const el of w.document.querySelectorAll("#m_sys .step-t")) { const c = el.cloneNode(true); c.querySelectorAll(".gm-how").forEach(x => x.remove()); read++; if (OUT.test(c.textContent) && !el.querySelector(".gm-how")) bare.add(c.textContent.trim().slice(0, 90)); } }
  ok("the checklists were read", read > 150, String(read)); ok("no step only names a place", bare.size === 0, [...bare].join(" | "));
  console.log("test_do_it_here: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
})().catch(e => { console.log("FAIL 1 " + e.stack); process.exit(1); });
