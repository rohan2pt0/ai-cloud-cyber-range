"""The filmed trainer without his studio, for the person's own room (moves/cast/cut). Run on our own machine; needs opencv, onnxruntime, ffmpeg and Robust Video Matting (RVM_ONNX)."""
# cut.py OUTDIR NAME...: the trainer without his room: colour on top, how solid he is below, one film (owner 2027-01-01: the filmed trainer in the person's own room)
import json
import os
import subprocess
import sys

import cv2
import numpy as np
import onnxruntime as ort

here=os.path.dirname(os.path.abspath(__file__));src=here+'/../../guiding-map/moves/cast/'
out=sys.argv[1];so=ort.SessionOptions();so.intra_op_num_threads=2;S=ort.InferenceSession(os.environ['RVM_ONNX'],so,providers=['CPUExecutionProvider'])
for n in sys.argv[2:]:
  c=cv2.VideoCapture(src+n+'.mp4');fr=[]
  while True:
    ok,im=c.read()
    if not ok: break
    fr.append(im)
  r=[np.zeros((1,1,1,1),'f')]*4;F=[];A=[]
  for i,im in enumerate([fr[0]]*5+fr):
    t=(im.astype('f')/255)[...,::-1].transpose(2,0,1)[None].copy();o=S.run(None,{'src':t,'r1i':r[0],'r2i':r[1],'r3i':r[2],'r4i':r[3],'downsample_ratio':np.array([0.4],'f')});r=o[2:]
    if i<5: continue
    a=np.clip((o[1][0,0]-.06)/.88,0,1);k,l,st,_=cv2.connectedComponentsWithStats((a>.3).astype('u1'));big=1+int(np.argmax(st[1:,4]))
    near=cv2.dilate((l==big).astype('u1'),np.ones((25,25),'u1'));a=a*near;F.append((np.clip(o[0][0].transpose(1,2,0)[...,::-1],0,1)*255).astype('u1'));A.append((a*255).astype('u1'))
  m=np.max(np.stack(A),0)>90;ys=np.where(m.any(1))[0];xs=np.where(m.any(0))[0];H,W=m.shape
  x0,x1=max(0,xs[0]-10),min(W,xs[-1]+11);y0,y1=max(0,ys[0]-10),min(H,ys[-1]+7);w=(x1-x0)//2*2;h=(y1-y0)//2*2
  ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h*2}','-r','24','-i','-','-c:v','libx264','-profile:v','main','-preset','slow','-crf','25','-pix_fmt','yuv420p','-movflags','+faststart','-an',out+'/'+n.replace('/','-')+'.mp4'],stdin=subprocess.PIPE)
  for f,a in zip(F,A):
    f=f[y0:y0+h,x0:x0+w];a=a[y0:y0+h,x0:x0+w];s=(a>128).astype('f')[...,None];b=cv2.GaussianBlur(f*s,(0,0),9);d=cv2.GaussianBlur(s,(0,0),9)[...,None];fill=np.where(d>.01,b/np.maximum(d,.01),90)
    k=np.clip(a.astype('f')[...,None]/255*1.6,0,1);f=(f*k+fill*(1-k)).clip(0,255).astype('u1');ff.stdin.write(np.vstack([f,np.repeat(a[...,None],3,2)]).tobytes())
  ff.stdin.close();ff.wait();json.dump({'x':int(x0),'y':int(y0),'w':int(w),'h':int(h)},open(out+'/'+n.replace('/','-')+'.json','w'));print(n,w,h,flush=True)
