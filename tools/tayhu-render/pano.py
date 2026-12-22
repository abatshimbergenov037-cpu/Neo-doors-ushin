# 360° foto bólme: python pano.py <scene> <flat|portal|slat> <d|n> <eni> <sample> <thread> <out.exr>
import scene as Q
from scene import *
from mathutils import Matrix
SC={'divan':dict(room='sofa',floor='herringbone_parquet',sofa='#cfc6b8',acc='#6e4636'),'yatoq':dict(room='bed',floor='laminate_floor_02',sofa='#d8cfc2',acc='#6f7d6a'),
'tv':dict(room='tv',floor='marble',sofa='#b9b2a6',acc='#5a4a3e'),'as':dict(room='dining',floor='herringbone_parquet'),'ofis':dict(room='office',floor='concrete')}
CAM=(0,-3.55,1.4)
def grey(name,rough=.5,metal=0,v=.5):return mat(name,(v,)*3,rough,metal)
Q.panel_mat=lambda code,o:grey('P'+code,.48)
def aov(m,ch):
  N=m.node_tree.nodes;a=N.new('ShaderNodeOutputAOV');a.aov_name='mask';c=N.new('ShaderNodeCombineColor')
  for i in range(3):c.inputs[i].default_value=float(i==ch)
  m.node_tree.links.new(c.outputs[0],a.inputs[0])
_f=Q.furnish
def turned(fn,cx,cy,rz=180):
  old=set(bpy.data.objects);fn();bpy.context.view_layer.update();T=Matrix.Translation((cx,cy,0))@Matrix.Rotation(R(rz),4,'Z')
  for o in [o for o in bpy.data.objects if o not in old and o.parent is None]:o.matrix_world=T@o.matrix_world
def art(x,y,z,w,h,seed,rz=0):
  m=mat('art',(1,1,1),.8);N=m.node_tree.nodes;L=m.node_tree.links;t=N.new('ShaderNodeTexCoord');n=N.new('ShaderNodeTexNoise');n.noise_dimensions='4D';n.inputs['W'].default_value=seed;n.inputs['Scale'].default_value=1.7;n.inputs['Detail'].default_value=1.2;n.inputs['Distortion'].default_value=.6;L.new(t.outputs['Object'],n.inputs['Vector']);r=N.new('ShaderNodeValToRGB');e=r.color_ramp;e.interpolation='EASE';e.elements[0].position=.36;e.elements[0].color=(*srgb('#e9dfcf'),1);e.elements[1].position=.62;e.elements[1].color=(*srgb('#5b4334'),1)
  for p,c in((.46,'#cdb797'),(.53,'#a9764f')):q=e.elements.new(p);q.color=(*srgb(c),1)
  L.new(n.outputs[0],r.inputs[0]);L.new(r.outputs[0],N['Principled BSDF'].inputs['Base Color']);f=mat('frm',srgb('#2b221b'),.4)
  def g():box(w+.05,.03,h+.05,f,0,-.016,z,.003);box(w,.006,h,mat('pp',srgb('#f4f0e8'),.9),0,-.033,z);box(w-.16,.004,h-.16,m,0,-.037,z)
  turned(g,x,y,rz)
def door(x,y,rz):
  wd=mat('dr',srgb('#e7e2d8'),.42);fr=mat('drf',srgb('#ded8cc'),.45);ch=mat('hn',(.03,.03,.032),.3,1)
  def g():
    box(.86,.03,2.12,wd,0,-.02,1.06,.003)
    for z,h in((.55,.72),(1.5,.98)):
      for a in(-1,1):box(.012,.012,h,fr,a*.3,-.038,z,.004)
      for a in(-1,1):box(.6,.012,.012,fr,0,-.038,z+a*h/2,.004)
    for a in(-1,1):box(.09,.05,2.2,fr,a*.475,-.025,1.1,.004)
    box(1.04,.05,.09,fr,0,-.025,2.21,.004);cyl(.026,.012,ch,.35,-.042,1.02,R(90));box(.13,.016,.018,ch,.3,-.075,1.02,.006);cyl(.008,.05,ch,.35,-.06,1.02,R(90))
  turned(g,x,y,rz)
def furnish(room,d,S,off,rnd,M):
  # mebel barlıq túrde bir orında tursın (portal qıyındısı tolıq kadr menen jalǵanadı)
  _f(room,d,S,-.12,rnd,M);Y=-DP;bpy.context.view_layer.update()
  for o in bpy.data.objects:
    if o.type=='MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.split('.')[0] in('tvb','tvs'):o.location.y+=off+.12
  door(W/2,-4.3,-90);art(W/2,-2.3,1.6,1.15,.8,dict(sofa=2,tv=6,bed=4,dining=9,office=7)[room],-90)
  if room=='sofa':
    def g():
      place('modern_wooden_cabinet',0,-.3,0,0,.95);tw,th=1.3,.74;box(tw,.028,th,mat('tvb',(.01,.01,.01),.3),0,-.03,1.42,.004,3);box(tw-.012,.002,th-.012,mat('tvs',(.004,.004,.005),.08,Coat_Weight=1),0,-.046,1.42)
      place('ceramic_vase_02',-.95,-.28,.645,0,1);books(.85,-.28,.645)
    turned(g,-.35,Y)
  elif room=='tv':
    turned(lambda:_f('sofa1',d,S,-.05,rnd,M),-.2,Y);art(-.75,Y,1.62,.7,.9,3,180);art(.35,Y,1.62,.7,.9,8,180)
  elif room=='bed':
    wd=pbr('ww','wood_floor',2.0,tint=srgb('#a98563'),mixf=.4,rough=.45,bump=.1,rot=R(90))
    def g():
      box(2.6,.56,2.5,M['black'],0,-.28,1.29,.003)
      for i in range(4):box(.643,.022,2.46,wd,-.975+.65*i,-.575,1.3,.003);box(.012,.02,.5,M['black'],-.975+.65*i+(.27 if i%2==0 else -.27),-.595,1.2,.003)
    turned(g,-.7,Y)
  elif room=='dining':
    def g():place('modern_wooden_cabinet',0,-.3,0,0,.95);place('ceramic_vase_04',-.8,-.28,.645,0,1);place('ceramic_vase_02',-.6,-.26,.645,0,.8);books(.7,-.28,.645)
    turned(g,-.3,Y);art(-.3,Y,1.65,1.3,.85,5,180)
  else:
    wd=pbr('sh2','wood_floor',2.0,tint=srgb('#7a4f33'),mixf=.4,rough=.42,bump=.1)
    def g():
      r=random.Random(4);w=2.4
      for a in range(5):box(.03,.34,2.2,wd,-w/2+w*a/4,-.17,1.1,.002)
      for j in range(6):box(w,.34,.03,wd,0,-.17,.05+j*.43,.002)
      box(w,.01,2.2,M['black'],0,-.006,1.1)
      C=[mat('b%d'%i,srgb(c),.65) for i,c in enumerate(('#7d4a36','#39424a','#c9bca4','#5d665f','#8f7a5a','#e4ddcf','#2b2b2d'))]
      for j in range(5):
        for a in range(4):
          x=-w/2+w*a/4+.03;e=x+.54;z=.066+j*.43
          if r.random()<.22:place(r.choice(('ceramic_vase_01','ceramic_vase_04')),x+.27,-.17,z,0,.75);continue
          e-=r.uniform(.02,.25)
          while x<e-.05:t=r.uniform(.018,.045);h=r.uniform(.2,.32);box(t-.002,r.uniform(.16,.22),h,r.choice(C),x+t/2,-.2,z+h/2,.002,1);x+=t
    turned(g,-.35,Y)
Q.furnish=furnish
def buildpano(sc,geo,nt):
  d=dict(SC[sc],p='340',b='224',mix={'flat':'full'}.get(geo,geo),prof='gold',night=nt);Q.D['x']=d
  s=Q.build('x')
  for m in bpy.data.materials:
    b=m.node_tree.nodes.get('Principled BSDF') if m.node_tree else None
    if m.name.startswith('P3') or m.name.startswith('P2'):aov(m,0)
    elif m.name=='wal.001':
      for n in m.node_tree.nodes:
        if n.type=='VALTORGB':n.color_ramp.elements[0].color=(.3,.3,.3,1);n.color_ramp.elements[1].color=(.7,.7,.7,1)
      aov(m,0)
    elif m.name=='gold':b.inputs['Base Color'].default_value=(.8,.8,.8,1);aov(m,1)
    elif m.name=='wall':aov(m,2)
  for o in s.objects:o.visible_camera=True if o.type=='MESH' else o.visible_camera
  box(W,.015,.08,bpy.data.materials['ceil'],0,-DP+.0075,.04,.003)
  c=s.camera;c.data.type='PANO';c.data.panorama_type='EQUIRECTANGULAR';c.data.shift_y=0;c.data.dof.use_dof=False;c.location=CAM;c.rotation_euler=(R(90),0,0)
  # artqı jaq: jumsaq jaqtı
  v=s.view_layers[0];a=v.aovs.add();a.name='mask';a.type='COLOR'
  return s
if __name__=='__main__':
  sc,geo,nt,w,sm,th,out=sys.argv[1:8];t=time.time();s=buildpano(sc,geo,nt=='n');r=s.render;r.threads=int(th);r.resolution_x=int(w);r.resolution_y=int(w)//2;s.cycles.samples=int(sm);s.cycles.adaptive_threshold=.02
  f=r.image_settings
  if os.environ.get('CUT'):
    r.use_border=r.use_crop_to_border=True;r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=map(float,os.environ['CUT'].split(','))
  if out.endswith('exr'):f.media_type='MULTI_LAYER_IMAGE';f.file_format='OPEN_EXR_MULTILAYER';f.color_depth='16';f.exr_codec='ZIP'
  print('built',time.time()-t,flush=True);r.filepath=AB(out);bpy.ops.render.render(write_still=True);print('done',sc,geo,nt,time.time()-t,flush=True)
