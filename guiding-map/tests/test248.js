// test248: the Command Center's top card is never a dead end and never shows a terminal command first
// (owner 2026-12-02, hub-revamp, slice 2 of 6). With no check yet the hero is "Let's check your setup",
// the sub-line says how many apps answer, and the one next step folds its command under "Show the command";
// no raw ./securax text is on the card until that fold is opened. Red and all-clear are unchanged.
const fs=require('fs'),{JSDOM}=require('jsdom');
let P=0,F=0,e=[];const ok=(n,c,d)=>{c?P++:(F++,e.push(n+(d?" :: "+d:"")));};
const now=Math.floor(Date.now()/1000);
const M=(id,status,imp,urgent)=>({id,label:"Fake "+id,value:"v-"+id,status,importance:imp,urgent:!!urgent,action:"Fix "+id,cmd:"./securax "+id,why:"because "+id});
function boot(files){
  return new JSDOM(fs.readFileSync('hub.html','utf8'),{runScripts:"dangerously",pretendToBeVisual:true,url:"https://hub.securax.localhost/hub.html",
    beforeParse(w){ w.eval(fs.readFileSync("features.js","utf8")); w.fetch=(u)=>{ const k=Object.keys(files).find(f=>String(u).endsWith(f));
      if(k) return Promise.resolve({ok:true,status:200,json:()=>Promise.resolve(files[k])});
      if(/\/_up\//.test(String(u))) return Promise.resolve({ok:true,status:200,json:()=>Promise.resolve({})});
      return Promise.resolve({ok:false,status:404,json:()=>Promise.resolve({})}); }; }});
}
const T=(d)=>d.window.document.getElementById("postureText").textContent;
const S=(d)=>d.window.document.getElementById("postureSub").textContent;
const items=(d)=>[...d.window.document.querySelectorAll("#needs li.need")];
// Text a person actually sees: a closed <details> hides its contents.
function vis(root){
  const x=root.cloneNode(true);
  x.querySelectorAll("details:not([open])").forEach(det=>{ while(det.firstChild) det.removeChild(det.firstChild); });
  return x.textContent;
}
const fold=(d)=>d.window.document.querySelector("#needs details.cmd");
const a=boot({}), b=boot({"cockpit.json":{ts:now,metrics:[M("disk","amber",3,true),M("backup","red",5),M("tls","red",2),M("x","red",4),M("y","red",1),M("ok","green",3)]}}),
      c=boot({"cockpit.json":{ts:now,metrics:[M("ok","green",3),M("ok2","green",2)]}}), s=boot({"cockpit.json":{ts:now-5*86400,metrics:[M("ok","green",3)]}});
setTimeout(()=>{
  const d=a.window.document;
  // 1. No check yet: one plain promise, no "Status unknown" dead end.
  ok("with no check the hero says it will set up, not 'Status unknown'", T(a)==="Let's check your setup", T(a));
  ok("the sub-line names how many apps answer", /2 apps are answering/.test(S(a)), S(a));
  // 2. The one next step, with its command folded away (never a terminal command first).
  const ib=items(a);
  ok("no check offers exactly one next step", ib.length===1, ib.length);
  ok("the next step is a plain health check", ib[0] && ib[0].querySelector(".nt").textContent==="Run a health check", ib[0]&&ib[0].querySelector(".nt").textContent);
  ok("the action button reads in plain words, not the command", ib[0] && /copy the command/i.test(ib[0].querySelector("button.primary").textContent), ib[0]&&ib[0].querySelector("button.primary").textContent);
  const f=fold(a);
  ok("the command sits under a closed 'Show the command' fold", f && !f.open && /show the command/i.test(f.querySelector("summary").textContent), f&&f.textContent);
  ok("no ./securax is visible on the top card until the fold is opened", (vis(d.querySelector(".posture"))+" "+vis(d.getElementById("needs"))).indexOf("./securax")<0, vis(d.getElementById("needs")));
  if(f){ f.open=true; ok("opening the fold shows the command", /\.\/securax cockpit/.test(vis(d.getElementById("needs"))), vis(d.getElementById("needs"))); f.open=false; }
  // 3. Stale: still one card, plain words, same fold.
  const ds=s.window.document, fs2=fold(s);
  ok("a stale check says 'Last check over a day ago'", /Last check over a day ago/.test(S(s)), S(s));
  ok("the stale card carries the same command fold", fs2 && !fs2.open && items(s).length===1 && /Run a health check/.test(items(s)[0].querySelector(".nt").textContent), items(s).map(x=>x.textContent).join(" "));
  ok("stale shows no raw ./securax until opened", (vis(ds.querySelector(".posture"))+" "+vis(ds.getElementById("needs"))).indexOf("./securax")<0, vis(ds.getElementById("needs")));
  // 4. Red and all-clear are unchanged.
  ok("red still leads with '4 things need you'", T(b)==="4 things need you", T(b));
  const ibb=items(b);
  ok("red still shows one open action with a primary button", ibb.length===1 && ibb[0].querySelector("button.primary"), ibb.length);
  const later=b.window.document.querySelector("#needs li.later details");
  ok("the rest are still folded under 'Later (4)', closed", later && !later.open && /Later \(4\)/.test(later.querySelector("summary").textContent), later&&later.textContent);
  ok("all clear is unchanged", T(c)==="All clear" && items(c).length===0, T(c));
  console.log(`test248 Command Center top card: ${P} passed, ${F} failed`); if(F){console.log(e.join("\n"));process.exit(1);} process.exit(0);
},900);
