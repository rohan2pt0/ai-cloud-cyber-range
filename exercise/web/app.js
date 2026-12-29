// Exercise portal. Every value from the server is put on the page with textContent, never as HTML.
"use strict";
const BASE = location.pathname.replace(/[^/]*$/, "");   // "/" at the machine, "/range/" through the front door
const S = { token: "", door: false, me: null, view: "overview", team: null };
const CAT = { availability: "Availability", solve_task: "Solve task", abandon_task: "Abandon task", use_hint: "Use hint",
  attack_reports: "Attack reports", incident_reports: "Incident reports", situation_reports: "Situation reports",
  restore_from_backup: "Restore from backup", rule_breaches: "Rule breaches", special: "Special", total: "Total" };
const COLOR = { availability: "--c-availability", solve_task: "--c-solve", abandon_task: "--c-abandon", use_hint: "--c-hint",
  attack_reports: "--c-attack", incident_reports: "--c-incident", situation_reports: "--c-sitrep", restore_from_backup: "--c-restore",
  rule_breaches: "--c-rules", special: "--c-special", total: "--c-total" };
const SITREP = [["event_overview", "What happened"], ["status", "Where things stand now"], ["impact_on_operations", "What it stops people doing"],
  ["actions_taken", "What you did, and what came of it"], ["adversary_assessment", "What the attackers seem to want"], ["other_business", "Anything else"]];
// The few screens each part really works in; the rest wait under More (80/20).
const FEW = { blue: ["overview", "missions", "incident", "sitrep", "news"], white: ["overview", "control", "judge-task", "judge-incident", "judge-sitrep"], red: ["overview", "attack", "targets", "attacks"] };
// Without a practice network these have nothing to show: they stay away when one person plays.
const NEEDS_LIVE = ["targets", "awareness", "creds", "restore", "timeline", "rules", "plan", "missions", "overview"];
const VIEWS = [
  ["Practise", [["play", "Practise", "b"]]],
  ["Cyber range", [["overview", "Overview", "all"], ["rules", "Rules", "all"], ["plan", "Team plan", "bw"]]],
  ["Scoring", [["scorelog", "Scoring log", "bw"], ["timeline", "Team timeline", "bw"]]],
  ["Reporting", [["incident", "Incident report", "b"], ["sitrep", "Situation report", "b"], ["myreports", "Our reports", "b"]]],
  ["Judging", [["judge-incident", "Incident reports", "w"], ["judge-sitrep", "Situation reports", "w"], ["judge-task", "Task answers", "w"], ["control", "Exercise control", "w"]]],
  ["Situational awareness", [["targets", "Target checks status", "all"], ["awareness", "Team awareness", "bw"], ["news", "News injects", "all"]]],
  ["Tasks", [["missions", "Mission board", "bw"]]],
  ["Learning", [["frameworks", "Framework coverage", "bw"], ["tracks", "Learning paths", "bw"], ["progress", "Players and badges", "bw"]]],
  ["AI investigation", [["investigation", "Supervised investigation", "w"]]],
  ["Operations", [["creds", "Staff password changes", "bw"], ["restore", "Restore from backup", "b"], ["attack", "Report an attack", "rw"], ["attacks", "Attack reports", "rw"]]],
];

function el(tag, attrs, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === "class") e.className = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined && v !== false) e.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids.flat(Infinity)) if (k !== null && k !== undefined && k !== false) e.append(k instanceof Node ? k : document.createTextNode(String(k)));
  return e;
}
const $ = (id) => document.getElementById(id);
function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (_) { return null; } }

async function api(path, body) {
  const q = S.team && S.me && S.me.role !== "blue" ? (path.includes("?") ? "&" : "?") + "team=" + S.team : "";
  const r = await fetch(BASE + path.slice(1) + q, { method: body ? "POST" : "GET", headers: { ...(S.door ? { "X-Range-Role": S.token } : { Authorization: "Bearer " + S.token }), ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({ error: "unreadable reply" }));
  if (!r.ok) throw new Error(d.error || ("HTTP " + r.status));
  return d;
}
function toast(msg, bad) {
  const t = el("div", { class: "toast " + (bad ? "bad" : ""), role: "status" }, msg);
  document.body.append(t); setTimeout(() => t.remove(), 4000);
}
const alone = () => !!(S.door && S.me && S.me.solo && S.me.role === "blue");
function allowed(who, id) {
  if (id === "play") return alone();
  if (alone() && !S.me.live && NEEDS_LIVE.includes(id)) return false;
  return who === "all" || who.includes(S.me.role[0]);
}
// What a person has typed is kept until it is sent: a refresh, a call or a closed tab never loses it. Passwords are never kept.
const KEEP = (f) => "draft:" + S.view + ":" + (f.closest("[data-draft]")?.dataset.draft || "") + ":" + (f.id || f.name);
const draft = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (_) { return null; } };
const keeps = (f) => S.view !== "creds" && f.type !== "password" && f.matches("main textarea, main input[type=text], main input:not([type])");
const typing = () => [...document.querySelectorAll("main textarea, main input")].some((f) => (f.type === "checkbox" ? f.checked : f.type !== "hidden" && f.value.trim() !== "") || f === document.activeElement);

function nav() {
  const n = $("nav"); n.replaceChildren();
  const few = alone() ? ["play"] : FEW[S.me.role], more = el("details", {}, el("summary", {}, ""));
  const button = ([id, label]) => el("button", { "aria-current": S.view === id ? "page" : null, onclick: () => { go(id); shut(); } }, label);
  const every = VIEWS.flatMap(([, items]) => items);
  for (const id of few) n.append(button(every.find((i) => i[0] === id)));
  let count = 0;
  for (const [group, items] of VIEWS) {
    const vis = items.filter((i) => allowed(i[2], i[0]) && !few.includes(i[0]));
    if (!vis.length) continue;
    count += vis.length;
    more.append(el("div", { class: "group" }, group), ...vis.map(button));
    if (vis.some((i) => i[0] === S.view)) more.open = true;
  }
  if (count) { more.firstChild.textContent = `More (${count})`; n.append(more); }
  if (S.door) n.append(el("a", { href: "/hub.html" }, "All apps"));
  n.append(el("a", { href: "#", class: "leave", onclick: (e) => { e.preventDefault(); $("signout").click(); } }, $("signout").textContent));
}
const small = matchMedia("(max-width: 760px)");
function drawer(open) { $("nav").classList.toggle("open", open); $("nav").inert = small.matches && !open; $("menu").setAttribute("aria-expanded", String(open)); }   // a closed drawer takes no focus
const shut = () => drawer(false);
async function go(view) { S.view = view; store("view", view); nav(); await render(); window.scrollTo(0, 0); }

async function render() {
  const m = $("main");
  try {
    const ov = await api("/api/overview");
    $("title").textContent = ov.name;
    $("phase").textContent = ov.phase.name + (ov.phase.minute !== null && ov.phase.minute !== undefined ? " · minute " + Math.floor(ov.phase.minute) : "");
    const body = await (VIEW[S.view] || VIEW.overview)(ov);
    m.replaceChildren(body);
    m.querySelectorAll("textarea, input").forEach((f) => { if (keeps(f) && !f.value) f.value = draft(KEEP(f)) || ""; });
  } catch (e) { m.replaceChildren(el("div", { class: "card bad", role: "alert" }, e.message, " ", el("button", { type: "button", class: "secondary", onclick: () => render() }, "Try again"))); }
}

const card = (title, ...kids) => el("section", { class: "card" }, title ? el("h1", {}, title) : null, ...kids);
// On a phone a wide table turns into short cards, each value beside its own heading: nothing hangs off the edge.
function table(heads, rows) {
  rows.forEach((r) => [...r.children].forEach((c, i) => c.setAttribute("data-th", heads[i] || "")));
  return grid(heads, rows);
}
const fold = (words, count, ...kids) => el("details", { class: "past" }, el("summary", {}, el("span", {}, words), count === "" ? null : el("small", { class: "muted" }, count)), ...kids);
const clock = (t) => String(t || "").slice(11, 16);
const said = (v) => v === true ? "Yes" : v === false ? "No" : Array.isArray(v) ? v.join(", ") : String(v ?? "").trim();
// A score, in a sentence: never the field names the machine keeps it under.
function why(r, titles) {
  const d = r.detail || {};
  if (d.services !== undefined) return `${d.services_up} of ${d.services} services up` + (d.user_logins ? `, ${d.user_logins_ok} of ${d.user_logins} staff could sign in` : "");
  if (d.objective) return `${d.objective} (${d.target})`;
  if (d.breaches) return "Rule broken: " + said(d.breaches);
  const what = d.reason ?? d.task ?? d.host ?? (d.kind === "sitrep" ? "Situation report" : d.ref);
  return (titles[what] || (d.kind === "incident" ? `Report on ${what}` : said(what))) + (d.verdict ? `, ${d.verdict}` : "");
}
const grid = (heads, rows) => el("div", { class: "scroll" }, el("table", { class: heads.length > 2 ? "wide" : "" }, el("thead", {}, el("tr", {}, heads.map((h) => el("th", { scope: "col" }, h)))),
  el("tbody", {}, rows.length ? rows : [el("tr", {}, el("td", { colspan: heads.length, class: "muted" }, "Nothing yet."))])));
const field = (id, label, input) => [el("label", { for: id }, label), input];
const KIND = { attack: "ATT&CK", d3fend: "D3FEND", atlas: "ATLAS" };
function picker(id, name, items) {
  // boxes to tick, with a filter: a list that needs a held Ctrl key cannot be used with a thumb
  const rows = items.map((i) => el("label", { class: "tick" }, el("input", { type: "checkbox", name, value: i.id }), el("span", {}, i.name, el("small", { class: "muted" }, ` ${i.id} · ${KIND[i.kind]}`))));
  const find = el("input", { id, type: "search", placeholder: "Type to find one", oninput: () => { const q = find.value.trim().toLowerCase(); rows.forEach((r) => { r.hidden = !!q && !r.textContent.toLowerCase().includes(q) && !r.firstChild.checked; }); } });
  return el("div", { class: "pick" }, find, el("div", { class: "ticks" }, rows));
}
const fwLink = (i) => el("a", { href: i.url, target: "_blank", rel: "noopener noreferrer" }, i.id);
function form(onsubmit, ...kids) {
  return el("form", { onsubmit: async (ev) => { ev.preventDefault(); const f = ev.target; if (f.dataset.busy) return; f.dataset.busy = "1";
    try { const kept = [...f.querySelectorAll("textarea, input")].filter(keeps).map(KEEP); await onsubmit(new FormData(f)); kept.forEach((k) => draft(k, null)); f.reset(); } catch (e) { toast(e.message, true); } finally { delete f.dataset.busy; } } }, ...kids);
}

const says = (words, ...kids) => el("section", { class: "card step" }, el("h1", {}, words), ...kids);
const big = (words, fn, cls) => el("button", { type: "button", class: cls || "primary", onclick: async (ev) => { const b = ev.currentTarget; b.disabled = true; try { await fn(); } catch (e) { toast(e.message, true); } finally { b.disabled = false; } } }, words);

// What this person should do now, for a team: one thing, said plainly.
async function next(ov) {
  const role = S.me.role;
  if (role === "white") {
    if (ov.phase.name === "Not started") return ["Start the clock when everyone is ready", "control", "Go to exercise control"];
    const wait = (await api("/api/reports")).filter((s) => s.status === "pending");
    if (wait.length) return [`${wait.length} ${wait.length === 1 ? "answer waits" : "answers wait"} for your marks`, "judge-" + wait[0].kind, "Mark the oldest"];
    return ["Nothing waits for your marks", "news", "See the news"];
  }
  if (role === "red") return [ov.phase.attacks_allowed ? "Report each attack as soon as it works" : `No attacks count now: ${ov.phase.name.toLowerCase()}`, ov.phase.attacks_allowed ? "attack" : "targets", ov.phase.attacks_allowed ? "Report an attack" : "See the targets"];
  if (ov.phase.name === "Not started") return ["Waiting for exercise control to start the clock", "rules", "Read the rules"];
  const p = await api("/api/plan");
  if (p.checkin_due) return ["A situation report is due", "sitrep", "Write it"];
  const t = (await api("/api/tasks")).find((x) => x.status === "open");
  return t ? [t.title, "missions", "Open this task"] : ["No task is open: watch the news and report what you see", "incident", "Report an incident"];
}

const VIEW = {
  // One person, one step at a time. The words of the answer come first, then what good looks like, then what the attackers did with the gaps.
  async play(ov) {
    const s = await api("/api/step"), t = s.now;
    $("phase").textContent = t ? `Step ${t.n} of ${s.total}` : "Finished";
    if (!t) return end(s);
    const bar = el("div", { class: "steps", role: "img", "aria-label": `Step ${t.n} of ${s.total}` }, Array.from({ length: s.total }, (_, i) => el("i", { class: i < t.n - 1 ? "done" : i === t.n - 1 ? "now" : "" })));
    if (t.points) {
      const boxes = t.points.map((p, i) => el("label", { class: "tick" }, el("input", { type: "checkbox", value: i }), el("span", {}, p)));
      return el("div", {}, bar, says("Which of these did you say?", el("p", { class: "muted" }, "Tick only what you really said. Nobody else marks it."),
        t.answer ? el("details", {}, el("summary", {}, "Your answer"), el("p", { class: "own" }, t.answer)) : null, el("div", { class: "ticks" }, boxes),
        big(s.crisis ? "See what happened" : "See what the attackers did", async () => { const r = await api(`/api/tasks/${t.id}/mark`, { ticks: boxes.map((b) => b.firstChild).filter((b) => b.checked).map((b) => Number(b.value)) }); after(r, t.n >= s.total, s.crisis); })));
    }
    const ta = el("textarea", { id: "say", name: "say", rows: "4", placeholder: "A few words are enough" });
    const send = async (words) => { await api(`/api/tasks/${t.id}/submit`, { answer: words }); draft(KEEP(ta), null); await render(); window.scrollTo(0, 0); };
    return el("div", { "data-draft": t.id }, bar,
      s.news && t.n > 1 ? el("p", { class: "newsline" }, el("b", {}, s.news.title + ". "), s.news.body) : null,
      says(t.title, el("p", { class: "tells" }, t.description), el("label", { for: "say" }, t.question), ta,
        t.hint ? el("p", { class: "hint" }, t.hint) : null,
        big("Check my answer", () => { if (!ta.value.trim()) { ta.focus(); throw new Error("Write a few words, or say it aloud and tap the other button."); } return send(ta.value); }),
        big("I said it aloud", () => send("(said aloud)"), "secondary"),
        el("div", { class: "row quiet" }, t.has_hint && !t.hint ? big("Give me a hint", async () => { await api(`/api/tasks/${t.id}/hint`, {}); draft(KEEP(ta), ta.value || null); await render(); }, "link") : null,
          big("Skip this one", async () => { await api(`/api/tasks/${t.id}/abandon`, {}); draft(KEEP(ta), null); await render(); window.scrollTo(0, 0); }, "link"))));
  },
  async overview(ov) {
    const [what, where, words] = await next(ov).catch(() => ["", "", ""]);
    const kids = [what ? el("div", { class: "nextup" }, el("p", { class: "muted" }, "Next"), el("h2", {}, what), el("button", { type: "button", class: "primary", onclick: () => go(where) }, words)) : null, el("p", {}, ov.phase.about || "")];
    if (ov.totals && Object.keys(CAT).some((k) => ov.totals[k])) kids.push(el("p", { class: "score" }, el("b", {}, ov.totals.total ?? 0), " points so far"), fold("Where they came from", "", table(["Category", "Points"], Object.entries(CAT).filter(([k]) => ov.totals[k]).filter(([k]) => k !== "total").sort((a, b) => Math.abs(ov.totals[b[0]]) - Math.abs(ov.totals[a[0]])).map(([k, v]) => el("tr", {}, el("td", {}, v), el("td", {}, ov.totals[k]))))));
    kids.push(el("p", { class: "muted" }, "Signed in as " + S.me.role + (S.me.team ? " team " + S.me.team : "") + ". Data refreshes every 30 seconds."));
    return card(ov.name, ...kids);
  },
  async rules() {
    const r = await api("/api/rules");
    return card("Rules", el("p", {}, "Breaking a rule the range can check costs points every round until it is fixed" + (r.breach_points_per_round ? ` (${r.breach_points_per_round} per breach per round)` : "") + ". Exercise control judges the rest."),
      el("ol", {}, r.rules.map((x) => el("li", {}, x))),
      r.green_team ? [el("h2", {}, "Green-team account: " + r.green_team.username), el("p", {}, r.green_team.about || "")] : null,
      r.checks ? [el("h2", {}, "Checked this round"), r.checks.length ? r.checks.map((c) => el("div", { class: "check" }, el("span", { class: "dot " + (c.ok ? "ok" : "no"), "aria-hidden": "true" }),
        el("span", {}, `${c.host}: ${c.rule}` + (c.ok ? "" : " — BROKEN: " + c.detail)))) : el("p", { class: "muted" }, "No rule checks have run yet.")] : null);
  },
  async plan() {
    const p = await api("/api/plan");
    const blue = S.me.role === "blue";
    const cls = { done: "good", overdue: "bad", blocked: "warn", now: "", later: "muted", "not started": "muted" };
    const first = ["overdue", "blocked", "now", "not started", "later"], open = p.items.filter((i) => i.state !== "done").sort((a, b) => first.indexOf(a.state) - first.indexOf(b.state)), done = p.items.filter((i) => i.state === "done");
    const acts = (i) => i.state === "done" ? [["todo", "Not done"]] : [["done", "Done"], i.state === "blocked" ? ["todo", "Unblocked"] : ["blocked", "Blocked"]];
    const list = (items) => table(["Task", "Minutes", "Owner", "State", blue ? "Mark" : "Note"], items.map((i) => el("tr", {},
        el("td", {}, i.task, i.note ? el("div", { class: "muted" }, i.note) : null), el("td", {}, `${i.from_minute}–${i.to_minute}`), el("td", {}, i.owner),
        el("td", { class: "status " + (cls[i.state] || "") }, i.state),
        el("td", {}, blue ? el("div", { class: "row" }, acts(i).map(([st, words]) => el("button", { type: "button", class: "secondary",
          onclick: async () => { const note = st === "blocked" ? (prompt("What is blocking it?") || "") : ""; await api(`/api/plan/${i.id}`, { status: st, note }).catch((e) => toast(e.message, true)); render(); } }, words)))
          : (i.by ? `${i.by} ${clock(i.time)}` : "")))));
    return card("Team plan", el("p", {}, p.minute === null ? "The clock has not started." : `Minute ${Math.floor(p.minute)}.` +
        (p.checkins_every_minutes ? ` Check-in every ${p.checkins_every_minutes} minutes: next at minute ${p.next_checkin_minute}` +
          (p.last_situation_report_minute !== null ? `; last situation report at minute ${p.last_situation_report_minute}.` : "; no situation report yet.") : "")),
      p.checkin_due ? el("p", { class: "bad", role: "alert" }, "A check-in is due: send a situation report.") : null,
      list(open.slice(0, 3)), open.length > 3 ? fold("Later", open.length - 3, list(open.slice(3))) : null, done.length ? fold("Done", done.length, list(done)) : null);
  },
  async scorelog() {
    const rows = await api("/api/scorelog");
    const titles = Object.fromEntries((await api("/api/tasks")).map((t) => [t.id, t.title])), today = new Date().toISOString().slice(0, 10);
    const list = (some) => table(["What happened", "Points", "For"], some.map((r) => el("tr", {}, el("td", {}, why(r, titles)), el("td", { class: r.points < 0 ? "bad" : "good" }, (r.points > 0 ? "+" : "") + r.points),
      el("td", { class: "muted" }, `${CAT[r.category] || r.category}, ${r.time.slice(0, 10) === today ? clock(r.time) : r.time.replace("T", " ").slice(0, 16)}, by ${r.by}`))));
    return card("Scoring log", list(rows.slice(0, 8)), rows.length > 8 ? fold("Earlier", rows.length - 8, list(rows.slice(8))) : null);
  },
  async timeline() {
    const d = await api("/api/timeline");
    const keys = Object.keys(d.series);
    if (!d.times.length) return card("Team scoring timeline", el("p", { class: "muted" }, "No scores yet."));
    const all = keys.flatMap((k) => d.series[k]); const lo = Math.min(0, ...all), hi = Math.max(1, ...all);
    const W = 800, H = 300, P = 40, x = (i) => P + (W - 2 * P) * i / Math.max(1, d.times.length - 1), y = (v) => H - P - (H - 2 * P) * (v - lo) / (hi - lo || 1);
    const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Cumulative points by category over time");
    const line = (x1, y1, x2, y2, cls) => { const l = document.createElementNS(ns, "line"); for (const [k, v] of Object.entries({ x1, y1, x2, y2, class: cls })) l.setAttribute(k, v); svg.append(l); };
    const text = (tx, ty, s, anchor) => { const t = document.createElementNS(ns, "text"); t.setAttribute("x", tx); t.setAttribute("y", ty); t.setAttribute("text-anchor", anchor || "end"); t.textContent = s; svg.append(t); };
    line(P, y(0), W - P, y(0), "axis"); line(P, P, P, H - P, "axis");
    for (const v of [lo, 0, hi]) text(P - 4, y(v) + 4, Math.round(v));
    text(P, H - P + 16, d.times[0].slice(11, 16), "start"); text(W - P, H - P + 16, d.times[d.times.length - 1].slice(11, 16));
    const cs = getComputedStyle(document.documentElement);
    for (const k of keys) {
      const pl = document.createElementNS(ns, "polyline");
      pl.setAttribute("points", d.series[k].map((v, i) => x(i) + "," + y(v)).join(" "));
      pl.setAttribute("fill", "none"); pl.setAttribute("stroke", cs.getPropertyValue(COLOR[k]).trim()); pl.setAttribute("stroke-width", k === "total" ? 3 : 2);
      svg.append(pl);
    }
    const legend = el("div", { class: "legend" }, keys.map((k) => el("span", {}, el("i", { style: null, "data-c": k }), (CAT[k] || k) + " " + d.series[k][d.series[k].length - 1])));
    legend.querySelectorAll("i").forEach((i) => { i.style.background = cs.getPropertyValue(COLOR[i.dataset.c]).trim(); });
    return card("Team scoring timeline", el("div", { class: "chart" }, svg), legend);
  },
  async targets() {
    const hosts = await api("/api/targets");
    const hurt = (h) => h.compromised || (h.checks || []).some((c) => !c.ok), bad = hosts.filter(hurt), fine = hosts.filter((h) => !hurt(h));
    const show = (some) => el("div", { class: "grid" }, some.map((h) => el("div", { class: "card host" }, el("h2", {}, h.fqdn),
      el("div", { class: "muted" }, h.ip + " · " + h.zone + (h.compromised ? " · compromised" : "")),
      h.checks ? (h.checks.length ? h.checks.map((c) => el("div", { class: "check", title: c.detail }, el("span", { class: "dot " + (!c.ok ? "no" : h.compromised ? "comp" : "ok"), "aria-hidden": "true" }),
        el("span", {}, c.service + (c.ok ? "" : " (down: " + c.detail + ")")))) : el("div", { class: "check" }, el("span", { class: "dot na", "aria-hidden": "true" }), h.deployed ? "No scored services" : "Not deployed in this range"))
        : el("div", { class: "muted" }, h.about))));
    if (!hosts.some((h) => h.checks)) return card("Targets", show(hosts));
    return card("Machines", el("p", { class: bad.length ? "bad" : "good" }, bad.length ? `${bad.length} of ${hosts.length} ${bad.length === 1 ? "needs" : "need"} you` : `All ${hosts.length} are working`), bad.length ? show(bad) : null, fine.length ? fold("Working", fine.length, show(fine)) : null);
  },
  async awareness() {
    const zs = await api("/api/awareness");
    return card("Team awareness", zs.length ? zs.map((z) => el("div", { style: null }, el("h2", {}, z.label + " — " + z.good_pct + "% good"),
      el("div", { class: "stack", role: "img", "aria-label": `${z.good_pct}% good, ${z.compromised_pct}% compromised, ${z.not_available_pct}% not available` },
        ["good", "compromised", "not_available"].map((k, i) => { const s = el("span", { class: ["bg-good", "bg-comp", "bg-bad"][i] }); s.style.width = z[k + "_pct"] + "%"; return s; }))))
      : el("p", { class: "muted" }, "No checks have run yet."), el("p", { class: "legend" }, el("span", {}, el("span", { class: "dot ok" }), " good"), el("span", {}, el("span", { class: "dot comp" }), " compromised"), el("span", {}, el("span", { class: "dot no" }), " not available")));
  },
  async news() {
    const items = await api("/api/news");
    return card("News injects", items.length ? items.map((n) => el("article", { class: "card" }, el("h2", {}, n.title), el("p", { class: "muted" }, n.time.replace("T", " ").slice(0, 16)), el("p", {}, n.body))) : el("p", { class: "muted" }, "No news yet."));
  },
  async missions() {
    const ts = await api("/api/tasks");
    const phases = [...new Set(ts.map((t) => t.phase))];
    const blue = S.me.role === "blue";
    const firstOpen = (ts.find((t) => t.status === "open") || {}).id;
    return card("Mission board", phases.map((p) => el("div", {}, el("h2", { class: "ph" }, p), ts.filter((t) => t.phase === p).map((t) => el("details", { class: "past", open: t.id === firstOpen },
      el("summary", {}, el("span", {}, t.title), el("small", { class: "muted" }, t.points ? t.points + " points" : "", " ", el("span", { class: "status " + (t.status === "solved" ? "good" : t.status === "abandoned" ? "bad" : "") }, t.status))),
      t.description ? [el("p", {}, t.description), el("p", {}, el("strong", {}, "Question: "), t.question), t.hint ? el("p", { class: "warn" }, "Hint: " + t.hint) : null,
        (t.submissions || []).map((s) => el("p", { class: "muted" }, `${s.time.slice(11, 16)} ${s.actor}: ${s.status}` + (s.points !== null && s.points !== undefined ? ` (${s.points} pts)` : "") + (s.feedback ? " — " + s.feedback : ""))),
        blue && ["open", "validating"].includes(t.status) ? form(async (fd) => { await api(`/api/tasks/${t.id}/submit`, { answer: fd.get("answer") }); toast("Answer sent for judging"); render(); },
          ...field("a-" + t.id, "Your answer", el("textarea", { id: "a-" + t.id, name: "answer", required: true })),
          el("div", { class: "row" }, el("button", { type: "submit" }, "Submit"),
            t.has_hint && !t.hint ? el("button", { type: "button", class: "secondary", onclick: async () => { if (confirm("A hint costs points. Use it?")) { await api(`/api/tasks/${t.id}/hint`, {}).catch((e) => toast(e.message, true)); render(); } } }, "Use hint") : null,
            el("button", { type: "button", class: "secondary", onclick: async () => { if (confirm("Giving up costs points and closes the task. Abandon it?")) { await api(`/api/tasks/${t.id}/abandon`, {}).catch((e) => toast(e.message, true)); render(); } } }, "Give up"))) : null] : el("p", { class: "muted" }, "It opens later in the exercise."))))));
  },
  async incident() {
    const hosts = await api("/api/targets");
    const cat = await api("/api/catalogue");
    return card("Incident report", el("p", { class: "muted" }, "What and when is enough to send it. The rest earns more points."), form(async (fd) => {
      await api("/api/incident", { target: fd.get("target"), compromised: fd.get("compromised") === "yes", chronology: fd.get("chronology"), impact: fd.get("impact"),
        source: fd.get("source"), action_plan: fd.get("action_plan"), additional: fd.get("additional"), techniques: fd.getAll("techniques"), defences: fd.getAll("defences") });
      toast("Incident report sent for judging");
    }, ...field("i-t", "Target", el("select", { id: "i-t", name: "target" }, hosts.map((h) => el("option", { value: h.host }, h.fqdn)))),
      ...field("i-c", "Incident", el("select", { id: "i-c", name: "compromised" }, el("option", { value: "yes" }, "Compromised"), el("option", { value: "no" }, "Not compromised"))),
      ...field("i-ch", "Chronology: what happened and when? Start time, end time if solved, what you observed.", el("textarea", { id: "i-ch", name: "chronology", required: true })),
      el("details", {}, el("summary", {}, "Add detail (up to full marks)"),
      ...field("i-im", "Impact: on availability, integrity, confidentiality? None? Not known?", el("textarea", { id: "i-im", name: "impact" })),
      ...field("i-so", "Source: system failure, accident, human error, malicious activity, third party, other?", el("textarea", { id: "i-so", name: "source" })),
      ...field("i-ap", "Action plan: estimated time to recover, steps already taken, what else you plan.", el("textarea", { id: "i-ap", name: "action_plan" })),
      ...field("i-ad", "Additional information: do you need outside help? Attach evidence as text (log lines, commands, hashes).", el("textarea", { id: "i-ad", name: "additional" })),
      ...field("i-te", "Techniques you saw (MITRE ATT&CK, or ATLAS for AI systems)", picker("i-te", "techniques", cat.filter((i) => i.kind === "attack" || (i.kind === "atlas" && !i.id.startsWith("AML.M"))))),
      ...field("i-de", "Defences you used (MITRE D3FEND, or ATLAS mitigations)", picker("i-de", "defences", cat.filter((i) => i.kind === "d3fend" || i.id.startsWith("AML.M"))))),
      el("button", { type: "submit" }, "Send for judging")));
  },
  async sitrep() {
    const ask = (some) => some.map(([k, label]) => field("s-" + k, label, el("textarea", { id: "s-" + k, name: k })));
    return card("Situation report", el("p", { class: "muted" }, "Two short answers are enough to send it."), form(async (fd) => { await api("/api/sitrep", Object.fromEntries(SITREP.map(([k]) => [k, fd.get(k)]))); toast("Situation report sent for judging"); },
      ask(SITREP.slice(0, 2)), el("details", {}, el("summary", {}, "Add detail (up to full marks)"), ask(SITREP.slice(2))), el("button", { type: "submit" }, "Send for judging")));
  },
  async myreports() { return reportList(await api("/api/reports"), false); },
  async "judge-incident"() { return reportList(await api("/api/reports?kind=incident"), true); },
  async "judge-sitrep"() { return reportList(await api("/api/reports?kind=sitrep"), true); },
  async "judge-task"() { return reportList(await api("/api/reports?kind=task"), true); },
  async creds() {
    const rows = await api("/api/creds");
    const blue = S.me.role === "blue";
    return card("Staff password changes", el("p", {}, "Staff accounts must keep working. Record every password you change here; the simulated staff use the latest one listed. An undocumented change makes their logins fail and costs availability points."),
      blue ? form(async (fd) => { await api("/api/creds", Object.fromEntries(["username", "system", "password", "reason"].map((k) => [k, fd.get(k)]))); toast("Recorded"); render(); },
        ...field("c-u", "Username", el("input", { id: "c-u", name: "username", required: true })), ...field("c-s", "System (a host name, or \"all\" for an account shared across systems)", el("input", { id: "c-s", name: "system", required: true })),
        ...field("c-p", "New password", el("input", { id: "c-p", name: "password", required: true, autocomplete: "off" })), ...field("c-r", "Reason", el("input", { id: "c-r", name: "reason", required: true })),
        el("button", { type: "submit" }, "Record change")) : null,
      table(["Time", "Username", "System", "New password", "Reason", "By"], rows.map((r) => el("tr", {}, el("td", {}, r.time.slice(11, 16)), el("td", {}, r.username), el("td", {}, r.system), el("td", {}, r.password), el("td", {}, r.reason), el("td", {}, r.actor)))));
  },
  async restore() {
    const hosts = await api("/api/targets");
    return card("Restore from backup", el("p", {}, "Reverting a host to its snapshot costs points. Record it here when you do it (in the lite range, run ./securax exercise revert HOST)."),
      form(async (fd) => { const r = await api("/api/restore", { host: fd.get("host"), reason: fd.get("reason") }); toast("Recorded: " + r.points + " points"); },
        ...field("r-h", "Host", el("select", { id: "r-h", name: "host" }, hosts.map((h) => el("option", { value: h.host }, h.fqdn)))), ...field("r-r", "Why", el("input", { id: "r-r", name: "reason", required: true })),
        el("button", { type: "submit" }, "Record restore")));
  },
  async attack() {
    const hosts = await api("/api/targets");
    const cat = await api("/api/catalogue");
    return card("Report an attack", el("p", {}, "File one report per objective achieved, with evidence the judges can check, and name the techniques so the blue team can learn from it."),
      form(async (fd) => { await api("/api/attack", { target: fd.get("target"), objective: fd.get("objective"), evidence: fd.get("evidence"), techniques: fd.getAll("techniques") }); toast("Attack recorded"); },
        ...field("k-t", "Target", el("select", { id: "k-t", name: "target" }, hosts.map((h) => el("option", { value: h.host }, h.fqdn)))),
        ...field("k-o", "Objective achieved", el("input", { id: "k-o", name: "objective", required: true })), ...field("k-e", "Evidence", el("textarea", { id: "k-e", name: "evidence" })),
        el("details", {}, el("summary", {}, "Name the techniques"), ...field("k-te", "Techniques used (MITRE ATT&CK or ATLAS)", picker("k-te", "techniques", cat.filter((i) => !i.id.startsWith("AML.M"))))),
        el("button", { type: "submit" }, "Submit")));
  },
  async attacks() {
    const rows = await api("/api/attacks");
    return card("Attack reports", table(["Time", "Target", "Objective", "Techniques", "Evidence", "By"], rows.map((a) => el("tr", {}, el("td", {}, a.time.slice(11, 16)), el("td", {}, a.target), el("td", {}, a.objective),
      el("td", {}, (a.technique_list || []).join(", ")), el("td", {}, el("pre", {}, a.evidence || "")), el("td", {}, a.actor + " (" + a.source + ")")))));
  },
  async frameworks() {
    const c = await api("/api/frameworks");
    const TITLE = { attack: "MITRE ATT&CK (adversary behaviour)", d3fend: "MITRE D3FEND (defensive techniques)", atlas: "MITRE ATLAS (attacks on AI systems)" };
    const mark = (r) => r.detected.length || r.applied.length
      ? el("span", { class: "good" }, [r.detected.length ? "detected" : "", r.applied.length ? "applied" : ""].filter(Boolean).join(", "))
      : el("span", { class: "warn" }, "met, not yet detected");
    const row = (r) => el("tr", {}, el("td", {}, r.name), el("td", {}, mark(r)),
      el("td", { class: "muted" }, [...r.detected, ...r.applied, ...r.met].slice(0, 3).join("; ")), el("td", {}, fwLink(r)));
    const seen = (r) => r.detected.length || r.applied.length, cap = (w) => w.charAt(0).toUpperCase() + w.slice(1).replace(/-/g, " ");
    const group = (g) => fold(cap(g.group || "Other methods"), `${g.items.filter(seen).length} of ${g.items.length}`, table(["Name", "State", "Where", "ID"], [...g.items].sort((a, b) => !!seen(a) - !!seen(b)).map(row)));
    const study = ["attack", "atlas"].flatMap((k) => c.groups[k].flatMap((g) => g.items)).filter((r) => r.met.length && !seen(r)).filter((r, i, all) => all.findIndex((x) => x.id === r.id) === i).sort((a, b) => b.met.length - a.met.length).slice(0, 3);
    const section = (k) => el("section", {}, el("h2", { class: "ph" }, TITLE[k]),
      c.groups[k].length ? c.groups[k].map(group) : el("p", { class: "muted" }, "Nothing yet."));
    return card("Framework coverage",
      el("p", {}, `The attackers used ${c.counts.met} methods. The team spotted ${c.counts.detected} and used ${c.counts.applied} defences.`),
      study.length ? el("div", { class: "nextup" }, el("p", { class: "muted" }, "Read up on these first"), el("ul", { class: "gaps" }, study.map((r) => el("li", {}, el("b", {}, r.name), el("a", { href: r.url, target: "_blank", rel: "noopener noreferrer" }, "MITRE's page, " + r.id))))) : null,
      ["attack", "d3fend", "atlas"].map(section), el("p", { class: "muted" }, `ATT&CK ${c.versions.attack}, D3FEND, ATLAS ${c.versions.atlas}.`));
  },
  async investigation() {
    // A supervised AI investigation, drawn as a mission-control console (owner 2026-11-23: real, visual, immersive).
    const d = await api("/api/investigation");
    const NS = "http://www.w3.org/2000/svg";
    const sv = (tag, attrs, ...kids) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v); for (const k of kids) e.append(k instanceof Node ? k : document.createTextNode(String(k))); return e; };
    const node = (x, y, w, h, title, sub, cls) => sv("g", { class: "ix-node " + cls },
      sv("rect", { x, y, width: w, height: h, rx: 10 }), sv("text", { x: x + w / 2, y: y + 22, "text-anchor": "middle", class: "ix-t" }, title),
      sv("text", { x: x + w / 2, y: y + 40, "text-anchor": "middle", class: "ix-s" }, sub));
    const m = d.map;
    const map = sv("svg", { viewBox: "0 0 760 300", role: "img", class: "ix-map",
      "aria-label": `${m.analyst} directs ${m.agent}; ${m.gate} lets it reach ${m.target} only; ${m.blocked} was refused; both sides log to ${m.logs}` },
      sv("path", { d: "M170 70 H240", class: "ix-link" }), sv("path", { d: "M420 70 H470", class: "ix-link ix-live" }), sv("path", { d: "M590 70 H610", class: "ix-link ix-live" }),
      sv("path", { d: "M530 100 V175 H560", class: "ix-link ix-deny" }),
      sv("path", { d: "M330 105 V240 H400", class: "ix-link ix-log" }), sv("path", { d: "M725 105 V240 H580", class: "ix-link ix-log" }),
      node(10, 40, 160, 60, "Analyst", m.analyst, "ix-person"), node(240, 30, 180, 75, "Agent machine", "sandboxed · non-admin", "ix-agent"),
      node(470, 40, 120, 60, "Gate", "allowlist + firewall", "ix-gate"), node(610, 40, 145, 65, "Target", m.target, "ix-target"),
      node(560, 150, 130, 50, "Refused", m.blocked, "ix-blocked"), node(400, 215, 180, 50, "Evidence", "logs the agent can't edit", "ix-logs"),
      sv("text", { x: 536, y: 168, class: "ix-x" }, "✕"),
      sv("circle", { r: 5, class: "ix-packet" }, sv("animateMotion", { dur: "2.4s", repeatCount: "indefinite", path: "M420 70 H610" })));
    const light = (ok) => el("span", { class: "dot " + (ok ? "ok" : "no"), "aria-hidden": "true" });
    const sc = d.scope, kinds = { ok: "", finding: "ix-finding", blocked: "ix-blocked-row", pause: "ix-pause" };
    const phases = [...new Set(d.requests.map((r) => r.phase))];
    const rc = d.reconcile;
    const big = (n, label, cls) => el("div", { class: "ix-big " + (cls || "") }, el("b", {}, String(n)), el("span", {}, label));
    return card("Supervised AI investigation",
      el("div", { class: "ix-hud" },
        el("div", {}, el("span", { class: "ix-label" }, "Window (UTC)"), el("b", {}, `${sc.window.start} – ${sc.window.end}`)),
        el("div", {}, el("span", { class: "ix-label" }, "Target"), el("b", {}, sc.target)),
        el("div", {}, el("span", { class: "ix-label" }, "Status"), el("b", { class: "bad" }, "Stopped · 1 high finding")),
        el("div", {}, el("span", { class: "ix-label" }, "Limits"), el("b", {}, `${d.limits.rate_per_s}/s · ≤${d.limits.attempts_per_phase} per phase · ≤${d.limits.minutes_per_phase} min · no redirects`))),
      el("div", { class: "ix-mapwrap", tabindex: "0" }, map),
      el("p", { class: "muted" }, sc.question),
      el("section", { class: "card ix-findcard" }, el("h2", {}, "What it found"), el("p", {}, el("span", { class: "pill bad" }, d.finding.severity), " ", d.finding.title),
        el("p", {}, el("b", {}, "Fix: "), d.finding.fix), el("p", {}, el("b", {}, "Evidence: "), d.finding.evidence), el("p", {}, el("b", {}, "MITRE: "), d.finding.mitre.join(", "))),
      fold("Scope, signed before the run", "",
        el("p", {}, el("b", {}, "Identity: "), sc.identity), el("p", {}, el("b", {}, "Allowed: "), sc.permitted.join(" · ")),
        el("p", {}, el("b", {}, "Never: "), sc.excluded.join(" · ")), el("p", {}, el("b", {}, "Stop if: "), sc.stop_if),
        el("p", { class: "muted" }, `Authorised by ${sc.authorised_by}. Data: ${sc.data}.`)),
      fold("Controls holding", `${d.controls.filter((c) => c.state === "pass").length} of ${d.controls.length}`,
        d.controls.map((c) => el("div", { class: "ix-ctl" }, light(c.state === "pass"), el("span", { class: "ix-layer" }, c.layer), el("span", {}, c.name, el("small", { class: "muted" }, " — " + c.proof))))),
      fold("Checks before it started", `${d.preflight.filter((p) => p.ok).length} of ${d.preflight.length}`,
        el("div", { class: "ix-pre" }, d.preflight.map((p) => el("div", { class: "ix-prei " + (p.ok ? "ok" : "no") }, light(p.ok), el("span", {}, p.check), el("small", { class: "muted" }, `${p.at} · expected ${p.expect}, got ${p.got}`))))),
      fold("Every request it made", d.requests.length,
        el("div", { class: "ix-phases" }, phases.map((ph, i) => el("span", { class: "ix-phase" }, `${i + 1}. ${ph}`))),
        table(["Request", "UTC", "Phase", "Status", "What it showed"], d.requests.map((r) =>
          el("tr", { class: kinds[r.kind] || "" }, el("td", { class: "ix-path" }, r.path), el("td", {}, r.at), el("td", {}, r.phase), el("td", {}, String(r.status)), el("td", {}, r.marker))))),
      fold("Checked against the target's own log", rc.gaps ? `${rc.gaps} gaps` : "no gaps",
        el("div", { class: "ix-bigs" }, big(rc.agent_requests, "agent requests"), big(rc.target_log_matches, "found in target log", "good"), big(rc.gaps, "gaps", rc.gaps ? "bad" : "good"), big(rc.blocked_never_reached_target, "blocked, never reached it", "warn"))),
      fold("Timeline", d.events.length, el("ol", { class: "ix-events" }, d.events.map((e) => el("li", { class: "ix-ev-" + e.kind }, el("b", {}, e.at), " ", e.what)))),
      fold("End of run", `${d.end.filter((e) => e.ok).length} of ${d.end.length}`, d.end.map((e) => el("div", { class: "ix-ctl" }, light(e.ok), el("span", {}, e.check)))));
  },
  async tracks() {
    const ts = await api("/api/tracks");
    return card("Learning paths", el("p", { class: "muted" }, "Each path groups the techniques one skill area is about and where to practise them. Certifications are listed where their published syllabus covers the same skill area; this is not exam material."),
      ts.map((t) => el("details", { class: "card" }, el("summary", {}, `${t.title} — ${t.progress_pct}%`),
        el("div", { class: "stack", role: "img", "aria-label": `${t.progress_pct}% of this path practised` }, (() => { const b = el("span", { class: "bg-good" }); b.style.width = t.progress_pct + "%"; return b; })()),
        el("p", {}, t.why),
        t.items.length ? el("div", { class: "chips" }, t.items.map((i) => el("span", { class: "chip " + (i.detected || i.applied ? "good" : i.met ? "warn" : "muted") },
          fwLink(i), ` ${i.name}${i.detected || i.applied ? " ✓" : ""}`))) : null,
        el("h3", {}, "Practise"), el("ul", {}, t.practise.map((x) => el("li", {}, x))),
        el("h3", {}, "Certifications covering this skill area"), el("ul", {}, t.certifications.map((x) => el("li", {}, x))))));
  },
  async progress() {
    const p = await api("/api/progress");
    return card("Players and badges", p.players.length ? table(["Player", "Level", "XP", "Badges", "Accepted work"], p.players.map((x) => el("tr", {},
      el("td", {}, x.player + (x.player === p.me ? " (you)" : "")), el("td", {}, x.level.name + (x.level.next ? ` (next: ${x.level.next} at ${x.level.next_at})` : "")), el("td", {}, x.xp),
      el("td", {}, x.badges.length ? x.badges.map((b) => el("span", { class: "pill", title: b.why }, b.name)) : el("span", { class: "muted" }, "none yet")),
      el("td", {}, `${x.accepted.task} tasks, ${x.accepted.incident} incident reports, ${x.accepted.sitrep} situation reports, ${x.plan_done} plan items`)))) :
      el("p", { class: "muted" }, "No personal players yet. Exercise control adds them with: ./securax exercise player NAME"),
      el("p", { class: "muted" }, "XP comes only from work a judge accepted, plan items closed and password changes documented."));
  },
  async control(ov) {
    const v = await api("/api/verify");
    return card("Exercise control", el("p", {}, "Phase: " + ov.phase.name + ". " + (ov.phase.about || "")),
      ov.phase.name === "Not started" ? el("button", { class: "primary", onclick: async () => { if (confirm("Start the exercise clock now?")) { await api("/api/start", {}).catch((e) => toast(e.message, true)); render(); } } }, "Start the clock") : null,
      el("p", { class: v.problems.length ? "bad" : "good" }, v.problems.length ? "Score log problems: " + v.problems.join("; ") : "The score log verifies: no event was edited or removed."),
      el("h2", {}, "Special adjustment"),
      form(async (fd) => { await api("/api/special", { points: Number(fd.get("points")), reason: fd.get("reason") }); toast("Recorded"); },
        ...field("x-p", "Points (negative to deduct)", el("input", { id: "x-p", name: "points", type: "number", step: "1", required: true })), ...field("x-r", "Reason", el("input", { id: "x-r", name: "reason", required: true })),
        el("button", { type: "submit" }, "Apply")));
  },
};

function reportList(subs, judging) {
  const title = judging ? "Judging" : "Our reports";
  // the one that waited longest first, the rest folded; empty boxes are not shown
  const open = subs.filter((s) => s.status === "pending").reverse(), shut = subs.filter((s) => s.status !== "pending");
  const [now, later] = judging ? [open.slice(0, 1), open.slice(1)] : [subs.slice(0, 2), subs.slice(2)];
  const one = (s) => el("article", { class: "card" },
    el("h2", {}, `${s.kind === "sitrep" ? "Situation report" : s.kind === "incident" ? "Incident report: " + s.ref : "Task answer: " + s.ref} · team ${s.team}`),
    el("p", { class: "muted" }, `${s.time.replace("T", " ").slice(0, 16)} by ${s.actor} · ${s.status}` + (s.status !== "pending" ? ` · ${s.points ?? 0} points (${s.verdict})` : "")),
    Object.entries(s.body).filter(([, v]) => said(v)).map(([k, v]) => [el("h3", {}, ((w) => w.charAt(0).toUpperCase() + w.slice(1))(k.replace(/_/g, " "))), el("p", { class: "own" }, said(v))]),
    (s.red_reports || []).length ? [el("h3", {}, "What the red team reported on this target"), s.red_reports.map((a) => el("p", {}, `${a.time.slice(11, 16)}: ${a.objective} (${a.source})`))] : null,
    s.feedback ? el("p", {}, el("strong", {}, "Feedback: "), s.feedback) : null,
    judging && s.status === "pending" ? form(async (fd) => { await api("/api/judge/" + s.id, { points: Number(fd.get("points")), verdict: fd.get("verdict"), feedback: fd.get("feedback") }); toast("Judged"); render(); },
      ...field("j-p-" + s.id, s.kind === "sitrep" ? "Grade (0 to 5)" : "Points", el("input", { id: "j-p-" + s.id, name: "points", type: "number", min: "0", step: "1", required: true })),
      ...field("j-v-" + s.id, "Verdict", el("select", { id: "j-v-" + s.id, name: "verdict" }, el("option", { value: "accepted" }, "Accepted"), el("option", { value: "rejected" }, "Rejected"))),
      ...field("j-f-" + s.id, "Feedback to the team", el("textarea", { id: "j-f-" + s.id, name: "feedback" })), el("button", { type: "submit" }, "Judge")) : null);
  return card(title, subs.length ? null : el("p", { class: "muted" }, "Nothing here yet."), judging && subs.length && !open.length ? el("p", { class: "good" }, "Nothing waits for your marks.") : null, now.map(one),
    later.length ? fold(judging ? "Also waiting" : "Earlier", later.length, later.map(one)) : null, judging && shut.length ? fold("Already marked", shut.length, shut.map(one)) : null);
}

// What the gaps cost: shown once, straight after the marks.
function after(r, last, crisis) {
  const n = r.missed.length;
  $("main").replaceChildren(says(crisis ? (n ? (n === 1 ? "One thing went wrong" : `${n} things went wrong`) : "You held it together") : n ? (n === 1 ? "They got in one way" : `They got in ${n} ways`) : "You stopped them", el("p", { class: "muted" }, n ? `You covered ${r.covered} of ${r.of}.` : `You covered all ${r.of}.`),
    n ? el("ul", { class: "gaps" }, r.missed.map((g) => el("li", {}, el("b", {}, g.miss), el("span", {}, g.do + ".")))) : el("p", {}, crisis ? "Everyone knew what to do, and who had it." : "Every way in was closed before they tried it."),
    big(last ? "See how it ended" : "Next step", async () => { await render(); window.scrollTo(0, 0); })));
  window.scrollTo(0, 0);
}
// After the end: the attack this person needs most, one tap away; the same one again beside it.
function onward() {
  const run = (story) => async () => { S.token = "white"; try { await api("/api/again", { story }); const o = await api("/api/overview"); if (o.phase.minute === null) await api("/api/start", {}); } finally { S.token = "blue"; } S.me = await api("/api/me"); await render(); window.scrollTo(0, 0); };
  const box = el("div", {}, big("Play again", run(undefined)));
  fetch(BASE + "api/pace").then((r) => r.json()).then((p) => { const n = (p.stories || []).find((x) => x.next); if (!n) return;
    box.replaceChildren(...(n.id === p.story ? [big("Play again", run(p.story))] : [big("Next: " + n.name, run(n.id)), big("Play again", run(p.story), "secondary")]));
    // A crisis can be answered aloud too, to three people who ask: the rehearsal room of the app on this same address (never at a bare machine port)
    if (S.door && BASE !== "/" && ["ransomware", "payment-fraud"].includes(p.story)) box.append(el("p", { class: "muted" }, "Now say it to their faces: the same crisis, asked aloud by three people."), big("Face them aloud", () => { location.href = "/presence.html#room=" + p.story; }, "secondary")); }).catch(() => {});
  return [box];
}
function end(s) {
  const got = s.past.reduce((a, p) => a + p.covered, 0), of = s.past.reduce((a, p) => a + p.of, 0), weak = [...s.past].filter((p) => p.missed.length).sort((a, b) => a.covered / a.of - b.covered / b.of)[0];
  return el("div", {}, says(`You covered ${got} of ${of}`, el("p", {}, got === of ? "Nothing got through. Try it again in a month, from memory." : got * 3 >= of * 2 ? "The company held, with a few holes." : "The company took damage. The second time is always better."),
    weak ? el("div", { class: "nextup" }, el("p", { class: "muted" }, "Practise this first"), el("h2", {}, weak.title), el("ul", { class: "gaps" }, weak.missed.slice(0, 3).map((g) => el("li", {}, el("b", {}, g.do + "."))))) : null,
    ...onward()),
    el("section", { class: "card" }, el("h2", {}, "Step by step"), s.past.map((p) => el("details", { class: "past" }, el("summary", {}, el("span", {}, p.title), el("small", { class: "muted" }, p.skipped ? "skipped" : `${p.covered} of ${p.of}`)),
      p.missed.length ? el("ul", { class: "gaps" }, p.missed.map((g) => el("li", {}, el("b", {}, g.do + "."), el("span", {}, g.miss)))) : el("p", {}, "All covered.")))));
}

async function signin(token) {
  S.token = token;
  S.me = await api("/api/me");
  S.team = S.me.team || S.me.teams[0];
  store("token", token);
  $("whoami").textContent = alone() ? "" : S.me.role + (S.me.team ? " · team " + S.me.team : "") + (S.me.player ? " · " + S.me.player : "");
  $("signout").hidden = false;
  const home = alone() ? "play" : "overview";
  S.view = store("view") || home;
  if (!VIEWS.some(([, items]) => items.some((i) => i[0] === S.view && allowed(i[2], i[0])))) S.view = home;
  nav(); await render();
}

function theme(next) {
  const root = document.documentElement;
  if (next) root.dataset.theme = next; else delete root.dataset.theme;
  try { if (next) localStorage.setItem("theme", next); else localStorage.removeItem("theme"); } catch (_) { /* private window */ }
}

document.addEventListener("DOMContentLoaded", () => {
  try { const t = localStorage.getItem("theme"); if (t) theme(t); } catch (_) { /* ignore */ }
  $("theme").addEventListener("click", () => { const now = document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); theme(now === "dark" ? "light" : "dark"); if (S.view === "timeline") render(); });
  $("menu").addEventListener("click", (e) => { e.stopPropagation(); drawer(!$("nav").classList.contains("open")); });
  small.addEventListener("change", shut); shut();
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") shut(); });
  $("main").addEventListener("click", shut);
  $("main").addEventListener("input", (e) => { if (S.me && keeps(e.target)) draft(KEEP(e.target), e.target.value || null); });
  $("signout").addEventListener("click", () => { store("token", null); location.reload(); });
  $("loginform").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    try { await signin($("token").value.trim()); } catch (e) { S.token = ""; $("loginerr").textContent = e.message; }
  });
  const start = () => { const saved = store("token"); if (saved) signin(saved).catch(() => { store("token", null); if (S.door) location.reload(); }); };
  fetch(BASE + "api/door").then((r) => r.json()).then(async (d) => {
    S.door = !!d.door; if (!S.door) return;
    const pace = await fetch(BASE + "api/pace").then((r) => r.json()).catch(() => ({}));
    d.solo = pace.solo === true;
    $("login").hidden = true; $("roles").hidden = false; $("signout").textContent = "Change part";
    for (const b of document.querySelectorAll("#roles [data-role]")) b.addEventListener("click", () => (b.dataset.story ? fresh(false, b.dataset.story) : play(b.dataset.role)).catch((e) => { $("roleserr").textContent = e.message; }));
    $("parts").hidden = d.solo; $("teamgame").hidden = !d.solo && d.phase !== "Finished";
    $("playword").textContent = !d.solo ? "Defend with the team" : d.phase === "Not started" ? "Start" : d.phase === "Finished" ? "See how it ended" : "Carry on";
    $("again").hidden = d.solo && d.phase !== "Finished"; if (!d.solo) $("again").textContent = "Practise alone instead";
    const fresh = async (team, story) => { try { S.token = "white"; await api("/api/again", { team, ...(story ? { story } : {}) }); await play(team ? "white" : "blue"); } catch (e) { $("roleserr").textContent = e.message; } };
    $("again").addEventListener("click", () => fresh(false)); $("teamgame").addEventListener("click", () => fresh(true));
    const all = pace.stories || [], mine = all.find((s) => s.id === pace.story), nextUp = all.find((s) => s.next);
    if (d.solo && all.length) {
      if (d.phase !== "Finished" && d.phase !== "Not started") $("pitch").textContent = mine.name + ". You are partway through.";
      if (d.phase === "Finished") { $("playword").textContent = nextUp.name; $("pitch").textContent = "Try this one next. " + nextUp.about; document.querySelector("#roles > [data-role]").dataset.story = nextUp.id; }
      $("again").hidden = true; $("others").hidden = false;
      $("stories").append(...all.filter((s) => s.id !== (d.phase === "Finished" ? nextUp.id : pace.story)).map((s) => el("button", { type: "button", class: "story", onclick: () => fresh(false, s.id) }, el("b", {}, s.name),
        el("span", {}, s.last ? `Last time you covered ${s.last.covered} of ${s.last.of}` : s.about))));
    }
    // One person at home is every part: choosing to defend starts the clock, and lands on the work, not on "nobody has started it yet".
    async function play(role) {
      if (role === "blue") { S.token = "white"; const o = await api("/api/overview"); if (o.phase && o.phase.minute === null) await api("/api/start", {}); store("view", d.solo || !o.phase ? null : "missions"); }
      await signin(role);
    }
  }).catch(() => {}).then(start);
  setInterval(() => { if (S.me && !document.hidden && !typing() && !["play", "incident", "sitrep", "creds", "restore", "attack", "control", "tracks", "frameworks"].includes(S.view) && !S.view.startsWith("judge")) render(); }, 30000);
});
