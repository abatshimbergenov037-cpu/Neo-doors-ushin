from lib import *
import sys,time,json
D={ # p panel, b ekinshi, o material
1:dict(p='340',b='224',room='sofa',mix='portal',prof='gold',floor='herringbone_parquet',sofa='#cfc6b8',acc='#6e4636',po=dict(r=.38)),
2:dict(p='342',b='330',room='bed',mix='portal',prof='black',floor='laminate_floor_02',night=1,sofa='#8d857b',acc='#4a4f55'),
3:dict(p='210',b='243',room='tv',mix='duo',prof='gold',floor='marble',po=dict(r=.18,cc=.6,b=.05)),
4:dict(p='264',b='224',room='bed',mix='full',prof='gold',floor='laminate_floor_02',sofa='#d8cfc2',acc='#6f7d6a'),
5:dict(p='29',b='224',room='tv',mix='slat',prof='gold',floor='herringbone_parquet',po=dict(r=.2,cc=.5,b=.08)),
6:dict(p='343',b='312',room='dining',mix='portal',prof='gold',floor='herringbone_parquet'),
7:dict(p='259',b='282',room='office',mix='portal',prof='black',floor='concrete',po=dict(r=.22,cc=.6,b=.08)),
8:dict(p='242',b='224',room='sofa',mix='duo',prof='gold',floor='laminate_floor_02',night=1,sofa='#5d665f',acc='#94703f')}
W,DP,H=4.88,5.4,3.0
def build(k):
  d=D[k];s=reset();rnd=random.Random(k);nt=d.get('night')
  # yumsaq zatlar (simulyaciya) — kolliziyasız bos saxnada
  room=d['room'];S={}
  if room in('sofa','bed','tv'):S['pil']=soft(.5,.5,0,seg=30,pr=5,flat=True);S['pil'].location.z=-50
  if room=='sofa':pass
  if room=='bed':S['bp']=soft(.72,.5,0,seg=34,pr=5,flat=True);S['bp'].location.z=-50;S['duv']=duvet()
  for o in S.values():o.hide_render=True
  white=mat('wall',srgb('#e9e4da'),.75);nw=white.node_tree;ns=nw.nodes.new('ShaderNodeTexNoise');ns.inputs['Scale'].default_value=90;ns.inputs['Detail'].default_value=6;bp=nw.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.12;bp.inputs['Distance'].default_value=.002;tc=nw.nodes.new('ShaderNodeTexCoord');nw.links.new(tc.outputs['Object'],ns.inputs[0]);nw.links.new(ns.outputs[0],bp.inputs['Height']);nw.links.new(bp.outputs[0],nw.nodes['Principled BSDF'].inputs['Normal'])
  ceil=mat('ceil',srgb('#f4f1ec'),.85)
  gold=mat('gold',(.78,.53,.26),.24,1);black=mat('blk',(.012,.012,.013),.35);prof={'gold':gold,'black':mat('pb',(.02,.02,.022),.3,.6)}[d['prof']]
  chrome=mat('chr',(.6,.6,.6),.2,1)
  led=mat('led',(0,0,0));b=led.node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=(1,.66,.34,1);b.inputs['Emission Strength'].default_value=16 if nt else 24
  fl=d['floor']
  fm=pbr('fl','marble_01',1.6,rough=.12,bump=.05,val=1.05,sat=.6) if fl=='marble' else pbr('fl','brushed_concrete',2.4,rough=.35,bump=.2) if fl=='concrete' else pbr('fl',fl,1.5 if 'lam' not in fl else 2.,rough=.33,bump=.25,rot=0 if 'lam' not in fl else R(90))
  box(W+.4,DP+.4,.1,fm,0,-DP/2,-.05)
  # diywallar; aldıńǵı (kamera artı) hám oń diywal
  box(W+.4,.2,H+.4,white,0,.1,H/2)
  rw=box(.2,DP+.4,H+.4,white,W/2+.1,-DP/2,H/2);bw=box(W+.4,.2,H+.4,white,0,-DP-.1,H/2);bw.visible_camera=False
  wy0,wy1,wz0,wz1=-4.0,-1.25,.12,2.62
  X=-W/2-.12
  box(.24,-wy1+.2,H+.4,white,X,wy1/2+.1,H/2);box(.24,DP+wy0+.2,H+.4,white,X,(-DP+wy0)/2-.1,H/2)
  box(.24,wy1-wy0,H-wz1+.2,white,X,(wy0+wy1)/2,(H+wz1)/2+.1);box(.24,wy1-wy0,wz0,white,X,(wy0+wy1)/2,wz0/2)
  fr=mat('fr',(.02,.02,.022),.4)
  for i in range(4):box(.07,.055,wz1-wz0,fr,X+.02,wy0+.027+(wy1-wy0-.055)*i/3,(wz0+wz1)/2,.004)
  for z in(wz0+.03,wz1-.03):box(.07,wy1-wy0,.06,fr,X+.02,(wy0+wy1)/2,z,.004)
  gl=mat('gl',(1,1,1),0);gl.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value=1;gl.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value=1.02
  # potolok: túsirilgen bólim + jasırın LED sańlaq
  box(W+.4,DP+.4,.1,ceil,0,-DP/2,H+.05)
  box(W,DP-.2,.02,ceil,0,-DP/2-.1,H-.17);box(W,.02,.1,ceil,0,-.2,H-.13)
  box(W-.1,.012,.012,led,0,-.225,H-.085)
  for i in range(3):
    for j in range(2):
      x,y=(i-1)*1.55,-.85-j*2.1;lathe([(.036,-.004),(.05,-.006),(.052,0)],ceil,x,y,H-.18);lathe([(0,.0),(.036,0)],led if 0 else mat('sp',(0,0,0),Emission_Strength=0),x,y,H-.181)
      l=bpy.data.lights.new('sp','SPOT');l.energy=(26 if nt else 30)*(1.5 if j==0 else .6);l.spot_size=R(62);l.spot_blend=.7;l.shadow_soft_size=.03;l.color=(1,.79,.58);o=link(bpy.data.objects.new('sp',l));o.location=(x,y+(.3 if j==0 else 0),H-.2)
  # plintus
  sk=white if d['mix']!='x' else black
  box(.015,DP,.08,ceil,W/2-.0075,-DP/2,.04,.003);box(.015,-wy1,.08,ceil,-W/2+.0075,wy1/2,.04,.003)
  # paneller
  po=dict(d.get('po',{}));P=panel_mat(d['p'],po);B=panel_mat(d['b'],dict(r=.5,b=.12))
  def run(m,x0,x1,y,z0,z1,flip=False,off=0):
    n=max(1,math.ceil((x1-x0)/1.22-.02));cw=(x1-x0)/n
    for i in range(n):
      box(cw-.003,.008,z1-z0,m,x0+cw*(i+.5),y-.004,(z0+z1)/2,.0008,1,uvm=((1.22-cw)/2,z0+off*.0))
      if i:box(.006,.006,z1-z0,prof,x0+cw*i,y-.0095,(z0+z1)/2,.001,1)
  mid=2.44;x=mid/2;t=.012
  def vert(xx,y,z0,z1,w=t,dd=.02):box(w,dd,z1-z0,prof,xx,y-dd/2,(z0+z1)/2,.0015,2)
  if d['mix']=='full':run(P,-W/2,W/2,0,0,H)
  elif d['mix']=='duo':
    run(P,-x,x,0,0,H);run(B,-W/2,-x,0,0,H);run(B,x,W/2,0,0,H);[vert(a,0,0,H) for a in(-x,x)]
  elif d['mix']=='slat':
    run(P,-x,x,0,0,H);[vert(a,0,0,H) for a in(-x,x)]
    wal=pbr('wal','wood_floor',2.2,tint=srgb('#8a5a38'),mixf=.35,rough=.42,bump=.1,rot=R(90))
    wal=mat('wal',srgb('#5b3520'),.45);nt_=wal.node_tree;n1=nt_.nodes.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=14;n1.inputs['Detail'].default_value=8;mp=nt_.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(6,6,.25);tc=nt_.nodes.new('ShaderNodeTexCoord');nt_.links.new(tc.outputs['Object'],mp.inputs[0]);nt_.links.new(mp.outputs[0],n1.inputs[0]);cr=nt_.nodes.new('ShaderNodeValToRGB');cr.color_ramp.elements[0].color=(*srgb('#3d2214'),1);cr.color_ramp.elements[1].color=(*srgb('#8a5836'),1);cr.color_ramp.elements[0].position=.3;cr.color_ramp.elements[1].position=.7
    oi=nt_.nodes.new('ShaderNodeObjectInfo');ad=nt_.nodes.new('ShaderNodeVectorMath');nt_.links.new(oi.outputs['Location'],ad.inputs[1]);nt_.links.new(tc.outputs['Object'],ad.inputs[0]);nt_.links.new(ad.outputs[0],mp.inputs[0]);nt_.links.new(n1.outputs[0],cr.inputs[0]);nt_.links.new(cr.outputs[0],nt_.nodes['Principled BSDF'].inputs['Base Color'])
    for a,c in((-W/2,-x),(x,W/2)):
      box(c-a,.006,H,black,(a+c)/2,-.003,H/2);n=round((c-a-.02)/.0425)
      for i in range(n):box(.027,.022,H,wal,a+.01+(c-a-.02)*(i+.5)/n,-.017,H/2,.002,2)
  else:
    run(B,-W/2,W/2,0,0,H);z0,z1=.1,H-.3;dp=.11
    box(mid-.1,dp-.02,z1-z0-.1,black,0,-dp/2,(z0+z1)/2);run(P,-x,x,-dp,z0,z1)
    for a in(-x,x):box(t,.034,z1-z0+2*t,prof,a+math.copysign(t/2,a),-dp+.003,(z0+z1)/2,.0015,2)
    for z in(z0,z1):box(mid,.034,t,prof,0,-dp+.003,z+(t/2 if z==z1 else -t/2),.0015,2)
    for a in(-1,1):box(.01,.01,z1-z0-.12,led,a*(x-.045),-.03,(z0+z1)/2)
    box(mid-.12,.01,.01,led,0,-.03,z1-.045)
  off=-.12 if d['mix']=='portal' else -.03
  curtains(d,nt,wy0,wy1);globals()['furnish'](room,d,S,off,rnd,dict(gold=gold,black=black,chrome=chrome,led=led,white=white))
  # dúnya hám áyna jaqtısı
  w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;n=w.node_tree.nodes;e=n.new('ShaderNodeTexEnvironment');e.image=img(AB('as/courtyard_night.hdr' if nt else 'as/greenwich_park.hdr'));mp=n.new('ShaderNodeMapping');mp.inputs['Rotation'].default_value=(0,0,R(60));tc=n.new('ShaderNodeTexCoord')
  w.node_tree.links.new(tc.outputs['Generated'],mp.inputs[0]);w.node_tree.links.new(mp.outputs[0],e.inputs[0]);w.node_tree.links.new(e.outputs[0],n['Background'].inputs[0]);n['Background'].inputs[1].default_value=.25 if nt else 1.6
  l=bpy.data.lights.new('win','AREA');l.shape='RECTANGLE';l.size=wz1-wz0;l.size_y=wy1-wy0;l.energy=6 if nt else 150;l.color=(.45,.6,1) if nt else (.93,.97,1);o=link(bpy.data.objects.new('win',l));o.location=(-W/2-.3,(wy0+wy1)/2,(wz0+wz1)/2);o.rotation_euler=(0,R(-90),0);o.visible_camera=False;o.visible_glossy=False
  if not nt:
    l=bpy.data.lights.new('sun','SUN');l.energy=3.2;l.angle=R(1.2);l.color=(1,.9,.76);o=link(bpy.data.objects.new('sun',l));o.rotation_euler=Vector((1,.42,-.62)).to_track_quat('-Z','Y').to_euler()
  if nt:
    l=bpy.data.lights.new('fill','AREA');l.size=3;l.energy=16;l.color=(1,.84,.68);o=link(bpy.data.objects.new('fill',l));o.location=(.4,-4.7,2.6);o.rotation_euler=(R(48),0,0);o.visible_camera=o.visible_glossy=False
  # kamera
  c=bpy.data.cameras.new('c');c.lens=27;cam=link(bpy.data.objects.new('c',c));s.camera=cam;cx=d.get('cx',.85);cam.location=(cx,-4.95,1.28);tgt=Vector((-.18,0,1.28));cam.rotation_euler=(tgt-cam.location).to_track_quat('-Z','Y').to_euler();c.shift_y=-.012
  c.dof.use_dof=True;c.dof.focus_distance=4.4;c.dof.aperture_fstop=5.6
  r=s.render;r.engine='CYCLES';y=s.cycles;y.use_denoising=True;y.denoiser='OPENIMAGEDENOISE';y.denoising_input_passes='RGB_ALBEDO_NORMAL';y.max_bounces=9;y.diffuse_bounces=5;y.glossy_bounces=4;y.transparent_max_bounces=12;y.sample_clamp_indirect=6;y.blur_glossy=.6;y.caustics_reflective=y.caustics_refractive=False;y.use_adaptive_sampling=True;y.adaptive_threshold=.015
  s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=d.get('ev',1.1 if nt else .6)
  r.threads_mode='FIXED';r.image_settings.file_format='PNG'
  return s
def duvet():
  g=box(1.72,2.0,.22,mat('x'),0,0,.48,.05);g.modifiers.new('k','COLLISION');g.collision.thickness_outer=.012;f=box(6,6,.1,mat('x'),0,0,.0);f.modifiers.new('k','COLLISION')
  bpy.ops.mesh.primitive_grid_add(x_subdivisions=95,y_subdivisions=80,size=1,location=(0,-.26,.66));o=bpy.context.object;o.scale=(2.16,1.56,1);bpy.ops.object.transform_apply(location=False,scale=True)
  for v in o.data.vertices:v.co+=Vector((noise.noise(v.co*2.2)*.04,noise.noise(v.co*2.5+Vector((5,1,2)))*.04,noise.noise(v.co*3)*.06+.05))
  c=o.modifiers.new('c','CLOTH');q=c.settings;q.quality=7;q.mass=.35;q.tension_stiffness=q.compression_stiffness=12;q.shear_stiffness=6;q.bending_stiffness=.9;q.shrink_min=-.035;c.collision_settings.use_self_collision=True;c.collision_settings.self_distance_min=.008;c.collision_settings.distance_min=.01
  step(45);freeze(o)
  for z in(g,f):bpy.data.objects.remove(z)
  m=o.modifiers.new('t','SOLIDIFY');m.thickness=.03;m.offset=1;u=o.modifiers.new('ss','SUBSURF');u.levels=1;u.render_levels=1;return o
def curtains(d,nt,wy0,wy1):
  lin=pbr('cur','rough_linen',.5,tint=srgb('#d9d0c2'),mixf=.6,rough=.9,bump=.4);sh=mat('sheer',(.9,.89,.86),.9);b=sh.node_tree.nodes['Principled BSDF'];b.inputs['Alpha'].default_value=.38
  def cur(y0,y1,m,amp,wl,x,seed):
    n=int((y1-y0)/.012);nz=14;me=bpy.data.meshes.new('cu');V=[];r=random.Random(seed);ph=[r.uniform(0,6) for _ in range(4)]
    for j in range(nz+1):
      z=j/nz;zz=.02+z*2.76
      for i in range(n+1):
        t=(y1-y0)*i/n;a=amp*(1+.25*math.sin(t*3+ph[0]))*(.72+.28*(1-z));u=2*math.pi*t/wl+.5*math.sin(t*4+ph[1])+.25*math.sin(z*3+t*2+ph[2])
        V.append((x+a*math.sin(u)+.006*math.sin(z*6+t*9+ph[3]),y0+t+a*.35*math.sin(2*u),zz))
    F=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(nz) for i in range(n)];me.from_pydata(V,[],F);me.materials.append(m);me.polygons.foreach_set('use_smooth',[True]*len(F));o=link(bpy.data.objects.new('cu',me));o.modifiers.new('s','SOLIDIFY').thickness=.0015;return o
  X=-W/2+.13;cur(wy1-.12,wy1+.52,lin,.042,.125,X,1);cur(wy0-.6,wy0+.1,lin,.042,.125,X,2);cur(wy0-.05,wy1+.05,sh,.022,.1,X-.06,3)
def fabric(h,t='rough_linen',sz=.42):
  if t.startswith('curly'):return pbr('f'+h+t,t,sz,tint=srgb(h),mixf=.55,rough=.92,bump=1.1,sheen=.25)
  if t.startswith('velour'):
    m=mat('v'+h,srgb(h),.8);b=m.node_tree.nodes['Principled BSDF'];weave(m,h,900,.0004,.05);b.inputs['Sheen Weight'].default_value=.9;b.inputs['Sheen Roughness'].default_value=.3;return m
  return weave(mat('f'+h),h,*((900,.0004,.04) if t.startswith('cotton') else (420,.0009,.13)))
def pot(m,x,y,r,h):
  lathe([(0,0),(r*.72,0),(r*.78,.01),(r,h-.02),(r*1.0,h),(r*.93,h),(r*.9,h-.04)],m,x,y,0);lathe([(0,h-.05),(r*.92,h-.05)],mat('soil',(.03,.02,.012),1),x,y,0)
def tree(x,y,s=1.,pick='_d',rz=0):
  pot(mat('pot',srgb('#d9d4cb'),.55),x,y,.19,.36);place('pachira_aquatica_01',x,y,.3,rz,s,pick=pick)
def furnish(room,d,S,off,rnd,M):
  if room in('sofa','sofa1'):
    f=fabric(d['sofa']);y=off-.62;w=2.5
    def cu(sx,sy,sz,x,yy,z,rx=0,rz=0,crown=.03,sd=1):
      o=cushion(sx,sy,sz,crown,sd,f);o.location=(x,yy,z);o.rotation_euler=(R(rx),0,R(rz))
    cu(w-.02,.94,.17,0,y,.225,crown=0,sd=9);cu(w-.04,.52,.17,0,off-.13,.45,90,crown=0,sd=8)
    for a in(-1,1):
      cu(.21,.96,.44,a*(w/2-.105),y,.36,crown=.006,sd=5+a)
      for c in(-1,1):cyl(.013,.14,M['black'],a*(w/2-.15),y+c*.36,.07)
    for i in(-1,1):cu(1.03,.74,.18,i*.52,y-.09,.4,-1,0,.028,3+i);cu(1.01,.48,.17,i*.52,off-.36,.71,74,i*.8,.045,12+i)
    a=fabric(d['acc'],'velour_velvet',.6);l=fabric('#efe8dc','rough_linen',.35)
    dup(S['pil'],a,-.86,off-.56,.71,66,8,14,(.95,.95,.8));dup(S['pil'],l,-.6,off-.68,.68,60,-6,-8,(.85,.85,.75));dup(S['pil'],a,.85,off-.57,.71,66,-6,-16,(.95,.95,.8))
    if room=='sofa1':return
    rug(-.05,off-1.75,3.1,2.0);place('coffee_table_round_01',-.1,off-1.95,.016,20,.8);place('ceramic_vase_01',-.22,off-1.9,.41,0,.75);books(.1,off-2.02,.41)
    place('modern_arm_chair_01',1.65,off-2.0,.0,-118,.95);tree(1.98,off-.42,1.02,'_d',40);flamp(-1.68,off-.42,M)
  elif room=='bed':
    f=fabric(d['sofa'],'rough_linen',.4);y=off-.12;n=9;hw=1.98
    for i in range(n):box(hw/n-.002,.09,1.05,f,-hw/2+hw*(i+.5)/n,off-.05,.62,.03,5)
    box(1.84,2.1,.3,f,0,off-1.16,.24,.03,4);box(1.72,2.0,.2,fabric('#f3f0ea','cotton_jersey',.5),0,off-1.12,.48,.05,5)
    q=dup(S['duv'],fabric('#f1ede6','rough_linen',.5),0,off-1.17,.66);q.modifiers.clear()
    for mm in S['duv'].modifiers:
      z=q.modifiers.new(mm.name,mm.type)
      if mm.type=='SOLIDIFY':z.thickness=.03;z.offset=1
      else:z.levels=1;z.render_levels=1
    q.location.y=S['duv'].location.y+off-1.12
    wl=fabric('#f6f3ee','cotton_jersey',.5);ac=fabric(d['acc'],'velour_velvet',.6)
    for a in(-1,1):dup(S['bp'],wl,a*.44,off-.3,.8,62,0,a*3);dup(S['bp'],fabric('#e2dacd','rough_linen',.4),a*.42,off-.47,.76,52,0,-a*4,(.95,.95,.9))
    dup(S['pil'],ac,0,off-.66,.74,50,0,4,(.92,.92,.75))
    throw(ac,off-2.0)
    wd=pbr('nw','wood_floor',1.6,tint=srgb('#8a603f'),mixf=.4,rough=.4,bump=.1)
    for a in(-1,1):
      x=a*1.42;box(.52,.4,.2,wd,x,off-.23,.4,.006,3);box(.5,.006,.004,M['black'],x,off-.432,.4);box(.46,.34,.3,M['black'],x,off-.21,.15,.004);tlamp(x,off-.2,.5,M)
    place('potted_plant_04',-1.58,off-.33,.5,0,.7);books(1.55,off-.33,.5)
    rug(0,off-1.9,2.9,2.0);tree(2.05,off-.55,.98,'_d',80)
  elif room=='tv':
    place('modern_wooden_cabinet',0,off-.28,.0,0,.95)
    tw,th=1.45,.82;box(tw,.028,th,mat('tvb',(.01,.01,.01),.3),0,off-.03,1.42,.004,3);box(tw-.012,.002,th-.012,mat('tvs',(.004,.004,.005),.08,Coat_Weight=1),0,off-.046,1.42)
    place('ceramic_vase_02',-.95,off-.28,.645,0,1);place('ceramic_vase_04',-.72,off-.24,.645,30,.8);books(.85,off-.28,.645);place('potted_plant_04',1.02,off-.26,.645,0,.8)
    rug(-.1,off-2.35,3.0,2.0);place('modern_coffee_table_02' if d['p']=='210' else 'modern_coffee_table_01',-.1,off-2.2,.016,0 if d['p']=='210' else 90,.85)
    place('mid_century_lounge_chair' if d['p']=='29' else 'modern_arm_chair_01',1.55,off-2.35,0,-140,.92);tree(2.0,off-.5,1.02,'_d',20)
    place('ceramic_vase_01',-.3,off-2.15,.33,0,.6)
  elif room=='dining':
    tb=.98;place('wooden_table_02',0,off-1.75,0,0,1.0);bpy.context.view_layer.update()
    bpy.data.objects['e_wooden_table_02'].scale=(1.5,1.25,.94)
    for a in(-.46,.46):place('dining_chair_02',a,off-1.02,0,180 if 0 else 180);place('dining_chair_02',a,off-2.5,0,0)
    lx=0;place('modern_ceiling_lamp_01',-.35,off-1.75,H-.18-1.15,0,1.2);place('modern_ceiling_lamp_01',.35,off-1.75,H-.18-1.15,0,1.2)
    for a in(-.35,.35):
      l=bpy.data.lights.new('b','POINT');l.energy=14;l.shadow_soft_size=.06;l.color=(1,.78,.55);o=link(bpy.data.objects.new('b',l));o.location=(a,off-1.75,H-.18-.92)
    place('ceramic_vase_02',0,off-1.75,.752,0,.75);place('wooden_bowl_01',.42,off-1.72,.752) if os.path.exists('as/wooden_bowl_01/ok') else None
    rug(0,off-1.75,2.9,2.1);tree(1.95,off-.45,1.05,'_d',60);tree(-1.95,off-.4,.72,'_c',60)
  else:
    wd=pbr('dw','wood_floor',1.8,tint=srgb('#7a4f33'),mixf=.4,rough=.38,bump=.1);y=off-1.55
    box(1.75,.8,.04,wd,0,y,.74,.004,3)
    for a in(-1,1):
      for c in(-1,1):box(.04,.03,.72,M['black'],a*.78,y+c*.34,.36,.003)
      box(.04,.7,.03,M['black'],a*.78,y,.015,.003)
    box(1.5,.02,.34,M['black'],0,y+.2,.53,.002)
    place('mid_century_lounge_chair',0,off-.72,0,8,.95);laptop(-.05,y-.02,.76,M);tlamp(.68,y+.12,.76,M);books(-.62,y+.05,.76);place('ceramic_vase_04',-.72,y-.2,.76,0,.6)
    rug(0,y-.1,3.0,2.1);place('modern_arm_chair_01',-.95,y-1.0,0,155,.92);tree(1.95,off-.45,1.05,'_d',10);place('side_table_01',-1.85,off-.35,0,0,.9);place('potted_plant_02',-1.85,off-.35,.495,0,.6)
def throw(m,y):
  n,k=60,30;V=[];r=.93
  for j in range(k+1):
    for i in range(n+1):
      u=i/n*2-1;a=abs(u)*1.36;xx=math.copysign(min(a,.985),u);drop=max(0,a-.95);z=.70-drop+.012*math.sin(j*.9+u*2)*(1 if a<.95 else .5)
      xx+=math.copysign(.03+.02*math.sin(j*.8),u) if a>.95 else 0;V.append((xx,y+(j/k-.5)*.62+.02*math.sin(u*5),z+.01*noise.noise(Vector((u*4,j*.3,0)))))
  F=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(k) for i in range(n)];me=bpy.data.meshes.new('th');me.from_pydata(V,[],F);me.materials.append(m);me.polygons.foreach_set('use_smooth',[True]*len(F));o=link(bpy.data.objects.new('th',me));o.modifiers.new('s','SOLIDIFY').thickness=.012;o.modifiers.new('ss','SUBSURF').render_levels=1
def rug(x,y,w,h):
  o=box(w,h,.014,fabric('#d8cfc0','curly_teddy_natural',.7),x,y,.008,.005,2)
def books(x,y,z):
  for i,(c,w) in enumerate((('#b8a88f',.26),('#39424a',.24),('#e7e0d3',.2))):
    t=.026+.006*(i%2);p=mat('pg',srgb('#efe8d8'),.9);m=mat('bk',srgb(c),.55);a=R((i-1)*7);box(w-.008,.17-.01*i,t-.006,p,x,y,z+t/2,.001,1,a);[box(w,.176-.01*i,.003,m,x,y,z+q,.001,1,a) for q in(.0015,t-.0015)];z+=t
def tlamp(x,y,z,M):
  lathe([(0,0),(.075,0),(.078,.012),(.02,.02),(.018,.03),(.055,.09),(.06,.13),(.045,.18),(.012,.22),(.01,.26)],mat('cer',srgb('#e6dfd3'),.35),x,y,z);shade(x,y,z+.24,.11,.15,.19)
def shade(x,y,z,r1,r2,h):
  m=mat('sh',srgb('#efe3cf'),.9);b=m.node_tree.nodes['Principled BSDF'];b.inputs['Subsurface Weight'].default_value=0;b.inputs['Transmission Weight'].default_value=0;b.inputs['Emission Color'].default_value=(1,.7,.42,1);b.inputs['Emission Strength'].default_value=1.6;o=lathe([(r2,0),(r1,h)],m,x,y,z);o.modifiers.new('s','SOLIDIFY').thickness=.002
  l=bpy.data.lights.new('b','POINT');l.energy=9;l.shadow_soft_size=.035;l.color=(1,.72,.45);q=link(bpy.data.objects.new('b',l));q.location=(x,y,z+h*.5)
def flamp(x,y,M):
  cyl(.14,.02,M['black'],x,y,.01);cyl(.009,1.42,M['black'],x,y,.72);shade(x,y,1.4,.15,.2,.27)
def laptop(x,y,z,M):
  a=mat('al',(.55,.55,.57),.3,1);box(.33,.23,.014,a,x,y,z+.007,.005,3);box(.29,.11,.001,M['black'],x,y-.03,z+.0145);o=box(.33,.008,.215,a,x,y-.14,z+.115,.003,2);o.rotation_euler[0]=R(14)
if __name__=='__main__':
  k=int(sys.argv[1]);w=int(sys.argv[2]);sm=int(sys.argv[3]);th=int(sys.argv[4]);out=sys.argv[5];t=time.time();s=build(k);r=s.render;r.threads=th;r.resolution_x=w;r.resolution_y=int(w*.625);s.cycles.samples=sm;print('built',time.time()-t,flush=True)
  if len(sys.argv)>6:s.cycles.seed=int(sys.argv[6])
  if os.environ.get('CROP'):
    r.use_border=r.use_crop_to_border=True;r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=map(float,os.environ['CROP'].split(','))
  r.filepath=AB(out);bpy.ops.render.render(write_still=True);print('done',k,time.time()-t,flush=True)
