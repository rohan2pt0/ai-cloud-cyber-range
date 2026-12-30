// Every sentence the trainer can say, in any workout of any person: one list for the voice that records them (tools/figures/coach_voice.py) and for the test that holds the two together.
const fs = require("fs"), path = require("path"), { JSDOM } = require("jsdom");
module.exports = function lines() {
  const d = new JSDOM(fs.readFileSync(path.join(__dirname, "../index.html"), "utf8"), { runScripts: "dangerously", url: "https://x.test/", pretendToBeVisual: true }), w = d.window, all = new Set(["Done. Well done.", "I will tell you what to do."]);
  for (const kase of Object.keys(w.SXBody.CASES)) for (const kind of ["two", "one", "full"]) for (let adj = -4; adj <= 6; adj++) for (let day = 0; day < 5; day++) { const p = w.gmCoachPlan(kind, adj, day, { kase }); if (p) p.events.forEach(e => e.say && all.add(e.say)); }
  w.close(); return [...all].sort();
};
if (require.main === module) { console.log(JSON.stringify(module.exports())); process.exit(0); }
