// The phone as the wand: the TV's code brought it here. The key stays in the part of the link a browser never sends to anyone, and goes only to this door.
import { controls } from "./controls.js";
const $ = id => document.getElementById(id), [id, key] = location.hash.slice(1).split("."), say = (h, s) => { $("h").textContent = h; $("s").textContent = s; }; let q = [], busy = false, dead = false, wake = null;
const ask = m => fetch("link/" + encodeURIComponent(id) + "/say", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify(m ? { key, m } : { key }) });
function over(h, s, link) { dead = true; say(h, s); $("hand").replaceChildren(); if (link) { const a = document.createElement("a"); a.className = "b"; a.href = "/door/"; a.textContent = "Sign in here"; $("hand").append(a); } }
// One at a time and never a queue of old turns: while one is on its way, the next ones add up
async function pump() { if (busy || dead) return; busy = true; while (q.length && !dead) { const m = q.shift(); try { const r = await ask(m); if (r.status === 404) over("This globe has closed", "Scan the new code on the TV."); else if (r.status === 429) await new Promise(y => setTimeout(y, 400)); else if (r.ok) $("s").textContent = ""; } catch (e) { $("s").textContent = "The line is weak. It comes back by itself."; await new Promise(y => setTimeout(y, 900)); } } busy = false; }
function send(m) { if (m.v === "morning-hi") mine(true); else mine(m.v === "morning"); const l = q[q.length - 1]; if (m.t === "turn" && l && l.t === "turn") { l.x = Math.max(-2, Math.min(2, l.x + m.x)); l.y = Math.max(-2, Math.min(2, l.y + m.y)); } else q.push(m); if (q.length > 20) q.shift(); pump(); }
// While the big screen tells the world's day, this phone offers the way to yours: it opens here, and nothing of it is sent to the screen
function mine(on) { let a = $("mine"); if (!on) { if (a) a.remove(); return; } if (a) return; a = document.createElement("a"); a.id = "mine"; a.className = "b"; a.href = "../"; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Your own day, on this phone only"; $("hand").append(a); }
(async () => {
  if (!id || !key) return over("Scan the code on the TV", "Open this address with /tv at the end in the TV’s own browser. A code appears there.");
  try { const r = await ask(); if (r.status === 403) return over("Let this phone in first", "The first phone has to be one your door knows. Sign in once, then scan the code on the TV again. After that anyone in the room can scan it.", true); if (!r.ok) return over("This code has ended", "Look at the TV for a new one, and scan that."); }
  catch (e) { return over("No connection", "Check the Wi-Fi or mobile data, then scan the code again."); }
  say("You have the globe", "Hold the pad and point at the TV."); controls($("hand"), send, { wand: true });
  const awake = async () => { try { wake = await navigator.wakeLock.request("screen"); } catch (e) {} }; awake(); document.addEventListener("visibilitychange", () => { if (!document.hidden && !dead) awake(); });
})();
