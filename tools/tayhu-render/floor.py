# Pol maskası hám pol reńi (mebelsiz): python floor.py <scene> <flat|portal> <out.exr>
import layer as Y
from layer import *
sc,geo,out=sys.argv[1:4];s=buildpano(sc,geo,False);bpy.context.view_layer.update();n=0
for o in s.objects:
  o.pass_index=0
  if o.type in('MESH','CURVE'):
    if o.name in Y.furn and o.name not in Y.ART:o.visible_camera=False
    m=o.data.materials[0] if o.data.materials else None
    if m and m.name.split('.')[0]=='fl':o.pass_index=9;n+=1
  if o.type=='LIGHT':o.hide_render=True
r=s.render;r.threads=4;r.resolution_x=4096;r.resolution_y=2048;y=s.cycles;y.samples=1;y.use_denoising=False;y.use_adaptive_sampling=False;y.max_bounces=0;y.pixel_filter_type='BOX';y.filter_width=.01
v=s.view_layers[0];v.use_pass_object_index=True;v.use_pass_diffuse_color=True
f=r.image_settings;f.media_type='MULTI_LAYER_IMAGE';f.file_format='OPEN_EXR_MULTILAYER';f.color_depth='16';f.exr_codec='ZIP';r.filepath=AB(out);bpy.ops.render.render(write_still=True);print('done',sc,'floor objs',n,flush=True)
