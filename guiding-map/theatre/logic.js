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
  return { clock: clock, long: long, size: size, url: url, versions: versions, choose: choose, lower: lower, rows: rows, albums: albums, art: art, wide: wide, find: find, shuffle: shuffle, cues: cues, cueAt: cueAt, language: language, subFor: subFor };
});
