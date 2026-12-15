// Bake the diamond mark (owner 2026-12-03: "I wanted a real looking diamond"). One frame of the shared physical renderer
// (guiding-map/shared/materials.js: a Tolkowsky round brilliant, ray traced with refraction, total internal reflection,
// Fresnel and dispersion) is rendered in headless Chromium and saved as a small transparent WebP. The page then shows a
// real render with no WebGL and no JS. Run again only when the renderer changes:  node tools/bake_diamond.js [OUT.webp]
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const ROOT = path.join(__dirname, ".."), OUT = process.argv[2] || path.join(ROOT, "guiding-map", "shared", "diamond.webp");
const SIZE = 128;   // 2x of the largest common use (64 px); 28-40 px marks downscale from it cleanly
let src = fs.readFileSync(path.join(ROOT, "guiding-map", "shared", "materials.js"), "utf8");
// Draw only the stone: the seal shape is swapped for the gem alone, filling the canvas, supersampled 3x3.
const gemOnly = '"vec4 gemOnly(vec2 px){vec2 q=(px-uRes*.5)/(uRes.x*.5*.9);vec4 s=vec4(0.);float e=.5/(uRes.x*.5*.9);' +
  'for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){s+=gem(q+vec2(float(i),float(j))*e*.66);}return s/9.;}",\n';
const mainAt = src.indexOf('"void main(){vec2 px=gl_FragCoord.xy;');
if (mainAt < 0 || src.indexOf("uShape==1?seal(px)") < 0) throw new Error("materials.js changed: update the bake hooks");
src = src.slice(0, mainAt) + gemOnly + src.slice(mainAt).replace("uShape==1?seal(px)", "uShape==1?gemOnly(px)");
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await b.newPage({ viewport: { width: 400, height: 400 }, deviceScaleFactor: 1 });
  await p.setContent(`<html><body style="margin:0;background:transparent"><div data-sx-mat="seal" style="width:${SIZE}px;height:${SIZE}px;border-radius:50%;position:relative"></div></body></html>`);
  await p.addScriptTag({ content: src });
  await p.evaluate(() => { window.SXMat && SXMat.scan && SXMat.scan(document); SXMat.light && SXMat.light(-0.35, 0.25); });
  await p.waitForTimeout(1500);
  const url = await p.evaluate((S) => {
    const cv = document.querySelector("[data-sx-mat] canvas"); if (!cv) return null;
    const o = document.createElement("canvas"); o.width = S; o.height = S;
    const x = o.getContext("2d"); x.filter = "brightness(1.45) contrast(1.15) saturate(1.3)";   // a stone photographs bright
    x.drawImage(cv, 0, 0, cv.width, cv.height, 0, 0, S, S);
    return o.toDataURL("image/webp", 0.9);
  }, SIZE);
  await b.close();
  if (!url) throw new Error("the renderer drew nothing (no WebGL in this browser?)");
  fs.writeFileSync(OUT, Buffer.from(url.split(",")[1], "base64"));
  console.log(`baked ${path.relative(ROOT, OUT)} (${fs.statSync(OUT).size} bytes)`);
})().catch((e) => { console.error(e.message); process.exit(1); });
