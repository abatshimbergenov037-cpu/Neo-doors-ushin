# Mebeldi sayt ushın jeńil modelge aylandırıw: python mebel.py <papka> <atı> …  → <atı>.bin, -c.jpg (reń), -n.jpg (normal), -o.jpg (AO, ǵadır-budırlıq, jaqtılıq), -s.png (poldaǵı saya)
from pano import *
import pano as PN,numpy as np
from PIL import Image
OUT=AB(sys.argv[1]);os.makedirs(OUT,exist_ok=True)
def cu(f,*a,rx=0,rz=0,crown=.03,sd=1):
  sx,sy,sz,x,y,z=a;o=cushion(sx,sy,sz,crown,sd,f);o.location=(x,y,z);o.rotation_euler=(R(rx),0,R(rz))
def sofa(M,S):
  f=fabric('#cfc6b8');off=0;w=2.5;y=-.62
  cu(f,w-.02,.94,.17,0,y,.225,crown=0,sd=9);cu(f,w-.04,.52,.17,0,-.13,.45,rx=90,crown=0,sd=8)
  for a in(-1,1):
    cu(f,.21,.96,.44,a*(w/2-.105),y,.36,crown=.006,sd=5+a)
    for c in(-1,1):cyl(.013,.14,M['black'],a*(w/2-.15),y+c*.36,.07)
  for i in(-1,1):cu(f,1.03,.74,.18,i*.52,y-.09,.4,rx=-1,crown=.028,sd=3+i);cu(f,1.01,.48,.17,i*.52,-.36,.71,rx=74,rz=i*.8,crown=.045,sd=12+i)
  a=fabric('#6e4636','velour_velvet',.6);l=fabric('#efe8dc','rough_linen',.35);p=S['pil']
  dup(p,a,-.86,-.56,.71,66,8,14,(.95,.95,.8));dup(p,l,-.6,-.68,.68,60,-6,-8,(.85,.85,.75));dup(p,a,.85,-.57,.71,66,-6,-16,(.95,.95,.8))
def bed(M,S):
  f=fabric('#d8cfc2','rough_linen',.4);n=9;hw=1.98
  for i in range(n):box(hw/n-.002,.09,1.05,f,-hw/2+hw*(i+.5)/n,-.05,.62,.03,5)
  box(1.84,2.1,.3,f,0,-1.16,.24,.03,4);box(1.72,2.0,.2,fabric('#f3f0ea','cotton_jersey',.5),0,-1.12,.48,.05,5)
  q=dup(S['duv'],fabric('#f1ede6','rough_linen',.5),0,-1.17,.66);q.modifiers.clear();m=q.modifiers.new('t','SOLIDIFY');m.thickness=.03;m.offset=1;q.location.y=S['duv'].location.y-1.12
  wl=fabric('#f6f3ee','cotton_jersey',.5);ac=fabric('#6f7d6a','velour_velvet',.6)
  for a in(-1,1):dup(S['bp'],wl,a*.44,-.3,.8,62,0,a*3);dup(S['bp'],fabric('#e2dacd','rough_linen',.4),a*.42,-.47,.76,52,0,-a*4,(.95,.95,.9))
  dup(S['pil'],ac,0,-.66,.74,50,0,4,(.92,.92,.75));Q.throw(ac,-2.0)
def night(M,S):
  wd=pbr('nw','wood_floor',1.6,tint=srgb('#8a603f'),mixf=.4,rough=.4,bump=.1);box(.52,.4,.2,wd,0,-.23,.4,.006,3);box(.5,.006,.004,M['black'],0,-.432,.4);box(.46,.34,.3,M['black'],0,-.21,.15,.004);Q.tlamp(0,-.2,.5,M)
def tv(M,S):
  place('modern_wooden_cabinet',0,-.28,.0,0,.95);tw,th=1.45,.82;box(tw,.028,th,mat('tvb',(.01,.01,.01),.3),0,-.03,1.42,.004,3);box(tw-.012,.002,th-.012,mat('tvs',(.004,.004,.005),.08),0,-.046,1.42)
  place('ceramic_vase_02',-.95,-.28,.645,0,1);place('ceramic_vase_04',-.72,-.24,.645,30,.8);Q.books(.85,-.28,.645)
def console(M,S):place('modern_wooden_cabinet',0,-.28,0,0,.95);place('ceramic_vase_04',-.8,-.28,.645,0,1);place('ceramic_vase_02',-.6,-.26,.645,0,.8);Q.books(.7,-.28,.645)
def dining(M,S):
  place('wooden_table_02',0,0,0,0,1.0);bpy.context.view_layer.update();bpy.data.objects['e_wooden_table_02'].scale=(1.5,1.25,.94)
  for a in(-.46,.46):place('dining_chair_02',a,.73,0,180);place('dining_chair_02',a,-.75,0,0)
  place('ceramic_vase_02',0,0,.752,0,.75);place('wooden_bowl_01',.42,.03,.752)
def desk(M,S):
  wd=pbr('dw','wood_floor',1.8,tint=srgb('#7a4f33'),mixf=.4,rough=.38,bump=.1);y=-1.1
  box(1.75,.8,.04,wd,0,y,.74,.004,3)
  for a in(-1,1):
    for c in(-1,1):box(.04,.03,.72,M['black'],a*.78,y+c*.34,.36,.003)
    box(.04,.7,.03,M['black'],a*.78,y,.015,.003)
  box(1.5,.02,.34,M['black'],0,y+.2,.53,.002);place('mid_century_lounge_chair',0,-.35,0,8,.95);Q.laptop(-.05,y-.02,.76,M);Q.tlamp(.68,y+.12,.76,M);Q.books(-.62,y+.05,.76)
def shelf(M,S):
  wd=pbr('sh2','wood_floor',2.0,tint=srgb('#7a4f33'),mixf=.4,rough=.42,bump=.1);r=random.Random(4);w=2.4
  for a in range(5):box(.03,.34,2.2,wd,-w/2+w*a/4,-.17,1.1,.002)
  for j in range(6):box(w,.34,.03,wd,0,-.17,.05+j*.43,.002)
  box(w,.01,2.2,M['black'],0,-.006,1.1);C=[mat('b%d'%i,srgb(c),.65) for i,c in enumerate(('#7d4a36','#39424a','#c9bca4','#5d665f','#8f7a5a','#e4ddcf','#2b2b2d'))]
  for j in range(5):
    for a in range(4):
      x=-w/2+w*a/4+.03;e=x+.54;z=.066+j*.43
      if r.random()<.22:place(r.choice(('ceramic_vase_01','ceramic_vase_04')),x+.27,-.17,z,0,.75);continue
      e-=r.uniform(.02,.25)
      while x<e-.05:t=r.uniform(.018,.045);h=r.uniform(.2,.32);box(t-.002,r.uniform(.16,.22),h,r.choice(C),x+t/2,-.2,z+h/2);x+=t
def wardrobe(M,S):
  wd=pbr('ww','wood_floor',2.0,tint=srgb('#a98563'),mixf=.4,rough=.45,bump=.1,rot=R(90));box(1.3,.56,2.5,M['black'],0,-.28,1.27,.003)
  for i in(0,1):box(.643,.022,2.46,wd,-.325+.65*i,-.575,1.28,.003);box(.012,.02,.5,M['black'],-.325+.65*i+(.27 if i==0 else -.27),-.595,1.2,.003)
def curt(M,S):
  lin=pbr('cur','rough_linen',.5,tint=srgb('#d9d0c2'),mixf=.6,rough=.9,bump=.4)
  def g(y0,seed):
    old=set(bpy.data.objects);n=int(.7/.012);V=[];r=random.Random(seed);ph=[r.uniform(0,6) for _ in range(4)];nz=8
    for j in range(nz+1):
      z=j/nz
      for i in range(n+1):
        t=.7*i/n;a=.042*(1+.25*math.sin(t*3+ph[0]))*(.72+.28*(1-z));u=2*math.pi*t/.125+.5*math.sin(t*4+ph[1])+.25*math.sin(z*3+t*2+ph[2]);V.append((y0+t+a*.35*math.sin(2*u),-.1+a*math.sin(u),.02+z*2.76))
    F=[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(nz) for i in range(n)];me=bpy.data.meshes.new('cu');me.from_pydata(V,[],F);me.materials.append(lin);me.polygons.foreach_set('use_smooth',[True]*len(F));link(bpy.data.objects.new('cu',me)).modifiers.new('s','SOLIDIFY').thickness=.004
  g(0,1)
def art(M,S):PN.art(0,0,1.6,1.15,.8,2)
def ctable(M,S):place('coffee_table_round_01',0,0,0,20,.8);place('ceramic_vase_01',-.12,.05,.394,0,.75);Q.books(.2,-.07,.394)
def esik(M,S):
  wd=mat('dr',srgb('#e7e2d8'),.42);fr=mat('drf',srgb('#ded8cc'),.45);ch=mat('hn',(.03,.03,.032),.3);box(.858,.03,2.118,wd,0,-.02,1.061,.003)
  for z,h in((.55,.72),(1.5,.98)):
    for a in(-1,1):box(.012,.012,h-.013,fr,a*.3,-.038,z,.003);box(.612,.012,.012,fr,0,-.038,z+a*h/2,.003)
  for a in(-1,1):box(.09,.05,2.12,fr,a*.475,-.025,1.06,.003)
  box(1.04,.052,.09,fr,0,-.026,2.166,.003);cyl(.026,.012,ch,.35,-.042,1.02,R(90));box(.13,.016,.018,ch,.3,-.075,1.02,.006);cyl(.008,.05,ch,.35,-.06,1.02,R(90))
# atı: (jasawshı, úshmúyesh, tekstura, burıw)
K={'sofa':(sofa,20000,2048,180),'bed':(bed,22000,2048,0),'night':(night,5000,1024,0),'tv':(tv,14000,1536,0),'console':(console,14000,1024,0),'dining':(dining,24000,1536,0),'desk':(desk,14000,1536,180),'shelf':(shelf,14000,1536,0),'wardrobe':(wardrobe,3000,1024,0),
'curt':(curt,3500,1024,0),'art':(art,2000,512,0),'ctable':(ctable,9000,1024,0),'ctable2':(lambda M,S:place('modern_coffee_table_02',0,0,0,0,.85),9000,1024,0),'arm':(lambda M,S:place('modern_arm_chair_01',0,0,0,0,.95),9000,1024,180),'lounge':(lambda M,S:place('mid_century_lounge_chair',0,0,0,0,.92),7000,1024,180),
'chair':(lambda M,S:place('dining_chair_02',0,0,0,0),8000,1024,180),'pend':(lambda M,S:place('modern_ceiling_lamp_01',0,0,0,0,1.2),5600,512,0),'side':(lambda M,S:(place('side_table_01',0,0,0,0,.9),place('potted_plant_04',0,0,.495,0,1)),8000,1024,0),
'plant':(lambda M,S:Q.tree(0,0,1.02,'_d',40),24000,0,0),'plant2':(lambda M,S:Q.tree(0,0,.72,'_c',60),20000,0,0),'flamp':(lambda M,S:Q.flamp(0,0,M),2500,512,0),'rug':(lambda M,S:Q.rug(0,0,3.0,2.0),600,1024,0),'door':(esik,3000,1024,0)}
def run(k):
  t0=time.time();fn,tri,res,rot=K[k];s=reset();S={}
  if k in('sofa','bed'):S['pil']=soft(.5,.5,0,seg=30,pr=5,flat=True)
  if k=='bed':S['bp']=soft(.72,.5,0,seg=34,pr=5,flat=True);S['duv']=Q.duvet()
  base=set(bpy.data.objects);M=dict(black=mat('blk',(.012,.012,.013),.35),chrome=mat('chr',(.6,.6,.6),.2),gold=mat('gold',(.78,.53,.26),.24));fn(M,S);bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
  P=[]
  for o in list(bpy.data.objects):
    if o in base or o.type not in('MESH','CURVE'):continue
    me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),depsgraph=dg);me.transform(o.matrix_world)
    u=me.uv_layers
    if len(u):
      a=next((x for x in u if x.active_render),u[0]).name
      for x in [x.name for x in u if x.name!=a]:u.remove(u[x])
      u[0].name='UVMap'
    else:u.new(name='UVMap')
    P.append((me,sum(len(p.vertices)-2 for p in me.polygons),max(o.dimensions)))
  for o in list(bpy.data.objects):bpy.data.objects.remove(o)
  tot=sum(p[1] for p in P);f=min(1,tri/tot);objs=[]
  for me,n,_ in P:
    o=link(bpy.data.objects.new('m',me));objs.append(o)
    if f<1 and n>60:
      m=o.modifiers.new('d','DECIMATE');m.ratio=f
  bpy.ops.object.select_all(action='DESELECT')
  for o in objs:o.select_set(True)
  bpy.context.view_layer.objects.active=objs[0];bpy.ops.object.convert(target='MESH');bpy.ops.object.join();o=bpy.context.object;me=o.data
  if rot:me.transform(Matrix.Rotation(R(rot),4,'Z'))
  c=[v.co for v in me.vertices];lo=[min(v[i] for v in c) for i in range(3)];hi=[max(v[i] for v in c) for i in range(3)]
  wall=k in('tv','console','bed','night','shelf','wardrobe','curt','art','door')
  # ortası (0,0); biyikligi óz ornında
  me.transform(Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,0 if k!='pend' else -lo[2])))
  em=any('sh'==m.name.split('.')[0] for m in me.materials if m)
  for m in me.materials:
    b=m.node_tree.nodes.get('Principled BSDF') if m and m.node_tree else None
    if not b:continue
    i=b.inputs['Metallic']
    for l in list(i.links):m.node_tree.links.remove(l)
    i.default_value=0
    for z in('Coat Weight','Sheen Weight','Transmission Weight'):b.inputs[z].default_value=0
  y=s.cycles;s.render.engine='CYCLES';y.device='CPU';s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('TH','2'));y.use_denoising=False;s.render.bake.margin=6
  w=bpy.data.worlds.new('w');s.world=w
  fl=box(12,12,.02,mat('g'),0,0,-.012) if k not in('pend','art','curt','door') else None
  if wall:box(12,.02,8,mat('g2'),0,(hi[1]-lo[1])/2+.012,3)
  bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
  def bake(ty,sm,srgbc=False,**kw):
    y.samples=sm
    if res:
      im=bpy.data.images.new(ty,res,res,float_buffer=not srgbc,is_data=not srgbc)
      for m in me.materials:
        N=m.node_tree.nodes;n=N.new('ShaderNodeTexImage');n.image=im;N.active=n
        for q in N:q.select=(q==n)
      bpy.ops.object.bake(type=ty,uv_layer='bake',use_clear=True,margin=6,**kw);a=np.empty(res*res*4,'f4');im.pixels.foreach_get(a);a=a.reshape(res,res,4)[::-1,:,:3]
      return a
    v=me.color_attributes.new(ty,'FLOAT_COLOR','CORNER');me.color_attributes.active_color=v;bpy.ops.object.bake(type=ty,target='VERTEX_COLORS',**kw);a=np.empty(len(me.loops)*4,'f4');v.data.foreach_get('color',a);return a.reshape(-1,4)[:,:3]
  if res:
    for m in list(me.materials):
      if m is None:me.materials[list(me.materials).index(m)]=mat('nn')
    uv=me.uv_layers.new(name='bake');me.uv_layers.active=uv;me.uv_layers['UVMap'].active_render=True
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=R(66),island_margin=.003);bpy.ops.object.mode_set(mode='OBJECT')
  lin2=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.clip(x,0,None)**(1/2.4)-.055)
  C=bake('DIFFUSE',4,pass_filter={'COLOR'});A=bake('AO',24);Ro=bake('ROUGHNESS',2)
  E=bake('EMIT',1) if em else np.zeros_like(A);E=(E.max(-1)>.2).astype('f4')
  me=o.data;me.calc_loop_triangles();nl=len(me.loops);co=np.empty(len(me.vertices)*3,'f4');me.vertices.foreach_get('co',co);co=co.reshape(-1,3);vi=np.empty(nl,'i4');me.loops.foreach_get('vertex_index',vi);nr=np.empty(nl*3,'f4');me.corner_normals.foreach_get('vector',nr);nr=nr.reshape(-1,3);tr=np.empty(len(me.loop_triangles)*3,'i4');me.loop_triangles.foreach_get('loops',tr)
  pos=co[vi];xyz=lambda a:np.stack([a[:,0],a[:,2],-a[:,1]],1);p3=xyz(pos);n3=xyz(nr);mn=p3.min(0);mx=p3.max(0);q=np.round((p3-mn)/np.maximum(mx-mn,1e-6)*65535).astype('<u2');nq=np.round(n3*127).astype('i1')
  if res:
    N_=bake('NORMAL',1);sv=lambda a,n,z,ql:Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).resize((z,z),Image.LANCZOS).save(f'{OUT}/{k}-{n}.jpg',quality=ql,optimize=True,progressive=True)
    h=min(res,1024);sv(lin2(C),'c',res,84);sv(N_,'n',h,86);sv(np.stack([A[...,0],Ro[...,0],E],-1),'o',h,84)
    u=np.empty(nl*2,'f4');me.uv_layers['bake'].data.foreach_get('uv',u);u=u.reshape(-1,2);u[:,1]=1-u[:,1];ex=np.round(np.clip(u,0,1)*65535).astype('<u2').view('u1').reshape(nl,4)
  else:ex=np.concatenate([(np.clip(lin2(C*np.clip(A,.15,1)),0,1)*255).astype('u1'),(np.clip(Ro[:,:1],0,1)*255).astype('u1')],1)
  rec=np.concatenate([q.view('u1').reshape(nl,6),nq.view('u1').reshape(nl,3),np.zeros((nl,1),'u1'),ex],1);un,inv=np.unique(rec,axis=0,return_inverse=True);idx=inv.reshape(-1)[tr];nv=len(un);ix=idx.astype('<u2' if nv<65536 else '<u4')
  with open(f'{OUT}/{k}.bin','wb') as fh:
    fh.write(un[:,:6].tobytes()+un[:,6:9].tobytes()+un[:,10:14].tobytes());
    fh.write(b'\0'*((-fh.tell())%4));fh.write(ix.tobytes())
  # poldaǵı saya: poldan h biyikliktegi qaptaldıń aspandı jabıwı
  info=dict(w=round(float(mx[0]-mn[0]),3),d=round(float(mx[2]-mn[2]),3),h=round(float(mx[1]-(mn[1] if k in('art',) else 0)),3),lo=[round(float(v),4) for v in mn],hi=[round(float(v),4) for v in mx],v=nv,i=len(ix),t=res)
  if fl and k!='rug':
    mg=.6;Wd,De=info['w']+2*mg,info['d']+2*mg;cs=.03;nx,ny=int(Wd/cs),int(De/cs);T=pos[tr].reshape(-1,3,3);rg=np.random.default_rng(1);ar=np.linalg.norm(np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]),axis=1);pk=rg.choice(len(T),400000,p=ar/ar.sum());r1,r2=np.sqrt(rg.random(400000)),rg.random(400000);pt=(1-r1)[:,None]*T[pk,0]+(r1*(1-r2))[:,None]*T[pk,1]+(r1*r2)[:,None]*T[pk,2]
    X=((pt[:,0]+Wd/2)/cs).astype(int);Y=((-pt[:,1]+De/2)/cs).astype(int);hm=np.full((ny,nx),9.);g=(X>=0)&(X<nx)&(Y>=0)&(Y<ny);np.minimum.at(hm,(Y[g],X[g]),np.maximum(pt[g,2],.004));occ=np.zeros((2*ny,2*nx));yy,xx=np.mgrid[-ny:ny,-nx:nx]*cs
    B=[0,.02,.05,.1,.16,.24,.34,.46,.6,.8,1.1,1.6,2.6]
    for a,b in zip(B,B[1:]):
      m=(hm>=a)&(hm<b)
      if not m.any():continue
      h=max((a+b)/2,.012);ker=h*h/(np.pi*(xx**2+yy**2+h*h)**2)*cs*cs;ker/=max(1,ker.sum());F=np.zeros((2*ny,2*nx));F[:ny,:nx]=m;occ+=np.real(np.fft.ifft2(np.fft.fft2(F)*np.fft.fft2(np.fft.ifftshift(ker))))
    oc=np.clip(occ[:ny,:nx],0,.93);e=np.minimum.reduce(np.meshgrid(np.minimum(np.arange(nx),np.arange(nx)[::-1]),np.minimum(np.arange(ny),np.arange(ny)[::-1])))*cs;oc*=np.clip(e/.25,0,1);Image.fromarray((oc*255).astype('u1')).save(f'{OUT}/{k}-s.png',optimize=True);info['s']=mg
  json.dump(info,open(f'{OUT}/{k}.json','w'));print('done',k,nv,len(ix)//3,info,round(time.time()-t0,1),flush=True)
for k in sys.argv[2:]:run(k)
