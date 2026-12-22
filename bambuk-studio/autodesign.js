// Private, device-local wall photos. The photographs are processed before replacing the active design.
let photoDraft=null, uploadSide=-1, setRender=0, boardData=null;
const photoWait=()=>new Promise(resolve=>setTimeout(resolve,18));
const userPhotos=()=>!!(s.four&&s.autoPhotos&&s.fourView==='photo'&&s.walls.every((w,i)=>i===wall?s.room===3&&s.photo:w.picture?.room===3&&w.picture?.photo));
const photoSet=()=>s.walls.map((w,i)=>i===wall?pictureNow():w.picture);
const materialList=()=>s.custom.map((p,i)=>({key:'p:'+p.uid,src:p.src,name:p.name,ix:i+6}));
const demoList=()=>finishes.map((name,i)=>({key:'b:'+i,name,src:texture(i),ix:i}));
const readyPhotoLink=()=>typeof location!=='undefined'&&new URLSearchParams(location.search).get('photos')==='4';
icons.auto='M10 4l2.1 6 5.9 2-5.9 2L10 20l-2-6-6-2 6-2 2-6zM19 2v6m-3-3h6m-2 11v6m-3-3h6';
function beginPhotos(existing,slots){
 const previous=existing||(s.four?photoSet():[pictureNow()]);
 photoDraft={sides:Array.from({length:existing?.length===6?6:4},(_,i)=>previous[i]?.photo&&previous[i].room===3?previous[i]:null),
  slots,cleanup:false,additions:[],panel:'auto',examples:false,busy:false,msg:''};
 uploadSide=-1;photoForm();
}
function photoForm(){
 const draft=photoDraft;if(!draft||draft.busy)return;
 const {sides,additions}=draft;
 const count=sides.filter(Boolean).length;
 dialog(draft.sides.length+' фото · Автодизайн',`<div id="photoFlow">
 <p class="photoIntro">Бөлмениң ортасында турып, ҳәр дийўалды туўрыдан сүўретке түсириң. Фотоларды саат тили бойынша жайластырың.</p>
 <div class="row"><b>Дийўаллар · ${count}/${sides.length}</b><button data-act="batchGallery" class="link">${icon('folder')}${count===sides.length?sides.length+' фотоны алмастырыў':'Галереядан таңлаў'}</button></div>
 <div class="uploadWalls">${sides.map((p,i)=>`<div class="uploadSlot">
 <button data-act="batchSide" data-index="${i}" class="uploadThumb" aria-label="${i+1}-дийўалдың фотосын таңлаў">${p?`<img alt="" src="${p.photo}">`:icon('camera')}<span>${i+1}-дийўал</span></button>
 ${p?`<button class="clearSlot" data-act="batchRemove" data-index="${i}" aria-label="${i+1}-фотоны алып таслаў">${icon('x')}</button>`:''}
 </div>`).join('')}</div>
 ${count>1?`<div class="arrangePhotos">${sides.slice(1).map((_,i)=>`<button class="link" data-act="batchSwap" data-index="${i}" title="Орын алмастырыў">${i+1} ⇄ ${i+2}</button>`).join('')}</div>`:''}
 <label class="transferRow privacyNote"><input id="batchClean16" type="checkbox" ${draft.cleanup?'checked':''}><b>Саты ҳәм артықша затларды алып таслаў</b></label>
 <div class="row photoHead"><b>Бамбук панель</b><button class="link" data-act="batchProduct">${icon('plus')}Панель фотосын қосыў</button></div>
 <button type="button" class="psEnter" data-act="mineAuto">${icon('folder')}<span>Мениң панельлерим</span> · Neo Doors</button><div id="batchCatalog"></div>
 <div class="privacyNote">${icon('info')}<span>Үй фотолары усы браузерде өңленеди. Усы жерден қосылған панельлер де тек сизге көринеди.</span></div>
 <div id="photoError" role="alert" class="error">${esc(draft.msg)}</div>
 </div>`,btn('close','Жабыў','','soft')+btn('applyAuto','Дизайн жасаў','auto'),true);
 $('#batchClean16').onchange=e=>{draft.cleanup=e.target.checked};
 refreshPhotoCatalog()
}
function refreshPhotoCatalog(){
 const d=photoDraft,box=$('#batchCatalog');
 if(!d||d.busy||!box)return;
 const real=d.additions.concat(materialList());
 if(real.length&&d.examples&&d.noReal){d.examples=false;d.panel='auto'}
 d.noReal=!real.length;
 const entries=d.examples?demoList():real;
 if(!entries.some(p=>p.key===d.panel))d.panel='auto';
 const hint=entries.length?(d.examples?'Үлги панельлер':'Сизиң панельлериңиз · '+entries.length):'Алды менен панель фотосын қосыңыз ямаса үлгини таңлаң.';
 const toggle=!real.length||d.examples?`<button class="link" data-act="batchExamples">${d.examples?'Каталог':'Үлги панельлер'}</button>`:'';
 box.innerHTML=`<div class="row photoSub"><span>${hint}</span>${toggle}</div>${entries.length?`<div class="batchFinishes">
 <button data-act="batchChoose" data-index="-1" aria-pressed="${d.panel==='auto'}"><span class="swatch">${icon('auto')}</span>Авто</button>
 ${entries.map((p,i)=>`<button data-act="batchChoose" data-index="${i}" aria-pressed="${d.panel===p.key}" title="${esc(p.name)}"><span class="swatch"><img src="${esc(p.src)}" loading="lazy" alt=""></span><span class="finishName">${esc(p.name)}</span></button>`).join('')}
 </div><div id="autoHint">${d.panel==='auto'?'Программа панельлерди реңине қарай өзи таңлайды.':d.sides.length===6?'Таңланған панель алты дийўалға да қойылады.':'Таңланған панель төрт дийўалға да қойылады.'}</div>`:''}`;
 const submit=$('[data-act=applyAuto]');
 if(submit)submit.disabled=!entries.length||!d.sides.every(Boolean)
}
function processing(draft,heading,n,total){
 if(photoDraft!==draft)return;
 draft.busy=true;
 dialog(draft.sides.length+' фото · Автодизайн',`<div id="autoWait" role="status">${icon('auto')}<h3>${esc(heading)}</h3>
 <progress value="${n}" max="${total}"></progress><span>${n} / ${total}</span></div>`,btn('close','Бийкарлаў','','soft'));
}
modal.addEventListener('close',()=>{
 if(!modal.open){photoDraft=null;boardData=null}
});
async function photoFiles(files,panels=false){
 const d=photoDraft;if(!d||d.busy||!files.length)return;
 const slots=uploadSide>=0?[uploadSide]:files.length===d.sides.length?d.sides.map((_,i)=>i):d.sides.map((p,i)=>p?-1:i).filter(i=>i>=0);
 d.msg='';
 if(!panels&&files.length>slots.length){d.msg=(d.sides.length===6?'Алты':'Төрт')+' фотоны бирден ямаса бос орынлар санына сәйкес таңлаң.';photoForm();return}
 const done=[];
 try{
  for(let j=0;j<files.length;j++){
   if(d!==photoDraft)return;
   processing(d,panels?'Панель жүкленип атыр':'Фото жүкленип атыр',j+1,files.length);
   const url=await readUpload(files[j],panels?1400:1600);
   if(d!==photoDraft)return;
   if(panels){
    const key='new:'+d.additions.length+':'+j;
    done.push({src:url,key,name:(files[j].name||'Панель').replace(/\.\w+$/,'').trim().slice(0,55)||'Панель'})
   }else done.push({photo:url,room:3})
  }
  if(panels){
   const result=await PanelShelf.addPrivate(done);
   d.panel='auto';d.examples=false;
   if(!result.saved)d.msg='Браузерде бос орын жетпеди. Панельлер тек ашық бетте қалады.'
  }
  else done.forEach((p,j)=>{d.sides[slots[j]]=p})
 }catch{d.msg='Сүўрет ашылмады. JPG, PNG ямаса WebP форматын таңлаң.'}
 if(d===photoDraft){d.busy=false;photoForm()}
}
$('#fourFiles').onchange=async e=>{const files=Array.from(e.target.files);e.target.value='';await photoFiles(files)};
$('#singleFile').onchange=$('#fourFiles').onchange;
$('#batchProductFile').onchange=async e=>{const files=Array.from(e.target.files);e.target.value='';await photoFiles(files,true)};
function imageAt(img,maxSize){
 const k=Math.min(1,maxSize/Math.max(img.width,img.height));
 const c=buffer(Math.max(1,Math.round(img.width*k)),Math.max(1,Math.round(img.height*k)));
 c.imageSmoothingQuality='high';c.drawImage(img,0,0,c.canvas.width,c.canvas.height);return c.canvas
}
function detectPicture(img,source){
 const sample=imageAt(img,440),w=sample.width,h=sample.height;
 const rgba=sample.getContext('2d').getImageData(0,0,w,h);
 const {mask,confidence}=findWallMask(rgba.data,w,h);
 const corners=wallCorners(mask,w,h);
 const quad=inOrder(corners)?corners:[[.055,.07],[.945,.07],[.945,.82],[.055,.82]];
 const layer=buffer(w,h);const a=layer.createImageData(w,h);
 let cover=0,lum=0,shade=0,lit=0;
 for(let j=0,k=0;j<mask.length;j++,k+=4){
  a.data[k]=23;a.data[k+1]=136;a.data[k+2]=102;a.data[k+3]=mask[j];
  if(mask[j]<128)continue;
  cover++;
  lum+=.27*rgba.data[k]+.59*rgba.data[k+1]+.14*rgba.data[k+2];
  if(j>w*h*.68){shade+=rgba.data[k]-rgba.data[k+2];lit++}
 }
 if(cover<w*h*.015){
  layer.fillStyle='#178866';layer.fillRect(0,0,w,h)
 }else layer.putImageData(a,0,0);
 return {room:3,photo:source,photoMask:layer.canvas.toDataURL('image/png'),quad,exclusions:[],
  confidence:cover<w*h*.035?0:confidence,vision:{cover:cover/(w*h),light:lum/Math.max(1,cover),warmth:shade/Math.max(1,lit)}}
}
async function swatchTone(src){
 const img=await readImage(src),ctx=buffer(10,10);
 ctx.drawImage(img,0,0,10,10);const d=ctx.getImageData(0,0,10,10).data;
 let light=0,warmth=0,chroma=0;
 for(let i=0;i<d.length;i+=4){
  light+=.27*d[i]+.59*d[i+1]+.14*d[i+2];
  warmth+=d[i]-d[i+2];chroma+=Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2])
 }
 return {light:light/100,warmth:warmth/100,chroma:chroma/100}
}
async function palette(entries,pictures,chosen,variant=0){
 if(!entries.length)throw Error('empty');
 const fixed=entries.find(p=>p.key===chosen);
 const details=pictures.map(p=>p.vision||{cover:.42,light:165,warmth:18});
 const brightness=details.reduce((v,d)=>v+d.light/details.length,0);
 const target=clamp(229-.32*brightness,145,205);
 const warmth=clamp(details.reduce((v,d)=>v+d.warmth/details.length,0),5,48);
 const pool=[];
 // Sample the selected material, or a bounded selection of the user's catalog.
 const choices=fixed?[fixed]:entries.length<=12?entries:Array.from({length:12},(_,i)=>entries[(Math.floor(i*entries.length/12)+variant)%entries.length]);
 for(const e of choices){
  try{const tone=await swatchTone(e.src);pool.push({...e,...tone})}catch{}
 }
 if(!pool.length)throw Error('panel');
 pool.sort((a,b)=>Math.abs(a.light-target)+.4*Math.abs(a.warmth-warmth)+.17*a.chroma-
   Math.abs(b.light-target)-.4*Math.abs(b.warmth-warmth)-.17*b.chroma);
 const main=pool[variant%pool.length];
 const accents=pool.filter(e=>e.key!==main.key).sort((a,b)=>Math.abs(Math.abs(a.light-main.light)-65)+.52*Math.abs(a.warmth-main.warmth)-
   Math.abs(Math.abs(b.light-main.light)-65)-.52*Math.abs(b.warmth-main.warmth));
 const feature=details.map((v,i)=>({i,score:v.cover+.0006*v.light})).sort((a,b)=>b.score-a.score)[0].i;
 const accentsOn=!fixed&&variant%3!==1&&accents.length>0;
 return pictures.map((p,i)=>{
  const e=i===feature&&accentsOn?accents[0]:main;
  const style=fixed||i!==feature?0:pool.length===1?[0,2,1][variant%3]:variant%3===2?2:0;
  return {key:e.key,style}
 })
}
function assignAuto(picks){
 const manual=wallSpecs().filter(d=>d.manual);
 s.walls.forEach((w,i)=>{
  const {key,style}=picks[i];const ix=findMaterial(key),item=s.custom[ix-6],rate=manual.find(d=>d.key===key)||s.prices[ix]||item;
  if(materialKey(ix)!==key)throw Error('panel missing');
  w.design={key,name:names()[ix],style,dir:'v',pw:item?.pw||1.22,ph:item?.ph||3,
   unit:rate?.unit||'piece',price:rate?.price??'',manual:!!rate?.manual}
 });
 s.allWalls=picks.every(p=>p.key===picks[0].key&&p.style===picks[0].style);
 restoreWall(wall);dirty=true
}
function usePhotos(pictures,picks,additions,examples){
 if(!s.four)activateRoom();
 // Material imports in this flow always stay in the private local catalog.
 for(const addition of additions){
  const t={uid:'private-'+Date.now().toString(36)+'-'+s.custom.length+'-'+Math.random().toString(36).slice(2,8),src:addition.src,name:addition.name,price:'',unit:'piece',pw:1.22,ph:3};
  s.prices[s.custom.length+6]={price:'',unit:'piece'};s.custom.push(t);catalog.push(clone(t));
  for(const p of picks)if(p.key===addition.key)p.key='p:'+t.uid
 }
 if(additions.length)storeCatalog();
 s.autoPhotos=true;s.fourView='photo';s.autoVariant=0;s.demoPhotos=examples;
 s.walls.forEach((w,i)=>w.picture=pictures[i]);wall=0;s.activeSide=0;
 assignAuto(picks);comparison(false);walkSet=null;wallCache.clear();planeCache.clear();
 if(typeof Studio!=='undefined'&&Studio.active())Studio.takePhotos(pictures,picks);
 expand(false);paintAll();window.scrollTo(0,0)
}
function batchPicture16(d,p,img,index){
 const traced=!!p.trace?.planes?.length;
 if(d.cleanup&&!p.cleanOriginal&&!p.trace?.cleaned){
  let shape=p.trace;
  if(!traced){
   const cv=imageAt(img,700),slots=d.slots||d.sides.map((_,i)=>i);
   shape=traceDetect(cv.getContext('2d').getImageData(0,0,cv.width,cv.height),slots,index);
   if(!shape?.planes?.length||!shape.planes.every(q=>slots.includes(q.slot)&&traceSimple(q.points)))shape=null;
   else shape.autoOutline=true
  }
  const result=shape&&cleanPhoto16(img,shape);
  if(result){
   const photo=result.canvas.toDataURL('image/jpeg',.95);
   // Rebuild the wall mask after removing the objects. A stale mask would
   // leave their silhouettes visible under the new panel finish.
   const fresh=detectPicture(result.canvas,photo);
   fresh.cleanOriginal=p.photo;
   if(traced||typeof Studio!=='undefined'&&Studio.active()){
    fresh.trace=result.trace;
    fresh.cleanCuts=result.removed.map(i=>shape.holes[i]);
    fresh.cleanMask=cleanSelection16(result.mask,img.width,img.height).canvas.toDataURL('image/png')
   }
   return fresh
  }
 }
 return traced||p.photoMask&&p.quad?.length===4?p:detectPicture(img,p.photo)
}
async function makePhotoDesign(){
 const d=photoDraft;if(!d||d.busy||!d.sides.every(Boolean))return;
 const entries=d.examples?demoList():d.additions.concat(materialList());
 if(!entries.length)return;
 const pics=[];
 try{
  for(const p of d.sides){
   if(d!==photoDraft)return;
   processing(d,(pics.length+1)+'-дийўал анықланып атыр',pics.length+1,d.sides.length+1);
   await photoWait();
   const img=await readImage(p.photo);
   if(d!==photoDraft)return;
   pics.push(batchPicture16(d,p,img,pics.length))
  }
  if(d!==photoDraft)return;
  processing(d,'Панельлер таңланып атыр',d.sides.length+1,d.sides.length+1);
  const picks=await palette(entries,pics,d.panel);
  if(d!==photoDraft)return;
  for(const pick of picks){
   if(!d.additions.some(p=>p.key===pick.key)&&materialKey(findMaterial(pick.key))!==pick.key)throw Error('panel missing')
  }
  // A six-sided studio project must not replace the separate four-wall workspace.
  if(d.sides.length===6||pics.some(p=>p.trace?.planes?.length)){
   if(!Studio.active())return;
   Studio.takePhotos(pics,picks);photoDraft=null;closeDialog();
   return Studio.real(0)
  }
  usePhotos(pics,picks,d.additions,d.examples);
  photoDraft=null;closeDialog();await painting;
  if(userPhotos()&&page==='design'&&!modal.open)await openPhotoBoard()
 }catch{
  if(d===photoDraft){d.busy=false;d.msg='Фото ямаса панель ашылмады. Басқа сүўретти таңлап көриң.';photoForm()}
  else toast('Сүўретти ашыў мүмкин болмады.')
 }
}

function photoSeriesControls(){
 const active=userPhotos(),row=$('#cameraTools');
 row.hidden=!active;
 $('#designPhotos').setAttribute('aria-pressed',String(active));
 if(!active)return;
 row.innerHTML=`<div class="autoLine"><button class="link" data-act="photoBoard">${icon('grid')}4 көринис</button>
 <button class="link" data-act="photoRestyle">${icon('auto')}Басқа вариант</button>
 <button class="link" data-act="editPhoto">${icon('edit')}Дүзетиў</button></div>
 <div class="autoNote">${s.confidence<.5?'Дийўалдың шегин тексериң. ':''}Смета ушын бөлме өлшемлерин, есик ҳәм терезелерди өзиңиз киритиң.</div>`
}
async function paintedSide(picture,spec,index,size){
 const tile=findMaterial(spec.key);
 const [base,finish,alpha]=await Promise.all([readImage(picture.photo),readImage(texture(tile)),picture.photoMask?readImage(picture.photoMask):null]);
 const canvas=buffer(1,1).canvas, scaled=imageAt(base,size);
 paint(scaled,finish,{...spec,...picture,walls:s.walls,tile,room:3},canvas,index,alpha,await legacyFixtureImages([s.walls[index]]));
 return canvas
}
async function allPhotoViews(size=1050){
 const views=[],pics=photoSet(),specs=wallSpecs();
 for(let i=0;i<4;i++){
  const cooked=await paintedSide(pics[i],specs[i],i,size);
  views.push(cooked.toDataURL('image/jpeg',.93))
 }
 return views
}
function photoBoardHtml(){
 const b=boardData;if(!b)return;
 const pictures=b.before?photoSet().map(p=>p.cleanOriginal||p.photo):b.images;
 const uncertain=photoSet().map((p,i)=>p.confidence<.5?i+1:0).filter(Boolean);
 const source=b.example?'Үлги панельлер':'Каталогтағы панельлер';
 dialog('4 фото · '+(b.before?'Алдын':'Дизайн'),`<div id="photoProof">
 <div class="row"><span class="sourceName">${source}</span>
 <div class="seg"><button data-act="photoBefore" aria-pressed="${b.before}">Алдын</button><button data-act="photoAfter" aria-pressed="${!b.before}">Кейин</button></div></div>
 <div class="quadPreview">${wallSpecs().map((v,i)=>`<button data-act="photoFocus" data-index="${i}">
 <img alt="${i+1}-дийўал" src="${pictures[i]}"><span>${i+1}-дийўал · ${esc(v.name)}</span></button>`).join('')}</div>
 <p class="autoNote">${uncertain.length?uncertain.join(', ')+'-дийўал шегин тексериң. ':''}Сүўретти басып, панельди өзгертиң ямаса «Дүзетиў» арқалы шегин туўрылаң.</p></div>`,
 btn('photoRestyle','Басқа вариант','auto','soft')+btn('photoDownload','4 фотоны сақлаў','download'),true)
}
async function openPhotoBoard(){
 if(!userPhotos())return;
 const ticket=++setRender;
 dialog('4 фото · Дизайн','<div id="photoBusy" role="status">Дизайн таярланып атыр…</div>',btn('close','Бийкарлаў','','soft'),true);
 try{
  const views=await allPhotoViews(1280);
  if(!modal.open||!$('#photoBusy')||ticket!==setRender||!userPhotos())return;
  boardData={images:views,before:false,example:wallSpecs().every(v=>v.key.startsWith('b:'))};
  photoBoardHtml()
 }catch{
  if(ticket===setRender&&$('#photoBusy')){closeDialog();toast('Сүўрет жүкленбеди. Қайта көриң.')}
 }
}
async function savePhotoBoard(){
 const b=boardData;if(!b)return;
 const subjects=wallSpecs(),sources=b.before?photoSet().map(p=>p.cleanOriginal||p.photo):b.images;
 const imgs=await Promise.all(sources.map(readImage));
 if(b!==boardData)return;
 const portrait=imgs.filter(im=>im.width<im.height).length>1;
 const width=portrait?910:1210,height=portrait?1160:825,gap=28,start=112;
 const w=width*2+3*gap,h=start+2*(height+84),ctx=buffer(w,h);
 ctx.fillStyle='#f4f5f1';ctx.fillRect(0,0,w,h);
 ctx.fillStyle='#145941';ctx.font='bold 42px Inter, Arial, sans-serif';
 ctx.fillText('Bambuk Studio   /   '+(b.before?'Алдын':'4 дийўал'),gap,72);
 for(const [i,img] of imgs.entries()){
  const x=gap+i%2*(width+gap),y=start+Math.floor(i/2)*(height+84);
  const k=Math.min(width/img.width,height/img.height);
  ctx.fillStyle='#e2e5de';ctx.fillRect(x,y,width,height);
  ctx.drawImage(img,x+(width-img.width*k)*.5,y+(height-img.height*k)*.5,img.width*k,img.height*k);
  ctx.fillStyle='#203e32';ctx.font='bold 30px Inter, Arial, sans-serif';
  ctx.fillText((i+1)+'-дийўал'+(b.before?'':' · '+subjects[i].name),x,y+height+48,width-6)
 }
 triggerDownload(ctx.canvas.toDataURL('image/jpeg',.95),b.before?'Bambuk-Before.jpg':'Bambuk-Design.jpg')
}
async function autoVariant(){
 if(!userPhotos())return;
 const entries=materialList();
 const source=entries.length?entries:demoList();
 const n=(s.autoVariant||0)+1;
 const batch=++setRender;
 dialog('Автодизайн','<div id="styleBusy" role="status">Панельлер таңланып атыр…</div>',btn('close','Бийкарлаў','','soft'));
 try{
  const picks=await palette(source,photoSet(),'auto',n);
  if(!modal.open||!$('#styleBusy')||batch!==setRender)return;
  s.autoVariant=n;s.demoPhotos=!entries.length;
  markCurrent();assignAuto(picks);comparison(false);paintAll();
  if(typeof Studio!=='undefined'&&Studio.active())Studio.takePhotos(photoSet(),picks);
  await openPhotoBoard()
 }catch{if($('#styleBusy')){closeDialog();toast('Панель ашылмады. Каталогты тексериң.')}}
}
async function photoAction(a,i){
 const d=photoDraft;
 if(a==='photos')return beginPhotos();
 if(a==='photoBoard')return openPhotoBoard();
 if(a==='photoRestyle')return autoVariant();
 if(a==='photoFocus'&&boardData){closeDialog();if(typeof Studio!=='undefined'&&Studio.active())return Studio.real(i);goWall(i);return}
 if(a==='photoDownload'&&boardData){try{await savePhotoBoard()}catch{toast('Фото сақланбады. Қайта көриң.')}return}
 if((a==='photoBefore'||a==='photoAfter')&&boardData){boardData.before=a==='photoBefore';photoBoardHtml();return}
 if(!d||d.busy)return;
 if(a==='batchGallery'){uploadSide=-1;$('#fourFiles').click()}
 if(a==='batchSide'){uploadSide=i;$('#singleFile').click()}
 if(a==='batchProduct')$('#batchProductFile').click();
 if(a==='batchExamples'){d.examples=!d.examples;d.panel='auto';refreshPhotoCatalog()}
 if(a==='batchRemove'){d.sides[i]=null;d.msg='';photoForm()}
 if(a==='batchSwap'){[d.sides[i],d.sides[i+1]]=[d.sides[i+1],d.sides[i]];photoForm()}
 if(a==='batchChoose'){
  const entries=d.examples?demoList():d.additions.concat(materialList());
  d.panel=entries[i]?.key||'auto';
  const strip=$('.batchFinishes'),pos=strip?.scrollLeft||0;
  refreshPhotoCatalog();
  if($('.batchFinishes'))$('.batchFinishes').scrollLeft=pos
 }
 if(a==='applyAuto')await makePhotoDesign()
}
