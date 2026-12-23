# mebel/ papkasın jıynaw: python mbout.py <mb> <bo> <tayhu-3d>
import sys
MB,BO,S=sys.argv[1:4];sys.argv=[sys.argv[0],'x','x'];exec(open('post.py').read().split("import json,os")[0]);import json,os,shutil,glob
import bpy
D=f'{S}/mebel';os.makedirs(D,exist_ok=True);Z={}
for f in sorted(glob.glob(f'{MB}/*.json')):
  k=os.path.basename(f)[:-5];Z[k]=json.load(open(f))
  for q in('.bin','-c.jpg','-n.jpg','-o.jpg','-s.png'):
    p=f'{MB}/{k}{q}'
    if q in('-c.jpg','-o.jpg') and Z[k]['t']:
      a=np.asarray(Image.open(p)).astype('f4');b=a.max(2)<9;a[b]=a[~b].mean(0);Image.fromarray(a.astype('u1')).save(f'{D}/{k}{q}',quality=84,optimize=True,progressive=True);continue
    if os.path.exists(p) and not(q=='-s.png' and 's' not in Z[k]) and not(q.endswith('jpg') and not Z[k]['t']):shutil.copy(p,f'{D}/{k}{q}')
E={}
for n,h,ev in(('d','greenwich_park',.95),('n','courtyard_night',1.8)):
  c=rd(f'{BO}/env_{n}.exr')['Combined'];c=c.reshape(c.shape[0]//2,2,c.shape[1]//2,2,3).mean((1,3));m=min(60.,float(c.max()));E[n]=round(m,3);Image.fromarray((np.clip(c/m,0,1)**.25*255+.5).astype('u1')).save(f'{D}/env-{n}.png',optimize=True)
  im=bpy.data.images.load(os.path.abspath(f'as/{h}.hdr'));W,H=im.size;a=np.empty(W*H*4,'f4');im.pixels.foreach_get(a);a=a.reshape(H,W,4)[::-1,:,:3];print(n,W,H,np.median(a),m)
  a=np.roll(a,W//6,1)*(.95 if n=='d' else .3);a=a.reshape(1024,H//1024,2048,W//2048,3).mean((1,3)) if H>1024 else a;save(tone(a,ev),f'{D}/out-{n}.jpg',84)
open(f'{S}/js/mebel.js','w').write('// tools/tayhu-render/mbout.py jazǵan: modellerdiń ólshemleri (metr) hám jaqtı kartasınıń eń úlken máni\nexport const SIZE = '+json.dumps(Z,separators=(',',':')).replace('"','')+';\nexport const ENV = '+json.dumps(E).replace('"','')+';\n')
# túngi kórinis: kúndizgi baǵ ay jaqtısında (túngi HDRI de garaj hawlısı kórinedi)
import numpy as _n
from PIL import Image as _I
_p='/home/user/Neo-doors-ushin/tayhu-3d/mebel/out-'
_a=_n.asarray(_I.open(_p+'d.jpg').convert('RGB'),float)/255
_l=(_a**2.2)@[.25,.6,.15];_g=(_l[...,None]*.6+_a**2.2*.4)*_n.array([.055,.085,.15])
_I.fromarray((_n.clip(_g,0,1)**(1/2.2)*255+_n.random.rand(*_g.shape)).clip(0,255).astype('uint8')).save(_p+'n.jpg',quality=88)
