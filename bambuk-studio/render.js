const photo=$('#photo'), original=$('#original');
const imageStore=new Map();
// Reuse one fallback request. Only built-in artwork can enter this path.
let packedAssets;
function assetPack() {
 if(!packedAssets)packedAssets=new Promise((resolve,reject)=>{
  const js=document.createElement('script');
  js.src='room-assets.js';
  js.onload=()=>resolve(window.bambukPictures);
  js.onerror=()=>{packedAssets=null;reject(new Error('Asset pack unavailable'))};
  document.head.appendChild(js);
 });
 return packedAssets;
}
function builtIn(src){return typeof src==='string' && /^(living|bedroom|tv|garden|sofa|media|bed|desk|olive|shelves|prints|hall|chair|lux[0-3]|tx[0-5])\.webp$/.test(src)}
async function backupImage(src){
 const b64=(await assetPack())[src];
 if(!b64)throw new Error('Unknown room or swatch');
 if(typeof createImageBitmap==='function'){
  try{
   const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
   return await createImageBitmap(new Blob([bytes],{type:'image/webp'}));
  }catch{}
 }
 return readImage('data:image/webp;base64,'+b64);
}
document.addEventListener('error',e=>{
 const img=e.target;
 if(img?.tagName!=='IMG'||!img.closest('.swatch'))return;
 const src=img.getAttribute('src');
 if(!builtIn(src))return;
 assetPack().then(pack=>{if(img.isConnected)img.src='data:image/webp;base64,'+pack[src]}).catch(()=>{});
},true);
function readImage(src) {
 if(!imageStore.has(src)){
  if(imageStore.size>18)imageStore.delete(imageStore.keys().next().value);
  imageStore.set(src,new Promise((resolve,reject)=>{
   const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>{
    if(builtIn(src))backupImage(src).then(resolve,reject);
    else reject(new Error('Image unavailable'));
   };img.src=src;
  }));
 }
 const pending=imageStore.get(src);
 pending.catch(()=>{if(imageStore.get(src)===pending)imageStore.delete(src)});
 return pending;
}
function buffer(w,h){
 let c=document.createElement('canvas'); c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})
}
function rgb(img){const ctx=buffer(img.width,img.height);ctx.drawImage(img,0,0);return ctx.getImageData(0,0,img.width,img.height)}
async function readUpload(file,limit){
 const url=URL.createObjectURL(file);
 try{
  const img=await readImage(url);
  let r=Math.min(limit/Math.max(img.width,img.height),1);
  if(Math.min(img.width,img.height)*r<12)throw Error();
  let ctx=buffer(Math.round(img.width*r),Math.round(img.height*r));
  ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,ctx.canvas.width,ctx.canvas.height);
  return ctx.canvas.toDataURL('image/jpeg',.91);
 }finally{URL.revokeObjectURL(url); imageStore.delete(url)}
}
// The inverse homography maps the marked corners to a rectangle in wall coordinates.
function projective(p){
 const [[a,b],[c,d],[e,f],[g,h]]=p;
 const dx=c-e,dy=d-f,ux=g-e,uy=h-f,det=dx*uy-dy*ux;
 const tx=a-c+e-g,ty=b-d+f-h;
 const u=(tx*uy-ty*ux)/det,v=(dx*ty-dy*tx)/det;
 const A=c-a+u*c,B=g-a+v*g,C=a,D=d-b+u*d,E=h-b+v*h,F=b;
 return [E-F*v,C*v-B,B*F-C*E,F*u-D,A-C*u,C*D-A*F,D*v-E*u,B*u-A*v,A*E-B*D];
}
function inOrder(p){return p.every(([x,y],i)=>{let b=p[(i+1)%4],c=p[(i+2)%4];return (b[0]-x)*(c[1]-y)-(b[1]-y)*(c[0]-x)>.0005})}
let lastBase,renderJob=0;
function buildBase(img,idx,coords,exclusions,alphaImage=null,beforeCanvas=original){
 const {width:w,height:h}=img,src=rgb(img),a=src.data;
 const light=new Float32Array(w*h),alpha=new Float32Array(w*h);
 const isOwn=idx===3, before=beforeCanvas?new ImageData(new Uint8ClampedArray(a),w,h):null;
 let mask=null,avg=0,total=0;
 if(isOwn){
  const ctx=buffer(w,h);
  [coords,...exclusions].forEach((poly,i)=>{
   ctx.globalCompositeOperation=i?'destination-out':'source-over';ctx.beginPath();poly.forEach(([x,y])=>ctx.lineTo(x*w,y*h));ctx.closePath();ctx.fill()
  });
  if(alphaImage){
   ctx.globalCompositeOperation='destination-in';
   ctx.imageSmoothingEnabled=true;
   ctx.drawImage(alphaImage,0,0,w,h)
  }
  mask=ctx.getImageData(0,0,w,h).data;
 }
 for(let j=0,k=0;j<w*h;j++,k+=4){
  const r=a[k],g=a[k+1],b=a[k+2];
  if(isOwn){
   if(!mask[k+3])continue;
   alpha[j]=mask[k+3]/255; light[j]=.28*r+.58*g+.14*b;avg+=light[j];total++;
  }else{
   const t=clamp((b-r+2)/17,0,1)*clamp((b-g+3)/7,0,1);
   if(!t)continue;
   let lum=(.25*r+.62*g+.13*b);
   const l=clamp(Math.pow(lum/144,1.42),.13,1.78);
   light[j]=l;alpha[j]=t;
   if(before)for(let c=0;c<3;c++)before.data[k+c]=[207,202,190][c]*l*t+a[k+c]*(1-t);
  }
 }
 if(isOwn)for(let j=0;j<light.length;j++)if(alpha[j])light[j]=clamp(.3+.7*light[j]/Math.max(1,avg/total),.22,1.43);
 if(beforeCanvas){beforeCanvas.width=w;beforeCanvas.height=h;beforeCanvas.getContext('2d').putImageData(before,0,0)}
 return {src,alpha,light}
}
const mirror=t=>1-Math.abs((Math.abs(t)%2)-1);
// Project only the wall's own fittings. Keep photos in the project, not the public catalog.
async function legacyFixtureImages(walls){
 const images=new Map();
 await Promise.all(walls.flatMap(w=>w.openings||[]).filter(o=>o.photoKey&&o.photoSrc).map(async o=>{
  try{images.set(o.photoKey,await readImage(o.photoSrc))}catch{}
 }));
 return images
}
function legacyFixtureLayer(wall,width,height,own,images){
 if(!wall.openings?.length)return null;
 const scale=Math.min(400,1450/width,1080/height);
 const w=Math.max(1,Math.round(width*scale)),h=Math.max(1,Math.round(height*scale));
 const c=buffer(w,h),sx=w/width,sy=h/height;
 const preserve=own?new Uint8Array(w*h):null;
 for(const hole of wall.openings){
  const x=num(hole.x),y=num(hole.y),ow=num(hole.w),oh=num(hole.h);
  if(!(ow>0&&oh>0&&x>=0&&y>=0&&x+ow<=width+.001&&y+oh<=height+.001))continue;
  if(own&&!hole.custom){
   // A measurement alone leaves the existing opening in the original picture.
   for(let row=Math.round(h-(y+oh)*sy);row<Math.round(h-y*sy);row++)preserve.fill(1,row*w+Math.round(x*sx),row*w+Math.round((x+ow)*sx))
  }else drawFixture(c,hole.kind,x*sx,h-(y+oh)*sy,ow*sx,oh*sy,{...hole,picture:images?.get(hole.photoKey)})
 }
 return {w,h,pixels:c.getImageData(0,0,w,h).data,preserve}
}
function paint(img,tx,state,dest=photo,index=wall,alphaImage=null,fixtureImages=null){
 const idx=state.room,own=idx===3,w=img.width,h=img.height;
 const coords=own?state.quad:[[[.068,-.06],[1,-.06],[1,.736],[.068,.736]],[[0,-.015],[.923,-.015],[.923,.756],[0,.756]],[[.066,-.05],[1,-.05],[1,.758],[.066,.758]]][idx];
 const key=JSON.stringify([idx,coords,state.exclusions]);
 let base;
 if(dest===photo){
  if(!lastBase||lastBase.key!==key||lastBase.img!==img||lastBase.alphaImage!==alphaImage)
   lastBase={img,key,alphaImage,...buildBase(img,idx,coords,state.exclusions,alphaImage)};
  base=lastBase
 }else base=buildBase(img,idx,coords,state.exclusions,alphaImage,null);
 const {alpha,light,src}=base,t=rgb(tx).data,tw=tx.width,th=tx.height;
 const out=new ImageData(new Uint8ClampedArray(src.data),w,h),data=out.data;
 const [aa,ab,ac,ba,bb,bc,ca,cb,cc]=projective(coords);
 const horizontal=state.dir==='h',sty=state.style;
 const width=clamp(num(state.walls[index].w)||5,.1,100),height=clamp(num(state.walls[index].h)||2.8,.1,100);
 const pw=clamp(num(state.pw)||1.22,.01,10),ph=clamp(num(state.ph)||3,.01,20);
 const along=horizontal?width:height,across=horizontal?height:width;
 const pix=across/(horizontal?h*.8:w*.91);
 const wood=state.tile<3,textureWidth=state.tile>=6?pw:wood?1.5:2.85, textureHeight=state.tile>=6?ph:wood?3.55:2.75;
 const nRibs=clamp(Math.round(pw/.066),3,70);
 const fittings=legacyFixtureLayer(state.walls[index],width,height,own,fixtureImages);
 const replaceAuto=!!(fittings&&own&&alphaImage&&state.confidence!==1&&!state.exclusions?.length);
 for(let y=0,j=0;y<h;y++){
  const q=y/h,m=ab*q+ac,n=bb*q+bc,o=cb*q+cc;
  for(let x=0;x<w;x++,j++){
   let k=j*4,a=alpha[j]; if(!a&&!replaceAuto)continue;
   let p=x/w,d=1/(ca*p+o),u=(aa*p+m)*d,v=(ba*p+n)*d;
   if(fittings&&u>=0&&u<1&&v>=0&&v<1){
    const fi=Math.floor(v*fittings.h)*fittings.w+Math.floor(u*fittings.w);
    if(fittings.preserve?.[fi])continue;
    const rgba=fittings.pixels,at=fi*4;
    if(rgba[at+3]===255){
     const opacity=replaceAuto?1:a;
     const gain=light[j]?clamp(light[j],.62,1.16):1;
     for(let z=0;z<3;z++)data[k+z]=gain*rgba[at+z]*opacity+data[k+z]*(1-opacity);
     continue
    }
   }
   if(!a)continue;
   let acrossFrac=horizontal?1-v:u;
   let X=acrossFrac*across,Y=(horizontal?u:1-v)*along;
   let col=Math.floor(X/pw),row=Math.floor(Y/ph);
   let sx=X-col*pw,sy=Y-row*ph;
   let isSlat=sty===1||sty===2&&(acrossFrac<.234||acrossFrac>.819);
   let bright=light[j]*(wood?.99:1);
   let line=Math.min(sx,pw-sx,sy,ph-sy)/pix;
   if(isSlat){
    const wave=sx/pw*nRibs, f=wave-Math.floor(wave);
    bright*=f<.075?.21:f<.2?.29:f<.25?.56:f<.315?1.18:f>.93?.73:.935+.075*(f-.3);
   }else{
    if(line<1.2)bright*=.35+.34*line;
    else if(sx<2.3*pix||sy<2*pix)bright*=1.13;
    bright*=1-.013*((col%3)-1);
   }
   if(sty===2){
    const edge=Math.min(Math.abs(acrossFrac-.234),Math.abs(acrossFrac-.819))*across/pix;
    if(edge<3.1)bright*=edge<1.8?.22:.64;
    else if(!isSlat)bright*=1+.16*Math.exp(-edge/12);
   }
   const offset=state.tile>=6?0:wood?.316*col+.13*row:.572*row;
   let xx=mirror((state.tile>=6?sx:X)/textureWidth+offset);
   let yy=mirror((state.tile>=6?sy:Y)/textureHeight+(wood?.084*col:0));
   let l=4*(Math.floor((1-yy)*(th-1))*tw+Math.floor(xx*(tw-1)));
   const lum=.28*t[l]+.61*t[l+1]+.11*t[l+2];
   const sat=wood?.79:1;
   let extra=wood?Math.max(0,light[j]-1)*30:0;
   for(let z=0;z<3;z++)data[k+z]=(bright*(t[l+z]*sat+(1-sat)*lum)+extra)*a+data[k+z]*(1-a);
  }
 }
 dest.width=w;dest.height=h;dest.getContext('2d').putImageData(out,0,0);
}
let painting=Promise.resolve(),ready=false;
function draw(){
 viewControls();
 if(panoramaMode())return drawWalk();
 const job=++renderJob;
 ready=false;
 painting=Promise.all([readImage(s.room===3?s.photo:roomUrls[s.room]),readImage(texture(s.tile)),s.room===3&&s.photoMask?readImage(s.photoMask):null,legacyFixtureImages([s.walls[wall]])]).then(([base,t,mask,fixtures])=>{
   if(job!==renderJob)return;
   paint(base,t,s,photo,wall,mask,fixtures);ready=true;
   $('#stage').style.aspectRatio=base.width+'/'+base.height;
   $('#scene').classList.toggle('own',s.room===3);
   fitStage();
 }).catch(()=>{if(job===renderJob)toast('Сүўретти ашыў мүмкин болмады.')});
 return painting;
}
function fitStage(){
 const el=$('#stage'),box=$('#scene');
 el.style.width=(box.classList.contains('own')||box.classList.contains('full'))?Math.min(box.clientWidth,box.clientHeight*photo.width/photo.height)+'px':'100%';
}
if(typeof ResizeObserver==='function')new ResizeObserver(fitStage).observe($('#scene'));
else window.addEventListener('resize',fitStage);
function comparison(on){
 $('#compare').hidden=!on;
 if(on&&panoramaMode())redrawView();
 const b=$('[data-act="compare"]'); b.setAttribute('aria-pressed',String(on));
 b.querySelector('span').textContent=on?'Жабыў':'Салыстырыў';
 b.querySelector('svg').outerHTML=icon(on?'x':'compare');
 $('#slider').value=48;$('#stage').style.setProperty('--split','48%');
}
$('#slider').oninput=e=>$('#stage').style.setProperty('--split',e.target.value+'%');
function expand(on){
 const box=$('#scene');box.classList.toggle('full',on);document.body.classList.toggle('expanded',on);
 const b=$('[data-act="expand"]');b.innerHTML=icon(on?'shrink':'expand');b.title=on?'Киширейтиў':'Толық экран';b.setAttribute('aria-label',b.title);fitStage();
}
let tempPhoto,points,polys,maskNow;
function markPhoto(url,edit=false) {
 tempPhoto=url;
 points=edit?clone(s.quad):[[.12,.13],[.88,.13],[.88,.75],[.12,.75]];
 polys=edit?clone(s.exclusions):[];maskNow=null;
 dialog('Дийўалды белгилеў',`<p class="muted" id="markHelp"></p>
  <div class="markarea"><div id="mark"><img src="${url}" alt=""><svg viewBox="0 0 1000 1000" preserveAspectRatio="none"></svg>${points.map((_,i)=>`<button aria-label="${i+1}-мүйеш" data-handle="${i}"></button>`).join('')}</div></div>
  <div class="flex miniTools"><button class="link" data-act="hole" id="hole"></button><button class="link" data-act="undoHole">${icon('back')} Бийкарлаў</button></div>`,
  btn('close','Жабыў','','soft')+btn('applyRoom','Қолланыў','check'),true);
 const mark=$('#mark');let grab=null;
 const pos=e=>{let b=mark.getBoundingClientRect();return [clamp((e.clientX-b.left)/b.width,0,1),clamp((e.clientY-b.top)/b.height,0,1)]};
 mark.onpointerdown=e=>{
  if(maskNow){maskNow.push(pos(e));paintMask();return}
  if(!e.target.hasAttribute('data-handle'))return;
  grab=+e.target.dataset.handle;mark.setPointerCapture(e.pointerId);
 };
 mark.onpointermove=e=>{if(grab===null)return; points[grab]=pos(e);paintMask()};
 mark.onpointerup=mark.onpointercancel=()=>grab=null;
 paintMask()
}
function paintMask(){
 const poly=p=>p.map(z=>z.map(t=>t*1000).join(',')).join(' ');
 $('#markHelp').textContent=maskNow?'Жабылмайтуғын жердиң шетлерин избе-из басың. Кеминде 3 ноқат қойың.':'Төрт ноқатты дийўалдың мүйешлерине сүйреп апарың. Есик, терезе, мебельди бөлек белгилей аласыз.';
 $('#mark svg').innerHTML=`<polygon points="${poly(points)}" fill="#2c9b7170" stroke="white" stroke-width="3" vector-effect="non-scaling-stroke"/>`+
  [...polys,...(maskNow?[maskNow]:[])].map(p=>`<polygon points="${poly(p)}" stroke="#ffdd99" stroke-width="2" fill="#20191090" vector-effect="non-scaling-stroke"/>`+p.map(([x,y])=>`<circle cx="${1000*x}" cy="${1000*y}" r="8" fill="#ffe1ac"/>`).join('')).join('');
 $$('#mark button').forEach((b,i)=>{b.hidden=!!maskNow;b.style.left=points[i][0]*100+'%';b.style.top=points[i][1]*100+'%'});
 $('#hole').innerHTML=maskNow?icon('check')+' Белгилеўди жуўмақлаў':icon('plus')+' Жабылмайтуғын жер';
 $('[data-act="undoHole"]').disabled=!maskNow&&!polys.length;
}
function finishPoly(){if(maskNow&&maskNow.length<3){$('#markHelp').textContent='Кеминде 3 ноқат қойың ямаса бийкарлаң.';return false}if(maskNow)polys.push(maskNow);maskNow=null;return true}

