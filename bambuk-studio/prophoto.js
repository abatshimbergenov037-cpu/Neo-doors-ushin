// Local room-photo preview. Each picture, quad and mask belongs to its room.
async function studioRealPhoto(walls,images,opts,storage,api={}){
 const count=walls.length,indices=walls.map((_,i)=>i);
 let index=clamp(Number(api.active)||0,0,count-1),before=false,busy=false,job=0,root,frame;
 let cleanup=true;
 const loaded=()=>indices.every(i=>!!storage[i]?.photo);
 const pause=()=>new Promise(resolve=>setTimeout(resolve,16));
 const stillHere=()=>root?.isConnected&&modal.open;
 const status=(text,issue=false)=>{const box=root.querySelector('.pr-status');box.textContent=text;box.classList.toggle('pr-issue',issue)};
 const action=(id,label,ic,style='soft')=>'<button type="button" class="btn '+style+'" data-pr="'+id+'">'+icon(ic)+label+'</button>';

 // Project user-created fittings with the same perspective as the panels.
 // Unmodified measurements are cut-outs, so the original photo shows through.
 const loadFurniture=k=>readImage(k+'.webp');
 async function composite(i,retain){
  const raw=await basePhoto(i,retain);
  if(retain||!storage[i].items18?.length)return raw;
  return placeOnPhoto18(raw,storage[i].items18,loadFurniture)
 }
 async function basePhoto(i,retain){
  const p=storage[i],wall=walls[i];
  if(retain&&p.cleanOriginal)return readImage(p.cleanOriginal);
  const [img,matte]=await Promise.all([readImage(p.photo),!p.trace&&p.photoMask?readImage(p.photoMask):null]);
  if(retain)return img;
  if(p.trace?.planes?.length)return tracePaint(img,p.trace,walls,images,opts,api.slots||indices);
  const {src,light,alpha}=buildBase(img,3,p.quad,p.exclusions||[],matte,null);
  const openings=wall.openings||[],custom=openings.filter(o=>o.custom===true);
  const face=studioFace({...wall,openings:custom},images,{...opts,selected:-1,showFixtures:!!custom.length,lights:false,blank:false,scale:330,maxWidth:1600,maxHeight:1100});
  const tw=face.width,th=face.height;
  const pixels=face.getContext('2d').getImageData(0,0,tw,th).data;
  const lo=new Float32Array(tw);lo.fill(1);
  let xPos=0;
  for(const band of wall.bands){
   const start=xPos;
   xPos+=Number(band.w);
   lo.fill(clamp(1-Number(band.h??wall.h)/wall.h,0,1),Math.round(start*tw/wall.w),Math.round(xPos*tw/wall.w))
  }
  const [a,b,c,d,e,f,g,h,l]=projective(p.quad);
  const w=src.width,H=src.height,data=src.data;
  // Rasterize in wall coordinates once. 0 = cladding, 1 = original, 2 = replacement.
  const regions=openings.length?new Uint8Array(tw*th):null;
  for(const o of openings){
   const x0=clamp(Math.round(o.x*tw/wall.w),0,tw),x1=clamp(Math.round((+o.x+ +o.w)*tw/wall.w),0,tw);
   const y0=clamp(Math.round((1-(+o.y+ +o.h)/wall.h)*th),0,th),y1=clamp(Math.round((1-o.y/wall.h)*th),0,th);
   for(let row=y0;row<y1;row++)regions.fill(o.custom===true?2:1,row*tw+x0,row*tw+x1)
  }
  // The brush editor sets confidence to 1. Automatic masks stop at .88 and
  // often omit old doors/windows, so allow replacements through those holes.
  const override=custom.length&&matte&&p.confidence!==1;
  let excluded=null;
  if(override&&p.exclusions?.length){
   const cut=buffer(w,H);
   for(const poly of p.exclusions){
    cut.beginPath();for(const [x,y] of poly)cut.lineTo(x*w,y*H);cut.closePath();cut.fill()
   }
   excluded=cut.getImageData(0,0,w,H).data
  }
  for(let y=0,j=0;y<H;y++){
   const q=(y+.5)/H,ux=b*q+c,vx=e*q+f,k=h*q+l;
   for(let x=0;x<w;x++,j++){
    if(!alpha[j]&&!override)continue;
    const xx=(x+.5)/w,den=1/(g*xx+k);
    const u=(a*xx+ux)*den,v=(d*xx+vx)*den;
    if(!(u>=0&&u<1&&v>=0&&v<1))continue;
    const col=Math.floor(u*tw),region=regions?regions[Math.floor(v*th)*tw+col]:0;
    if(region===1||(!region&&v<lo[col]))continue;
    const weight=region===2&&override?(excluded?1-excluded[j*4+3]/255:1):alpha[j];
    if(!weight)continue;
    const tx=u*(tw-1),ty=v*(th-1),sx=Math.floor(tx),sy=Math.floor(ty);
    const x1=tx-sx,y1=ty-sy,base=4*(sy*tw+sx),dst=j*4;
    const dx=sx+1<tw?4:0,dy=sy+1<th?tw*4:0;
    // Avoid transferring the previous fixture's dark outlines onto its replacement.
    const brightness=region===2?1:light[j];
    for(let n=0;n<3;n++){
     const at=base+n;
     const top=pixels[at]*(1-x1)+pixels[at+dx]*x1;
     const bottom=pixels[at+dy]*(1-x1)+pixels[at+dy+dx]*x1;
     data[dst+n]=weight*brightness*(top*(1-y1)+bottom*y1)+(1-weight)*data[dst+n]
    }
   }
  }
  const ctx=buffer(w,H);ctx.putImageData(src,0,0);return ctx.canvas
 }
 async function render(){
  const id=++job;
  const p=storage[index];
  before=!!p&&before;
  frame=null;
  dialog('Реал фото','<div id="studioPhoto">'+
   '<div class="pr-picks">'+indices.map(i=>'<button type="button" data-pr-side="'+i+'" aria-pressed="'+(i===index)+'">'+(storage[i]?.photo?'<img alt="" src="'+esc(storage[i].cleanOriginal||storage[i].photo)+'">':'')+'<span>'+(i+1)+'-дийўал</span></button>').join('')+'</div>'+
   '<input type="file" accept="image/*" multiple hidden>'+
   (api.compose||api.fixtures?'<div class="pr-row">'+
    (api.compose?action('compose','Панель ҳәм дизайн','plus','green cdPhotoOpen'):'')+
    (api.fixtures?action('fixtures','Есик ҳәм айна','door'):'')+
    (api.trace?action('trace','Өзим сызаман','edit','green trShortcut')+action('cleanup','Артықша затларды алып таслаў','auto')+action('bill','Чертёж ҳәм есап','ruler','green'):'')+'</div>':'')+
   (p?.photo?'<div class="pr-row prLayout">'+action('furnish','Мебель','sofa')+action('stage','Автодизайн','auto')+action('chat','ChatGPT ↗','image')+'</div>':'')+
   '<div id="prShelf"></div>'+
   (p?.photo?'<div class="pr-frame"><canvas aria-label="Бөлме фотосы"></canvas></div>'+
    '<div class="pr-row"><div class="pr-switch"><button type="button" data-pr="before" aria-pressed="'+before+'">Алдын</button><button type="button" data-pr="after" aria-pressed="'+!before+'">Кейин</button></div>'+
    (api.present?action('present','Клиентке көрсетиў','showRoom','green'):'')+
    (p.trace?'<span class="pr-note">'+p.trace.planes.length+' · Сызылған бөлеклер</span>':action('edit','Шегин дүзетиў','edit'))+'</div>':
    '<button type="button" class="pr-create" data-pr="choose">'+icon('camera')+'<b>'+(index+1)+'-дийўалдың фотосын қосыў</b><span>Дийўалды туўрыдан сүўретке түсириң.</span></button>')+
   '<div class="pr-status" role="status"></div>'+
   '<label class="pr-clean"><input type="checkbox" id="prClean" '+(cleanup?'checked':'')+'><span>Саты ҳәм артықша затларды алып таслаў</span></label>'+
   '<div class="pr-row pr-cta">'+action('choose',p?.photo?'Алмастырыў':'Фото таңлаў','folder')+
   (p?.photo?action('save','Сүўретти сақлаў','download','green'):'')+
   (loaded()?action('sheet',count+' фотоны сақлаў','grid'):'')+'</div>'+
   '<div class="pr-note">Бир фото таңланған дийўалға қойылады. '+(count===6?'Алты':'Төрт')+' фотоны 1-дийўалдан баслап, саат тили бойынша таңлаң. Үй фотолары усы браузерде өңленеди.</div>'+
   (api.auto?'<button type="button" class="link pr-auto" data-pr="auto">'+icon('auto')+count+' фото · Автодизайн</button>':'')+
   '</div>','',true);
  root=$('#studioPhoto');
  root.onclick=clicked;
  root.querySelector('#prClean').onchange=e=>{cleanup=e.target.checked};
  if(api.choose)PanelShelf.strip(root.querySelector('#prShelf'),index,walls[index].bands.length===1?walls[index].bands[0].key:null,async(key,all)=>{
   if(busy)return;
   ++job;busy=true;
   try{
    const next=await api.choose(index,key,all);
    walls=next.walls;images=next.images;before=false;
   }finally{busy=false}
   if(modal.open)await render()
  },render,count);
  root.querySelector('input').onchange=async e=>{const files=Array.from(e.target.files);e.target.value='';if(files.length)await upload(files)};
  if(!p?.photo)return;
  status('Сүўрет таярланып атыр…');
  try{
   const result=await composite(index,before);
   if(id!==job||!stillHere())return;
   const canvas=root.querySelector('canvas');
   canvas.width=result.width;canvas.height=result.height;
   canvas.getContext('2d').drawImage(result,0,0);
   frame=canvas;
   status(p.trace?.planes.some(q=>!(api.slots||indices).includes(q.slot))?'Өзим сызаман · Дийўалды таңлаң':!before&&p.confidence<.5?'Дийўал шегин тексериң. Керек болса «Шегин дүзетиў» түймесин басың.':'')
  }catch{if(id===job&&stillHere())status('Фото ашылмады. Басқа сүўрет таңлаң.',true)}
 }
 function lock(value){
  busy=value;
  root.querySelector('#prClean').disabled=value;
  root.querySelectorAll('button').forEach(b=>b.disabled=value)
 }
 async function upload(files){
  if(busy)return;
  if(files.length>count){status(count===6?'Биринши алты фотоны таңлаң.':'Биринши төрт фотоны таңлаң.',true);return}
  const target=files.length===count?0:index,results=[];
  ++job;lock(true);
  try{
   for(let j=0;j<files.length;j++){
    status('Дийўал анықланып атыр · '+(j+1)+' / '+files.length);
    await pause();
    if(!stillHere())return;
    const url=await readUpload(files[j],1600);
    const img=await readImage(url);
    results.push(batchPicture16({slots:api.slots||indices,cleanup},{photo:url},img,(target+j)%count))
   }
   if(!stillHere())return;
   results.forEach((p,j)=>storage[(target+j)%count]=p);
   index=target;before=false;api.change?.();
   lock(false);await render()
  }catch{
   if(stillHere()){
    lock(false);status('Сүўрет жүкленбеди. JPG, PNG ямаса WebP файлын таңлаң.',true)
   }
  }
 }
 async function sheet(){
  lock(true);
  try{
   const ctx=buffer(2080,110+Math.ceil(count/2)*710);
   ctx.fillStyle='#f8f8f5';ctx.fillRect(0,0,2080,ctx.canvas.height);
   ctx.font='bold 40px Inter, Arial, sans-serif';ctx.fillStyle='#143e2e';
   ctx.fillText('Bambuk Studio   /   '+(before?'Алдын':count+' дийўал'),28,65);
   for(let i=0;i<count;i++){
    status('Сүўрет таярланып атыр · '+(i+1)+' / '+count);
    await pause();
    if(!stillHere())return;
    const result=await composite(i,before);
    const x=28+i%2*1024,y=94+Math.floor(i/2)*710;
    const ratio=Math.min(1000/result.width,642/result.height);
    ctx.fillStyle='#e8eae6';ctx.fillRect(x,y,1000,642);
    ctx.drawImage(result,x+(1000-result.width*ratio)/2,y+(642-result.height*ratio)/2,result.width*ratio,result.height*ratio);
    ctx.font='bold 27px Inter, Arial, sans-serif';ctx.fillStyle='#153e2f';
    ctx.fillText((i+1)+'-дийўал · '+dec(walls[i].w)+' × '+dec(walls[i].h)+' м',x,y+682)
   }
   if(!stillHere())return;
   triggerDownload(ctx.canvas.toDataURL('image/jpeg',.94),'Bambuk-'+(before?'Before':'Design')+(count===6?'-Sheet-6.jpg':'-4.jpg'));status('')
  }catch{if(stillHere())status('Сүўрет сақланбады. Қайта көриң.',true)}
  finally{if(stillHere())lock(false)}
 }
 async function clicked(e){
  const b=e.target.closest('button');if(!b||busy)return;
  const act=b.dataset.pr;
  if(b.dataset.prSide!==undefined){index=Number(b.dataset.prSide);before=false;return render()}
  if(act==='present'){
   const next=await api.present(index);
   if(!next||!stillHere())return;
   walls=next.walls;images=next.images;opts=next.options;before=false;
   return render()
  }
  if(act==='choose'){root.querySelector('input').click();return}
  if(act==='before'||act==='after'){before=act==='before';return render()}
  if(['furnish','stage','chat'].includes(act)&&storage[index]?.photo){
   const id=++job,selected=storage[index];lock(true);
   try{
    const base=await basePhoto(index,false);
    if(!stillHere()||id!==job)return;
    if(act==='chat')return chatPhoto18(await placeOnPhoto18(base,selected.items18,loadFurniture),api.lang,'custom');
    const items=act==='stage'?autoItems18(base,selected.trace):selected.items18;
    return await photoArrange18({base,items,load:loadFurniture,lang:api.lang,trace:selected.trace,style:act==='stage'?'living':'custom',
     onSave:async list=>{selected.items18=list;api.change?.();before=false;await render()}})
   }catch{status('Сүўрет ашылмады. Қайта көриң.',true)}
   finally{if(stillHere())lock(false)}
  }
  if(act==='bill'){++job;return api.trace?.(index,false,true)}
  if(act==='cleanup'){++job;return api.trace?.(index,true)}
  if(act==='trace'){++job;return api.trace?.(index)}
  if(act==='fixtures'){++job;return api.fixtures?.(index)}
  if(act==='compose'){++job;return api.compose?.(index)}
  if(act==='auto'){++job;return api.auto?.()}
  if(act==='edit'&&storage[index]){
   ++job;
   return editDetectedWall(storage[index],updated=>{
    storage[index]=updated;before=false;api.change?.();render()
   })
  }
  if(act==='sheet')return sheet();
  if(act==='save'){
   if(!frame){status('Сүўреттиң ашылыўын күтиң.');return}
   try{triggerDownload(frame.toDataURL('image/jpeg',.96),'Bambuk-'+(before?'Before':'Design')+'-'+(index+1)+'.jpg')}
   catch{status('Фото сақланбады. Қайта көриң.',true)}
  }
 }
 // The client viewer shares the exact wall mask, fittings and furniture of this editor.
 if(api.frameOnly){
  const p=storage[index];
  if(!p?.photo||(!p.trace?.planes?.length&&!p.quad)||p.trace?.planes?.some(q=>!(api.slots||indices).includes(q.slot)))throw Error('No matching photo projection');
  return composite(index,false)
 }
 await render()
}
