// The installed app must open on any static host (owner 2026-12-09, queue own-origin-hosting slice 3). Cloudflare Pages answers
// /app/index.html with a 308 to /app/, and the service worker rightly refuses a redirected page, so a start_url, shortcut or
// fallback naming ./index.html left the installed app on ERR_FAILED. Everything points at ./ (the folder), which every host serves.
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const ok = (c, m) => { if (!c) { console.error("FAIL test301: " + m); process.exit(1); } };
const man = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
ok(man.start_url === "./", "manifest start_url is ./, not " + man.start_url);
ok((man.shortcuts || []).length > 0 && man.shortcuts.every((s) => s.url.startsWith("./?")), "every shortcut opens ./?do=…");
const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
ok(!sw.includes('"./index.html"') && !sw.includes("./index.html#") && !sw.includes("'./index.html'"), "sw.js never names ./index.html");
ok(/SHELL = \[\s*"\.\/",/.test(sw), "sw.js precaches ./ first");
ok(sw.includes('caches.match("./")') && sw.includes('new URL("./#shared"') && sw.includes('"./"'), "fallback, share target and notifications point at ./");
console.log("ok test301: the installed app opens at ./ on every host");
