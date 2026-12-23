# mebel modellerin jeńilletiw: <atı>.bin → betleri hám noqatları ayırma (delta) kórinisinde (gzip jaqsı qısadı), súwretler webp
#   python pack.py <mb> <tayhu-3d>
import sys,json,os,glob,gzip,io,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
MB,S=sys.argv[1:3];D=f'{S}/mebel'
def zz(a,bits):  # signed ayırma → belgisiz, baytlarǵa bólingen
  m=1<<bits;d=(np.diff(a.astype('i8'),axis=0,prepend=0)+m//2)%m-m//2;z=((d<<1)^(d>>63)).astype('u8')&(m-1);z=z.astype(f'u{bits//8}')
  return b''.join(((z>>(8*i))&255).astype('u1').T.tobytes() for i in range(bits//8))
def weld(P,N,E,I):  # bir orındaǵı, baǵıtı jaqın noqatlardı biriktiriw (japıraqlar: ekewden kóp bólek saqlanbaydı)
  p=(P.astype('i8')+8)>>4;key=(p[:,0]<<40)|(p[:,1]<<20)|p[:,2];nv=N.view('i1').astype('f4')/127;o=np.argsort(key,kind='stable');M=np.empty(len(P),'i8');A=[];i=0;K=key[o]
  while i<len(o):
    j=i
    while j<len(o) and K[j]==K[i]:j+=1
    G=[]
    for v in o[i:j]:
      for g in G:
        if nv[g[0]]@nv[v]>.55:g.append(v);break
      else:G.append([v])
    for g in G:M[g]=len(A);A.append(g)
    i=j
  n=np.array([nv[g].mean(0) for g in A]);n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-6)
  I=M[I].reshape(-1,3);I=I[(I[:,0]!=I[:,1])&(I[:,1]!=I[:,2])&(I[:,0]!=I[:,2])].ravel()
  return np.array([P[g[0]] for g in A]).astype('u2'),np.round(n*127).astype('i1').view('u1').copy(),(np.round(np.array([E[g].mean(0) for g in A])/4)*4).clip(0,255).astype('u1'),I
def one(f):
  k=os.path.basename(f)[:-5];s=json.load(open(f));b=open(f'{MB}/{k}.bin','rb').read();n,ni=s['v'],s['i']
  P=np.frombuffer(b,'u2',n*3).reshape(n,3);N=np.frombuffer(b,'u1',n*3,n*6).reshape(n,3);E=np.frombuffer(b,'u1',n*4,n*9).reshape(n,4);at=-(-n*13//4)*4;big=n>=65536;I=np.frombuffer(b,'u4' if big else 'u2',ni,at).astype('i8')
  if not s['t']:P,N,E,I=weld(P,N,E,I);n=len(P);s['i']=ni=len(I);nb0=n
  # noqatlar bette birinshi ushırasıw tártibinde
  _,first=np.unique(I,return_index=True);order=I[np.sort(first)];mp=np.zeros(n,'i8');mp[order]=np.arange(len(order));I=mp[I];P,N,E=P[order],N[order],E[order];n=len(order)
  # indeks: usı waqıtqa shekemgi eń úlken nomerden qansha artta
  hi=np.maximum.accumulate(np.concatenate([[-1],I]))[:-1];c=(hi+1-I).astype('u4');nb=4 if n>=65536 else 2
  ib=b''.join(((c>>(8*i))&255).astype('u1').tobytes() for i in range(nb))
  if s['t']:eb=zz(np.frombuffer(E.tobytes(),'u2').reshape(n,2),16)
  else:eb=zz(E,8)
  o=zz(P,16)+zz(N,8)+eb+ib;s['v']=n;open(f'{D}/{k}-g.bin','wb').write(o);r=[len(gzip.compress(b,6))//1024,len(gzip.compress(o,6))//1024]
  if s['t']:
    for q in'cno':
      a=Image.open(f'{MB}/{k}-{q}.jpg').convert('RGB')
      if q!='n':x=np.asarray(a).astype('f4');m=x.max(2)<9;x[m]=x[~m].mean(0);a=Image.fromarray(x.astype('u1'))
      p=f'{D}/{k}-{q}.webp';a.save(p,'WEBP',quality=dict(c=84,n=88,o=80)[q],method=5);w=min(1024 if a.width>1024 else 512,a.width);h=a.height*w//a.width;l=f'{D}/{k}-{q}s.webp';a.resize((w,h),Image.LANCZOS).save(l,'WEBP',quality=dict(c=80,n=84,o=74)[q],method=6);r+=[q,os.path.getsize(f'{MB}/{k}-{q}.jpg')//1024,os.path.getsize(p)//1024,os.path.getsize(l)//1024]
  return k,r,(n,ni)
if __name__=='__main__':
  V={}
  with ThreadPoolExecutor(4) as x:
    for k,r,n in x.map(one,sorted(glob.glob(f'{MB}/*.json'))):V[k]=n;print(k,*n,*r,flush=True)
  import re
  j=open(f'{S}/js/mebel.js').read()
  for k,(n,ni) in V.items():j,c=re.subn(r'(\b'+k+r':\{[^}]*?,v:)\d+(,i:)\d+',lambda m:f'{m[1]}{n}{m[2]}{ni}',j,count=1);assert c==1,k
  open(f'{S}/js/mebel.js','w').write(j)
  for k in V:
    for e in('.bin','-c.jpg','-n.jpg','-o.jpg'):
      if os.path.exists(f'{D}/{k}{e}'):os.remove(f'{D}/{k}{e}')
