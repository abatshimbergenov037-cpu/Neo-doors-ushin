# Poldıń taza jaqtısı: python fpost.py <pf> <ly> <pano papka> <scene> … → <scene>-<d|n>-f.jpg (2048), <scene>-i.png kók kanalı — pol maskası
import sys
PF,LY,P,LST=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4:]
sys.argv=[sys.argv[0],LY,P];exec(open('post.py').read().split("import json,os")[0]);import json,os
def allch(p):
  o={}
  for q in OpenEXR.File(p).parts:
    for k,v in q.channels.items():o[k.replace('ViewLayer.','')]=np.nan_to_num(v.pixels.astype('f4'))
  return o
def half(a):return (a[::2,::2]+a[1::2,::2]+a[::2,1::2]+a[1::2,1::2])/4
def blur(m,r):
  for ax in(1,0):
    n=m.shape[ax];q=np.concatenate([np.take(m,range(n-r-1,n),1),m,np.take(m,range(0,r),1)],1) if ax else np.concatenate([np.repeat(m[:1],r+1,0),m,np.repeat(m[-1:],r,0)],0)
    c=np.cumsum(q.astype('f8'),ax);m=((np.take(c,range(2*r+1,2*r+1+n),ax)-np.take(c,range(0,n),ax))/(2*r+1)).astype('f4')
  return m
for s in LST:
  c=allch(f'{LY}/{s}_fl.exr');k=next(k for k in c if k.startswith('Diffuse Color'));al=c[k][...,:3];fm=(np.round(c[next(k for k in c if k.startswith('Object Index'))])==9).astype('f4');fm=fm.reshape(fm.shape[:2])
  for iid in((s,'tvp') if s=='tv' else (s,)):
    im=np.asarray(Image.open(f'{P}/{iid}-i.png').convert('RGB')).copy();fd=np.maximum.reduce([np.roll(fm,(i,j),(0,1)) for i in(-1,0,1) for j in(-1,0,1)]);im[...,2]=(blur(fd,1)*255).astype('u1');Image.fromarray(im).save(f'{P}/{iid}-i.png',optimize=True)
  obj=im[...,1].astype('f4')/255;mp=f'{P}/meta.json';o2=half(obj);f2=half(fm);a2=half(al*fm[...,None])
  for n in 'dn':
    C=half(rd(f'{PF}/{s}_flat_{n}.exr')['Combined']*fm[...,None]);B=rd(f'{LY}/{s}_flat_{n}.exr')['Combined']*f2[...,None];t=np.clip(o2*4,0,1)[...,None];C=C*(1-t)+B*t
    w=(f2>.99).astype('f4')[...,None];num=C*w;den=a2*w
    # 1) naǵıstı joyıw: jaqtı = orta(C)/orta(reń); 2) shetlerin sırtqa sozıw
    r=5;N=blur(num,r);D=blur(den,r);E=N/np.maximum(D,1e-4);E=np.where(blur(w,r)>.02,E,0);E=grow(E,(blur(w,r)>.02)[...,0],10)
    Y=E@np.array([.3,.6,.1],'f4');Y=Y[...,None];cold=E[...,2:]>E[...,:1];E=np.where(cold,Y+(E-Y)*.3,E) # kók shaǵılısıw jańa polǵa ótpesin
    fx=float(np.clip(np.percentile(E[w[...,0]>0].max(1),99.8),.3,30));save(np.clip(E/fx,0,1)**(1/2.2),f'{P}/{s}-{n}-f.jpg',90)
    meta=json.load(open(mp));meta[f'{s}-{n}-f']=round(fx,3);json.dump(meta,open(mp,'w'));print(s,n,fx,np.median(E[w[...,0]>0]),flush=True)
