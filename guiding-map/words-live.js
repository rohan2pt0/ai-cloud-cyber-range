// One small reader for the pages beside the app (owner 2026-12-31): each page keeps its own lines in English, and this puts the person's language in their place as they
// appear. A page brings its table: [English, Hindi, Marathi, Gujarati], one line each, with {n} or {m} where a number stands and {a} or {b} where a name or a time does. What has no line stays as it is. It reads
// only which language the app speaks; it keeps nothing, asks for nothing and sends nothing, and text is only ever set as text.
const AT = { hi: 1, mr: 2, gu: 3 }, ATTRS = ["aria-label", "placeholder", "title"];
/** The app's language, else the first of the phone's that this can speak; "en" when neither. */
export function language(app, phone) { for (const l of [app, ...(phone || [])]) { const k = String(l || "").slice(0, 2).toLowerCase(); if (k === "en" || Object.prototype.hasOwnProperty.call(AT, k)) return k; } return "en"; }
/** A line turned: whole first, then with its numbers, then sentence by sentence, or piece by piece between dots ("3 fine · 1 to watch"); one sentence without a line leaves the whole as it was, never half and half. */
export function turner(words, lang) {
  const c = AT[lang], T = new Map(c ? words.map(w => [w[0], w[c]]) : []);
  // a line with a name or a time in it: "Next: {a}, by {b}". What stands in the slot is turned too when it has a line, else it stays as it is
  const slots = !c ? [] : words.filter(w => w[0].includes("{a}")).map(w => [new RegExp("^" + w[0].split(/\{[ab]\}/).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("(.+?)") + "$"), w[c]]);
  const slot = s => { for (const [re, t] of slots) { const m = re.exec(s); if (m) return t.replace(/\{([ab])\}/g, (_, k) => { const v = m[k === "a" ? 1 : 2]; return one(v) || v; }); } return ""; };
  const one = s => { const hit = T.get(s); if (hit) return hit; const n = [], key = s.replace(/\d+(?:\.\d+)?/g, d => { n.push(d); return n.length === 1 ? "{n}" : "{m}"; }), t = n.length && n.length < 3 && T.get(key); return t ? t.replace("{n}", () => n[0]).replace("{m}", () => n[1]) : ""; };
  return text => { const s = String(text).trim(); if (!c || !/[A-Za-z]/.test(s)) return ""; const whole = one(s) || slot(s); if (whole) return whole; for (const [cut, glue] of [[/(?<=[.!?]) +/, " "], [/ · /, " · "]]) { const parts = s.split(cut); if (parts.length < 2) continue; const all = parts.map(p => one(p) || slot(p)); if (all.every(Boolean)) return all.join(glue); } return ""; };
}
/** Wears the language: now, and for every line the page writes later. */
export function wear(words, doc = document) {
  let app = ""; try { app = JSON.parse(localStorage.getItem("gm_lang")) || ""; } catch (e) { /* none chosen */ }
  const lang = language(app, navigator.languages || [navigator.language]); if (lang === "en") return lang; const turn = turner(words, lang), was = new WeakMap();
  const text = n => { const now = n.nodeValue, p = n.parentElement; if (!now || was.get(n) === now || !p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName) || p.closest("[data-own]")) return; const t = turn(now); if (!t) return; const out = now.replace(now.trim(), () => t); was.set(n, out); n.nodeValue = out; };
  const attr = (e, a) => { const t = e.hasAttribute(a) && turn(e.getAttribute(a)); if (t) e.setAttribute(a, t); };   // its own words have no line, so a second pass changes nothing
  const walk = r => { if (r.nodeType === 3) return text(r); if (r.nodeType !== 1) return; ATTRS.forEach(a => attr(r, a)); const w = doc.createTreeWalker(r, 5); let n; while ((n = w.nextNode())) n.nodeType === 3 ? text(n) : ATTRS.forEach(a => attr(n, a)); };
  doc.documentElement.lang = lang; walk(doc.documentElement);
  new MutationObserver(l => { for (const m of l) if (m.type === "characterData") text(m.target); else if (m.type === "attributes") attr(m.target, m.attributeName); else m.addedNodes.forEach(walk); }).observe(doc.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  return lang;
}
