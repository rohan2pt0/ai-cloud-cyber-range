// Screenshots of the estate map at phone and laptop size, light and dark; prints page errors and sideways scroll.
//   node tools/estate_map_shots.js MAP.html OUTDIR
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [file, out] = process.argv.slice(2);
  const b = await chromium.launch();
  let bad = 0;
  for (const [w, h] of [[390, 844], [1280, 800]]) for (const scheme of ['light', 'dark']) {
    const p = await b.newPage({ viewport: { width: w, height: h }, colorScheme: scheme, hasTouch: w < 600, deviceScaleFactor: 2 });
    const errs = []; p.on('pageerror', e => errs.push(String(e)));
    await p.goto('file://' + path.resolve(file)); await p.waitForTimeout(2500);
    const sx = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    await p.screenshot({ path: `${out}/map-${w}-${scheme}.png` });
    console.log(`${w}x${h} ${scheme}: errors=${errs.length} sideways=${sx > 0 ? sx + 'px' : 0}`); if (errs.length || sx > 0) { bad++; errs.forEach(e => console.log('  ' + e)); }
    await p.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
