// test249: the Command Center's first screen is one calm look in plain words (owner 2026-12-02, hub-revamp, slice 3 of 6):
// no serif headings (the shared sans only), the health door is named "Health at a glance", zero answering apps says
// "Nothing is running yet.", and the six folds below the doors sit under one closed "More (6)".
const fs=require('fs'),{JSDOM}=require('jsdom');
let P=0,F=0,e=[];const ok=(n,c,d)=>{c?P++:(F++,e.push(n+(d?" :: "+d:"")));};
function boot(files){
  return new JSDOM(fs.readFileSync('hub.html','utf8'),{runScripts:"dangerously",pretendToBeVisual:true,url:"https://hub.securax.localhost/hub.html",
    beforeParse(w){ w.eval(fs.readFileSync("features.js","utf8")); w.fetch=(u)=>{ const s=String(u);
      const k=Object.keys(files).find(f=>s.endsWith(f));
      if(k) return Promise.resolve({ok:true,status:200,json:()=>Promise.resolve(files[k])});
      if(/\/_up\//.test(s)) return Promise.resolve({ok:false,status:500,json:()=>Promise.resolve({})});
      return Promise.resolve({ok:false,status:500,json:()=>Promise.resolve({})}); }; }});
}
const html=fs.readFileSync('hub.html','utf8');
const a=boot({});
setTimeout(()=>{
  const d=a.window.document;
  // 1. No serif headings: the shared sans only.
  ok("hub.html uses no Instrument Serif face", html.indexOf("Instrument Serif")<0);
  // 2. The health door is named in plain words.
  const apps=[...d.querySelectorAll("#apps a.card")];
  ok("the health door reads 'Health at a glance'",
    apps.some(c=>/Health at a glance/.test(c.textContent)) && !apps.some(c=>/\bCockpit\b/.test(c.querySelector(".t").textContent)),
    apps.map(c=>c.querySelector(".t").textContent).join(" | "));
  // 3. Zero answering apps is said plainly.
  ok("with no app up the sub-line says 'Nothing is running yet.'",
    d.getElementById("postureSub").textContent==="Nothing is running yet.", d.getElementById("postureSub").textContent);
  // 4. The six folds sit under one "More (6)".
  const more=d.getElementById("more");
  ok("the six folds are inside one details", more && more.querySelectorAll("details.fold").length===6,
    more?more.querySelectorAll("details.fold").length:0);
  ok("its summary reads 'More (6)' and it is closed",
    more && !more.open && /More \(6\)/.test(more.querySelector("summary").textContent),
    more&&more.querySelector("summary").textContent);
  ok("the health, add-ons and explore folds are inside it",
    more && ["healthBox","addons","everything"].every(id=>more.contains(d.getElementById(id))));
  console.log(`test249 Command Center calm first look: ${P} passed, ${F} failed`); if(F){console.log(e.join("\n"));process.exit(1);} process.exit(0);
},900);
