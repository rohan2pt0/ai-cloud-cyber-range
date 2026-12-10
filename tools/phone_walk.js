// Phone walk (owner 2026-12-09: "many pages still don't work"): a person's thumb on every door of the hosted apps.
// On each host x phone, it opens every public page, taps every bottom-bar tab, every tile of the More sheet and every
// visible button in each view, and lists what a person would call broken:
//   - a page error (an exception) after a tap;
//   - a button that does nothing at all (no change on the page, no sheet, no new address);
//   - a link to a page that is missing (4xx/5xx) or to a laptop-only address (*.localhost or a port);
//   - a page that scrolls sideways.
// Usage: node tools/phone_walk.js OUTDIR [host ...]   (default: both hosts from brand.env). Exit 1 on any break.
// Writes OUTDIR/walk.json and one screenshot per view. Needs Playwright (preinstalled in cloud sessions).
"use strict";
const fs = require("fs"), path = require("path");
let pw; try { pw = require("playwright"); } catch (e) { pw = require(path.join(require("child_process").execSync("npm root -g").toString().trim(), "playwright")); }
const { chromium, devices } = pw;

const OUT = process.argv[2] || "/tmp/phone-walk";
const env = fs.readFileSync(path.join(__dirname, "..", "brand.env"), "utf8");
const val = k => ((env.match(new RegExp("^" + k + "=(.*)$", "m")) || [])[1] || "").trim();
const slug = val("REPO_SLUG").split("/");
const HOSTS = process.argv.slice(3).length ? process.argv.slice(3)
  : [val("SECOND_HOST_URL"), "https://" + slug[0] + ".github.io/" + slug[1] + "/"].filter(h => h.startsWith("https://"));
const PHONES = ["Pixel 7", "iPhone SE"];
const PAGES = ["", "docs/", "app/hub.html", "app/map.html", "command/", "vantage/", "portal/", "portal/cockpit.html", "portal/estate-map.html"];
const LAPTOP = /\.localhost(?=[:/]|$)|\/\/[^/]+:\d{2,5}\//i;
const SKIP = /erase|delete|wipe|reset|sign out|remove|forget|lock now|print|download|export|share|copy|import|restore|install|send|call|email|whatsapp/i;

const breaks = []; const seen = new Set();
function brk(host, phone, where, what, detail) {
  const key = where + "|" + what + "|" + (detail || "");
  if (seen.has(host + key)) return; seen.add(host + key);
  breaks.push({ host, phone, where, what, detail: String(detail || "").slice(0, 200) });
}

async function linkCheck(ctx, host, phone, where, hrefs) {
  for (const h of hrefs) {
    if (LAPTOP.test(h)) { brk(host, phone, where, "laptop-only link", h); continue; }
    if (!h.startsWith(new URL(host).origin) || seen.has("L" + h)) continue;
    seen.add("L" + h);
    try { const r = await ctx.request.get(h.split("#")[0], { timeout: 20000 }); if (r.status() >= 400) brk(host, phone, where, "missing page " + r.status(), h); }
    catch (e) { brk(host, phone, where, "link does not answer", h); }
  }
}
const hrefsOf = pg => pg.evaluate(() => [...document.querySelectorAll("a[href]")].map(a => a.href).filter(h => /^https?:/.test(h)));
const sideways = pg => pg.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
let dialogs = 0;
const sig = pg => pg.evaluate(() => location.href + "|" + [...document.documentElement.attributes].map(a => a.name + "=" + a.value).join(",") + "|" + document.body.innerHTML.length + "|" + document.querySelectorAll("*").length + "|" + (document.activeElement && document.activeElement.id));

async function tapAll(pg, ctx, host, phone, where, restore, errs) {
  const labels = await pg.evaluate(() => {
    const vis = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && !e.disabled && !e.closest("nav"); };
    return [...document.querySelectorAll("button, [role=button], summary")].filter(vis).map(e => (e.innerText || e.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40)).filter(Boolean);
  });
  for (const label of [...new Set(labels)].slice(0, 40)) {
    if (SKIP.test(label)) continue;
    const loc = pg.locator("button, [role=button], summary").filter({ hasText: label }).first();
    if (!(await loc.count()) || !(await loc.isVisible().catch(() => false))) continue;
    const before = (await sig(pg)) + dialogs, n = errs.length;
    const pop = ctx.waitForEvent("page", { timeout: 1500 }).catch(() => null);
    await loc.click({ timeout: 3000 }).catch(() => {});
    await pg.waitForTimeout(450);
    const newTab = await pop;
    if (newTab) { const u = newTab.url(); if (LAPTOP.test(u)) brk(host, phone, where, "opens a laptop-only page", label + " -> " + u); await newTab.close().catch(() => {}); }
    if (errs.length > n) brk(host, phone, where, "page error on tap", label + ": " + errs[errs.length - 1]);
    else if (!newTab && (await sig(pg)) + dialogs === before) brk(host, phone, where, "button does nothing", label);
    if (pg.url().split("#")[0] !== restore.url.split("#")[0]) { await pg.goto(restore.url, { waitUntil: "load" }).catch(() => {}); await pg.waitForTimeout(1200); }
    await pg.keyboard.press("Escape").catch(() => {}); await pg.waitForTimeout(150);
    if (restore.tab) await restore.tab();
  }
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  for (const host of HOSTS) for (const phone of PHONES) {
    const ctx = await b.newContext({ ...devices[phone] });
    await ctx.addInitScript(() => { try { localStorage.setItem("gm_mine_done", "true"); } catch (e) {} });
    const pg = await ctx.newPage(); const errs = [];
    pg.on("pageerror", e => errs.push(String(e).slice(0, 160)));
    pg.on("dialog", d => { dialogs++; d.dismiss().catch(() => {}); });
    const tag = (new URL(host).hostname.split(".")[0] + "-" + phone).replace(/\W+/g, "_");
    for (const p of PAGES) {
      const url = host + p, n = errs.length;
      const r = await pg.goto(url, { waitUntil: "load", timeout: 45000 }).catch(e => null);
      if (!r || r.status() >= 400) { brk(host, phone, p || "/", "page does not open", r ? r.status() : "no answer"); continue; }
      await pg.waitForTimeout(1500);
      if (errs.length > n) brk(host, phone, p || "/", "page error on open", errs[errs.length - 1]);
      if (await sideways(pg)) brk(host, phone, p || "/", "scrolls sideways", "");
      await linkCheck(ctx, host, phone, p || "/", await hrefsOf(pg));
      if (!p.startsWith("docs")) await tapAll(pg, ctx, host, phone, p || "/", { url }, errs);
    }
    // The Life OS: every bottom-bar tab, every More tile, and the buttons in each view.
    const app = host + "app/";
    await pg.goto(app, { waitUntil: "load", timeout: 45000 }).catch(() => {}); await pg.waitForTimeout(2500);
    const final = pg.url();
    // The GitHub Pages copy hands the private-data app to its own origin (tools/pwa_publish.py ghpages): that is by design.
    if (!final.startsWith(app) && !HOSTS.some(h => final.startsWith(h + "app/"))) { brk(host, phone, "app/", "sent elsewhere", final); }
    const tabs = await pg.evaluate(() => [...document.querySelectorAll("nav button, nav a")].filter(e => e.getBoundingClientRect().width > 0).map(e => (e.innerText || e.getAttribute("aria-label") || "").trim()).filter(Boolean));
    if (!tabs.length && final.startsWith(app)) brk(host, phone, "app/", "no bottom bar", "");
    for (const t of tabs) {
      const open = async () => { await pg.locator("nav button, nav a").filter({ hasText: t }).first().click({ timeout: 3000 }).catch(() => {}); await pg.waitForTimeout(500); };
      const n = errs.length; await open();
      if (errs.length > n) brk(host, phone, "app/ " + t, "page error on tab", errs[errs.length - 1]);
      if (await sideways(pg)) brk(host, phone, "app/ " + t, "scrolls sideways", "");
      await pg.screenshot({ path: path.join(OUT, tag + "-" + t.replace(/\W+/g, "_") + ".png") }).catch(() => {});
      await linkCheck(ctx, host, phone, "app/ " + t, await hrefsOf(pg));
      if (/more|menu/i.test(t)) {
        const tiles = await pg.evaluate(() => [...document.querySelectorAll("#gmOverlay button, .sx-tile")].filter(e => e.getBoundingClientRect().width > 0).map(e => (e.innerText || "").trim().split("\n")[0]).filter(Boolean));
        for (const tile of [...new Set(tiles)]) {
          if (SKIP.test(tile)) continue;
          await open(); const m = errs.length, before = await sig(pg);
          await pg.locator("#gmOverlay button, .sx-tile").filter({ hasText: tile }).first().click({ timeout: 3000 }).catch(() => {});
          await pg.waitForTimeout(900);
          if (errs.length > m) brk(host, phone, "More > " + tile, "page error on tap", errs[errs.length - 1]);
          else if ((await sig(pg)) === before) brk(host, phone, "More > " + tile, "tile does nothing", "");
          if (LAPTOP.test(pg.url())) brk(host, phone, "More > " + tile, "opens a laptop-only page", pg.url());
          else if (!pg.url().startsWith(app)) { const r = await ctx.request.get(pg.url()).catch(() => null); if (!r || r.status() >= 400) brk(host, phone, "More > " + tile, "opens a missing page", pg.url()); }
          await pg.goto(app, { waitUntil: "load" }).catch(() => {}); await pg.waitForTimeout(1200);
        }
      } else {
        await tapAll(pg, ctx, host, phone, "app/ " + t, { url: app, tab: open }, errs);
      }
    }
    await ctx.close();
  }
  await b.close();
  fs.writeFileSync(path.join(OUT, "walk.json"), JSON.stringify(breaks, null, 1));
  const by = {}; breaks.forEach(x => { by[x.what] = (by[x.what] || 0) + 1; });
  console.log("phone walk: " + breaks.length + " break(s) on " + HOSTS.length + " host(s) x " + PHONES.length + " phone(s) " + JSON.stringify(by));
  breaks.forEach(x => console.log("  " + new URL(x.host).hostname + " | " + x.phone + " | " + x.where + " | " + x.what + " | " + x.detail));
  process.exit(breaks.length ? 1 : 0);
})();
