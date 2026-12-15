// Clutter audit (queue visual-calm): screens, words, numbers and buttons each Life OS tab shows by default at phone size.
// Run: (python3 -m http.server 8799 -d guiding-map &) then node tools/clutter_audit.js [tab,tab]. Each tab is checked against its
// numbers in governance/visual_budget.json (screens, words, numbers, buttons, buttons on the first screen); one over its budget
// prints "OVER" and the run exits 1. The jsdom tests read the same file (guiding-map/tests/visual_budget.js).
const { chromium } = require('playwright');
const BUDGET = (JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'governance', 'visual_budget.json'), 'utf8')).now) || {};
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 } });
  await pg.addInitScript(() => { localStorage.setItem('sovP', JSON.stringify({ name: 'Fake', dob: '1990-05-15', gross: 300000, net: 200000, exp: 120000, sav: 300000, earners: 2, partner: { gross: 150000, net: 110000 }, loans: [{ type: 'Home Loan', name: 'Home Loan', emi: 40000, who: 'partner', remaining: 1000000, rate: 8.5, tenure: 120 }], ret: 60, example: false })); localStorage.setItem('gm_simple','false'); });
  await pg.goto('http://127.0.0.1:8799/index.html', { waitUntil: 'networkidle' }); await pg.waitForTimeout(1500);
  for (const t of (process.argv[2] ? process.argv[2].split(',') : ['today', 'money', 'okr', 'wheel', 'life', 'prop', 'ops', 'career', 'stack'])) {
    await pg.evaluate(t => { try { goTab(t); } catch (e) {} for (const e of document.querySelectorAll('body *')) { const p = getComputedStyle(e).position; if (p === 'fixed' && !/nav|tab/i.test(e.className)) e.style.display = 'none'; } scrollTo(0, 0); }, t);
    await pg.waitForTimeout(500);
    const r = await pg.evaluate(() => {
      const vis = e => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 0 && b.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && !e.closest('details:not([open]) > :not(summary)'); };
      const sec = document.querySelector('.section.active') || document.body, H = innerHeight;
      const all = [...sec.querySelectorAll('*')].filter(vis);
      const above = all.filter(e => e.getBoundingClientRect().top < H);
      const txt = sec.innerText || '';
      const nums = (txt.match(/₹?\d[\d,.]*\s?(%|h|months?|L|Cr)?/g) || []).length;
      const btns = all.filter(e => e.matches('button, a.btn, .btn, .btn-sm, a.primary')).length;
      const cards = all.filter(e => e.matches('.road-col, .card, .ws-lead, .cat-t')).length;
      const words = txt.split(/\s+/).filter(Boolean).length;
      return { screens: +(sec.scrollHeight / H).toFixed(1), words, nums, btns, cards, aboveBtns: above.filter(e => e.matches('button, .btn, .btn-sm')).length };
    });
    const lim = BUDGET[t], over = lim ? [['screens', r.screens], ['words', r.words], ['numbers', r.nums], ['buttons', r.btns], ['buttons_first_screen', r.aboveBtns]]
      .filter(([k, v]) => typeof lim[k] === 'number' && v > lim[k]).map(([k, v]) => k + ' ' + v + ' > ' + lim[k]) : [];
    if (over.length) process.exitCode = 1;
    console.log(t.padEnd(6), JSON.stringify(r), lim ? (over.length ? 'OVER: ' + over.join(', ') : 'within budget') : '(no budget)');
  }
  await b.close();
})();
