# Ólshem ózgeriwi ushın qosımsha qabatlar: python layer.py <scene> <flat|portal|slat> <d|n> <id|bg> <eni> <sample> <thread> <out.exr>
#  id — tereńlik hám mebel nomeri (1 sample); bg — mebel kameraǵa kórinbeydi, sayası hám jaqtısı qaladı
from pano import *
import pano as PN
ART=set()
def keep(fn):
  def g(*a,**k):
    o=set(bpy.data.objects);r=fn(*a,**k);ART.update(x.name for x in bpy.data.objects if x not in o);return r
  return g
PN.art=keep(PN.art);PN.door=keep(PN.door);Q.rug=keep(Q.rug);furn=set();_g=Q.furnish
def f2(*a):
  o=set(bpy.data.objects);_g(*a);furn.update(x.name for x in bpy.data.objects if x not in o)
Q.furnish=f2
# topar: 1 aldıńǵı orta, 2 ortadaǵı stol, 3 oń kreslo, 4 oń ósimlik, 5 shep múyesh, 6/7 shep/oń tumba, 8 artqı
def group(room,x,y):
  if y<-4.55:return 8
  if room=='bed' and y>-1 and 1.15<abs(x)<1.8:return 6 if x<0 else 7
  if y>-1.1 and abs(x)>1.35:return 4 if x>0 else 5
  if y<-1.3 and x>1.05:return 3
  if room in('dining',):return 2
  if room=='bed':return 1
  return 2 if y<-1.35 else 1
def center(o,dg):
  e=o.evaluated_get(dg);P=[e.matrix_world@Vector(c) for c in e.bound_box];return [(min(p[i] for p in P)+max(p[i] for p in P))/2 for i in range(3)]
if __name__=='__main__':
  sc,geo,nt,md,w,sm,th,out=sys.argv[1:9];t=time.time();s=buildpano(sc,geo,nt=='n');room=SC[sc]['room'];bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();log={}
  for o in s.objects:
    o.pass_index=0
    if o.name in furn and o.name not in ART and o.type in('MESH','CURVE'):
      root=o
      while root.parent:root=root.parent
      c=center(o,dg)
      if root is not o:c[0],c[1]=root.matrix_world.translation[:2]
      if o.hide_render or abs(c[2])>10:continue
      o.pass_index=group(room,c[0],c[1]);log.setdefault(o.pass_index,[]).append((o.name,round(c[0],2),round(c[1],2)))
      if md=='bg':o.visible_camera=False
  if md=='id':
    for k in sorted(log):print('G',k,log[k][:14])
  r=s.render;r.threads=int(th);r.resolution_x=int(w);r.resolution_y=int(w)//2;y=s.cycles;y.samples=int(sm);y.adaptive_threshold=.02;v=s.view_layers[0]
  if md=='id':
    y.use_denoising=False;y.use_adaptive_sampling=False;y.max_bounces=0;y.pixel_filter_type='BOX';y.filter_width=.01;v.use_pass_object_index=True;v.use_pass_position=True
    for o in s.objects:
      if o.type=='LIGHT':o.hide_render=True
  if os.environ.get('CUT'):
    r.use_border=r.use_crop_to_border=True;r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=map(float,os.environ['CUT'].split(','))
  f=r.image_settings;f.media_type='MULTI_LAYER_IMAGE';f.file_format='OPEN_EXR_MULTILAYER';f.color_depth='32' if md=='id' else '16';f.exr_codec='ZIP'
  print('built',time.time()-t,flush=True);r.filepath=AB(out);bpy.ops.render.render(write_still=True);print('done',sc,geo,nt,md,time.time()-t,flush=True)
