// Face the Room: who asks what, and what the sound of an answer says about it. Pure: no page, no network, no AI, and it never claims to know the words.
export const CAP = 90, AIM = 45;   // an answer to a board: under a minute; the room stops you at ninety seconds
export const ROOMS = {
  breach: {
    name: "The board, the morning after a breach", people: ["The risk chair", "The chair", "The business head"],
    brief: ["Customer records were copied on Friday night.", "Two systems are switched off. Payments still run.", "You found out nine hours ago. You do not yet know how they came in."],
    asks: [
      { who: 1, ask: "Good morning. In one minute: what happened, and how bad is it?", hold: ["What is known, in one plain sentence", "What it touches: customers, money, service", "What you do not know yet, and when you will"], model: "Someone copied customer records on Friday night. Payments are running and no money has moved. We do not yet know how many people it touches; I will have that number by four this afternoon." },
      { who: 0, ask: "Is it over? Can you promise us they are out?", cut: "That sounds like a no. Yes or no?", hold: ["No promise you cannot keep", "What you have closed, and what you are watching", "What would make you sure"], model: "I cannot promise that today. The two systems they used are off and every key to them is changed. I will call it over when three days pass with nothing new, and I will tell you each evening." },
      { who: 2, ask: "Every hour those systems are down costs us customers. Why are they still off?", cut: "My team says it is safe to switch them on now.", hold: ["The cost, said before they say it", "What going back too early would risk", "The hour of the next decision, and who takes it"], model: "You are losing sales, and I know what that costs. If we go back before the door is closed, we may lose the payments as well. I will bring you a decision at two o’clock, with both risks in money and hours." },
      { who: 0, ask: "Were we warned about this? Did anyone know?", hold: ["The fact, even when it hurts", "No name to blame, and no excuse", "What changes from today"], model: "Yes. A review in March named this weakness, and we planned the fix for next quarter. That was my call. The fix began this morning, and you will see every open warning of that kind on Monday." },
      { who: 1, ask: "Last one. What do you need from us, right now?", hold: ["One decision, asked for plainly", "By when, and what it costs", "What happens if they say no"], model: "One decision, before you leave this room: let me spend on outside investigators today. Without them we may take weeks to learn what was taken, and we could tell our customers something untrue." }
    ]
  }
};
// Loudness every 50 ms while the person had the floor: how long they took to begin, how long they spoke, where they stopped for breath, whether the end was lost.
export function shape(levels, step = 0.05) {
  const n = levels.length, up = Array.from(levels).sort((a, b) => a - b), noise = up[Math.floor(n * 0.003)] || 0, loud = up[Math.floor(n * 0.92)] || 0; if (n * step < 2) return { ok: false, why: "short" }; if (loud < 0.004) return { ok: false, why: "quiet" }; if (loud < noise * 2.2) return { ok: false, why: "noise" };
  const on = Array.from(levels, v => v > noise + (loud - noise) * 0.12), a = on.indexOf(true), b = on.lastIndexOf(true), secs = (b - a + 1) * step, stops = []; let run = 0; if (secs < 3) return { ok: false, why: "short" };
  for (let i = a; i <= b; i++) { if (!on[i]) run++; else { if (run * step >= 0.45) stops.push(run * step); run = 0; } }
  const mean = (x, y) => { let s = 0, c = 0; for (let i = Math.max(a, x); i <= Math.min(b, y); i++) if (on[i]) { s += levels[i]; c++; } return c ? s / c : 0; }, all = mean(a, b), k = Math.round(1.2 / step);
  return { ok: true, start: a * step, secs, pauses: stops.length, longest: Math.max(0, ...stops), fade: all ? mean(b - k, b) / all : 1 };
}
// One thing to change, the one that helps most. key counts across the five answers, so the end can name what came up most.
export function advice(s) {
  const n = x => Math.round(x);
  if (!s) return { key: "", text: "Check it against the three things below." };
  if (!s.ok) return { key: "", text: s.why === "quiet" ? "I could hardly hear you. Hold the phone closer, and speak to the far end of the table." : s.why === "noise" ? "Your room was louder than you, so I cannot judge this one. Check it against the three things below." : "That was very short. Say what you know, what you do not, and when you will." };
  if (s.secs > 70) return { key: "long", text: "You spoke for " + n(s.secs) + " seconds. A board stops listening after about a minute. Give the answer first, then stop." };
  if (s.longest >= 4) return { key: "gap", text: "You went silent for " + n(s.longest) + " seconds. Say “let me think for a moment” and the silence becomes yours." };
  if (s.secs > 15 && s.pauses < Math.floor(s.secs / 12)) return { key: "rush", text: "It ran together: " + (s.pauses === 0 ? "no pause" : s.pauses === 1 ? "one pause" : s.pauses + " pauses") + " in " + n(s.secs) + " seconds. Stop for one breath after each point." };
  if (s.start > 5) return { key: "start", text: "You took " + n(s.start) + " seconds to begin. Say the first plain fact at once; the rest will follow." };
  if (s.fade < 0.35) return { key: "fade", text: "Your last words faded. Keep the last three as strong as the first three." };
  return { key: "good", text: "Steady: " + n(s.secs) + " seconds, with " + (s.pauses === 1 ? "one clear pause" : s.pauses + " clear pauses") + "." };
}
export const NEXT = { long: "Answer first, then stop.", gap: "Say “let me think”, then think.", rush: "One breath after each point.", start: "Begin with one plain fact.", fade: "Keep the last three words strong.", away: "Look at the lens.", lips: "Open your mouth a little wider.", tail: "Slow the last sentence." };
export function most(keys) { const c = {}; keys.filter(k => NEXT[k]).forEach(k => { c[k] = (c[k] || 0) + 1; }); return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || ""; }
export const cutAt = (q, secs, done) => !!(q.cut && !done && secs >= 14);   // they break in once, after you have found your feet
