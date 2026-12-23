// test369: one-door approvals in the Command Center (doc 105 G3, doc 124).
// A waiting tool call shows one at a time with what it will do and two buttons; Approve once and Refuse call the gateway.
const fs=require('fs'),{JSDOM}=require('jsdom');
let P=0,F=0,e=[];const ok=(n,c,d)=>{c?P++:(F++,e.push(n+(d!==undefined?" :: "+d:"")));};
let pending=[
  {id:"ap_demoA",tool:"wire_transfer",args_preview:'{"to":"ACME","amt":100}'},
  {id:"ap_demoB",tool:"send_email",args_preview:'{"to":"someone"}'}
];
const calls=[];
function reply(body,status){ status=status||200; return Promise.resolve({ok:status<400,status:status,json:()=>Promise.resolve(body)}); }
const dom=new JSDOM(fs.readFileSync('hub.html','utf8'),{runScripts:"dangerously",pretendToBeVisual:true,url:"http://localhost:8088/hub.html",
  beforeParse(w){
    w.eval(fs.readFileSync("features.js","utf8"));
    w.fetch=function(u,opts){
      const url=String(u), method=(opts&&opts.method)||"GET";
      calls.push(method+" "+url);
      if(url.endsWith("/v1/approvals")) return reply({pending});
      const m=url.match(/\/v1\/approvals\/([^/]+)\/(approve|refuse)$/);
      if(m){ pending=pending.filter(p=>p.id!==decodeURIComponent(m[1])); return reply(m[2]==="approve"?{approved:{id:m[1]}}:{refused:{id:m[1]}}); }
      if(url.indexOf("/_up/")>=0) return reply({ok:true});
      if(url.endsWith("/healthz")) return reply({status:"ok",mode:"enforcing"});
      if(url.endsWith("/v1/models")) return reply({data:[]});
      if(url.endsWith("/version")) return reply({build:"test"});
      return reply({});
    };
  }});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  await wait(200);
  const d=dom.window.document, box=d.getElementById("approvalsBox");
  ok("a waiting call is shown on the Command Center", box && !box.hidden, box?box.hidden:"missing");
  ok("the heading is plain and calm", /Waiting for your yes/.test(box.textContent), box.textContent.trim().slice(0,80));
  ok("the first call names its tool and arguments", /wire_transfer/.test(box.textContent) && /ACME/.test(box.textContent), box.textContent.trim());
  ok("two buttons, Approve once and Refuse", !!d.getElementById("apApprove") && !!d.getElementById("apRefuse")
    && d.getElementById("apApprove").textContent==="Approve once" && d.getElementById("apRefuse").textContent==="Refuse");
  ok("only one waiting call is shown at a time", !/send_email/.test(box.textContent) && /1 more waiting/.test(box.textContent), box.textContent.trim());
  d.getElementById("apApprove").click();
  await wait(80);
  ok("Approve once posts to the approve endpoint for that id", calls.some(c=>c==="POST http://localhost:8080/v1/approvals/ap_demoA/approve"), calls.join(" | "));
  ok("the next waiting call appears after the first is answered", !box.hidden && /send_email/.test(box.textContent), box.textContent.trim());
  d.getElementById("apRefuse").click();
  await wait(80);
  ok("Refuse posts to the refuse endpoint for that id", calls.some(c=>c==="POST http://localhost:8080/v1/approvals/ap_demoB/refuse"), calls.join(" | "));
  ok("no waiting calls hides the box again", box.hidden, box.hidden);
  console.log(`test369 Command Center approvals: ${P} passed, ${F} failed`); if(F){console.log(e.join("\n"));process.exit(1);} process.exit(0);
})();
