// Line-length check (the ui audit's own rule, laptop pass at 1280 px, no profile, every tab, details open), runnable
// without Python Playwright: node tools/line_length_check.js guiding-map/index.html  -> prints any running text over 75 chars a line.
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const pg = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await pg.goto('file://' + require('path').resolve(process.argv[2]), { waitUntil: 'load' }); await pg.waitForTimeout(700);
  const tabs = await pg.evaluate(() => typeof TABS === 'undefined' ? [''] : TABS.map(t => t[0])); const out = [];
  for (const t of tabs) { await pg.evaluate(t => { try { goTab(t); } catch (e) {} document.querySelectorAll('details').forEach(d => d.open = true); }, t); await pg.waitForTimeout(40);
    const r = await pg.evaluate(() => { const o = []; const vis = e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
      document.querySelectorAll('p, li, div').forEach(e => { const text = (e.textContent || '').replace(/\s+/g, ' ').trim();
       if (e.closest('.banner, [role=banner], nav, header')) return;
       if (!vis(e) || text.length < 90 || e.querySelector('p, li, ul, ol, pre, table, code, div, button, input, select')) return;
       if (e.tagName === 'DIV' && [...e.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim().length < 30) return;
       const rg = document.createRange(); rg.selectNodeContents(e); const tops = new Set([...rg.getClientRects()].filter(r => r.width > 1).map(r => Math.round(r.top)));
       const per = tops.size ? text.length / tops.size : 0; if (per > 75) o.push(Math.round(per) + ' ' + text.slice(0, 40) + ' | ' + e.getAttribute('style')); }); return o; });
    r.forEach(x => out.push(t + ': ' + x)); }
  console.log(out.length ? out.join('\n') : 'none over 75'); await b.close(); })();
