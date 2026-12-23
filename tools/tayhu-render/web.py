# pano/<saxna>-<túr>-<d|n>: tolıq (.webp, -l, -m) hám tez ashılatuǵın 2048 nusqası (-s, -ls, -ms): python web.py <exr> <pano> divan_d …
import sys
a=sys.argv[3:];src0,dst0=sys.argv[1:3];sys.argv=[sys.argv[0],src0,dst0];exec(open('post.py').read().split('import json,os')[0]);import json,os
meta=json.load(open(f'{dst}/meta.json'))
Q=dict(a=int(os.environ.get('QA','84')),l=int(os.environ.get('QL','86')))
def half(x):h,w=x.shape[:2];return x.reshape(h//2,2,w//2,2,3).mean((1,3))
def w(x,p,**k):Image.fromarray((np.clip(x,0,1)*255+.5).astype('u1')).save(p,'WEBP',method=5,**k);return os.path.getsize(p)//1024
for s in a:
  s,n=s.split('_')
  for g,A,L,M in go(s,n):
    k=f'{s}-{g}-{n}';e=meta[k];I=tone(A,e['ev']);l=np.clip(L/e['lmax'],0,1)**(1/2.2);p=f'{dst}/{k}'
    z=[w(I,p+'.webp',quality=Q['a']),w(l,p+'-l.webp',quality=Q['l']),w(np.round(M*15)/15,p+'-m.webp',lossless=True),w(half(I),p+'-s.webp',quality=78),w(half(l),p+'-ls.webp',quality=70),w(np.round(half(M)*15)/15,p+'-ms.webp',lossless=True)]
    d='-'
    if os.path.exists(p+'.jpg'):
      f=lambda q:np.asarray(Image.open(q).convert('RGB'),'f4')/255
      j=f(p+'.jpg');d='jpg-exr %.4f webp-exr %.4f | L %.4f %.4f'%(np.abs(j-I).mean(),np.abs(f(p+'.webp')-I).mean(),np.abs(f(p+'-l.jpg')-l).mean(),np.abs(f(p+'-l.webp')-l).mean())
    print(k,z,d,flush=True)
