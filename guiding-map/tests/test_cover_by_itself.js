// The scanner finds a card or ID number by itself and offers the cover (owner 2026-12-29, queue share-safely-everywhere): the right digits, never a phone
// number or an amount, only on this device, and only the person's tap covers. Every number here is made up.
const fs = require("fs"), path = require("path"), js = fs.readFileSync(path.join(__dirname, "../scan/scan.js"), "utf8");
let P = 0, F = 0; const ok = (n, c, d) => { c ? P++ : (F++, console.log("FAIL " + n + (d === undefined ? "" : " :: " + d))); };
const body = js.slice(js.indexOf("const numbers = ") + 16, js.indexOf("const over = ")).trim().replace(/;$/, ""), numbers = new Function("return " + body)();
const line = (...t) => { let x = 0.1; return t.map(w => { const e = { t: w, x, y: 0.4, w: w.length * 0.02, h: 0.04 }; x += e.w + 0.02; return e; }); }, find = (...t) => numbers([line(...t)]), end = b => Math.max(...b.map(q => q.x + q.w));
// check digits, worked out here a second way (the group's own rule), so a wrong table in the scanner cannot pass itself
const mul = (a, b) => a < 5 ? (b < 5 ? (a + b) % 5 : 5 + (a + b - 5) % 5) : (b < 5 ? 5 + (a - 5 - b + 5) % 5 : (a - b + 5) % 5), per = (i, n) => { while (i--) n = [1, 5, 7, 6, 2, 8, 3, 0, 9, 4][n]; return n; };
const sum = n => [...n].reverse().reduce((c, d, i) => mul(c, per(i % 8, +d)), 0), sealed = n => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => n + d).find(v => sum(v) === 0);
const card = n => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => n + d).find(v => [...v].reverse().reduce((a, d, i) => a + (i % 2 ? (d * 2 > 9 ? d * 2 - 9 : d * 2) : +d), 0) % 10 === 0);
const id = sealed("2".repeat(6) + "33333"), bad = id.slice(0, 11) + (+id[11] + 1) % 10, visa = card("4" + "0".repeat(10) + "1234");
ok("the made-up check digits agree with a known one", sealed("236") === "2363", sealed("236"));
let r = find("DOB", id.slice(0, 4), id.slice(4, 8), id.slice(8)); ok("an ID in three fours: two covers, the last four stay to be read", r.length === 2 && end(r) < line("DOB", "0000", "0000", "0000")[3].x, JSON.stringify(r));
r = find(id); ok("the same ID run together: its first eight digits only", r.length === 1 && Math.abs(r[0].x + r[0].w - (0.1 + 0.24 * 8 / 12)) < 0.012, JSON.stringify(r));
ok("three fours that do not add up are still offered (a digit may be misread)", find(bad.slice(0, 4), bad.slice(4, 8), bad.slice(8)).length === 2);
ok("twelve digits together that do not add up are left alone", find(bad).length === 0);
r = find(visa.slice(0, 4), visa.slice(4, 8), visa.slice(8, 12), visa.slice(12)); ok("a bank card: all but the last four", r.length === 3, r.length); ok("a bank card run together", find(visa).length === 1);
for (const t of [["+91", "90000", "00000"], ["0000", "0000"], ["Rs", "1,00,000"], ["29", "12", "2026"], ["Total", "1200", "3400"], ["1000", "2000", "3000"], ["Ref", "AB12CD34"]]) ok("left alone: " + t.join(" "), find(...t).length === 0, JSON.stringify(find(...t)));
const far = line(id.slice(0, 4), id.slice(4, 8), id.slice(8)); far[1].x = 0.4; far[2].x = 0.8; ok("numbers in far columns are not one number", numbers([far]).length === 0);
ok("marks beside the digits do not hide it", find("|" + id.slice(0, 4), id.slice(4, 8), id.slice(8) + ".").length === 2);
// it proposes; the person covers; nothing leaves
ok("the reader is the app's own, beside the page", /new URL\("\.\.\/ocr\/" \+ f, import\.meta\.url\)/.test(js) && !/https?:\/\//.test(js));
const seek = js.slice(js.indexOf("async function words("), js.indexOf("// ---- the file ----")); ok("finding never changes a page: only Cover for good does", !/\.cover = |render\(|redo\(/.test(seek) && /\? useCovers\(\)/.test(js));
ok("when it cannot look it does not say it looked", /: byHand; rest\(\)/.test(js) && /\.catch\(\(\) => null\)/.test(seek));
console.log("test_cover_by_itself: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
