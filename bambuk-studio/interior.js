// Furniture and lighting belong to the private project. They do not enter the cut list.
const arrangementNames=['Мийманхана','Жатын бөлме','Кабинет','Бос бөлме'];
const furnishings={
 sofa:   {name:'Диван',       w:2.62,h:.89,depth:.64},
 media:  {name:'ТВ зона',     w:3.00,h:1.32,depth:.14,base:.31},
 bed:    {name:'Кровать',     w:3.12,h:1.36,depth:.69},
 desk:   {name:'Жумыс столы', w:2.54,h:1.29,depth:.43},
 chair:  {name:'Кресло',      w:1.43,h:1.64,depth:.46},
 hall:   {name:'Айна',        w:1.79,h:1.87,depth:.19},
 shelves:{name:'Китап шкафы', w:.97,h:2.13,depth:.28},
 olive:  {name:'Өсимлик',     w:.94,h:1.88,depth:.24},
 none:   {name:'Бос дийўал',  w:0,h:0,depth:0},
 prints: {name:'Картиналар', w:1.39,h:.92,depth:.036}
};
const furnitureIds=Object.keys(furnishings).slice(0,9);
const withArt=item=>['sofa','bed','desk','none'].includes(item);
function interiorLayout(type=0){
 const plan=[
  ['sofa','chair','media','hall'],
  ['bed','hall','media','chair'],
  ['desk','shelves','sofa','chair'],
  ['none','none','none','none']
 ][type];
 return {type,night:false,rug:type!==3,sides:plan.map((item,i)=>({
  item,position:1,art:item==='sofa'||item==='desk'||item==='bed',
  tree: type===0?i===0||i===3:type===1?i===1||i===3:type===2?i===0||i===1:false
 }))}
}
function roomConfig(){
 if(!s.interior)s.interior=interiorLayout(s.id?3:0);
 return s.interior
}
const decoCache=new Map();
async function furnitureImage(item){
 if(decoCache.has(item))return decoCache.get(item);
 const img=await readImage(item+'.webp');
 const c=buffer(img.width,img.height);c.drawImage(img,0,0);
 const value=plane(c);
 decoCache.set(item,value);return value
}
function gapsOnWall(w,excluded){
 let ranges=[[.12,w-.12]];
 for(let [start,end] of excluded){
  const free=[];
  for(const [a,b] of ranges){
   if(a<start&&a<b)free.push([a,Math.min(b,start)]);
   if(b>end&&a<b)free.push([Math.max(a,end),b])
  }
  ranges=free
 }
 return ranges.filter(([a,b])=>b-a>.25)
}
function dressSide(info,layout,span){
 const width=capRoom(info.w),height=capRoom(info.h),placed=[];
 const excluded=(info.openings||[]).map(o=>[num(o.x)-.06,num(o.x)+num(o.w)+.06]);
 const fit=(item,position=1,plant=false)=>{
  const f=furnishings[item];
  if(!f?.w)return;
  const minScale=plant?.61:.46;
  const choices=gapsOnWall(width,excluded).map(([a,b])=>{
   const scale=Math.min((b-a)/f.w,(height-.1)/(f.h+(f.base||0)),1);
   const w=f.w*scale;
   const x=position===0?a+Math.min(.20,(b-a-w)/2):position===2?b-w-Math.min(.20,(b-a-w)/2):clamp((width-w)/2,a,b-w);
   const target=position===0?0:position===2?width:width/2;
   return {x,w,scale,score:scale*3-Math.abs(x+w/2-target)/width}
  }).filter(q=>q.scale>=minScale).sort((a,b)=>b.score-a.score);
  if(!choices.length)return;
  const {x,w,scale}=choices[0];
  const p={item,x,w,h:f.h*scale,depth:Math.min(f.depth*scale,.185*span),base:(f.base||0)*scale};
  placed.push(p);excluded.push([x-.11,x+w+.11]);return p
 };
 const main=fit(layout.item,layout.position);
 if(layout.art&&withArt(layout.item)&&(main||layout.item==='none')){
  const lower=main?main.h+.18:Math.min(1.1,height*.43);
  let w=main?Math.min(1.46,main.w*.63):1.44;
  const maxH=Math.min(.99,height-lower-.20);
  w=Math.min(w,maxH*1.42,width-.3);
  const h=w*.698;
  let x=main?main.x+(main.w-w)/2:(width-w)/2;
  if(!main){
   const ranges=gapsOnWall(width,excluded).sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));
   if(ranges.length){const [a,b]=ranges[0];x=(a+b-w)/2;if(b-a<w)w=0}else w=0
  }
  if(w>.42){
   placed.push({item:'prints',x,w,h,base:Math.max(lower,Math.min(height-h-.16,height*.59-h/2)),depth:.022});
   excluded.push([x-.06,x+w+.06])
  }
 }
 if(layout.tree&&layout.item!=='olive')fit('olive',layout.position===0?2:0,true);
 // Height changes alone keep the original wall projection and camera.
 for(const p of placed){
  const y=layout.elevations?.[p.item];
  if(Number.isFinite(y))p.base=clamp(y,-Math.min(.45,p.h*.45),Math.max(0,height-p.h))
 }
 // Filter only after fitting. Other objects keep their anchors, even when
 // they were placed relative to the item being removed.
 return layout.removed?.length?placed.filter(p=>!layout.removed.includes(p.item)):placed
}
async function prepareInterior(walls,design){
 const front=capRoom(walls[0].w),side=capRoom(walls[1].w);
 const parts=walls.map((w,i)=>dressSide(w,design.sides[i],i%2?front:side));
 const needed=[...new Set(parts.flat().map(p=>p.item))];
 const images=new Map(await Promise.all(needed.map(async id=>[id,await furnitureImage(id).catch(()=>null)])));
 const missing=needed.some(id=>!images.get(id));
 const layout=parts.map(row=>row.filter(p=>images.get(p.item)).sort((a,b)=>a.depth-b.depth));
 const key=JSON.stringify([design.rug,design.night,layout]);
 const layers=layout.map(row=>row.map(p=>({...p,surface:images.get(p.item)})));
 return {layers,key,layout,missing,night:design.night,rug:design.rug,furnished:design.rug||layers.some(a=>a.length)}
}
// Bake contact shadows and warm accent lights into the walls and floor only on a layout change.
function placeShadows(ctx,w,h,scale,parts,night){
 const c=ctx;
 c.save();
 if(night){
  c.fillStyle='#15142370';c.fillRect(0,0,w,h);
  c.globalCompositeOperation='screen';
  const n=clamp(Math.round(w/scale/1.75),2,9);
  for(let j=0;j<n;j++)bloom(c,(j+.5)*w/n,h*.05,scale*.77,h*.75,'#ffbc677d','#e79c5100');
  fade(c,w,h,[[0,'#ffcc7fee'],[.026,'#ffba555e'],[.13,'#f6984200'],[1,'#f6984200']]);
  c.globalCompositeOperation='source-over'
 }
 for(const a of parts){
  const x=a.x*scale,y=h-(a.base+a.h)*scale,p=a.w*scale,q=a.h*scale;
  const floating=a.base>0;
  if(a.item==='prints'){
   c.shadowColor='#170c05bb';c.shadowBlur=scale*.027;c.shadowOffsetY=scale*.014;
   c.fillStyle='#261d1744';c.fillRect(x+2,y+2,p*.47,q-4);c.fillRect(x+p*.525,y+2,p*.465,q-4);
   c.shadowColor='transparent';continue
  }
  bloom(c,x+p*.5,y+q*.84,p*.71,q*.95,'#190d07a6','#150f0800');
  if(!floating)bloom(c,x+p*.5,h,p*.71,q*.47,'#180d0abb','#150f0800');
  if(a.item==='bed'||a.item==='chair'){
   c.globalCompositeOperation='screen';
   for(const u of a.item==='bed'?[.065,.935]:[.79])
    bloom(c,x+p*u,y+q*(a.item==='bed'?.26:.12),.48*scale,.55*scale,night?'#ffb64ecd':'#ffcf8164','#ffb36100');
   c.globalCompositeOperation='source-over'
  }
  if(a.item==='media'){
   c.globalCompositeOperation='screen';
   bloom(c,x+p/2,y+q*.34,p*.53,q*.65,night?'#ffc17ce0':'#ffd78b54','#ffb36100');
   bloom(c,x+p/2,y+q,p*.67,q*.32,night?'#ffa735cc':'#ffdb963d','#ffb36100');
   c.globalCompositeOperation='source-over'
  }
 }
 c.restore()
}
function dressDeck(c,w,h,px,decor,ceiling){
 if(!ceiling){
  if(decor.rug){
   const rw=Math.min(w*.76,px*3.8),rh=Math.min(h*.79,px*3.0);
   drawRug(c,(w-rw)/2,(h-rh)/2,rw,rh)
  }
  if(decor.free)freeFloor18(c,px,decor);
  for(let i=0;i<4;i++){
   c.save();c.translate([0,w,w,0][i],[0,0,h,h][i]);c.rotate(i*turn);
   for(const p of decor.layout[i]){
    if(p.item==='prints')continue;
    const a=p.w*px,b=p.depth*px,x=p.x*px+a/2;
    const factor=p.item==='olive'?.38:p.item==='chair'?.87:1;
    bloom(c,x,b*.7,a*.72*factor,b*1.5+px*.22,'#170e09aa','#180e0500');
    if(!p.base){
     bloom(c,x,b*.73,a*.61*factor,b*.53+px*.018,'#0d0906d4','#0d060300');
     bloom(c,x,b,a*.56*factor,b*.22+px*.02,'#1d110ad6','#16090400');
     const feet=p.item==='desk'?[.12,.885]:p.item==='bed'?[.17,.83]:p.item==='sofa'?[.06,.94]:p.item==='hall'?[.12,.88]:[];
     for(const fraction of feet)bloom(c,p.x*px+fraction*a,b,px*.133,px*.047,'#120c08c7','#1c100700')
    }
   }
   c.restore();
  }
 }
 if(decor.night){
  c.save();c.fillStyle=ceiling?'#1b162454':'#150e2470';c.fillRect(0,0,w,h);
  c.restore()
 }
}
// Find one viewing point per scene. The old orbit moved the viewer across
// the floor and changed the lens on every turn, causing furniture to slide
// against the wall behind it. Never use the viewing angle for this choice.
const viewingPoints52=new WeakMap();
function viewingPoint52(room){
 if(viewingPoints52.has(room))return viewingPoints52.get(room);
 const {xSize:w,zSize:d,decor,geo}=room,centre=geo?.center||{x:w/2,z:d/2};
 const segments=[];
 const edge=(x,z,tx,tz,length,boundary=false)=>segments.push({x,z,tx,tz,length,boundary});
 if(geo){
  for(const s of geo.segments){
   const l=Math.hypot(s.dx,s.dz);
   if(l>0)edge(s.x,s.z,s.dx/l,s.dz/l,l,true)
  }
 }
 if(decor?.free){
  for(const p of decor.free){
   const tx=p.tx??Math.cos(p.a||0),tz=p.tz??Math.sin(p.a||0);
   edge(p.x-tx*p.w/2,p.z-tz*p.w/2,tx,tz,p.w)
  }
 }else if(geo){
  for(const o of room.objects||[])for(const p of o.items)
   edge(o.x+p.x*o.tx-p.depth*o.tz,o.z+p.x*o.tz+p.depth*o.tx,o.tx,o.tz,p.w)
 }else{
  (decor?.layers||[]).forEach((row,i)=>{
   const tx=[1,0,-1,0][i],tz=[0,1,0,-1][i];
   for(const p of row)edge([0,w,w,0][i]+p.x*tx-p.depth*tz,[0,0,d,d][i]+p.x*tz+p.depth*tx,tx,tz,p.w)
  })
 }
 // Leave enough space for an object added at the centre. Test distances
 // to actual image segments so a nightstand in a corner cannot push the
 // camera across the room. Cache the result for all frames and hit tests.
 let best=-Infinity,point;
 for(let j=5;j>=-5;j--)for(let i=-5;i<=5;i++){
  const x=centre.x+i*w*.05,z=centre.z+j*d*.05;
  let near=Math.min(x,w-x,z,d-z);
  for(const s of segments){
   const a=x-s.x,b=z-s.z;
   const t=clamp(a*s.tx+b*s.tz,0,s.length);
   if(s.boundary&&b*s.tx-a*s.tz<0){near=-1;break}
   near=Math.min(near,Math.hypot(a-s.tx*t,b-s.tz*t))
  }
  const score=near-.16*Math.hypot(x-centre.x,z-centre.z);
  if(score>best){
   best=score;
   point={camX:x,camZ:z,focal:clamp(.205*near,.22,.52)}
  }
 }
 viewingPoints52.set(room,point);
 return point
}
function roomCamera(room,yaw,overview=false,zoom=1){
 if(!overview){
  const {camX,camZ,focal}=viewingPoint52(room);
  return {camX,camZ,sn:Math.sin(yaw),cs:Math.cos(yaw),eye:Math.min(room.ht*.49,1.47),focal:focal*zoom}
 }
 if(room.geo)return shapeCamera(room,yaw,overview,zoom);
 const {xSize:x,zSize:z,ht,decor}=room;
 const sn=Math.sin(yaw),cs=Math.cos(yaw);
 const active=decor?.furnished;
 const effective=Math.min(x/Math.max(.001,Math.abs(sn)),z/Math.max(.001,Math.abs(cs)));
 const back=decor?.free&&active?effective*.449:active?Math.min(effective*.233,1.25):0;
 const eye=active?Math.min(ht*.49,1.47):ht*.515;
 const camX=x/2-sn*back,camZ=z/2+cs*back;
 let focal=active?clamp(.463*(effective*.5+back)/2.86,.34,.85):.365;
 if(active&&decor.free)focal=clamp(effective*.09,.36,.60);
 if(active&&overview){
  const side=Math.round(yaw/turn)%4;
  const span=side%2?z:x;
  const dist=(side%2?x:z)*.5+back;
  focal=Math.min(.92*dist/span,.515*dist/ht,.53*(dist-.50)/Math.max(.01,2*eye));
  focal=clamp(focal,.12,2.5)
 }
 return {sn,cs,camX,camZ,eye,focal:focal*zoom}
}
// Contact points in the source artwork. Each row gives distance from the
// centre, height from the bottom, horizontal and vertical radii, and opacity.
// The bed's side tables are farther away and end above the footboard.
const footShadows={
 bed:[[0,.03,.38,.13,.49],[.339,.008,.064,.021,.78],[.446,.178,.095,.039,.42],[.483,.178,.031,.014,.73]],
 sofa:[[0,.047,.55,.16,.52],[.41,.014,.068,.033,.76]],
 chair:[[.014,.026,.49,.062,.53],[.38,.025,.09,.023,.48]],
 desk:[[.365,.008,.165,.051,.64],[0,.083,.21,.045,.47]],
 hall:[[.456,.005,.073,.022,.75]],
 olive:[[0,.008,.247,.029,.76]],
 shelves:[[0,.007,.58,.029,.71]],
 media:[[0,.006,.59,.05,.6]]
};
function contactColumn(buf,stride,rows,col,part,u,scale,bottom){
 const patches=footShadows[part.item];
 if(!patches)return;
 // When raised the soft shadow remains on the floor, losing contrast.
 const lift=Math.max(0,part.base),fade=1/(1+lift*16);
 const x=Math.abs(u-.5),height=part.h*scale;
 for(const [cx,dy,rx,ry,opacity] of patches){
  const dx=(x-cx)/rx;
  if(Math.abs(dx)>=1)continue;
  const y=bottom+lift*scale-dy*height,blur=Math.max(1.6,ry*height+lift*scale*.12);
  const strength=fade*opacity*(1-dx*dx)**2;
  const end=Math.min(rows,Math.ceil(y+blur));
  for(let j=Math.max(0,Math.floor(y-blur));j<end;j++){
   const k=1-strength*Math.max(0,1-((j+.5-y)/blur)**2)**2;
   const i=j*stride+col,p=buf[i];
   buf[i]=0xff000000|(((p>>>16&255)*k|0)<<16)|(((p>>>8&255)*k|0)<<8)|((p&255)*k|0)
  }
 }
}
// Sample each upright object at its own physical depth, alpha-compositing back to front.
function decorColumn(buf,stride,rows,col,eye,horizon,focus,dist,normal,startX,tangent,hit,items,night){
 if(normal<1e-6||!items.length)return;
 for(let k=0;k<items.length;k++){
  const part=items[k],span=(dist-part.depth)/normal;
  if(span<=0||span>hit+.001)continue;
  const x=startX+tangent*span;
  const mid=part.x;
  if(x<mid||x>=mid+part.w)continue;
  const img=part.surface,tx=clamp(((x-mid)*img.w/part.w)|0,0,img.w-1);
  const scale=focus/span;
  const y0=horizon+(eye-part.base-part.h)*scale,y1=horizon+(eye-part.base)*scale;
  const start=Math.max(0,Math.ceil(y0)),end=Math.min(rows,Math.ceil(y1)),step=img.h/(y1-y0);
  contactColumn(buf,stride,rows,col,part,(x-mid)/part.w,scale,y1);
  const pixels=img.pixels;
  for(let j=start;j<end;j++){
   const p=pixels[Math.min(img.h-1,((j-y0)*step)|0)*img.w+tx],a=p>>>24;
   if(!a)continue;
   const n=j*stride+col;
   if(buf.objectMap&&a>=64&&part.objectId)buf.objectMap[n]=part.objectId;
   if(a===255&&!night){buf[n]=p;continue}
   const base=buf[n],b=255-a;
   const r=(((p&255)*(night?.91:1)*a+(base&255)*b)/255)|0;
   const g=((((p>>>8)&255)*(night?.79:1)*a+((base>>>8)&255)*b)/255)|0;
   const blue=((((p>>>16)&255)*(night?.69:1)*a+((base>>>16)&255)*b)/255)|0;
   buf[n]=0xff000000|r|(g<<8)|(blue<<16)
  }
 }
}

icons.light='M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5';
icons.moon='M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10z';
icons.rug='M5 5h14v14H5zM8 8h8v8H8zM5 7H2m3 5H2m3 5H2m20-10h-3m3 5h-3m3 5h-3';
icons.work='M3 5h18v12H3zM8 21h8m-4-4v4';
let interiorDraft=null;
function interiorControls(){
 const show=panoramaMode();
 $('#arrangements').hidden=$('#interiorBar').hidden=!show;
 if(!show)return;
 const cfg=roomConfig(),subject=shownFurniture(cfg.sides[wall]);
 const arr=arrangementNames.map((name,i)=>`<button data-act="layout" aria-pressed="${i===cfg.type}" data-index="${i}">${icon(['sofa','bed','work','grid'][i])}${name}</button>`);
 $('#arrangements').innerHTML=`<div class="seg">${arr.join('')}</div><button class="link" data-act="fourShots">${icon('grid')}4 көринис</button>`;
 $('#interiorBar').innerHTML=`<div class="furnRow">
 <button class="chip configure" data-act="furnish">${icon('sofa')}<span>${wall+1}-дийўал · ${furnishings[subject.item].name}</span>${icon('edit')}</button>
 <div class="flex">
  <button class="chip" data-act="rug" aria-pressed="${cfg.rug}">${icon('rug')}Гилем</button>
  <button class="chip" data-act="light" aria-pressed="${cfg.night}" aria-label="Күндизги ҳәм кешки жақтылық">${icon(cfg.night?'moon':'light')}${cfg.night?'Кеш':'Күндиз'}</button>
 </div>
 </div>
 <div id="roomNotice" role="status" hidden></div>`;
}
function reportSpace(room){
 const el=$('#roomNotice');if(!el)return;
 const design=roomConfig();
 const skipped=design.sides.reduce((list,stored,i)=>{
  const side=shownFurniture(stored);
  const items=room.decor.layout[i].map(p=>p.item);
  if(side.item!=='none'&&!items.includes(side.item)||side.tree&&!items.includes('olive')||side.art&&!items.includes('prints'))list.push(i+1);
  return list
 },[]);
 el.hidden=!room.decor.missing&&!skipped.length;
 el.textContent=room.decor.missing?'Мебель сүўрети жүкленбеди. Байланысты тексериң.':skipped.length?skipped.join(', ')+'-дийўалда орын жетпеген затлар көрсетилмеди.':'';
}
function furnitureDialog(){
 const {item,position,tree,art}=interiorDraft;
 const choices=furnitureIds.map((id,i)=>`<button data-act="pickFurn" data-index="${i}" aria-pressed="${item===id}">
  <span class="swatch">${id==='none'?icon('x'):`<img src="${id}.webp" alt="">`}</span>
  <b>${furnishings[id].name}</b>
 </button>`).join('');
 dialog((wall+1)+'-дийўал · Мебель ҳәм декор',`<div id="furnitureList">${choices}</div>
 <div class="seg placing" ${item==='none'?'hidden':''}>
 ${['Шепте','Ортада','Оңда'].map((label,i)=>`<button data-act="placeFurn" data-index="${i}" aria-pressed="${i===position}">${label}</button>`).join('')}</div>
 <div class="furnExtras">
 ${withArt(item)?`<button class="chip" data-act="toggleArt" aria-pressed="${art}">${icon(art?'check':'plus')}Картиналар</button>`:''}
 ${item!=='olive'?`<button class="chip" data-act="toggleTree" aria-pressed="${tree}">${icon(tree?'check':'plus')}Өсимлик</button>`:''}</div>
 <small class="muted">Мебель ҳәм декор тек дизайн ушын. Баҳаға қосылмайды.</small>`,btn('close','Бийкарлаў','','soft')+btn('saveFurn','Қолланыў','check'));
}
function fourPictures(room,width){
 const dest=buffer(width,Math.round(width*.618)).canvas;
 return room.walls.map((_,i)=>{
  renderPerspective(dest,room.geo?room.geo.edges[i].aim:i*turn,-.047,width,room,false,true);
  return dest.toDataURL('image/jpeg',.89)
 })
}
async function showFour(){
 const resultNow=result();
 if(!resultNow.ok){toast(err(resultNow));return}
 await draw();
 if(!ready||!walkSet||!panoramaMode())return;
 const pictures=fourPictures(walkSet,880),design=roomConfig();
 dialog(arrangementNames[design.type]+' · 4 көринис',`<div class="quadPreview">
 ${wallSpecs().map((v,i)=>`<button data-act="toSide" data-index="${i}">
 <img src="${pictures[i]}" alt="${i+1}-дийўал"><span>${i+1}-дийўал · ${esc(v.name)}</span></button>`).join('')}
 </div>`,btn('close','Жабыў','','soft')+btn('allPhotos','4 көринисти сақлаў','download'),true)
}
function interiorSheet(){
 if(!walkSet||!panoramaMode())return;
 const width=1200,height=Math.round(width*.618),gap=32,header=128,label=78;
 const sw=2*width+gap*3,sh=header+2*(height+label)+gap;
 const ctx=buffer(sw,sh),dest=buffer(width,height).canvas;
 const design=roomConfig(),specs=wallSpecs();
 ctx.fillStyle='#f6f5f1';ctx.fillRect(0,0,sw,sh);
 ctx.fillStyle='#144735';ctx.font='bold 45px Inter, Arial, sans-serif';
 ctx.fillText('Bambuk Studio   /   '+arrangementNames[design.type],gap,78);
 ctx.textAlign='right';ctx.font='32px Inter, Arial, sans-serif';
 ctx.fillText([dec(s.walls[0].w),dec(s.walls[1].w),dec(s.walls[0].h)].join(' × ')+' м',sw-gap,76);
 ctx.textAlign='left';
 for(let i=0;i<4;i++){
  const x=gap+(i%2)*(width+gap),y=header+Math.floor(i/2)*(height+label);
  renderPerspective(dest,i*turn,-.047,width,walkSet,false,true);
  ctx.drawImage(dest,x,y);
  ctx.fillStyle='#1b3028';ctx.font='bold 31px Inter, Arial, sans-serif';
  ctx.fillText((i+1)+'-дийўал · '+specs[i].name,x,y+height+46,width-262);
  ctx.fillStyle='#54655d';ctx.font='30px Inter, Arial, sans-serif';ctx.textAlign='right';
  ctx.fillText(dec(s.walls[i].w)+' × '+dec(s.walls[i].h)+' м',x+width,y+height+46,240);ctx.textAlign='left'
 }
 return ctx.canvas.toDataURL('image/jpeg',.94)
}
async function interiorAction(a,i){
 if(!panoramaMode())return;
 const cfg=roomConfig();
 if(a==='fourShots')return showFour();
 if(a==='toSide'){closeDialog();goWall(i);return}
 if(a==='allPhotos'){const img=interiorSheet();if(img)triggerDownload(img,'Bambuk-Studio-4.jpg');return}
 if(a==='furnish'){interiorDraft=shownFurniture(cfg.sides[wall]);return furnitureDialog()}
 if(a==='pickFurn'){
  const item=furnitureIds[i];
  interiorDraft.item=item;interiorDraft.art=withArt(item)&&item!=='none';
  if(item==='none'||item==='olive')interiorDraft.tree=false;
  return furnitureDialog()
 }
 if(a==='placeFurn'){interiorDraft.position=i;return furnitureDialog()}
 if(a==='toggleArt'){interiorDraft.art=!interiorDraft.art;return furnitureDialog()}
 if(a==='toggleTree'){interiorDraft.tree=!interiorDraft.tree;return furnitureDialog()}
 if(a==='layout'){
  s.interior=interiorLayout(i);
  s.interior.night=cfg.night;
  dirty=true;goWall(0);return
 }
 if(a==='saveFurn'){
  closeDialog();
  const side=cfg.sides[wall];
  if(JSON.stringify(interiorDraft)===JSON.stringify(shownFurniture(side))){interiorDraft=null;return}
  // Editing one wall must not restore an item hidden on another wall.
  walkHistory.delete(cfg);cfg.sides[wall]={...interiorDraft};interiorDraft=null;roomYaw=wall*turn;roomPitch=-.048
 }
 if(a==='light')cfg.night=!cfg.night;
 if(a==='rug'){walkHistory.delete(cfg);cfg.rug=!cfg.rug;}
 dirty=true;await draw()
}
