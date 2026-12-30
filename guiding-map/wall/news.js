// The news on the big screen (owner 2026-12-30): the few stories that matter this morning, told by a person before the turning earth, which flies to each place. It ends, and says so.
// This machine picked them from public feeds and wrote them anew (intel/newswatch.py). Here they only become lines: said, shown, and never without who reported them.
const PART = h => (h < 4 ? "Hello" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"), COUNT = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven"], nth = n => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
export const both = l => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1]);
// As a voice says it: money and shares in words, no sign it would stumble on
export const aloud = s => String(s).replace(/₹\s?([\d.,]*\d)(\s?(?:lakh crore|crore|lakh|thousand|billion|million))?/g, "$1$2 rupees").replace(/\$\s?([\d.,]*\d)(\s?(?:billion|million|trillion))?/g, "$1$2 dollars").replace(/(\d),(?=\d)/g, "$1").replace(/(\d)\s?%/g, "$1 percent").replace(/&/g, " and ").replace(/(\d)[–-](?=\d)/g, "$1 to ").replace(/[^\p{L}\p{N} .,'’?!:;()-]/gu, " ").replace(/\s+/g, " ").trim();
const cut = s => (s.length <= 380 ? s : s.slice(0, 380).replace(/[^.!?]*$/, "") || s.slice(0, 380));
export function fit(p) { return p && Array.isArray(p.stories) && p.made > 0 ? { made: p.made, stories: p.stories.filter(s => s && typeof s.title === "string" && s.title && Array.isArray(s.from) && s.from.length).slice(0, 7) } : null; }
export function lines(p, now) {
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
export async function get(link) { try { const r = await fetch("news", { cache: "no-store", headers: link ? { "X-Room": link.id, "X-Screen": link.screen } : {} }); return r.ok && /json/.test(r.headers.get("content-type") || "") ? fit(await r.json()) : null; } catch (e) { return null; } }
// On the phone: each story's own page, at the maker's, to read in full
export function more(p) {
  const box = document.createElement("div"); box.id = "more"; box.className = "more"; for (const s of p.stories) { if (!/^https:\/\//.test(s.link || "")) continue; const a = document.createElement("a"), q = document.createElement("small"); a.href = s.link; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = s.title; q.textContent = s.from[0]; a.append(q); box.append(a); } return box;
}
