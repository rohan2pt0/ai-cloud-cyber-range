#!/usr/bin/env node
/* The studio's camera: turns a page of ours into a video file, one exact frame at a time, with its score. No editing program and no service.
   The page must answer window.SXStory = { secs, ready(), still(seconds) } when opened with ?export (guiding-map/story.html does).

     node tools/studio_render.js PAGE_URL SCORE.mp3 OUT.mp4 [tall|wide|square|tv|ipad] [--fps 30] [--secs 72] [--jobs 3] [--points 15000] [--best 1]
   tv is true 4K (3840 x 2160); --best 1 makes a 10-bit HEVC master, so dark skies show no bands
   Needs: node with playwright, and ffmpeg. A frame is a pure function of its time, so several cameras share the work and the parts join without a seam. */
"use strict";
const { chromium } = require("playwright"), { spawn, spawnSync } = require("child_process"), fs = require("fs"), os = require("os"), path = require("path");
const [url, score, out, form = "tall"] = process.argv.slice(2).filter((a, i, l) => !a.startsWith("--") && !(l[i - 1] || "").startsWith("--"));
if (!out) { console.log(fs.readFileSync(__filename, "utf8").split("*/")[0].split("/*")[1]); process.exit(2); }
const opt = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : +process.argv[i + 1]; };
const BEST = opt("best", 0), FPS = opt("fps", 30), JOBS = opt("jobs", 3), SHAPE = { tall: [432, 768, 2.5], wide: [1280, 720, 1.5], square: [540, 540, 2], tv: [1920, 1080, 2], ipad: [1133, 744, 2] }[form], size = { width: SHAPE[0], height: SHAPE[1] }, dpr = SHAPE[2];
const run = (args) => { const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" }); if (r.status) process.exit(r.status || 1); };
async function camera(browser, from, to, file) {
  const page = await browser.newPage({ viewport: size, deviceScaleFactor: dpr });
  page.on("pageerror", (e) => { console.error("page error:", e.message); process.exitCode = 1; });
  await page.goto(url + (url.includes("?") ? "&" : "?") + "export" + (opt("points", 0) ? "&points=" + opt("points", 0) : "")); await page.evaluate(() => Promise.all([SXStory.ready(), document.fonts.ready]));
  const film = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-r", String(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", BEST ? "9" : "14", "-pix_fmt", "yuv420p", file], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok) => film.on("close", ok));
  for (let i = from; i < to; i++) {
    await page.evaluate((t) => SXStory.still(t), i / FPS);
    if (!film.stdin.write(await page.screenshot({ type: "jpeg", quality: BEST ? 100 : 96 }))) await new Promise((ok) => film.stdin.once("drain", ok));
    if ((i - from) % 150 === 0) console.log(path.basename(file), i - from, "of", to - from);
  }
  film.stdin.end(); await done; await page.close();
}
(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "studio-")), args = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
  const probe = await chromium.launch({ args }), p = await probe.newPage(); await p.goto(url); const secs = opt("secs", await p.evaluate(() => SXStory.secs)); await probe.close();
  const n = Math.round(secs * FPS), parts = [], work = [];
  for (let j = 0; j < JOBS; j++) { const f = path.join(dir, "part" + j + ".mp4"); parts.push(f); work.push(chromium.launch({ args }).then(async (b) => { await camera(b, Math.round(n * j / JOBS), Math.round(n * (j + 1) / JOBS), f); await b.close(); })); }
  await Promise.all(work);
  fs.writeFileSync(path.join(dir, "list.txt"), parts.map((f) => "file '" + f + "'").join("\n"));
  run(["-f", "concat", "-safe", "0", "-i", path.join(dir, "list.txt"), "-i", score, "-map", "0:v", "-map", "1:a", "-vf", `fade=t=in:st=0:d=0.6,fade=t=out:st=${(secs - 1.6).toFixed(2)}:d=1.6`, ...(BEST ? ["-c:v", "libx265", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p10le", "-tag:v", "hvc1", "-x265-params", "log-level=error:vbv-maxrate=45000:vbv-bufsize=60000"] : ["-c:v", "libx264", "-profile:v", "high", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p"]), "-c:a", "aac", "-b:a", BEST ? "320k" : "192k", "-t", String(secs), "-movflags", "+faststart", out]);
  parts.concat(path.join(dir, "list.txt")).forEach((f) => fs.unlinkSync(f)); fs.rmdirSync(dir);
  console.log("made", out, (fs.statSync(out).size / 1e6).toFixed(1) + " MB");
})();
