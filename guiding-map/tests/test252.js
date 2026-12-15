// test252: the Command Center's "New in the estate" links are finger-sized chips (owner 2026-12-02, hub-revamp, slice 6 of 6).
// Every link a finger can hit must be at least 44px tall. The fresh-feature links under "New in the estate" were plain
// inline anchors, a device sweep found them 18-39px on phones, iPads and laptops. Now each is a chip that reuses the
// tile radius and --line token, sits inline-flex and centred, and the row wraps so nothing scrolls sideways. Fake data only.
const fs=require('fs'),{JSDOM}=require('jsdom');
let P=0,F=0,e=[];const ok=(n,c,d)=>{c?P++:(F++,e.push(n+(d!==undefined?" :: "+d:"")));};
const iso=(daysAgo)=>new Date(Date.now()-daysAgo*864e5).toISOString().slice(0,10);
const FEATURES={groups:[],features:[
  {id:"fake-one",group:"",icon:"star",name:"Fake feature one",what:"w",outcome:"o",shows:"s",light:"green",added:iso(2),guide:"#",cmd:"./securax one"},
  {id:"fake-two",group:"",icon:"star",name:"Fake feature two",what:"w",outcome:"o",shows:"s",light:"green",added:iso(10),guide:"#",cmd:"./securax two"}
]};
function boot(){
  return new JSDOM(fs.readFileSync('hub.html','utf8'),{runScripts:"dangerously",pretendToBeVisual:true,url:"https://hub.securax.localhost/hub.html",
    beforeParse(w){ w.SECURAX_FEATURES=FEATURES; w.fetch=()=>Promise.resolve({ok:false,status:500,json:()=>Promise.resolve({})}); }});
}
const html=fs.readFileSync('hub.html','utf8');
const style=html.slice(html.indexOf("<style>"),html.indexOf("</style>"));
setTimeout(()=>{
  const d=boot().window.document;
  const wn=d.getElementById("whatsnew");
  ok("the 'New in the estate' line is shown", wn && !wn.hidden, wn?String(wn.hidden):"missing");
  ok("the words 'New in the estate' stay", /New in the estate/.test(wn?wn.textContent:""), wn?wn.textContent:"");
  const links=wn?[...wn.querySelectorAll("a")]:[];
  ok("both fresh features are listed as links", links.length===2, links.length);
  ok("every whatsnew link carries the chip class", links.length>0 && links.every(a=>a.classList.contains("wn-chip")), links.map(a=>a.className).join(","));
  const idx=style.indexOf(".wn-chip{");
  ok("a .wn-chip rule exists in hub.html", idx>-1);
  const rule=idx>-1?style.slice(idx,style.indexOf("}",idx)):"";
  ok("the chip is a finger tall (min-height 44px)", /min-height:\s*44px/.test(rule), rule.trim());
  ok("the chip is inline-flex and centres its label", /display:\s*inline-flex/.test(rule)&&/align-items:\s*center/.test(rule), rule.trim());
  const widx=style.indexOf("#whatsnew{");
  const wrule=widx>-1?style.slice(widx,style.indexOf("}",widx)):"";
  ok("the chip row wraps so nothing scrolls sideways", /flex-wrap:\s*wrap/.test(wrule), wrule.trim());
  console.log(`test252 Command Center whatsnew chips: ${P} passed, ${F} failed`); if(F){console.log(e.join("\n"));process.exit(1);} process.exit(0);
},900);
