import { DW } from './cut.js';
// pano.js hám resize.js ushın ortaq shader bólekleri: AgX reń kestesi (T) hám panel súwreti
export const TONE = `vec3 tone(vec3 x){vec3 v=clamp((log2(max(x*ev,1e-5))+10.)/16.,0.,1.)*31.;float b=floor(min(v.b,30.)),f=v.b-b;vec2 u=(vec2(v.r+b*32.,v.g)+.5)/vec2(1024,32);return mix(textureLod(T,u,0.).rgb,textureLod(T,u+vec2(1./32.,0),0.).rgb,f);}
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}`;
export const TEX = `// t: diywal boylap metr, z: biyiklik; kesh: bir list 1,22 m
vec3 tex(sampler2D s,float t,float z){vec2 q=vec2(t/1.22,1.-z/3.);vec2 dx=clamp(dFdx(q),-.05,.05),dy=clamp(dFdy(q),-.05,.05);return lin(textureGrad(s,vec2(clamp(fract(q.x),.002,.998),clamp(q.y,.001,.999)),dx,dy).rgb);}`;
// paneldi kesiw (cut.js): Y — hár diywal bir qatar. 0: (biyikligi, bası); 1–16: túyin (nx, nz, p, A·64 + B; ≥32 — bólek); 18…: bólek (u0, eni, v0, ushı), (túri + burılıw·4 + qabat·16, reyka reńi)
export const CUT = `precision highp sampler2DArray;uniform sampler2DArray Z;uniform highp sampler2D Y;
vec3 cut(int w,float t,float z,float top,out float kd,out float s){
 kd=0.;s=9.;vec2 q=vec2(t,z),qx=dFdx(q),qy=dFdy(q);vec4 H=texelFetch(Y,ivec2(0,w),0);float c=H.y;
 if(c<0.||z>H.x)return vec3(0);if(H.x<top-.02)s=H.x-z;
 for(int i=0;i<16;i++){if(c>31.5)break;vec4 n=texelFetch(Y,ivec2(1+int(c+.5),w),0);float d=dot(n.xy,q)-n.z;s=min(s,abs(d));c=d<0.?floor(n.w/64.):mod(n.w,64.);}
 int l=18+2*int(c-31.5);vec4 g=texelFetch(Y,ivec2(l,w),0),k=texelFetch(Y,ivec2(l+1,w),0);float ty=mod(k.x,4.),r=mod(floor(k.x/4.+.01),4.),ly=floor(k.x/16.+.01);if(ty<.5)return vec3(0);kd=ty;
 bool odd=mod(r,2.)>.5;if(odd){q=q.yx;qx=qx.yx;qy=qy.yx;}q-=vec2(g.x,g.z);
 if(ty>1.5){float n=max(1.,floor(g.y/.0425+.5)),u=fract(q.x/g.y*n),f=clamp(length(vec2(qx.x,qy.x))/.0425,0.,1.);return k.yzw*mix(mix(.13,1.,smoothstep(.0,.07,u)*(1.-smoothstep(.64,.71,u)))*(.86+.28*u),.68,smoothstep(.35,.9,f));}
 float n=max(1.,ceil(g.y/1.22-.02)),e=g.y/n,j=floor(q.x/e),x=q.x-j*e,v=q.y/3.;
 if(abs(j)>.5&&abs(j-n)>.5)s=min(s,x);if(abs(j+1.)>.5&&abs(j+1.-n)>.5)s=min(s,e-x);
 if(g.w>3.01&&q.y>1.5)s=min(s,abs(q.y-3.*floor(v+.5)));
 vec2 m=vec2((x+(1.22-e)*.5)/1.22,fract(v)),a=vec2(1.22,3.);
 vec2 dx=clamp(qx/a,-.05,.05),dy=clamp(qy/a,-.05,.05);if(r>1.5){m.x=1.-m.x;dx.x=-dx.x;dy.x=-dy.x;}
 if(r<.5||r>2.5){m.y=1.-m.y;dx.y=-dx.y;dy.y=-dy.y;}
 return lin(textureGrad(Z,vec3(clamp(m,.002,.998),ly),dx,dy).rgb);}`;
// panel súwretlerin bir massiv tekstura etip jıynaw
export function layers(gl, unit, old, ims) {
  if (old) gl.deleteTexture(old);
  const w = 610, h = 1500, n = Math.max(1, ims.length), t = gl.createTexture(), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h;
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 11, gl.RGBA8, w, h, n);
  ims.forEach((im, i) => { g.drawImage(im, 0, 0, w, h); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, c); });
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v);
  const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D_ARRAY, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  return t;
}
// kesiw maǵlıwmatı bir kishi teksturada; hár sızıwda óz ornına baylanadı
export function setCut(gl, u, c, unit) {
  if (!u.Y) return; const o = gl.cutData ||= { t: gl.createTexture(), c: null };
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, o.t); if (o.c && (!c || o.c === c)) return; o.c = c || { d: new Float32Array(DW * 16) };
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, DW, 4, 0, gl.RGBA, gl.FLOAT, o.c.d);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
}
