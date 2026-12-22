// Only the owner's catalog is shared. Rooms, proposals and visitor uploads stay local.
let roomRender18=false,shared=[],shopOwner=false,signedIn=false,shopLoaded=false,shopProblem=false;
let currentCollection='shop',transferQueue=null,requestStamp=0,shopBusy=false;
let introDone=false,manualPrice=false;
const signInUrl='/signin-with-chatgpt?return_to=%2F%3Fshop%3D1';
const signOutUrl='/signout-with-chatgpt?return_to=%2F';
function selectedProduct(){return s.tile>=6?s.custom[s.tile-6]:null}
function sharedProduct(){const p=selectedProduct();return p?.inShop?shared.find(a=>a.uid===p.uid):null}
function localProducts(){return catalog.filter(x=>!x.published&&!shared.some(p=>p.uid===x.uid))}
function shopMessage(code){
 if(code===403)return 'Магазин ийесиниң аккаунты менен қайта кириң.';
 if(code===409)return 'Бул панель басқа жерде өзгерген. Каталогты жаңалап, қайта көриң.';
 if(code===404)return 'Бул панель каталогта жоқ.';
 if(code===400||code===413)return 'Сүўретти, атын ҳәм баҳасын тексериң.';
 return 'Каталог пенен байланыс орнатылмады. Қайта урынып көриң.';
}
async function requestCatalog(method='GET',uid='',body){
 const res=await fetch('catalog.json',{
  method,credentials:'same-origin',cache:'no-store',
  ...(body?{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})
 });
 if(!res.ok){const error=new Error('Catalog request');error.code=res.status;throw error}
 return res.json();
}
function attachShop(autoSelect=false,forcePrice=false){
 const active=selectedProduct(),before=s.tile;
 let pending=[],byId=new Map();
 const priceMap={};
 for(let i=0;i<6;i++)if(s.prices[i])priceMap[i]=s.prices[i];
 for(let j=0;j<s.custom.length;j++){
  const p=s.custom[j];
  if(p.inShop||p.published||shared.some(t=>t.uid===p.uid))continue;
  byId.set(p.uid,s.prices[6+j]||{price:p.price,unit:p.unit});pending.push(p);
 }
 for(const p of localProducts())if(!pending.some(x=>x.uid===p.uid))pending.push(clone(p));
 if(!shopLoaded){
  pending.push(...s.custom.filter(x=>x.inShop));
 }
 s.custom=[...pending,...shared.map(p=>({...p,inShop:true}))];
 s.custom.forEach((p,i)=>{priceMap[i+6]=byId.get(p.uid)||{price:p.price,unit:p.unit}});
 s.prices=priceMap;
 if(active){
  let ix=s.custom.findIndex(p=>p.uid===active.uid);
  s.tile=ix<0?1:ix+6;
  if(ix<0||forcePrice||(!manualPrice&&!s.id&&selectedProduct()?.inShop)){
   s.price=priceMap[s.tile]?.price??'';s.unit=priceMap[s.tile]?.unit||'piece';
   manualPrice=false;
  }
 }
 if(autoSelect&&shared.length&&!dirty&&!s.id&&before<6){
  s.tile=pending.length+6;s.price=shared[0].price;s.unit=shared[0].unit;s.pw=1.22;s.ph=3;
 }
 if(selectedProduct()?.inShop)currentCollection='shop';
 if(s.four)reconcileRoom(forcePrice);
}
function setShopData(rows,auto=false,force=false){
 shared=rows;shopLoaded=true;shopProblem=false;
 const linked=new Set(shared.map(p=>p.uid));
 let marked=false;
 for(const p of catalog)if(!p.published&&linked.has(p.uid)){p.published=true;marked=true}
 if(marked)storeCatalog();
 attachShop(auto,force);renderTiles();renderCalc();draw();refreshPhotoCatalog();if(typeof Studio!=='undefined'&&Studio.active())Studio.changed();
 if(typeof PanelShelf!=='undefined')PanelShelf.update();
}
async function refreshShop(auto=false,openIntro=false){
 if(shopBusy)return;
 const stamp=++requestStamp;
 try{
  const data=await requestCatalog();
  if(stamp!==requestStamp||shopBusy)return;
  if(!Array.isArray(data.panels))throw Error();
  const changed=shopProblem||!shopLoaded||shopOwner!==data.owner||signedIn!==data.signedIn||JSON.stringify(data.panels)!==JSON.stringify(shared);
  shopOwner=data.owner;signedIn=data.signedIn;roomRender18=shopOwner&&data.roomRender===true;
  if(changed)setShopData(data.panels,auto);
  if(openIntro&&!introDone){
   introDone=true;
   const adminVisit=new URLSearchParams(location.search).has('shop')||location.pathname==='/manage';
   if(adminVisit)history.replaceState(null,'',typeof Studio!=='undefined'&&Studio.active()?'./?studio=1':'./');
   if(adminVisit&&shopOwner&&!modal.open&&localProducts().length)reviewLocal();
   else if(adminVisit&&!shopOwner)toast('Магазин ийесиниң аккаунты менен кириң.');
   else if(adminVisit&&shopOwner)toast('Магазин ийеси ретинде кирдиңиз');
  }
 }catch{
  if(stamp===requestStamp){shopProblem=true;renderShopTools();if(typeof PanelShelf!=='undefined')PanelShelf.update()}
 }
}
function renderShopTools(){
 const tools=$('#shopTools');const amount=localProducts().length;
 let controls='';
 if(shopProblem)controls=`<button class="link" data-act="reloadShop">${icon('back')} Каталогты қайта жүклеў</button>`;
 else if(!shopLoaded)controls='<span class="muted">Каталог жүкленип атыр…</span>';
 else if(shopOwner){
  controls=`<span class="ownerLabel">${icon('check')}Магазин ийеси</span>
   ${amount?`<button class="link" data-act="publishLocal">Бурынғы панельлерди жәриялаў (${amount})</button>`:''}
   <a href="${signOutUrl}" target="_top">Шығыў</a>`;
 }else{
  controls=`<a href="${signedIn?signOutUrl:signInUrl}" target="_top">${icon('panel')}${signedIn?'Басқа аккаунтқа өтиў':'Магазин ийеси'}</a>`;
  if(amount)controls+=`<span>Усы браузерде ${amount} жеке панель бар</span>`;
 }
 tools.innerHTML=controls;
 const strip=$('#shopTabs');
 strip.hidden=!shared.length;
 if(shared.length)strip.innerHTML=`<div class="seg"><button data-act="shopTab" aria-pressed="${currentCollection==='shop'}">Магазин (${shared.length})</button><button data-act="examplesTab" aria-pressed="${currentCollection==='examples'}">Үлгилер${amount?' ҳәм жеке':''}</button></div>${shopOwner?btn('uploadTile','Қосыў','plus','green'):''}`;
}
function drawSamples(){
 const list=s.custom.map((t,i)=>i+6);
 const inStore=shared.length&&currentCollection==='shop';
 const indices=inStore?list.filter(i=>s.custom[i-6].inShop):[...list.filter(i=>!s.custom[i-6].inShop),0,1,2,3,4,5];
 const labels=names();
 const html=indices.map(i=>{
  const p=s.custom[i-6],n=labels[i],rate=p?.inShop?(p.price!==''&&p.price>0?money(p.price)+(p.unit==='area'?' / м²':''):'Баҳа сораў'):'';
  return `<button class="sample" data-act="tile" title="${esc(n)}" data-index="${i}" aria-pressed="${s.tile===i}">
   <span class="swatch"><img alt="" src="${esc(texture(i))}" loading="lazy">${s.tile===i?'<em>'+icon('check')+'</em>':''}</span>
   <span class="sampleName">${esc(n)}</span>${rate?'<span class="tilePrice">'+esc(rate)+'</span>':''}</button>`
 }).join('');
 const area=$('#tiles');area.classList.toggle('shopGrid',!!inStore);
 area.innerHTML=html+(inStore?'':`<button class="sample" data-act="uploadTile" aria-label="Өз панелимди қосыў"><span class="swatch plus">${icon('plus')}</span><span class="sampleName">Қосыў</span></button>`);
 const del=$('#delTile'),p=selectedProduct();
 del.hidden=!p||!!p.inShop;
 if(!del.hidden)del.querySelector('span').textContent=tileName()+' · Жеке панельди алып таслаў';
 const bar=$('#productActions');
 bar.hidden=!sharedProduct()||!inStore||!shopOwner;
 if(!bar.hidden)bar.innerHTML=`<button class="link" data-act="renameShared">${icon('edit')}Атын ҳәм баҳасын өзгертиў</button><button data-act="hideShared" class="link red">${icon('trash')}Алып таслаў</button>`;
 renderShopTools();
}
function showPriceTools(){
 const entry=sharedProduct(),box=$('#priceTools');if(!box)return;
 box.hidden=!entry;if(!entry)return;
 const changed=s.price!==entry.price||s.unit!==entry.unit;
 box.innerHTML=`<span>${esc(entry.name)} · ${entry.price?money(entry.price)+' / '+(entry.unit==='area'?'м²':'дана'):'Баҳа көрсетилмеген'}</span>
 ${changed?(shopOwner?`<button class="link" data-act="sharePrice">${icon('save')} Баҳаны жәриялаў</button>`:`<button class="link" data-act="resetPrice">Магазин баҳасына қайтыў</button>`):''}`;
}
function reviewLocal(){
 if(!shopOwner||!localProducts().length)return;
 const studioRates=safeLoad('studioPrices')||{};
 transferQueue=localProducts().map(p=>{const r=studioRates['p:'+p.uid];return r?{...p,price:r.price,unit:r.unit}:{...p}});
 const rows=transferQueue.map((p,i)=>`<label class="transferRow"><input type="checkbox" value="${i}" checked><img alt="" src="${esc(p.src)}"><span><b>${esc(p.name)}</b><small>${p.price?money(p.price)+' / '+(p.unit==='area'?'м²':'дана'):'Баҳа көрсетилмеген'}</small></span></label>`).join('');
 dialog('Бурынғы панельлер',`<p class="muted">Белгиленген панельлердиң сүўретлери, атлары ҳәм баҳалары силтемеси бар ҳәр кимге көринеди.</p><div class="batchRows">${rows}</div><div id="batchError" class="error"></div>`,btn('close','Жабыў','','soft')+btn('publishSelected','Жәриялаў','check'));
}
async function publishEntries(entries){
 if(!shopOwner||shopBusy||!entries.length)return;
 shopBusy=true;++requestStamp;
 const body=$('#batchError');
 if(body)body.textContent='';
 $$('#modal button').forEach(b=>b.disabled=true);
 const out=[];let failed=null;
 for(const p of entries){
  if(body)body.textContent='Жүкленип атыр · '+(out.length+1)+' / '+entries.length;
  try{
   const data=await requestCatalog('POST','',{uid:p.uid,name:p.name,src:p.src,price:p.price,unit:p.unit});
   if(!data?.panel)throw Error();
   out.unshift(data.panel);
  }catch(e){failed=e;break}
 }
 const first=out.at(-1);
 if(modal.open)closeDialog();
 if(out.length){
  setShopData([...out,...shared.filter(row=>!out.some(o=>o.uid===row.uid))]);
  currentCollection='shop';manualPrice=false;
  selectTile(6+s.custom.findIndex(t=>t.uid===first.uid));renderTiles();renderCalc();draw();
 }
 shopBusy=false;
 if(failed)toast((out.length?out.length+' панель жәрияланды. ':'')+shopMessage(failed.code));
 else toast(out.length+' панель ҳәммеге көринеди.');
 await refreshShop();
}
async function updateShared(p,fields,remove=false){
 if(!shopOwner||shopBusy||!p)return;
 shopBusy=true;++requestStamp;
 try{
  let data=await requestCatalog(remove?'DELETE':'PATCH',p.uid,{...fields,rev:p.rev});
  if(!data.ok)throw Error();
  if(modal.open)closeDialog();
  manualPrice=false;
  setShopData(remove?shared.filter(a=>a.uid!==p.uid):shared.map(a=>a.uid===p.uid?data.panel:a),false,true);
  if(remove&&shared.length){selectTile(s.custom.findIndex(k=>k.inShop)+6);renderTiles();renderCalc();draw()}
  toast(remove?'Панель ортақ каталогтан алынды.':'Каталог жаңаланды. Өзгерислер ҳәммеге көринеди.');
 }catch(e){if(modal.open)closeDialog();toast(shopMessage(e.code))}
 finally{shopBusy=false;await refreshShop()}
}
function editShared(){
 let p=sharedProduct();if(!p||!shopOwner)return;
 dialog('Панельди өзгертиў',`<label class="field">Панель аты<span class="input"><input id="editName" maxlength="60" value="${esc(p.name)}"></span></label>
  ${field('Баҳа, сум','shopPrice',p.price,'',true,'Кейин киритиўге болады')}
  ${drop('editUnit','Баҳа бирлиги',[['piece','сум / дана'],['area','сум / м²']],p.unit)}
  <div class="error" id="editError"></div>`,btn('close','Бийкарлаў','','soft')+btn('applyEdit','Жәриялаў','save'));
}
async function shopAction(a){
 switch(a){
 case 'shopTab':case 'examplesTab':currentCollection=a==='shopTab'?'shop':'examples';renderTiles();break;
 case 'publishLocal':reviewLocal();break;
 case 'publishSelected':{
  const entries=$$('.transferRow input:checked').map(el=>transferQueue[+el.value]);
  if(!entries.length){$('#batchError').textContent='Кеминде бир панельди белгилең.';break}
  await publishEntries(entries);break;
 }
 case 'hideShared':{
  const p=sharedProduct();if(!p||!shopOwner)return;
  confirmAction('Панельди алып таслаў',p.name+' панелин ортақ каталогтан алып таслайсыз ба? Басқалар оны енди көрмейди.',()=>updateShared(p,{},true),'Алып таслаў');break;
 }
 case 'renameShared':editShared();break;
 case 'applyEdit':{
  const price=sanitize($('[data-key=shopPrice]')),name=$('#editName').value.trim();
  if(!name||price==='!'){$('#editError').textContent='Атын ҳәм баҳасын тексериң.';break}
  await updateShared(sharedProduct(),{name,price,unit:$('[data-key=editUnit]').value});break;
 }
 case 'reloadShop':await refreshShop(true);break;
 case 'resetPrice':{
  const p=sharedProduct();if(!p)return;s.price=p.price;s.unit=p.unit;manualPrice=false;recordDesign(true);renderCalc();break
 }
 case 'sharePrice':{
  if(s.price==='!'){toast('Баҳаны тексериң.');break}
  await updateShared(sharedProduct(),{price:s.price,unit:s.unit});break;
 }
 }
}
modal.addEventListener('cancel',e=>{if(shopBusy)e.preventDefault()});

