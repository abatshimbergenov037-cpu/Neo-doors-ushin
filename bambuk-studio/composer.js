// Edits a copy until Apply. A design photo is a single decorative image,
// distinct from the repeatable panel stock and never sent to the shop.
function designBands(layout,width){
 let remaining=width;
 const total=layout.reduce((x,b)=>x+b.w,0);
 return layout.map(({key,w},i)=>{
  const size=Math.round((i===layout.length-1?remaining:width*w/total)*1000)/1000;
  remaining-=size;return {key,w:size}
 })
}
function customDesign(api){
 const id=k=>document.getElementById('cd'+k),wall=api.wall;
 const drafts=new Map();
 let graphic=wall.graphic?{...wall.graphic}:null;
 let userPicked=false,photoName='';
 let layout=wall.bands.length>1?'current':'flat',bands=designBands(wall.bands,wall.w);
 const center=list=>{
  const mid=Math.floor(list.length/2);
  if(list[mid].w>=wall.w*.12)return mid;
  return list.findIndex(b=>b.w===Math.max(...list.map(x=>x.w)))
 };
 let slot=api.part>=0&&bands[api.part]?api.part:center(bands),all=false,busy=false,renderVersion=0;
 const original=()=>designBands(wall.bands,wall.w);
 function material(key){return drafts.get(key)||api.find(key)}
 const active=()=>bands[slot].key;
 const upload=(type,label,ic)=>'<button class="cdAdd" type="button" data-cd="'+type+'">'+icon(ic)+'<span>'+label+'</span></button><input id="cd'+type+'" hidden type="file" accept="image/*">';
 const chip=(act,label,extra='')=>'<button type="button" data-cd="'+act+'" '+extra+'>'+label+'</button>';
 const presets=api.names.map((n,i)=>'<option value="'+i+'">'+esc(n)+'</option>').join('');
 dialog('Панель ҳәм дизайн',`
  <div id="cdEditor">
   <div class="cdScope" role="group" aria-label="Дийўаллар">
    ${chip('one',(api.index+1)+'-дийўал','aria-pressed="true"')}${chip('all',api.widths(true).length+' дийўал','aria-pressed="false"')}
   </div>
   <div class="cdGrid">
    <div class="cdLeft">
     <div class="cdFrame"><canvas id="cdView" width="860" height="450" aria-label="Дизайн көриниси"></canvas></div>
     <div class="cdMeta"><b>${dec(wall.w)} × ${dec(wall.h)} м</b><span id="cdTitle" translate="no"></span></div>
     <div class="cdAdds">${upload('Panel','Панель фотосын қосыў','plus')}${upload('Graphic','Дизайн фотосын қосыў','image')}</div>
     <div id="cdGraphicOptions" hidden>
      <div class="cdScope">${chip('center','Ортаға')}${chip('cover','Пүтин дийўал')}${chip('remove',icon('trash'),'aria-label="Дизайн фотосын алып таслаў" title="Дизайн фотосын алып таслаў"')}</div>
      <label id="cdSaveRow" hidden><input type="checkbox" id="cdSaveDesign" checked> Дайын дизайнларға қосыў</label>
      <label id="cdMatchRow" hidden><input type="checkbox" id="cdMatchDesign" checked> Сүўреттен панельлерди есаплаў</label>
      <small>Панель түрин ҳәм бөлеклердиң енин тексериң.</small>
     </div>
    </div>
    <div class="cdRight">
     <label class="cdField"><b>Дизайн</b><span class="cdSelect"><select id="cdLayout">
      <option value="flat">Пүтин дийўал</option>
      ${wall.bands.length>1?'<option value="current">Ҳәзирги дизайн</option>':''}${presets}
     </select>${icon('down')}</span></label>
     <div id="cdParts" class="cdScope"></div>
     <div id="cdDraft" hidden>
      <label class="cdField"><span>Панель аты</span><input id="cdName" maxlength="60" autocomplete="off"></label>
      <label class="cdField"><span>Баҳа, сум</span><input id="cdPrice" inputmode="numeric" data-cash placeholder="Кейин киритиўге болады" autocomplete="off"></label>
     </div>
     <div class="cdMeta"><b>Панель</b><span id="cdPriceText"></span></div>
     <div class="cdTray" id="cdTray"></div>
    </div>
   </div>
   <div id="cdMessage" role="status"></div>
   <div class="cdFoot"><small>Жаңа панель 122 × 300 см. Дизайнды жойбар менен бирге сақлаң.</small>
    <div>${chip('cancel',api.back?'Артқа':'Бийкарлаў','class="btn soft"')}${chip('apply',icon('check')+'<span>Қолланыў</span>','class="btn green" id="cdApply"')}</div>
   </div>
  </div>`,'',true);
 modal.scrollTop=0;
 const editor=id('Editor'),here=()=>modal.open&&editor===id('Editor');
 const find=a=>editor.querySelector('[data-cd="'+a+'"]');
 function press(a,on){find(a).setAttribute('aria-pressed',String(on))}
 function message(s){id('Message').textContent=s}
 function lock(on){
  busy=on;editor.querySelectorAll('button,input,select').forEach(b=>b.disabled=on)
 }
 function tray(){
  const tray=id('Tray'),pos=tray.scrollTop;
  const items=api.items(),mine=items.filter(m=>!m.example),samples=items.filter(m=>m.example);
  mine.unshift(...Array.from(drafts.values()).reverse());
  const group=(label,list)=>!list.length?'':'<strong>'+label+'</strong>'+list.map(m=>
   '<button type="button" data-cd="item" data-key="'+esc(m.key)+'" title="'+esc(m.name)+'" aria-pressed="'+(active()===m.key)+'"><img alt="" loading="lazy" src="'+esc(m.src)+'"><span translate="no">'+esc(m.name)+'</span></button>').join('');
  tray.innerHTML=group('Мениң панельлерим',mine)+group('Үлгилер',samples);
  tray.scrollTop=pos
 }
 function details(){
  const m=material(active()),isDraft=drafts.has(active());
  if(isDraft&&id('Draft').dataset.key!==active()){
   id('Name').value=m.name;id('Price').value=m.priceText||'';
   id('Draft').dataset.key=active()
  }
  id('Draft').hidden=!isDraft;
  id('Title').textContent=m?.name||'';
  id('PriceText').textContent=Number(m?.price)>0?money(m.price)+(m.unit==='area'?' / м²':''):'Баҳа киритилмеген';
  id('GraphicOptions').hidden=!graphic;
  id('SaveRow').hidden=id('MatchRow').hidden=!graphic||!photoName;
  press('center',graphic?.mode==='center');press('cover',graphic?.mode==='cover');
  press('all',all);press('one',!all);
  id('Layout').value=layout;
  const parts=id('Parts');parts.hidden=bands.length===1;
  parts.innerHTML=bands.length===1?'':bands.map((b,i)=>chip('part','Бөлек '+(i+1),'data-i="'+i+'" aria-pressed="'+(i===slot)+'"')).join('');
  const selected=parts.querySelector('[aria-pressed=true]');
  if(selected&&parts.scrollWidth>parts.clientWidth)parts.scrollLeft=selected.offsetLeft-parts.offsetLeft-(parts.clientWidth-selected.offsetWidth)/2;
  id('Tray').querySelectorAll('[data-key]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===active())))
 }
 async function preview(){
  const version=++renderVersion;
  details();message('');id('Apply').disabled=true;
  try{
   const images=new Map(api.images());
   const keys=new Set(bands.map(b=>b.key));
   await Promise.all([...keys].map(async key=>{
    if(!images.has(key))images.set(key,await readImage(material(key).src))
   }));
   if(graphic&&!images.has(graphic.id))images.set(graphic.id,await readImage(graphic.src));
   if(!here()||version!==renderVersion)return;
   const view=api.preview(bands,graphic,material);
   const face=studioFace(view,images,{...api.options,scale:240,maxWidth:920,maxHeight:610,lights:true});
   const canvas=id('View');canvas.width=face.width;canvas.height=face.height;
   canvas.getContext('2d').drawImage(face,0,0);
   id('Apply').disabled=busy
  }catch{
   if(here()&&version===renderVersion)message('Сүўретти ашыў мүмкин болмады.')
  }
 }
 function pick(key){
  userPicked=true;id('MatchDesign').checked=false;
  bands[slot].key=key;
  return preview()
 }
 async function uploadPhoto(type,input){
  const file=input.files?.[0];input.value='';
  if(!file||busy)return;
  ++renderVersion;lock(true);message('Сүўрет ашылып атыр…');
  try{
   const src=await readUpload(file,type==='Panel'?1050:1600);
   if(!here())return;
   if(type==='Panel'){
    userPicked=true;id('MatchDesign').checked=false;
    const name=(file.name||'').replace(/\.[^.]+$/,'').trim().slice(0,60)||'Панель';
    const match=[...drafts.values(),...api.items()].find(m=>m.src===src&&m.name===name);
    if(match)bands[slot].key=match.key;
    else{
     const key='draft-panel-'+drafts.size;
     drafts.set(key,{key,src,name,unit:'piece',price:'',priceText:'',pw:1.22,ph:3,kind:'panel'});
     bands[slot].key=key
    }
    tray();id('Tray').scrollTop=0
   }else{
    photoName=file.name.replace(/\.[^.]+$/,'').trim()||'Дизайн';
    id('MatchDesign').checked=!userPicked;
    graphic={src,mode:'cover',id:'graphic-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10)}
   }
   lock(false);await preview()
  }catch{
   if(here()){lock(false);await preview();if(here())message('Сүўрет жүкленбеди. JPG, PNG ямаса WebP файлын таңлаң.')}
  }
 }
 async function commit(){
  const current=drafts.get(active());
  if(current){
   current.name=id('Name').value.trim();current.priceText=id('Price').value;current.price=sanitize(id('Price'))
  }
  const selected=[...drafts.values()].filter(d=>bands.some(b=>b.key===d.key));
  for(const draft of selected){
   draft.name=draft.name.trim();
   if(!draft.name||draft.price==='!'){
    slot=bands.findIndex(b=>b.key===draft.key);await preview();
    if(!here())return;
    (!draft.name?id('Name'):id('Price')).focus();
    return message('Атын ҳәм баҳасын тексериң.')
   }
  }
  if(bands.some(b=>!material(b.key)?.src))return message('Панель табылмады');
  if(api.widths(all).some(width=>designBands(bands,width).some(b=>b.w<.02)))return message('Бөлектиң ени жүдә киши.');
  lock(true);
  let saved=true;
  try{
   const next=designBands(bands,wall.w);
   if(selected.length){
    const result=await PanelShelf.addPrivate(selected.map(({src,name,price})=>({src,name,price,unit:'piece'})));
    if(!here())return;
    saved=result.saved;
    for(const draft of selected){
     const match=m=>m.src===draft.src&&m.name===draft.name;
     const added=result.items.find(match);
     const key=added?'p:'+added.uid:api.items().find(match)?.key;
     if(!key)throw Error('panel');
     next.forEach(b=>{if(b.key===draft.key)b.key=key})
    }
   }
   if(!here())return;
   await api.apply(next,graphic,all,graphic&&id('SaveDesign').checked?photoName:'',!!(graphic&&photoName),id('MatchDesign').checked);
   if(!saved)toast('Браузерде бос орын жетпеди. Панельлер тек ашық бетте қалады.')
  }catch{
   if(here()){lock(false);message('Сақлаў мүмкин болмады. Браузердеги бос орынды тексериң.')}
  }
 }
 id('Panel').onchange=e=>uploadPhoto('Panel',e.target);
 id('Graphic').onchange=e=>uploadPhoto('Graphic',e.target);
 id('Name').oninput=e=>{const draft=drafts.get(active());if(draft){draft.name=e.target.value;id('Title').textContent=draft.name;const label=id('Tray').querySelector('[data-key="'+draft.key+'"] span');if(label)label.textContent=draft.name}};
 id('Price').oninput=e=>{const draft=drafts.get(active());if(draft){draft.priceText=e.target.value;draft.price=sanitize(e.target);id('PriceText').textContent=draft.price==='!'?'—':draft.price?money(draft.price):'Баҳа киритилмеген'}};
 id('Layout').onchange=e=>{
  const key=active();layout=e.target.value;id('MatchDesign').checked=false;
  bands=layout==='flat'?[{key,w:wall.w}]:layout==='current'?original():api.preset(+layout);
  slot=layout==='current'&&api.part>=0?api.part:center(bands);
  if(userPicked||layout==='flat'||!material(key)?.example)bands[slot].key=key;
  return preview()
 };
 editor.onclick=e=>{
  const b=e.target.closest('button[data-cd]');if(!b||busy)return;
  const a=b.dataset.cd;
  if(a==='cancel')return api.back?api.back():closeDialog();
  if(a==='apply')return commit();
  if(a==='one'||a==='all'){all=a==='all';press('all',all);press('one',!all);return}
  if(a==='Panel'||a==='Graphic'){id(a).click();return}
  if(a==='item')return pick(b.dataset.key);
  if(a==='part'){slot=+b.dataset.i;userPicked=true}
  if(a==='remove')graphic=null;
  if(graphic&&(a==='cover'||a==='center'))graphic={...graphic,mode:a};
  return preview()
 };
 editor.refreshCatalog=()=>{if(here()&&!busy){tray();preview()}};
 tray();return preview()
}
