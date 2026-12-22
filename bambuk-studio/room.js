// Each wall retains its finish and optional reference photo when the view changes.
const materialKey=i=>i<6?'b:'+i:'p:'+s.custom[i-6].uid;
function findMaterial(k){
 if(k.startsWith('b:'))return Number(k.slice(2));
 const n=s.custom.findIndex(t=>t.uid===k.slice(2));
 return n<0?1:n+6
}
function currentDesign(){
 const {style,dir,pw,ph,price,unit}=s;
 return {key:materialKey(s.tile),name:tileName(),style,dir,pw,ph,price,unit,manual:manualPrice}
}
function wallSpecs(){return s.walls.map((w,i)=>i===wall||!w.design?currentDesign():w.design)}
function recordDesign(rate=false){
 if(!s.four)return;
 const d=currentDesign();
 for(const [i,w] of s.walls.entries()){
  if(i===wall||s.allWalls||!w.design)w.design={...d};
  else if(rate&&w.design.key===d.key)Object.assign(w.design,{price:d.price,unit:d.unit,manual:d.manual})
 }
}
function reconcileRoom(force=false){
 if(!s.four)return;
 for(const w of s.walls){
  const d=w.design;if(!d)continue;
  const i=findMaterial(d.key),key=materialKey(i);
  const item=s.custom[i-6];
  if(d.key!==key||(item?.inShop&&(force&&key===materialKey(s.tile)||!d.manual&&!s.id))){
   const p=s.prices[i];Object.assign(d,{key,price:p?.price??'',unit:p?.unit||'piece',manual:false})
  }
  d.name=names()[i]
 }
 recordDesign();
}
function pictureNow(){
 const {room,photo,quad,exclusions,photoMask,confidence,vision}=s;
 const picture={room,photo,quad,exclusions,photoMask,confidence,vision};
 const saved=s.walls[wall]?.picture;
 if(saved?.cleanOriginal&&saved.photo===photo)picture.cleanOriginal=saved.cleanOriginal;
 return picture
}
function markCurrent(){
 if(!s.four)return;
 recordDesign();s.activeSide=wall;
 s.walls[wall].picture=pictureNow()
}
function restoreWall(i){
 wall=i;
 const w=s.walls[i],d=w.design;
 if(d){
  const ix=findMaterial(d.key);
  s.tile=ix;
  for(const k of ['style','dir','pw','ph','price','unit'])s[k]=d[k];
  manualPrice=!!d.manual;
  currentCollection=selectedProduct()?.inShop?'shop':'examples';
 }
 Object.assign(s,{photoMask:null,confidence:null,vision:null,cleanOriginal:null},w.picture||{room:0,photo:'',quad:[],exclusions:[]})
}
function activateRoom(){
 const base=s.walls,first=base[0];
 s.freePlan={walls:base,picture:pictureNow(),design:currentDesign(),idx:wall};
 if(s.roomPlan){
  const prev=s.roomPlan;delete s.roomPlan;
  Object.assign(s,prev)
 }else{
  s.walls=[first.w,base[1]?.w??4,first.w,base[1]?.w??4].map((w,i)=>({
   w,h:first.h,openings:clone(base[i]?.openings||[]),design:currentDesign(),
   picture:i===0?pictureNow():null
  }));
  s.activeSide=0;s.allWalls=true
 }
 s.four=true;s.fourView='walk';restoreWall(s.activeSide||0);reconcileRoom()
}
function roomMode(on){
 if(on===!!s.four)return;
 if(on)activateRoom();
 else{
  markCurrent();
  s.roomPlan={walls:s.walls,activeSide:wall,allWalls:s.allWalls};
  const base=s.freePlan;delete s.freePlan;
  s.four=false;s.walls=base.walls;wall=base.idx;
  s.walls[wall].picture=base.picture;s.walls[wall].design=base.design;
  restoreWall(wall);delete s.walls[wall].picture;delete s.walls[wall].design;
 }
 roomYaw=wall*turn+(on ? .16 : 0);roomPitch=-.035;walkSet=null;
 dirty=true;comparison(false);paintAll();
}
function goWall(i,keepAngle=false){
 if(!s.four||i<0||i>3)return;
 markCurrent();restoreWall(i);s.activeSide=i;
 if(!keepAngle){roomYaw=i*turn;roomPitch=-.048}
 comparison(false);renderRoom();renderTiles();renderCalc();draw()
}
function applyScope(all){
 if(all===s.allWalls)return;
 s.allWalls=all;recordDesign();dirty=true;renderCalc();draw()
}
function roomFields(){
 return `<h2>${icon('ruler')}Бөлме өлшемлери</h2>
 <div class="dimensions">${field('Узынлығы','length',s.walls[0].w,'м')}${field('Ени','depth',s.walls[1].w,'м')}${field('Бийиклиги','roomHeight',s.walls[0].h,'м')}</div>
 <div class="sides" aria-label="Дийўалды таңлаў">${s.walls.map((w,i)=>`<button data-act="side" data-index="${i}" aria-pressed="${wall===i}">${i+1}-дийўал</button>`).join('')}</div>`
}
function setDimension(k,v){
 s.walls.forEach((w,i)=>{
  if(k==='roomHeight')w.h=v;
  else if(i%2===(k==='length'?0:1))w.w=v
 })
}
function viewControls(){
 interiorControls();photoSeriesControls();walkControls();
 const on=!!s.four,pano=panoramaMode();
 $('#scene').classList.toggle('panorama',pano);
 $('#modeOne').setAttribute('aria-pressed',String(!on));$('#modeFour').setAttribute('aria-pressed',String(on));
 $('#wallStrip').hidden=$('#scope').hidden=$('#toggleWalk').hidden=!on;
 $('#turnHint').hidden=!pano;
  $('[data-act=room]').hidden=pano||userPhotos();
 $('[data-act=upload] span').textContent=userPhotos()?'Фотоны алмастырыў':'Өз бөлмем';
 $('#scene').classList.toggle('realPhotos',userPhotos());
 $('[data-act=editPhoto]').hidden=pano||s.room!==3||userPhotos();
 if(!on)return;
 $('#toggleWalk').innerHTML=pano?icon('camera')+'Фото':icon('grid')+'360°';
 $('#turnHint').textContent='Затты басып алың. Сүйреп бурың.';
 $('#wallStrip').innerHTML=wallSpecs().map((d,i)=>`<button data-act="side" data-index="${i}" aria-pressed="${wall===i}" title="${esc(d.name)}">
 <span class="miniFinish swatch"><img src="${esc(userPhotos()?photoSet()[i].photo:texture(findMaterial(d.key)))}" alt=""></span>
 <span><b>${i+1}-дийўал</b><small>${dec(s.walls[i].w)} × ${dec(s.walls[i].h)} м</small></span></button>`).join('');
 $('#scope').innerHTML=`<span>Панельди қолланыў</span><div class="seg"><button data-act="allSides" aria-pressed="${s.allWalls}">Бәрине</button><button data-act="oneSide" aria-pressed="${!s.allWalls}">Тек ${wall+1}-дийўалға</button></div>`
}
function roomBill(r){
 return `<h3>${userPhotos()?'Өз бөлмем':arrangementNames[roomConfig().type]} · 4 дийўал</h3><div class="muted">${dec(s.walls[0].w)} × ${dec(s.walls[1].w)} м · Бийиклиги ${dec(s.walls[0].h)} м</div>
 ${r.groups.map(g=>{
  const d=g.spec;
  return `<div class="materialLine"><b>${esc(d.name)} · ${styles[d.style]}</b><small>${g.indices.map(i=>i+1).join(', ')}-дийўал · ${dec(d.pw*100)} × ${dec(d.ph*100)} см · ${d.dir==='v'?'Тик':'Көлденең'}</small>
  <span>${dec(g.count)} дана${g.complete&&g.count?' · '+money(d.price)+' / '+(d.unit==='area'?'м²':'дана')+' · '+money(g.material):g.count?' · Баҳа киритилмеген':''}</span></div>`
 }).join('')}`
}
async function elevations(){
 try{
  if(userPhotos())return await allPhotoViews(850);
  const planes=panoramaMode()&&ready?walkSet:await roomPlanes();
  return planes.decor.furnished?fourPictures(planes,880):planes.walls.map(w=>w.canvas.toDataURL('image/jpeg',.82))
 }catch{return []}
}
function sideDrawing(i,imgs){
 const d=wallSpecs()[i];
 return `<small>${esc(d.name)} · ${styles[d.style]} · ${d.dir==='v'?'Тик':'Көлденең'}</small>
 ${imgs[i]?`<img alt="${i+1}-дийўал" class="elevation" src="${imgs[i]}">`:''}${wallDiagram({...s,...d},i)}`
}

// Keep the current project open while the browser handles installation.
let installOffer=null,studioInstalled=false;
const studioDisplay=window.matchMedia?.('(display-mode: standalone)');
function syncInstallButtons(){
 const hide=!!(studioInstalled||studioDisplay?.matches||window.navigator?.standalone);
 for(const button of $$('#installApp, .stInstall'))button.hidden=hide;
 const late=$('#launchNow');if(late)late.hidden=hide||!installOffer;
}
function showInstallHelp(){
 const ua=window.navigator?.userAgent||'';
 const ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&window.navigator.maxTouchPoints>1);
 const android=/Android/.test(ua),embedded=window.self!==window.top;
 const desktop=!ios&&!android;
 const lead=ios?'Safari браузеринде ашың.':desktop?'Бөлек терезеде ашыў ушын Chrome менюсин ашың.':'Chrome менюсин ашың.';
 const steps=ios?['Поделиться','На экран «Домой»','Добавить']:android?['⋮','Установить и создать ярлык','Установить']:['⋮','Транслировать, сохранить, поделиться','Установить страницу как приложение'];
 const launch='<a href="./?studio=1" target="_blank" rel="noopener" class="launchLink" draggable="true"><img src="icon-192.png" width="40" height="40" alt="" draggable="false">Bambuk Studio</a>';
 dialog('Экранға қосыў',`<div class="launchHelp">
  ${desktop?'<p>Жумыс столына силтеме қосыў ушын төмендеги белгини экранның бос жерине сүйреп апарың.</p>'+launch:''}
  ${embedded?'<a class="launchOutside" href="./?studio=1" target="_blank" rel="noopener">Программаны браузерде ашыў</a>':''}
  <p>${lead}</p><div class="launchSteps">${steps.map(label=>'<span>'+label+'</span>').join(icon('down'))}</div>
  <button type="button" class="btn green" id="launchNow" hidden>${icon('download')}Программаны орнатыў</button>
 </div>`);
 $('#launchNow').onclick=installStudio;syncInstallButtons()
}
async function installStudio(){
 if(!installOffer)return showInstallHelp();
 const offer=installOffer;installOffer=null;
 if(modal.open&&$('#launchNow'))closeDialog();
 try{
  await offer.prompt();
  if((await offer.userChoice)?.outcome==='accepted')studioInstalled=true;
 }catch{showInstallHelp()}
 syncInstallButtons()
}
if(typeof window.addEventListener==='function'){
 window.addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();studioInstalled=false;installOffer=e;syncInstallButtons()
 });
 window.addEventListener('appinstalled',()=>{
  studioInstalled=true;installOffer=null;
  if(modal.open&&$('#launchNow'))closeDialog();
  syncInstallButtons()
 });
 studioDisplay?.addEventListener?.('change',syncInstallButtons);
 $('#installApp').onclick=installStudio;syncInstallButtons()
}
