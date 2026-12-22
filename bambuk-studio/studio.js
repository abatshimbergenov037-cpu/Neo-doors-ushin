// Integrated room workspace. Shop materials are read by uid. Estimates and rooms stay local.
const Studio=(()=>{
 const Q=id=>document.getElementById(id), moneyNum=n=>Math.round(Number(n)*1000)/1000;
 const control=(a,label,ic='',cls='',args='')=>`<button type="button" data-st="${a}" class="${cls}" ${args}>${ic?icon(ic):''}${label}</button>`;
 const options=(items,key)=>items.map(([id,v])=>`<option value="${esc(id)}" ${String(id)===String(key)?'selected':''}>${esc(v)}</option>`).join('');
 const sel=(a,items,key,other='')=>`<label class="stSel"><select data-sel="${a}" ${other}>${options(items,key)}</select>${icon('down')}</label>`;
 const inp=(text,id,v,unit='',other='')=>`<label class="stField"><span>${esc(text)}</span><span><input data-in="${id}" inputmode="decimal" autocomplete="off" maxlength="13" value="${esc(v)}" ${other}>${unit?`<em>${unit}</em>`:''}</span></label>`;
 const tx=(label,id,v,extra='')=>`<label class="stField">${label}<span><input data-text="${id}" value="${esc(v)}" maxlength="100" ${extra}></span></label>`;
 const unitLabel=(v)=>v==='area'?'м²':'дана';
 const round=moneyNum;
 const keys=['white','flower','black','green','onyx','gold','oak','nut','dark','stone','cement','oakR','nutR','darkR'];
 const labels=['Ақ мрамор','Травертин','Қара мрамор','Жасыл мрамор','Оникс','Алтын айна','Ақ емен','Жаңғақ','Қара емен','Табийғый емен','Бетон','Рейка, емен','Рейка, жаңғақ','Рейка, қара'];
 const srcs=['tx3','tx4','lux0','lux1','lux2','lux3','tx0','tx2','tx2','tx1','tx5','tx0','tx2','tx2'];
 const codes=['BM-101','BM-102','BM-103','BM-104','BM-105','BM-106','BW-201','BW-202','BW-203','BW-204','BW-205','RK-702','RK-703','RK-704'];
 const colors=['#ebe8e2','#ead9bf','#17171b','#12443a','#c89d61','#c49455','#c9a276','#714633','#39291e','#bc8756','#51443d','#b49367','#734c33','#443121'];
 const presets=[
  ['Қара люкс',['darkR','black','gold','black','darkR'],[.23,.25,.04,.25,.23],'#b48b45','white'],
  ['Ақ минимал',['white','flower','white'],[.32,.36,.32],'#d3cabe','white'],
  ['Табийғый ағаш',['oakR','nut','oakR'],[.265,.47,.265],'#2e241c','oak'],
  ['Жасыл мрамор',['oakR','green','oakR'],[.26,.48,.26],'#b5904e','oak'],
  ['Оникс ҳәм жаңғақ',['nut','onyx','nut'],[.25,.5,.25],'#463025','stone'],
  ['Айна ҳәм мрамор',['black','gold','black'],[.34,.32,.34],'#c59a51','white']
 ];
 const paints=['#f1ede4','#e6d7c3','#c8c8bb','#9caaa1','#727774','#363636'];
 const trims=[['#2e241c','Қара'],['#bc9459','Алтын'],['#b1b5b7','Гүмис'],['#f1efeb','Ақ']];
 const rooms=['Мийманхана','Жатын бөлме','Кабинет','Бос бөлме'];
 const floors=['Емен','Сұр','Ашық','Жаңғақ'];
 const pricing=()=>({profileLength:2.8,joinPrice:45000,edgePrice:40000,cornerPrice:45000,gluePrice:'',glueCoverage:3,includeGlue:true,includeProfiles:true,...safeLoad('studioRates')});
 function makeRoom(n=1,demo=false){
  const width=demo?5.2:5;
  const walls=[width,4,width,4].map(w=>({w,h:2.8,openings:[],height:'',bands:[{key:'oak',w}]}));
  if(demo){
   walls[0].bands=[{key:'oakR',w:1.38},{key:'nut',w:2.44},{key:'oakR',w:1.38}];
   walls[1].openings=[{kind:'window',w:1.5,h:1.4,x:1.25,y:.82}];
   walls[3].openings=[{kind:'door',w:.9,h:2.1,x:.35,y:0}]
  }
  const decor=interiorLayout(demo?1:0);
  if(demo){decor.sides[1]={item:'none',tree:false,art:false,position:1};decor.sides[2]={item:'olive',position:0};decor.sides[3]={item:'none',position:1}}
  return {name:n+'-бөлме',walls,profile:trims[0][0],floor:0,paint:paints[0],interior:decor,photos:[null,null,null,null],preset:demo?2:-1}
 }
 function freshStudio(demo=false){
  return {id:null,name:'',client:{name:'',phone:'',address:''},rooms:[makeRoom(1,demo)],current:0,settings:{...pricing(),discount:0,reserve:0,extra:0,labor:0,delivery:0},rates:safeLoad('studioPrices')||{},stock:[]}
 }
 let p,active=0,part=-1,view='inside',viewYaw=.46,viewPitch=-.04,tab=1,root,live=false,changed=false,materials=[],byKey=new Map(),art=new Map(),model=null,revision=0,paintToken=0,drag=null,frame=0,shots=[],lastJob=Promise.resolve();
 const room=()=>p.rooms[p.current],used=()=>room().walls[active],keyAt=()=>used().bands[Math.max(0,part)]?.key;
 const numberInput=el=>num(el.value.replace(/\s/g,''));

 function catalogList(){
  const local=s.custom.map(t=>({key:'p:'+t.uid,kind:'panel',name:t.name,code:t.inShop?'Магазин':'Өз панелим',unit:t.unit||'piece',pw:1.22,ph:3,price:t.price,src:t.src,inShop:!!t.inShop,color:'#bc9e78'}));
  for(const t of p.stock||[])if(!local.some(m=>m.key===t.key))local.push(t);
  return local.concat(keys.map((key,i)=>{
   const rail=i>10;
   return {key,kind:rail?'rail':'panel',unit:'piece',pw:rail?.16:1.22,ph:rail?2.90:3,price:rail?95000:350000,color:colors[i],name:labels[i],code:codes[i],src:srcs[i]+'.webp',example:true}
  })).concat(Tayhu.panels).map(m=>({...m,...(m.inShop?{}:p.rates[m.key])}))
 }
 function mat(k){return byKey.get(k)||{key:k,name:'Панель табылмады',code:'',kind:'panel',color:'#ddd',price:'',unit:'piece',pw:1.22,ph:3}}
 function bindMaterials(){
  materials=catalogList();byKey=new Map(materials.map(m=>[m.key,m]));
 }
 function modelWalls(r,resolve=mat){
  return r.walls.map(w=>({w:w.w,h:w.h,openings:w.openings.map(openingView),...(w.graphic&&!w.graphic.stock?{graphic:{id:w.graphic.id,mode:w.graphic.mode,aligned:!!w.graphic.scan}}:{}),bands:w.bands.map(b=>{
   const {key,name,pw,ph,price,unit,kind,color,code}=resolve(b.key);
   return {key,name,pw,ph,price,unit,kind,color,code,dir:'v',style:kind==='rail'?1:0,w:b.w,h:w.height||w.h}
  })}))
 }
 const faceOpts=r=>({profile:r.profile,paint:r.paint,night:r.interior.night});
 function makePreset(index,r,ix){
  const [name,materials,weights,profile]=presets[index],w=r.walls[ix].w;
  let left=w;
  return materials.map((key,j)=>{
   const size=j===weights.length-1?left:round(w*weights[j]);left=round(left-size);return {key,w:size}
  })
 }
 function pattern(index,r,target){
  r.preset=index;r.profile=presets[index][3];
  r.walls.forEach((w,i)=>{delete w.graphic;w.bands=i===target?makePreset(index,r,i):[{key:presets[index][4],w:w.w}]})
 }
 function setMaterial(key){
  const w=used();if(part<0){delete w.graphic;w.bands=[{key,w:w.w}]}else{w.bands[part].key=key;markManual(w)}
  room().preset=-1
 }
 function restoreWidth(w){
  w.bands.at(-1).w=round(w.w-w.bands.slice(0,-1).reduce((v,b)=>v+b.w,0))
 }
 function resizeTo(r,k,value){
  const wallIds=k==='length'?[0,2]:k==='depth'?[1,3]:[0,1,2,3];
  for(const ix of wallIds){
   const w=r.walls[ix],tall=k==='height';
   if(tall&&(w.height||0)>value||w.openings.some(o=>tall?o.y+o.h>value+.00001:o.x+o.w>value+.00001))return false;
   if(!tall&&w.bands.some(b=>b.w*value/w.w<.0195))return false
  }
  for(const ix of wallIds){
   const w=r.walls[ix];
   if(k==='height')w.h=value;
   else{w.bands.forEach(b=>b.w=round(b.w*value/w.w));w.w=value;restoreWidth(w)}
   reflow(w)
  }
  return true
 }
 function roomBill(r){
  const smooth=r.shape?wallGeometry(r.shape).smooth:null;
  return bandBill(modelWalls(r),{...p.settings,smooth,cutMap:true})
 }
 function calculate(){
  const all=p.rooms.map(r=>({name:r.name,bill:roomBill(r)}));
  if(all.length===1)return {all,bill:all[0].bill};
  const fail=all.find(r=>!r.bill.ok);if(fail)return {all,bill:fail.bill};
  const bill={ok:true,complete:all.every(r=>r.bill.complete),details:[],cuts:[],lines:[]},map=new Map();
  for(const k of ['net','gross','openings','panels','rails','profiles','material','labor'])bill[k]=Number(all.reduce((sum,r)=>sum+(r.bill[k]||0),0).toFixed(6));
  let wallOffset=0;
  for(let i=0;i<all.length;i++){
   const b=all[i].bill;
   bill.cuts.push(...b.cuts.map(c=>({...c,wall:c.wall+wallOffset,roomName:all[i].name})));
   wallOffset+=p.rooms[i].walls.length;
   for(const item of b.lines){
    let line=map.get(item.key);
    if(!line)map.set(item.key,{...item});
    else for(const key of ['count','net','length','amount','purchased'])if(Number.isFinite(item[key]))line[key]=Number(((line[key]||0)+item[key]).toFixed(6))
   }
  }
  bill.lines=[...map.values()];bill.delivery=+p.settings.delivery||0;bill.extra=+p.settings.extra||0;
  bill.subtotal=bill.lines.reduce((sum,t)=>sum+t.amount,0)+bill.labor+bill.delivery+bill.extra;
  bill.discount=Math.round(bill.subtotal*(+p.settings.discount||0)/100);bill.total=bill.subtotal-bill.discount;
  return {all,bill}
 }
 function apiFor(all){
  return {images:art,swatches:new Map(materials.map(m=>[m.key,m.src])),client:p.client,title:p.name||'Бамбук панель',rooms:all,change:()=>{changed=true;billUI();drawAll()},print:printStudio,save:saveBox,order:()=>openBook('estimate'),currencyNote:all.some(r=>r.bill.lines?.some(v=>mat(v.key).example&&!p.rates[v.key]))?'Үлги баҳалар · Каталогтан өзгертиң':''}
 }
 function billUI(){
  quoteUI();
  const {all,bill}=calculate(),current=all[p.current].bill;
  if(!bill.ok){Q('stCost').textContent='—';Q('stBill').innerHTML=`<div class="stNotice">${esc(errText[bill.error]||'Өлшемлер ҳәм баҳаларды тексериң.')}</div>`;return}
  studioBillUI(Q('stBill'),bill,p.settings,apiFor(all));
  const total=studioBillTotals(bill,p.settings);
  if(used().graphic&&total.lines?.some(l=>!l.custom&&l.count!==l.suggested)&&Q('dbFigures')){
   const note=document.createElement('small');note.textContent='Сметада дана саны қол менен өзгертилген.';Q('dbFigures').append(note)
  }
  Q('stCost').textContent=money(total.total)+(total.complete?'':' *');
  if(current.ok)current.details.forEach((d,i)=>{const el=Q('stArea'+i);if(el)el.textContent=area(d.net)})
 }
 function wallCard(w,i){
  const selected=i===active;
  const all=materials.map(m=>[m.key,m.name+' · '+m.code]);
  return `<section class="stWall ${selected?'focused':''}" data-card="${i}">
   <button class="stWHead" data-st="wall" data-i="${i}"><b>${i+1}-дийўал</b> <span>${dec(w.w)} × ${dec(w.h)} м</span><strong id="stArea${i}"></strong></button>
   <button class="stDiagram" data-st="wallClick" data-i="${i}" aria-label="${i+1}-дийўалды таңлаў"><canvas id="stDiagram${i}" width="740" height="420"></canvas></button>
   ${w.bands.map((b,j)=>`<div class="stBand ${selected&&j===part?'current':''}">
    <div><button class="stLabel" data-st="band" data-i="${i}" data-j="${j}">Бөлек ${j+1}</button>${sel('material',all,b.key,`data-i="${i}" data-j="${j}" aria-label="${i+1}-дийўал, ${j+1}-бөлек"`)}</div>
    ${j===w.bands.length-1?`<div class="stRemainder"><span>${j?'Қалғаны':'Ени'}</span><b>${dec(b.w)} м</b></div>`:inp('Ени, м','band',b.w,'м',`data-i="${i}" data-j="${j}"`)}
    ${w.bands.length>1?control('remove','', 'x','stRemove',`data-i="${i}" data-j="${j}" aria-label="Бөлекти өшириў"`):''}
   </div>`).join('')}
   ${inp('Панель бийиклиги','partHeight',w.height,'м',`placeholder="Төбеге шекем" data-i="${i}"`)}
   <div class="stHoleList">${w.openings.map((o,j)=>control('editHole',`${o.kind==='door'?'Есик':'Терезе'} · ${dec(o.w)} × ${dec(o.h)} м`,'edit','',`data-i="${i}" data-j="${j}"`)).join('')}</div>
   <div class="stWallOps">${control('split','Бөлекке бөлиў','vertical','',`data-i="${i}"`)}</div>
   </section>`
 }
 function shapeBox(){
  shapeEditor({room:room(),active,bill:roomBill,apply:(next,i)=>{
   next.walls.forEach(reflow);p.rooms[p.current]=next;active=i;part=-1;changed=true;model=null;
   viewYaw=shapeHeading(next,i,.35);viewPitch=-.045;view='above';
   photoCache.clear();refresh(true,true);switchTab(1)
  }})
 }
 function roomSizeUI(r){
  const edit=r.shape?'<div class="stShapeName">'+shapeIcon(r.shape.type)+'<span>'+shapeNames[r.shape.type]+'</span></div>':'';
  if(r.shape){
   const g=wallGeometry(r.shape);
   return edit+'<div class="shSummary"><span>Периметр</span><b>'+dec(g.perimeter)+' м</b><span>Бийиклиги</span><b>'+dec(r.walls[0].h)+' м</b></div>'
  }
  return edit+`<div class="stSize" data-rect>${inp('Узынлығы','length',r.walls[0].w,'м')}${inp('Ени','depth',r.walls[1].w,'м')}${inp('Бийиклиги','height',r.walls[0].h,'м')}</div>
    <small>Метрде ямаса сантиметрде киритиң · 5,2 м = 520 см</small>`
 }
 function leftUI(keep=true){
  const el=Q('stLeft'),pos=keep?el.scrollTop:0,r=room();
  const clientOpen=Q('stClient')?.open;
  el.innerHTML=`<details class="stBox" id="stClient" ${clientOpen?'open':''}><summary>${icon('edit')}Клиент ${p.client.name?'· '+esc(p.client.name):''}</summary>
   <div class="stClientFields">${tx('Аты','name',p.client.name)}${tx('Телефон','phone',p.client.phone,'inputmode="tel"')}${tx('Мәнзил','address',p.client.address)}</div></details>
   <div class="stBox stDimensions">
    <div class="stRoomTitle">${sel('rooms',p.rooms.map((r,i)=>[i,r.name]),p.current,'aria-label="Бөлмелер"')}${control('roomName','','edit','bare','aria-label="Бөлме аты"')}${control('addRoom','Бөлме','plus','link')}${p.rooms.length>1?control('dropRoom','','trash','bare','aria-label="Бөлмени өшириў"'):''}</div>
    ${roomSizeUI(r)}
   </div>${r.walls.map(wallCard).join('')}`;
  el.scrollTop=pos
 }
 let readingPhotos=false,photoRequest=0;
 function updatePhotoRow(){
  if(live&&Q('stUserPresets'))Q('stUserPresets').innerHTML=DesignPhotos.row(used().graphic?.originalId||used().graphic?.id)
 }
 function revealPhotos(tayhu=false){
  if(!live||expanded()||Q('stPalette').hidden)return;
  const panel=Q('stPalette'),row=Q('stPresets');
  const target=tayhu&&(row.querySelector('[data-st="tayhuPreset"][aria-pressed="true"]')||row.querySelector('[data-st="tayhuPreset"]'));
  row.scrollLeft=target?row.scrollLeft+target.getBoundingClientRect().left-row.getBoundingClientRect().left-4:0;
  // Keep the shortcut and paging controls visible even when a title wraps.
  panel.scrollTop=0
 }
 function pageDesigns(direction){
  const row=Q('stPresets'),left=row.getBoundingClientRect().left;
  const starts=Array.from(row.querySelectorAll(':scope > button,.stPhotoTile'),tile=>tile.getBoundingClientRect().left-left-4);
  const limit=row.clientWidth-8;
  const target=direction>0?starts.filter(x=>x>1&&x<=limit).at(-1):starts.find(x=>x>=-limit&&x< -1);
  row.scrollBy({left:target??direction*limit,behavior:'smooth'})
 }
 // Compare with the original interior again without losing custom placement.
 const emptyRooms=new WeakMap();
 async function removeObjects(){
  const r=room(),wall=used();
  await lastJob;
  if(!live||room()!==r||wall!==used()||modal.open)return;
  const walls=modelWalls(r);
  const previous=emptyRooms.get(r);
  const snapshot=previous?.after===r.interior?{...previous.before,night:r.interior.night}:null;
  const interior=clone(r.interior);
  if(interior.free)interior.free=freeList18(walls,interior,r.shape?wallGeometry(r.shape):null);
  roomEraser({
   interior,restore:snapshot,yaw:viewYaw,pitch:viewPitch,lang,
   scene:next=>studioRoom({...r,interior:next},walls),
   apply:(next,yaw,pitch)=>{
    if(!live||room()!==r)return;
    emptyRooms.set(r,{before:snapshot||interior,after:next});
    r.interior=next;view='inside';viewYaw=yaw;viewPitch=pitch;
    photoCache.clear();changeDesign()
   },
   hasDesign:!!wall.graphic,editPhoto:cleanDesign,
   upload:(src,name)=>editDesignObjects(src,lang,async clean=>{
    if(!live||used()!==wall)return;
    try{
     const result=await DesignPhotos.add(clean,name.replace(/\.[^.]+$/,''));
     if(!live||used()!==wall)return;
     await scanPhoto(result.graphic);
     if(!result.saved)toast('Орын жетпеди. Дизайн тек ашық бетте қалады.')
    }catch{toast('Сүўрет ашылмады. Қайта жүклең.')}
   },{download:true,add:true})
  })
 }
 function markManual(w){
  if(w.graphic)w.graphic={...w.graphic,manual:true}
 }
 function reflow(w){
  if(w.graphic?.scan&&!w.graphic.manual)w.bands=DesignBill.layout(w,w.graphic)
 }
 function quoteControls(w){
  const g=w.graphic,hasOwn=materials.some(m=>!m.example);
  const label=g.manual?'Панель есабы':g.scan?'Болжамлы есап':'Таңланған панельлер';
  return `<section class="dbQuote" id="stDesignQuote">
   <div class="dbHead"><div><b>${label}</b><span>${active+1}-дийўал · ${dec(w.w)} × ${dec(w.height||w.h)} м</span></div>
    ${control('reviewBands','Дүзетиў','edit')}${control('photoClean','Сүўреттен өшириў','trash')}</div>
   <div id="dbFigures" aria-live="polite"></div>
   <div class="dbActions">${control('photoStock',g.stock?'Сүўретти көриў':'Панельлерди көриў',g.stock?'image':'panel')}
    ${control('photoMeasure','Өлшемлер','ruler')}${control('scanAgain','Қайта есаплаў','auto')}
    ${hasOwn?control('scanMine','Тек өз панельлерим','folder','',`aria-pressed="${!!g.scan?.own}"`):''}</div>
   <small>${g.scan&&!g.manual?'Панель түрин ҳәм бөлеклердиң енин тексериң.':''}</small>
  </section>`
 }
 function quoteUI(){
  const host=Q('dbFigures'),w=used();
  if(!host||!w.graphic)return;
  const bill=DesignBill.count(modelWalls({walls:[w]})[0],p.settings.reserve);
  host.innerHTML=DesignBill.lines(bill,mat)+
   (bill.ok&&bill.lines.some(l=>mat(l.key).example)?'<small class="dbExample">Үлги панельлер бар. Каталогтан тексериң.</small>':'')+
   (+p.settings.reserve?'<small>Запас · '+dec(p.settings.reserve)+'%</small>':'')
 }
 function showQuote(){
  const panel=Q('stPalette'),quote=Q('stDesignQuote');
  if(panel&&!panel.hidden&&quote&&!expanded())panel.scrollTop+=quote.getBoundingClientRect().top-panel.getBoundingClientRect().top-5
 }
 function showDesign(){
  // Reveal the chosen wall, even when the selection began in plan view.
  view='inside';viewYaw=shapeHeading(room(),active,.04);viewPitch=-.045;
  setPalette(false);switchTab(1);
  Q('stPaletteSwitch').focus({preventScroll:true})
 }
 function applyPhoto(graphic,bands,selected=false){
  const wall=used();
  if(bands)wall.bands=bands;
  if(graphic)wall.graphic=graphic;else delete wall.graphic;
  room().preset=-1;part=-1;changed=true;
  if(view==='above')view='inside';
  viewYaw=shapeHeading(room(),active,.08);viewPitch=-.045;
  if(selected)showDesign();
  photoCache.clear();refresh(false,true);
  if(graphic)showQuote();else revealPhotos()
 }
 async function matchPhoto(graphic,wall,own=false){
  const scan=await DesignBill.analyse(graphic.src,materials,own);
  const next={...graphic,scan,under:wall.graphic?.under||clone(wall.bands),manual:false,stock:false};
  return {graphic:next,bands:DesignBill.layout(wall,next)}
 }
 async function scanPhoto(graphic,own=false,selected=false){
  const wall=used(),request=++photoRequest,before=wall.graphic,bands=wall.bands;
  const original=JSON.stringify(bands);
  const valid=()=>live&&request===photoRequest&&wall===used()&&before===wall.graphic&&original===JSON.stringify(wall.bands);
  toast('Панельлер салыстырылып атыр…');
  try{
   const next=await matchPhoto(graphic,wall,own);
   if(!valid())return;
   applyPhoto(next.graphic,next.bands,selected);
   Q('toast').hidden=true
  }catch(e){
   if(!valid())return;
   if(before!==graphic)applyPhoto({...graphic,manual:true,scan:null},bands,selected);
   toast('Панель анықланбады. Каталогтан қол менен таңлаң.')
  }
 }
 function reviewPhoto(){
  const wall=used(),g=wall.graphic;
  return reviewDesignBands({wall,materials,mat,reserve:p.settings.reserve,
   model:bands=>modelWalls({walls:[{...wall,bands}]})[0],
   apply:bands=>{if(live&&wall===used()&&wall.graphic===g)applyPhoto({...g,manual:true,stock:true},bands)}
  })
 }
 function cleanDesign(){
  const w=used(),g=w.graphic;
  return editDesignObjects(g.src,lang,async src=>{
   if(!live||used()!==w||w.graphic!==g)return;
   const clean={...g,id:'clean-'+Date.now().toString(36),src,stock:false,originalId:g.originalId||g.id};
   if(g.manual)return applyPhoto(clean);
   return scanPhoto(clean,!!g.scan?.own)
  },{download:true})
 }
 function positionPhoto(mode){
  const w=used(),g={...w.graphic,mode,stock:false};
  applyPhoto(g,g.scan&&!g.manual?DesignBill.layout(w,g):w.bands)
 }
 function dropPhoto(){
  const w=used(),old=w.graphic?.under;
  const restore=old?.length&&old.every(b=>byKey.has(b.key))?designBands(old,w.w):null;
  applyPhoto(null,restore?.every(b=>b.w>=.02)?restore:w.bands)
 }
 async function selectPhoto(id){
  const wall=used(),request=++photoRequest;
  try{
   const graphic=await DesignPhotos.get(id);
   if(live&&request===photoRequest&&used()===wall)await scanPhoto(graphic,false,true)
  }catch{toast('Фото ашылмады. Басқа сүўрет таңлаң.')}
 }
 async function addPhotos(input){
  const files=Array.from(input.files||[]);input.value='';
  if(!files.length||readingPhotos)return;
  const wall=used(),request=++photoRequest;
  let first,failed=false,temporary=false;
  readingPhotos=true;
  Q('stAddPhoto').disabled=true;toast('Сүўрет ашылып атыр…');
  // Decode one file at a time and place the first selected design first.
  for(const file of files.reverse()){
   try{
    const src=await readUpload(file,1600);
    const result=await DesignPhotos.add(src,file.name.replace(/\.[^.]+$/,''));
    first=result.graphic;temporary||=!result.saved
   }catch{failed=true}
  }
  readingPhotos=false;
  if(!live)return;
  Q('stAddPhoto').disabled=false;
  if(first&&request===photoRequest&&used()===wall&&Q('stStage').clientWidth){
   await scanPhoto(first,false,true);
   if(!temporary&&!failed)return
  }else updatePhotoRow();
  toast(temporary?'Орын жетпеди. Дизайн тек ашық бетте қалады.':failed?'Сүўрет жүкленбеди. JPG, PNG ямаса WebP файлын таңлаң.':'Дизайн усы браузерде сақланды.')
 }
 function middleUI(){
  const r=room(),w=used(),ix=part<0?w.bands.length===1?w.bands[0].key:'':keyAt();
  const box=Q('stPalette'),old=Q('stChoices')?.scrollLeft||0,oldStyles=Q('stPresets')?.scrollLeft||0;
  Q('stViewsLabel').textContent=r.walls.length+' көринис';
  const calculator=Q('stQuickCalc');
  calculator.dataset.cmw=round(w.w*100);calculator.dataset.cmh=round(w.h*100);
  box.innerHTML=`<div class="stDesignBar"><h3>Дайын дизайнлар</h3>
    <button class="stTayhuJump" data-st="tayhuStart" type="button" aria-controls="stPresets" translate="no">
     <img loading="lazy" alt="" src="${Tayhu.panels[0].roomPhoto}">TAYHU <b>${Tayhu.panels.length}</b>
    </button>
    <div class="stPresetNav">
     ${control('stepDesign','','down','','data-i="-1" aria-controls="stPresets" aria-label="Алдыңғы сүўрет"')}
     ${control('stepDesign','','down','','data-i="1" aria-controls="stPresets" aria-label="Кейинги сүўрет"')}
    </div>
    ${control('stageRoom','Автодизайн','auto','stage18')}${PanelShelf.chooseButton()}</div>
   <div id="stPresets" class="stSamples">
    <button id="stAddPhoto" type="button" data-st="addPhoto" title="Дизайн фотосын қосыў" ${readingPhotos?'disabled':''}><span class="stPhotoIcon">${icon('image')}</span><span>Дизайн қосыў</span></button>
    <div id="stUserPresets">${DesignPhotos.row(w.graphic?.originalId||w.graphic?.id)}</div>
    ${presets.map(([n],i)=>`<button data-st="preset" data-i="${i}" aria-pressed="${r.preset===i}"><canvas id="stPre${i}" width="260" height="175"></canvas><span>${n}</span></button>`).join('')}
    ${Tayhu.interiorCards(w)}
   </div>
   ${w.graphic?`${quoteControls(w)}<div class="stPhotoTools">
    ${control('photoCover','Пүтин дийўал','','',`aria-pressed="${w.graphic.mode==='cover'}"`)}
    ${control('photoCenter','Ортаға','','',`aria-pressed="${w.graphic.mode!=='cover'}"`)}
    ${control('clearPhoto','Алып таслаў','x','','title="Дизайн фотосын алып таслаў"')}
   </div>`:'<small>TAYHU панельлери тек таңланған дийўалға қойылады.</small>'}
   <div class="stParts"><b>${active+1}-дийўал</b>${[-1,...w.bands.map((b,i)=>i)].map(i=>control('band',i<0?'Пүтин дийўал':'Бөлек '+(i+1),'','',`data-i="${active}" data-j="${i}" aria-pressed="${part===i}"`)).join('')}</div>
   <div id="stChoices" class="stSamples">${materials.map(m=>`<button data-st="pick" data-key="${esc(m.key)}" aria-pressed="${m.key===ix}" title="${esc(m.name)}"><span class="stChip ${m.kind==='rail'?'rail':''} ${m.key==='dark'||m.key==='darkR'?'darkwood':''}" style="background:${m.color}"><img loading="lazy" alt="" src="${esc(m.src)}"></span><span>${esc(m.name)}</span></button>`).join('')}</div>
   <div class="stRow">${control('upload','Панель қосыў','plus','link')}${control('allWalls',r.walls.length+' дийўалға қолланыў','panel','link')}</div>
   <div class="stOptions">
    <label>Профиль ${sel('profile',trims,r.profile)}</label>
    <label>Мебель ${sel('furniture',(r.interior.free?[[-1,'Өзим жайластырдым']]:[]).concat(rooms.map((n,i)=>[i,n])),r.interior.free?-1:r.interior.type)}</label>
    <label>Пол ${sel('floor',floors.map((n,i)=>[i,n]),r.floor)}</label>
    ${r.interior.free?'':'<label>'+(active+1)+'-дийўал '+sel('item',furnitureIds.map(k=>[k,furnishings[k].name]),r.interior.sides[active].item)+'</label>'}
   </div>
   <div class="stParts"><b>Дийўал реңи</b>${paints.map((c,i)=>control('paint','','','stPaint',`data-i="${i}" style="background:${c}" aria-label="${c}" aria-pressed="${c===r.paint}"`)).join('')}
   ${control('light',r.interior.night?'Кеш':'Күндиз',r.interior.night?'moon':'light','')}${control('rug','Гилем','rug','',`aria-pressed="${r.interior.rug}"`)}</div>`;
  quoteUI();
  Q('stChoices').scrollLeft=old;Q('stPresets').scrollLeft=oldStyles;
  $$('#stModes button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
  Q('stCanvas').style.cursor=view==='inside'?'grab':'pointer'
 }
 function shell(){
  studioMenus.close();
  const projects=Prepared24.owner?`
   <div class="stCurrentRoom" aria-current="page">${icon('grid')}<span>4 дийўал</span>${icon('check')}</div>
   <button type="button" data-desk24="02">${icon('tv')}ТВ-зона</button>
   <button type="button" data-desk24="01">${icon('sofa')}Мийманхана</button>
   <hr>`:'';
  root.innerHTML=`<div class="stTop">
   <div class="stLogo"><div>${icon('vertical')}</div><div><b>Бамбук панель</b></div></div>
   <div class="stTopTools">
    <button class="stProjectButton" id="stProjectButton" aria-label="Жойбарлар" data-disclosure aria-controls="stProjectsMenu" aria-expanded="false" type="button">${icon('folder')}<span class="b43-actionLabel">Жойбарлар</span>${icon('down')}</button>
    ${control('orders','Буйыртпалар','orders43')}
    ${control('stock','Склад','stock43')}
    ${control('profit','Пайда','profit43')}
    ${control('catalog','<span class="stLong">Каталог ҳәм баҳалар</span><span class="stShort">Каталог</span>','catalog43','','title="Каталог ҳәм баҳалар" aria-label="Каталог ҳәм баҳалар"')}
    <button type="button" id="stQuickCalc" data-count29 title="Панель ҳәм тарақ есабы" aria-label="Панель ҳәм тарақ есабы">${icon('receipt')}<span class="b43-actionLabel">Есап</span></button>
    ${control('save','<span class="b43-actionLabel">Сақлаў</span>','save','stSave','title="Сақлаў" aria-label="Сақлаў"')}
   </div></div>
  <div class="stMenu" id="stProjectsMenu" role="group" aria-labelledby="stProjectButton" hidden>
   ${projects}
   ${control('new','Жаңа жойбар','plus')}
   ${control('saved','Сақланғанлар','folder')}
   ${control('quick43','Панель ҳәм тарақ есабы','receipt','b43-quick')}
   ${control('back','Бас бет','homeStudio')}
   <hr>
   ${control('install','Экранға қосыў','download','stInstall')}
   <div class="stMenuLang"><span>Тил</span>${sel('language',[['kaa','Қарақалпақша'],['uz','O‘zbekcha'],['ru','Русский']],lang,'aria-label="Тил" translate="no"')}</div>
  </div>
  <div class="stMenu" id="stToolsMenu" role="group" aria-labelledby="stToolsButton" hidden>
   ${control('move','Мебель','sofa')}
   ${control('shape',shapeIcon('hex')+'Дийўал формасы')}
   ${control('fixtures','Есик ҳәм айна','door')}
   <hr>
   ${control('trace','Өзим сызаман','edit')}
   ${control('allViews','<span id="stViewsLabel">4 көринис</span>','grid')}
  </div>
  <div id="stWorkspace">
   <div class="stTabs">
    ${control('tab',icon('x')+'<span>Өлшемлер</span>','ruler','stSideSwitch','data-i="0" aria-controls="stLeft"')}
    ${control('palette',icon('x')+'<span>Дайын дизайнлар</span>','grid','stSideSwitch','id="stPaletteSwitch" aria-expanded="false" aria-controls="stPalette"')}
    ${control('tab','Бөлме','','','data-i="1" aria-controls="stMiddle"')}
    ${control('tab',icon('x')+'<span>Смета</span><b id="stCost"></b>','receipt','stSideSwitch','data-i="2" aria-controls="stBill"')}
   </div>
  <div class="shBarTop"><div id="stModes">${[['inside','Ишинен'],['above','Жоқарыдан'],['flat','Дийўалға']].map(([v,n])=>control('view',n,'','',`data-view="${v}"`)).join('')}</div>
  <button class="stToolsButton" id="stToolsButton" type="button" data-disclosure aria-controls="stToolsMenu" aria-expanded="false" title="Қураллар" aria-label="Қураллар">${icon('tune')}<span>Қураллар</span>${icon('down')}</button></div>
  </div>
  <div class="stDesk"><div id="stLeft" class="stScroll"></div>
  <div id="stMiddle" class="stRoomOnly"><input hidden type="file" accept="image/*" multiple id="stDesignFiles"><div id="stStage">
  <div class="stViewport">
   <canvas id="stCanvas" width="1400" height="865" aria-label="Бөлмениң интерактив көриниси"></canvas>
   <div id="stMarkers"></div>
   ${control('emptyRoom','<span>Затларды алыў</span>','eraseObject','stEmptyRoom','id="stEmptyRoom" aria-haspopup="dialog"')}
   <div class="stViewActions">
    ${control('present','<span>Клиентке көрсетиў</span><span>Көрсетиў</span>','showRoom','stShowClient','aria-label="Клиентке көрсетиў" title="Клиентке көрсетиў" aria-haspopup="dialog"')}
    ${control('fullscreen','<span>Толық экран</span>','expand','stFullscreen','aria-label="Толық экран" title="Толық экран" aria-controls="stStage"')}
   </div>
  </div>
  <div class="stExports">${control('compose','Панель ҳәм дизайн','plus','cdOpen')}${control('image','Сүўрет','camera','','aria-label="Сүўретти сақлаў" title="Сүўретти сақлаў"')}${control('photo','Реал фото','auto','orange','aria-label="Реал фото"')}</div>
  </div><div id="stPalette" class="stScroll" role="region" aria-labelledby="stPaletteSwitch" hidden></div></div>
  <div id="stBill" class="stScroll"></div></div>`;
  root.onchange=handleChange;root.onclick=handleClick;syncInstallButtons();
  Q('stDesignFiles').onchange=e=>addPhotos(e.target);
  Q('stCanvas').onpointerdown=startDrag;
  Q('stCanvas').onpointermove=moveDrag;Q('stCanvas').onpointerup=endDrag;Q('stCanvas').onpointercancel=endDrag;
  Q('stCanvas').onlostpointercapture=endDrag;
  Q('stCanvas').oncontextmenu=e=>{if(view==='inside'&&furnitureHit42(e.currentTarget,e)>=0)e.preventDefault()};
  root.onfocusin=e=>{if(e.target.tagName==='INPUT'&&e.target.dataset.in)e.target.select()};
  root.onkeydown=e=>{if(e.key==='Enter'&&e.target.dataset.in){e.preventDefault();e.target.blur()}};
  root.oninput=e=>{if(e.target.dataset.text)p.client[e.target.dataset.text]=e.target.value,changed=true};
  if(typeof ResizeObserver!=='undefined'){observer?.disconnect();observer=new ResizeObserver(()=>{if(live&&model&&Q('stCanvas').clientWidth)showScene()});observer.observe(Q('stCanvas'))}
  switchTab(1)
 }
 // Keep the canvas, its camera and the project mounted while the preview fills the screen.
 let nativeView=false;
 const expanded=()=>live&&root.classList.contains('stExpanded');
 function roomUrl(){
  if(typeof history==='undefined'||new URLSearchParams(location.search).has('shop'))return;
  history.replaceState(null,'','./?studio=1&room=walls'+(expanded()?'&fullscreen=1':''))
 }
 function setExpanded(on,fromButton=false){
  if(!live||expanded()===on)return;
  root.classList.toggle('stExpanded',on);
  const button=root.querySelector('.stFullscreen'),label=on?'Киширейтиў':'Толық экран';
  button.innerHTML=icon(on?'shrink':'expand')+'<span>'+label+'</span>';
  button.setAttribute('aria-label',label);button.title=label;
  if(fromButton||!on)button.focus({preventScroll:true});
  roomUrl();
  if(!observer)requestAnimationFrame(()=>showScene());
  // Fullscreen the document so the panel and photo dialogs stay usable.
  // Embedded browsers without native fullscreen still get the entire viewport.
  if(on&&fromButton&&document.fullscreenEnabled&&!document.fullscreenElement){
   nativeView=true;
   document.documentElement.requestFullscreen().catch(()=>{nativeView=false})
  }else if(!on&&nativeView){
   nativeView=false;
   if(document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{})
  }
 }
 document.addEventListener('fullscreenchange',()=>{
  if(nativeView&&!document.fullscreenElement){nativeView=false;setExpanded(false)}
 });
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&expanded()&&!document.querySelector('dialog[open]')){
   e.preventDefault();e.stopPropagation();setExpanded(false)
  }
 },true);
 // Keep the palette mounted for custom photo calculations and the current selection.
 function setPalette(open){
  const panel=Q('stPalette');
  if(panel.hidden===!open)return;
  panel.hidden=!open;
  Q('stMiddle').classList.toggle('stRoomOnly',!open);
  Q('stPaletteSwitch').setAttribute('aria-expanded',String(open));
  if(open){
   panel.scrollTop=0;
   if(panel.querySelector('[data-st="tayhuPreset"][aria-pressed="true"]'))revealPhotos(true)
  }
  if(!observer&&model)requestAnimationFrame(()=>{if(live&&Q('stCanvas').clientWidth)showScene()})
 }
 // The side panels share the mobile selection. Changing the layout leaves
 // the camera, inputs, scroll positions and the current drawing mounted.
 function switchTab(i){
  tab=i;root.dataset.tab=String(i);
  for(const btn of root.querySelectorAll('.stTabs [data-st="tab"]')){
   const selected=Number(btn.dataset.i)===i;
   btn.setAttribute(btn.classList.contains('stSideSwitch')?'aria-expanded':'aria-pressed',String(selected))
  }
  if(!observer&&model)requestAnimationFrame(()=>{if(live&&Q('stCanvas').clientWidth)showScene()})
 }
 document.addEventListener('keydown',e=>{
  if(!live||e.key!=='Escape'||e.defaultPrevented||expanded()||
     document.body.classList.contains('editing24')||document.querySelector('dialog[open],.stMenu:not([hidden])')||
     e.target.closest?.('select,[contenteditable]'))return;
  const paletteButton=Q('stPaletteSwitch');
  if(!Q('stPalette').hidden&&paletteButton.getClientRects().length&&
     (tab===1||paletteButton.contains(e.target)||Q('stPalette').contains(e.target))){
   e.preventDefault();paletteButton.focus({preventScroll:true});setPalette(false);return
  }
  const trigger=root.querySelector('[data-st="tab"][aria-expanded="true"]');
  if(!trigger?.getClientRects().length)return;
  e.preventDefault();trigger.focus({preventScroll:true});switchTab(1)
 });
 function showCard(i){
  const host=Q('stLeft'),card=host.querySelector('[data-card="'+i+'"]');
  if(!card)return;
  const off=card.getBoundingClientRect().top-host.getBoundingClientRect().top;
  if(off<0||off+card.offsetHeight>host.clientHeight)host.scrollTop+=off-12
 }

 const photoCache=new Map();
 async function loadArt(token){
  const list=materials.filter(m=>(m.example&&!m.tayhu)||p.rooms.some(r=>r.walls.some(w=>w.bands.some(b=>b.key===m.key))));
  const graphics=new Map();
  for(const r of p.rooms)for(const w of r.walls)if(w.graphic)graphics.set(w.graphic.id,{key:w.graphic.id,src:w.graphic.src});
  for(const r of p.rooms)for(const w of r.walls)for(const o of w.openings){
   if(o.photoKey&&o.photoSrc)graphics.set(o.photoKey,{key:o.photoKey,src:o.photoSrc})
  }
  list.push(...graphics.values());
  const found=await Promise.all(list.map(async m=>{
   try{
    let image=await readImage(m.src);
    if(m.key==='dark'||m.key==='darkR'){
     const c=buffer(image.width,image.height);c.drawImage(image,0,0);c.fillStyle='#120d0a88';c.fillRect(0,0,image.width,image.height);image=c.canvas
    }
    return [m.key,image]
   }catch{return null}
  }));
  if(token!==revision)return;
  art=new Map(found.filter(Boolean));
  if(found.includes(null))toast('Айырым материаллар жүкленбеди. Каталогты тексериң.')
 }
 const stamp=(canvas,img)=>{if(!canvas||!img)return;canvas.width=img.width;canvas.height=img.height;canvas.getContext('2d').drawImage(img,0,0)};
 function smallArt(walls){
  const r=room();
  walls.forEach((w,i)=>stamp(Q('stDiagram'+i),studioDiagram(w,art,{...faceOpts(r),selected:active===i?part:-1})));
  presets.forEach((a,i)=>{
   const mock={walls:[{w:4.8,h:2.8,bands:makePreset(i,{walls:[{w:4.8}]},0),openings:[],height:''}]};
   const preview=studioFace(modelWalls(mock)[0],art,{scale:75,profile:a[3],maxWidth:320,maxHeight:197,lights:true});
   stamp(Q('stPre'+i),preview)
  })
 }
 async function studioRoom(r,walls,images=art){
  const open=walls.map(w=>w.openings.filter(o=>o.kind==='window'));
  const geo=r.shape?wallGeometry(r.shape):null;
  const [decor,floorImg,outside]=await Promise.all([
   Array.isArray(r.interior.free)?freeDecor18(walls,clone(r.interior),geo):prepareInterior(walls,clone(r.interior)),
   readImage(['tx0.webp','tx5.webp','tx3.webp','tx2.webp'][r.floor]),
   open.some(row=>row.length)?readImage('garden.webp').catch(()=>null):null]);
  gardenImage=outside;
  const partial=window.innerWidth<900;
  if(geo)geo.key=JSON.stringify([r.shape,decor.key]);
  const faces=walls.map((w,i)=>{
   const key=JSON.stringify([w,decor.layout[i],r.profile,r.paint,decor.night,geo?.type]);
   return rememberPlane(photoCache,key,()=>{
    const cv=studioFace(w,images,{...faceOpts(r),smooth:geo?.type==='round',night:false,scale:partial?235:300,maxWidth:partial?1050:1536,maxHeight:partial?790:1024});
    placeShadows(cv.getContext('2d'),cv.width,cv.height,cv.width/w.w,decor.layout[i],decor.night);
    return plane(cv.getContext('2d'))
   },6)
  });
  const xSize=geo?.width??walls[0].w,zSize=geo?.depth??walls[1].w;
  decor.key+='|floor='+r.floor;
  return {walls:faces,plain:faces,xSize,zSize,ht:walls[0].h,decor,geo,objects:geo&&!decor.free?shapeObjects(geo,decor):[],
   floor:deck(xSize,zSize,floorImg,false,open,decor,geo),ceiling:deck(xSize,zSize,floorImg,true,[],decor,geo)}
 }
 function wallAt(u){
  if(!model)return active;
  const {camX,camZ,focal}=roomCamera(model,viewYaw,false,cameraScale());
  const dir=viewYaw+Math.atan((u-.5)/focal),dx=Math.sin(dir),dz=-Math.cos(dir);
  if(model.geo)return shapeRay(model.geo,camX,camZ,dx,dz).side;
  const ax=(dx>0?model.xSize-camX:camX)/Math.abs(dx),az=(dz>0?model.zSize-camZ:camZ)/Math.abs(dz);
  return ax<az?(dx>0?1:3):(dz>0?2:0)
 }
 function markers(){
  const groups=new Map();
  for(let n=0;n<120;n++){
   const side=wallAt((n+.5)/120);
   if(!groups.has(side))groups.set(side,[n,n]);groups.get(side)[1]=n+1
  }
  Q('stMarkers').innerHTML=Array.from(groups).map(([i,[a,b]])=>{
   if(b-a<8)return '';
   const left=clamp((a+b)*50/120,6,94),top=markerHeight42(Q('stCanvas'),left,i===active?60:54);
   return control('mark',String(i+1),'','stMark',`aria-label="${i+1}-дийўал" data-i="${i}" aria-pressed="${i===active}" style="left:${left}%;top:${top}%"`)
  }).join('')
 }
 function frameRatio(){
  const stage=Q('stCanvas');
  return stage?.clientWidth&&stage?.clientHeight?stage.clientHeight/stage.clientWidth:.618
 }
 function cameraScale(){
  const ratio=frameRatio();
  // Keep the vertical field of view stable as the side panels collapse.
  if(ratio<.38)return Math.max(.43,ratio*(.63/.38));
  return clamp(ratio/.70,.63,.82)+Math.max(0,ratio-.82)*.78
 }
 function showScene(fast=false){
  if(!live||!model)return;
  const el=Q('stCanvas');Q('stStage').dataset.view=view;Q('stMarkers').innerHTML='';
  if(view==='above'){
   const r=room(),decor={...r.interior,floor:r.floor},walls=modelWalls(r);
   if(decor.free)decor.free=freeList18(walls,decor,r.shape?wallGeometry(r.shape):null);
   shots=r.shape?shapePlan(el,wallGeometry(r.shape),walls,active,decor,art):studioPlan(el,walls,active,decor,art);return
  }
  if(view==='flat'){stamp(el,studioDiagram(modelWalls(room())[active],art,{...faceOpts(room()),maxWidth:1500,maxHeight:870,selected:part}));return}
  // Match the viewport without stretching, limiting the longest edge on tall screens.
  const ratio=frameRatio(),limit=fast?660:expanded()?1920:clamp(el.clientWidth,1380,1920);
  const width=Math.max(1,Math.round(limit/Math.max(1,ratio)));
  furnitureFrame42(el,model,viewYaw,viewPitch,width,ratio,cameraScale(),false,fast);
  if(!fast)markers()
 }
 async function arrange(){
  const r=room();await lastJob;
  if(!live||room()!==r)return;
  const walls=modelWalls(r);
  return moveRoom18({room:r,walls,art,lang,scene:interior=>studioRoom({...r,interior},walls),
   apply:(items,chosen,levels)=>{
    if(room()!==r||!live)return;
    emptyRooms.delete(r);view='inside';
    // A vertical adjustment does not change the furniture footprint. Keep
    // automatic placement and perspective while moving an item up or down.
    for(const side of r.interior.sides||[])if(side)delete side.elevations;
    if(levels){
     const wasFree=Array.isArray(r.interior.free);
     delete r.interior.free;
     for(const {side,item,y} of levels)(r.interior.sides[side].elevations??={})[item]=y;
     if(wasFree){
      viewYaw=shapeHeading(r,0,(window.innerWidth>1100||expanded()) ? .08 : .46);viewPitch=-.04
     }
     return changeDesign()
    }
    r.interior.free=items;
    const p=items[chosen],geo=r.shape?wallGeometry(r.shape):null;
    if(p){
     const dx=p.x-(geo?.center.x??walls[0].w/2),dz=p.z-(geo?.center.z??walls[1].w/2);
     viewYaw=Math.hypot(dx,dz)<.4?p.a:Math.atan2(dx,-dz);viewPitch=-.095
    }
    changeDesign()
   }
  })
 }
 function startDrag(e){
  if(!model||drag||e.button>0)return;
  // Rotate from any point in the room. Remember the initial hit so a tap
  // on furniture cannot select the wall behind it after a fast redraw.
  const onFurniture=view==='inside'&&furnitureHit42(e.currentTarget,e)>=0;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:viewYaw,b:viewPitch,onFurniture};
  if(view==='inside'){
   e.preventDefault();
   e.currentTarget.style.cursor='grabbing'
  }
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 function moveDrag(e){
  const cv=e.currentTarget;
  if(!drag||drag.id!==e.pointerId||view!=='inside')return;
  viewYaw=drag.a+(drag.x-e.clientX)/cv.clientWidth*2.5;
  viewPitch=clamp(drag.b+(e.clientY-drag.y)/cv.clientHeight,-.34,.32);
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;showScene(true)})
 }
 function endDrag(e){
  if(!drag||drag.id!==e.pointerId)return;
  if(frame){cancelAnimationFrame(frame);frame=0}
  if(view==='inside')e.currentTarget.style.cursor='grab';
  const tapped=!drag.onFurniture&&e.type==='pointerup'&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6;
  const el=Q('stCanvas'),size=el.getBoundingClientRect(),scale=Math.min(size.width/el.width,size.height/el.height);
  const x=.5+(e.clientX-size.left-size.width/2)/(view==='inside'?size.width:el.width*scale);
  const y=.5+(e.clientY-size.top-size.height/2)/(view==='inside'?size.height:el.height*scale);
  drag=null;
  if(!tapped){showScene();return}
  if(view==='above'){
   const ix=shots.findIndex(t=>Math.hypot(x*el.width-t.x,y*el.height-t.y)<Math.max(38,22*el.width/size.width));
   if(ix>=0)focusWall(ix,-1,false,true)
  }else if(view==='flat')elevationHit(active,el,x,y);
  else focusWall(wallAt(x),-1,false,true)
 }
 function bandAt(i,u,cv=Q('stCanvas')){
  const w=room().walls[i];let end=0;
  const scale=Math.min(cv.width/740,cv.height/420);
  const width=Math.min((cv.width-80*scale)/w.w,(cv.height-70*scale)/w.h)*w.w;
  const local=(u*cv.width-(cv.width-width+32*scale)/2)/width;
  const j=w.bands.findIndex(b=>(end+=b.w)>=clamp(local,0,1)*w.w);
  return j<0?w.bands.length-1:j
 }
 function drawAll(reload=false){
  const id=++revision;
  lastJob=(async()=>{
   if(reload||!art.size||room().walls.some(w=>w.graphic&&!art.has(w.graphic.id)||w.bands.some(b=>!art.has(b.key))))await loadArt(id);
   if(id!==revision||!live)return;
   const walls=modelWalls(room());
   const scene=await studioRoom(room(),walls);
   if(!live||id!==revision)return;
   model=scene;smallArt(walls);showScene();if(reload)billUI()
  })().catch(err=>{console.error('Room display',err);if(id===revision)toast('Көринис ашылмады. Өлшемлерди тексериң.')});
  return lastJob
 }
 function refresh(reset=false,reload=false){
  if(!live)return;
  bindMaterials();leftUI(!reset);middleUI();billUI();drawAll(reload);
  if(reset)Q('stPalette').scrollTop=0
 }
 function focusWall(i,j=-1,aim=true,scroll=false){
  active=i;part=j;
  if(aim){viewYaw=shapeHeading(room(),i,.08);viewPitch=-.045}
  leftUI();middleUI();billUI();smallArt(modelWalls(room()));showScene();if(scroll)showCard(i)
 }
 function changeDesign(){
  changed=true;refresh()
 }
 function openHoles(ix,j=-1,kind=null,fromPhoto=false){
  const r=room();
  return openFixtureEditor({
   index:ix,selected:j>=0?j:0,add:kind==='door'||kind==='window'?kind:null,
   walls:r.walls,models:modelWalls(r),images:art,options:faceOpts(r),
   ready:async()=>{await lastJob;return art},
   back:fromPhoto?()=>real(ix):null,
   apply:async(lists,next,modified)=>{
    if(modified){
     lists.forEach((list,i)=>{r.walls[i].openings=list});
     changed=true;photoCache.clear()
    }
    active=next;part=-1;viewYaw=shapeHeading(r,active,.04);viewPitch=-.045;
    if(!fromPhoto)closeDialog();
    refresh(false,true);switchTab(1);showCard(active);
    if(fromPhoto)await real(active)
   }
  })
 }
 function elevationHit(i,canvas,x,y){
  const w=room().walls[i],z=Math.min(canvas.width/740,canvas.height/420);
  const k=Math.min((canvas.width-80*z)/w.w,(canvas.height-70*z)/w.h);
  const u=(x*canvas.width-(canvas.width-k*w.w+32*z)/2)/k,v=((canvas.height+k*w.h-34*z)/2-y*canvas.height)/k;
  const j=w.openings.findIndex(o=>o.x<=u&&o.x+o.w>=u&&o.y<=v&&o.y+o.h>=v);
  if(j>=0)return openHoles(i,j);
  focusWall(i,bandAt(i,x,canvas),canvas!==Q('stCanvas'),true)
 }
 function handleChange(e){
  const el=e.target,{sel:k,in:n,i:ids,j:js}=el.dataset;
  if(!k&&!n)return;
  const i=Number(ids),j=Number(js),v=el.value,r=room();
  if(k==='language'){lang=v;persist('studioLanguage',lang);localize();studioMenus.close(true);return}
  if(k==='rooms'){p.current=+v;active=0;part=-1;viewYaw=shapeHeading(room(),0,.25);model=null;refresh(true,true);return}
  if(k==='material'){active=i;part=j;setMaterial(v);viewYaw=shapeHeading(r,active,.09)}
  if(k==='profile')r.profile=v;
  if(k==='floor')r.floor=+v;
  if(k==='furniture'&&+v>=0){emptyRooms.delete(r);r.interior=shapeSideSettings(interiorLayout(+v),r)}
  if(k==='item')emptyRooms.delete(r);
  if(k==='item')r.interior.sides[active]={item:v,position:1,tree:false,art:['bed','sofa','desk'].includes(v)};
  if(n){
   const val=numberInput(el);let valid=true;
   if(n==='band'){
    const w=r.walls[i],b=w.bands[j];
    if(!(val>=.02&&w.bands.at(-1).w+b.w-val>=.01999))valid=false;
    else{b.w=round(val);restoreWidth(w);markManual(w);active=i;part=j;r.preset=-1}
   }else if(n==='partHeight'){
    if(v.trim()!==''&&!(val>=.05&&val<=r.walls[i].h))valid=false;
    else{r.walls[i].height=v.trim()===''?'':round(val);reflow(r.walls[i])}
   }else{
    const value=round(val>=50?val/100:val);
    if(!(value>=.4&&value<=40&&resizeTo(r,n,value)))valid=false
   }
   if(!valid){toast('Өлшем сәйкес келмейди. Дийўал, бөлек ҳәм ойықларды тексериң.');leftUI();billUI();smallArt(modelWalls(r));return}
  }
  if(n&&el.closest?.('#stLeft')){
   changed=true;
   const host=Q('stLeft');
   if(n!=='band'&&r.walls.some(w=>w.graphic?.scan&&!w.graphic.manual&&w.graphic.mode==='center')){
    leftUI();middleUI();billUI();drawAll();return
   }
   host.querySelectorAll('.stWall').forEach((card,wi)=>{
    const w=r.walls[wi];
    card.classList.toggle('focused',wi===active);
    card.querySelector('.stWHead span').textContent=dec(w.w)+' × '+dec(w.h)+' м';
    card.querySelector('.stRemainder b').textContent=dec(w.bands.at(-1).w)+' м';
    card.querySelectorAll('[data-in=band]').forEach(input=>input.value=w.bands[+input.dataset.j].w);
    card.querySelectorAll('.stBand').forEach((item,bi)=>item.classList.toggle('current',wi===active&&part===bi))
   });
   if(['length','height','depth'].includes(n))el.value=round(val>=50?val/100:val);
   middleUI();billUI();drawAll();return
  }
  changeDesign()
 }
 function split(w){
  const j=part>=0?part:w.bands.length-1,b=w.bands[j];
  if(b.w<.04||w.bands.length>=24){toast('Бул бөлекти тағы бөлиў мүмкин емес.');return}
  const half=round(b.w/2);
  w.bands.splice(j,1,{key:b.key,w:half},{key:b.key,w:round(b.w-half)});
  markManual(w);part=j+1;room().preset=-1
 }
 function removePart(w,j){
  if(w.bands.length<2)return;
  const n=j===w.bands.length-1?j-1:j+1;
  w.bands[n].w=round(w.bands[n].w+w.bands[j].w);
  w.bands.splice(j,1);markManual(w);part=-1;room().preset=-1
 }
 function chooseName(title,initial,done){
  dialog(title,tx('Аты','rename',initial)+(title==='Жойбарды сақлаў'?'<p class="muted">Жойбарлар ҳәм үй фотолары тек усы браузерде сақланады.</p>':''),btn('close','Бийкарлаў','','soft')+control('applyName','Қолланыў','check','btn green'));
  const input=$('[data-text=rename]');input.select();input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('[data-st=applyName]').click()}};
  $('[data-st=applyName]').onclick=()=>{const name=input.value.trim();if(!name)return input.focus();closeDialog();done(name)}
 }
 function checks(title,message,action){
  dialog(title,`<p class="muted">${esc(message)}</p>`,btn('close','Бийкарлаў','','soft')+control('proceed','Даўам етиў','check','btn green'));
  $('[data-st=proceed]').onclick=()=>{closeDialog();action()}
 }

 function gallery(){
  if(!model)return;
  const pictures=fourPictures(model,1040);
  dialog(room().name+' · '+pictures.length+' көринис',`<div class="quadPreview">${pictures.map((src,i)=>`<button data-st="preview" data-i="${i}"><img src="${src}" alt="${i+1}-дийўал"><span>${i+1}-дийўал</span></button>`).join('')}</div>`,btn('close','Жабыў','','soft')+control('sheet',pictures.length+' көринисти сақлаў','download','btn green'),true);
  for(const b of $$('#modal [data-st=preview]'))b.onclick=()=>{closeDialog();view='inside';focusWall(+b.dataset.i,-1,true,true)};
  $('[data-st=sheet]').onclick=async()=>{
   const imgs=await Promise.all(pictures.map(src=>readImage(src)));
   const ctx=buffer(2160,24+716*Math.ceil(pictures.length/2));
   ctx.fillStyle='#f8f7f3';ctx.fillRect(0,0,2160,ctx.canvas.height);ctx.fillStyle='#143e2e';ctx.font='bold 34px Inter, Arial';
   imgs.forEach((img,i)=>{
    const x=28+1064*(i%2),y=70+716*Math.floor(i/2);
    ctx.fillText(studioLocalize.text((i+1)+'-дийўал',lang),x,y-18);ctx.drawImage(img,x,y,1040,643)
   });
   triggerDownload(ctx.canvas.toDataURL('image/jpeg',.93),'Bambuk-'+pictures.length+'.jpg')
  }
 }
 function saveBox(){
  chooseName('Жойбарды сақлаў',p.name||p.client.name||('Бамбук · '+new Date().toLocaleDateString('ru-RU')),async name=>{
   try{
    await lastJob;p.name=name;
    if(!p.id)p.id='studio-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
    const t=buffer(308,190);t.drawImage(Q('stCanvas'),0,0,308,190);
    const usedKeys=new Set(p.rooms.flatMap(r=>[...r.walls,...Object.values(r.spareWalls||{}).map(q=>q.wall)].flatMap(w=>w.bands.map(b=>b.key))));
    p.stock=materials.filter(m=>!m.example&&usedKeys.has(m.key));
    const bill=studioBillTotals(calculate().bill,p.settings);
    await operation('put',{id:p.id,studio:clone(p),total:bill.total||0,ts:Date.now(),thumb:t.canvas.toDataURL('image/jpeg',.76)});
    changed=false;toast('Жойбар усы браузерде сақланды.')
   }catch{toast('Сақланбады. Браузердеги бос орынды тексериң.')}
  })
 }
 const askBefore=fn=>changed?checks('Жойбарды алмастырыў','Сақланбаған өзгерислер жоғалады.',fn):fn();
 function resetProject(data){
  p=data;changed=false;view='inside';active=0;part=-1;viewYaw=shapeHeading(room(),0,.46);viewPitch=-.04;
  photoCache.clear();model=null;setPalette(false);refresh(true,true);switchTab(1)
 }
 async function savedBox(){
  const rows=(await operation('getAll').catch(()=>[])).filter(v=>v.studio).sort((a,b)=>b.ts-a.ts);
  dialog('Сақланғанлар',`${Prepared24.cards()}<p class="muted">4 дийўал · Усы браузердеги жойбарлар</p><div class="stHistory">${rows.map(({studio:r,ts,total,thumb},i)=>`<div><button data-st="open" data-i="${i}"><img src="${esc(thumb)}" alt=""><span><b translate="no">${esc(r.name)}</b><small>${new Date(ts).toLocaleDateString('ru-RU')} · ${money(total)}</small></span></button>${control('delete','','trash','bare',`data-i="${i}" aria-label="Өшириў"`)}</div>`).join('')||'Сақланған жойбар жоқ.'}</div>`,btn('close','Жабыў','','soft'));
  for(const b of $$('#modal [data-st]')){
   const entry=rows[Number(b.dataset.i)];
   b.onclick=()=>b.dataset.st==='open'?askBefore(()=>{closeDialog();Prepared24.close();resetProject(entry.studio)}):checks('Жойбарды өшириў',entry.studio.name,async()=>{await operation('delete',entry.id);savedBox()})
  }
 }
 async function printStudio(){
  await lastJob;
  const {bill,all}=calculate();if(!bill.ok)return;
  const box=Q('stPrint');
  box.innerHTML=studioPrintHTML(bill,p.settings,apiFor(all))+p.rooms.map(r=>`<section class="stPrintRoom"><h2>${esc(r.name)}</h2>${r.shape?'<p><b>'+shapeNames[r.shape.type]+'</b> · <span>Периметр</span> '+dec(wallGeometry(r.shape).perimeter)+' м · <span>Бийиклиги</span> '+dec(r.walls[0].h)+' м</p>':''}<div>${modelWalls(r).map((w,i)=>`<figure><figcaption>${i+1}-дийўал</figcaption><img alt="" src="${studioDiagram(w,art,faceOpts(r)).toDataURL('image/jpeg',.9)}"></figure>`).join('')}</div></section>`).join('');
  localize();
  await Promise.all([...box.querySelectorAll('img')].map(i=>i.decode?.().catch(()=>null)));
  window.print()
 }
 async function handleClick(e){
  const b=e.target.closest('[data-st]');if(!b)return;
  const {st:a,key}=b.dataset,i=Number(b.dataset.i),j=Number(b.dataset.j),r=room();
  switch(a){
   case 'fullscreen':return setExpanded(!expanded(),true);
   case 'present':return present(active);
   case 'tab':return switchTab(i===tab?1:i);
   case 'palette':return setPalette(Q('stPalette').hidden);
   case 'view':view=b.dataset.view;middleUI();smallArt(modelWalls(r));return showScene();
   case 'wall':return focusWall(i);
   case 'wallClick':{
    const rect=b.getBoundingClientRect(),cv=Q('stDiagram'+i);const width=Math.min(rect.width,rect.height*cv.width/cv.height);const height=width*cv.height/cv.width;return elevationHit(i,cv,.5+(e.clientX-rect.left-rect.width/2)/width,.5+(e.clientY-rect.top-rect.height/2)/height)
   }
   case 'mark':return focusWall(i,-1,false,true);
   case 'band':return focusWall(i,j,i!==active,true);
   case 'split':case 'remove':
    if(active!==i)part=-1;active=i;
    if(a==='split')split(used());else removePart(used(),j);break;
   case 'emptyRoom':return removeObjects();
   case 'move':return arrange();
   case 'shape':return shapeBox();
   case 'fixtures':return openHoles(active);
   case 'editHole':
    if(active!==i)focusWall(i);
    return openHoles(i,j);
   case 'addPhoto':return Q('stDesignFiles').click();
   case 'tayhuStart':return revealPhotos(true);
   case 'stepDesign':return pageDesigns(i);
   case 'tayhuPreset':
    if(!mat(key).tayhu)return;
    ++photoRequest;part=-1;setMaterial(key);showDesign();break;
   case 'photoPreset':return selectPhoto(key);
   case 'removePreset':return checks('Дизайнды қатардан өширесиз бе?','Дийўалдағы сүўрет ҳәм сақланған жойбарлар өзгермейди.',async()=>{
    try{await DesignPhotos.remove(key);updatePhotoRow()}
    catch{toast('Дизайн өширилмеди. Қайта көриң.')}
   });
   case 'photoCover':case 'photoCenter':return positionPhoto(a==='photoCover'?'cover':'center');
   case 'photoClean':return cleanDesign();
   case 'photoStock':return applyPhoto({...used().graphic,stock:!used().graphic.stock});
   case 'reviewBands':return reviewPhoto();
   case 'scanAgain':return scanPhoto(used().graphic,!!used().graphic.scan?.own);
   case 'scanMine':return scanPhoto(used().graphic,!used().graphic.scan?.own);
   case 'photoMeasure':
    switchTab(0);Q('stLeft').scrollTop=0;
    if(r.shape)return shapeBox();
    return root.querySelector('[data-in="'+(active%2?'depth':'length')+'"]').focus();
   case 'clearPhoto':return dropPhoto();
   case 'preset':++photoRequest;pattern(i,r,active);part=-1;showDesign();break;
   case 'pick':setMaterial(key);break;
   case 'allWalls':{
    const w=used();
    if(r.walls.some(t=>w.bands.some(b=>b.w*t.w/w.w<.02)))return toast('Бөлектиң ени жүдә киши.');
    r.walls.forEach(t=>{if(t!==w){if(w.graphic)t.graphic={...w.graphic,under:t.graphic?.under||clone(t.bands)};else delete t.graphic;t.bands=w.bands.map(b=>({key:b.key,w:round(b.w*t.w/w.w)}));restoreWidth(t);reflow(t)}});
    r.preset=-1;part=-1;break
   }
   case 'paint':r.paint=paints[i];break;
   case 'light':r.interior.night=!r.interior.night;break;
   case 'rug':emptyRooms.delete(r);r.interior.rug=!r.interior.rug;break;
   case 'roomName':return chooseName('Бөлмениң аты',r.name,value=>{r.name=value;changeDesign()});
   case 'addRoom':p.rooms.push(makeRoom(p.rooms.length+1));p.current=p.rooms.length-1;active=0;part=-1;viewYaw=.46;changed=true;return refresh(true);
   case 'dropRoom':return checks('Бөлмени өшириў',r.name,()=>{if(p.rooms.length===1)return;p.rooms.splice(p.current,1);p.current=0;active=0;part=-1;viewYaw=shapeHeading(room(),0,.46);model=null;changed=true;refresh(true,true)});
   case 'new':return askBefore(()=>resetProject(freshStudio(false)));
   case 'install':return installStudio();
   case 'save':return saveBox();
   case 'saved':return savedBox();
   case 'mine':return personal();
   case 'orders':case 'stock':case 'profit':return openBook(a);
   case 'quick43':return Q('stQuickCalc').click();
   case 'catalog':return catalogBox();
   case 'upload':return Q('tileFile').click();
   case 'back':return back();
   case 'image':await lastJob;if(model)triggerDownload(Q('stCanvas').toDataURL('image/jpeg',.95),'Bambuk-'+view+'.jpg');return;
   case 'allViews':await lastJob;return gallery();
   case 'compose':return compose();
   case 'photo':return real(active);
   case 'stageRoom':return tracePhoto(active,false,false,true);
   case 'trace':return tracePhoto(active);
   default:return
  }
  changeDesign()
 }
 function assignPanel(i,key,all){
  if(!s.custom.some(t=>'p:'+t.uid===key))return;
  active=i;part=-1;
  room().walls.forEach((w,j)=>{if(all||i===j){delete w.graphic;w.bands=[{key,w:w.w}]}});
  room().preset=-1;changed=true;refresh(false,true)
 }
 function personal(back){
  const ix=active;
  return PanelShelf.open({wall:ix,wallCount:room().walls.length,selected:used().bands.length===1?keyAt():null,back,pick:(key,all)=>{
   closeDialog();assignPanel(ix,key,all);switchTab(1)
  }})
 }
 function compose(index=active,fromPhoto=false){
  const r=room(),wall=r.walls[index];
  return customDesign({
   index,wall,part:index===active?part:-1,
   names:presets.map(row=>row[0]),preset:n=>makePreset(n,r,index),
   items:()=>materials,find:mat,images:()=>art,options:faceOpts(r),
   preview:(bands,graphic,resolve)=>modelWalls({walls:[{...wall,bands,graphic}]},resolve)[0],
   widths:all=>(all?r.walls:[wall]).map(w=>w.w),
   back:fromPhoto?()=>real(index):null,
   apply:async(bands,graphic,all,photoName,newPhoto,autoMatch)=>{
    const edited=JSON.stringify(wall.bands)!==JSON.stringify(bands);
    let scan=null;
    if(newPhoto&&autoMatch){
     try{scan=await DesignBill.analyse(graphic.src,catalogList())}
     catch{toast('Панель анықланбады. Каталогтан қол менен таңлаң.')}
    }
    if(!live||room()!==r||!modal.open||!Q('cdEditor'))return;
    if(photoName&&graphic){
     const result=await DesignPhotos.add(graphic.src,photoName,graphic.mode);
     graphic=result.graphic;
     if(!result.saved)toast('Орын жетпеди. Дизайн тек ашық бетте қалады.')
    }
    for(const w of all?r.walls:[wall]){
     const under=w.graphic?.under||clone(w.bands);
     w.bands=designBands(bands,w.w);
     if(graphic){
      w.graphic={...graphic,under,manual:newPhoto?!scan:(edited||graphic.manual)};
      if(scan)w.graphic.scan=scan;
      if(edited&&!newPhoto)w.graphic.stock=true;
      reflow(w)
     }else delete w.graphic
    }
    active=index;part=-1;r.preset=-1;changed=true;
    viewYaw=shapeHeading(r,active,.08);viewPitch=-.045;
    if(view==='above')view='inside';
    if(!fromPhoto)closeDialog();
    photoCache.clear();refresh(false,true);switchTab(1);showCard(active);
    if(graphic)showQuote();
    if(fromPhoto)await real(index)
   }
  })
 }
 function photoSlots(r){
  return r.shape?wallGeometry(r.shape).edges.map(e=>e.slot):r.walls.map((_,i)=>i)
 }
 function tracePhoto(i=active,clean=false,bill=false,stage=false){
  const r=room(),slots=photoSlots(r);
  const trial=(choices,stock=[])=>r.walls.map((wall,n)=>{
   const choice=choices[slots[n]];
   if(!choice)return wall;
   const parts=Array.isArray(choice)?choice:[{key:choice,f:1}];
   if(!parts.every(m=>byKey.has(m.key)||stock.some(t=>t.key===m.key)))return wall;
   const w={...wall,graphic:undefined,bands:parts.map(m=>({key:m.key,w:round(wall.w*m.f)}))};
   restoreWidth(w);return w
  });
  return openTrace({
   index:i,slots,lang,clean,bill,stage,picture:r.photos[i],options:faceOpts(r),images:()=>art,items:()=>materials,
   ready:async()=>{await lastJob},single:n=>r.walls[n]?.bands.length===1?r.walls[n].bands[0].key:null,
   models:(choices,stock=[])=>modelWalls({walls:trial(choices,stock)},k=>stock.find(m=>m.key===k)||mat(k)),back:()=>real(i),
   save:async(picture,choices,stock=[])=>{
    if(!live||room()!==r)return;
    r.photos[i]=picture;
    if(Object.keys(choices).length){
     r.walls=trial(choices,stock);r.preset=-1;
     const keys=new Set(r.walls.flatMap(w=>w.bands.map(b=>b.key)));
     p.stock=[...(p.stock||[]),...stock.filter(t=>keys.has(t.key)&&!byKey.has(t.key))]
    }
    active=i;part=-1;changed=true;photoCache.clear();refresh(false,true);
    await real(i)
   }
  })
 }
 // Build a candidate without touching measurements, photos or the open project.
 // Only the last successfully displayed choice is applied on return to the editor.
 async function previewDesign(current,choice,target){
  const r={...current.room,walls:current.room.walls.map(w=>({...w}))};
  if(choice.tayhu){
   const w=r.walls[target];
   delete w.graphic;w.bands=[{key:choice.tayhu,w:w.w}];r.preset=-1
  }else if(choice.id){
   const w=r.walls[target],graphic=await DesignPhotos.get(choice.id);
   try{Object.assign(w,await matchPhoto(graphic,w))}
   catch{w.graphic={...graphic,manual:true,scan:null,under:w.graphic?.under||clone(w.bands)}}
   r.preset=-1
  }else pattern(choice.index,r,target);
  const images=new Map(art);
  for(const w of r.walls){
   const g=w.graphic;
   if(g&&!images.has(g.id))images.set(g.id,await readImage(g.src));
   for(const b of w.bands){
    if(!images.has(b.key)&&mat(b.key).src)images.set(b.key,await readImage(mat(b.key).src))
   }
  }
  const walls=modelWalls(r),scene=await studioRoom(r,walls,images);
  return {room:r,model:scene,images,walls,options:faceOpts(r),target}
 }
 async function present(i){
  const r=room();
  await Promise.all([lastJob,DesignPhotos.load()]);
  if(!live||r!==room()||document.getElementById('stClientView'))return;
  if(!model){toast('Сүўреттиң ашылыўын күтиң.');return}
  ++photoRequest;
  const slots=photoSlots(r);
  const choices=presets.map(([name],index)=>({index,name,thumb:Q('stPre'+index).toDataURL('image/jpeg',.9)}));
  choices.push(...DesignPhotos.thumbnails());
  choices.push(...Tayhu.panels.map(m=>({tayhu:m.key,name:m.name,thumb:m.roomPhoto})));
  const original={room:r,model,images:art,walls:modelWalls(r),options:faceOpts(r),target:i};
  const next=await showClientRoom({
   original,lang,active:i,slots,choices,preview:previewDesign,
   result:(state,n)=>studioRealPhoto(state.walls,state.images,state.options,r.photos,{active:n,slots,frameOnly:true})
  });
  if(!next||next===original||!live||r!==room())return;
  r.walls=next.room.walls;r.profile=next.room.profile;r.preset=next.room.preset;
  active=next.target;part=-1;changed=true;art=next.images;model=next.model;
  showDesign();leftUI();middleUI();billUI();smallArt(next.walls);showScene();
  return next
 }
 async function real(i){
  await lastJob;
  if(active!==i)focusWall(i,-1,true,true);
  const r=room();
  return studioRealPhoto(modelWalls(r),art,faceOpts(r),r.photos,{
   active:i,lang,slots:photoSlots(r),present,trace:tracePhoto,fixtures:ix=>openHoles(ix,-1,null,true),compose:ix=>compose(ix,true),change:()=>{changed=true},auto:()=>{closeDialog();beginPhotos(r.photos,photoSlots(r))},
   choose:async(ix,key,all)=>{assignPanel(ix,key,all);await lastJob;return {walls:modelWalls(r),images:art}}
  })
 }
 function takePhotos(pictures,picks){
  const map=['oak','stone','nut','white','flower','cement'];
  const r=room();r.photos=clone(pictures);r.walls.forEach(w=>{delete w.graphic});
  picks.forEach(({key},i)=>{const w=r.walls[i];w.bands=[{key:key.startsWith('b:')?map[+key.slice(2)]:key,w:w.w}]});
  active=0;part=-1;r.preset=-1;changed=true;refresh(false,true)
 }
 let openedShelf=false,observer=null,lang=safeLoad('studioLanguage')||'kaa';
 function localize(){
  if(typeof studioLocalize!=='function')return;
  for(const el of [root,modal,Q('stPrint'),Q('toast')])if(el)studioLocalize(el,live?lang:'kaa')
 }
 function enter(){
  if(live)return;
  const params=new URLSearchParams(location.search),openLarge=params.get('fullscreen')==='1',openTayhu=params.get('designs')==='tayhu',openPhotos=openTayhu||params.get('designs')==='1';
  if(!p){
   p=freshStudio(true);
   // Frame the front wall on a direct link without resetting a user's camera.
   if(openLarge||openPhotos||params.has('remove')||window.innerWidth>1100)viewYaw=.08
  }
  root=Q('atelier');live=true;root.hidden=false;
  document.body.classList.add('stOn');
  shell();refresh(true,true);localize();
  DesignPhotos.load().then(()=>{updatePhotoRow();if(openTayhu)revealPhotos(true)});
  if(openPhotos){switchTab(1);setPalette(true);requestAnimationFrame(()=>revealPhotos(openTayhu))}
  if(!openedShelf&&params.get('remove')==='1'){openedShelf=true;switchTab(1);removeObjects()}
  else if(!openedShelf&&params.get('catalog')==='tayhu'){openedShelf=true;catalogBox(true)}
  else if(!openedShelf&&typeof location!=='undefined'&&new URLSearchParams(location.search).has('draw')){openedShelf=true;const act=new URLSearchParams(location.search).get('draw');tracePhoto(active,act==='clean',act==='bill',act==='furniture')}
  else if(!openedShelf&&typeof location!=='undefined'&&new URLSearchParams(location.search).has('move')){openedShelf=true;arrange()}
  else if(!openedShelf&&typeof location!=='undefined'&&new URLSearchParams(location.search).has('shape')){openedShelf=true;shapeBox()}
  else if(!openedShelf&&typeof location!=='undefined'&&new URLSearchParams(location.search).has('fixtures')){openedShelf=true;openHoles(active)}
  else if(!openedShelf&&typeof location!=='undefined'&&new URLSearchParams(location.search).has('design')){openedShelf=true;compose()}
  else if(PanelShelf.initial&&!openedShelf){openedShelf=true;personal()}
  if(openLarge&&!modal.open){switchTab(1);setExpanded(true)}
  else roomUrl()
 }
 function back(){
  studioMenus.close();
  if(expanded())setExpanded(false);
  live=false;root.hidden=true;localize();
  document.body.classList.remove('stOn');
  if(typeof history!=='undefined')history.replaceState(null,'','/');
  showPage('design');window.scrollTo(0,0)
 }

 function openBook(page){
  const accessories=[['join','Бириктириўши профиль (H)'],['corner','Ишки мүйеш профили'],['edge','Шет профили (F)'],['glue','Желим']];
  const products=catalogList().concat(accessories.map(([key,name])=>({key,name,kind:key,unit:'piece',price:p.settings[key+'Price'],ph:key==='glue'?0:p.settings.profileLength})));
  const bill=studioBillTotals(calculate().bill,p.settings);
  business43(page,{lang,products,bill,client:p.client,title:p.name,catalog:catalogBox})
 }
 function catalogBox(openTayhu=false){
  const units=[['piece','сум / дана'],['area','сум / м²']];
  const rows=catalogList(), entries=rows.map(m=>shared.find(v=>'p:'+v.uid===m.key));
  const input=(v,label,cash=true,attrs='')=>`<input aria-label="${esc(label)}" inputmode="${cash?'numeric':'decimal'}" ${cash?'data-cash':''} value="${esc(dec(v))}" maxlength="18" placeholder="${cash?'Баҳа':'Өлшем'}" ${attrs}>`;
  const accessory=(k,label,cash=true)=>`<label>${label}${input(p.settings[k],label,cash,'data-rate="'+k+'"')}</label>`;
  const toggle=(k,label)=>`<label class="stCatCheck"><input type="checkbox" data-rate="${k}" ${p.settings[k]!==false?'checked':''}> ${label}</label>`;
  function row(m,i){
   const item=entries[i], locked=item||m.inShop;
   return `<div class="stCatRow" data-ci="${i}">
    <img src="${esc(m.src)}" alt="" loading="lazy">
    <div><strong>${esc(item?.name||m.name)}</strong><small>${esc(m.code)} · ${dec(m.pw*100)} × ${dec(m.ph*100)} см</small></div>
    ${locked?`<span class="stCatRead">${Number.isFinite(num((item||m).price))?money((item||m).price)+' / '+unitLabel((item||m).unit):'Баҳа киритилмеген'}</span>
      ${item&&shopOwner?`<button class="btn soft" data-stedit="${i}">${icon('edit')} Өзгертиў</button>`:''}`:
    `${input(m.price,m.name+' · Баҳа')}<select aria-label="${esc(m.name)} · Бирлик">${options(units,m.unit)}</select>`}
   </div>`
  }
  const group=(test,label)=>{const list=rows.map((m,i)=>test(m,i)?row(m,i):'').join('');return list?`<h3>${label}</h3>${list}`:''};
  const isShared=(m,i)=>m.inShop||entries[i];
  const body=`<div id="stCat">
   <div class="stCatBar"><button type="button" class="psEnter" id="stCatMine">${icon('folder')}<span>Мениң панельлерим</span> · Neo Doors</button>${btn('uploadTile','Панель қосыў','plus')}
    ${shopOwner&&localProducts().length?btn('publishLocal','Жеке панельлерди жәриялаў','','soft'):''}
    ${shopProblem?btn('reloadShop','Қайта жүклеў','','soft'):''}
    <a href="${signedIn?signOutUrl:'/signin-with-chatgpt?return_to=%2F%3Fstudio%3D1%26shop%3D1'}" target="_top">${shopOwner?'Шығыў':signedIn?'Басқа аккаунтқа өтиў':'Магазин ийеси ретинде кириў'}</a>
   </div>
   <p>${shopOwner?'Ортақ каталогқа жәрияланған баҳалар ҳәммеге көринеди.':'Ортақ каталогты тек магазин ийеси өзгерте алады.'} Жеке панельлер, үлгилер ҳәм қосымша материаллардың баҳалары тек усы браузерде сақланады.</p>
   ${Tayhu.gallery({lang,rows,open:openTayhu===true,input,units:m=>options(units,m.unit)})}
   ${group(isShared,'Ортақ каталог')}
   ${group((m,i)=>!isShared(m,i)&&!m.example,'Жеке панельлер')}
   <h3>Қосымша материаллар</h3>
   <div class="stCatGrid">
    ${toggle('includeProfiles','Профильлерди есаплаў')}
    ${accessory('profileLength','Профиль узынлығы, м',false)}
    ${accessory('joinPrice','Бириктириўши профиль (H), сум')}
    ${accessory('cornerPrice','Ишки мүйеш профили, сум')}
    ${accessory('edgePrice','Шет профили (F), сум')}
    ${toggle('includeGlue','Желимди есаплаў')}
    ${accessory('gluePrice','Бир қап желим, сум')}
    ${accessory('glueCoverage','Бир қап желим, м²',false)}
   </div>
   ${group(m=>m.example&&!m.tayhu,'Үлги панельлер ҳәм рейкалар')}
   </div>`;
  dialog('Каталог ҳәм баҳалар',body,btn('close','Бийкарлаў','','soft')+`<button id="stCatSave" class="btn green">${icon('save')} Сақлаў</button>`,true);
  modal.scrollTop=0;
  const root=Q('stCat');
  Q('stCatMine').onclick=()=>personal(catalogBox);
  const invalid=el=>{
   if(el.closest('#tyCatalog')){
    Q('tyCatalog').open=true;Q('tySearch').value='';Q('tyFamily').value='';Q('tySearch').oninput()
   }
   el.setCustomValidity(studioLocalize.text('Баҳаны ямаса өлшемди тексериң.',lang));el.focus();el.reportValidity();el.oninput=()=>el.setCustomValidity('')
  };
  function applyLocal(){
   const values={},rates={...p.rates};
   for(const el of root.querySelectorAll('[data-rate]')){
    const v=el.type==='checkbox'?el.checked:sanitize(el);
    if(v==='!'||el.inputMode==='decimal'&&!(v>0&&v<=10000)){invalid(el);return false}
    values[el.dataset.rate]=v
   }
   for(const el of root.querySelectorAll('[data-ci]')){
    const m=rows[+el.dataset.ci],field=el.querySelector('input');
    if(!field||shared.some(v=>'p:'+v.uid===m.key)){delete rates[m.key];continue}
    const price=sanitize(field),unit=el.querySelector('select').value;
    if(price==='!'){invalid(field);return false}
    if(price!==m.price||unit!==m.unit)rates[m.key]={price,unit}
   }
   Object.assign(p.settings,values);p.rates=rates;
   const stored=persist('studioRates',values)&&persist('studioPrices',rates);
   changeDesign();
   if(!stored)toast('Баҳалар тек ашық жобада өзгерди. Браузерге сақланбады.');
   return true
  }
  Q('stCatSave').onclick=()=>{if(applyLocal())closeDialog()};
  Tayhu.wire(root,{lang,rows,wall:active+1,part,apply(key,dirty){
   if(dirty&&!applyLocal())return;
   closeDialog();++photoRequest;setMaterial(key);showDesign();changeDesign()
  }});
  root.onclick=e=>{
   const edit=e.target.closest('[data-stedit]');if(!edit)return;
   const item=entries[+edit.dataset.stedit];if(!item||!shopOwner)return;
   dialog('Панельди өзгертиў',`<label class="field">Панель аты<span class="input"><input id="stCatName" maxlength="60" value="${esc(item.name)}"></span></label>
     ${field('Баҳа, сум','shopPrice',item.price,'',true,'Кейин киритиўге болады')}
     ${drop('editUnit','Баҳа бирлиги',units,item.unit)}
     <p>Жәрияланған өзгерислер ҳәммеге көринеди.</p><div class="error" id="stCatError"></div>`,
     `<button id="stCatBack" class="btn soft">Артқа</button><button id="stCatUpdate" class="btn green">${icon('save')} Жәриялаў</button>`);
   modal.scrollTop=0;
   Q('stCatBack').onclick=catalogBox;
   Q('stCatUpdate').onclick=async()=>{
    const name=Q('stCatName').value.trim(),price=sanitize(modal.querySelector('[data-key=shopPrice]')),unit=modal.querySelector('[data-key=editUnit]').value;
    if(!name||price==='!'){Q('stCatError').textContent='Атын ҳәм баҳасын тексериң.';return}
    await updateShared(item,{name,price,unit});
    refresh()
   }
  }
 }


 return {active:()=>live,enter,back,savedBox,shapeBox,tracePhoto,compose,changed:()=>{photoCache.clear();refresh(false,true);Q('cdEditor')?.refreshCatalog?.();Q('trEditor')?.refreshCatalog?.()},takePhotos,real}
})();
if(typeof location!=='undefined')Prepared24.start();
