// test253: the Command Center door wears the shared look (owner 2026-12-02, hub-revamp, slice 7 of 7).
// `node build.js` writes command/lux.css (the shared font-face plus shared/lux.css), the door links it
// before door.css, the page is lit with data-aura="calm" and its header carries the shared aura layer;
// door.css drops its own Instrument Serif face and body font-family, and the empty-list first step still works.
const fs=require('fs'),path=require('path'),{JSDOM}=require('jsdom');
let P=0,F=0,e=[];const ok=(n,c,d)=>{c?P++:(F++,e.push(n+(d!==undefined?" :: "+d:"")));};
const DIR=path.join(__dirname,'..','command');
const expectedRaw="/* Google Sans Flex, SIL Open Font License 1.1: guiding-map/fonts/GoogleSansFlex-OFL.txt */@font-face{font-family:'Google Sans Flex';font-style:normal;font-weight:100 1000;font-display:swap;src:url(data:font/woff2;base64,"+fs.readFileSync(path.join(__dirname,'..','fonts','GoogleSansFlex-Latin.woff2')).toString('base64')+") format('woff2')}\n"+fs.readFileSync(path.join(__dirname,'..','shared','lux.css'),'utf8');
const expected=expectedRaw.replace(/url\(data:font\/woff2;base64,[A-Za-z0-9+\/=]+\)/,'url("sans.woff2")');   // the door's CSP refuses data: fonts
let lux=null;try{lux=fs.readFileSync(path.join(DIR,'lux.css'),'utf8');}catch(err){}
ok("command/lux.css exists",lux!==null);
ok("command/lux.css is the shared font-face plus the shared look",lux===expected);
ok("command/lux.css carries the shared sans and aura",lux!==null&&/Google Sans Flex/.test(lux)&&/\.sx-aura-h/.test(lux)&&/--sx-sans/.test(lux));
const html=fs.readFileSync(path.join(DIR,'index.html'),'utf8');
const li=html.indexOf('<link rel="stylesheet" href="lux.css">'),di=html.indexOf('href="door.css"');
ok("the door links lux.css before door.css",li>-1&&di>-1&&li<di,li+" vs "+di);
const m=html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/);
const csp="default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; connect-src 'self' https: http://localhost:* http://127.0.0.1:* http://*.localhost:*; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'";
ok("the CSP is unchanged",!!m&&m[1]===csp,m?m[1]:"missing");
ok("no inline script",!/<script(?![^>]*\bsrc=)[^>]*>\s*\S/.test(html));
ok("no inline style element or attribute",!/<style[\s>]/.test(html)&&!/\sstyle=/.test(html));
ok("the door is lit (data-aura on <html>)",/<html[^>]*\sdata-aura="calm"/.test(html));
const header=html.match(/<header[^>]*>[\s\S]*?<\/header>/);
const h=header?header[0]:"";
ok("the header carries the shared aura layer",/class="sx-aura-h"/.test(h));
const ai=h.indexOf('class="sx-aura-h"'),aura=ai>-1?h.slice(ai,h.indexOf("</div>",ai)):"";
ok("the aura layer holds five layers",(aura.match(/<i /g)||[]).length===5,(aura.match(/<i /g)||[]).length);
const css=fs.readFileSync(path.join(DIR,'door.css'),'utf8');
ok("door.css no longer ships its own font-face",!/@font-face/.test(css)&&!/Instrument Serif/.test(css));
const body=css.match(/body\{[^}]*\}/);
ok("the body rule no longer sets a font-family",!!body&&!/font-family/.test(body[0])&&!/-apple-system/.test(body[0]),body?body[0].trim():"body rule not found");
ok("headings use the shared sans",/var\(--sx-sans\)/.test(css));
const hdr=css.match(/header\{[^}]*\}/);
ok("the header is a positioned aura host",!!hdr&&/position:\s*relative/.test(hdr[0])&&/overflow:\s*hidden/.test(hdr[0])&&/isolation:\s*isolate/.test(hdr[0]),hdr?hdr[0].trim():"header rule not found");
const dom=new JSDOM(html.replace(/<script src="[^"]*"><\/script>/g,""),{runScripts:"dangerously",pretendToBeVisual:true,url:"https://hub.securax.localhost/command/"});
const w=dom.window;
w.eval(fs.readFileSync(path.join(DIR,'door-logic.js'),'utf8'));
w.eval(fs.readFileSync(path.join(DIR,'door.js'),'utf8'));
setTimeout(()=>{
  const d=w.document,status=d.getElementById("status");
  ok("the empty door asks for the first machine",/Add your first machine/.test(status.textContent),status.textContent);
  const go=[...status.querySelectorAll("button")].find(b=>/Add a machine/i.test(b.textContent));
  ok("the first step is one button",!!go,status.innerHTML);
  const machines=d.getElementById("machines");
  ok("the machines fold starts closed",!!machines&&!machines.open);
  if(go)go.dispatchEvent(new w.MouseEvent("click",{bubbles:true}));
  ok("the button opens the machines fold",!!machines&&machines.open===true);
  // the door's CSP allows fonts only from itself: the face points at the shipped file, never a data: URI (review fix)
  const woff=fs.readFileSync(path.join(DIR,'sans.woff2'));
  ok("the door's font face points at sans.woff2, not a data: URI",/url\("sans\.woff2"\)/.test(lux)&&!/url\(data:font/.test(lux));
  ok("sans.woff2 is a real WOFF2 file",woff.slice(0,4).toString()==="wOF2"&&woff.length>10000);
  dom.window.close();
  console.log(`test253 Command Center door shared look: ${P} passed, ${F} failed`);
  if(F){console.log(e.join("\n"));process.exit(1);}
  process.exit(0);
},150);
