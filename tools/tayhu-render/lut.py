import bpy,numpy as np
# AgX Medium High Contrast → 32^3 LUT; kiriw x=2^(v*16-10)
N=32;s=bpy.context.scene;s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
g=2.**(np.arange(N)/(N-1)*16-10);a=np.ones((N,N*N,4),'f4')
for b in range(N):
  for y in range(N):a[y,b*N:(b+1)*N,0]=g;a[y,b*N:(b+1)*N,1]=g[y];a[y,b*N:(b+1)*N,2]=g[b]
i=bpy.data.images.new('l',N*N,N,float_buffer=True);print(i.colorspace_settings.name)
i.pixels.foreach_set(a.ravel());i.update();s.render.dither_intensity=0;f=s.render.image_settings;f.file_format='PNG';f.color_mode='RGB';i.save_render('lut_f.png',scene=s)
