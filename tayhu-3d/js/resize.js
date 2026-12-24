/* TAYHU 3D — 360° foto bólmeniń ólshemin ózgertiw.
   Foto eki qabatqa bólingen: bos bólme (A + mebelsiz H) hám mebel (tereńlik toru V, nomeri I). Diywal, pol hám potolok
   jańa ólshemge sozıladı, panel hám profil qaytadan qoyıladı, mebel óz kóleminde jańa ornına kóshedi. */
import { TONE, TEX, CUT } from './glsl.js';

export const BASE = { w: 4.88, d: 5.4, h: 3 };
const C0 = 3.55, EYE = 1.4;
// l, r — aldıńǵı diywal janında poldıń sozılıw orı; m — bólme ortasında; ya — gilemniń sońı, yb — artqı mebeldiń aldı, ya…yc — taza pol
const KN = { divan: { l: 1.95, r: 1.6, m: 2.1, ya: 3.1, yb: 4.7, yc: 4.25 }, yatoq: { l: 1.72, r: 1.7, m: 1.72, ya: 3.1, yb: 4.7, yc: 4.25 }, tv: { l: 1.68, r: 1.58, m: 2.1, ya: 3.55, yb: 4.1, yc: 3.98 }, as: { l: 1.6, r: 1.6, m: 1.6, ya: 3.1, yb: 4.7, yc: 4.25 }, ofis: { l: 2.2, r: 1.6, m: 1.6, ya: 3.1, yb: 4.7, yc: 4.25 }, bos: { l: 1.6, r: 1.6, m: 1.6, ya: 3.1, yb: 4.7, yc: 4.25 } };
// mebel toparları: tayanısh noqatı (x, y)
const PIV = {
  divan: { 1: [0, 0], 2: [-.1, -2.07], 3: [1.65, -2.12], 4: [1.98, -.54], 5: [-1.68, -.54], 8: [-.35, -5.4] },
  yatoq: { 1: [0, 0], 4: [2.05, -.67], 6: [-1.42, -.32], 7: [1.42, -.32], 8: [-.7, -5.4] },
  tv: { 1: [0, 0], 2: [-.1, -2.32], 3: [1.55, -2.47], 4: [2, -.62], 8: [-.2, -5.4] },
  as: { 2: [0, -1.87], 4: [1.95, -.57], 5: [-1.95, -.52], 8: [-.3, -5.4] },
  ofis: { 1: [0, 0], 2: [0, -1.67], 4: [1.95, -.57], 5: [-1.85, -.47], 8: [-.35, -5.4] },
  bos: {}
};

const HEAD = `#version 300 es
precision highp float;precision highp int;
uniform sampler2D A,L,M,T,P,B,H,HL,HM,I,Q,FL,FT,CT;uniform vec2 fk;uniform vec4 ck,cg,cr[48],ct[12],lu,lp,lr[3],lb[7];uniform vec3 cc,cl,lw[14];uniform int cn;uniform float seam;uniform vec2 res,rot;uniform float fov,lmax,ev,cy;uniform int mix_;uniform vec3 prof,slat,ap,dim;
uniform vec4 kx;uniform vec2 ky[6],kr[6],kz[4];uniform float mid,yc;
out vec4 o;const vec3 C=vec3(0,-3.55,1.4);const float PI=3.14159265;
${TONE}
${TEX}
${CUT}
vec3 ray(){vec2 s=(gl_FragCoord.xy*2.-res)/res.y*tan(fov*.5);vec3 d=normalize(vec3(s.x,1,s.y));
 float c=cos(rot.y),n=sin(rot.y);d=vec3(d.x,d.y*c-d.z*n,d.y*n+d.z*c);c=cos(rot.x);n=sin(rot.x);return vec3(d.x*c+d.y*n,-d.x*n+d.y*c,d.z);}
vec2 dir(vec3 p){vec3 d=normalize(p-C);return vec2(atan(d.x,d.y)/(2.*PI)+.5,acos(clamp(d.z,-1.,1.))/PI);}
float inv(vec2 k[6],float v){for(int i=1;i<6;i++)if(v<=k[i].y||i==5)return mix(k[i-1].x,k[i].x,(v-k[i-1].y)/max(k[i].y-k[i-1].y,1e-4));return v;}
float invz(float v){for(int i=1;i<4;i++)if(v<=kz[i].y||i==3)return mix(kz[i-1].x,kz[i].x,(v-kz[i-1].y)/max(kz[i].y-kz[i-1].y,1e-4));return v;}
// pol/potolok/artqı diywal eni: ósse — a..b aralıǵı sozıladı, kishireyse — ortası óz ólsheminde qalıp, eki shetı qısıladı
float grow(){return dim.x*.5-2.44;}
float invx(float x,float a){float e=grow();if(e<=0.){float t=abs(x),m=mid*.5;return sign(x)*(t<m?t*1.22/m:1.22+(t-m)*1.22/(dim.x*.5-m));}float t=abs(x),b=a+.13;return sign(x)*(t<a?t:t<b+e?a+(t-a)*.13/(.13+e):t-e);}
float edge(float x,float y){return x<0.?kx.x:mix(kx.y,kx.z,smoothstep(1.,1.25,-y));}
vec4 one(sampler2D s,sampler2D h,vec2 uv){return mix(textureLod(s,uv,0.),textureLod(h,uv,0.),smoothstep(0.,1.,textureLod(I,uv,0.).g));}
// bir zona: aldın pútin listler, sońında qalǵanı (kesiw kartasınday)
vec3 list(sampler2D s,float t,float wd,float z,out float seam){float n=max(1.,ceil(wd/1.22-.0041)),i=clamp(floor(t/1.22),0.,n-1.),q=t-i*1.22,zz=row(z);vec2 g=vec2(q/1.22,1.-zz/3.);g.y=g.y<0.?g.y+1.:g.y;float N=span(s);if(N>1.)g.x=fract(t/1.22/N);
 seam=min(i>0.?q:9.,i<n-1.?1.22-q:9.);if(z>sl)seam=min(seam,zz);if(dim.z>(floor(z/sl)+1.)*sl+.01)seam=min(seam,sl-zz);
 vec2 r=vec2(t/1.22/N,-z/3.),dx=clamp(dFdx(r),-.05,.05),dy=clamp(dFdy(r),-.05,.05);return lin(textureGrad(s,clamp(g,.002,.998),dx,dy).rgb);}
struct Hit{vec3 p,s;int f;};// f: 0 pol 1 potolok 2 on 3 sol 4 artqı 5 aldı 6 portal
Hit hit(vec3 d){
 vec3 c=vec3(0,cy,1.4);float yf=mix_==2?-.02:-.008,t=1e9;Hit h;h.f=0;vec3 i=1./(d+vec3(equal(d,vec3(0)))*1e-6);
 if(d.z<0.)t=-c.z*i.z;
 if(d.z>0.){float q=(dim.z-.18-c.z)*i.z;if(c.y+d.y*q<-.2){t=q;h.f=1;}}
 float q=(sign(d.x)*dim.x*.5)*i.x;if(q>0.&&q<t){t=q;h.f=d.x>0.?2:3;}
 if(d.y<0.){q=(-dim.y-c.y)*i.y;if(q<t){t=q;h.f=4;}}
 else{q=(yf-c.y)*i.y;if(q<t){t=q;h.f=5;}
  if(mix_==1){q=(-.122-c.y)*i.y;vec3 p=c+d*q;if(q>0.&&q<=t+.2&&abs(p.x)<mid*.5+.012&&p.z>.088&&p.z<dim.z-.288){t=q;h.f=6;}}}
 h.p=c+d*t;vec3 p=h.p,s=p;s.z=invz(p.z);
 if(h.f<2){s.y=-inv(ky,-p.y);s.x=invx(p.x,edge(p.x,p.y));}
 else if(h.f==2){s.x=2.44;s.y=-inv(kr,-p.y);}
 else if(h.f==3){s.x=-2.44;s.y=p.y*5.4/dim.y;}
 else if(h.f==4){s.y=-5.4;s.x=grow()<0.?p.x*4.88/dim.x:invx(p.x,1.75);}
 else s.x=invx(p.x,edge(p.x,0.));
 h.s=s;return h;}
// jańa panel reńi; line — profil/tigis úlesi
vec3 skin(inout Hit h,out float line){
 vec3 p=h.p,k=vec3(.5);float seam=9.,x=p.x,W=dim.x,m=mid*.5,px=fwidth(abs(p.x)+abs(p.z))*.5+1e-4,w=.0035;line=0.;
 vec3 kP=vec3(.5),kB=kP;float s1,s2,jr=rj(p.z,dim.z,fwidth(p.z)*.5+1e-4);
 if(mix_==5){float kd=0.;if(h.f>1)k=cut(h.f==5?0:h.f==2?1:h.f==4?2:3,h.f==5?x+W*.5:h.f==2?-p.y:h.f==4?W*.5-x:p.y+dim.y,p.z,dim.z-.18,kd,seam);if(kd<.5){k=ap;seam=9.;}}
 else if(mix_==1){kP=list(P,x+m,mid,p.z,s1);kB=list(B,x+W*.5,W,p.z,s2);if(h.f==6)k=kP;else{k=kB;seam=s2;}}
 else if(mix_==0||mix_==4){k=list(P,h.f==5?x+W*.5:h.f==4?W*.5-x:h.f==2?-p.y:p.y+dim.y,h.f>=4?W:dim.y,p.z,seam);}
 else{kP=list(P,x+m,mid,p.z,s1);kB=list(B,x<0.?x+W*.5:x-m,W*.5-m,p.z,s2);bool c=abs(x)<m;k=c?kP:mix_==2?slat*jr:kB;seam=c?s1:mix_==2?9.:s2;float e=abs(abs(x)-m)-.003;if(e<seam){seam=max(e,0.);w=.004;}}
 if(h.f==5||(mix_>3&&h.f>1&&h.f<5))line=1.-smoothstep(w-px,w+px,seam);
 if(h.f==5){float a=h.s.x;
  if(mix_==2&&abs(x)>m+.006){float N=max(1.,floor((W*.5-m-.02)/.0425+.5)),c=(W*.5-m-.02)/N,u=clamp((abs(x)-m-.01)/c,0.,N-.001),j=clamp(floor((abs(a)-1.23)/.0428571+.5),0.,27.);a=sign(x)*(1.23+(j+fract(u))*.0428571);}
  else for(int i=-1;i<2;i++){float q=float(i)*1.22,e=a-q;if(abs(e)<.024)a=q+(e<0.?-.024:.024);}
  h.s.x=a;}
 return k;}
`;
const BG = HEAD + `
vec3 around(vec3 p){vec3 c=vec3(0);for(int y=-2;y<3;y++)for(int x=-2;x<3;x++){vec3 q=p+vec3(x,y,0)*.13;q.x=clamp(q.x,-2.25,2.36);c+=textureLod(Q,dir(q),1.).rgb;}return c/25.;}
// lyustra: q — potolok ortasınan; x — qara bólekleri (sım, shashka), y — jaqtı bólekleri (saqıyna, shar). lu: saqıyna, shar, sım sanı, shashka radiusı; lp: ortadan jılısıwı (x, y), saqıyna juwanlıǵı, qorshaw sharı
vec2 lus(vec3 q){float d=9.,e=9.;
 for(int i=0;i<3;i++){if(float(i)>=lu.x)break;vec3 v=q-lr[i].xyz;e=min(e,length(vec2(length(v.xy)-lr[i].w,v.z))-lp.z);}
 for(int i=0;i<7;i++){if(float(i)>=lu.y)break;e=min(e,length(q-lb[i].xyz)-lb[i].w);}
 for(int i=0;i<7;i++){if(float(i)>=lu.z)break;vec3 a=lw[2*i],b=lw[2*i+1]-a,v=q-a;d=min(d,length(v-b*clamp(dot(v,b)/max(dot(b,b),1e-6),0.,1.))-.003);}
 vec2 w=vec2(length(q.xy)-lu.w,abs(q.z+.014)-.014);d=min(d,min(max(w.x,w.y),0.)+length(max(w,0.)));
 return vec2(d,e);}
void main(){
 vec3 d=ray();Hit h=hit(d);float ln;vec3 k=skin(h,ln);vec2 uv=dir(h.s);
 vec3 a=one(A,H,uv).rgb,m=one(M,HM,uv).rgb,l=pow(one(L,HL,uv).rgb,vec3(2.2))*lmax;
 // pol: sozılǵan jerde taqtay naǵısı óz ólsheminde qayta salınadı
 if(h.f==0&&fk.x==0.){vec2 e=max(vec2(grow(),dim.y-5.4),0.);float ka=edge(h.p.x,h.p.y),t=abs(h.p.x),q=-h.p.y;
  vec2 z=vec2(smoothstep(ka-.04,ka+.04,t)*(1.-smoothstep(ka+.09+e.x,ka+.17+e.x,t))*step(.02,e.x),smoothstep(kx.w-.04,kx.w+.04,q)*(1.-smoothstep(kx.w+.16+e.y,kx.w+.24+e.y,q))*step(.02,e.y));
  float w=max(z.x,z.y);
  // naǵıs artqı jaqtaǵı bos poldan alınadı (ya…yc), sheti aynadaǵıday qaytadı
  if(w>0.){vec3 s=h.s;s.x=1.9-abs(mod(h.p.x+1.9,7.6)-3.8);float r=yc-kx.w-.05;s.y=-(kx.w+.05+r-abs(mod(q-kx.w-.05,2.*r)-r));
   vec2 b=dir(s);a=mix(a,clamp(around(h.s)*clamp(one(A,H,b).rgb/max(around(s),.02),.82,1.2),0.,1.),w);}}
 // tańlanǵan pol: FL — poldaǵı jaqtı, FT — material, I.b — pol maskası
 if(h.f==0&&fk.x>0.){vec2 t=h.p.xy/fk.x;vec3 e=pow(textureLod(FL,uv,0.).rgb,vec3(2.2))*fk.y,c=lin(textureGrad(FT,t,clamp(dFdx(t),-.1,.1),clamp(dFdy(t),-.1,.1)).rgb);a=mix(a,tone(e*(c+.012)),textureLod(I,uv,0.).b);}
 // potolok (ck.x: 1 panel, 2 reyka, 3 natyajnoy; ck.y: 1 — eni boylap; ck.z: 1 — polotno reńli; ck.w — jaqtı kúshi): aq boyaw ornına material.
 // Jaqtısı fotonıń ózinen alınadı: e — tone(e) ≈ a
 if(h.f==1&&ck.x>0.){vec2 q=ck.y>.5?vec2(-h.p.y,h.p.x+dim.x*.5):vec2(h.p.x+dim.x*.5,-h.p.y);vec3 kc=cc;float px=max(fwidth(q.x),fwidth(q.y)),dw=min(min(dim.x*.5-abs(h.p.x),-.2-h.p.y),dim.y+h.p.y);
  if(ck.x<1.5){float zz=mod(q.y,sl),e=mod(q.x,1.22);kc=tex(CT,q.x,zz)*mix(.5,1.,smoothstep(.0012,.0028+px,min(min(e,1.22-e),min(zz,sl-zz))));}
  else if(ck.x<2.5){float u=fract(q.x/.0425),f=clamp(fwidth(q.x)/.0425,0.,1.);kc=cc*rj(q.y,1e3,fwidth(q.y)*.5+1e-4)*mix(mix(.13,1.,smoothstep(.0,.07,u)*(1.-smoothstep(.64,.71,u)))*(.86+.28*u),.68,smoothstep(.35,.9,f));}
  // fotodaǵı potolok shıraqları (qara dóńgelekler) jasırıladı: átirapınıń ortasha reńi menen toltırıladı
  if(ck.x>2.5){vec3 bq=textureLod(Q,uv,5.).rgb;float lb=dot(bq,vec3(.333));a=mix(a,bq*(1.+.5*max(0.,.92-lb)),smoothstep(.07,.2,1.-dot(a,vec3(.333))/max(lb,.05))*smoothstep(.05,.25,dw));}
  if(ck.x<2.5||ck.z>.5){vec3 c=lin(a),t=c/max(max(c.r,max(c.g,c.b)),1e-4);float lo=-11.,hi=7.,y=dot(a,vec3(.3,.5,.2));
   for(int i=0;i<9;i++){float v=.5*(lo+hi);if(dot(tone(t*exp2(v)),vec3(.3,.5,.2))<y)lo=v;else hi=v;}
   vec3 e=t*exp2(.5*(lo+hi));a=clamp(a+(tone(e*kc/.8)-tone(e))*smoothstep(0.,.012,dw),0.,1.);}
  // natyajnoy: cr — tuwrı múyeshler (ortası, yarım ólshemi), ct — 1 jaqtı, 2 qara trek, 3 spot; cl — sızıq reńi; cg — shetki jaqtı
  if(ck.x>2.5){vec2 cp=vec2(h.p.x,h.p.y+dim.y*.5);float pw=px*.7+1e-4,li=0.,bl=0.,dl=9.;
   for(int i=0;i<48;i++){if(i>=cn)break;vec4 r=cr[i];float t=ct[i>>2][i&3];
    if(t>3.5){float sd;// iyilgen sızıq: 5 oval, 6 jumalaq ramka, 7/8 tolqın
     if(t<5.5){vec2 v=cp-r.xy;float f=length(v/r.zw);sd=abs(f-1.)/max(length(v/(r.zw*r.zw))/max(f,1e-4),1e-4);}
     else if(t<6.5){vec2 q=abs(cp)-r.xy+r.z;sd=abs(length(max(q,0.))+min(max(q.x,q.y),0.)-r.z);}
     else{vec2 v=t>7.5?cp.yx:cp;float ph=(v.y+r.y)*r.w;sd=max(abs(v.x-r.x-r.z*sin(ph))/sqrt(1.+pow(r.z*r.w*cos(ph),2.)),abs(v.y)-r.y);}
     sd-=.015;li=max(li,1.-smoothstep(-pw,pw,sd));dl=min(dl,max(sd,0.));}
    else if(t>2.5){float e=length(cp-r.xy);bl=max(bl,1.-smoothstep(r.z*1.45-pw,r.z*1.45+pw,e));li=max(li,1.-smoothstep(r.z*.72-pw,r.z*.72+pw,e));dl=min(dl,e*1.6);}
    else{vec2 d=abs(cp-r.xy)-r.zw;float sd=max(d.x,d.y),c=1.-smoothstep(-pw,pw,sd);if(t>1.5)bl=max(bl,c);else{li=max(li,c);dl=min(dl,max(sd,0.));}}}
   a=mix(a,vec3(.035),bl);a+=(1.-a)*cl*exp(-dl/.085)*.34*ck.w*(1.-bl);a=mix(a,cl,li);
   if(lu.w>0.){vec2 cq=cp-lp.xy;a+=(1.-a)*cl*exp(-dot(cq,cq)/.9)*.2*ck.w;}// lyustranıń potolokqa túsken jaqtısı
   if(cg.w>0.)a+=(1.-a)*cg.rgb*(exp(-max(dw,0.)/.26)*.6*ck.w+(1.-smoothstep(.009,.016+pw,dw)));}}
 vec3 z=a+m.r*(tone(l*k)-tone(l*.5))+m.g*(tone(l*prof)-tone(l*.8));
 if(mix_>3)z+=m.b*(tone(l*k)-tone(l*ap));
 if(ck.x>2.5&&cg.w>0.&&h.f>=2&&h.f<=4)z+=(1.-z)*cg.rgb*exp(-max(dim.z-.18-h.p.z,0.)/.3)*.5*ck.w;// shetki jaqtı diywaldıń joqarısına da túsedi
 float on=h.f==5?max(m.r,m.g):mix_>3?m.b:0.;
 z=mix(z,tone(l*prof*.9),ln*on*seam);
 // lyustra: nurdı figuraǵa shekem adımlaymız; jiyegi piksel enine qarap jumsartıladı
 float pc=length(fwidth(d))*.6+1e-5;
 if(ck.x>2.5&&lu.w>0.){vec3 c0=vec3(lp.x,-dim.y*.5+lp.y,dim.z-.18),oc=vec3(0,cy,1.4)-c0+vec3(0,0,.35);float b=dot(oc,d),ds=b*b-dot(oc,oc)+lp.w*lp.w;
  if(ds>0.){float t=max(-b-sqrt(ds),0.),te=-b+sqrt(ds),ad=0.,ae=0.,ge=9.,sh=1.;
   for(int i=0;i<72;i++){if(t>te)break;vec2 s=lus(vec3(0,cy,1.4)+d*t-c0);float w=t*pc;ad=max(ad,1.-smoothstep(0.,1.,s.x/w));ae=max(ae,1.-smoothstep(0.,1.,s.y/w));ge=min(ge,s.y);
    float m_=min(s.x,s.y);if(m_<w*.15){if(s.x<s.y)ae=0.;else{for(int j=0;j<3;j++)t+=lus(vec3(0,cy,1.4)+d*t-c0).y;vec3 q=vec3(0,cy,1.4)+d*t-c0;vec2 e=vec2(.004,0);vec3 n=normalize(vec3(lus(q+e.xyy).y,lus(q+e.yxy).y,lus(q+e.yyx).y)-lus(q).y);sh=.74+.26*pow(max(dot(n,-d),0.),.7);}break;}t+=max(m_,w*.4);}
   z+=(1.-z)*cl*exp(-max(ge,0.)/.07)*.4*ck.w;z=mix(z,mix(cl,vec3(1),.35)*sh,ae);z=mix(z,vec3(.045,.04,.035),ad*(1.-ae));}}
 o=vec4(clamp(z,0.,1.),1);}`;
// Q — bos bólmeniń juwırılǵan nusqası (poldıń jaqtısı ushın)
const LW = `#version 300 es
precision highp float;uniform sampler2D A,H,I;out vec4 o;
void main(){vec4 c=vec4(0);for(int y=0;y<4;y++)for(int x=0;x<4;x++){vec2 u=(gl_FragCoord.xy-.5+(vec2(x,y)+.5)/4.)/vec2(1024,512);c+=mix(textureLod(A,u,0.),textureLod(H,u,0.),textureLod(I,u,0.).g);}o=vec4(c.rgb/16.,1);}`;
const FV = `#version 300 es
precision highp float;in vec3 pos;in vec2 at;uniform vec2 res,rot;uniform float fov,cy;out vec2 uv;
void main(){uv=at;vec3 d=pos-vec3(0,cy,1.4);float c=cos(rot.x),n=sin(rot.x);d=vec3(d.x*c-d.y*n,d.x*n+d.y*c,d.z);c=cos(rot.y);n=sin(rot.y);d=vec3(d.x,d.y*c+d.z*n,-d.y*n+d.z*c);
 float f=1./tan(fov*.5);gl_Position=vec4(d.x*f*res.y/res.x,d.z*f,(d.y*30.05-3.)/29.95,d.y);}`;
const FF = HEAD.replace('uniform vec2 res', 'uniform float id;in vec2 uv;uniform vec2 res') + `
float is(ivec2 p,ivec2 n){p.x=(p.x+n.x)%n.x;p.y=clamp(p.y,0,n.y-1);return abs(texelFetch(I,p,0).r*255./28.-id)<.4?1.:0.;}
void main(){
 ivec2 n=textureSize(I,0);vec2 q=uv*vec2(n)-.5,f=fract(q);ivec2 i=ivec2(floor(q));
 float w=mix(mix(is(i,n),is(i+ivec2(1,0),n),f.x),mix(is(i+ivec2(0,1),n),is(i+1,n),f.x),f.y);
 float g=max(fwidth(w),.12);Hit h=hit(ray());float ln;vec3 k=skin(h,ln);w=smoothstep(.5-g,.5+g,w);
 if(w<.04)discard;
 vec3 a=textureLod(A,uv,0.).rgb,m=textureLod(M,uv,0.).rgb,l=pow(textureLod(L,uv,0.).rgb,vec3(2.2))*lmax;
 a+=m.r*(tone(l*k)-tone(l*.5))+m.g*(tone(l*prof)-tone(l*.8));if(mix_>3)a+=m.b*(tone(l*k)-tone(l*ap));
 o=vec4(clamp(a,0.,1.),w);}`;

const mixv = (a, b, t) => a + (b - a) * t;
const fwd = (k, v) => { for (let i = 1; i < k.length; i++) if (v <= k[i][0] || i === k.length - 1) return mixv(k[i - 1][1], k[i][1], (v - k[i - 1][0]) / (k[i][0] - k[i - 1][0])); };

// ólshem boyınsha barlıq túyinler
export function fields(scene, s) {
  const K = KN[scene], e = s.w / 2 - 2.44, sx = Math.min(1, s.w / 4.88), g = s.d - 5.4, dz = s.h - 3;
  // qısqa bólme kamera menen birge birdey qısıladı: sonda zatlardıń artındaǵı kórinbegen jer ashılıp qalmaydı
  const q = Math.min(1, s.d / 5.4), ky = [[0, 0], [K.ya, K.ya * q], [K.ya + .2, (K.ya + .2) * q + Math.max(0, g)]].concat([4.2, 5, 5.4].map(v => [v, v * q + Math.max(0, g)]));
  // oń diywal: súwret (1,65–2,95) hám esik (3,72–4,86) óz eninde
  const rig = 2.44, flex = 2.96, f = Math.max(.35, (s.d - rig) / flex), r = Math.min(1, s.d / (rig + flex * f)); let y = 0;
  const kr = [[0, 0], ...[[1.65, 1], [2.95, 0], [3.72, 1], [4.86, 0], [5.4, 1]].map(([v, fl], i, a) => { const l = v - (i ? a[i - 1][0] : 0); y += l * (fl ? f : 1) * r; return [v, y]; })];
  if (scene === 'bos') kr.forEach((v, i) => { v[0] = i * 1.08; v[1] = i / 5 * s.d; });
  const kz = dz >= 0 ? [[0, 0], [2.3, 2.3], [2.69, 2.69 + dz], [3, s.h]] : [[0, 0], [1, 1], [2.69, 2.69 + dz], [3, s.h]];
  const mid = Math.min(2.44, s.w - .64);
  const cam = C0 * q;
  const fx = (x, y) => { if (e <= 0) { const t = Math.abs(x), m = mid / 2; return Math.sign(x) * (t < 1.22 ? t * m / 1.22 : m + (t - 1.22) * (s.w / 2 - m) / 1.22); } const a = x < 0 ? K.l : y < -1.1 ? K.m : K.r, t = Math.abs(x); return Math.sign(x) * (t < a ? t : t < a + .13 ? a + (t - a) * (.13 + e) / .13 : t + e); };
  return { K, e, sx, sm: mid / 2.44, ss: e < 0 ? Math.max(.6, Math.sqrt((s.w / 2 - mid / 2) / 1.22)) : 1, q, ky, kr, kz, mid, cam, fx };
}

export class Resizer {
  constructor(pano) {
    const gl = this.gl = pano.gl; this.o = pano;
    this.bg = pano.program(pano.VERT, BG); this.fg = pano.program(FV, FF); this.lw = pano.program(pano.VERT, LW);
    this.q = gl.createTexture(); this.fb = gl.createFramebuffer();
    this.vao = gl.createVertexArray(); this.vb = gl.createBuffer(); this.ub = gl.createBuffer(); this.ib = gl.createBuffer();
    gl.bindVertexArray(this.vao);
    const at = (n, b, c, t, nm) => { const l = gl.getAttribLocation(this.fg.p, n); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, t, nm, 0, 0); };
    at('pos', this.vb, 3, gl.FLOAT, false); at('at', this.ub, 2, gl.FLOAT, false);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ib); gl.bindVertexArray(pano.vao);
  }
  low() {
    const gl = this.gl; gl.activeTexture(gl.TEXTURE10); gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
    gl.activeTexture(gl.TEXTURE11); gl.bindTexture(gl.TEXTURE_2D, this.q); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1024, 512, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.q, 0);
    gl.viewport(0, 0, 1024, 512); gl.useProgram(this.lw.p); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE10); gl.bindTexture(gl.TEXTURE_2D, this.q); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  // tor: <scene>-v.bin — [i, j, tereńlik*6000, nomer] uint16
  mesh(buf) {
    const gl = this.gl, a = new Uint16Array(buf), n = a.length / 4, src = this.src = new Float32Array(n * 3), uv = new Float32Array(n * 2), ids = this.ids = new Uint8Array(n), GW = 1024, GH = 512;
    const at = new Int32Array((GW + 1) * (GH + 1)), idx = []; this.parts = [];
    for (let s = 0; s < n;) {
      const id = a[s * 4 + 3], from = idx.length; let t = s; at.fill(-1);
      for (; t < n && a[t * 4 + 3] === id; t++) {
        const i = a[t * 4], j = a[t * 4 + 1], r = a[t * 4 + 2] / 6000, u = (i / GW - .5) * 2 * Math.PI, v = j / GH * Math.PI;
        at[j * (GW + 1) + i] = t; ids[t] = id; uv[t * 2] = i / GW; uv[t * 2 + 1] = j / GH;
        src[t * 3] = Math.sin(v) * Math.sin(u) * r; src[t * 3 + 1] = Math.sin(v) * Math.cos(u) * r - C0; src[t * 3 + 2] = Math.cos(v) * r + EYE;
      }
      for (let k = s; k < t; k++) { const i = a[k * 4], j = a[k * 4 + 1]; if (i === GW || j === GH) continue; const c = j * (GW + 1) + i, q = [k, at[c + 1], at[c + GW + 1], at[c + GW + 2]]; if (Math.min(...q) >= 0) idx.push(q[0], q[1], q[2], q[2], q[1], q[3]); }
      this.parts.push({ id, from, n: idx.length - from }); s = t;
    }
    gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, this.ub); gl.bufferData(gl.ARRAY_BUFFER, uv, gl.STATIC_DRAW); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(idx), gl.STATIC_DRAW); gl.bindVertexArray(this.o.vao);
  }
  size(scene, s) {
    const gl = this.gl, F = this.F = fields(scene, s), P = PIV[scene], n = this.ids.length, out = new Float32Array(n * 3), T = {};
    this.s = s; this.wide = s.w / 2 / F.cam * 1.265;
    for (const id in P) {
      const [px, py] = P[id], back = +id === 8, wide = +id === 1, small = id < 3 ? F.sm : F.ss;
      T[id] = { px, py, x: F.fx(px, py), y: back ? -s.d : -fwd(F.ky, -py), kx: wide ? F.sm : back ? F.sx : small, ky: F.q };
      if (back) T[id].x = px * F.sx;
    }
    for (let i = 0; i < n; i++) { const t = T[this.ids[i]], k = i * 3; out[k] = t.x + (this.src[k] - t.px) * t.kx; out[k + 1] = t.y + (this.src[k + 1] - t.py) * t.ky; out[k + 2] = fwd(F.kz, Math.max(0, this.src[k + 2])); }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vb); gl.bufferData(gl.ARRAY_BUFFER, out, gl.DYNAMIC_DRAW);
    this.parts.sort((a, b) => Math.hypot(T[b.id].x, T[b.id].y + F.cam) - Math.hypot(T[a.id].x, T[a.id].y + F.cam));
  }
  paint(w, h, set) {
    const gl = this.gl, F = this.F, s = this.s, K = F.K;
    gl.clear(gl.DEPTH_BUFFER_BIT);
    for (const g of [this.bg, this.fg]) {
      gl.useProgram(g.p); set(g.u); const u = g.u;
      gl.uniform3f(u.dim, s.w, s.d, s.h); gl.uniform1f(u.cy, -F.cam); gl.uniform1f(u.mid, F.mid); gl.uniform4f(u.kx, K.l, K.r, K.m, K.ya); gl.uniform1f(u.yc, K.yc);
      gl.uniform2fv(u.ky, F.ky.flat()); gl.uniform2fv(u.kr, F.kr.flat()); gl.uniform2fv(u.kz, F.kz.flat());
      if (g === this.bg) { gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(this.o.vao); gl.drawArrays(gl.TRIANGLES, 0, 3); continue; }
      gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.bindVertexArray(this.vao);
      for (const p of this.parts) { gl.uniform1f(u.id, p.id); gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_INT, p.from * 4); }
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(this.o.vao);
    }
  }
}
