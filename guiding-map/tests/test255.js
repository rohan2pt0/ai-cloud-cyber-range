// test255: the Command Center on a static host (owner 2026-12-03, phone-first, slice 1 of 3).
// The site publishes the REAL hub.html, but GitHub Pages has no SecuRAX machine behind it: the /_up/ probes 404 there.
// Rather than three dead doors and a terminal command nobody can run, the page tells the truth -- what opens without a
// laptop is here, Chat and the full health check are named and told what they need (never a dead link), and no ./securax
// command is shown. Real page, fake host (someone.github.io), fake data: no network, no node.
const fs=require('fs'),{JSDOM}=require('jsdom');
let P=0,F=0,e=[];const ok=(n,c,d)=>{c?P++:(F++,e.push(n+(d!==undefined?" :: "+d:"")));};
function boot(){
  return new JSDOM(fs.readFileSync('hub.html','utf8'),{runScripts:"dangerously",pretendToBeVisual:true,url:"https://someone.github.io/repo/app/hub.html",
    beforeParse(w){ w.eval(fs.readFileSync("features.js","utf8"));
      // A plain static host: the /_up/ status probes and the node portal both answer 404 -- no machine is behind this address.
      w.fetch=(u)=>{ return Promise.resolve({ok:false,status:404,json:()=>Promise.resolve({})}); }; }});
}
const dom=boot();
setTimeout(()=>{
  const d=dom.window.document;
  const cards=[...d.querySelectorAll("#apps a.card")];
  const doors=cards.map(a=>a.getAttribute("href"));
  const needs=[...d.querySelectorAll("#apps .card")].filter(c=>c.tagName!=="A");
  const cardTxt=c=>(c.querySelector(".t")?c.querySelector(".t").textContent.trim():"");
  // 1. The top card tells the truth: what opens without a laptop is here.
  const top=d.getElementById("postureText").textContent+" "+d.getElementById("postureSub").textContent;
  ok("the top card says what opens without a laptop", /without a laptop/i.test(top), top.trim());
  // 2. Six doors open (the daily security cockpit snapshot joined 2026-12-03), shipped as relative links so they follow the site to any host.
  ok("ten doors open with no machine", cards.length===10, doors.join(" "));
  ok("the doors are Life OS, the security cockpit, the rules as code, the estate map, the controls, the cyber range results, Vantage, Docs and your machines",
    doors.join(",")==="index.html,../portal/cockpit.html,../portal/index.html,../portal/estate-map.html,../docs/securax/138-ARCHITECTURE-MAP/,../portal/navigator.html,../assurance/,../vantage/index.html,../docs/,../command/", doors.join(" "));
  ok("every door link is relative, never root-absolute", doors.every(h=>h && !h.startsWith("/")), doors.join(" "));
  // 3. Chat and the full health check stay named, are told what they need, and are never a dead link.
  const names=needs.map(cardTxt).join(" | ");
  ok("Chat and the health check stay listed", /Chat/.test(names) && /Health at a glance/.test(names), names);
  ok("each needs a machine and is marked so", needs.length===2 && needs.every(c=>/Needs your laptop or a VPS/.test(c.textContent)),
    needs.map(c=>c.textContent).join(" || "));
  ok("neither is a link (no dead end on a static host)", needs.every(c=>c.tagName==="DIV"), needs.map(c=>c.tagName).join(","));
  // 4. No terminal command is shown, because none can run from here (visible text only: the inline script's own source is not a word a person reads).
  const visible=d.body.cloneNode(true); visible.querySelectorAll("script,style").forEach(n=>n.remove());
  ok("no ./securax command is visible anywhere on the page", visible.textContent.indexOf("./securax")<0,
    (visible.textContent.match(/[^\s]*securax[^\s]*/g)||[]).slice(0,3).join(" "));
  ok("the node-only More fold is gone", !d.getElementById("more"));
  console.log(`test255 Command Center on a static host: ${P} passed, ${F} failed`); if(F){console.log(e.join("\n"));process.exit(1);} process.exit(0);
},900);
