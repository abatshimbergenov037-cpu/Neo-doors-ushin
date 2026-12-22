// Only this drawing and deliberately entered quote overrides travel with a file.
function traceFile(photo,trace,finish,items18){
 return JSON.stringify({format:'bambuk-drawing/1',photo,items18:items18?.length?validItems18(items18):undefined,trace:{planes:trace.planes.map(({slot,points})=>({slot,points})),holes:trace.holes,measures:trace.measures,calc:trace.calc?{reserve:trace.calc.reserve,open:trace.calc.open,suggested:trace.calc.suggested}:undefined,cleaned:trace.cleaned||undefined},finish})
}
function traceSize(v){return Number.isFinite(v)&&v>=.05&&v<=100}
async function traceFinish(finish,planes){
 const stock=[],choices={},art=new Map();
 if(!finish)return {stock,choices,art};
 const {textures,layouts}=finish;
 if(!Array.isArray(textures)||textures.length>12||!Array.isArray(layouts)||layouts.length>6)throw Error('layout');
 let pixels=0;
 for(const t of textures){
  if(typeof t.name!=='string'||!t.name.trim()||t.name.length>64||typeof t.src!=='string'||t.src.length>1800000||!/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(t.src))throw Error('texture');
  const img=await readImage(t.src);
  if(img.width>1800||img.height>1800||Math.min(img.width,img.height)<8||(pixels+=img.width*img.height)>9000000)throw Error('texture');
  const key='p:finish-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
  if(t.rate!==undefined&&(!Number.isSafeInteger(t.rate)||t.rate<0||t.rate>9999999999999))throw Error('price');
  stock.push({key,name:t.name.trim(),code:'Өз панелим',src:t.src,kind:'panel',unit:t.unit==='area'?'area':'piece',price:t.rate??'',color:'#ba9d81',pw:1.22,ph:3});
  art.set(key,img)
 }
 for(const {slot,bands} of layouts){
  if(!planes.some(p=>p.slot===slot)||!Array.isArray(bands)||!bands.length||bands.length>16||choices[slot])throw Error('layout');
  const parts=bands.map(b=>{
   if(!Number.isInteger(b?.[0])||!stock[b[0]]||!Number.isFinite(b[1])||b[1]<.005||b[1]>1)throw Error('layout');
   return {key:stock[b[0]].key,f:b[1]}
  });
  if(Math.abs(parts.reduce((a,b)=>a+b.f,0)-1)>.0001)throw Error('layout');
  choices[slot]=parts.length===1?parts[0].key:parts
 }
 return {stock,choices,art}
}
async function traceImport(file,slots){
 if(file.size>12*1024*1024)throw Error('size');
 const {format,photo,trace,finish,items18}=JSON.parse(await file.text());
 if(format!=='bambuk-drawing/1'||typeof photo!=='string'||!/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(photo))throw Error('format');
 const {planes,holes}=trace;
 if(!Array.isArray(planes)||!Array.isArray(holes)||!planes.length||planes.length>32||holes.length>128)throw Error('paths');
 function path(p){
  if(!Array.isArray(p)||p.length<3||p.length>384||!p.every(q=>Array.isArray(q)&&q.length===2&&q.every(v=>Number.isFinite(v)&&v>=0&&v<=1))||!traceSimple(p))throw Error('points');
  return p
 }
 const clean={planes:planes.map(({slot,points})=>{
  if(!Number.isInteger(slot)||slot<0||slot>5)throw Error('wall');
  if(!slots.includes(slot))throw Error('slots');
  return {slot,points:path(points)}
 }),holes:holes.map(path)};
 if(trace.cleaned===true)clean.cleaned=true;
 const img=await readImage(photo);
 if(Math.max(img.width,img.height)>2400||Math.min(img.width,img.height)<12)throw Error('photo');
 if(trace.measures){
  clean.measures={};
  for(const k of slots){
   const m=trace.measures[k];if(!m)continue;
   if(!traceSize(m.w)||!traceSize(m.h))throw Error('dimension');
   clean.measures[k]={w:m.w,h:m.h}
  }
 }
 const presetData=finish?await traceFinish(finish,clean.planes):null;
 if(trace.calc){
  const {open=[],reserve=0,suggested}=trace.calc;
  if(!Array.isArray(open)||open.length>30||!(Number.isFinite(reserve)&&reserve>=0&&reserve<=100))throw Error('calc');
  const cuts=open.map(({x,y,w,h,slot,approx})=>{
   if(!slots.includes(slot)||![x,y,w,h].every(n=>Number.isFinite(n)&&n>=0&&n<=100)||w<=0||h<=0)throw Error('opening');
   return {slot,x,y,w,h,...(approx?{approx:true}:{})}
  });
  const rates={};
  if(presetData)for(const item of presetData.stock)if(item.price!=='')rates[item.key]=item.price;
  clean.calc={reserve,open:cuts,rates,suggested:!!suggested}
 }
 return {room:3,photo,trace:clean,confidence:1,...(items18?.length?{items18:validItems18(items18)}:{}),...(presetData?{presetData}:{})}
}
// A side wall may run out of the image above and below. Intersect its
// ceiling and skirting lines with the frame side for the texture only.
function traceProjection(points){
 if(points.length>=5){
  for(const side of [0,1]){
   const near=(a,b)=>Math.abs(a-b)<.012;
   const mirrored=points.map(([x,y])=>[side?x:1-x,y]);
   const edge=(y)=>{
    const on=mirrored.filter(p=>near(p[1],y)).sort((p,q)=>p[0]-q[0]);
    if(on.length<2||!near(on.at(-1)[0],1))return;
    const p=on[0],i=mirrored.indexOf(p);
    const inner=[mirrored.at(i-1),mirrored[(i+1)%points.length]].find(q=>q[0]<p[0]-.014&&!near(q[1],y));
    if(!inner)return;
    const h=p[1]+(1-p[0])*(p[1]-inner[1])/(p[0]-inner[0]);
    if(h>=-2.5&&h<=3.5)return [inner,[1,h]]
   };
   const top=edge(0),bottom=edge(1);
   if(top&&bottom&&Math.abs(top[0][0]-bottom[0][0])<.07&&bottom[0][1]>top[0][1]+.04){
    const quad=[...top,...bottom.reverse()];
    return side?quad:[quad[1],quad[0],quad[3],quad[2]].map(([x,y])=>[1-x,y])
   }
  }
 }
 return traceQuad(points)
}
// Share one compositor across in-editor previews, full-size real photos and exports.
// Each plane is lit from the original wall, never from an already drawn panel.
function tracePaint(img,trace,walls,images,opts,slots,max=2400){
 const scale=Math.min(1,max/Math.max(img.width,img.height)),w=Math.round(img.width*scale),h=Math.round(img.height*scale);
 const c=buffer(w,h);c.drawImage(img,0,0,w,h);
 const result=c.getImageData(0,0,w,h),out=result.data,raw=new Uint8ClampedArray(out);
 const mask=buffer(w,h),faces=new Map();
 const poly=points=>{mask.beginPath();for(const [x,y] of points)mask.lineTo(x*w,y*h);mask.closePath();mask.fill()};
 function faceAt(i){
  if(faces.has(i))return faces.get(i);
  const wall=walls[i],custom=wall.openings.filter(o=>o.custom);
  const cv=studioFace({...wall,openings:custom},images,{...opts,selected:-1,lights:false,showFixtures:!!custom.length,scale:310,maxWidth:Math.min(max,1650),maxHeight:Math.min(max,1150)});
  const a=cv.width,b=cv.height,pixels=cv.getContext('2d').getImageData(0,0,a,b).data;
  const top=1-Math.min(1,(wall.bands[0].h||wall.h)/wall.h);
  const face={a,b,pixels,top};
  if(faces.size>=3)faces.delete(faces.keys().next().value);
  faces.set(i,face);return face
 }
 for(const {slot,points} of trace.planes){
  const i=slots.indexOf(slot);if(i<0)continue;
  const {a,b,pixels,top}=faceAt(i);
  const xs=points.map(p=>p[0]*w),ys=points.map(p=>p[1]*h);
  const left=Math.max(0,Math.floor(Math.min(...xs))),right=Math.min(w,Math.ceil(Math.max(...xs)));
  const y0=Math.max(0,Math.floor(Math.min(...ys))),y1=Math.min(h,Math.ceil(Math.max(...ys)));
  if(left>=right||y0>=y1)continue;
  mask.clearRect(0,0,w,h);mask.globalCompositeOperation='source-over';poly(points);
  mask.globalCompositeOperation='destination-out';for(const cut of trace.holes)poly(cut);
  const matte=mask.getImageData(left,y0,right-left,y1-y0).data;
  const [A,B,C,D,E,F,G,H,I]=projective(traceProjection(points));
  let light=0,total=0;
  for(let y=y0,k=3;y<y1;y++)for(let x=left,j=4*(y*w+left);x<right;x++,k+=4,j+=4)if(matte[k]){
   light+=raw[j]*.28+raw[j+1]*.58+raw[j+2]*.14;total++
  }
  if(!total)continue;
  const avg=Math.max(1,light/total);
  for(let y=y0,k=3;y<y1;y++){
   const v0=(y+.5)/h,offX=B*v0+C,offY=E*v0+F,offZ=H*v0+I;
   for(let x=left,j=4*(y*w+left);x<right;x++,k+=4,j+=4){
    if(!matte[k])continue;
    const u0=(x+.5)/w,inv=1/(G*u0+offZ);
    const u=(A*u0+offX)*inv,v=(D*u0+offY)*inv;
    if(!Number.isFinite(u+v)||v<top-1e-6&&top>0)continue;
    const sx=clamp(u,0,1)*(a-1),sy=clamp(v,0,1)*(b-1);
    const x0=sx|0,yy=sy|0,dx=sx-x0,dy=sy-yy,at=(yy*a+x0)*4;
    const nx=x0+1<a?4:0,ny=yy+1<b?4*a:0;
    const amount=matte[k]/255,brightness=clamp(.3+.7*(.28*raw[j]+.58*raw[j+1]+.14*raw[j+2])/avg,.27,1.48);
    for(let n=0;n<3;n++){
     const p=at+n;
     const s=pixels[p]*(1-dx)+pixels[p+nx]*dx,t=pixels[p+ny]*(1-dx)+pixels[p+ny+nx]*dx;
     out[j+n]=amount*brightness*(s*(1-dy)+t*dy)+(1-amount)*out[j+n]
    }
   }
  }
 }
 c.putImageData(result,0,0);
 return c.canvas
}
