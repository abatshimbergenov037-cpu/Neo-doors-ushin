
// Private collection and import from the shop's Neo Doors export.
const PanelShelf=(()=>{
 const neo='https://abatshimbergenov037-cpu.github.io/Neo-doors-ushin/bambuk/';
 const initial=typeof location!=='undefined'&&new URLSearchParams(location.search).has('panels');
 const login='/signin-with-chatgpt?return_to=%2F%3Fstudio%3D1%26shop%3D1';
 let state=null,localReady=false,pending=false;
 const current=()=>typeof Studio!=='undefined'&&Studio.active();
 const textPrice=m=>m.price?money(m.price)+(m.unit==='area'?' / м²':''):'Баҳа киритилмеген';
 function existing(){
  const prices=safeLoad('studioPrices')||{};
  return s.custom.map(t=>({...t,...(t.inShop?{}:prices['p:'+t.uid]),key:'p:'+t.uid}))
 }
 function button(action,label,ic='',cls='link'){
  return `<button type="button" data-ps="${action}" class="${cls}">${ic?icon(ic):''}<span>${esc(label)}</span></button>`
 }
 function tile(m,attrs,selected){
  return `<button class="psTile" type="button" ${attrs} aria-pressed="${!!selected}" title="${esc(m.name)}"><span><img src="${esc(m.src)}" alt="" loading="lazy"><i>${icon('check')}</i></span><b translate="no">${esc(m.name)}</b><small>${esc(textPrice(m))}</small></button>`
 }
 function chooseButton(){
  return `<button class="psEnter" type="button" data-st="mine">${icon('folder')}<span>Мениң панельлерим</span><b>${s.custom.length}</b></button>`
 }
 function summary(list){
  const n=list.filter(m=>m.inShop).length;
  return `<span class="psCount"><span>Усы браузерде</span> <b>${list.length-n}</b> <span>· Магазинде</span> <b>${shopProblem?'—':shopLoaded?n:'…'}</b></span>`
 }
 function paint(){
  const host=$('#psContent');if(!host||!state||!modal.open)return;
  const list=existing(),u=state;
  const target=u.wall!=null?`<div class="psScope"><span>Панельди қолланыў</span>${button('one',u.wall+1+'-дийўал','','psTab '+(!u.all?'sel':''))}${button('all',(u.wallCount||4)+' дийўал','','psTab '+(u.all?'sel':''))}</div>`:'';
  const auth=(u.preview||u.back&&photoDraft)?'':shopOwner&&localProducts().length?button('publish','Жеке панельлерди жәриялаў','panel','btn soft'):!shopOwner&&list.some(m=>!m.inShop)?`<a href="${signedIn?signOutUrl:login}" target="_top">${signedIn?'Басқа аккаунтқа өтиў':'Магазин ийеси ретинде кириў'}</a>`:'';
  const cards=list.map(m=>tile(m,'data-ps="choose" data-pid="'+esc(m.key)+'"',u.selected===m.key)).join('');
  const empty=localReady?'Усы браузерде жеке панель жоқ. Neo Doors файлын ямаса панель сүўретлерин қосың.':'Каталог жүкленип атыр…';
  host.innerHTML=`<div class="psBar">${summary(list)}${button('refresh','Жаңалаў','back')}</div>
  ${shopProblem?'<div class="psWarn">Ортақ каталог жүкленбеди. «Жаңалаў» түймесин басың.</div>':''}
  <section class="psImport">
    <div class="psBar"><b>Neo Doors</b><a href="${neo}" target="_blank" rel="noopener noreferrer">Бурынғы сайтты ашыў ↗</a></div>
    <div class="psSteps">Панельлерди қосқан браузерде <b>«Каталог ҳәм бахалар» → «Файлға сақлаў»</b> түймесин басың. Бул жерде <strong>bambuk-katalog.json</strong> файлын таңлаң.</div>
    <div class="psBar psActions">${button('file','Neo Doors файлын таңлаў','folder','btn green')}${button('paste','Көширилген каталогты қойыў','copy')}</div>
    <div id="psPaste" hidden><p>Neo Doors-та «Көширип алыў» түймесин басып, бул жерге қойың.</p><textarea aria-label="Каталог" rows="2" placeholder="Ctrl + V"></textarea>${button('read','Жүклеў','check','btn soft')}</div>
  </section>
  <div class="psBar">${button('images','Панель фотосын қосыў','plus')}${auth}</div>
  <div class="psMsg" role="status">${esc(u.message||'')}</div><div class="psReview"></div>
  <div id="psList">${list.length?target+'<div class="psGrid">'+cards+'</div>':'<div class="psEmpty">'+empty+'</div>'}</div>
  <div class="psFoot">Панельлер 122 × 300 см. Тек өзиңиз жәриялаған панельлер ҳәм баҳалар ҳәммеге көринеди.</div>`;
  if(u.preview)review()
 }
 function open(opts={}){
  state={...opts,all:!!opts.all,preview:null,busy:false};
  dialog('Мениң панельлерим',`<div id="psContent"></div><input id="psJson" hidden type="file" accept=".json,application/json,text/plain"><input id="psImages" hidden type="file" accept="image/*" multiple>`,button('return',opts.back?'Артқа':'Жабыў',opts.back?'back':'','btn soft'),true);
  modal.scrollTop=0;
  const host=$('#psContent');
  host.onclick=clicked;
  $('#modal [data-ps=return]').onclick=finish;
  $('#psJson').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(file)await prepare(file,false)};
  $('#psImages').onchange=async e=>{const files=Array.from(e.target.files);e.target.value='';if(files.length)await prepare(files,true)};
  host.onpaste=e=>{
   if(!e.target.matches('textarea'))return;
   const txt=e.clipboardData?.getData('text/plain');if(!txt)return;
   e.preventDefault();prepare(txt,false)
  };
  paint();sync()
 }
 function finish(){
  const back=state?.back;state=null;
  if(back)back();else closeDialog()
 }
 function message(msg,warn=false){
  const node=$('#psContent .psMsg');if(!node||!state)return;
  state.message=msg;node.textContent=msg;node.classList.toggle('psWarn',warn)
 }
 function review(){
  const root=$('#psContent .psReview');if(!root||!state?.preview)return;
  const data=state.preview;
  $('#psList').hidden=true;
  root.innerHTML=`<div class="psBar"><b>Таңланған панельлер · <span id="psN">${data.items.length}</span></b>${button('cancel','Бийкарлаў','','link')}</div>
   <div class="psGrid">${data.items.map((m,i)=>tile(m,'data-ps="toggle" data-n="'+i+'"',!m.skip)).join('')}</div>
   <div class="psFoot">Сақлаў ушын панельлерди таңлаң. Файлдағы клиентлер, телефон номерлери ҳәм бөлме фотолары көшпейди.</div>
   ${button('confirm','Мениң панельлериме қосыў','check','btn green')}`;
  root.scrollIntoView?.({block:'nearest'})
 }

 async function prepare(raw,photos){
  const u=state;if(!u||u.busy)return;
  u.busy=true;u.preview=null;
  try{
   message('Файл оқылып атыр…');
   if(!photos&&raw.size>48*1024*1024)throw Error('size');
   const data=photos?{items:raw,skipped:0,defaults:0}:parseNeoPanels(typeof raw==='string'?raw:await raw.text());
   const valid=[],names=new Set(catalog.filter(t=>!t.published||shared.some(m=>m.uid===t.uid)).map(m=>m.src+'|'+m.name));
   let skipped=data.skipped,dup=0;
   for(let i=0;i<data.items.length;i++){
    if(u!==state||!modal.open||!$('#psContent'))return;
    message('Тексерилип атыр · '+(i+1)+' / '+data.items.length);
    try{
     let item=data.items[i];
     if(photos){
      const src=await readUpload(item,1050);
      item={src,name:(item.name||'').replace(/\.[^.]+$/,'').trim().slice(0,60)||'Панель '+(i+1),price:'',unit:'piece'}
     }else{
      const img=await readImage(item.src);
      if(Math.min(img.width,img.height)<12)throw Error('bad size');
      const cv=imageAt(img,1050);item.src=cv.toDataURL('image/jpeg',.94)
     }
     const id=item.src+'|'+item.name;
     if(names.has(id)){dup++;continue}
     names.add(id);valid.push(item)
    }catch{skipped++}
   }
   if(state!==u)return;
   const note=[dup?'Бурын қосылған · '+dup:'',skipped?'Оқылмаған · '+skipped:'',data.defaults?'Үлги ҳәм басқа материаллар · '+data.defaults:''].filter(Boolean).join('   ');
   u.preview=valid.length?{items:valid}:null;
   u.message=valid.length?note:dup?'Панельлер бурын қосылған. '+note:'Панель фотосы табылмады. Файлды бурынғы сайттан қайта сақлаң. '+note;
   paint()
  }catch(error){
   if(u===state){u.preview=null;paint();message(error.message==='size'?'Файл жүдә үлкен. Панель сүўретлерин бөлип жүклең.':'bambuk-katalog.json файлын тексериң. Каталог оқылмады.',true)}
  }finally{u.busy=false}
 }
 async function clicked(e){
  const b=e.target.closest('button[data-ps]'),u=state;
  if(!b||!u||u.busy)return;
  const a=b.dataset.ps;
  if(a==='file')return $('#psJson').click();
  if(a==='images')return $('#psImages').click();
  if(a==='paste'){const t=$('#psPaste');t.hidden=!t.hidden;if(!t.hidden)t.querySelector('textarea').focus();return}
  if(a==='read')return prepare($('#psPaste textarea').value,false);
  if(a==='refresh'){u.message='';return sync(true)}
  if(a==='one'||a==='all'){u.all=a==='all';return paint()}
  if(a==='publish'){if(!shopOwner||!localProducts().length)return paint();state=null;return reviewLocal()}
  if(a==='cancel'){u.preview=null;u.message='';return paint()}
  if(a==='toggle'){
   const m=u.preview.items[+b.dataset.n];m.skip=!m.skip;
   b.setAttribute('aria-pressed',String(!m.skip));
   const n=u.preview.items.filter(v=>!v.skip).length;
   $('#psN').textContent=n;$('#psContent [data-ps=confirm]').disabled=!n;return
  }
  if(a==='confirm'&&u.preview){
   const picked=u.preview.items.filter(m=>!m.skip);if(!picked.length)return;
   u.busy=true;b.disabled=true;
   message('Сақланып атыр…');
   let result;
   try{result=await addPrivate(picked)}catch{u.busy=false;b.disabled=false;message('Сақлаў мүмкин болмады. Браузердеги бос орынды тексериң.',true);return}
   if(u!==state)return;
   u.busy=false;u.preview=null;
   u.message=result.saved?result.items.length+' панель қосылды. Дизайн ушын төменнен таңлаң.':'Браузерде бос орын жетпеди. Панельлер тек ашық бетте қалады.';
   paint();$('#psList')?.scrollIntoView?.({block:'nearest'});return
  }
  if(a==='choose'){
   const key=b.dataset.pid;
   if(!existing().some(m=>m.key===key))return sync(true);
   const choose=u.pick;
   if(choose){state=null;return choose(key,u.all)}
   return finish()
  }
 }
 async function addPrivate(items){
  await writeQueue;
  mergeRows(await operation('getAll'));
  const added=[];
  for(const item of items){
   const previous=catalog.find(t=>t.src===item.src&&t.name===item.name&&(!t.published||shared.some(m=>m.uid===t.uid)));
   if(previous)continue;
   const uid='private-'+Date.now().toString(36)+'-'+catalog.length+'-'+Math.random().toString(36).slice(2,9);
   const t={uid,src:item.src,name:item.name,unit:'piece',price:item.price??'',pw:1.22,ph:3};
   catalog.push(t);added.push(t);
   s.prices[6+s.custom.length]={price:t.price,unit:t.unit};s.custom.push(clone(t))
  }
  let saved=true;
  if(added.length){
   saved=await storeCatalog();
   currentCollection='examples';renderTiles();
   if(current())Studio.changed();
   refreshPhotoCatalog()
  }
  return {items:added,saved}
 }
 function mergeRows(rows){
  const loaded=rows.find(v=>v.id===catalogId)?.tiles||[];
  const ids=new Set(catalog.map(t=>t.uid));
  const more=loaded.filter(t=>t?.uid&&!ids.has(t.uid)&&t.src);
  if(!more.length)return false;
  catalog=[...more,...catalog];attachShop();renderTiles();refreshPhotoCatalog();if(current())Studio.changed();
  return true
 }
 function update(){
  const u=state;if(u&&modal.open&&$('#psContent')&&!u.busy&&!u.preview&&!$('#psPaste textarea:focus')&&!$('#psPaste textarea')?.value)paint();
  const block=$('#prShelf');if(block&&typeof block.repaint==='function')block.repaint();
  if(current()){
   const count=$('#atelier .psEnter b');if(count)count.textContent=s.custom.length
  }
 }
 async function sync(force=false){
  if(pending)return;
  pending=true;
  try{
   await writeQueue;
   mergeRows(await operation('getAll'));
   if(force&&typeof fetch==='function')await refreshShop();
  }finally{pending=false;localReady=true;update()}
 }
 function ready(){localReady=true;update()}
 function strip(box,index,selected,pick,back,wallCount=4){
  if(!box)return;
  function repaint(){
   const list=existing();
   const pos=box.querySelector('.psRoll')?.scrollLeft||0;
   const cards=list.map(m=>tile(m,'data-ps="pick" data-pid="'+esc(m.key)+'"',selected===m.key)).join('');
   box.innerHTML=`<div class="psBar">${button('open','Мениң панельлерим','folder','psEnter')}<span>${list.length}</span>${button('transfer','Neo Doors-тан қосыў','','link')}</div>
   ${list.length?'<div class="psRoll">'+cards+'</div>':'<div class="psFoot">Сақланған панельлерди көриў ушын Neo Doors каталогын жүклең.</div>'}`;
   if(list.length)box.querySelector('.psRoll').scrollLeft=pos
  }
  box.repaint=repaint;repaint();
  box.onclick=e=>{
   const b=e.target.closest('[data-ps]');if(!b)return;
   if(b.dataset.ps==='pick')return pick(b.dataset.pid,false);
   return open({wall:index,selected,pick,back,wallCount})
  }
 }
 function auto(){
  const d=photoDraft;if(!d||d.busy)return;
  open({selected:d.panel,back:()=>{if(d===photoDraft){d.examples=false;photoForm()}},pick:key=>{if(d!==photoDraft)return;d.examples=false;d.panel=key;photoForm()}})
 }
 modal.addEventListener('close',()=>{if(!modal.open)state=null});
 return {open,strip,auto,chooseButton,addPrivate,ready,update,sync,mergeRows,initial}
})();
