# Bos bólme → veb: python bospost.py <bo> <pano papka>; aldın post.py bos_d bos_n, keyin bul: bos-i.png (kók — pol), bos-<d|n>-f.jpg (poldaǵı taza jaqtı)
import sys
BO,P=sys.argv[1:3];sys.argv=[sys.argv[0],'x','x'];exec(open('fpost.py').read().split("for s in LST")[0].replace("PF,LY,P,LST=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4:]","").replace("[sys.argv[0],LY,P]","['','x','x']"))
c=allch(f'{BO}/bos_fl.exr');k=next(k for k in c if k.startswith('Diffuse Color'));al=c[k][...,:3];fm=(np.round(c[next(k for k in c if k.startswith('Object Index'))])==9).astype('f4');fm=fm.reshape(fm.shape[:2])
im=np.zeros(fm.shape+(3,),'u1');fd=np.maximum.reduce([np.roll(fm,(i,j),(0,1)) for i in(-1,0,1) for j in(-1,0,1)]);im[...,2]=(blur(fd,1)*255).astype('u1');Image.fromarray(im).resize((2048,1024),Image.BOX).save(f'{P}/bos-i.png',optimize=True)
f2=half(fm);a2=half(al*fm[...,None]);mp=f'{P}/meta.json'
for n in 'dn':
  if not os.path.exists(f'{BO}/bos_flat_{n}.exr'):continue
  C=rd(f'{BO}/bos_flat_{n}.exr')['Combined'];z=fm.shape[0]//C.shape[0];C=half(np.repeat(np.repeat(C,z,0),z,1)*fm[...,None]);w=(f2>.99).astype('f4')[...,None];r=5;N=blur(C*w,r);D=blur(a2*w,r);E=N/np.maximum(D,1e-4);ok=blur(w,r)>.02;E=grow(np.where(ok,E,0),ok[...,0],10)
  fx=float(np.clip(np.percentile(E[w[...,0]>0].max(1),99.8),.3,30));save(np.clip(E/fx,0,1)**(1/2.2),f'{P}/bos-{n}-f.jpg',90);meta=json.load(open(mp));meta[f'bos-{n}-f']=round(fx,3);json.dump(meta,open(mp,'w'));print(n,fx)
