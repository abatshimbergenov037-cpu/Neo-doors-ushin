// pano.js hám resize.js ushın ortaq shader bólekleri: AgX reń kestesi (T) hám panel súwreti
export const TONE = `vec3 tone(vec3 x){vec3 v=clamp((log2(max(x*ev,1e-5))+10.)/16.,0.,1.)*31.;float b=floor(min(v.b,30.)),f=v.b-b;vec2 u=(vec2(v.r+b*32.,v.g)+.5)/vec2(1024,32);return mix(textureLod(T,u,0.).rgb,textureLod(T,u+vec2(1./32.,0),0.).rgb,f);}
vec3 lin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}`;
export const TEX = `// t: diywal boylap metr, z: biyiklik; kesh: bir list 1,22 m
vec3 tex(sampler2D s,float t,float z){vec2 q=vec2(t/1.22,1.-z/3.);vec2 dx=clamp(dFdx(q),-.05,.05),dy=clamp(dFdy(q),-.05,.05);return lin(textureGrad(s,vec2(clamp(fract(q.x),.002,.998),clamp(q.y,.001,.999)),dx,dy).rgb);}`;
