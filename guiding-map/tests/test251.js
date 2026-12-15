// test251: the Command Center's four live tiles at a glance (owner 2026-12-02, hub-revamp, slice 5 of 6).
// Under the top card a row of four tiles reads the estate from data the page already loads: Health
// (fine / to watch / need you, or "No check yet"), Apps ("n of 3", or what to do), Setup ("done of total",
// or "Done") and New (features added in the last 30 days). Each is one tap to its place and at least 44px
// tall; an empty tile says what to do, never a bare 0. Fake data only.
const fs=require('fs'),{JSDOM}=require('jsdom');
let P=0,F=0,e=[];const ok=(n,c,d)=>{c?P++:(F++,e.push(n+(d!==undefined?" :: "+d:"")));};
const now=Math.floor(Date.now()/1000);
const M=(id,status)=>({id,label:"Fake "+id,value:"v-"+id,status,action:"Fix "+id,cmd:"./securax "+id});
function boot(files,up){
  return new JSDOM(fs.readFileSync('hub.html','utf8'),{runScripts:"dangerously",pretendToBeVisual:true,url:"https://hub.securax.localhost/hub.html",
    beforeParse(w){ w.eval(fs.readFileSync("features.js","utf8")); w.fetch=(u)=>{ const s=String(u);
      const k=Object.keys(files).find(f=>s.endsWith(f));
      if(k) return Promise.resolve({ok:true,status:200,json:()=>Promise.resolve(files[k])});
      if(up) return Promise.resolve({ok:true,status:200,json:()=>Promise.resolve({})});
      return Promise.resolve({ok:false,status:500,json:()=>Promise.resolve({})}); }; }});
}
const html=fs.readFileSync('hub.html','utf8');
const style=html.slice(html.indexOf("<style>"),html.indexOf("</style>"));
const body=html.slice(html.indexOf("<body>"),html.indexOf("</body>"));
const tiles=(d)=>[...d.window.document.querySelectorAll("#tiles > a, #tiles > button")];
const byLabel=(d,name)=>tiles(d).find(t=>{const l=t.querySelector(".tt"); return l && new RegExp("^\\s*"+name+"\\s*$","i").test(l.textContent);});
const val=(t)=>t&&t.querySelector(".tv")?t.querySelector(".tv").textContent:"";
const a=boot({},true),
      c=boot({"cockpit.json":{ts:now,metrics:[M("a","green"),M("b","green"),M("cc","green"),M("d","amber")]},"setup.json":{done:2,total:5,next:"x"}},true),
      done=boot({"setup.json":{done:5,total:5,next:""}},true),
      empty=boot({},false);
setTimeout(()=>{
  const d=a.window.document;
  // 1. A row of four finger-tall tiles, right under the top card.
  ok("the tiles row sits under the top card, before what needs you",
    body.indexOf('id="tiles"')>body.indexOf('class="posture"') && body.indexOf('id="tiles"')<body.indexOf('id="needs"'));
  ok("there are exactly four tiles", tiles(a).length===4, tiles(a).length);
  ok("each tile is a link or a button", tiles(a).length>0 && tiles(a).every(t=>/^(A|BUTTON)$/.test(t.tagName)), tiles(a).map(t=>t.tagName).join(","));
  const tb=style.slice(style.indexOf(".tile{")); const rule=tb.slice(0,tb.indexOf("}"));
  ok("each tile is at least a finger tall (min-height 44px)", /min-height:\s*44px/.test(rule), rule.trim());
  // 2. Health: no check yet links to the top card; a check sums fine / to watch.
  const h0=byLabel(a,"Health");
  ok("with no check the Health tile reads 'No check yet'", val(h0)==="No check yet", val(h0));
  ok("and it links to the top card", h0 && h0.getAttribute("href")==="#top", h0&&h0.getAttribute("href"));
  const hc=byLabel(c,"Health");
  ok("with a check the Health tile sums the estate", val(hc)==="3 fine · 1 to watch", val(hc));
  // 3. Apps: n of 3; nothing up says what to do, never a bare 0.
  const ap=byLabel(a,"Apps");
  ok("the Apps tile counts the three doors", /^\d+ of 3$/.test(val(ap)), val(ap));
  const ape=byLabel(empty,"Apps");
  ok("with nothing up the Apps tile says what to do, never '0 of 3'", val(ape)!=="0 of 3" && /start/i.test(val(ape)), val(ape));
  // 4. Setup: done of total, or Done.
  const s2=byLabel(c,"Setup");
  ok("the Setup tile reads done of total", val(s2)==="2 of 5", val(s2));
  const sd=byLabel(done,"Setup");
  ok("a finished setup reads 'Done'", val(sd)==="Done", val(sd));
  // 5. New: the count from window.SECURAX_FEATURES via isNew.
  const feats=(a.window.SECURAX_FEATURES||{}).features||[];
  const nNew=feats.filter(f=>{const t=Date.parse(f.added||"");return !isNaN(t)&&(Date.now()-t)<30*864e5&&t<=Date.now()+864e5;}).length;
  const nw=byLabel(a,"New");
  ok("the New tile shows the count of features added in 30 days", (nNew>0? val(nw)===nNew+" new" : val(nw)==="See the library"), val(nw)+" (expected "+nNew+")");
  console.log(`test251 Command Center live tiles: ${P} passed, ${F} failed`); if(F){console.log(e.join("\n"));process.exit(1);} process.exit(0);
},900);
