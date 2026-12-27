/* Theatre, the thinking part: no page and no network, so each decision can be tested by itself. */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.TL = make(); })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  function clock(s) { s = Math.max(0, Math.floor(s || 0)); var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return (h ? h + ":" + (m < 10 ? "0" : "") : "") + m + ":" + (x < 10 ? "0" : "") + x; }
  function long(s) { s = Math.round(s || 0); if (!s) return ""; var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? h + " h " + m + " min" : m ? m + " min" + (s < 600 && s % 60 ? " " + s % 60 + " s" : "") : s + " s"; }
  function size(b) { return b > 1e9 ? (b / 1e9).toFixed(1) + " GB" : Math.max(1, Math.round(b / 1e6)) + " MB"; }
  function url(id, f) { return "media/" + encodeURIComponent(id) + "/" + f; }
  // the versions of one film, best first, each with the speed it needs (bits a second)
  function versions(t) {
    var f = t.files || {}, secs = t.secs || 0, out = [], o = t.original;
    function add(name, file, h, kind) { if (f[file]) out.push({ name: name, file: file, h: h, kind: kind, size: f[file], need: secs ? f[file] * 8 / secs : 0 }); }
    add(t.h > 1200 || t.w > 2600 ? "4K original" : "Original", o, t.h || 0, t.vcodec === "hevc" ? (t.deep ? 'video/mp4; codecs="hvc1.2.4.L153.B0"' : 'video/mp4; codecs="hvc1.1.6.L153.B0"') : /\.mkv$/.test(o || "") ? "video/x-matroska" : "");
    add("1080p", "1080.mp4", 1080, ""); add("720p", "720.mp4", 720, "");
    return out;
  }
  // the best version this screen can show, this device can decode and this line can carry with room to spare
  function choose(list, can, speed, screen, saver) {
    var ok = list.filter(function (v) { return !v.kind || can(v.kind); }); if (!ok.length) return null;
    var fits = ok.filter(function (v, i) { if (saver && v.h > 720 && ok.some(function (x) { return x.h <= 720; })) return false; if (i < ok.length - 1 && ok[i + 1].h >= screen * 1.15) return false; return !v.need || !speed || v.need * 1.35 <= speed; });
    return fits[0] || ok[ok.length - 1];
  }
  function lower(list, can, now) { var i = list.indexOf(now); for (i++; i < list.length; i++) if (!list[i].kind || can(list[i].kind)) return list[i]; return null; }
  // the rows of the first screen: what was begun, what is on the list, what is new, then by kind
  function rows(titles, me) {
    var films = titles.filter(function (t) { return t.kind === "film"; }), by = {}, out = [];
    titles.forEach(function (t) { by[t.id] = t; });
    var begun = Object.keys(me.at || {}).filter(function (i) { return by[i] && by[i].kind === "film" && !me.at[i].done && me.at[i].t > 5; }).sort(function (a, b) { return me.at[b].w - me.at[a].w; }).map(function (i) { return by[i]; });
    if (begun.length) out.push({ name: "Continue watching", titles: begun, begun: true });
    var mine = (me.list || []).map(function (i) { return by[i]; }).filter(Boolean); if (mine.length) out.push({ name: "My list", titles: mine });
    if (films.length) out.push({ name: "New", titles: films.slice(0, 20) });
    var kinds = {}; films.forEach(function (t) { if (t.row) (kinds[t.row] = kinds[t.row] || []).push(t); });
    Object.keys(kinds).sort().forEach(function (k) { out.push({ name: k, titles: kinds[k] }); });
    return out;
  }
  function albums(titles) {
    var m = {}, out = [];
    titles.filter(function (t) { return t.kind === "music"; }).forEach(function (t) { var k = (t.album || "Singles") + "\n" + (t.album ? "" : t.artist || ""); if (!m[k]) out.push(m[k] = { name: t.album || "Singles", artist: t.artist || "", songs: [], added: t.added }); m[k].songs.push(t); m[k].added = Math.max(m[k].added, t.added); });
    out.forEach(function (a) { a.songs.sort(function (x, y) { return (x.track || 999) - (y.track || 999) || (x.title < y.title ? -1 : 1); }); var w = a.songs.filter(function (s) { return art(s); })[0]; a.art = w ? art(w) : ""; });
    return out.sort(function (a, b) { return b.added - a.added; });
  }
  function art(t) { var f = t.files || {}, c = ["cover.jpg", "cover.webp", "cover.png"].filter(function (x) { return f[x]; })[0] || (f["wide.jpg"] ? "wide.jpg" : ""); return c ? url(t.id, c) + "?v=" + f[c] : ""; }
  function wide(t) { var f = t.files || {}; return f["wide.jpg"] ? url(t.id, "wide.jpg") + "?v=" + f["wide.jpg"] : art(t); }
  // photos: the copy for this screen (a moving picture keeps moving), the wall by month, the albums the owner made
  function screen(t) { var f = t.files || {}; return url(t.id, f["view.jpg"] && !/\.gif$/.test(t.original) ? "view.jpg" : t.original); }
  function small(t) { return url(t.id, (t.files || {})["small.jpg"] ? "small.jpg" : t.original); }
  function photos(titles) { return titles.filter(function (t) { return t.kind === "photo"; }).sort(function (a, b) { return (b.when || b.added) - (a.when || a.added) || (a.id < b.id ? -1 : 1); }); }
  function day(s) { return s ? new Date(s * 1000).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) : ""; }
  function months(list) {
    function by(year) { var out = [], m = {}; list.forEach(function (t) { var d = new Date((t.when || t.added || 0) * 1000), k = d.getFullYear() + (year ? "" : "-" + d.getMonth()); if (!m[k]) out.push(m[k] = { name: year ? String(d.getFullYear()) : d.toLocaleDateString(undefined, { month: "long", year: "numeric" }), photos: [] }); m[k].photos.push(t); }); return out; }
    var all = by(false); return all.length > 3 && list.length / all.length < 4 ? by(true) : all;            // a few from each month read better by the year
  }
  function sets(list) { var out = [], m = {}; list.forEach(function (t) { if (!t.album) return; if (!m[t.album]) out.push(m[t.album] = { name: t.album, photos: [] }); m[t.album].photos.push(t); }); return out; }
  // things told: each podcast or audiobook with its parts in order, and the part to go on with
  function shows(titles, me) {
    var m = {}, out = [], at = (me && me.at) || {};
    titles.filter(function (t) { return t.kind === "spoken"; }).forEach(function (t) { var k = t.album || t.id; if (!m[k]) out.push(m[k] = { id: t.id, name: t.album || t.title, artist: t.artist || "", parts: [], added: 0 }); m[k].parts.push(t); m[k].added = Math.max(m[k].added, t.added || 0); });
    out.forEach(function (s) { s.parts.sort(function (a, b) { return (a.track || 999) - (b.track || 999) || (a.added || 0) - (b.added || 0); }); s.id = s.parts[0].id; var begun = s.parts.filter(function (t) { return at[t.id] && !at[t.id].done && at[t.id].t > 5; }).sort(function (a, b) { return at[b.id].w - at[a.id].w; })[0]; s.begun = !!begun; s.now = begun || s.parts.filter(function (t) { return !(at[t.id] && at[t.id].done); })[0] || s.parts[0]; s.last = begun ? at[begun.id].w : 0; var w = s.parts.filter(art)[0]; s.art = w ? art(w) : ""; });
    return out.sort(function (a, b) { return b.last - a.last || b.added - a.added; });
  }
  function ended(t, d) { return !!d && t > d - Math.min(d * .05, 400); }
  // where to go on in something told: a few seconds back, further after a longer break, so the thread is found again
  function resume(a, now) { if (!a || a.done || !(a.t > 5)) return 0; var gone = now - a.w; return Math.max(0, a.t - (gone > 86400 ? 20 : gone > 600 ? 10 : 3)); }
  function find(titles, q) { var w = q.toLowerCase().split(/\s+/).filter(Boolean); return titles.filter(function (t) { var s = [t.title, t.about, t.album, t.artist, t.genre, t.row, t.year].join(" ").toLowerCase(); return w.length && w.every(function (x) { return s.indexOf(x) >= 0; }); }); }
  // every song once before any comes back, and never the one just heard first
  function shuffle(list, first, rnd) { var a = list.filter(function (x) { return x !== first; }), i, j, x; rnd = rnd || Math.random; for (i = a.length - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); x = a[i]; a[i] = a[j]; a[j] = x; } return first ? [first].concat(a) : a; }
  function cues(vtt) {
    function s(x) { var p = x.split(":").map(Number); return p[0] * 3600 + p[1] * 60 + p[2]; }
    return String(vtt).split(/\n\n+/).map(function (b) { var r = b.split("\n"), m = /^(\d\d:\d\d:\d\d\.\d{3}) --> (\d\d:\d\d:\d\d\.\d{3})/.exec(r[0]); return m ? { a: s(m[1]), b: s(m[2]), text: r.slice(1).join("\n").trim().replace(/&lt;/g, "<").replace(/&amp;/g, "&") } : null; }).filter(Boolean);
  }
  function cueAt(list, t) { return list.filter(function (c) { return t >= c.a && t < c.b; }).map(function (c) { return c.text; }).join("\n"); }
  var OWN = { as: "অসমীয়া", bn: "বাংলা", gu: "ગુજરાતી", hi: "हिन्दी", kn: "ಕನ್ನಡ", ml: "മലയാളം", mr: "मराठी", ne: "नेपाली", or: "ଓଡ଼ିଆ", pa: "ਪੰਜਾਬੀ", ta: "தமிழ்", te: "తెలుగు", ur: "اردو", en: "English" };
  function language(code) { if (OWN[code]) return OWN[code]; try { return new Intl.DisplayNames([code], { type: "language" }).of(code) || code; } catch (e) { return code; } }
  function subFor(list, wish, device) { if (wish === "off") return ""; if (wish && list.indexOf(wish) >= 0) return wish; var d = String(device || "").split("-")[0]; return d && d !== "en" && list.indexOf(d) >= 0 ? d : ""; }
  return { clock: clock, long: long, size: size, url: url, versions: versions, choose: choose, lower: lower, rows: rows, albums: albums, art: art, wide: wide, find: find, shuffle: shuffle, cues: cues, cueAt: cueAt, screen: screen, small: small, photos: photos, day: day, months: months, sets: sets, shows: shows, ended: ended, resume: resume, language: language, subFor: subFor };
});
