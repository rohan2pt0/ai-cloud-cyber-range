// The outside watchman (doc 142): it lives away from the server, so it still speaks when the server cannot.
// The server sends one beat every two minutes, and with it a message to its owner's phones that is already sealed for each phone and signed for
// a few hours. The watchman cannot read or change that message; it only posts it when the beats stop. It holds no key to the server, no key to
// the phones and nothing about the person. Every address but the one the server uses answers "not found".
const SILENT_MS = 10 * 60e3, AGAIN_MS = 6 * 3600e3, MAX = 64 * 1024, MAX_DEVICES = 20;
const PUSH = ["fcm.googleapis.com", "updates.push.services.mozilla.com", ".push.apple.com", ".notify.windows.com"];
const HEADERS = ["Authorization", "Content-Encoding", "Content-Type", "TTL", "Urgency"];
const no = () => new Response("not found", { status: 404 });

export function pushHost(url) {
  let u; try { u = new URL(url); } catch { return false; }
  return u.protocol === "https:" && !u.username && !u.password && !u.port && PUSH.some(h => u.hostname === h || (h[0] === "." && u.hostname.endsWith(h)));
}
export function clean(list) {   // only sealed messages for a browser's own push service, only the headers they need
  if (!Array.isArray(list)) return [];
  return list.filter(x => x && pushHost(x.endpoint) && typeof x.body === "string" && x.body.length < 8000 && x.headers && typeof x.headers === "object").slice(0, MAX_DEVICES)
    .map(x => ({ endpoint: x.endpoint, body: x.body, headers: Object.fromEntries(HEADERS.filter(h => typeof x.headers[h] === "string").map(h => [h, x.headers[h].slice(0, 2000)])) }));
}
async function same(a, b) {   // compares in the same time whatever is sent
  const d = async s => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), [x, y] = await Promise.all([d(a), d(b)]);
  let r = 0; for (let i = 0; i < x.length; i++) r |= x[i] ^ y[i]; return r === 0;
}
async function tell(list, post) {
  const got = await Promise.all(list.map(x => post(x.endpoint, { method: "POST", redirect: "manual", headers: x.headers, body: Uint8Array.from(atob(x.body), c => c.charCodeAt(0)) }).then(r => r.status >= 200 && r.status < 300, () => false)));
  return got.filter(Boolean).length;
}
export async function beat(req, env, now = Date.now(), post = fetch) {
  const u = new URL(req.url), key = (req.headers.get("Authorization") || "").replace(/^Bearer /, "");
  if (req.method !== "POST" || u.pathname !== "/beat" || !env.WATCHMAN_KEY || !(await same(key, env.WATCHMAN_KEY))) return no();
  const text = await req.text(); if (text.length > MAX) return new Response("too big", { status: 413 });
  let j; try { j = JSON.parse(text); } catch { return new Response("not JSON", { status: 400 }); }
  if (j.do === "off") { await env.STATE.delete("beat"); await env.STATE.delete("told"); return Response.json({ ok: true, watching: false }); }
  const down = clean(j.down);
  if (j.do === "test") return Response.json({ ok: true, told: await tell(down, post) });
  const last = JSON.parse(await env.STATE.get("beat") || "null"), keep = "down" in j ? down : (last && last.down) || [];   // it could not seal a new one: keep the last
  if (j.ok === false) {   // the machine runs, but what a person opens on it does not answer: the clock goes on
    await env.STATE.put("beat", JSON.stringify({ at: last ? last.at : now, down: keep })); return Response.json({ ok: true, watching: true, devices: keep.length });
  }
  await env.STATE.put("beat", JSON.stringify({ at: now, down: keep }));
  const told = await env.STATE.get("told"); if (told) await env.STATE.delete("told");
  return Response.json({ ok: true, watching: true, devices: keep.length, was_silent: !!told });
}
export async function look(env, now = Date.now(), post = fetch) {
  const b = JSON.parse(await env.STATE.get("beat") || "null"); if (!b || now - b.at < SILENT_MS) return "fine";
  const t = JSON.parse(await env.STATE.get("told") || "null");
  if (t && (t.sent || now - t.at > AGAIN_MS)) return "told";   // once is enough; when no phone took it, try again until the signature ends
  const sent = await tell(b.down || [], post);
  if (!t || sent) await env.STATE.put("told", JSON.stringify({ at: t ? t.at : now, sent }));   // the free plan counts writes
  return sent ? "told now" : "nobody took it";
}
export default { fetch: (req, env) => beat(req, env), scheduled: (e, env, ctx) => ctx.waitUntil(look(env)) };
