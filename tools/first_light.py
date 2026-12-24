#!/usr/bin/env python3
"""FIRST LIGHT: draws the opening scene and the home-screen icon of the Life OS (the sun breaking over the edge of the Earth).

The picture is our own, computed from light, haze and noise; no photograph is used. Run it only to change the picture:
    python3 tools/first_light.py OUTDIR     (needs numpy and Pillow; neither is needed to build or run the app)
It writes night.webp and dawn.webp (inlined in guiding-map/index.html, #gmOpen) and light-192.png and light-512.png.
"""
import numpy as np
from PIL import Image

rng=np.random.default_rng(11); G=rng.random((64,64,64)).astype(np.float32)
def vn(p):
    i=np.floor(p).astype(int); f=(p-i).astype(np.float32); f=f*f*f*(f*(f*6-15)+10); i&=63; j=(i+1)&63
    g=lambda a,b,c:G[a[...,0],b[...,1],c[...,2]]
    x,y,z=f[...,0],f[...,1],f[...,2]; L=lambda a,b,t:a+(b-a)*t
    return L(L(L(g(i,i,i),g(j,i,i),x),L(g(i,j,i),g(j,j,i),x),y),L(L(g(i,i,j),g(j,i,j),x),L(g(i,j,j),g(j,j,j),x),y),z)
def fbm(p,o=6):
    s=0;a=.5
    for k in range(o): s=s+a*vn(p*2.03**k+k*7.1); a*=.52
    return s
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def aces(x): return np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)
def render(w,h,R,limb,tilt=0,sun=1.,atm=1.,H=.02,detail=1.,cities=1.,stars=1.,unit=None,sunlayer=True,aa=1):
    """limb=(x,y): the point on the horizon where the sun breaks; R planet radius; tilt degrees of the horizon there"""
    W,Hh=w*aa,h*aa; u=(unit or w)*aa; R=R*aa; t=np.radians(tilt); up=np.array([np.sin(t),-np.cos(t)])
    lx,ly=limb[0]*aa,limb[1]*aa; cx,cy=lx-up[0]*R,ly-up[1]*R
    Y,X=np.mgrid[0:Hh,0:W].astype(np.float32); dx,dy=(X-cx)/R,(Y-cy)/R; r=np.sqrt(dx*dx+dy*dy)+1e-6
    along=(dx*(-up[1])+dy*up[0]) # across the horizon
    high=dx*up[0]+dy*up[1]; th=np.arctan2(along,high)       # angle from the sun along the limb
    d=np.sqrt((X-lx)**2+(Y-ly)**2)/u; img=np.zeros((Hh,W,3),np.float32)
    img+=np.array([.0010,.0022,.0075])*(1.0+1.2*np.exp(-d/.5))[...,None]
    alt=(r-1)*R/u/H    # height over the limb in scale heights
    s=np.sqrt((th*R/u)**2+.045**2)-.045   # distance along the limb, in icon widths
    glow=1.25*np.exp(-s/.10)+.42*np.exp(-s/.34)+.10*np.exp(-s/1.1); out=(r>=1)
    a=np.clip(alt,0,None)
    band=(np.exp(-a/.55)[...,None]*np.array([1.7,1.02,.55])*np.exp(-s/.30)[...,None]
         +np.exp(-a/1.5)[...,None]*np.array([.20,.60,1.35])
         +np.exp(-a/4.2)[...,None]*np.array([.020,.085,.30]))
    img+=band*(glow*atm*1.25)[...,None]*out[...,None]
    # inside the limb: haze hugging the edge, then the night surface
    ins=~out; z=np.sqrt(np.clip(1-r*r,0,1)); n=np.stack([along,high,z],-1)
    e=np.clip((1-r)*R/u/H,0,None)
    img+=(np.exp(-e/.8)[...,None]*np.array([.42,.75,1.3])+np.exp(-e/3.8)[...,None]*np.array([.02,.075,.22]))*(glow*atm*.75)[...,None]*ins[...,None]
    q=n*np.array([1,1,1.])*7.5+np.array([3.3,9.1,5.7]); c=fbm(q+1.5*fbm(q*.6,3)[...,None],7)
    cl=ss(.47,.72,c); l=np.array([0,.30,-.954]); nl=n@l
    lit=ss(-.03,.30,nl)*np.exp(-s/.55)
    img+=((cl*.9+.05)*lit*detail)[...,None]*np.array([1.05,.60,.36])*1.1*ins[...,None]
    img+=(.0016+.010*cl*detail)[...,None]*np.array([.35,.6,1.25])*ins[...,None]*(ss(0,.5,z)*.7+.3)[...,None]
    if cities:   # night lights: clustered, sparse, warm
        land=ss(.50,.60,fbm(n*4.2+20,4)); den=ss(.52,.75,fbm(n*17+3,4))
        k=rng.random((Hh,W)); pt=(k>1-.085*land*den*cities)*(rng.random((Hh,W))**5)
        from PIL import ImageFilter
        def bl(m,rad): return np.asarray(Image.fromarray((np.clip(m,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(rad)),np.float32)/255
        g=bl(pt,.55*aa)*1.5+bl(pt,3*aa)*1.3
        img+=(g*ss(.10,.45,z)*(1-cl*.75))[...,None]*np.array([1.5,.86,.40])*1.0*ins[...,None]
    if stars:
        k=rng.random((Hh,W)); st=(k>1-.00016*stars)*rng.random((Hh,W))**2.2
        img+=(st*ss(3,14,alt)*np.exp(-0*d))[...,None]*np.array([.8,.88,1.])*.8
    if sunlayer:
        disk=1-ss(.017,.021,d+ (0)); occl=ss(-.25,.25,(r-1)*R/u/.012)
        core=(disk*26+ .0011/(d*d+.00028))*occl
        bloom=.00034/(d*d+.0011)*np.exp(-d/.16)+.085*np.exp(-d/.050)+.014*np.exp(-d/.11); air=.016*np.exp(-d/.20)+.005*np.exp(-d/.5)
        img+=(core*sun)[...,None]*np.array([1.0,.90,.74])+(bloom*sun)[...,None]*np.array([1.,.62,.30])+(air*sun)[...,None]*np.array([.16,.42,1.15])
    o=aces(img*1.08)**(1/2.2)
    if aa>1: o=o.reshape(h,aa,w,aa,3).mean((1,3))
    o=o+(rng.random(o.shape[:2])[...,None]-.5)*(1.3/255)
    return Image.fromarray((np.clip(o,0,1)*255+.5).astype(np.uint8))
def main(out):
    global rng
    for name, sun, atm in (("night", 0, .16), ("dawn", 1.1, 1.3)):
        rng = np.random.default_rng(5)   # the same stars and cities in both
        render(824, 1830, 1500, (412, 1000), 0, unit=824, H=.011, sun=sun, atm=atm, cities=.8).save(f"{out}/{name}.webp", quality=88, method=6)
    icon = render(1024, 1024, 1040, (640, 466), 24, sun=2.2, atm=2.2, H=.016, cities=0, stars=0, detail=1.5, unit=1024)
    for size in (192, 512):
        icon.resize((size, size), Image.LANCZOS).save(f"{out}/light-{size}.png", optimize=True)


if __name__ == "__main__":
    import sys
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
