"""The filmed trainer without his studio, for the person's own room (moves/cast/cut). Run on our own machine; needs opencv, onnxruntime, ffmpeg and Robust Video Matting (RVM_ONNX)."""
# the seated row: legs and feet never move, so what was seen of them at any time holds all the time; the band is found by its own green; bare wall inside it goes
import json
import subprocess
import sys

import cv2
import numpy as np

CAST=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../guiding-map/moves/cast/'
for who,src in (('row','row'),('she-row','she/row')):
  g=json.load(open(f'cut/{who}.json'));c=cv2.VideoCapture(CAST+src+'.mp4');m=cv2.VideoCapture(f'cut/{who}.mp4') if len(sys.argv)<2 else None
  P=40;X0=max(0,g['x']-4);X1=min(1344,g['x']+g['w']+P);Y0=g['y'];Y1=min(768,g['y']+g['h']+6);w=(X1-X0)//2*2;h=(Y1-Y0)//2*2
  F=[];A=[]
  while True:
    ok,f=c.read();ok2,k=m.read()
    if not ok or not ok2: break
    a=np.zeros((768,1344),'f');a[g['y']:g['y']+g['h'],g['x']:g['x']+g['w']]=k[g['h']:,:,1]/255.;F.append(f[Y0:Y0+h,X0:X0+w]);A.append(a[Y0:Y0+h,X0:X0+w])
  F=np.stack(F);A=np.stack(A);n=len(F);med=np.median(F[::4],0).astype('u1')
  hsv=np.stack([cv2.cvtColor(f,cv2.COLOR_BGR2HSV) for f in F]);green=((hsv[...,0]>65)&(hsv[...,0]<100)&(hsv[...,1]>70)&(hsv[...,2]<150))
  # feet: bright and standing in front of the darker mat or the warm wall; take a fixed mask from the middle picture by GrabCut, seeded by the alpha seen over time
  mx=np.percentile(A,92,0);gc=np.full((h,w),cv2.GC_BGD,'u1');fx=int(w*.45);gc[:,fx:]=np.where(mx[:,fx:]>.15,cv2.GC_PR_FGD,cv2.GC_PR_BGD);gc[:,fx:][mx[:,fx:]>.9]=cv2.GC_FGD;gc[:int(h*.38)]=cv2.GC_BGD;gc[-4:]=cv2.GC_BGD
  foot=(slice(int(h*.50),int(h*.97)),slice(int(w*.84),int(w*.985)));b=F[n//2][foot].astype('i');white=(b.min(2)>170)&((b.max(2)-b.min(2))<22);t=gc[foot];t[white]=cv2.GC_FGD;gc[foot]=t
  cv2.grabCut(med,gc,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK);leg=((gc==1)|(gc==3)).astype('u1');leg[:,:fx]=0
  pc=cv2.VideoCapture(CAST+('she/' if who.startswith('she') else '')+'idle.mp4');pl=[]
  for _ in range(100):
    ok,q=pc.read()
    if ok and _%10==0: pl.append(q[Y0:Y0+h,X0:X0+w])
  pl=np.median(np.stack(pl),0).astype('f');df=np.abs(cv2.GaussianBlur(med,(0,0),1).astype('f')-cv2.GaussianBlur(pl,(0,0),1));dif=(df.max(2)>16).astype('u1')
  yy=np.arange(h)[:,None]/h;leg=leg*dif*(yy<.985).astype('u1');leg=cv2.morphologyEx(leg,cv2.MORPH_OPEN,np.ones((5,5),'u1'));k,l,s,_=cv2.connectedComponentsWithStats(leg);leg=(l==1+int(np.argmax(s[1:,4]))).astype('f') if k>1 else leg.astype('f');leg=cv2.GaussianBlur(leg,(0,0),1)
  ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h*2}','-r','24','-i','-','-c:v','libx264','-profile:v','main','-preset','slow','-crf','25','-pix_fmt','yuv420p','-movflags','+faststart','-an',f'cut/{who}-2.mp4'],stdin=subprocess.PIPE)
  for i in range(n):
    f=F[i].astype('f');gr=cv2.morphologyEx(green[i].astype('u1'),cv2.MORPH_CLOSE,np.ones((5,5),'u1'));gr=cv2.GaussianBlur(cv2.morphologyEx(gr,cv2.MORPH_OPEN,np.ones((2,2),'u1')).astype('f'),(0,0),.8)
    wall=(hsv[i][...,2]>150)&(hsv[i][...,1]<45);z=np.zeros((h,w),bool);z[:int(h*.72),int(w*.34):]=True;a=A[i].copy();a[wall&z&(leg<.5)]=0;a=np.maximum.reduce([a,leg,np.clip(gr*1.3,0,1)])
    d1=(np.abs(cv2.GaussianBlur(F[i],(0,0),.7).astype('f')-cv2.GaussianBlur(pl,(0,0),.7)).max(2)>17).astype('u1');d1=cv2.morphologyEx(d1,cv2.MORPH_CLOSE,np.ones((3,3),'u1'));d1=cv2.GaussianBlur(d1.astype('f'),(0,0),.8);shoe=np.zeros((h,w),bool);shoe[int(h*.6):,int(w*.79):]=True
    a[:,int(w*.40):]=np.where(shoe,a,np.minimum(a,np.clip(d1*1.5-.2,0,1)))[:,int(w*.40):];a[int(h*.925):,:int(w*.7)]=0
    u,l2,s2,_=cv2.connectedComponentsWithStats((a>.35).astype('u1'));keep=np.isin(l2,[j for j in range(1,u) if s2[j,4]>260]);a=a*cv2.dilate(keep.astype('u1'),np.ones((5,5),'u1'));a=np.clip(a,0,1)
    s3=(a>.5).astype('f')[...,None];bl=cv2.GaussianBlur(f*s3,(0,0),9);d=cv2.GaussianBlur(s3,(0,0),9)[...,None];fill=np.where(d>.01,bl/np.maximum(d,.01),90);kk=np.clip(a[...,None]*1.6,0,1);o=(f*kk+fill*(1-kk)).clip(0,255).astype('u1');ff.stdin.write(np.vstack([o,np.repeat((a*255).astype('u1')[...,None],3,2)]).tobytes())
  ff.stdin.close();ff.wait();print(who,w,h,n)
