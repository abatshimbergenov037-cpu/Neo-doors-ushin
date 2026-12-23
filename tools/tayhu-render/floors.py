# Pol súwretleri (Poly Haven, CC0) → floors/<id>.jpg: python floors.py <as papka> <dst>
import sys,os,numpy as np
from PIL import Image
src,dst=sys.argv[1:3];os.makedirs(dst,exist_ok=True)
lin=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
enc=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,0,None)**(1/2.4)-.055)
hx=lambda h:lin(np.array([int(h[i:i+2],16) for i in(1,3,5)])/255)
# id: fayl, ortasha reń, qarama-qarsılıq, óz reń úlesi, burıw
L={'oak':('laminate_floor_02','#b88f60',.9,.35,1),'walnut':('laminate_floor_02','#7d5337',1.1,.3,1),'wenge':('laminate_floor_02','#432f23',1.1,.2,1),'grey':('laminate_floor_02','#a5a099',.9,.1,1),'white':('laminate_floor_02','#cbc2b3',.6,.15,1),
'parket':('herringbone_parquet',None,1,1,0),'marble':('marble_01','#cfcbc4',.7,.1,0),'graphite':('marble_01','#4c4844',1.1,0,0),'beton':('brushed_concrete','#a3a09b',1,.2,0)}
for k,(f,c,ct,own,rot) in L.items():
  a=Image.open(f'{src}/{f}/d.jpg').convert('RGB').resize((1024,1024),Image.LANCZOS);x=lin(np.asarray(a,'f8')/255)
  if rot:x=np.rot90(x)
  if c:
    m=x.mean((0,1));l=(x@[.2126,.7152,.0722]);l=(l/l.mean())**ct;ch=(x/m)/(x/m).mean(2,keepdims=True);x=hx(c)*l[...,None]*(1+own*(ch-1))
  Image.fromarray((np.clip(enc(np.clip(x,0,1)),0,1)*255+.5).astype('u1')).save(f'{dst}/{k}.jpg',quality=86,optimize=True)
