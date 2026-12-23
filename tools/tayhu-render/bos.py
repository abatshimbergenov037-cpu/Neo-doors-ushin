# Bos bólme (esiksiz, aynasız, mebelsiz): python bos.py <geo> <d|n> <eni> <sample> <thread> <out.exr> [env|fl]
from pano import *
import pano as PN
SC['bos']=dict(room='none',floor='laminate_floor_02')
def none(*a,**k):pass
Q.furnish=none;_c=Q.curtains;CU=set()
def cur(*a):
  o=set(bpy.data.objects);_c(*a);CU.update(x.name for x in bpy.data.objects if x not in o)
Q.curtains=cur
def make(geo,nt,env=False):
  s=buildpano('bos',geo,nt)
  for o in list(s.objects):
    if o.name in CU:
      bpy.data.objects.remove(o);continue
    elif o.type=='MESH' and not env and o.data.materials and o.data.materials[0] and (o.data.materials[0].name.split('.')[0]=='fr' or abs(o.location.x+W/2-.0075)<1e-4 and abs(o.location.z-.04)<1e-4):bpy.data.objects.remove(o);continue
    elif o.type=='LIGHT' and o.data.type=='SUN':o.data.energy=0
    elif o.type=='LIGHT' and o.name.startswith('win') and not nt:o.data.energy=210
  if not nt and not env:
    for n in s.world.node_tree.nodes:
      if n.type=='MAPPING':n.inputs['Rotation'].default_value=(0,0,R(float(os.environ.get('SUN','40'))))
  if not env:
    # ayna ornındaǵı diywal: tek kamera kóredi, jaqtıǵa tásir etpeydi
    me=bpy.data.meshes.new('patch');a,b,c,e=-4.02,-1.23,0,H;x=-W/2+.0006;me.from_pydata([(x,a,c),(x,b,c),(x,b,e),(x,a,e)],[],[(0,1,2,3)]);me.materials.append(bpy.data.materials['wall']);o=link(bpy.data.objects.new('patch',me))
    for k in('diffuse','glossy','transmission','shadow','volume_scatter'):setattr(o,'visible_'+k,False)
  box(.015,DP,.08,bpy.data.materials['ceil'],-W/2+.0075,-DP/2,.04,.003);return s
if __name__=='__main__':
  geo,nt,w,sm,th,out=sys.argv[1:7];md=sys.argv[7] if len(sys.argv)>7 else '';t=time.time();s=make(geo,nt=='n',md=='env');r=s.render;r.threads=int(th);r.resolution_x=int(w);r.resolution_y=int(w)//2;y=s.cycles;y.samples=int(sm);y.adaptive_threshold=.02;f=r.image_settings;f.media_type='MULTI_LAYER_IMAGE';f.file_format='OPEN_EXR_MULTILAYER';f.color_depth='16';f.exr_codec='ZIP';v=s.view_layers[0]
  if md=='env':s.camera.location=(0,-2.4,1.0)
  if md=='fl':
    for o in s.objects:
      o.pass_index=0
      if o.type=='MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.split('.')[0]=='fl':o.pass_index=9
      if o.type=='LIGHT':o.hide_render=True
    y.use_denoising=False;y.use_adaptive_sampling=False;y.max_bounces=0;y.pixel_filter_type='BOX';y.filter_width=.01;v.use_pass_object_index=True;v.use_pass_diffuse_color=True
  if os.environ.get('CUT'):
    r.use_border=r.use_crop_to_border=True;r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=map(float,os.environ['CUT'].split(','))
  r.filepath=AB(out);bpy.ops.render.render(write_still=True);print('done',geo,nt,md,time.time()-t,flush=True)
