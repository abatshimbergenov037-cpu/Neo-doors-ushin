# layer.py EXR → veb: <scene>-i.png (r: mebel nomeri*28, g: mebel maskası keńeytilgen), <scene>-v.bin (tereńlik toru), <id>-h.jpg/-hl.jpg/-hm.png (mebelsiz qabat, 2048)
#   python lpost.py ly <pano papka> id|bg <scene[p]|scene_d> …
import sys
D,P,MD,LST=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4:]
_a=sys.argv;sys.argv=[_a[0],D,P];S0=open('post.py').read().split("import json,os")[0];exec(S0);import json,os
C0=np.array([0,-3.55,1.4],'f4');GW,GH=1024,512
def blur(m,r):
  for ax in(0,1):
    c=np.cumsum(np.concatenate([np.take(m,range(-r-1,0),ax),m,np.take(m,range(0,r),ax)],ax),ax);n=m.shape[ax];m=(np.take(c,range(2*r+1,2*r+1+n),ax)-np.take(c,range(0,n),ax))/(2*r+1)
  return m
def ids(s):
  ch={}
  for q in OpenEXR.File(f'{D}/{s}_id.exr').parts:
    for k,v in q.channels.items():ch[k]=v.pixels
  I=np.round(ch['ViewLayer.Object Index.X']).astype('i4');X=np.stack([ch['ViewLayer.Position.'+c] for c in'XYZ'],2);Z=np.linalg.norm(X-C0,axis=2);H,W=I.shape
  I[(I==2)&(X[...,1]<-4.1)]=8
  m=(I>0).astype('f4');g=np.clip(blur(m,6)*13*3,0,1);g=np.clip(blur(g,4),0,1)
  Image.fromarray(np.stack([I*28,np.round(g*15)*17,I*0],2).astype('u1')).save(f'{P}/{s}-i.png',optimize=True)
  # tor: hár mebel ushın óz tóbeleri, sheti 2 kletka sozılǵan
  out=[];q=W/GW;n=(GW+1)*(GH+1);sh=(GH+1,GW+1)
  def nb(a):a=np.pad(a,1);return [a[1+dy:GH+2+dy,1+dx:GW+2+dx] for dy in(-1,0,1) for dx in(-1,0,1)]
  yy,xx=np.mgrid[0:H,0:W];fi=(np.round((yy+.5)/q).astype(int)*(GW+1)+np.round((xx+.5)/q).astype(int));iz=1/Z
  for k in range(1,9):
    t=I==k
    if not t.any():continue
    f=fi[t];z=iz[t];mx=np.zeros(n);np.maximum.at(mx,f,z);u=z>mx[f]*.955;c=np.bincount(f[u],minlength=n);v=np.where(c>0,np.bincount(f[u],z[u],minlength=n)/np.maximum(c,1),0).reshape(sh);ok=(c>0).reshape(sh)
    for A_ in(v,ok):A_[:,0]=np.where(ok[:,0],A_[:,0],A_[:,GW]);A_[:,GW]=A_[:,0]
    def step(v,ok):
      w=[x*o for x,o in zip(nb(v),nb(ok*1.))];c=sum(nb(ok*1.));nw=~ok&(c>0);return np.where(nw,sum(w)/np.maximum(c,1),v),ok|nw
    for _ in range(2):v,ok=step(v,ok)
    j,i=np.nonzero(ok&(v>0));out.append(np.stack([i,j,np.round(1/v[j,i]*6000),np.full(len(i),k)],1).astype('<u2'))
  o=np.concatenate(out);o.tofile(f'{P}/{s}-v.bin');print(s,len(o),flush=True)
def bg(a):
  s,n=a.split('_');ev=1.8 if n=='n' else .95;meta=json.load(open(f'{P}/meta.json'));base={}
  for g,A,L,M in go(s,n):
    k=f'{s}-{g}-{n}';iid='tvp' if (s,g)==('tv','portal') else s
    if iid not in base:
      m=np.asarray(Image.open(f'{P}/{iid}-i.png'))[...,1].astype('f4')/255;H,W=A.shape[:2];m=m.reshape(H,m.shape[0]//H,W,-1).max((1,3));base[iid]=blur(m,6)>0
    t=base[iid][...,None];lm=meta[k]['lmax'];gy=np.array([.5],'f4')
    save(np.where(t,tone(A,ev),gy),f'{P}/{k}-h.jpg',86);save(np.where(t,np.clip(L/lm,0,1)**(1/2.2),gy),f'{P}/{k}-hl.jpg',88)
    Image.fromarray((np.round(M*15)*17*t).astype('u1')).save(f'{P}/{k}-hm.png',optimize=True);print(k,flush=True)
for a in LST:(ids if MD=='id' else bg)(a)
