#!/usr/bin/env python3
"""The estate map: an interactive picture of the whole AI estate, built from its own declarations (doc 113).

    ./securax map            build the map and say where to open it
    python3 tools/estate_map.py [OUT.html]

Every component the estate declares (features.json) is a node, coloured by what it is for; every platform service it is
built on (governance/suite.json: identity, audit, policy, residency ...) is a hub in the middle; an edge joins a component
to each service it uses. It is one self-contained HTML file — no network, no library, no build step — so it opens on a
phone or a laptop, online or off. Pinch, scroll or drag to move around; tap a node for its detail and links (a sheet that closes by Close, Back,
Escape or a tap outside); filter by area, or search.
This is the "built for one, ready for many" story (doc 97) made visible. Standard library only; the data is baked in at
build time, so the file works even from the filesystem.
"""
from __future__ import annotations

import json
import math
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "portal" / "estate-map.html"

# One hue per feature group (dark-theme friendly, distinct); services and the core get their own.
GROUP_COLOR = {
    "Your own tools": "#5aa9e6",
    "Keep it running": "#67c98b",
    "Comply and govern": "#c792ea",
    "Practise and defend": "#e5897b",
    "Use AI safely": "#e0b341",
}
SERVICE_COLOR = "#8a94a6"
CORE_COLOR = "#f2f4f8"
W, H = 1440, 960
CX, CY = W / 2, H / 2


def load(root: pathlib.Path) -> dict:
    def j(p):
        return json.loads((root / p).read_text("utf-8"))
    return {"features": j("features.json"), "suite": j("governance/suite.json")}


def graph(data: dict) -> dict:
    """Nodes (components + platform services) and edges (a component uses a service)."""
    feats = {f["id"]: f for f in data["features"]["features"]}
    comps = data["suite"]["components"]
    svcs = data["suite"]["services"]
    nodes, edges = [], []

    # Platform-service hubs in an inner ring.
    svc_ids = list(svcs.keys())
    for i, sid in enumerate(svc_ids):
        a = 2 * math.pi * i / max(1, len(svc_ids)) - math.pi / 2
        nodes.append({
            "id": "svc:" + sid, "kind": "service", "name": sid,
            "label": svcs[sid].get("name", sid).split(":")[0],
            "group": "Platform service", "color": SERVICE_COLOR,
            "detail": svcs[sid].get("name", sid), "status": svcs[sid].get("status", ""),
            "x": CX + 210 * math.cos(a), "y": CY + 210 * math.sin(a), "deg": 0})

    # Components grouped by their feature area, each area in its own angular sector on an outer arc.
    groups = data["features"].get("groups", [])
    by_group: dict[str, list[str]] = {g: [] for g in groups}
    for cid in comps:
        g = feats.get(cid, {}).get("group", "Other")
        by_group.setdefault(g, []).append(cid)
    glist = [g for g in by_group if by_group[g]]
    for gi, g in enumerate(glist):
        base = 2 * math.pi * gi / max(1, len(glist)) - math.pi / 2
        members = sorted(by_group[g])
        for mi, cid in enumerate(members):
            spread = (mi - (len(members) - 1) / 2) * 0.16
            a = base + spread
            r = 360 + (mi % 3) * 48                       # a little depth so labels do not stack
            f = feats.get(cid, {})
            uses = comps[cid].get("uses", [])
            nodes.append({
                "id": "cmp:" + cid, "kind": "component", "name": f.get("name", cid),
                "label": f.get("name", cid), "group": g, "color": GROUP_COLOR.get(g, "#9aa0ab"),
                "command": f.get("command", ""), "outcome": f.get("outcome", ""),
                "what": f.get("what", ""), "doc": f.get("doc", ""),
                "edition": comps[cid].get("from", ""), "enterprise": comps[cid].get("enterprise", ""),
                "uses": uses, "x": CX + r * math.cos(a), "y": CY + r * math.sin(a), "deg": len(uses)})
            for s in uses:
                if ("svc:" + s) in {n["id"] for n in nodes} or s in svcs:
                    edges.append({"s": "cmp:" + cid, "t": "svc:" + s})

    deg: dict[str, int] = {}
    for e in edges:
        deg[e["s"]] = deg.get(e["s"], 0) + 1
        deg[e["t"]] = deg.get(e["t"], 0) + 1
    for n in nodes:
        n["deg"] = deg.get(n["id"], 0)
    legend = [{"group": g, "color": GROUP_COLOR.get(g, "#9aa0ab")} for g in glist]
    legend.append({"group": "Platform service", "color": SERVICE_COLOR})
    return {"nodes": nodes, "edges": edges, "legend": legend, "w": W, "h": H}


_TEMPLATE = """<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>SecuRAX estate map</title>
<style>
:root{--bg:#0d1526;--panel:#131d31;--line:#243049;--text:#eaf0f8;--muted:#9aa6bc;--accent:#5aa9e6}
*{box-sizing:border-box}
html{height:100%}
body{margin:0;background:var(--bg);color:var(--text);font:15px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;display:flex;flex-direction:column;height:100vh;height:100dvh;overflow:hidden;overscroll-behavior:none}
header{flex:none;position:relative;z-index:4;display:flex;align-items:center;gap:10px;padding:calc(8px + env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) 8px max(14px,env(safe-area-inset-left))}
h1{margin:0;font-size:17px;line-height:1.25;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
h1 small{display:block;font-size:12.5px;font-weight:400;color:var(--muted)}
#more>summary{list-style:none;cursor:pointer;min-height:44px;display:inline-flex;align-items:center;gap:6px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:var(--panel);font-size:14px;white-space:nowrap}
#more>summary::-webkit-details-marker{display:none}
#more>summary svg{width:16px;height:16px}
#more[open]>summary{background:var(--accent);border-color:var(--accent);color:#06101f}
.fold{position:absolute;top:100%;inset-inline:10px;max-height:min(70vh,560px);overflow:auto;background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:12px 14px;box-shadow:0 16px 40px #0007}
.intro{margin:0 0 8px;color:var(--muted);font-size:14px}
.bar{display:flex;margin:4px 0 8px}
.bar input{flex:1;min-width:0;min-height:44px;background:var(--bg);border:1px solid var(--line);color:var(--text);border-radius:12px;padding:9px 12px;font-size:16px}
.chips{display:flex;gap:8px;flex-wrap:wrap}
.chip{min-height:40px;display:inline-flex;align-items:center;gap:6px;background:var(--bg);border:1px solid var(--line);color:var(--text);border-radius:999px;padding:6px 12px;cursor:pointer;font-size:14px}
.chip i{width:9px;height:9px;border-radius:50%;display:inline-block}
.chip[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:#06101f;font-weight:600}
#stage{position:relative;flex:1;min-height:0;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;cursor:grab}
#stage.panning{cursor:grabbing}
#svg{display:block;width:100%;height:100%;touch-action:none}
.edge{stroke:#2b3a57;stroke-width:1;vector-effect:non-scaling-stroke}
.node{cursor:pointer}
.node circle{transition:r .2s}
.node text{fill:var(--text);paint-order:stroke;stroke:var(--bg);stroke-linejoin:round;pointer-events:none;font-weight:500}
.node text.off{display:none}
.node.svc text{fill:var(--text);font-weight:600}
.node.lit circle{stroke:var(--text);stroke-width:2.5}
.dim{opacity:.12}
.zoom{position:absolute;right:12px;bottom:12px;display:flex;flex-direction:column;gap:8px;z-index:2}
.zb{width:44px;height:44px;border-radius:14px;border:1px solid var(--line);background:var(--panel);color:var(--text);font:600 20px/1 system-ui,sans-serif;cursor:pointer;display:grid;place-items:center}
.zb:active{transform:scale(.94)}
.zb svg{width:20px;height:20px}
#sheet{position:fixed;left:0;right:0;bottom:0;margin:0 auto;width:min(560px,100%);max-height:52vh;overflow:auto;background:var(--panel);border:1px solid var(--line);border-bottom:0;border-radius:20px 20px 0 0;padding:10px 18px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px #0008;transform:translateY(105%);transition:transform .32s cubic-bezier(.2,.9,.25,1);z-index:5;visibility:hidden}
#sheet.open{transform:none;visibility:visible}
#sheet .grab{width:40px;height:4px;border-radius:2px;background:var(--line);margin:0 auto 8px}
#sheet h2{margin:0 0 2px;font-size:18px;padding-inline-end:48px}
#sheet .k{color:var(--muted);font-size:12.5px;text-transform:uppercase;letter-spacing:.04em;margin-top:12px}
#sheet code{background:#0c1a2e;border:1px solid var(--line);border-radius:6px;padding:1px 6px}
#sheet .x{position:absolute;top:8px;inset-inline-end:10px;width:44px;height:44px;border-radius:50%;border:0;background:transparent;color:var(--muted);font-size:24px;cursor:pointer}
#sheet .links{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
#sheet .link{min-height:36px;display:inline-flex;align-items:center;gap:6px;background:#0c1a2e;border:1px solid var(--line);color:var(--text);border-radius:999px;padding:6px 12px;font-size:13.5px;cursor:pointer}
#sheet .link i{width:8px;height:8px;border-radius:50%;display:inline-block}
@media (min-width:900px){#sheet{left:auto;right:16px;bottom:16px;width:400px;max-height:calc(100vh - 32px);border:1px solid var(--line);border-radius:20px;transform:translateX(110%)}#sheet .grab{display:none}}
@media (prefers-color-scheme: light){:root:not([data-theme=dark]){--bg:#f4f7fc;--panel:#fff;--line:#d7deea;--text:#16202f;--muted:#5a6678}.edge{stroke:#c3cdde}#sheet code,#sheet .link{background:#eef2f8}}
@media (prefers-reduced-motion: reduce){#sheet,.node circle{transition:none}}
</style></head>
<body>
<header><h1>How SecuRAX fits together<small>__NC__ parts on __NS__ shared foundations</small></h1>
<details id="more"><summary aria-label="Find, filter and about this map"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3.5 3.5"/></svg>Find</summary>
<div class="fold">
<p class="intro">Every part of SecuRAX, coloured by what it is for, joined to the shared foundations it is built on (sign-in, audit, policy and the rest). Pinch or scroll to zoom, drag to move, tap a dot for what it does and what it links to. One file, no network: built for one, ready for many.</p>
<div class="bar"><input id="q" type="search" placeholder="Search parts and foundations" aria-label="Search"></div>
<div class="chips" id="chips" role="group" aria-label="Show one area"></div>
</div></details></header>
<div id="stage">
 <svg id="svg" role="img" aria-label="Estate map"><g id="cam"></g></svg>
 <div class="zoom" role="group" aria-label="Zoom">
  <button class="zb" id="zin" type="button" aria-label="Zoom in">+</button>
  <button class="zb" id="zout" type="button" aria-label="Zoom out">&minus;</button>
  <button class="zb" id="zfit" type="button" aria-label="Fit the whole map"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 7V3h4M13 3h4v4M17 13v4h-4M7 17H3v-4"/></svg></button>
 </div>
</div>
<section id="sheet" role="dialog" aria-modal="false" aria-labelledby="sheetTitle" aria-hidden="true"><div class="grab"></div><button class="x" type="button" aria-label="Close">&times;</button><div id="sheetBody"></div></section>
<script id="data" type="application/json">__DATA__</script>
<script>
(function(){
 var G=JSON.parse(document.getElementById("data").textContent);
 var stage=document.getElementById("stage"),svg=document.getElementById("svg"),cam=document.getElementById("cam"),NS="http://www.w3.org/2000/svg";
 // The world takes the shape of the screen (a tall world on a phone, a wide one on a laptop), so the map fills it.
 var W=G.w,H=G.h,CX=W/2,CY=H/2;
 (function(){var r=stage.getBoundingClientRect(),a=(r.width&&r.height)?r.width/r.height:390/700;a=Math.max(0.45,Math.min(2.2,a));
   var A=W*H*0.8,W2=Math.sqrt(A*a),H2=Math.sqrt(A/a),sx=W2/W,sy=H2/H,s=Math.min(1,Math.sqrt(sx*sy));
   G.nodes.forEach(function(n){n.x=W2/2+(n.x-CX)*sx;n.y=H2/2+(n.y-CY)*sy;});W=W2;H=H2;CX=W/2;CY=H/2;})();
 var mm=function(q){return typeof matchMedia==="function"&&matchMedia(q).matches;};
 var calm=mm("(prefers-reduced-motion: reduce)");
 var RAF=typeof requestAnimationFrame==="function"?requestAnimationFrame:function(f){return setTimeout(function(){f(Date.now())},16);};
 var now=function(){return (typeof performance!=="undefined"&&performance.now)?performance.now():Date.now();};
 var byId={}; G.nodes.forEach(function(n){byId[n.id]=n;n.vx=0;n.vy=0;n.fixed=false;n.r=n.kind==="service"?11:Math.max(5,Math.min(13,5+n.deg*1.2));});
 var nbr={}; G.nodes.forEach(function(n){nbr[n.id]={}});
 G.edges.forEach(function(e){e.a=byId[e.s];e.b=byId[e.t];(nbr[e.s])[e.t]=1;(nbr[e.t])[e.s]=1;});
 function el(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e;}
 G.edges.forEach(function(e){e._l=el("line",{class:"edge"});cam.appendChild(e._l);});
 G.nodes.forEach(function(n){
   var g=el("g",{class:"node"+(n.kind==="service"?" svc":""),tabindex:"0","data-id":n.id,role:"button","aria-label":n.name+", "+n.group});
   n._c=el("circle",{r:n.r,fill:n.color,stroke:"#0a1322","stroke-width":1.2});g.appendChild(n._c);
   n._t=el("text",{"text-anchor":"middle"});n._t.textContent=n.label.length>22?n.label.slice(0,21)+"…":n.label;g.appendChild(n._t);
   g.addEventListener("mouseenter",function(){if(!sel&&!ptrs.size)focus(n.id)});
   g.addEventListener("mouseleave",function(){if(!sel&&!ptrs.size)clearFocus()});
   g.addEventListener("keydown",function(ev){if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();select(n.id);}});
   cam.appendChild(g);n._g=g;
 });
 function draw(){
   G.edges.forEach(function(e){e._l.setAttribute("x1",e.a.x);e._l.setAttribute("y1",e.a.y);e._l.setAttribute("x2",e.b.x);e._l.setAttribute("y2",e.b.y);});
   G.nodes.forEach(function(n){n._c.setAttribute("cx",n.x);n._c.setAttribute("cy",n.y);});
   if(typeof relabel==="function"&&V)apply();
 }
 // Force layout, d3-force style: bounded charge repulsion + link springs + a gentle recentre, with an ALPHA that cools to a
 // stop. It is run to rest before the first paint, so the map opens settled; dragging a node reheats it a touch.
 var alpha=0,A_DECAY=0.02,A_MIN=0.0016,VDECAY=0.62,VMAX=16,CHARGE=-680,LINK=82,LINKK=0.5,GRAV=0.03,raf=0;
 var seed=1;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647;}           // fixed seed: the same map every visit
 G.nodes.forEach(function(n){n.x+=(rnd()-0.5)*24;n.y+=(rnd()-0.5)*24;});
 function tick(paint){
   alpha+=(0-alpha)*A_DECAY;
   var ns=G.nodes,i,j,n,m,dx,dy,d2,w;
   for(i=0;i<ns.length;i++){n=ns[i];
     for(j=i+1;j<ns.length;j++){m=ns[j];dx=m.x-n.x;dy=m.y-n.y;d2=dx*dx+dy*dy;if(d2>160000)continue;if(d2<100)d2=100;w=CHARGE*alpha/d2;n.vx+=dx*w;n.vy+=dy*w;m.vx-=dx*w;m.vy-=dy*w;}
   }
   G.edges.forEach(function(e){var a=e.a,b=e.b;dx=b.x-a.x;dy=b.y-a.y;var d=Math.sqrt(dx*dx+dy*dy)||1;var l=(d-LINK)/d*alpha*LINKK;var ka=(b.deg+1)/((a.deg+1)+(b.deg+1));dx*=l;dy*=l;b.vx-=dx*ka;b.vy-=dy*ka;a.vx+=dx*(1-ka);a.vy+=dy*(1-ka);});
   var mx=0,my=0;
   for(i=0;i<ns.length;i++){n=ns[i];if(n.fixed){n.vx=n.vy=0;}else{n.vx*=VDECAY;n.vy*=VDECAY;var sp=Math.sqrt(n.vx*n.vx+n.vy*n.vy);if(sp>VMAX){n.vx=n.vx/sp*VMAX;n.vy=n.vy/sp*VMAX;}n.x+=n.vx;n.y+=n.vy;}mx+=n.x;my+=n.y;}
   if(!dragN){mx=CX-mx/ns.length;my=CY-my/ns.length;for(i=0;i<ns.length;i++){ns[i].x+=mx;ns[i].y+=my;}}
   // a soft pull to the middle, stronger the farther out (no hard walls: walls line the dots up along the edge)
   for(i=0;i<ns.length;i++){n=ns[i];if(n.fixed)continue;dx=(n.x-CX)/(W/2);dy=(n.y-CY)/(H/2);n.vx-=dx*GRAV*alpha*W*Math.abs(dx);n.vy-=dy*GRAV*alpha*H*Math.abs(dy);}
   if(paint!==false)draw();
 }
 function loop(){tick();if(alpha>A_MIN)raf=RAF(loop);else raf=0;}
 function reheat(){if(alpha<0.12)alpha=0.12;if(!raf)raf=RAF(loop);}
 var dragN=null;
 alpha=0.6;for(var it=0;it<320&&alpha>A_MIN;it++)tick(false);alpha=0;draw();

 // ---- The camera: screen = world * k + (x, y). Fit, zoom about a point, pan, tween, momentum. ----
 var V={k:1,x:0,y:0},anim=0,mom=0;
 function size(){var r=stage.getBoundingClientRect();return {w:r.width||390,h:r.height||660,l:r.left||0,t:r.top||0};}
 function bbox(){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;G.nodes.forEach(function(n){x0=Math.min(x0,n.x-n.r);y0=Math.min(y0,n.y-n.r-18);x1=Math.max(x1,n.x+n.r);y1=Math.max(y1,n.y+n.r);});return {x:x0,y:y0,w:Math.max(1,x1-x0),h:Math.max(1,y1-y0)};}
 function fitView(){var s=size(),b=bbox(),pad=Math.min(28,s.w*.05),k=Math.min((s.w-2*pad)/b.w,(s.h-2*pad)/b.h);return {k:k,x:s.w/2-(b.x+b.w/2)*k,y:s.h/2-(b.y+b.h/2)*k};}
 function kmin(){return fitView().k*0.6;}
 function kmax(){return Math.max(4,fitView().k*10);}
 function clampK(k){return Math.max(kmin(),Math.min(kmax(),k));}
 var relQ=0;
 function apply(){cam.setAttribute("transform","translate("+V.x+","+V.y+") scale("+V.k+")");if(!relQ){relQ=1;RAF(function(){relQ=0;relabel();});}}
 // Labels by zoom: a fixed size on screen (LPX), hubs first, components once zoomed in (or when lit), placed by priority so
 // none overlap; dots keep a minimum size on screen so a fitted map is still a map of dots, not dust.
 var LPX=12.5,SHOWK=1.9,shownL={},boxes={};
 function est(t){return t.length*LPX*0.56+6;}
 function relabel(){
   var k=V.k,s=size(),fk=fitted||k,lit=sel?nbr[sel]:null,cand=[];
   G.nodes.forEach(function(n){var rr=Math.max(n.r,(n.kind==="service"?7:4)/k);n._c.setAttribute("r",rr);n._rr=rr;
     var pri=-1;if(sel){if(n.id===sel)pri=1e6;else if(lit[n.id])pri=1e5+n.deg;}
     else if(n.kind==="service")pri=1e4+n.deg;else if(k>=fk*SHOWK)pri=n.deg;
     if(dim[n.id])pri=-1;cand.push([pri,n]);});
   cand.sort(function(a,b){return b[0]-a[0];});
   var placed=[];shownL={};boxes={};
   cand.forEach(function(c){var n=c[1],t=n._t,show=false;
     if(c[0]>=0){var sx=n.x*k+V.x,sy=n.y*k+V.y,w=est(t.textContent),h=LPX+3,bx=Math.max(4,Math.min(s.w-w-4,sx-w/2)),b={x:bx,y:sy-n._rr*k-5-h,w:w,h:h};n._lx=(bx+w/2-V.x)/k;
       if(b.x+b.w>-40&&b.x<s.w+40&&b.y+b.h>-40&&b.y<s.h+40){show=true;
         for(var i=0;i<placed.length;i++){var o=placed[i];if(b.x<o.x+o.w&&o.x<b.x+b.w&&b.y<o.y+o.h&&o.y<b.y+b.h){show=false;break;}}}
       if(show){placed.push(b);boxes[n.id]=b;shownL[n.id]=1;}}
     t.classList.toggle("off",!show);
     if(show){t.setAttribute("font-size",LPX/k);t.setAttribute("stroke-width",3.2/k);t.setAttribute("x",n._lx);t.setAttribute("y",n.y-n._rr-5/k);}});
 }
 var dim={};
 function stop(){if(anim){anim=0;}if(mom){mom=0;}}
 function go(t,smooth){stop();if(smooth===false||calm){V={k:t.k,x:t.x,y:t.y};apply();return;}
   var f={k:V.k,x:V.x,y:V.y},t0=now(),D=380,id=anim=t0+Math.random();
   (function step(){if(anim!==id)return;var p=Math.min(1,(now()-t0)/D),q=1-Math.pow(1-p,3);
     // zoom in log space so it feels even; pan follows
     var k=Math.exp(Math.log(f.k)+(Math.log(t.k)-Math.log(f.k))*q);V={k:k,x:f.x+(t.x-f.x)*q,y:f.y+(t.y-f.y)*q};apply();if(p<1)RAF(step);else anim=0;})();}
 function zoomAt(px,py,factor,smooth){var k=clampK(V.k*factor),wx=(px-V.x)/V.k,wy=(py-V.y)/V.k;go({k:k,x:px-wx*k,y:py-wy*k},smooth);}
 function fit(smooth){go(fitView(),smooth);}
 function toWorld(cx,cy){var s=size();return {x:(cx-s.l-V.x)/V.k,y:(cy-s.t-V.y)/V.k};}
 function toScreen(wx,wy){var s=size();return {x:wx*V.k+V.x+s.l,y:wy*V.k+V.y+s.t};}
 function wide(){return size().w>=900;}
 function centreOn(n,k){var s=size(),cw=wide()?s.w-430:s.w,ch=wide()?s.h:s.h*0.62;return {k:k,x:cw/2-n.x*k,y:Math.max(60,ch*0.5)-n.y*k};}
 fit(false);
 var fitted=fitView().k;
 if(typeof addEventListener==="function")addEventListener("resize",function(){var was=fitted;fitted=fitView().k;if(Math.abs(V.k-was)<1e-6)fit(false);});

 document.getElementById("zin").addEventListener("click",function(){var s=size();zoomAt(s.w/2,s.h/2,1.6);});
 document.getElementById("zout").addEventListener("click",function(){var s=size();zoomAt(s.w/2,s.h/2,1/1.6);});
 document.getElementById("zfit").addEventListener("click",function(){fit();});
 stage.addEventListener("wheel",function(ev){ev.preventDefault();var s=size(),f=Math.exp(-ev.deltaY*(ev.ctrlKey?0.01:0.0016));zoomAt(ev.clientX-s.l,ev.clientY-s.t,f,false);},{passive:false});

 // ---- Pointers: one finger on a dot drags it (its links follow), on empty space pans; two fingers pinch. ----
 var ptrs=new Map(),mode=null,p0=null,moved=false,hit=null,pin=null,vel={x:0,y:0},lastT=0,lastTap={t:0,id:null};
 function local(ev){var s=size();return {x:ev.clientX-s.l,y:ev.clientY-s.t};}
 function near(sp){var best=null,bd=1e18,tol=Math.max(14,22/1);G.nodes.forEach(function(n){var sx=n.x*V.k+V.x,sy=n.y*V.k+V.y,dx=sx-sp.x,dy=sy-sp.y,d=dx*dx+dy*dy,rr=Math.max(n.r*V.k,0)+tol;if(d<rr*rr&&d<bd){bd=d;best=n;}});return best;}
 function pinchStart(){var a=[].concat(Array.from(ptrs.values()));var m={x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2},d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1;pin={m:m,d:d,V:{k:V.k,x:V.x,y:V.y}};}
 stage.addEventListener("pointerdown",function(ev){
   if(ev.target&&ev.target.closest&&ev.target.closest(".zoom"))return;
   var id=ev.pointerId==null?1:ev.pointerId,p=local(ev);ptrs.set(id,p);stop();
   if(stage.setPointerCapture&&ev.pointerId!=null)try{stage.setPointerCapture(ev.pointerId)}catch(e){}
   if(ptrs.size===2){if(dragN){dragN.fixed=false;dragN=null;}mode="pinch";moved=true;pinchStart();}
   else if(ptrs.size===1){p0=p;moved=false;lastT=now();vel={x:0,y:0};hit=near(p);mode=hit?"node":"pan";}
   ev.preventDefault&&ev.preventDefault();
 });
 stage.addEventListener("pointermove",function(ev){
   var id=ev.pointerId==null?1:ev.pointerId;if(!ptrs.has(id))return;var p=local(ev),q=ptrs.get(id);ptrs.set(id,p);
   if(mode==="pinch"&&ptrs.size>=2){var a=Array.from(ptrs.values()),m={x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2},d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1;
     var k=clampK(pin.V.k*d/pin.d),wx=(pin.m.x-pin.V.x)/pin.V.k,wy=(pin.m.y-pin.V.y)/pin.V.k;V={k:k,x:m.x-wx*k,y:m.y-wy*k};apply();return;}
   if(!p0)return;if(Math.abs(p.x-p0.x)+Math.abs(p.y-p0.y)>6)moved=true;if(!moved)return;
   if(mode==="node"&&hit){if(!dragN){dragN=hit;dragN.fixed=true;focus(dragN.id);}dragN.x=(p.x-V.x)/V.k;dragN.y=(p.y-V.y)/V.k;dragN.vx=dragN.vy=0;reheat();}
   else if(mode==="pan"){var t=now(),dt=Math.max(1,t-lastT),dx=p.x-q.x,dy=p.y-q.y;V.x+=dx;V.y+=dy;apply();stage.classList.add("panning");
     var cap=function(v){return Math.max(-2.5,Math.min(2.5,v));};vel={x:cap(vel.x*0.6+dx/dt*0.4),y:cap(vel.y*0.6+dy/dt*0.4)};lastT=t;}
 });
 function up(ev){
   var id=ev.pointerId==null?1:ev.pointerId;if(!ptrs.has(id))return;var p=local(ev);ptrs.delete(id);stage.classList.remove("panning");
   if(mode==="pinch"){if(ptrs.size===1){var r=Array.from(ptrs.values())[0];p0=r;mode="pan";moved=true;vel={x:0,y:0};lastT=now();}else if(!ptrs.size)mode=null;return;}
   if(ptrs.size)return;
   if(dragN){dragN.fixed=false;dragN=null;reheat();if(!sel)clearFocus();else focus(sel);}
   else if(!moved&&mode==="node"&&hit){var t=now();if(lastTap.id===hit.id&&t-lastTap.t<320){lastTap={t:0,id:null};select(hit.id,true);}else{lastTap={t:t,id:hit.id};select(hit.id);}}
   else if(!moved&&mode==="pan"){var t2=now();if(lastTap.id==="_bg"&&t2-lastTap.t<320){lastTap={t:0,id:null};zoomAt(p.x,p.y,2);}else{lastTap={t:t2,id:"_bg"};if(sel)close();}}
   else if(moved&&mode==="pan"&&!calm&&now()-lastT<80){glide();}
   mode=null;hit=null;p0=null;
 }
 // momentum: the map keeps the finger's speed and settles, like a sheet of glass on felt
 function glide(){var v={x:vel.x*16,y:vel.y*16};if(Math.hypot(v.x,v.y)<1)return;var id=mom=now()+Math.random();
   (function step(){if(mom!==id)return;V.x+=v.x;V.y+=v.y;apply();v.x*=0.92;v.y*=0.92;if(Math.hypot(v.x,v.y)>0.25)RAF(step);else mom=0;})();}
 stage.addEventListener("pointerup",up);stage.addEventListener("pointercancel",up);

 // ---- Neighbourhood light, the sheet, and its four ways out (Close, Back, Escape, a tap outside). ----
 var sel=null,sheet=document.getElementById("sheet"),body=document.getElementById("sheetBody"),pushed=false;
 function neighbours(id){return Object.keys(nbr[id]||{});}
 function setDim(test){dim={};G.nodes.forEach(function(n){var d=test(n);if(d)dim[n.id]=1;n._g.classList.toggle("dim",!!d);});apply();}
 function focus(id){var keep={};keep[id]=1;for(var k in nbr[id])keep[k]=1;setDim(function(n){return !keep[n.id];});G.nodes.forEach(function(n){n._g.classList.toggle("lit",n.id===id)});G.edges.forEach(function(e){e._l.classList.toggle("dim",!(e.s===id||e.t===id))});}
 function clearFocus(){setDim(function(){return false;});G.nodes.forEach(function(n){n._g.classList.remove("lit")});G.edges.forEach(function(e){e._l.classList.remove("dim")});}
 function esc(s){var d=document.createElement("div");d.textContent=s==null?"":s;return d.innerHTML;}
 function select(id,zoom){
   var n=byId[id];if(!n)return;sel=id;focus(id);
   var h='<h2 id="sheetTitle">'+esc(n.kind==="service"?n.label:n.name)+'</h2><div class="k">'+esc(n.group)+(n.edition?' · '+esc(n.edition):'')+'</div>';
   if(n.outcome)h+='<p>'+esc(n.outcome)+'</p>';
   if(n.detail&&n.kind==="service")h+='<p>'+esc(n.detail)+'</p>';
   if(n.command)h+='<div class="k">Open it</div><p><code>./securax '+esc(n.command)+'</code></p>';
   var ls=neighbours(id).map(function(x){return byId[x];}).sort(function(a,b){return a.name<b.name?-1:1;});
   if(ls.length)h+='<div class="k">'+(n.kind==="service"?'Used by ':'Built on ')+ls.length+'</div><div class="links">'+ls.map(function(m){return '<button type="button" class="link" data-id="'+esc(m.id)+'"><i style="background:'+esc(m.color)+'"></i>'+esc(m.label)+'</button>';}).join("")+'</div>';
   if(n.enterprise)h+='<div class="k">Enterprise adds</div><p>'+esc(n.enterprise)+'</p>';
   if(n.doc)h+='<div class="k">Doc</div><p>'+esc(n.doc)+'</p>';
   body.innerHTML=h;sheet.scrollTop=0;
   if(!sheet.classList.contains("open")){sheet.classList.add("open");sheet.setAttribute("aria-hidden","false");
     if(!pushed&&window.history&&history.pushState){try{history.pushState({estateSheet:1},"");pushed=true;}catch(e){}}}
   var k=zoom?Math.max(V.k*2,fitted*3):Math.max(V.k,fitted*1.6);go(centreOn(n,clampK(k)));
 }
 function close(fromBack){
   if(!sheet.classList.contains("open"))return;sheet.classList.remove("open");sheet.setAttribute("aria-hidden","true");sel=null;clearFocus();
   if(pushed){pushed=false;if(!fromBack)try{history.back()}catch(e){}}
 }
 body.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("button.link");if(b)select(b.getAttribute("data-id"));});
 sheet.querySelector(".x").addEventListener("click",function(){close();});
 window.addEventListener("popstate",function(){if(sheet.classList.contains("open")){pushed=false;close(true);}});
 document.addEventListener("keydown",function(ev){
   if(ev.key==="Escape"){close();return;}
   if(ev.target&&/INPUT|TEXTAREA/.test(ev.target.tagName))return;
   var s=size();if(ev.key==="+"||ev.key==="=")zoomAt(s.w/2,s.h/2,1.4);else if(ev.key==="-")zoomAt(s.w/2,s.h/2,1/1.4);else if(ev.key==="0")fit();
 });

 // search
 document.getElementById("q").addEventListener("input",function(e){var v=e.target.value.trim().toLowerCase();setDim(function(n){return !(!v||(n.name+" "+n.label+" "+n.group).toLowerCase().indexOf(v)>=0);});});
 // filter chips double as the legend: each carries its colour
 var chips=document.getElementById("chips");
 function addChip(label,val,color){var b=document.createElement("button");b.type="button";b.className="chip";b.innerHTML=(color?'<i style="background:'+esc(color)+'"></i>':'')+esc(label);b.setAttribute("aria-pressed",val==="__all__"?"true":"false");b.onclick=function(){
   [].forEach.call(chips.querySelectorAll(".chip"),function(c){c.setAttribute("aria-pressed","false")});b.setAttribute("aria-pressed","true");
   setDim(function(n){return !(val==="__all__"||n.group===val);});G.edges.forEach(function(e){var show=val==="__all__"||e.a.group===val||e.b.group===val;e._l.classList.toggle("dim",!show)});};chips.appendChild(b);}
 addChip("All","__all__");G.legend.forEach(function(l){addChip(l.group,l.group,l.color)});

 window.EstateMap={view:function(){return {k:V.k,x:V.x,y:V.y};},fit:fit,zoomAt:zoomAt,toWorld:toWorld,toScreen:toScreen,
   node:function(id){return byId[id];},nodes:function(){return G.nodes;},neighbours:neighbours,select:select,close:function(){close();},
   isOpen:function(){return sheet.classList.contains("open");},selected:function(){return sel;},
   relabel:relabel,labelShown:function(id){return !!shownL[id];},labelBox:function(id){return boxes[id];},labelPx:function(id){return shownL[id]?LPX:0;}};
})();
</script>
</body></html>
"""


def build(root: pathlib.Path | None = None) -> str:
    g = graph(load(root or ROOT))
    data = json.dumps(g, ensure_ascii=False, separators=(",", ":"))
    data = data.replace("</", "<\\/")                      # never let embedded data close the script tag
    return (_TEMPLATE.replace("__W__", str(g["w"])).replace("__H__", str(g["h"]))
            .replace("__NC__", str(sum(1 for n in g["nodes"] if n["kind"] == "component")))
            .replace("__NS__", str(sum(1 for n in g["nodes"] if n["kind"] == "service")))
            .replace("__DATA__", data))


def main(argv: list[str] | None = None) -> int:
    argv = sys.argv[1:] if argv is None else argv
    out = pathlib.Path(argv[0]).expanduser() if argv and not argv[0].startswith("-") else OUT
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(build(), "utf-8")
    g = graph(load(ROOT))
    print(f"✔ estate map written: {out.relative_to(ROOT) if out.is_relative_to(ROOT) else out}")
    print(f"  {sum(1 for n in g['nodes'] if n['kind'] == 'component')} components on {sum(1 for n in g['nodes'] if n['kind'] == 'service')} platform services; open it in a browser.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
