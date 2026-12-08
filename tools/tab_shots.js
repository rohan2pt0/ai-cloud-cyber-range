#!/usr/bin/env node
// Phone screenshots of Life OS tabs, light and dark, on a fake profile, for before/after images in a PR.
//   node tools/tab_shots.js OUTDIR TAG tab1 [tab2 ...]   -> OUTDIR/TAG-tab-light.png, OUTDIR/TAG-tab-dark.png
// Prints page errors and any sideways scroll per shot; exits 1 if any. Viewport 390x844 (a common phone).
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const [out, tag, ...tabs] = process.argv.slice(2);
if (!out || !tag || !tabs.length) { console.error('usage: node tools/tab_shots.js OUTDIR TAG tab ...'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
const url = 'file://' + path.resolve(__dirname, '..', 'guiding-map', 'index.html');
const prof = { name: 'Fake Person', dob: '1990-05-15', country: 'India', cur: 'INR', gross: 300000, net: 200000,
  exp: 120000, sav: 300000, kids: [], earners: 1, ret: 60, example: false };
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const tab of tabs) for (const theme of ['light', 'dark']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: theme });
    const pg = await ctx.newPage(); const errs = [];
    pg.on('pageerror', e => errs.push(e.message));
    await pg.addInitScript(p => { try { localStorage.setItem('sovP', p); localStorage.setItem('gm_simple', 'false'); localStorage.setItem('gm_mine_done', 'true'); } catch (e) {} }, JSON.stringify(prof));
    await pg.goto(url); await pg.waitForTimeout(600);
    await pg.evaluate(t => { try { S.theme = t; store('sovS', S); applyTheme(); } catch (e) {} }, theme);
    await pg.evaluate(t => goTab(t), tab); await pg.waitForTimeout(500);
    await pg.evaluate(() => window.scrollTo(0, 0));
    const sx = await pg.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const f = path.join(out, `${tag}-${tab}-${theme}.png`);
    await pg.screenshot({ path: f });
    console.log(`${f}  errors=${errs.length}  sideways=${sx > 1 ? sx + 'px' : 'none'}${errs.length ? '  ' + errs[0] : ''}`);
    if (errs.length || sx > 1) bad++;
    await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
