# EXR → veb: <scene>_<n>.jpg (kórinis), l_*.jpg (panel jaqtısı), m_*.png (maska)
import sys,OpenEXR,numpy as np
from PIL import Image
src,dst=sys.argv[1],sys.argv[2]
def rd(p):
  o={}
  for q in OpenEXR.File(p).parts:
    for k,v in q.channels.items():o[k.split('.')[-1]]=np.nan_to_num(v.pixels[...,:3].astype('f4'))
  return o
CUT=(.36,.64,.33,.7);LMAX=6.
def grow(a,k,n):  # belgili piksellerdi n piksel sırtqa sozıw
  a=a*k[...,None];k=k.astype('f4')
  for _ in range(n):
    S=0;K=0
    for ax,d in((0,1),(0,-1),(1,1),(1,-1)):S=S+np.roll(a*k[...,None],d,ax);K=K+np.roll(k,d,ax)
    new=(k==0)&(K>0);a=np.where(new[...,None],S/np.maximum(K,1)[...,None],a);k=np.where(new,1,k).astype('f4')
  return a
def go(s,n):
  F=rd(f'{src}/{s}_flat_{n}.exr');H,W=F['Combined'].shape[:2]
  import os
  for g in('flat','portal','slat'):
    if g=='flat':C,M=F['Combined'],F['mask']
    else:
      if not os.path.exists(f'{src}/{s}_{g}_{n}.exr'):continue
      P=rd(f'{src}/{s}_{g}_{n}.exr');h,w=P['Combined'].shape[:2];x0=round(CUT[0]*W);y0=round((1-CUT[3])*H);C=F['Combined'].copy();M=F['mask'].copy()
      e=max(8,W//64);ax=np.minimum(np.arange(w),np.arange(w)[::-1]);ay=np.minimum(np.arange(h),np.arange(h)[::-1]);a=np.clip(np.minimum(ax[None],ay[:,None])/e,0,1);a=(a*a*(3-2*a))[...,None]
      C[y0:y0+h,x0:x0+w]=C[y0:y0+h,x0:x0+w]*(1-a)+P['Combined']*a;M[y0:y0+h,x0:x0+w]=np.where(a>.5,P['mask'],M[y0:y0+h,x0:x0+w])
    M=np.clip(M,0,1);t=M.sum(2);M=M/np.maximum(t,1)[...,None];t=M.sum(2)
    # 0.5 sur / .8 metall / aq diywal albedosına bólinedi → taza jaqtı
    wall=np.array([.8148,.7758,.7011],'f4')
    k=(M*np.array([.5,.8,0],'f4')).sum(2)[...,None]+M[...,2:]*wall;hi=t>.97
    L=np.where(hi[...,None],C/np.maximum(k,.05),0);Lf=grow(L,hi,6)
    yield g,C,Lf,M
def tone(x,ev):
  T=np.asarray(Image.open('lut.png'),'f4')/255;T=T.reshape(32,32,32,3) # [g][b][r]
  v=np.clip((np.log2(np.maximum(x*2**ev,1e-5))+10)/16,0,1)*31;b=np.minimum(v.astype(int),30);f=v-b;o=0
  for dr in(0,1):
    for dg in(0,1):
      for db in(0,1):
        w=(f[...,0] if dr else 1-f[...,0])*(f[...,1] if dg else 1-f[...,1])*(f[...,2] if db else 1-f[...,2]);o=o+w[...,None]*T[b[...,1]+dg,b[...,2]+db,b[...,0]+dr]
  return o
def save(a,p,q):Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(p,quality=q,optimize=True,progressive=True)
import json,os
os.makedirs(dst,exist_ok=True);mp=f'{dst}/meta.json';meta=json.load(open(mp)) if os.path.exists(mp) else {}
for a in sys.argv[3:]:
  s,n=a.split('_');ev=(1.8 if n=='n' else .95)-(.3 if s=='bos' else 0)
  for g,A,L,M in go(s,n):
    k=f'{s}-{g}-{n}';t=M.sum(2)>.5;lm=float(np.clip(np.percentile(L[t].max(1),99.7),1,8));meta[k]=dict(lmax=round(lm,3),ev=ev)
    save(tone(A,ev),f'{dst}/{k}.jpg',87)
    save((np.clip(L/lm,0,1))**(1/2.2),f'{dst}/{k}-l.jpg',90)
    Image.fromarray((np.round(M*15)*17).astype('u1')).save(f'{dst}/{k}-m.png',optimize=True);print(k,lm)
json.dump(meta,open(mp,'w'))
