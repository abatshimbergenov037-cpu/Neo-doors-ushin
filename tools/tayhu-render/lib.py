import bpy,os,math,random,bmesh
from mathutils import Vector,noise
R=math.radians;AB=os.path.abspath;FIN=os.path.join(os.path.dirname(AB(__file__)),'../../tayhu-3d/panels')
def reset():
  bpy.ops.wm.read_factory_settings(use_empty=True);return bpy.context.scene
def link(o):bpy.context.scene.collection.objects.link(o);return o
def img(p,data=False):
  i=bpy.data.images.load(p,check_existing=True)
  if data:i.colorspace_settings.name='Non-Color'
  return i
def mat(name,col=(.8,.8,.8),rough=.5,metal=0,**k):
  m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
  b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
  for n,v in k.items():b.inputs[n.replace('_',' ')].default_value=v
  return m
def srgb(h):
  h=h.lstrip('#');f=lambda c:c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4
  return tuple(f(int(h[i:i+2],16)/255) for i in(0,2,4))
def pbr(name,t,size,tint=None,mixf=1.,rough=None,bump=1.,uv=False,sheen=0,rot=0,val=1,sat=1,coat=0):
  m=mat(name);N=m.node_tree.nodes;L=m.node_tree.links;b=N['Principled BSDF']
  c=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1/size,)*3;mp.inputs['Rotation'].default_value=(0,0,rot)
  L.new(c.outputs['UV' if uv else 'Object'],mp.inputs[0])
  def T(f,data):
    n=N.new('ShaderNodeTexImage');n.image=img(AB(f'as/{t}/{f}.jpg'),data)
    if not uv:n.projection='BOX';n.projection_blend=.25
    L.new(mp.outputs[0],n.inputs[0]);return n
  d=T('d',False);h=N.new('ShaderNodeHueSaturation');h.inputs['Value'].default_value=val;h.inputs['Saturation'].default_value=sat;L.new(d.outputs[0],h.inputs['Color']);out=h.outputs[0]
  if tint:
    bw=N.new('ShaderNodeRGBToBW');L.new(out,bw.inputs[0]);mx=N.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs['Factor'].default_value=1
    mr=N.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=.0;mr.inputs['From Max'].default_value=mixf;mr.clamp=False;L.new(bw.outputs[0],mr.inputs[0]);cc=N.new('ShaderNodeCombineColor')
    for i in range(3):L.new(mr.outputs[0],cc.inputs[i])
    L.new(cc.outputs[0],mx.inputs['A']);mx.inputs['B'].default_value=(*tint,1);out=mx.outputs['Result']
  L.new(out,b.inputs['Base Color'])
  r=T('r',True)
  if rough is None:L.new(r.outputs[0],b.inputs['Roughness'])
  else:
    mr=N.new('ShaderNodeMapRange');mr.inputs['To Min'].default_value=rough*.75;mr.inputs['To Max'].default_value=min(1,rough*1.3);L.new(r.outputs[0],mr.inputs[0]);L.new(mr.outputs[0],b.inputs['Roughness'])
  if uv:
    n=T('n',True);nm=N.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=bump;L.new(n.outputs[0],nm.inputs['Color']);L.new(nm.outputs[0],b.inputs['Normal'])
  else:
    bw=N.new('ShaderNodeRGBToBW');L.new(d.outputs[0],bw.inputs[0]);bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.5*bump;bp.inputs['Distance'].default_value=.004;L.new(bw.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
  if sheen:b.inputs['Sheen Weight'].default_value=sheen;b.inputs['Sheen Roughness'].default_value=.5
  if coat:b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.12
  return m
def panel_mat(code,o):
  m=mat('P'+code);N=m.node_tree.nodes;L=m.node_tree.links;b=N['Principled BSDF']
  t=N.new('ShaderNodeTexImage');t.image=img(f'{FIN}/b-{code}.jpg');t.interpolation='Cubic';L.new(t.outputs[0],b.inputs['Base Color'])
  bw=N.new('ShaderNodeRGBToBW');L.new(t.outputs[0],bw.inputs[0])
  mr=N.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=.05;mr.inputs['From Max'].default_value=.6;r=o.get('r',.42);mr.inputs['To Min'].default_value=r*1.15;mr.inputs['To Max'].default_value=r*.85;L.new(bw.outputs[0],mr.inputs[0]);L.new(mr.outputs[0],b.inputs['Roughness'])
  bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=o.get('b',.25);bp.inputs['Distance'].default_value=.0025;L.new(bw.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
  b.inputs['Metallic'].default_value=o.get('m',0);b.inputs['Coat Weight'].default_value=o.get('cc',0);b.inputs['Coat Roughness'].default_value=.06
  return m
def box(sx,sy,sz,m,x,y,z,bev=.0,seg=3,rz=0,uvm=None):
  bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=bm.verts)
  uv=bm.loops.layers.uv.new()
  if uvm: # panel: (w,h,u0,v0) metr → 1,22×3 list
    for f in bm.faces:
      for l in f.loops:l[uv].uv=((l.vert.co.x+sx/2+uvm[0])/1.22,(l.vert.co.z+sz/2+uvm[1])/3)
  if bev:bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=seg,profile=.5,affect='EDGES')
  me=bpy.data.meshes.new('b');bm.to_mesh(me);bm.free();me.materials.append(m);o=link(bpy.data.objects.new('b',me));o.location=(x,y,z);o.rotation_euler[2]=rz
  if bev:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o.modifiers.new('wn','WEIGHTED_NORMAL').keep_sharp=False
  return o
def lathe(pts,m,x,y,z,n=64):
  bm=bmesh.new();rings=[[bm.verts.new((r*math.cos(2*math.pi*i/n),r*math.sin(2*math.pi*i/n),h)) for i in range(n)] for r,h in pts]
  for a,b in zip(rings,rings[1:]):
    for i in range(n):bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i]))
  me=bpy.data.meshes.new('l');bm.to_mesh(me);bm.free();me.materials.append(m);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=link(bpy.data.objects.new('l',me));o.location=(x,y,z);return o
def cyl(r,h,m,x,y,z,rx=0,ry=0):
  bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=48,location=(x,y,z),rotation=(rx,ry,0));o=bpy.context.object;o.data.materials.append(m);bpy.ops.object.shade_auto_smooth() if hasattr(bpy.ops.object,'shade_auto_smooth') else bpy.ops.object.shade_smooth();return o
def place(a,x,y,z=0,rz=0,s=1,pick=None):
  before=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=AB(f"as/{a}/{open(f'as/{a}/ok').read()}"));N=[o for o in bpy.data.objects if o not in before]
  if pick is not None:
    M=sorted([o for o in N if o.type=='MESH'],key=lambda o:o.name);K=[o for o in M if o.name.endswith(pick)]
    for o in N:
      if o not in K:bpy.data.objects.remove(o)
    N=K
    for o in K:o.parent=None;o.location=(0,0,0)
  bpy.context.view_layer.update();P=[o.matrix_world@Vector(c) for o in N if o.type=='MESH' for c in o.bound_box];lo=Vector(map(min,zip(*P)));hi=Vector(map(max,zip(*P)))
  e=link(bpy.data.objects.new('e_'+a,None));c=bpy.data.objects.new('c',None);link(c);c.parent=e;c.location=(-(lo.x+hi.x)/2,-(lo.y+hi.y)/2,-lo.z)
  if pick is not None:c.location=(0,0,0)
  for o in N:
    if o.parent is None:o.parent=c
  e.location=(x,y,z);e.rotation_euler[2]=R(rz);e.scale=(s,)*3;return e
def step(n):
  s=bpy.context.scene;s.frame_start=1;s.frame_end=n
  for i in range(1,n+1):s.frame_set(i)
def freeze(o):
  dg=bpy.context.evaluated_depsgraph_get();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));o.modifiers.clear();o.data=me;me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
def soft(sx,sy,sz,seg=26,pr=2.5,shr=-.04,frames=26,flat=False):
  # úrlengen gezleme: jastıq (flat) yamasa divan kórpeshesi
  bm=bmesh.new()
  if flat:
    n=seg;A=[]
    for k in(1,-1):A.append([[bm.verts.new((sx*(i/n-.5),sy*(j/n-.5),k*.004 if 0<i<n and 0<j<n else 0)) for j in range(n+1)] for i in range(n+1)])
    for g,f in((A[0],1),(A[1],0)):
      for i in range(n):
        for j in range(n):
          q=[g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]];bm.faces.new(q if f else q[::-1])
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5)
  else:
    bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=bm.verts);bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(sz*.3,.05),segments=2,affect='EDGES')
    for ax,l in((0,sx),(1,sy),(2,sz)):
      for i in range(1,int(l/.035)):
        nn=[0,0,0];nn[ax]=1;co=[0,0,0];co[ax]=-l/2+l*i/int(l/.035);bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=nn)
    random.seed(int(sx*1000))
    for v in bm.verts:v.co+=Vector(noise.noise_vector(v.co*7))*.004
  me=bpy.data.meshes.new('s');bm.to_mesh(me);bm.free();o=link(bpy.data.objects.new('s',me));c=o.modifiers.new('c','CLOTH').settings
  c.quality=6;c.mass=.25;c.tension_stiffness=c.compression_stiffness=30;c.shear_stiffness=15;c.bending_stiffness=.4;c.use_pressure=True;c.uniform_pressure_force=pr;c.shrink_min=shr;c.effector_weights.gravity=0
  step(frames);freeze(o);sb=o.modifiers.new('ss','SUBSURF');sb.levels=1;sb.render_levels=2;return o
def dup(o,m,x,y,z,rx=0,ry=0,rz=0,s=(1,1,1)):
  q=link(o.copy());q.hide_render=False;q.data=o.data.copy();q.data.materials.clear();q.data.materials.append(m);q.location=(x,y,z);q.rotation_euler=(R(rx),R(ry),R(rz));q.scale=s;return q

def cushion(sx,sy,sz,crown=.03,seed=1,m=None):
  # divan kórpeshesi: dóńgelek shet, kóterińki orta, jumsaq qırtıslar hám tigis jipi
  bm=bmesh.new();n=(max(8,int(sx/.02)),max(8,int(sy/.02)),max(6,int(sz/.02)));bmesh.ops.create_cube(bm,size=1);bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=bm.verts)
  for ax,l in((0,sx),(1,sy),(2,sz)):
    for i in range(1,n[ax]):
      nn=[0,0,0];nn[ax]=1;co=[0,0,0];co[ax]=-l/2+l*i/n[ax];bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=nn)
  r=min(.055,sz*.42);h=Vector((sx/2-r,sy/2-r,sz/2-r));off=Vector((seed*3.7,seed*1.3,0))
  for v in bm.verts:
    p=v.co.copy();q=Vector(max(-h[i],min(h[i],p[i])) for i in range(3));d=p-q
    if d.length>1e-6:p=q+d.normalized()*r
    u,w=2*p.x/sx,2*p.y/sy;k=max(0,1-u*u)*max(0,1-w*w);top=p.z/(sz/2)
    p.z+=math.copysign(crown*k**.6,top)*min(1,abs(top)*1.2)*(1 if top>0 else .3);e=max(0,1-(2*p.z/sz)**2);p.x+=math.copysign(.012*e*max(0,1-w*w),u);p.y+=math.copysign(.012*e*max(0,1-u*u),w)
    c=p*5+off;p.z+=.006*noise.noise(c)+.0035*noise.noise(Vector((p.x*16,p.y*5,seed)))*(1.3-k);p.x+=.004*noise.noise(c+Vector((9,0,0)));v.co=p
  me=bpy.data.meshes.new('cs');bm.to_mesh(me);bm.free();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=link(bpy.data.objects.new('cs',me));o.modifiers.new('ss','SUBSURF').render_levels=1
  if m:me.materials.append(m)
  # kant (tigis): eki qatar
  cu=bpy.data.curves.new('k','CURVE');cu.dimensions='3D';cu.bevel_depth=.0042
  for z in(sz/2-.02,-sz/2+.02):
    sp=cu.splines.new('POLY');P=[];rr=.05;a,b=sx/2-rr+.004,sy/2-rr+.004
    for cx,cy,st in((a,b,0),(-a,b,90),(-a,-b,180),(a,-b,270)):
      for t in range(0,91,15):P.append((cx+rr*math.cos(R(st+t)),cy+rr*math.sin(R(st+t)),z))
    sp.points.add(len(P)-1);sp.use_cyclic_u=True
    for i,p in enumerate(P):sp.points[i].co=(*p,1)
  if m:cu.materials.append(m)
  c=link(bpy.data.objects.new('k',cu));c.parent=o;return o
def weave(m,h,fine=420,depth=.0012,var=.16):
  # toqıma: eki baǵıtlı jipler, mm ólsheminde
  N=m.node_tree.nodes;L=m.node_tree.links;b=N['Principled BSDF'];tc=N.new('ShaderNodeTexCoord');geo=[]
  for ax in range(3):
    mp=N.new('ShaderNodeMapping');v=[fine*.9]*3;v[ax]=fine*.12;mp.inputs['Scale'].default_value=v;L.new(tc.outputs['Object'],mp.inputs[0]);w=N.new('ShaderNodeTexNoise');w.inputs['Scale'].default_value=1;w.inputs['Detail'].default_value=2;L.new(mp.outputs[0],w.inputs[0]);geo.append(w)
  a=N.new('ShaderNodeMath');a.operation='ADD';L.new(geo[0].outputs[0],a.inputs[0]);L.new(geo[1].outputs[0],a.inputs[1]);c=N.new('ShaderNodeMath');c.operation='ADD';L.new(a.outputs[0],c.inputs[0]);L.new(geo[2].outputs[0],c.inputs[1])
  n=N.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=160;n.inputs['Detail'].default_value=5;L.new(tc.outputs['Object'],n.inputs[0]);n2=N.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=9;L.new(tc.outputs['Object'],n2.inputs[0])
  s=N.new('ShaderNodeMath');s.operation='MULTIPLY_ADD';s.inputs[1].default_value=2.0;L.new(n.outputs[0],s.inputs[0]);L.new(c.outputs[0],s.inputs[2])
  mr=N.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=1.9;mr.inputs['From Max'].default_value=3.1;mr.inputs['To Min'].default_value=1-var*1.6;mr.inputs['To Max'].default_value=1+var*.6;mr.clamp=False;L.new(s.outputs[0],mr.inputs[0])
  hs=N.new('ShaderNodeHueSaturation');hs.inputs['Color'].default_value=(*srgb(h),1);L.new(mr.outputs[0],hs.inputs['Value']);L.new(hs.outputs[0],b.inputs['Base Color'])
  bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.55;bp.inputs['Distance'].default_value=depth;L.new(s.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
  b.inputs['Roughness'].default_value=.95;b.inputs['Sheen Weight'].default_value=.3;b.inputs['Sheen Roughness'].default_value=.45;b.inputs['Specular IOR Level'].default_value=.2;return m
