// Rectangular room, eye-level perspective projected onto six texture planes.
let gardenImage,roomYaw=0,roomPitch=.018,walkSet=null,walkFrame=0,dragRoom=null;
const turn=Math.PI/2;
const panoramaMode=()=>!!s.four&&s.fourView!=='photo';
const wallCache=new Map(),planeCache=new Map();
const capRoom=(v,max=60)=>clamp(num(v)||1,.2,max);
function plane(ctx){
 const {width:w,height:h}=ctx.canvas;
 return {w,h,canvas:ctx.canvas,pixels:new Uint32Array(ctx.getImageData(0,0,w,h).data.buffer)};
}
function rememberPlane(map,key,drawFn,limit){
 if(map.has(key))return map.get(key);
 const out=drawFn();
 while(map.size>=limit)map.delete(map.keys().next().value);
 map.set(key,out);return out
}
function fade(c,w,h,stops,axis=1){
 const g=c.createLinearGradient(0,0,axis?0:w,axis?h:0);
 for(const [x,col] of stops)g.addColorStop(x,col);
 c.fillStyle=g;c.fillRect(0,0,w,h)
}
function bloom(ctx,x,y,w,h,start,end){
 ctx.save();ctx.translate(x,y);ctx.scale(w,h);
 const g=ctx.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,start);g.addColorStop(1,end);ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
}
function makeWall(img,info,look,parts,night,blank=false,fixtures=null){
 const width=capRoom(info.w),height=capRoom(info.h);
 const cacheId=JSON.stringify([width,height,info.openings,blank?null:look.key,blank?null:look.style,look.dir,look.pw,look.ph,!!gardenImage,parts,night]);
 return rememberPlane(wallCache,cacheId,()=>{
 const mobile=window.innerWidth<780;
 const scale=mobile?Math.min(270,1200/width,850/height):Math.min(360,1780/width,1240/height);
 const w=Math.max(32,Math.round(width*scale)),h=Math.max(32,Math.round(height*scale));
 const c=buffer(w,h),hor=look.dir==='h';
 c.fillStyle='#d4caba';c.fillRect(0,0,w,h);
 if(!blank){
  c.save();
  const cols=hor?h:w,rows=hor?w:h;
  if(hor){c.translate(0,h);c.rotate(-Math.PI/2)}
  const pw=Math.max(8,capRoom(look.pw)*scale),ph=Math.max(8,capRoom(look.ph)*scale);
  c.imageSmoothingQuality='high';
  for(let x=0,i=0;x<cols;x+=pw,i++)for(let y=rows,j=0;y>0;y-=ph,j++){
   c.save();c.translate(x,y-ph);
   c.save();if(look.key.startsWith('b:')&&i%2){c.translate(pw,0);c.scale(-1,1)}
   c.drawImage(img,0,0,pw+.75,ph+.75);c.restore();
   if(i%2){c.fillStyle='#1f100509';c.fillRect(0,0,pw,ph)}
   c.fillStyle='rgba(21,13,7,.66)';c.fillRect(0,0,Math.max(1,scale*.006),ph);c.fillRect(0,0,pw,Math.max(1,scale*.005));
   c.fillStyle='#fff6da55';c.fillRect(scale*.006,0,Math.max(1,scale*.003),ph);
   c.restore()
  }
  if(look.style!==0){
   const pitch=Math.max(6,scale*.059),mixed=look.style===2;
   for(let left=0;left<cols;left+=pitch){
    if(mixed&&left>cols*.22&&left<cols*.8)continue;
    const g=c.createLinearGradient(left,0,left+pitch,0);
    [[0,'#100903d1'],[.16,'#100903bb'],[.23,'#25130690'],[.25,'#fff2cf80'],[.33,'#fff0ca21'],[.75,'#09030000'],[1,'#1b0c0370']].forEach(([p,t])=>g.addColorStop(p,t));
    c.fillStyle=g;c.fillRect(left,0,pitch+.25,rows);
   }
   if(mixed)for(const u of [.22,.8]){
    let p=Math.ceil(cols*u/pitch)*pitch;
    c.fillStyle='#2e2319';c.fillRect(p-2,0,5,rows);
    c.fillStyle='#e0ba7e';c.fillRect(p,0,1.6,rows);
   }
  }
  c.restore()
 }
 fade(c,w,h,[[0,'#281c15a6'],[.028,'#2a1c1340'],[.14,'#1f1a1210'],[.57,'#4334250c'],[.88,'#26170827'],[.99,'#291d1670'],[1,'#180f09cc']]);
 fade(c,w,h,[[0,'#1d110aaa'],[.023,'#291d153a'],[.15,'#20140c0c'],[.5,'#34190700'],[.86,'#241b1406'],[.975,'#23161033'],[1,'#1d0f0799']],0);
 const lights=clamp(Math.round(width/1.75),2,9);
 c.globalCompositeOperation='screen';
 for(let j=0;j<lights;j++)bloom(c,(j+.5)/lights*w,h*.09,scale*.79,h*.78,'#ffdab783','#ffdaaa00');
 fade(c,w,h,[[0,'#ffd591de'],[.06,'#fcd18f43'],[.34,'#ffdba300'],[1,'#fff2ce00']]);
 c.globalCompositeOperation='source-over';
 let b=Math.max(2,scale*.072);
 c.fillStyle='#291f1a';c.fillRect(0,h-b,w,b);
 c.fillStyle='#ffffff52';c.fillRect(0,h-b, w,1.5);
 c.fillStyle='#0005';c.fillRect(0,h-b-3,w,3);
 c.fillStyle='#18120d90';c.fillRect(0,h-4,w,4);
 c.fillStyle='#443123';c.fillRect(0,0,w,3);
 c.fillStyle='#fff6dd';c.fillRect(0,3,w,2);
 for(const hole of info.openings||[]){
  const {x,y,w:ow,h:oh}=hole;if(!(ow>0&&oh>0&&x>=0&&y>=0&&x+ow<=width+.001&&y+oh<=height+.001))continue;
  drawFixture(c,hole.kind,x*scale,h-(y+oh)*scale,ow*scale,oh*scale,{...hole,picture:fixtures?.get(hole.photoKey)});
 }
 placeShadows(c,w,h,scale,parts,night);
 return plane(c)
 },9);
}
function deck(width,depth,wood,ceiling,windows,decor,geo=null){
 const key=JSON.stringify([width,depth,ceiling,windows,ceiling?decor.night:decor.key,geo?.key]);
 return rememberPlane(planeCache,key,()=>{
 const px=Math.min(230,(window.innerWidth<780?1000:1500)/Math.max(width,depth));
 const w=Math.max(30,Math.round(width*px)),h=Math.max(30,Math.round(depth*px));
 const c=buffer(w,h);
 if(!ceiling){
  const plank=Math.max(6,px*.19),length=Math.max(12,px*1.33);
  c.fillStyle='#806343';c.fillRect(0,0,w,h);
  for(let x=0,i=0;x<w;x+=plank,i++){
   for(let y=-(i*.337%1)*length,j=0;y<h;y+=length,j++){
    c.drawImage(wood,((i*433+j*111)%376)/506*wood.width,0,.234*wood.width,wood.height,x,y,plank+1,length+1);
    c.fillStyle='rgba(61,39,29,'+(.10+.019*((i*69+7*j)%6))+')';c.fillRect(x,y,plank,length);
    c.fillStyle='#40291665';c.fillRect(x,y,plank,1.2);c.fillRect(x,y,1.1,length);
    c.fillStyle='#fff6e04a';c.fillRect(x+1.2,y,1,length)
   }
  }
  c.fillStyle='#7b716550';c.fillRect(0,0,w,h);
  if(geo){shapedDeck(c,w,h,px,geo,decor,false,windows);return plane(c)}
  dressDeck(c,w,h,px,decor,false);
  if(!decor.night)bloom(c,.29*w,.41*h,w*.62,h*.78,'#fff5e876','#fdf1d900');
  if(!decor.night)for(let i=0;i<4;i++)for(const hole of windows[i]){
   c.save();
   c.translate([0,w,w,0][i],[0,0,h,h][i]);c.rotate(i*turn);
   const x=hole.x*px,a=hole.w*px,d=px*1.65;
   bloom(c,x+a/2,0,a*1.6,px*3.1,'#fff6e0a5','#fff8ed00');
   c.transform(1,0,.45,1,0,0);c.fillStyle='#fffadd50';
   for(const dx of [x,x+a*.51])c.fillRect(dx,px*.23,a*.47,d);
   c.restore();
  }
 }else{
  if(geo){shapedDeck(c,w,h,px,geo,decor,true,windows);return plane(c)}
  c.fillStyle='#e0dcd2';c.fillRect(0,0,w,h);
  bloom(c,.47*w,.47*h,w*.64,h*.77,'#fffcf4ae','#fff5de00');
  const a=Math.min(Math.round(px*.14),w*.1,h*.1);
  c.lineWidth=Math.max(3,a*.4);c.strokeStyle='#9e866d';c.strokeRect(a,a,w-2*a,h-2*a);
  c.shadowColor='#ffe0a3';c.shadowBlur=24;c.lineWidth=Math.max(2,a*.23);
  c.strokeStyle='#fffbee';c.strokeRect(a,a,w-2*a,h-2*a);c.shadowBlur=0;
  for(let i=0;i<4;i++){
   const n=clamp(Math.round((i%2?depth:width)/1.75),2,9);
   c.save();c.translate([0,w,w,0][i],[0,0,h,h][i]);c.rotate(i*turn);
   for(let j=0;j<n;j++){
    const u=(j+.5)/n*(i%2?h:w),v=Math.min(px*.46,.19*(i%2?w:h));
    bloom(c,u,v,px*.34,px*.34,'#fff8deff','#fff7dc00');
    c.fillStyle='#735f4d';c.beginPath();c.arc(u,v,px*.06,0,Math.PI*2);c.fill();
    c.fillStyle='#fffef7';c.beginPath();c.arc(u,v,px*.047,0,Math.PI*2);c.fill()
   }
   c.restore()
  }
 }
 if(ceiling)dressDeck(c,w,h,px,decor,true);
 const c0=ceiling?'#30201777':'#140c09a6';
 const edges=[[0,c0],[.014,'#21181240'],[.065,'#57423108'],[.16,'#00000000'],[.84,'#00000000'],[.935,'#57423108'],[.986,'#21181240'],[1,c0]];
 fade(c,w,h,edges);fade(c,w,h,edges,0);
 return plane(c)
 },4)
}
function renderPerspective(dest,yaw,pitch,width,room,before=false,overview=false,ratio=.618,zoom=1,pick=null){
 const {xSize:x,zSize:z,ht}=room;
 const w=width,h=Math.round(width*ratio);
 if(dest.width!==w||dest.height!==h){dest.width=w;dest.height=h}
 const c=dest.getContext('2d'),out=c.createImageData(w,h),rgba=new Uint32Array(out.data.buffer);
 const cam=roomCamera(room,yaw,overview,zoom),{sn,cs,camX,camZ,eye,focal}=cam;
 const focus=focal*w,horizon=h*(.5+pitch);
 const f=room.floor,t=room.ceiling,walls=before?room.plain:room.walls;
 const {layers,night}=room.decor;
 // Interactive views request a selection buffer. Furniture overwrites
 // the carpet in compositing order, excluding transparent pixels.
 if(pick)rgba.objectMap=pick.ids=new Uint16Array(w*h);
 const rug=pick?.rug;
 const topDist=focus*(ht-eye),bottomDist=focus*eye;
 const depth=new Float64Array(h);
 for(let y=0;y<h;y++)depth[y]=(y<horizon?topDist:bottomDist)/Math.max(.001,Math.abs(horizon-y));
 for(let a=0;a<w;a++){
  const u=(a-w*.5)/focus,dx=sn+cs*u,dz=-cs+sn*u;
  let dist,side,ratio;
  if(room.geo){
   const hit=shapeRay(room.geo,camX,camZ,dx,dz);
   dist=hit.dist;side=hit.side;ratio=hit.frac
  }else{
   const ax=(dx>0?x-camX:camX)/Math.abs(dx),az=(dz>0?z-camZ:camZ)/Math.abs(dz);
   dist=Math.min(ax,az);side=ax<az?(dx>0?1:3):(dz>0?2:0);
   const uHit=(camX+dist*dx)/x,vHit=(camZ+dist*dz)/z;
   ratio=side===0?uHit:side===1?vHit:side===2?1-uHit:1-vHit
  }
  const face=walls[side];
  const col=clamp(Math.floor(ratio*face.w),0,face.w-1);
  const top=horizon-topDist/dist,bottom=horizon+bottomDist/dist;
  const start=clamp(Math.ceil(top),0,h),end=clamp(Math.ceil(bottom),0,h);
  const scale=face.h/(bottom-top);
  for(let y=0;y<start;y++){
   const d=depth[y],tx=clamp(((camX+dx*d)/x*t.w)|0,0,t.w-1),ty=clamp(((camZ+dz*d)/z*t.h)|0,0,t.h-1);
   rgba[y*w+a]=t.pixels[ty*t.w+tx]
  }
  for(let y=start;y<end;y++)rgba[y*w+a]=face.pixels[Math.min(face.h-1,((y-top)*scale)|0)*face.w+col];
  for(let y=end;y<h;y++){
   const d=depth[y],tx=clamp(((camX+dx*d)/x*f.w)|0,0,f.w-1),ty=clamp(((camZ+dz*d)/z*f.h)|0,0,f.h-1);
   rgba[y*w+a]=f.pixels[ty*f.w+tx];
   if(rug&&Math.abs(tx-rug.x)<=rug.halfW&&Math.abs(ty-rug.y)<=rug.halfH)rgba.objectMap[y*w+a]=rug.id
  }
  if(room.decor.free)freeColumn18(room,cam,rgba,w,h,a,horizon,focus,dx,dz,dist);
  else if(room.geo){if(room.decor.furnished)shapeDecorColumn(room,cam,rgba,w,h,a,horizon,focus,dx,dz,dist)}
  else if(room.decor.furnished){
   if(dz<0)decorColumn(rgba,w,h,a,eye,horizon,focus,camZ,-dz,camX,dx,dist,layers[0],night);
   else decorColumn(rgba,w,h,a,eye,horizon,focus,z-camZ,dz,x-camX,-dx,dist,layers[2],night);
   if(dx>0)decorColumn(rgba,w,h,a,eye,horizon,focus,x-camX,dx,camZ,dz,dist,layers[1],night);
   else decorColumn(rgba,w,h,a,eye,horizon,focus,camX,-dx,z-camZ,-dz,dist,layers[3],night)
  }
 }
 c.putImageData(out,0,0);
}
function redrawView(fast=false){
 if(!walkSet||!panoramaMode())return;
 const w=fast?720:1536;
 walkPick=fast?null:eraseTargets(walkSet);
 renderPerspective(photo,roomYaw,roomPitch,w,walkSet,false,false,.618,1,walkPick);
 if(!$('#compare').hidden){lastBase=null;renderPerspective(original,roomYaw,roomPitch,w,walkSet,true)}
}
async function roomPlanes(interior=roomConfig()){
 const specs=wallSpecs(),originalWalls=s.walls;
 // Bound the texture cache key by retaining only a photo's stable identifier.
 const walls=originalWalls.map(w=>({...w,openings:w.openings.map(({photoSrc,...o})=>o)}));
 const open=walls.map(f=>f.openings.filter(o=>o.kind==='window'));
 const [fixtures,decor,images]=await Promise.all([legacyFixtureImages(originalWalls),prepareInterior(walls,clone(interior)),Promise.all([...specs.map(d=>readImage(texture(findMaterial(d.key)))),readImage('tx0.webp'),open.some(a=>a.length)?readImage('garden.webp').catch(()=>null):null])]);
 gardenImage=images[5];
 const xSize=capRoom(walls[0].w),zSize=capRoom(walls[1].w),ht=capRoom(walls[0].h);
 return {xSize,zSize,ht,decor,walls:specs.map((d,i)=>makeWall(images[i],walls[i],d,decor.layout[i],decor.night,false,fixtures)),plain:specs.map((d,i)=>makeWall(images[i],walls[i],d,decor.layout[i],decor.night,true,fixtures)),
  floor:deck(xSize,zSize,images[4],false,open,decor),ceiling:deck(xSize,zSize,images[4],true,[],decor)};
}
function drawWalk(){
 const job=++renderJob;ready=false;
 painting=roomPlanes().then(room=>{
  if(job!==renderJob||!panoramaMode())return;
  walkSet=room;redrawView();ready=true;reportSpace(room);$('#stage').style.aspectRatio=photo.width+'/'+photo.height;
  $('#scene').classList.remove('own');fitStage()
 }).catch(()=>{if(job===renderJob)toast('Бөлме сүўрети ашылмады. Қайта көриң.')});
 return painting;
}
function roomContact(){
 photo.onpointerdown=e=>{
  if(dragRoom){dragRoom.moved=true;return}
  if(e.button!==0||!panoramaMode()||!ready||!$('#compare').hidden)return;
  dragRoom={x:e.clientX,y:e.clientY,yaw:roomYaw,pitch:roomPitch,id:e.pointerId,
   model:walkSet,hit:walkHit(e),moved:false,slop:e.pointerType==='touch'?10:6};
  photo.setPointerCapture(e.pointerId)
 };
 photo.onpointermove=e=>{
  if(!dragRoom){
   if(e.pointerType==='mouse'&&panoramaMode())photo.style.cursor=walkHit(e)?'pointer':'grab';
   return
  }
  if(e.pointerId!==dragRoom.id||dragRoom.model!==walkSet)return;
  if(!dragRoom.moved&&Math.hypot(e.clientX-dragRoom.x,e.clientY-dragRoom.y)<dragRoom.slop)return;
  dragRoom.moved=true;photo.style.cursor='grabbing';
  roomYaw=dragRoom.yaw+(dragRoom.x-e.clientX)*2.4/photo.clientWidth;
  roomPitch=clamp(dragRoom.pitch+(e.clientY-dragRoom.y)/photo.clientHeight,-.36,.36);
  if(!walkFrame)walkFrame=requestAnimationFrame(()=>{walkFrame=0;redrawView(true)})
 };
 photo.oncontextmenu=e=>{if(panoramaMode())e.preventDefault()};
 photo.onpointerup=photo.onpointercancel=photo.onlostpointercapture=e=>{
  if(!dragRoom||e.pointerId!==dragRoom.id)return;
  const press=dragRoom;
  const tap=!press.moved&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<press.slop;
  dragRoom=null;photo.style.cursor='';
  if(walkFrame){cancelAnimationFrame(walkFrame);walkFrame=0}
  if(!panoramaMode()||!ready||press.model!==walkSet||!$('#compare').hidden)return;
  if(e.type!=='pointerup'){redrawView();return}
  if(tap&&press.hit)return walkRemove(press.hit);
  let target=roomYaw;
  const cam=roomCamera(walkSet,roomYaw);
  if(tap){
   const box=photo.getBoundingClientRect();
   target+=Math.atan(((e.clientX-box.left)/box.width-.5)/cam.focal);
  }
  const dx=Math.sin(target),dz=-Math.cos(target);
  const ax=(dx>0?walkSet.xSize-cam.camX:cam.camX)/Math.abs(dx);
  const az=(dz>0?walkSet.zSize-cam.camZ:cam.camZ)/Math.abs(dz);
  const i=ax<az?(dx>0?1:3):(dz>0?2:0);
  if(tap||i!==wall)goWall(i,!tap);
  else redrawView()
 };
}
roomContact();
