// Draws the four icons of the press-and-hold menu (guiding-map/do-*.png) from plain lines, on the app icon's own night blue.
//   node guiding-map/tests/draw_shortcut_icons.js        needs a browser (playwright); run again only when a line below changes, then make them 96 colours to keep each under 20 KB
const { chromium } = require("playwright"), path = require("path"), OUT = path.join(__dirname, "..");
const LINE = {
  move: '<path d="M4 9v6M7 6.5v11M17 6.5v11M20 9v6M7 12h10"/>',
  mind: '<path d="M12 20c0-5-3.5-8-8-8 0 5 3.500 8 8 8Zm0 0c0-5 3.500-8 8-8 0 5-3.500 8-8 8Zm0-1c-3-3-3-9.500 0-14 3 4.500 3 11 0 14Z"/>',
  family: '<circle cx="8.500" cy="8" r="3"/><circle cx="16.500" cy="9.500" r="2.300"/><path d="M3 19c0-3.600 2.300-6 5.500-6s5.500 2.400 5.500 6M15.500 14.200c3-.5 5.500 1.400 5.500 4.800"/>',
  note: '<path d="M4.500 19.500l1-4L16 5a2.100 2.100 0 0 1 3 3L8.500 18.500l-4 1ZM14 7l3 3M13 19.500h6.500"/>'
};
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 192, height: 192 } });
  for (const k of Object.keys(LINE)) {
    await p.setContent('<body style="margin:0"><svg width="192" height="192" viewBox="0 0 192 192"><defs><radialGradient id="g" cx=".5" cy=".3" r=".9"><stop offset="0" stop-color="#27365c"/><stop offset="1" stop-color="#0a1020"/></radialGradient></defs><rect width="192" height="192" fill="url(#g)"/>'
      + '<g transform="translate(42 42) scale(4.500)" fill="none" stroke="#f3efe4" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round">' + LINE[k] + "</g></svg>");
    await p.screenshot({ path: path.join(OUT, "do-" + k + ".png") });
  }
  await b.close();
})();
