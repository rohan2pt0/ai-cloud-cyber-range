// The incident clock (queue incident-clock-on-phone, threat model incident-phone): in the worst hour the phone is what is at hand. Two taps start every
// clock; then one thing at a time: the nearest notice, written, sent, recorded. Kept on this device only, never synced; the case file leaves only when saved.
import * as C from "./core.js";
const KEY = "sx-incidents", WHO = "sx-incident-who", $ = id => document.getElementById(id), H = 3600e3;
const SHORT = { "cert-in": ["CERT-In", "Almost every organisation in India"], "rbi-bank": ["RBI, for a bank", "Banks and other RBI-regulated entities that are not NBFCs"], "rbi-nbfc": ["RBI, for an NBFC", "Every registered NBFC"], "sebi-cscrf": ["SEBI", "Brokers, funds, depositories and others SEBI regulates"], "irdai": ["IRDAI", "Insurers and insurance intermediaries"], "dpdp": ["Data Protection Board", "When people’s personal data was exposed"] };
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, all = () => read(KEY, {});
// The page is worn in the person's language by words.js; the notice itself, and every time in it, stays in English for the one who receives it.
const TONGUE = document.documentElement.lang, OWN = TONGUE !== "en", LOC = OWN ? TONGUE + "-IN-u-nu-latn" : undefined;
const local = t => new Date(t).toLocaleString(OWN ? "en-IN" : undefined, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZoneName: "short" }), said = t => new Date(t).toLocaleString(LOC, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZoneName: "short" }), clock = t => new Date(t).toLocaleString(LOC, { weekday: "short", hour: "numeric", minute: "2-digit" });
const left = s => { const a = Math.abs(s) / 1000, h = Math.floor(a / 3600), m = Math.floor(a % 3600 / 60); return h > 47 ? Math.floor(h / 24) + " days" : h ? h + " h " + m + " min" : m + " min"; };
const name = id => (SHORT[id] || [id])[0], say = t => { $("out").textContent = t; };
let rules = null, id = null, tick = null, trail = [];
function el(tag, cls, text, on) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; if (tag === "button") { e.type = "button"; e.onclick = on; } return e; }
function page(...parts) { clearInterval(tick); say(""); $("p").replaceChildren(...parts.filter(Boolean)); $("b").hidden = !trail.length; window.scrollTo(0, 0); }
const own = e => { e.setAttribute("data-own", ""); return e; };   // the person's own words, and the notice: never turned
const go = (f, ...a) => { trail.push(now); now = () => f(...a); now(); }, home = (f, ...a) => { trail = []; now = () => f(...a); now(); }; let now = start;
$("b").onclick = () => { now = trail.pop() || start; now(); };
async function put(kind, data) { const m = all(), next = await C.append(m[id] || [], kind, data, Date.now()); m[id] = next; try { localStorage.setItem(KEY, JSON.stringify(m)); return true; } catch (e) { say("This device has no room left. Write it on paper, with the time."); return false; } }
const mine = () => C.state(id, all()[id] || []);

function start() {   // no case, or the open ones
  const m = all(), open = Object.keys(m).map(k => C.state(k, m[k])).sort((a, b) => a.closed - b.closed || Date.parse(b.opened_at) - Date.parse(a.opened_at)), live = open.filter(s => !s.closed);
  const go1 = el("button", live.length ? "b q" : "b", live.length ? "A different incident" : "Start the clock", () => go(when)), g = el("div", "group");
  open.forEach(s => { const n = C.next(C.deadlines(s, Date.now()))[0], r = el("button", "row", "", () => { id = s.id; go(show); }); r.append(own(el("span", "", s.title || "Incident")), el("small", "", s.closed ? "Closed" : n ? "Next: " + name(n.regulator) + ", by " + clock(n.due) : "Every notice is sent")); g.append(r); });
  page(el("h1", "", live.length ? "Your incidents" : "Something has happened at work?"), live.length ? null : el("p", "", "Start the clock now and fill in the rest as you learn it. You will see who must be told, by when, with the notice ready to send."), open.length ? g : null, go1,
    open.length ? null : el("p", "", "It stays on this device. It is a clock and a draft, not legal advice: you send each notice yourself."));
}
function when() {
  const i = el("input"); i.type = "datetime-local"; i.setAttribute("aria-label", "When it was noticed"); const n = new Date(); i.max = i.value = new Date(n - n.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
  page(el("h1", "", "When was it noticed?"), el("p", "", "The hours count from the moment anyone in your organisation noticed it, not from now."), el("button", "b", "Just now", () => go(who, Date.now())), el("h2", "", "Earlier"), i,
    el("button", "b q", "Use this time", () => { const t = new Date(i.value).getTime(); if (!(t > 0) || t > Date.now() + 6e4) return say("Choose a time that has already passed."); go(who, t); }));
}
function who(t) {
  const on = new Set(read(WHO, [])), box = el("div", "chips"), stock = el("button", "chip", "We are a stock broker or depository participant", () => { stock.setAttribute("aria-pressed", on.has("+stock") ? !on.delete("+stock") : !!on.add("+stock")); }), what = el("input"), b = el("button", "b", "Start the clock", begin); what.maxLength = 140; what.placeholder = "What happened, in one line (can wait)"; what.setAttribute("aria-label", what.placeholder);
  const draw = () => { stock.hidden = !on.has("sebi-cscrf"); stock.setAttribute("aria-pressed", on.has("+stock")); b.disabled = ![...on].some(k => rules[k]); };
  Object.keys(rules).sort((a, b) => Object.keys(SHORT).indexOf(a) - Object.keys(SHORT).indexOf(b)).forEach(k => { const c = el("button", "chip", name(k), () => { on.has(k) ? on.delete(k) : on.add(k); c.setAttribute("aria-pressed", on.has(k)); draw(); }); c.append(el("small", "", (SHORT[k] || ["", rules[k].applies_to])[1])); c.setAttribute("aria-pressed", on.has(k)); box.append(c); });
  async function begin() {
    const ids = Object.keys(rules).filter(k => on.has(k)); b.disabled = true; id = C.newId(Date.now(), crypto.getRandomValues(new Uint8Array(5))); localStorage.setItem(WHO, JSON.stringify([...on]));
    if (await put("open", { id, title: what.value.trim() || "Incident noticed " + local(t), detected_at: C.iso(t), severity: "", regulators: ids, kind: "", entity_roles: on.has("+stock") && on.has("sebi-cscrf") ? ["stock-broker", "depository-participant"] : [], rules: Object.fromEntries(ids.map(k => [k, rules[k]])) })) home(show);
  }
  draw(); page(el("h1", "", "Who must be told?"), el("p", "", "Choose everyone who regulates you. It is remembered for next time. The rules here are for India."), box, stock, what, b);
}
function show() {
  const s = mine(), rows = C.deadlines(s, Date.now()), todo = C.next(rows), n = todo[0], top = el("section"), big = el("div", "big"), sub = el("p");
  if (s.closed) top.append(own(el("h1", "", s.title)), el("p", "", "Closed " + said(Date.parse(s.closed_at)) + "."));
  else if (!n) top.append(el("h1", "", "Every notice is sent"), el("p", "", "Keep adding what is done. Close the case when it is over."));
  else {
    const o = C.obligation(s, n.regulator, n.obligation); top.append(own(el("p", "", s.title)), el("h1", "", o.label), big, sub); if (!n.verified) top.append(el("p", "warn", "This rule is not confirmed against the official text yet. Check the time and the place with your compliance team."));
    top.append(el("button", "b", "Write this notice", () => go(write, n.regulator, n.obligation)));
    const beat = () => { const d = n.due - Date.now(), late = d < 0 && n.within; top.className = late ? "late" : ""; big.textContent = n.within ? left(d) : "Now"; sub.textContent = !n.within ? "The rule says without delay. It gives no hour." : late ? "past the time. Send it now, and say why it is late." : "left, until " + clock(n.due); }; beat(); setTimeout(() => { clearInterval(tick); tick = setInterval(beat, 15000); });
  }
  const later = el("details"), g = el("div", "group"); later.append(el("summary", "", "Later (" + Math.max(0, todo.length - 1) + ") and what is done"), g);
  const row = (r, t) => { const e = el("button", "row", "", () => go(write, r.regulator, r.obligation)); e.append(name(r.regulator), ": ", r.label, el("small", "", t)); g.append(e); };
  todo.slice(1).forEach(r => row(r, r.within ? (r.status === "overdue" ? "Past its time" : "By " + clock(r.due)) : "Without delay")); rows.filter(r => r.status === "waiting").forEach(r => row(r, "Counts from the notice before it"));
  rows.filter(r => r.status === "on_time" || r.status === "late").forEach(r => row(r, (r.status === "late" ? "Sent late, " : "Sent in time, ") + clock(r.filed_at)));
  rows.filter(r => r.status === "conditional").forEach(r => { const e = el("button", "row", "", async () => { await put("set", { ["applies:" + r.regulator + "/" + r.obligation]: "yes" }); show(); }); e.append(name(r.regulator), ": ", r.label, el("small", "", "Only if the " + r.condition + ". Tap if so.")); g.append(e); });
  const more = el("details"); more.append(el("summary", "", "Notes, reminders and the case file"));
  if (!s.closed) { const t = el("textarea"); t.setAttribute("aria-label", "What was done or learnt"); t.placeholder = "What was done or learnt"; more.append(t, el("button", "b q", "Add with the time", async () => { if (t.value.trim() && await put("note", { text: t.value.trim() })) { show(); say("Added."); } })); if (todo.some(r => r.within && r.status === "open")) more.append(el("button", "b q", "Remind me an hour before each", () => save("deadlines.ics", C.calendar(s, rows, Date.now()), "text/calendar"))); }
  s.notes.slice().reverse().forEach(x => more.append(own(el("p", "", said(Date.parse(x.ts)) + ": " + x.text))));
  more.append(el("button", "b q", "Save the case file", async () => { const ev = all()[id], bad = await C.verify(ev); save(id + ".jsonl", C.file(ev), "application/x-ndjson"); say(bad.length ? "Saved, but the record was changed outside this page: " + bad[0] + "." : "Saved, and the record is whole. On your machine: ./securax incident import " + id + ".jsonl"); }));
  if (!s.closed) more.append(el("button", "b q", "Close the case", async () => { if (todo.length) return say(todo.length + (todo.length === 1 ? " notice is" : " notices are") + " still to be sent."); await put("close", {}); show(); })); else more.append(el("button", "b q", "Remove it from this device", () => go(remove)));
  page(top, rows.length > 1 ? later : null, more);
}
function write(rid, oid) {   // the facts, one at a time; each is asked once for the whole case
  const s = mine(), need = C.missing(s, rid, oid).filter(f => !skip.has(f.key)), f = need[0]; if (!f) return notice(rid, oid);
  const t = el("textarea"), next = async v => { if (v && !await put("set", { [f.key]: v })) return; if (!v) skip.add(f.key); write(rid, oid); }; t.id = "f"; t.value = s.facts[f.key] || ""; const l = el("label", "", ""); l.append(el("h1", "", f.label), t); if (OWN) l.append(el("p", "", "The notice goes out in English, so answer in English if you can."));
  page(el("p", "", need.length === 1 ? "The last one" : need.length + " short answers, then the notice is ready"), l, el("button", "b", "Next", () => t.value.trim() ? next(t.value.trim()) : say("Write it, or tap Not known yet.")), el("button", "b q", "Not known yet", () => next("")), el("button", "b q", "Show me the notice now", () => notice(rid, oid))); t.focus({ preventScroll: true });
}
const skip = new Set();
function notice(rid, oid) {
  const s = mine(), o = C.obligation(s, rid, oid), text = C.draft(s, rid, oid, local), done = s.filings.some(f => f.regulator === rid && f.obligation === oid), ref = el("input"), gaps = C.missing(s, rid, oid).length; ref.id = "ref"; ref.placeholder = "Reference or ticket number"; ref.setAttribute("aria-label", ref.placeholder);
  page(el("h1", "", o.label), el("p", "", "Send it to: " + o.channel), s.rules[rid].verified ? null : el("p", "warn", "Not confirmed against the official text yet. Check the time and the place first."), own(el("pre", "", text)),
    gaps ? el("button", "b q", "Fill the " + (gaps === 1 ? "gap" : gaps + " gaps"), () => { skip.clear(); write(rid, oid); }) : null,
    el("button", done ? "b q" : "b", "Copy the notice", () => navigator.clipboard.writeText(text).then(() => say("Copied. Paste it where it goes, then come back and record it."), () => say("Copying is blocked here. Press and hold the text instead."))),
    done ? el("p", "", "Already recorded as sent.") : el("h2", "", "When it is sent"), done ? null : ref,
    done ? null : el("button", "b q", "I have sent it", async () => { const at = C.iso(Date.now()), both = C.twins(s, rid, oid); for (const [r, q] of both) if (!await put("file", { regulator: r, obligation: q, reference: ref.value.trim() || "none given", filed_at: at })) return; home(show); say(both.length > 1 ? "Recorded, for each regulator that asks for this same notice." : "Recorded, with the time."); }));
}
function remove() {   // cannot be brought back: the copy first, then a typed word
  const t = el("input"); t.setAttribute("aria-label", "Type REMOVE"); t.autocapitalize = "characters"; let saved = false;
  page(el("h1", "", "Remove this case?"), el("p", "", "Its record goes from this device and cannot be brought back. Regulators may ask for it later, so save the file first."), el("button", "b", "Save the case file", () => { save(id + ".jsonl", C.file(all()[id]), "application/x-ndjson"); saved = true; }), el("h2", "", "Then type REMOVE"), t,
    el("button", "b q", "Remove it", () => { if (!saved) return say("Save the case file first."); if (t.value.trim() !== "REMOVE") return say("Type REMOVE to be sure."); const m = all(); delete m[id]; localStorage.setItem(KEY, JSON.stringify(m)); home(start); }));
}
function save(n, text, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); }
fetch(new URL("rules.json", import.meta.url)).then(r => r.json()).then(r => { rules = r; const m = all(), live = Object.keys(m).filter(k => !C.state(k, m[k]).closed); if (live.length === 1) { id = live[0]; now = show; } now(); }, () => page(el("h1", "", "It could not open"), el("p", "", "Connect once and open it again; after that it works with no signal. The usual limit in India is 6 hours from noticing. CERT-In’s website has its phone number and address.")));
