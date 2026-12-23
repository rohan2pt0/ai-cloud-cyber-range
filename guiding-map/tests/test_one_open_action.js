// ONE OPEN ACTION on the generated cockpit page (principle `one-open-action`, queue one-open-action-2; test39 holds the Life OS).
// Exactly one primary action in view; every other action, lit annunciators included, waits under "Later (n)".
const path = require('path'), { execFileSync } = require('child_process'), { JSDOM } = require('jsdom');
let P = 0, F = 0, e = []; const ok = (n, c, d) => { c ? P++ : (F++, e.push(n + (d ? " :: " + d : ""))); };

// the real generator on made-up readings: three red vital signs and every annunciator that carries a command
const PY = `
import sys, urllib.request
sys.path.insert(0, "governance")
import cockpit
def off(*a, **k): raise OSError("offline in tests")
urllib.request.urlopen = off
reds = [{"id": f"red{i}", "label": f"Fake thing {i}", "kind": "KPI", "area": "Run", "value": "broken", "status": "red", "why": "why",
         "action": f"Fix {i}", "cmd": f"./securax fix {i}", "urgent": True, "importance": 3, "trend": ""} for i in range(3)]
quiet = len(sys.argv) > 1
cockpit.Collector.run = lambda self: (setattr(self, "metrics", [] if quiet else reds), setattr(self, "facts", {"coverage": {}}))
cockpit._estate_lamps = lambda *a: (0, [], [0.9], None, [])
cockpit._crown_state = lambda static: ([{"name": "Fake jewel", "command": "./securax fix jewel"}], ["fake"])
cockpit.spend_lamps = lambda: [("caut", 1, "AI spend: fake at 90% of Rs 1,000 this month: ./securax ai spend")]
sys.stdout.write(cockpit.build(fast=True)[0])
`;
const page = (...args) => new JSDOM(execFileSync('python3', ['-c', PY, ...args], { cwd: path.join(__dirname, '..', '..'), encoding: 'utf8' })).window.document;

// what a person sees on opening: a closed <details> shows only its summary
function inView(doc) {
  const body = doc.body.cloneNode(true);
  body.querySelectorAll('details:not([open])').forEach(d => [...d.childNodes].forEach(c => { if (c.nodeName !== "SUMMARY") c.remove(); }));
  return body;
}
function check(name, doc, first, later) {
  const view = inView(doc), prim = view.querySelectorAll('.primary');
  ok(name + ": one primary action in view", prim.length === 1, "found " + prim.length);
  ok(name + ": it is the riskiest one", !!prim[0] && prim[0].textContent.includes(first), prim[0] && prim[0].textContent);
  prim.forEach(p => p.remove());
  const extra = view.textContent.match(/\.\/securax [a-z]+( [a-z0-9]+)?/g) || [];
  ok(name + ": no other command in view", extra.length === 0, extra.join(", "));
  const s = [...doc.querySelectorAll('details.later:not([open]) > summary')].map(x => x.textContent);
  ok(name + ": the rest under Later (n)", s.length === 1 && s[0] === "Later (" + later + ")", s.join(" | "));
  const all = doc.body.textContent;
  ["ai budget", "ai spend", "fix jewel", "continuity"].forEach(c => ok(name + ": keeps " + c, all.includes("./securax " + c)));
}
check("red day", page(), "Fake thing 0", 6);
check("only annunciators lit", page("quiet"), "Fake jewel", 3);

console.log(`PASS ${P} FAIL ${F}`); if (F) { console.log(e.join("\n")); process.exit(1); }
