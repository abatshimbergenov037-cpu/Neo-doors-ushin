let rates=safeLoad('rates')||{};
const catalogId='__custom_catalog__';
let catalog=[],writeQueue=Promise.resolve();
let s,dirty=false,page='design',wall=0,extraOpen=false,renderTimer,openingWall;
function fresh(){
 let prices=clone(rates); catalog.forEach((t,i)=>{prices[6+i]={price:t.price,unit:t.unit}});
 return {name:'',client:'',id:null,walls:[{w:5,h:2.8,openings:[]}],pw:1.22,ph:3,dir:'v',reserve:0,unit:rates[1]?.unit||'piece',price:rates[1]?.price??'',labor:0,delivery:0,extra:0,discount:0,room:0,tile:1,style:2,custom:clone(catalog),photo:'',quad:[],exclusions:[],prices};
}
const names=()=>finishes.concat(s.custom.map(t=>t.name));
const texture=i=>i<6?'tx'+i+'.webp':s.custom[i-6].src;
const tileName=()=>names()[s.tile];
function selectTile(i){
 if(s.tile!==i){manualPrice=false;s.tile=i; const dimensions=s.custom[i-6];if(dimensions?.pw&&dimensions?.ph){s.pw=dimensions.pw;s.ph=dimensions.ph} let r=s.prices[i]; s.price=r?.price??'';s.unit=r?.unit||'piece';dirty=true}
 if(s.four){
  const match=s.walls.find(w=>w.design?.key===materialKey(i)&&w.design.manual);
  if(match){s.price=match.design.price;s.unit=match.design.unit;manualPrice=true}
  recordDesign();
 }
}
function preset(){
 if(selectedProduct()?.inShop){manualPrice=true;showPriceTools();return}
 const r={price:s.price,unit:s.unit};s.prices[s.tile]=r;
 if(s.tile<6){rates[s.tile]=r;persist('rates',rates)}
 else {
  const entry=catalog.find(t=>t.uid===s.custom[s.tile-6].uid);
  if(entry){Object.assign(entry,r);storeCatalog()}
 }
}
function storeCatalog(){
 writeQueue=writeQueue.then(()=>operation('put',{id:catalogId,tiles:catalog})).then(()=>true).catch(()=>{toast('Каталог сақланбады. Браузердеги бос орынды тексериң.');return false});
 return writeQueue;
}
function loadState(state){
 clearTimeout(renderTimer);
 s=state;wall=s.four?s.activeSide||0:0;walkSet=null;dragRoom=null;
 for(const t of localProducts()){
  if(!s.custom.some(c=>c.uid===t.uid)){
   s.prices[6+s.custom.length]={price:t.price,unit:t.unit};s.custom.push(clone(t));
  }
 }dirty=false;manualPrice=!!s.walls[wall].design?.manual;currentCollection='shop';attachShop(!s.id);
 if(s.startFour){delete s.startFour;activateRoom()}
 if(s.four){restoreWall(wall);roomConfig()}
 roomYaw=wall*turn+(s.four&&!s.id ? .16 : 0);roomPitch=-.035;
 if(selectedProduct()&&!selectedProduct().inShop)currentCollection='examples';extraOpen=false;comparison(false);expand(false);
 showPage('design');paintAll();window.scrollTo(0,0);
}
function paintAll(){
 $('#projectTitle').hidden=!s.name;
 $('#projectTitle').innerHTML=s.name?`<h2>${esc(s.name)}</h2><button class="bare" data-act="save" aria-label="Жойбар атын өзгертиў">${icon('edit')}</button>`:'';
 renderRoom();renderTiles();renderCalc();draw();
}
function renderRoom(){
 $('#roomName').textContent=roomNames[s.room];$('#roomIcon').innerHTML=icon(roomIcons[s.room]);
 $('#rooms').innerHTML=roomNames.map((n,i)=>`<button data-act="setRoom" data-index="${i}" class="${i===s.room?'chosen':''}">${icon(roomIcons[i])}${n}${i===s.room?icon('check'):''}</button>`).join('');
 $('[data-act=editPhoto]').hidden=s.room!==3;
}
function renderTiles(){
 $('#styles').innerHTML=styles.map((t,i)=>`<button data-act="style" data-index="${i}" aria-pressed="${s.style===i}">${icon(styleIcons[i])}${t}</button>`).join('');
 drawSamples();
}
const errText={wall:'Дийўал өлшемин дурыс киритиң.',panel:'Панель өлшемин тексериң.',opening:'Есик ямаса терезе өлшемин тексериң.',bounds:'Есик ямаса терезе дийўал шегинен шығып кетти.',overlap:'Есик ҳәм терезе орынлары бир-бирине сәйкес келип қалды.',rate:'Баҳаны ҳәм қәрежетлерди тексериң. Процент 0 ден 100 ге шекем болыўы керек.',limit:'Өлшем ямаса баҳа жүдә үлкен.'};
const err=r=>(r.wall>=0&&s.walls.length>1?(r.wall+1)+'-дийўал. ':'')+errText[r.error];
const hasPrice=()=>Number.isFinite(num(s.price))&&num(s.price)>0;
const priceUnit=()=>s.unit==='piece'?'дана':'м²';
function result(){
 if(s.four)return roomEstimate(s,wallSpecs());
 if(!['price','delivery','extra','labor','discount','reserve'].every(k=>s[k]===''||Number.isFinite(num(s[k]))))return {ok:false,error:'rate'};
 let r=estimate({...s,...Object.fromEntries(['price','delivery','extra','labor','discount','reserve'].map(k=>[k,s[k]===''?0:num(s[k])]))});
 return r;
}
function field(label,k,v,unit='',cash=false,placeholder='',attrs=''){
 return `<label class="field"><span>${label}</span><span class="input"><input autocomplete="off" inputmode="${cash?'numeric':'decimal'}" data-key="${k}" ${cash?'data-cash':''} value="${esc(dec(v))}" placeholder="${esc(placeholder)}" maxlength="18" ${attrs}>${unit?'<span>'+unit+'</span>':''}</span></label>`;
}
function drop(key,label,options,selected){
 return `<span class="drop"><select aria-label="${label}" data-key="${key}">${options.map(([value,text])=>`<option value="${value}" ${value===selected?'selected':''}>${text}</option>`).join('')}</select>${icon('down')}</span>`;
}
function renderCalc(){
 const w=s.walls[wall];
 $('#calculator').innerHTML=`<section class="calcForm">
 <button type="button" data-count29 data-cmw="${Math.round(w.w*100000)/1000}" data-cmh="${Math.round(w.h*100000)/1000}" class="q29Launch">${icon('ruler')}Панель ҳәм тарақ есабы</button>
 ${s.four?roomFields():` <div class="row"><h2>${icon('ruler')}Дийўал өлшемлери</h2><button class="link small" data-act="addWall">${icon('plus')} Дийўал</button></div>
 ${s.walls.length>1?`<div class="row tabs"><div class="flex">${s.walls.map((_,i)=>`<button class="chip ${wall===i?'selected':''}" data-act="wall" data-index="${i}">${i+1}-дийўал</button>`).join('')}</div><button class="bare" data-act="removeWall" aria-label="Дийўалды өшириў">${icon('trash')}</button></div>`:''}
 <div class="two">
  ${field('Ени','w',w.w,'м')}${field('Бийиклиги','h',w.h,'м')}
 </div>
`}
 <button class="addOpen" data-act="openings">${icon(w.openings.length?'edit':'plus')}${s.four?(wall+1)+'-дийўал · ':''}${w.openings.length?'Есик ҳәм айна ('+w.openings.length+')':'Есик ҳәм айна'}</button>
 <hr>
 <div class="row"><h2>${icon('panel')}${s.four&&!s.allWalls?(wall+1)+'-дийўал':'Бамбук панели'}</h2><div class="orientation">${icon(s.dir==='v'?'vertical':'horiz')}${drop('dir','Панель бағдары',[['v','Тик'],['h','Көлденең']],s.dir)}</div></div>
 <div class="two">
  ${field('Ени','pw',num(s.pw)*100,'см')}${field('Узынлығы','ph',num(s.ph)*100,'см')}
 </div>
 <div class="priceRow">
 <div class="field"><label for="price">Баҳа</label><span class="input priceInput"><input id="price" inputmode="numeric" autocomplete="off" data-key="price" data-cash value="${esc(dec(s.price))}" placeholder="Баҳа киритиң" maxlength="18">${drop('unit','Баҳа бирлиги',[['piece','сум / дана'],['area','сум / м²']],s.unit)}</span></div>
 ${field('Запас','reserve',s.reserve,'%')}
 </div>
 <div id="priceTools" class="row" hidden></div>
 <button class="more" data-act="extra" aria-expanded="${extraOpen}">${icon('tune')}Қосымша қәрежетлер ${icon('down')}</button>
 <div class="two extras" ${extraOpen?'':'hidden'}>
 ${field('Орнатыў, сум / м²','labor',s.labor,'',true)}${field('Жеткизиў, сум','delivery',s.delivery,'',true)}
 ${field('Басқа қәрежет, сум','extra',s.extra,'',true)}${field('Жеңиллик','discount',s.discount,'%')}
 </div>
 </section>
 <section id="summary" aria-live="polite"></section>`;
 showPriceTools();summary();
}
function summary(){
 const r=result();
 $('#summary').innerHTML= r.ok?`<div class="stats"><div><span>Таза майдан</span><strong>${area(r.net)}</strong></div><div><span>Панель саны</span><strong>${dec(r.count)} дана</strong></div></div>
 <div class="sumrow"><span>Жәми баҳа</span>${(s.four?r.complete:hasPrice())?`<strong>${money(r.total)}</strong>`:'<button data-act="focusPrice" class="link">'+icon('edit')+'Баҳа киритиң</button>'}</div>
 ${btn('quote','Сметаны көриў','receipt')}`:`<p class="error">${icon('info')}${esc(err(r))}</p>`;
}
function sanitize(input){
 let v=input.value.replace(/\s/g,'');
 if(input.hasAttribute('data-cash')){
  if(/^\d{1,3}(?:[.,]\d{3})+$/.test(v))v=v.replace(/[.,]/g,'');
  if(!/^\d{0,13}$/.test(v))return '!';
 }
 if(input.tagName==='SELECT')return input.value;
 if(v==='')return '';
 v=v.replace(',','.');
 return /^-?(?:\d+\.?\d*|\.\d+)$/.test(v)?Number(v):'!';
}
$('#calculator').addEventListener('input',e=>{
 let input=e.target,k=input.dataset.key;if(!k)return;
 let v=sanitize(input);
 if(s.four&&['length','depth','roomHeight'].includes(k))setDimension(k,v);
 else if(['w','h'].includes(k))s.walls[wall][k]=v;
 else if(['pw','ph'].includes(k))s[k]=Number.isFinite(v)?v/100:'';
 else {s[k]=v;if((k==='price'||k==='unit')&&s.price!=='!')preset()}
 if(s.four&&['dir','price','unit','pw','ph'].includes(k))recordDesign(k==='price'||k==='unit');
 dirty=true;summary();
 if(['w','h','pw','ph','dir','length','depth','roomHeight'].includes(k)){
  clearTimeout(renderTimer);renderTimer=setTimeout(()=>{draw()},140);
  if(k==='dir')$('.orientation .ic').outerHTML=icon(s.dir==='v'?'vertical':'horiz')
 }
});
document.addEventListener('focusin',e=>{if(e.target.tagName==='INPUT'&&e.target.dataset.key)e.target.select()});
document.addEventListener('focusout',e=>{
 const a=e.target;
 if(a.tagName!=='INPUT'||!a.dataset.key)return;
 const v=sanitize(a);if(typeof v==='number')a.value=dec(v);
});
async function markOpenings(){
 if(typeof openFixtureEditor!=='function')return markSimpleOpenings();
 const state=s,index=wall,specs=wallSpecs();
 const walls=s.walls.map(w=>({w:num(w.w),h:num(w.h),openings:w.openings||[]}));
 if(walls.some(w=>!(w.w>0&&w.h>0&&w.w<=1000&&w.h<=1000)))return toast(errText.wall);
 const models=walls.map((w,i)=>{
  const d=specs[i];
  const band={...d,w:w.w,h:w.h,kind:'panel',pw:num(d.pw)||1.22,ph:num(d.ph)||3,price:Math.max(0,num(d.price)||0)};
  return {...w,bands:[band]}
 });
 const images=await legacyFixtureImages(walls);
 await Promise.all(specs.map(async d=>{
  try{images.set(d.key,await readImage(texture(findMaterial(d.key))))}catch{}
 }));
 if(s!==state||wall!==index||modal.open||document.body.classList.contains('stOn'))return;
 return openFixtureEditor({index,walls,models,images,options:{profile:'#302721',paint:'#eee8e1'},apply:(lists,next,modified=true)=>{
  if(s!==state)return;
  lists.forEach((openings,i)=>{s.walls[i].openings=openings});
  if(modified)dirty=true;closeDialog();
  if(s.four)goWall(next);
  else{wall=next;comparison(false);paintAll()}
 }})
}
function markSimpleOpenings(){
 openingWall={...s.walls[wall],openings:clone(s.walls[wall].openings)};
 dialog((s.four?(wall+1)+'-дийўал · ':'')+'Есик ҳәм терезе',`<div id="diagram"></div><div class="row holeButtons">${btn('door','Есик қосыў','door','soft')}${btn('window','Терезе қосыў','window','soft')}</div><div id="holes"></div><div class="error" id="holeError"></div>`,btn('close','Бийкарлаў','','soft')+btn('applyHoles','Қолланыў','check'));
 renderHoles();
}
function checkHoles(){
 const tmp={...s,walls:[openingWall],price:0,extra:0,labor:0,delivery:0,reserve:0,discount:0};
 const r=estimate(tmp);
 $('#diagram').innerHTML=wallDiagram(tmp);
 $('#holeError').textContent=r.ok?'':errText[r.error];
 $('[data-act=applyHoles]').disabled=!r.ok;return r.ok;
}
function renderHoles(){
 $('#holes').innerHTML=openingWall.openings.map((o,i)=>`<div class="hole" data-id="${i}">
 <div class="row"><b>${o.kind==='door'?'Есик':'Терезе'} ${i+1}</b><button class="bare" data-act="removeHole" aria-label="Өшириў" data-index="${i}">${icon('trash')}</button></div>
 <div class="two">${field('Ени','w',o.w,'м')}${field('Бийиклиги','h',o.h,'м')}${field('Шеп шеттен','x',o.x,'м')}${field('Полдан','y',o.y,'м')}</div></div>`).join('')||'<p class="muted">Есик ямаса терезе қоссаңыз, оның майданы дийўалдың улыўма майданынан алынып тасланады.</p>';
 checkHoles();
}
modal.addEventListener('input',e=>{if(e.target.closest('.hole')){openingWall.openings[+e.target.closest('.hole').dataset.id][e.target.dataset.key]=sanitize(e.target);checkHoles()}});
function addHole(kind){
 const door=kind==='door',os=openingWall.openings,ww=num(openingWall.w),hh=num(openingWall.h);
 let w=Math.min(ww,door?.9:1.2),h=Math.min(hh,door?2.1:1.3),y=door?0:Math.min(hh-h,.85);
 let x=0;
 for(let o of [...os].sort((a,b)=>a.x-b.x)){if(o.x>=x+w)break;if(o.y+o.h>y&&y+h>o.y)x=Math.max(x,o.x+o.w)}
 os.push({kind,x:x+w<=ww+.0001?+x.toFixed(3):0,y:+y.toFixed(3),w,h});renderHoles();
 $('.hole:last-child').scrollIntoView({block:'nearest'});
}

const shortDate=d=>new Date(d).toLocaleDateString('ru-RU');
function showPage(next){
 page=next;$('#roomModes').hidden=page!=='design';expand(false);$('#rooms').hidden=true;
 for(let p of ['design','quote','projects']){
  $('#'+p+'Page').hidden=p!==page;
  $('nav [data-act='+p+']').classList.toggle('active',p===page);
 }
 $('#projectTitle').hidden=!s.name||page!=='design';
 if(page==='quote')showQuote();
 if(page==='projects')showProjects();
 if(page==='design')requestAnimationFrame(fitStage);
 window.scrollTo(0,0);
}
const pair=(a,b,c='')=>`<div class="pair ${c}"><span>${a}</span><b>${b}</b></div>`;
async function showQuote(){
 const r=result(), q=$('#quotePage');
 const navigation=btn('design','Дизайнға қайтыў','edit','soft');
 if(!r.ok){q.innerHTML=`<div class="card blank"><h2>${err(r)}</h2>${navigation}</div>`;return}
 clearTimeout(renderTimer);await draw();
 if(page!=='quote')return;
 const img=ready?photo.toDataURL('image/jpeg',.93):'';
 const withPrice=s.four?r.complete:hasPrice();
 const sideImages=s.four?await elevations():[];
 if(page!=='quote')return;
 q.innerHTML=`<div class="head row"><h1>Смета</h1><div class="flex">${navigation}${btn('print','Басып шығарыў / PDF','print')}</div></div>
 <article class="card quote">
 <div class="row docHead"><div><h2>${esc(s.name||'Бамбук панели')}</h2>${s.client?'<p>'+esc(s.client)+'</p>':''}</div><span>${shortDate(Date.now())}</span></div>
 <div class="bill">
 <div class="billInfo">${img?`<img alt="Интерьер" class="preview" src="${img}">`:''}
 ${s.four?roomBill(r):` <h3>${esc(tileName())} · ${styles[s.style]}</h3>
 <div class="muted">${dec(s.pw*100)} × ${dec(s.ph*100)} см · ${s.dir==='v'?'Тик':'Көлденең'} · ${roomNames[s.room]}</div>`}
 </div>
 <div class="breakdown">
 ${pair('Улыўма майдан',area(r.gross))}${pair('Есик ҳәм терезе',area(r.openings))}${pair('Таза майдан',area(r.net))}
 ${pair('Панель саны',dec(r.base)+' дана')}${pair('Запас ('+(dec(s.reserve)||'0')+'%)',dec(r.spare)+' дана')}
 ${pair('Сатып алынатуғын панель',dec(r.count)+' дана · '+area(r.purchased),'emphasis')}
 <hr>
 ${withPrice?(s.four?'':pair('Панель баҳасы',money(num(s.price))+' / '+priceUnit())):'<div class="warning">Панель баҳасы киритилмеген. '+btn('focusPrice','Баҳа киритиң','edit','soft')+'</div>'}
 ${pair('Панельлер',withPrice?money(r.material):'—')}
 ${pair('Орнатыў'+(r.labor?' ('+money(s.labor)+'/м²)':''),money(r.labor))}
 ${pair('Жеткизиў',money(r.delivery))}${r.extra?pair('Басқа қәрежетлер',money(r.extra)):''}
 ${num(s.discount)>0?pair('Жеңиллик ('+dec(s.discount)+'%)',withPrice?'−'+money(r.discount):'—'):''}
 ${pair('Жәми баҳа',withPrice?money(r.total):'—','big')}
 </div>
 </div>
 <h3>${s.four?'Төрт дийўалдың дизайны ҳәм сызылмасы':'Дийўаллар сызылмасы'}</h3>
 <div class="diagrams">${s.walls.map((w,i)=>`<section>
 <div class="row"><b>${i+1}-дийўал</b>${area(r.details[i].net)}</div>
 ${s.four?sideDrawing(i,sideImages):wallDiagram(s,i)}
 ${w.openings.map(o=>`<small>${o.kind==='door'?'Есик':'Терезе'} · ${dec(o.w)} × ${dec(o.h)} м · шептен ${dec(o.x)} м, полдан ${dec(o.y)} м</small>`).join('')}
 </section>`).join('')}</div>
 <p class="muted note">Панель баҳасы толық сатып алынатуғын панельлерге, орнатыў баҳасы таза майданға есапланды. Кесилген панель қалдығы узынлығы бойынша қайта пайдаланылады. Есик ямаса терезе панельдиң бир бөлегин ғана ийелесе, дана саны кемеймей қалыўы мүмкин. Кесиўдеги шығын ҳәм өрнекти туўрылаў ушын запасты өзиңиз белгилең. Интерьер сүўрети үлги ретинде берилген. Мебель ҳәм декор баҳасы сметаға кирмейди.</p>
 </article>`;
}
function tiny(){
 const ctx=buffer(480,300);
 let scale=Math.max(480/photo.width,300/photo.height);
 ctx.drawImage(photo,(480-photo.width*scale)/2,(300-photo.height*scale)/2,photo.width*scale,photo.height*scale);return ctx.canvas.toDataURL('image/jpeg',.84)
}
let dbPromise;
function db(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
 const a=indexedDB.open('BambukStudio',1);
 a.onupgradeneeded=()=>a.result.createObjectStore('projects',{keyPath:'id'});
 a.onsuccess=()=>resolve(a.result);a.onerror=()=>reject(a.error);
 });return dbPromise;
}
async function operation(action,arg){
 try {
 const base=await db();
 return await new Promise((resolve,reject)=>{
  const transaction=base.transaction('projects',action==='getAll'?'readonly':'readwrite');
  const store=transaction.objectStore('projects');
  const task=action==='getAll'?store.getAll():store[action](arg);
  transaction.oncomplete=()=>resolve(task.result);transaction.onerror=transaction.onabort=()=>reject(transaction.error);
 });
 }catch(e){
  let rows=safeLoad('projects')||[];
  if(action==='getAll')return rows;
  rows=rows.filter(r=>r.id!==(arg.id||arg));if(action==='put')rows.push(arg);
  if(!persist('projects',rows))throw Error();
 }
}
let projects=[],pendingAction=null;
function saveDialog(){
 if(!result().ok){toast(err(result()));return}
 dialog('Жойбарды сақлаў',`<label class="field">Жойбар аты<span class="input"><input id="projectName" maxlength="64" value="${esc(s.name||(s.four?'Бөлме · 4 дийўал':roomNames[s.room]+' · '+tileName()))}"></span></label>
 <label class="field">Клиент (ықтыярлы)<span class="input"><input id="client" maxlength="70" value="${esc(s.client)}" placeholder="Аты"></span></label><p class="muted">Жойбар усы әсбаптың браузеринде сақланады.</p><div class="error" id="saveError"></div>`,
 (s.id?btn('saveCopy','Көшермесин сақлаў','copy','soft'):'')+btn('saveNow','Сақлаў','save'));
}
async function saveNow(copy){
 const name=$('#projectName').value.trim(),client=$('#client').value.trim();
 if(!name){$('#saveError').textContent='Жойбар атын киритиң.';return}
 const id=(copy?null:s.id)||Date.now().toString(36)+Math.random().toString(36).slice(2,8);
 markCurrent();const next={...s,id,name,client};
 const buttons=$$('#modal button');buttons.forEach(b=>b.disabled=true);
 try{
  clearTimeout(renderTimer);await draw();
  await operation('put',{id,ts:Date.now(),state:next,thumb:ready?tiny():'',total:(s.four?result().complete:hasPrice())?result().total:null});
  s=next;dirty=false;modal.close();toast('Жойбар сақланды');paintAll();
  if(page!=='design')showPage(page);
 }catch{$('#saveError').textContent='Сақлаў мүмкин болмады. Браузердеги бос орынды тексериң.'}
 finally{buttons.forEach(b=>b.disabled=false)}
}
async function showProjects(){
 const el=$('#projectsPage');el.innerHTML='';
 projects=(await operation('getAll').catch(()=>[])).filter(p=>p.id!==catalogId&&!p.studio).sort((a,b)=>b.ts-a.ts);
 el.innerHTML=`<div class="head row"><h1>Жойбарлар</h1>${btn('new','Жаңа жойбар','plus')}</div>
 ${Prepared24.cards()}<p class="muted">Усы браузерде сақланған басқа жойбарлар.</p>
 <div class="gallery">${projects.map((p,i)=>`<section class="card project">
 <button data-act="load" data-index="${i}"><img src="${p.thumb}" alt=""><h3>${esc(p.state.name)}</h3><span>${esc(p.state.client)} ${shortDate(p.ts)}</span></button>
 <div class="row"><b>${p.total===null?'Баҳа киритилмеген':money(p.total)}</b><button class="bare" aria-label="Өшириў" data-act="delete" data-index="${i}">${icon('trash')}</button></div></section>`).join('')}</div>
 ${!projects.length&&!Prepared24.owner?`<div class="card blank">${icon('folder')}<h2>Еле жойбар сақланбаған</h2>${btn('design','Дизайнға қайтыў','sofa','soft')}</div>`:''}`;
}
function confirmAction(title,message,action,verb){
 pendingAction=action;
 dialog(title,`<p>${esc(message)}</p>`,btn('close','Бийкарлаў','','soft')+btn('confirm',verb));
}
function switchState(state){
 if(dirty)confirmAction('Сақланбаған өзгерислер бар','Даўам етсеңиз, соңғы өзгерислер өшеди.',()=>loadState(state),'Даўам етиў');
 else loadState(state)
}


$('#roomFile').onchange=async e=>{
 let f=e.target.files[0];if(!f)return;e.target.value='';
 try{markPhoto(await readUpload(f,1800))}catch{toast('Сүўретти JPG ямаса PNG форматында жүклең.')}
};
let batchDraft=[],importToken=0;
function addPanels(entries){
 if(!entries.length)return;
 const first=6+s.custom.length;
 for(const item of entries){
  const entry={uid:Date.now().toString(36)+'-'+s.custom.length+'-'+Math.random().toString(36).slice(2,8),name:item.name,src:item.src,price:item.price??'',unit:'piece',pw:1.22,ph:3};
  s.prices[6+s.custom.length]={price:entry.price,unit:entry.unit};
  catalog.push(entry);s.custom.push(clone(entry));
 }
 s.pw=1.22;s.ph=3;
 selectTile(first);storeCatalog();dirty=true;if(typeof Studio!=='undefined'&&Studio.active())Studio.changed();
}
function syncBatch(){
 for(const row of $$('.uploadEntry')){
  const pending=batchDraft[+row.dataset.row];
  pending.name=row.querySelector('[name=panelLabel]').value;
  pending.price=row.querySelector('[data-cash]').value;
 }
}
function uploadReview(){
 const rows=batchDraft.map((item,i)=>`<div class="uploadEntry" data-row="${i}"><img alt="" src="${item.src}"><div>
 <label class="field">Панель аты<span class="input"><input name="panelLabel" maxlength="60" value="${esc(item.name)}"></span></label>
 <label class="field">Данасы, сум<span class="input"><input inputmode="numeric" maxlength="17" data-cash placeholder="Кейин киритиўге болады" value="${esc(item.price)}"></span></label>
 </div><button class="bare" data-index="${i}" data-act="skipTile" aria-label="Дизимнен алып таслаў">${icon('x')}</button></div>`).join('');
 dialog('Панель қосыў',`<p class="muted">${batchDraft.length} дана · 122 × 300 см. Баҳаны бос қалдырыўға болады. ${shopOwner?"Сүўретлер ҳәм баҳалар силтемеси бар ҳәммеге көринеди.":"Бул сүўретлер тек усы браузерде сақланады."}</p><div class="batchRows">${rows}</div><div class="error" id="batchError"></div>`,
 btn('close','Бийкарлаў','','soft')+btn('applyTile',(shopOwner?'Жәриялаў':'Қосыў')+' ('+batchDraft.length+')','check'),batchDraft.length>1);
}
$('#tileFile').onchange=async e=>{
 const files=Array.from(e.target.files);e.target.value='';if(!files.length)return;
 const ticket=++importToken;batchDraft=[];
 dialog('Сүўретлер жүкленип атыр','<p id="uploadCount" class="muted"></p>',btn('close','Бийкарлаў','','soft'));
 const failed=[];
 for(let j=0;j<files.length;j++){
  if(!modal.open||!$('#uploadCount')||importToken!==ticket)return;
  $('#uploadCount').textContent=(j+1)+' / '+files.length;
  const f=files[j];
  try{
   let src=await readUpload(f,1050);
   if(importToken!==ticket)return;
   batchDraft.push({name:f.name.replace(/\.[^.]+$/,'').slice(0,60),src,price:'',unit:'piece'});
  }catch{failed.push(f.name)}
 }
 if(!modal.open||!$('#uploadCount')||ticket!==importToken)return;
 if(!batchDraft.length){closeDialog();toast('Сүўретлер ашылмады. JPG ямаса PNG форматында жүклең.');return}
 uploadReview();
 if(failed.length)$('#batchError').textContent='Ашылмаған файллар · '+failed.join(', ');
};
modal.addEventListener('close',()=>{if(!modal.open){importToken++;batchDraft=[]}});
function closeMenu(){$('#rooms').hidden=true;$('[data-act=room]').setAttribute('aria-expanded','false')}
function chooseRoom(i){
 if(i===3&&!s.photo){$('#roomFile').click();return}
 s.room=i;if(s.four)s.fourView='photo';dirty=true;comparison(false);renderRoom();draw();
}
document.addEventListener('keydown',e=>{
 if(modal.open){
  if(e.key==='Enter'&&e.target.tagName==='INPUT'&&$('#projectName'))saveNow(false);
  return
 }
 if(e.key==='Escape'){if(!$('#rooms').hidden)closeMenu();else if(!$('#compare').hidden)comparison(false);else expand(false)}
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act]'),a=b?.dataset.act,i=Number(b?.dataset.index);
 if(a!=='room')closeMenu(); if(!b||b.disabled||shopBusy)return;
 switch(a){
  case 'studio':Studio.enter();break;
  case 'shape':Studio.enter();Studio.shapeBox();break;
  case 'trace':Studio.enter();Studio.tracePhoto();break;
  case 'compose':Studio.enter();Studio.compose();break;
  case 'design':case 'quote':case 'projects':showPage(a);break;
  case 'save':saveDialog();break;
  case 'saveNow':case 'saveCopy':await saveNow(a==='saveCopy');break;
  case 'new':switchState(s.four?{...fresh(),startFour:true}:fresh());break;
  case 'singleMode':roomMode(false);break;
  case 'fourMode':roomMode(true);break;
  case 'removeFour':case 'undoFour':case 'toggleFour':await walkAction(a,i);break;
  case 'side':goWall(i);break;
  case 'mineAuto':PanelShelf.auto();break;
  case 'photos':case 'batchGallery':case 'batchSide':case 'batchSwap':case 'batchRemove':case 'batchProduct':case 'batchChoose':case 'batchExamples':case 'applyAuto':
  case 'photoBefore':case 'photoAfter':case 'photoBoard':case 'photoFocus':case 'photoDownload':case 'photoRestyle':
   await photoAction(a,i);break;
  case 'layout':case 'light':case 'rug':case 'furnish':case 'pickFurn':case 'placeFurn':case 'toggleArt':case 'toggleTree':case 'saveFurn':case 'fourShots':case 'allPhotos':case 'toSide':
   await interiorAction(a,i);break;
  case 'toggleWalk':s.fourView=panoramaMode()?'photo':'walk';comparison(false);renderRoom();draw();break;
  case 'allSides':applyScope(true);break;
  case 'oneSide':applyScope(false);break;
  case 'close':closeDialog();break;
  case 'confirm':closeDialog();await pendingAction?.();pendingAction=null;break;
  case 'print':window.print();break;
  case 'load':switchState(clone(projects[i].state));break;
  case 'delete':{
    const p=projects[i];
    confirmAction('Жойбарды өшириў',p.state.name+' жойбарын өширесиз бе?',async()=>{try{await operation('delete',p.id);if(s.id===p.id){s.id=null;dirty=true}showProjects()}catch{toast('Жойбарды өшириў мүмкин болмады.')}},'Өшириў');break;
  }
  case 'room':$('#rooms').hidden=!$('#rooms').hidden;b.setAttribute('aria-expanded',String(!$('#rooms').hidden));break;
  case 'setRoom':chooseRoom(i);break;
  case 'download':clearTimeout(renderTimer);await draw();if(ready)triggerDownload(photo.toDataURL('image/jpeg',.97),'Bambuk-'+tileName()+'.jpg');break;
  case 'compare':comparison($('#compare').hidden);break;
  case 'expand':expand(!$('#scene').classList.contains('full'));break;
  case 'upload':if(userPhotos())beginPhotos();else $('#roomFile').click();break;
  case 'editPhoto':
   if(s.photoMask){
    await editDetectedWall(pictureNow(),updated=>{Object.assign(s,updated);markCurrent();dirty=true;comparison(false);draw()})
   }else markPhoto(s.photo,true);
   break;
  case 'hole':if(maskNow){if(!finishPoly())return}else maskNow=[];paintMask();break;
  case 'undoHole':if(maskNow){if(maskNow.length)maskNow.pop();else maskNow=null}else polys.pop();paintMask();break;
  case 'applyRoom':
   if(!inOrder(points)){$('#markHelp').textContent='Мүйешлер бир-бирин кесип өтпеўи керек. Ноқатларды жылжытың.';return}
   if(!finishPoly())return;
   s.photoMask=null;s.vision=null;s.confidence=null;s.photo=tempPhoto;s.quad=points;s.exclusions=polys;closeDialog();chooseRoom(3);break;
  case 'tile':selectTile(i);renderTiles();renderCalc();draw();break;
  case 'dropTile':{
   const idx=s.tile-6,t=s.custom[idx];if(!t||t.inShop)return;
   confirmAction('Каталогтан алып таслаў',t.name+' панелин каталогтан алып таслайсыз ба? Сақланған жойбарлар өзгермейди.',()=>{
    catalog=catalog.filter(k=>k.uid!==t.uid);storeCatalog();
    s.custom.splice(idx,1);for(let k=idx+6;k<s.custom.length+6;k++)s.prices[k]=s.prices[k+1];
    delete s.prices[s.custom.length+6];selectTile(1);reconcileRoom();renderTiles();renderCalc();draw();
   },'Алып таслаў');break;
  }
  case 'uploadTile':$('#tileFile').click();break;
  case 'skipTile':{
   syncBatch();batchDraft.splice(i,1);
   if(!batchDraft.length){closeDialog();break}
   uploadReview();break;
  }
  case 'applyTile':{
   syncBatch();const items=[];
   for(const row of $$('.uploadEntry')){
    const t=batchDraft[+row.dataset.row],input=row.querySelector('[data-cash]'),p=sanitize(input);
    if(p==='!'||num(p)<0){$('#batchError').textContent='Баҳасын тексериң ямаса бос қалдырың.';input.focus();return}
    items.push({...t,name:t.name.trim()||'Панель '+(s.custom.length+items.length+1),price:p});
   }
   const start=catalog.length;addPanels(items);currentCollection='examples';renderTiles();renderCalc();draw();
   if(shopOwner){await publishEntries(catalog.slice(start));break}
   closeDialog();
   toast(items.length+' панель қосылды · 122 × 300 см');break;
  }
  case 'style':s.style=i;dirty=true;recordDesign();renderTiles();summary();draw();break;
  case 'addWall':s.walls.push({w:s.walls[wall].w,h:s.walls[wall].h,openings:[]});wall=s.walls.length-1;dirty=true;renderCalc();draw();$('.chip.selected')?.scrollIntoView({block:'nearest',inline:'nearest'});break;
  case 'wall':wall=i;renderCalc();draw();break;
  case 'removeWall':
   if(s.walls.length<2)break;
   confirmAction('Дийўалды өшириў',(wall+1)+'-дийўалды есаптан алып таслайсыз ба?',()=>{s.walls.splice(wall,1);wall=Math.min(wall,s.walls.length-1);dirty=true;renderCalc();draw()},'Өшириў');break;
  case 'extra':extraOpen=!extraOpen;$('.extras').hidden=!extraOpen;b.setAttribute('aria-expanded',String(extraOpen));break;
  case 'openings':await markOpenings();break;
  case 'door':case 'window':addHole(a);break;
  case 'removeHole':openingWall.openings.splice(i,1);renderHoles();break;
  case 'applyHoles':if(checkHoles()){s.walls[wall]=openingWall;dirty=true;renderCalc();closeDialog();draw()}break;
  default:await shopAction(a);break;
  case 'focusPrice':if(page!=='design')showPage('design');if(s.four&&result().missingWall>=0)goWall(result().missingWall);$('#price').focus();$('#price').scrollIntoView({block:'center',behavior:'smooth'});break;
 }
});
loadState(readyPhotoLink()||typeof location!=='undefined'&&new URLSearchParams(location.search).get('room')==='4'?{...fresh(),startFour:true}:fresh());
if(readyPhotoLink())beginPhotos();
operation('getAll').then(async rows=>{
 PanelShelf.mergeRows(rows);PanelShelf.ready();
 if(typeof fetch!=='undefined'&&typeof location!=='undefined')await refreshShop(true,true);
});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&!shopBusy){if(modal.open&&($('#psContent')||$('#studioPhoto')||$('#photoFlow')))PanelShelf.sync(true);else if(!modal.open)PanelShelf.sync(true)}
});
if(typeof window.setInterval==='function')window.setInterval(()=>{
 if(!document.hidden&&!modal.open&&!shopBusy&&document.activeElement?.tagName!=='INPUT')refreshShop();
},60000);
