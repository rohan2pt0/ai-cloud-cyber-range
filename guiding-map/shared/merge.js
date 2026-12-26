/* SecuRAX shared merge (owner 2026-12-26). Two devices changed the same record while apart. "The newest wins" throws one person's work away; this keeps
   both. It is the three-way merge of version control, on data: each side is compared with the last copy both had (base).
     changed on one side only   → that side
     a field, day or item added → kept, from either side
     taken away on one side     → stays away, unless the other side changed it since: work is never lost to a deletion
     the same single value changed on both → the newer
   Pure: no clock, no storage; the same three copies always give the same answer. Held by tests/test_merge.js and tests/test_two_devices.js. */
(function () {
  "use strict";
  if (typeof window === "undefined" || window.SXMerge) return;
  var own = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k); }, s = JSON.stringify, same = function (a, b) { return a === b || s(a) === s(b); };
  var isObj = function (x) { return x !== null && typeof x === "object" && !Array.isArray(x); };
  function three(base, mine, theirs, newer) {
    if (same(mine, theirs)) return mine; if (same(base, mine)) return theirs; if (same(base, theirs)) return mine;
    if (isObj(mine) && isObj(theirs)) {
      var b = isObj(base) ? base : {}, out = {};
      Object.keys(mine).concat(Object.keys(theirs).filter(function (k) { return !own(mine, k); })).forEach(function (k) {
        if (k === "__proto__") return; var m = own(mine, k), t = own(theirs, k), inB = own(b, k);
        if (m && t) out[k] = three(inB ? b[k] : undefined, mine[k], theirs[k], newer);
        else if (m) { if (!inB || !same(b[k], mine[k])) out[k] = mine[k]; } else if (!inB || !same(b[k], theirs[k])) out[k] = theirs[k];
      }); return out;
    }
    if (Array.isArray(mine) && Array.isArray(theirs)) return list(Array.isArray(base) ? base : [], mine, theirs, newer);
    return newer === "theirs" ? theirs : mine;
  }
  function list(base, mine, theirs, newer) {
    var all = base.concat(mine, theirs), ids = all.length && all.every(function (x) { return isObj(x) && x.id !== undefined && x.id !== null; }), words = all.every(function (x) { return typeof x === "string"; }), objs = all.every(isObj);
    var key = ids ? function (x) { return s(x.id); } : words || objs ? s : null, index = function (a) { var m = {}, twice = false; a.forEach(function (x) { var k = key(x); if (own(m, k)) twice = true; m[k] = x; }); return twice ? null : m; };
    var B = key && index(base), M = key && index(mine), T = key && index(theirs);
    if (!B || !M || !T) {   // places matter here (scores, a pair, a series), so go place by place, or take the newer list whole
      if (mine.length === theirs.length && base.length === mine.length) return mine.map(function (x, i) { return three(base[i], x, theirs[i], newer); }); return newer === "theirs" ? theirs : mine;
    }
    var out = [], put = function (k) { var m = own(M, k), t = own(T, k), b = own(B, k); if (m && t) out.push(three(b ? B[k] : undefined, M[k], T[k], newer)); else if (m) { if (!b || !same(B[k], M[k])) out.push(M[k]); } else if (!b || !same(B[k], T[k])) out.push(T[k]); };
    mine.forEach(function (x) { put(key(x)); }); theirs.forEach(function (x) { if (!own(M, key(x))) put(key(x)); }); return out;
  }
  window.SXMerge = { three: three,
    // The stored text of a record on each side; null when it is not a record that can be merged (then the newer one is taken, as before).
    text: function (base, mine, theirs, newer) { try { var m = JSON.parse(mine), t = JSON.parse(theirs); if (m === null || t === null || typeof m !== "object" || typeof t !== "object" || Array.isArray(m) !== Array.isArray(t)) return null; var b; try { b = JSON.parse(base); } catch (e) {} return s(three(b, m, t, newer)); } catch (e) { return null; } } };
})();
