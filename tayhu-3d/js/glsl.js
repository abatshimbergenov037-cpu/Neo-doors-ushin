// pano.js hám resize.js ushın ortaq shader bólekleri: AgX reń kestesi (T) hám panel súwreti
export const TONE = `vec3 tone(vec3 x){vec3 v=clamp((log2(max(x*ev,1e-5))+10.)/16.,0.,1.)*31.;float b=floor(min(v.b,30.)),f=v.b-b;vec2 u=(vec2(v.r+b*32.,v.g)+.5)/vec2(1024,32);return mix(textureLod(T,u,0.).rgb,textureLod(T,u+vec2(1./32.,0),0.).rgb,f);}
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}`;
// panel hám reyka uzınlıǵı (m) — kesiw kartasınan
export const LEN = { panel: 3, rail: 2.9 };
export const TEX = `uniform float sl,rl;// list hám reyka uzınlıǵı
// reykanıń uzınlıǵı boyınsha tigisi: qara juqa sızıq; px — yarım piksel (m)
float rj(float z,float top,float px){float k=floor(z/rl+.5);if(k<.5||top-k*rl<.005)return 1.;float w=max(.002,px*.8);return mix(.22,1.,smoothstep(w-px*.5,w+px,abs(z-k*rl)));}
float row(float z){return z-max(0.,floor((z-.004)/sl))*sl;}// list ishindegi biyiklik
// t: diywal boylap metr, z: biyiklik; kesh: bir list 1,22 m
float span(sampler2D s){vec2 r=vec2(textureSize(s,0));return max(1.,floor(r.x/r.y*2.459+.5));}// súwrette qansha list bar
vec3 tex(sampler2D s,float t,float z){vec2 q=vec2(t/1.22/span(s),1.-z/3.);vec2 dx=clamp(dFdx(q),-.05,.05),dy=clamp(dFdy(q),-.05,.05);return lin(textureGrad(s,vec2(clamp(fract(q.x),.002,.998),clamp(q.y,.001,.999)),dx,dy).rgb);}`;
// diywaldı bóleklew: zn — 4 diywal × 6 bólek (x0, x1, qabat, túri: 0 panelsiz 1 panel 1.2 bir neshe listke jayılǵan naǵıs 1.4 jılısıp turǵan naǵıs — P 2 reyka), zc — reyka reńi, zh — panel biyikligi
export const CUT = `precision highp sampler2DArray;uniform sampler2DArray Z;uniform vec4 zn[24];uniform vec3 zc[24];uniform vec4 zh;
vec3 cut(int w,float t,float z,float top,out float kd,out float s){
 kd=0.;s=9.;vec2 r=vec2(t/1.22,-z/3.),dx=clamp(dFdx(r),-.05,.05),dy=clamp(dFdy(r),-.05,.05);float dFz=fwidth(z),zz=row(z),fw=length(vec2(dx.x,dy.x))*1.22,h=zh[w];
 if(z>h)return vec3(0);if(h<top-.02)s=h-z;t=max(t,0.);
 for(int i=0;i<6;i++){vec4 q=zn[w*6+i];if(t>=q.y)continue;if(q.w<.5)return vec3(0);
  kd=q.w;if(i>0)s=min(s,t-q.x);if(i<5&&zn[w*6+i+1].y>0.)s=min(s,q.y-t);
  float x=t-q.x,d=q.y-q.x;
  if(q.w>1.5){float n=max(1.,floor(d/.0425+.5)),u=fract(x/d*n),f=clamp(fw/.0425,0.,1.);return zc[w*6+i]*rj(z,h,abs(dFz)*.5+1e-4)*mix(mix(.13,1.,smoothstep(.0,.07,u)*(1.-smoothstep(.64,.71,u)))*(.86+.28*u),.68,smoothstep(.35,.9,f));}
  // kesiw kartasınday: aldın pútin listler, oń shetinde qalǵanı
  bool os=q.w>1.22&&q.w<1.28;if(os)zz=h>3.?z*3./h:z;// qaldıqtan jıynalǵan panno: listleri joq
  float n=max(1.,ceil(d/1.22-.0041)),j=clamp(floor(x/1.22),0.,n-1.),e=x-j*1.22;vec2 g=vec2(e/1.22,1.-zz/3.);g.y=g.y<0.?g.y+1.:g.y;
  float J=q.w>1.1?j:0.;
  if(!os){if(j>0.)s=min(s,e);if(j<n-1.)s=min(s,1.22-e);if(z>sl)s=min(s,zz);else if(h>sl+.01)s=min(s,sl-z);if(h>sl*2.&&z>sl)s=min(s,sl-zz);}
  if(q.w>1.3)return tex(P,x,zz);
  return lin(textureGrad(Z,vec3(clamp(g,.002,.998),q.z+J),dx,dy).rgb);}
 return vec3(0);}`;
// «súwret#2/4» — keń súwrettiń ekinshi listi
export async function slices(imgs, load) {
  const m = new Map(); return Promise.all(imgs.map(async s => { const [u, q] = s.split('#'), [j, n] = q ? q.split('/').map(Number) : [0, 1]; if (!m.has(u)) m.set(u, load(u)); return { im: await m.get(u), j, n }; }));
}
// panel súwretlerin bir massiv tekstura etip jıynaw
// lean — kúshsiz telefon: qabat kóp bolsa (panno tórt diywalda) hár biri kishireytiledi, jámi 8 tolıq qabattan aspaydı
export function layers(gl, unit, old, ims, lean) {
  if (old) gl.deleteTexture(old);
  const n = Math.max(1, ims.length), f = lean && n > 8 ? Math.sqrt(8 / n) : 1, w = Math.round(610 * f), h = Math.round(1500 * f), t = gl.createTexture(), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h;
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(h)) + 1, gl.RGBA8, w, h, n);
  ims.forEach(({ im, j, n }, i) => { const e = im.width / n; g.drawImage(im, e * j, 0, e, im.height, 0, 0, w, h); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, c); });
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v);
  const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D_ARRAY, x.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  return t;
}
export const setCut = (gl, u, c) => { if (!c || !u.zn) return; gl.uniform4fv(u.zn, c.n); gl.uniform3fv(u.zc, c.c); gl.uniform4fv(u.zh, c.h); };
