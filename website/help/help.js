/* The help pages' engine: one small file for every page. A page's words, dates and letters are data (page.js), so an editor or
   a lawyer changes the text without touching this. What a person types is never stored and never sent. */
(()=>{const H=window.HELP,W=H.W,SRC=H.SRC;
const $=i=>document.getElementById(i),el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e},pad=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
let w=W.en,L='en',kind=0,tab=0;const V=Object.fromEntries(Object.keys(H.fields).map(k=>[k,'']));
$('start').value=iso(new Date());
const base=()=>{const[a,b,c]=($('start').value||iso(new Date())).split('-').map(Number);return new Date(a,b-1,c)},plus=n=>{const d=base();d.setDate(d.getDate()+n);return d},say=(d,l)=>d.toLocaleDateString((l||L)+'-IN',{day:'numeric',month:'long',year:'numeric'});
const v=(k,h)=>V[k].trim()||'['+h+']',day=k=>{if(!V[k])return'[date]';const[a,b,c]=V[k].split('-').map(Number);return say(new Date(a,b-1,c),'en')};
const text=()=>H.letters({v,V,day,say,base,plus,kind,iso})[tab];
function draw(){document.documentElement.lang=L;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=w[e.dataset.t]);document.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===L));
$('kinds').replaceChildren(...w.k.map(([a,b],i)=>{const c=el('button',a);c.append(el('small',b));c.setAttribute('aria-pressed',i===kind);c.onclick=()=>{kind=i;draw()};return c}));$('kindsay').textContent=w.k[kind][2];$('warn').textContent=w.warn;
$('days').replaceChildren(...w.d.filter((d,i)=>!H.hide(kind,i)).map(([n,h,t])=>{const o=el('div',null,'day'),l=el('div'),r=el('div'),m=el('time',(n?w.upto+' ':'')+say(plus(n)));m.dateTime=iso(plus(n));l.append(el('b',n,'n'));r.append(el('h3',h),el('p',t),m);o.append(l,r);return o}));
document.querySelectorAll('#form label span').forEach(s=>s.textContent=w.f[s.dataset.f]);
$('tabs').replaceChildren(...w.tabs.map((a,i)=>{const b=el('button',a);b.setAttribute('aria-pressed',i===tab);b.onclick=()=>{tab=i;draw()};return b}));$('to').textContent=w.to[tab];$('letter').textContent=text();
$('proofs').replaceChildren(...w.p.map(([a,b])=>{const d=el('div');d.append(el('h3',a),el('p',b));return d}));for(const[i,k]of[['donts','n'],['nexts','x']])$(i).replaceChildren(...w[k].map(a=>el('li',a)));
$('phones').replaceChildren(...w.ph.map(([a,b])=>{const d=el('a');d.href='tel:'+a;d.append(el('b',a),el('span',b));return d}));$('srcs').replaceChildren(...SRC.map(([a,u])=>{const l=el('li'),k=el('a',a);k.href=u;l.append(k);return l}))}
$('form').append(...Object.keys(V).map(k=>{const l=el('label'),s=el('span'),i=el('input');s.dataset.f=k;i.id='f-'+k;const T=H.fields[k];i.type=T==='date'?'date':'text';i.autocomplete='off';if(T==='last4'){i.maxLength=4;i.inputMode='numeric'}if(T==='money')i.inputMode='decimal';i.oninput=()=>{V[k]=i.value;$('letter').textContent=text()};l.append(s,i);return l}));
$('start').onchange=draw;document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{L=b.dataset.l;w=W[L];draw()});
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(text());$('copy').textContent=w.copied}catch{const r=document.createRange();r.selectNodeContents($('letter'));getSelection().removeAllRanges();getSelection().addRange(r)}setTimeout(()=>$('copy').textContent=w.copy,1600)};
const n=(navigator.language||'en').slice(0,2);if(W[n]){L=n;w=W[n]}draw();
})();
