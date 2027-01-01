// The phone as the wand: the TV's code brought it here. The key stays in the part of the link a browser never sends to anyone, and goes only to this door.
import { controls } from "./controls.js";
import { get, more, taste } from "./news.js";
const $ = id => document.getElementById(id), [id, key] = location.hash.slice(1).split("."), say = (h, s) => { $("h").textContent = h; $("s").textContent = s; }; let q = [], busy = false, dead = false, wake = null;
const ask = m => fetch("link/" + encodeURIComponent(id) + "/say", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify(m ? { key, m } : { key }) });
function over(h, s, link) { dead = true; say(h, s); $("hand").replaceChildren(); if (link) { const a = document.createElement("a"); a.className = "b"; a.href = "/door/"; a.textContent = "Sign in here"; $("hand").append(a); } }
// One at a time and never a queue of old turns: while one is on its way, the next ones add up
async function pump() { if (busy || dead) return; busy = true; while (q.length && !dead) { const m = q.shift(); try { const r = await ask(m); if (r.status === 404) over("This globe has closed", "Scan the new code on the TV."); else if (r.status === 429) await new Promise(y => setTimeout(y, 400)); else if (r.ok) $("s").textContent = ""; } catch (e) { $("s").textContent = "The line is weak. It comes back by itself."; await new Promise(y => setTimeout(y, 900)); } } busy = false; }
function send(m) { if (/^news/.test(m.v)) read(); else if (m.t === "show") { const o = $("more"); if (o) o.remove(); } if (/^morning-/.test(m.v || "")) mine(true); else mine(m.v === "morning"); const l = q[q.length - 1]; if (m.t === "turn" && l && l.t === "turn") { l.x = Math.max(-2, Math.min(2, l.x + m.x)); l.y = Math.max(-2, Math.min(2, l.y + m.y)); } else q.push(m); if (q.length > 20) q.shift(); pump(); }
// While the big screen tells the news, this phone holds the full stories, and one button that keeps the TV: from then on it needs no code, and says good morning with the news by itself
async function read() {
  if ($("more")) return; const p = await get(); if (!p) return; const box = more(p), b = document.createElement("button"); b.type = "button"; b.className = "b"; b.textContent = "Tell me every morning on this TV";
  b.onclick = async () => { b.disabled = true; try { const r = await fetch("link/" + encodeURIComponent(id) + "/keep", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ key }) }); b.textContent = r.ok ? "Done. It greets you with the news from tomorrow" : r.status === 401 || r.status === 403 ? "Only a phone your door knows can do this" : "That did not work. Try again"; b.disabled = r.ok; } catch (e) { b.textContent = "No connection. Try again"; b.disabled = false; } };
  const c = document.createElement("button"); c.type = "button"; c.className = "chip"; c.textContent = "Back to the globe"; c.onclick = () => box.remove(); box.prepend(b); box.append(c); $("hand").prepend(box); taste(box, c);
}
// While the big screen tells the world's day, this phone offers the way to yours: it opens here, and nothing of it is sent to the screen
function mine(on) { let a = $("mine"); if (!on) { if (a) a.remove(); return; } if (a) return; a = document.createElement("a"); a.id = "mine"; a.className = "b"; a.href = "../"; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Your own day, on this phone only"; $("hand").append(a); }
(async () => {
  if (!id || !key) {   // opened without the code: say the very words to type on the TV, and leave a way back
    over("Point your phone at the TV", "In the TV’s own browser, open the address below. A code appears there: scan it with this phone’s camera.");
    const w = document.createElement("p"), a = document.createElement("a"); w.className = "addr"; w.textContent = location.host + "/tv"; a.className = "b"; a.href = "../"; a.textContent = "Back to My SecuRAX"; $("hand").append(w, a); return;
  }
  try { const r = await ask(); if (r.status === 403) return over("Let this phone in first", "The first phone has to be one your door knows. Sign in once, then scan the code on the TV again. After that anyone in the room can scan it.", true); if (!r.ok) return over("This code has ended", "Look at the TV for a new one, and scan that."); }
  catch (e) { return over("No connection", "Check the Wi-Fi or mobile data, then scan the code again."); }
  say("You have the globe", "Hold the pad and point at the TV."); controls($("hand"), send, { wand: true });
  const awake = async () => { try { wake = await navigator.wakeLock.request("screen"); } catch (e) {} }; awake(); document.addEventListener("visibilitychange", () => { if (!document.hidden && !dead) awake(); });
})();
