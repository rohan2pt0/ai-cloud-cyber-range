// The incident clock's rules and record, the same as governance/incident.py line for line: the deadlines, the notice and the chained log. No page, no
// network, no AI. test_incident_phone.py runs both against each other; change one, change the other.
export const iso = t => new Date(Math.floor(t / 1000) * 1000).toISOString().replace(".000Z", "Z");
const canon = v => Array.isArray(v) ? "[" + v.map(canon).join(",") + "]" : v && typeof v === "object" ? "{" + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => canon(k) + ":" + canon(v[k])).join(",") + "}"
  : JSON.stringify(v).replace(/[\u007f-\uffff]/g, c => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));   // as Python writes it: sorted, no spaces, plain ASCII
export const hash = async (prev, body) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(prev + canon(body))))].map(b => b.toString(16).padStart(2, "0")).join("");
const bodyOf = e => ({ seq: e.seq, ts: e.ts, actor: e.actor, kind: e.kind, data: e.data });
export async function append(events, kind, data, now) {   // a new list; the old one is never changed
  const prev = events.length ? events[events.length - 1].hash : "0".repeat(64), body = { seq: events.length + 1, ts: iso(now), actor: "phone", kind, data };
  return [...events, { ...body, prev, hash: await hash(prev, body) }];
}
export async function verify(events) {
  let prev = "0".repeat(64); const out = [];
  for (let i = 0; i < events.length; i++) { const e = events[i]; if (e.seq !== i + 1) out.push(`entry ${i + 1}: sequence broken`); if (e.prev !== prev) out.push(`entry ${i + 1}: does not follow the previous entry`); if (e.hash !== await hash(e.prev || "", bodyOf(e))) out.push(`entry ${i + 1}: content was altered`); prev = e.hash || ""; }
  return out;
}
export function state(id, events) {
  const st = { id, facts: {}, filings: [], notes: [], closed: false, regulators: [], rules: {}, entity_roles: [] };
  for (const e of events) { const d = e.data;
    if (e.kind === "open") Object.assign(st, { title: d.title, detected_at: d.detected_at, severity: d.severity || "", regulators: d.regulators, opened_at: e.ts, rules: d.rules || {}, entity_roles: d.entity_roles || [] });
    else if (e.kind === "set") Object.assign(st.facts, d); else if (e.kind === "file") st.filings.push({ ...d, ts: e.ts }); else if (e.kind === "note") st.notes.push({ ts: e.ts, text: d.text }); else if (e.kind === "close") { st.closed = true; st.closed_at = e.ts; } }
  return st;
}
export function deadlines(st, now) {   // every duty of everyone on the case: when, and how it stands. The rule is the one in force when the case was opened
  const out = [], detected = Date.parse(st.detected_at), filed = {}; st.filings.forEach(f => { filed[f.regulator + "/" + f.obligation] = Date.parse(f.filed_at || f.ts); });
  for (const rid of st.regulators) { const r = st.rules[rid]; if (!r) { out.push({ regulator: rid, obligation: "?", label: "regulator definition not found", due: null, status: "unknown", verified: false }); continue; }
    for (const o of r.obligations) {
      if (o.applies_to_roles && !o.applies_to_roles.some(x => st.entity_roles.includes(x))) continue;
      const row = { regulator: rid, obligation: o.id, label: o.label, channel: o.channel, verified: !!r.verified, within: o.within_hours };
      if (o.conditional && st.facts[`applies:${rid}/${o.id}`] !== "yes") { out.push({ ...row, due: null, status: "conditional", condition: o.conditional }); continue; }
      const base = o.from.startsWith("after:") ? filed[rid + "/" + o.from.slice(6)] : detected, due = base === undefined ? null : base + o.within_hours * 3600e3, f = filed[rid + "/" + o.id];
      out.push({ ...row, due, status: f !== undefined ? (due !== null && f <= due ? "on_time" : "late") : due === null ? "waiting" : now > due ? "overdue" : "open", filed_at: f });
    } }
  return out;
}
// The one to do next: the nearest hour first. "Without delay" has no hour in the rule, so it follows the ones that count in hours up to six.
export const next = rows => rows.filter(r => r.status === "open" || r.status === "overdue").sort((a, b) => (a.due + (a.within ? 0 : 6.01 * 3600e3)) - (b.due + (b.within ? 0 : 6.01 * 3600e3)));
export const obligation = (st, rid, oid) => (st.rules[rid] || { obligations: [] }).obligations.find(o => o.id === oid);
export function missing(st, rid, oid) { const have = { ...st.facts, id: st.id, detected_at: st.detected_at, title: st.title }; return (obligation(st, rid, oid).fields || []).filter(f => !(have[f.key] || have[f.from || ""])); }
export function draft(st, rid, oid, local) {   // the notice, with what is not known yet called out, never made up
  const r = st.rules[rid], o = obligation(st, rid, oid), have = { ...st.facts, id: st.id, detected_at: local(Date.parse(st.detected_at)), title: st.title };
  const lines = [`To: ${o.channel}`, `Re: ${r.name} — ${o.label}`, `Incident: ${st.id}`, ""];
  (o.fields || []).forEach(f => lines.push(`${f.label}: ${have[f.key] || have[f.from || ""] || "[not known yet]"}`));
  if (o.notes) lines.push("", "Note to self, take out before sending: " + o.notes);
  return lines.join("\n");
}
// The same CERT-In notice is asked for by more than one regulator: filed once, it counts for each.
const certIn = (rid, o) => /cert-in/i.test(o.id);
export const twins = (st, rid, oid) => { const me = obligation(st, rid, oid); if (!me || !certIn(rid, me)) return [[rid, oid]]; return st.regulators.flatMap(x => (st.rules[x] || { obligations: [] }).obligations.filter(o => certIn(x, o)).map(o => [x, o.id])); };
export const newId = (now, rnd) => "INC-" + iso(now).slice(0, 10).replace(/-/g, "") + "-p" + [...rnd].map(b => (b % 36).toString(36)).join("");
export const file = events => events.map(e => JSON.stringify(e)).join("\n") + "\n";
// The deadlines for the phone's own calendar. The words say nothing about what happened, because a calendar is often shared.
export function calendar(st, rows, now) {
  const z = t => iso(t).replace(/[-:]/g, ""), out = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SecuRAX//Incident clock//EN"];
  rows.filter(r => r.status === "open" && r.within).forEach(r => out.push("BEGIN:VEVENT", `UID:${st.id}-${r.regulator}-${r.obligation}@securax`, "SEQUENCE:0", "DTSTAMP:" + z(now), "DTSTART:" + z(r.due - 1800e3), "DTEND:" + z(r.due), `SUMMARY:A notice is due by the end of this half hour (${st.id})`, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:A notice is due", "TRIGGER:-PT1H", "END:VALARM", "END:VEVENT"));
  return out.concat("END:VCALENDAR", "").join("\r\n");
}
