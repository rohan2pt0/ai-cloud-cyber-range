// test_fast_draw (2026-12-25, "lagging while starting"): the glossary marks its words after every draw. It used to walk the whole page once
// for each of its words (0.6 s at start on a slow phone); now only for a word that is on the page. Speed is held by counting walks, not time.
const fs = require("fs"), path = require("path"), { JSDOM, VirtualConsole } = require("jsdom");
let P = 0, F = 0; const ok = (n, c, d) => { if (c) P++; else { F++; console.log("FAIL " + n + (d !== undefined ? " :: " + d : "")); } };
const src = fs.readFileSync(path.join(__dirname, "..", "ops.js"), "utf8"), a = src.indexOf("  function escRx(s)"), b = src.indexOf("\n  }\n", src.indexOf("function gmAnnotate(root)")) + 5;
const w = new JSDOM('<body><div id="r"><p>Your SIP runs monthly. A sip of tea.</p><button>SIP</button><p>Nothing here.</p></div></body>', { runScripts: "outside-only", virtualConsole: new VirtualConsole() }).window;
w.eval('var GLOSSARY = [{ k: ["sip"], t: "SIP" }].concat(Array.from({ length: 80 }, function (_, i) { return { k: ["absentword" + i], t: "x" }; }));\n' + src.slice(a, b) + "\nwindow.annotate = gmAnnotate;");
let walks = 0; const make = w.document.createTreeWalker.bind(w.document); w.document.createTreeWalker = (...x) => { walks++; return make(...x); };
const r = w.document.getElementById("r"), before = r.textContent; w.annotate(r);
ok("only a word that is on the page costs a walk", walks === 1, walks);
ok("the first use is marked, once", r.querySelectorAll(".gm-term").length === 1 && /^SIP/.test(r.querySelector(".gm-term").textContent) && !!r.querySelector("p .gm-term"));
ok("a word inside a button is left alone", !r.querySelector("button .gm-term"));
ok("the words on the page are unchanged", r.textContent.startsWith("Your SIP") && r.textContent.length >= before.length);
// A term that is also an everyday word is marked only in capitals, and a quotation is left whole ("fire?" sat in a thought, 32x22, 2026-12-27).
const v = new JSDOM('<body><div id="r"><figure class="gm-thought"><p>What is FIRE without wood? Take a SIP.</p></figure><p>Do your anchors still fire?</p><p id="big">Your FIRE number.</p></div></body>', { runScripts: "outside-only", virtualConsole: new VirtualConsole() }).window;
v.eval('var GLOSSARY = [{ k: ["fire"], caps: 1, t: "FIRE" }, { k: ["sip"], t: "SIP" }];\n' + src.slice(a, b) + "\nwindow.annotate = gmAnnotate;"); v.annotate(v.document.getElementById("r"));
ok("FIRE in capitals is marked; a fire is not; a quotation is left whole", v.document.querySelectorAll(".gm-term").length === 1 && !!v.document.querySelector("#big .gm-term"), v.document.body.innerHTML);
ok("the everyday words in the real list are marked caps", ["fire", "pan", "opt"].every((i) => src.includes('{ id: "' + i + '", caps: 1,')));
console.log("test_fast_draw: " + P + " passed, " + F + " failed"); process.exit(F ? 1 : 0);
