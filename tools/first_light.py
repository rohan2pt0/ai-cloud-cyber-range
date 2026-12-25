#!/usr/bin/env python3
"""FIRST LIGHT: draws the opening scene and the home-screen icon of the Life OS: sunrise over India, seen from orbit.

The Earth is real: NASA's own maps (city lights: Black Marble 2016; ground: Blue Marble; clouds: MODIS, 20 and 21 December 2024),
fetched from NASA's public map service. Credit: NASA Earth Observatory and NASA EOSDIS GIBS. The light is computed: sunlight
scattered once through a round atmosphere of the true size, with the usual published values for air, haze and ozone. Two things are
a photographer's choice, not physics: the city lights and moonlight are brightened to be seen beside the sun, and the lens glow.

Run it only to change the picture (needs numpy, scipy and Pillow; none is needed to build or run the app):
    python3 tools/first_light.py fetch WORKDIR      the maps (about 20 MB)
    python3 tools/first_light.py draw WORKDIR       dawn.png, night.png, glow.png, icon-raw.png and icon.png (several minutes)
"""
import sys
from multiprocessing import Pool

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

Rg,Ra=6371.,6471.                                   # km: the Earth, the top of the air
bR=np.array([5.802,13.558,33.1])*1e-3; HR=8.        # Rayleigh, per km, and its scale height
bM,aM,HM,gM=3.996e-3,4.40e-3,1.2,.80                # Mie
bO=np.array([.650,1.881,.085])*1e-3                 # ozone absorbs, a layer 30 km wide at 25 km
SUN=np.radians(.2665)                               # the sun's true angular radius
f4=np.float32
def dens(a):
    a=np.maximum(a,0); return np.exp(-a/HR),np.exp(-a/HM),np.maximum(0,1-np.abs(a-25)/15)
def ext(a):
    r,m,o=dens(a); return r[...,None]*bR+(m*(bM+aM))[...,None]+o[...,None]*bO
NA,NM=160,900
def lut():
    al=100*(np.linspace(0,1,NA)**2); r=Rg+al; h=-np.sqrt(np.maximum(0,1-(Rg/r)**2)); x=np.linspace(-.35,1.05,NM)
    mu=np.clip(h[:,None]+np.sign(x)*x*x,-1,1); b=r[:,None]*mu; d=-b+np.sqrt(np.maximum(0,b*b-r[:,None]**2+Ra**2)); T=0
    n=400
    for i in range(n):
        s=((i+.5)/n)**2*d; ds=((i+1)**2-i**2)/n**2*d; rr=np.sqrt(np.maximum(1,r[:,None]**2+s*s+2*s*b)); T=T+ext(rr-Rg)*ds[...,None]
    return np.exp(-T).astype(f4)
LUT=lut()
def Tsun(r,mu):
    a=np.clip(r-Rg,0,100); h=-np.sqrt(np.maximum(0,1-(Rg/np.maximum(r,Rg))**2)); d=mu-h; x=np.sign(d)*np.sqrt(np.abs(d))
    c=[np.sqrt(a/100)*(NA-1),(x+.35)/1.4*(NM-1)]
    ang=(np.arccos(np.clip(h,-1,1))-np.arccos(np.clip(mu,-1,1)))/SUN; v=np.clip(.5+ang/2,0,1); v=v*v*(3-2*v)
    return np.stack([map_coordinates(LUT[...,k],c,order=1,mode='nearest') for k in range(3)],-1)*v[...,None]
def unit(v): return v/np.linalg.norm(v)
def ll(lat,lon):
    a,o=np.radians(lat),np.radians(lon); return np.array([np.cos(a)*np.cos(o),np.cos(a)*np.sin(o),np.sin(a)])
def load():
    I=lambda f:np.asarray(Image.open(f).convert('RGB'),f4)/255
    n,d=I('gn.jpg'),I('gd.jpg'); cs=[I(f) for f in('gc.jpg','gc2.jpg','gc3.jpg')]
    c=cs[0].copy(); ok=gaussian_filter((c.max(-1)<.02).astype(f4),3)<.02
    for e in cs[1:]:
        g=gaussian_filter((e.max(-1)<.02).astype(f4),3)<.02; w=gaussian_filter((~ok).astype(f4),14)[...,None]; w=np.where((~ok)[...,None],1,np.clip(w*2,0,1))*g[...,None]; c=c*(1-w)+e*w; ok|=g
    mn=c.min(-1); cl=np.clip((mn-.34)/.50,0,1); cl=cl*cl*(3-2*cl)
    L=np.clip((n[...,0]-.27)/.73,0,1)**2.1
    hi=I('hi.png')[...,0]; hi=np.clip((hi-.27)/.73,0,1)**1.7; core=gaussian_filter(hi,9); hi=hi*(.42+.9*np.clip(core,0,1)**1.4)   # towns stay small points; only the heart of a great city burns bright
    global HI; HI=hi.astype(f4)
    return L.astype(f4),(d**2.2).astype(f4),cl.astype(f4)
class Cam: pass
def cam(w,h,lat,lon,alt,az,hfov,limb_y,sun_x=0.,sun_up=.10,roll=0.):
    """limb_y: where the horizon sits, as a share of the height; sun_up: degrees above the solid horizon"""
    C=Cam(); C.w,C.h=w,h; up=ll(lat,lon); C.o=up*(Rg+alt); east=unit(np.cross([0,0,1],up)); north=np.cross(up,east)
    a=np.radians(az); fw=np.cos(a)*north+np.sin(a)*east; right=np.cross(fw,up)
    dip=np.arccos(Rg/(Rg+alt)); C.f=(w/2)/np.tan(np.radians(hfov/2)); rl=np.radians(roll)
    pitch=-dip+np.arctan((limb_y-.5)*h/C.f)          # so that the horizon lands on limb_y
    C.d=np.cos(pitch)*fw+np.sin(pitch)*up; u=-np.sin(pitch)*fw+np.cos(pitch)*up
    C.r=np.cos(rl)*right+np.sin(rl)*u; C.u=-np.sin(rl)*right+np.cos(rl)*u
    s=np.radians(sun_x); e=-dip+np.radians(sun_up); hd=np.cos(s)*fw+np.sin(s)*right; C.s=np.cos(e)*hd+np.sin(e)*up
    return C
def rays(C,x,y):
    v=C.d[None]*C.f+(x-C.w/2)[...,None]*C.r-(y-C.h/2)[...,None]*C.u; return v/np.linalg.norm(v,axis=-1,keepdims=True)
def tex(M,la,lo,n=3):
    hh,ww=M.shape[:2]; c=[(55-la)/80*hh-.5,(lo-40)/90*ww-.5]; 
    return np.stack([map_coordinates(M[...,k],c,order=1,mode='nearest') for k in range(n)],-1) if M.ndim==3 else map_coordinates(M,c,order=1,mode='nearest')
def march(C,v,t0,t1,n):
    """light scattered to the eye between t0 and t1, and how much of what lies behind gets through"""
    c=v@C.s; pR=3/(16*np.pi)*(1+c*c); g=gM; pM=3/(8*np.pi)*(1-g*g)*(1+c*c)/((2+g*g)*np.maximum(1e-4,1+g*g-2*g*c)**1.5)
    L=np.zeros(v.shape,f4); tau=np.zeros(v.shape,f4); ds=(t1-t0)/n
    for i in range(n):
        p=C.o+v*(t0+ds*(i+.5))[:,None]; r=np.linalg.norm(p,axis=-1); a=r-Rg; dr,dm,_=dens(a); e=ext(a)*ds[:,None]
        T=Tsun(r,(p@C.s)/r); att=np.exp(-(tau+e/2)); sc=(dr*pR)[:,None]*bR+(dm*pM*bM)[:,None]
        ms=(dr[:,None]*bR+(dm*bM)[:,None])*.045*T.mean(-1,keepdims=True)**.5*np.array([.55,.8,1.25])  # light scattered more than once, approximated
        glow=np.exp(-((a-93)/5)**2)[:,None]*np.array([.28,1.,.22])*4.2e-9*1000                          # airglow, the thin green line at 93 km
        L+=(att*(sc*T+ms*T.mean(-1,keepdims=True))*ds[:,None]*20+glow*ds[:,None]*att*.012).astype(f4); tau+=e.astype(f4)
    return L,np.exp(-tau)
G=None; HI=None
def rows(a):
    C,y0,y1,k=a; Lt,Dy,Cl=G; ss=k; ys=(np.arange(y0*ss,y1*ss)+.5)/ss; xs=(np.arange(C.w*ss)+.5)/ss; X,Y=np.meshgrid(xs,ys); v=rays(C,X.ravel(),Y.ravel())
    b=v@C.o; oo=C.o@C.o; q=b*b-oo; dA=q+Ra**2; dG=q+Rg**2; out=np.zeros(v.shape,f4); gr=(dG>0)&(-b>0); air=(dA>0)&(-b>0)
    tr=np.ones(v.shape,f4)
    if gr.any():
        V=v[gr]; tg=-b[gr]-np.sqrt(dG[gr]); p=C.o+V*tg[:,None]; n=p/Rg; la=np.degrees(np.arcsin(np.clip(n[:,2],-1,1))); lo=np.degrees(np.arctan2(n[:,1],n[:,0]))
        cl=tex(Cl,la,lo); day=tex(Dy,la,lo); li=tex(Lt,la,lo)*.8; c2=[(30-la)*240-.5,(lo-66)*240-.5]; ed=np.clip(np.minimum(np.minimum(la-6,30-la),np.minimum(lo-66,90-lo))/1.0,0,1); li=li*(1-ed)+map_coordinates(HI,c2,order=1,mode='nearest')*ed; mu=n@C.s
        tw=C.s-n*mu[:,None]; tw/=np.linalg.norm(tw,axis=-1,keepdims=True)+1e-9; q2=n+tw*.0022; q2/=np.linalg.norm(q2,axis=-1,keepdims=True)
        sh=cl-tex(Cl,np.degrees(np.arcsin(np.clip(q2[:,2],-1,1))),np.degrees(np.arctan2(q2[:,1],q2[:,0])))   # cloud tops facing the sun
        Tc=Tsun(np.full(len(mu),Rg+9.),mu+.035); Tg=Tsun(np.full(len(mu),Rg+.2),mu)
        sun=20*(Tg*np.maximum(mu,0)[:,None]*day/np.pi*(1-cl)[:,None]+Tc*(cl*np.clip(np.maximum(mu,0)+.035+1.1*sh,0,1))[:,None]*.82/np.pi)
        tl=np.exp(np.minimum(mu,0)/.055)[:,None]*np.array([.10,.17,.34])*.30*(day*.7*(1-cl)[:,None]+cl[:,None]*.6)      # twilight
        moon=np.array([.42,.70,1.30])*C.moon*(day**.8*1.25*(1-cl)[:,None]+(cl**1.25*.55)[:,None]+np.array([.004,.009,.02]))
        warm=np.array([1.,.50,.17])*(1-li)[:,None]+np.array([1.,.80,.52])*li[:,None]
        city=warm*(li*C.city*(1-.90*cl)*np.clip(1-(mu+.02)*14,0,1))[:,None]
        t0=np.maximum(0,-b[gr]-np.sqrt(np.maximum(0,dA[gr]))); L,T=march(C,V,t0,tg,18 if ss==1 else 10); out[gr]=(sun+tl+moon+city)*T+L*(1+(C.air-1)*np.clip(1-(dG[gr]**.5)/700,0,1))[:,None]
    sk=air&~gr
    if sk.any():
        V=v[sk]; rt=np.sqrt(dA[sk]); t0=np.maximum(0,-b[sk]-rt); L,T=march(C,V,t0,-b[sk]+rt,44 if ss==1 else 28); out[sk]=L*C.air; tr[sk]=T
    # the sun itself, dimmed and reddened by the air in front of it
    ca=np.arccos(np.clip(v@C.s,-1,1))/SUN; disc=np.clip((1-ca)*8+.5,0,1)*(1-.6*(1-np.sqrt(np.clip(1-ca**2,0,1)))); disc[gr]=0
    S=(tr*disc[:,None]).reshape(len(ys),len(xs),3); o=out.reshape(S.shape); 
    f=lambda z:z.reshape(y1-y0,ss,C.w,ss,3).mean((1,3)); return y0,f(o).astype(f4),f(S).astype(f4),f(np.where(gr,0,tr.min(-1)).reshape(len(ys),len(xs),1).repeat(3,2))[...,0].astype(f4)
def aces(x): return np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)
def render(C,ss=1,exposure=1.,sun=1.,bloom=1.,seed=3,stars=1.):
    global G
    if G is None: G=load()
    st=16; jobs=[(C,y,min(C.h,y+st),ss) for y in range(0,C.h,st)]; lin=np.zeros((C.h,C.w,3),f4); S=np.zeros_like(lin); clear=np.zeros((C.h,C.w),f4)
    with Pool(4) as P:
        for y,o,s,k in P.imap_unordered(rows,jobs): lin[y:y+len(o)]=o; S[y:y+len(o)]=s; clear[y:y+len(o)]=k
    u=C.w/1440; rng=np.random.default_rng(seed)
    if stars:
        n=int(1500*C.w*C.h/(1440*3200)); m=np.zeros_like(lin); x=rng.integers(1,C.w-1,n); y=rng.integers(1,C.h-1,n); b=.012*(rng.random(n)+.004)**-.95; k=rng.random(n)[:,None]
        m[y,x]=np.minimum(b,2.2)[:,None]*(np.array([1.,.86,.70])*k+np.array([.72,.84,1.])*(1-k)); m=gaussian_filter(m,(.62*u,.62*u,0))*2.0; yy,xx=np.mgrid[0:C.h,0:C.w]; j=S.sum(-1); sy,sx=((yy*j).sum()/j.sum(),(xx*j).sum()/j.sum()) if j.any() else (-1e6,-1e6); lin+=m*((clear**3)*(1-np.exp(-(np.hypot(yy-sy,xx-sx)/(330*u))**2)))[...,None]*stars   # the glare hides the stars near the sun
    # a camera's eye: the sun is thousands of times brighter than the Earth, so the lens spreads a little of it
    HD=S*900*sun; g=lambda a,s:gaussian_filter(a,(s*u,s*u,0),truncate=5)
    W=HD.mean(-1,keepdims=True)*np.ones(3); halo=(g(W,5)*.16+g(W,15)*.10*np.array([1.,.93,.80])+g(W,42)*.10*np.array([1.,.80,.52])+g(W,110)*.10*np.array([1.,.66,.36])+g(W,260)*.11*np.array([.50,.62,1.])+g(W,520)*.10*np.array([.16,.40,1.25]))*HD.sum()/max(W.sum(),1e-9)
    lin=lin+HD*.05+halo*bloom+(g(np.maximum(lin-.35,0),7)*.16+g(np.maximum(lin-.35,0),30)*.05)
    o=aces(lin*exposure)**(1/2.2); o=np.clip(o,0,1); return o+(rng.random(o.shape[:2])[...,None]-.5)/255*1.1
def save(o,f): Image.fromarray((np.clip(o,0,1)*255+.5).astype(np.uint8)).save(f)
GIBS = ("https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&SRS=EPSG:4326"
        "&STYLES=&FORMAT=image/jpeg&LAYERS={}&BBOX={}&WIDTH={}&HEIGHT={}{}")


def fetch():
    import urllib.request
    area, cloud = "40,-25,130,55", "CorrectedReflectance_TrueColor"
    jobs = {"gn.jpg": ("VIIRS_Black_Marble", area, 6000, 5333, "&TIME=2016-01-01"),
            "gd.jpg": ("BlueMarble_NextGeneration", area, 4500, 4000, ""),
            "gc.jpg": ("MODIS_Terra_" + cloud, area, 4500, 4000, "&TIME=2024-12-20"),
            "gc2.jpg": ("MODIS_Terra_" + cloud, area, 4500, 4000, "&TIME=2024-12-21"),
            "gc3.jpg": ("MODIS_Aqua_" + cloud, area, 4500, 4000, "&TIME=2024-12-20")}
    for name, a in jobs.items():
        urllib.request.urlretrieve(GIBS.format(*a), name)
    fine = Image.new("RGB", (5760, 5760))   # India's lights at the maps' full detail, about 500 m
    for box, at in (("66,6,78,18", (0, 2880)), ("78,6,90,18", (2880, 2880)), ("66,18,78,30", (0, 0)), ("78,18,90,30", (2880, 0))):
        urllib.request.urlretrieve(GIBS.format("VIIRS_Black_Marble", box, 2880, 2880, "&TIME=2016-01-01"), "tile.jpg")
        fine.paste(Image.open("tile.jpg"), at)
    fine.save("hi.png")


def melt(name, out, bg=(5, 7, 14), a=.25, b=.425):
    """Dissolve the icon into the app's opening colour (#05070e) before any phone's icon mask cuts it, so its splash shows no edge."""
    x = np.asarray(Image.open(name).convert("RGB")).astype(float)
    n = x.shape[0]
    Y, X = np.mgrid[0:n, 0:n] / (n - 1.)
    t = np.clip((np.hypot(X - .5, Y - .5) - a) / (b - a), 0, 1)
    k = (1 - t * t * (3 - 2 * t))[..., None]
    noise = (np.random.default_rng(1).random((n, n, 1)) - .5) * (k > 0)
    Image.fromarray(np.clip(np.array(bg) + (x - bg) * k + noise, 0, 255).round().astype("uint8")).save(out)


def draw():
    C = cam(1440, 3120, 17.5, 64.5, 1150, 84, 50, .545, sun_up=.42)
    C.city, C.moon, C.air = 1.15, .022, 3.
    save(render(C, 2, exposure=1.7), "dawn.png")             # first-light.webp
    # the same place before sunrise: night (first-night.webp), then the first bead of sun (first-glow.webp)
    for up, sun, name in ((-7, 0, "night.png"), (-.05, 1, "glow.png")):
        C = cam(1440, 3120, 17.5, 64.5, 1150, 84, 50, .545, sun_up=up)
        C.city, C.moon, C.air = 1.15, .022, 3.
        save(render(C, 1, exposure=1.7, sun=sun, bloom=sun), name)
    C = cam(1024, 1024, 20, 70, 2600, 85, 70, .40, sun_x=9, sun_up=.85, roll=-18)
    C.city, C.moon, C.air = 2.2, .036, 7.
    save(render(C, 2, exposure=2.0, stars=0, bloom=1.7, sun=1.5), "icon-raw.png")
    melt("icon-raw.png", "icon.png")


if __name__ == "__main__":
    import os
    os.chdir(sys.argv[2])
    {"fetch": fetch, "draw": draw}[sys.argv[1]]()
