// Manual photo tracing. Edits are staged here until Apply.
async function openTrace(api){
 const {slots,index,picture:original}=api;
 const id=k=>document.getElementById('tr'+k);
 const button=(key,label,ic='',attrs='')=>'<button type="button" data-tr="'+key+'" '+attrs+'>'+(ic?icon(ic):'')+'<span>'+label+'</span></button>';
 const viewButtons=button('draw','Сызыў','edit')+button('before','Алдын')+button('clean','Таза фото')+button('after','Кейин')+button('plan','Чертёж ҳәм есап','ruler');
 const fields='<input id="trPhoto" hidden type="file" accept="image/*"><input id="trFile" hidden type="file" accept=".json,application/json">';
 const picker=button('file','Сызылманы ашыў','folder','class="btn soft"');
 let loadJob=0;
 function detect(img){
  const cv=imageAt(img,700),data=cv.getContext('2d').getImageData(0,0,cv.width,cv.height);
  const trace=traceDetect(data,slots,index);
  if(!trace?.planes.length||!trace.planes.every(p=>slots.includes(p.slot)&&traceSimple(p.points)))throw Error('trace');
  trace.autoOutline=true;return trace
 }
 function loading(picture){
  dialog(api.stage?'Мебель ҳәм автодизайн':api.bill?'Чертёж ҳәм есап':'Өзим сызаман','<div id="trStart">'+fields+
    '<button class="trDrop" type="button" data-tr="photo">'+icon('image')+'<b>Бөлмениң фотосын қосың</b><span>Бир фотода бирнеше дийўалды сызыўға болады.</span></button>'+
    '<label class="trAuto"><input id="trAuto" type="checkbox" checked><span>Дийўалларды автомат сызыў</span></label>'+
    '<label class="trAuto"><input id="trDeclutter" type="checkbox" checked><span>Саты ҳәм артықша затларды алып таслаў</span></label>'+
    '<div class="trPick">'+button('photo','Фото таңлаў','camera','class="btn green"')+picker+button('sample','Үлгиде сынаў','image','class="btn soft"')+'</div><div id="trLoad" role="status"></div><small>Клиенттиң фотосы ҳәм сызылмасы тек усы браузерде өңленеди.</small></div>','',true);
  modal.scrollTop=0;
  const start=id('Start');
  const load=async(file,json=false)=>{
   const token=++loadJob;
   id('Load').textContent='Сүўрет ашылып атыр…';
   try{
    let p;
    if(file==='sample'){
     const image=await readImage(roomUrls[0]),sample=buffer(image.width,image.height);
     sample.drawImage(image,0,0);p={room:3,photo:sample.canvas.toDataURL('image/jpeg',.94)}
    }else p=!file?picture:json?await traceImport(file,slots):{room:3,photo:await readUpload(file,1600)};
    const img=await readImage(p.photo);
    await api.ready();
    if(token!==loadJob||!start.isConnected||!modal.open)return;
    const cleanup=!p.cleanOriginal&&!p.trace?.cleaned&&(file?id('Declutter').checked&&(!json||api.clean):api.clean);
    if(!p.trace?.planes?.length&&((file&&!json&&id('Auto').checked)||cleanup)){
     try{p.trace=detect(img);p.autoTrace=true}catch{p.traceError=true}
    }
    const before=p.cleanOriginal?await readImage(p.cleanOriginal):img;
    const decor=new Map();
    for(const k of new Set(validItems18(p.items18).map(m=>m.item)))decor.set(k,await readImage(k+'.webp'));
    if(token===loadJob&&start.isConnected&&modal.open)await editor(p,img,before,cleanup&&!p.traceError,decor)
   }catch(err){
    if(!start.isConnected||token!==loadJob)return;
    id('Load').textContent=err.message==='slots'?'Бул сызылма ушын алты дийўаллы бөлмени таңлаң.':json?'Сызылма ашылмады. Bambuk Studio JSON файлын таңлаң.':'Сүўрет жүкленбеди. JPG, PNG ямаса WebP файлын таңлаң.'
   }
  };
  id('Auto').onchange=e=>{if(!e.target.checked)id('Declutter').checked=false};
  id('Declutter').onchange=e=>{if(e.target.checked)id('Auto').checked=true};
  start.onclick=e=>{
   const k=e.target.closest('[data-tr]')?.dataset.tr;
   if(k==='sample')return load('sample');
   if(k==='photo')id('Photo').click();
   if(k==='file')id('File').click()
  };
  for(const key of ['Photo','File'])id(key).onchange=e=>{
   const file=e.target.files[0];e.target.value='';if(file)return load(file,key==='File')
  };
  start.ondragover=e=>e.preventDefault();
  start.ondrop=e=>{e.preventDefault();const file=e.dataTransfer?.files[0];if(file)return load(file,/\.json$/i.test(file.name))};
  if(picture?.photo)return load()
 }
 function editor(picture,img,before,startClean,decor){
  const initial=picture.trace?.planes?.length?clone(picture.trace):{planes:[],holes:[]};
  const preset=picture.presetData||{stock:[],choices:{},art:[]};
  const art=new Map([...api.images(),...preset.art]),undo=[],redo=[];
  let materials=[...preset.stock,...api.items()];
  let state={trace:initial,items18:validItems18(picture.items18),choices:clone(preset.choices),selected:initial.planes.length?0:-1,hole:false};
  let mode=initial.planes.length?'edit':'wall',view='draw',draft=[],drag=null,hover=null,zoom=1,rendered=null,pending=false,err='';
  let nextSlot=slots[index],free=false,sheet=null,part=-1;
  if(picture.autoTrace)undo.push({trace:{planes:[],holes:[]},items18:validItems18(picture.items18),choices:{},selected:-1,hole:false});
  if(picture.presetData)view='after';
  if(picture.traceError)err='Дийўал табылмады. Шегин қол менен сызың.';
  const slotNumber=slot=>slots.indexOf(slot);
  const wallText=slot=>slotNumber(slot)<0?'Дийўалды таңлаң':(slotNumber(slot)+1)+'-дийўал';
  const list=()=>state.hole?state.trace.holes:state.trace.planes;
  const selected=()=>list()[state.selected];
  const path=()=>state.hole?selected():selected()?.points;
  const slot=()=>mode==='wall'?nextSlot:mode==='hole'||state.hole?undefined:selected()?.slot;
  const hasPlane=()=>state.trace.planes.length>0;
  const visible=()=>state.trace.planes.some(q=>slots.includes(q.slot));
  const chooseFree=()=>slots.find(k=>!state.trace.planes.some(p=>p.slot===k))??slots[index];
  const models=()=>api.models(state.choices,preset.stock);
  const versions=new Map();
  let revision=0,brush=null,note='';
  if(picture.cleanOriginal&&initial.planes.length){
   const cuts=picture.cleanCuts||[];
   undo.push({...clone(state),trace:{...clone(initial),holes:initial.holes.concat(cuts)}});
   state.cleanup=++revision;
   versions.set(revision,{canvas:img,stored:picture.photo,selection:picture.cleanMask,cuts});
   img=before;view='after'
  }
  const current=()=>versions.get(state.cleanup);
  const background=()=>current()?.canvas||img;
  const outputPhoto=()=>current()?(current().stored||background().toDataURL('image/jpeg',.96)):(picture.cleanOriginal||picture.photo);
  function cleanTrace(){
   const t=hasPlane()?clone(state.trace):detect(img);
   if(current())t.holes.push(...current().cuts);
   return t
  }
  function useCleanup(t,result){
   saveStep();
   const cuts=result.removed.map(i=>t.holes[i]);
   state.trace=result.trace;
   if(result.canvas){
    state.cleanup=++revision;versions.set(revision,{canvas:result.canvas,mask:result.mask,cuts});
    if(versions.size>4){
     const oldest=versions.keys().next().value;
     versions.delete(oldest);
     for(let k=undo.length-1;k>=0;k--)if(undo[k].cleanup===oldest)undo.splice(k,1)
    }
   }else delete state.cleanup;
   brush=null;select(0);view='after';pan=false;active('pan',false);cv.style.touchAction='none';
   repaint()
  }
  function prepareBrush(t,mask){
   const ctx=cleanSelection16(mask,img.width,img.height);
   brush={ctx,keep:false,t,prev:view};
   view='mask';pan=false;active('pan',false);cv.style.touchAction='none';
   id('Side').scrollTop=0
  }
  async function declutter(action){
   if(draft.length||pending)return;
   pending=true;note='';update();
   try{
    await new Promise(resolve=>setTimeout(resolve,24));if(!alive())return;
    const w=img.width,h=img.height,t=brush?.t||cleanTrace();
    if(action==='brush'){
     const prev=current();
     if(prev?.selection&&!prev.mask){
      const saved=await readImage(prev.selection);if(!alive())return;
      const data=rgb(saved).data;
      prev.mask=Uint8Array.from({length:w*h},(_,i)=>data[i*4+3])
     }
     const mask=prev?.mask||cleanDetect16(rgb(img).data,w,h,t).mask;
     prepareBrush(t,mask);return
    }
    if(action==='finishBrush'){
     const data=brush.ctx.getImageData(0,0,w,h).data,mask=new Uint8Array(w*h);
     let count=0;
     for(let i=0;i<mask.length;i++)if(data[i*4+3]>=96){mask[i]=255;count++}
     if(count>w*h*.85){err='Киширек жерди белгилең.';return}
     const removed=cleanHoles16(mask,w,h,t.holes);
     const trace={...t,holes:t.holes.filter((_,i)=>!removed.includes(i))};
     useCleanup(t,{canvas:count?cleanRestore16(img,t,mask):null,mask,removed,trace});
     return
    }
    const result=cleanPhoto16(img,t);
    if(result){useCleanup(t,result);return}
    if(!hasPlane()){saveStep();state.trace=t;select(0)}
    view='after';repaint();
    note='Артықша зат табылмады. Керек болса «Қол менен тазалаў» түймесин басың.'
   }catch{
    err='Фото тазаланбады. Дийўал шегин тексерип, қайта көриң.';
    repaint()
   }finally{pending=false;if(alive())update()}
  }
  function touchBrush(p){
   const {ctx,keep}=brush,w=img.width,h=img.height;
   const r=(+id('Radius').value||32)*w/boxW/2,prev=drag.last||p;
   ctx.globalCompositeOperation=keep?'destination-out':'source-over';
   ctx.strokeStyle=ctx.fillStyle='rgb(246,53,27)';ctx.lineWidth=r*2;ctx.lineCap='round';
   ctx.beginPath();ctx.moveTo(prev[0]*w,prev[1]*h);ctx.lineTo(p[0]*w,p[1]*h);ctx.stroke();
   ctx.beginPath();ctx.arc(p[0]*w,p[1]*h,r,0,2*Math.PI);ctx.fill();
   drag.last=p;paint()
  }
  const plainPhoto=limit=>tracePaint(background(),state.trace,models(),art,api.options,slots,limit);
  function project(limit){
   const base=plainPhoto(limit);
   if(!state.items18?.length)return base;
   const out=buffer(base.width,base.height).canvas;
   photoPaint18(out,base,state.items18,decor);return out
  }
  async function arrangePhoto(act){
   if(!visible()||draft.length||pending)return;
   if(act==='chat')return chatPhoto18(project(2400),api.lang,'custom');
   const base=plainPhoto(2400);
   const load=async k=>{
    if(!decor.has(k))decor.set(k,await readImage(k+'.webp'));
    return decor.get(k)
   };
   const items=act==='stage'?autoItems18(base,state.trace):state.items18;
   await photoArrange18({base,items,load,lang:api.lang,trace:state.trace,style:act==='stage'?'living':'custom',
    onSave:list=>{if(!alive())return;saveStep();state.items18=list;view='after';repaint();update()}
   })
  }
  const slotOptions=slots.map((k,i)=>'<option value="'+k+'">'+(i+1)+'-дийўал</option>').join('');
  const tools=button('auto','Автосызыў','edit')+button('wall','Дийўал','plus')+button('hole','Бос қалдырыў','x')+button('edit','Дүзетиў','edit');
  const ico=(k,name,sym)=>button(k,sym,'','aria-label="'+name+'" title="'+name+'"');
  dialog('Өзим сызаман','<div id="trEditor">'+
   '<div class="trToolbar"><div class="trTools">'+tools+'</div><div class="trView">'+viewButtons+'</div></div>'+
   '<div class="trBoard"><div class="trMain">'+
    '<div class="trPaper" id="trPaper"><div id="trStage"><canvas id="trCanvas" tabindex="0" aria-label="Панель қойылатуғын жер"></canvas></div></div>'+
    '<div class="trNav">'+ico('minus','Киширейтиў','−')+button('fit','100%')+ico('plus','Үлкейтиў','+')+
     button('pan','Жылжытыў','expand')+button('undo','Кери','back')+ico('redo','Қайталаў','↷')+'</div>'+
    '<div id="trHint" role="status"></div>'+
   '</div><aside id="trSide">'+
    '<div id="trCleanTools">'+button('stage','Автодизайн','auto')+button('furnish','Мебель','sofa')+button('chat','ChatGPT ↗')+button('cleanup','Артықша затларды алып таслаў','auto')+button('brush','Қол менен тазалаў','edit')+'</div>'+
    '<section id="trCleaner" hidden><b>Қол менен тазалаў</b><div>'+button('erase','Алып таслаў')+button('keep','Сақлап қалыў')+'</div>'+
     '<label for="trRadius">Қәлемниң жуўанлығы</label><input type="range" min="4" max="100" value="32" id="trRadius">'+
     button('resetBrush','Белгилерди тазалаў')+button('finishBrush','Тазалаў ҳәм дизайн','auto','class="btn green"')+button('cancelBrush','Бийкарлаў')+'</section>'+
    '<section id="trMeasure" hidden>'+button('sheet','Чертёж ҳәм есапты сақлаў','download','class="btn green"')+
     '<div id="trSizes" class="quoteBox17"></div><small>Баҳа усы жойбар ушын ғана өзгереди.</small></section>'+
    '<div id="trMode">'+button('point','Ноқатлар')+button('free','Қол менен')+'</div>'+
    '<div id="trFinish">'+button('finish','Сызықты жабыў','check','class="btn green"')+button('stop','Тоқтатыў','','class="btn soft"')+'</div>'+
    '<div id="trLayers"></div>'+
    '<label id="trBind"><b>Дийўал</b><span class="stSel"><select id="trSlot" aria-label="Дийўалды таңлаң">'+slotOptions+'</select>'+icon('down')+'</span></label>'+
    '<label id="trBand" hidden><span>Бөлек</span><span class="stSel"><select id="trPart"></select>'+icon('down')+'</span></label>'+
    '<div id="trStock"><div class="trCaption"><b>Панель</b><small id="trName" translate="no"></small></div><div id="trTiles"></div></div>'+
    '<div class="trDel">'+button('vertex','Ноқатты өшириў')+button('remove','Өшириў','trash')+'</div>'+
   button('replace','Басқа фото','camera','class="trSwap"')+'</aside></div>'+
   '<div class="trNote"><span>Сызылмада фото, өлшемлер, панель үлгилери ҳәм өзиңиз жазған баҳалар сақланады.</span></div>'+
   '<div class="trBottom">'+button('export','Сызылманы сақлаў','folder')+button('image','Сүўретти сақлаў','download')+
    button('cancel','Бийкарлаў','','class="btn soft"')+button('apply','Қолланыў','check','class="btn green"')+'</div></div>','',true);
  modal.scrollTop=0;
  const root=id('Editor'),cv=id('Canvas'),c=cv.getContext('2d'),paper=id('Paper'),stage=id('Stage');
  const tool=k=>root.querySelector('[data-tr="'+k+'"]');
  const active=(key,on)=>tool(key).setAttribute('aria-pressed',String(on));
  const disable=(key,on)=>tool(key).disabled=!!on;
  const alive=()=>modal.open&&root.isConnected&&root===id('Editor');
  cv.width=img.width;cv.height=img.height;
  let vertex=-1,pan=false,boxW=1,boxH=1;
  const sections=k=>models()[slotNumber(k)]?.bands||[];
  const currentKey=k=>part>=0?sections(k)[part]?.key:state.choices[k]??api.single(slotNumber(k));
  id('Part').onchange=e=>{part=+e.target.value;update()};
  const getMat=k=>materials.find(m=>m.key===k);
  const tags=()=>state.trace.planes.map((p,i)=>button('select',wallText(p.slot)+' · '+(i+1),'','data-n="'+i+'" aria-pressed="'+(!state.hole&&state.selected===i&&mode==='edit')+'"')).join('')+
    state.trace.holes.map((_,i)=>button('cut','Бос орын · '+(i+1),'','data-n="'+i+'" aria-pressed="'+(state.hole&&state.selected===i&&mode==='edit')+'"')).join('');
  const tiles=()=>id('Tiles').innerHTML=materials.map((m,i)=>'<button type="button" data-tr="mat" data-n="'+i+'" title="'+esc(m.name)+'"><img loading="lazy" alt="" src="'+esc(m.src)+'"><span translate="no">'+esc(m.name)+'</span></button>').join('');
  tiles();
  root.refreshCatalog=async()=>{
   await api.ready();if(!alive())return;
   materials=[...preset.stock,...api.items()];for(const [k,v] of api.images())art.set(k,v);
   tiles();if(!drag){if(view==='plan'&&quoteValid)sheet=null;repaint();update()}
  };
  function layout(){
   const r=paper.getBoundingClientRect(),k=Math.min(r.width/cv.width,r.height/cv.height);
   if(!(k>0))return;
   boxW=cv.width*k*zoom;boxH=cv.height*k*zoom;
   stage.style.width=boxW+'px';stage.style.height=boxH+'px';
   tool('fit').textContent=Math.round(zoom*100)+'%';disable('minus',zoom<=1);disable('plus',zoom>=6);
   disable('pan',zoom<=1);if(zoom<=1)pan=false;active('pan',pan);
   cv.style.touchAction=pan?'pan-x pan-y':'none';cv.style.cursor=pan?'grab':view==='draw'||brush?'crosshair':'default';
   paint()
  }
  function zoomTo(z,e){
   const r=cv.getBoundingClientRect(),f=paper.getBoundingClientRect();
   const x=e?.clientX??(f.left+f.width/2),y=e?.clientY??(f.top+f.height/2);
   const u=(x-r.left)/r.width,v=(y-r.top)/r.height;
   zoom=clamp(z,1,6);layout();
   const b=cv.getBoundingClientRect();
   paper.scrollLeft+=(b.left+u*b.width-x);paper.scrollTop+=(b.top+v*b.height-y)
  }
  function drawPath(points,col,closed,dots,focus=false){
   if(!points?.length)return;
   c.beginPath();points.forEach(([x,y])=>c.lineTo(x*boxW,y*boxH));
   if(closed)c.closePath();
   c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#13291d88';c.stroke();
   c.lineWidth=2;c.strokeStyle=col;c.stroke();
   if(closed){c.fillStyle=col+'1c';c.fill()}
   if(dots)points.forEach(([x,y],i)=>{
    c.beginPath();c.arc(x*boxW,y*boxH,i===0&&!closed?7:focus&&vertex===i?6:4.5,0,Math.PI*2);
    c.fillStyle=focus&&vertex===i?'#ff7b35':col;c.fill();c.strokeStyle='#fff';c.lineWidth=1.8;c.stroke()
   })
  }
  let quoteUI=null,quoteValid=true,quoteTimer=0;
  // Material proportions belong to the chosen design, not the example
  // room geometry. Never silently use a demonstration price for a quote.
  function quoteDesign(){
   return models().map(face=>({...face,bands:face.bands.map(b=>{
    const source=getMat(b.key);
    const matched=source?.src&&materials.find(m=>m.inShop&&m.src===source.src);
    const real=matched||source;
    return {...b,price:real?.example&&!real.tayhu&&Number(real.price)===(b.kind==='rail'?95000:350000)?0:(real?.price??b.price),
      unit:real?.unit||b.unit,example:false}
   })}))
  }
  function fieldSheet(){
   const sizes=state.trace.measures||{},design=quoteDesign();
   const measured=slots.map(k=>sizes[k]||null);
   const q=quoteData17(state.trace,slots,design);
   const drawing=traceDrawing(state.trace,slots,measured,{width:img.width,height:img.height,lang:api.lang,design,art,dimensions:true});
   return quoteSheet17(drawing,q,api.lang,art)
  }
  function sizeFields(){
   let first=true,saved=false;
   quoteUI=quotePanel17(id('Sizes'),{trace:state.trace,slots,lang:api.lang,art,design:quoteDesign(),ratio:img.width/img.height,
    onChange(data,q,valid){
     quoteValid=valid;
     if(first){first=false;return}
     clearTimeout(quoteTimer);
     if(valid){
      if(!saved){saveStep();saved=true}
      Object.assign(state.trace,data);
      quoteTimer=setTimeout(()=>{
       if(view!=='plan'||!alive()||!quoteValid)return;
       sheet=fieldSheet();update()
      },150)
     }
     err=valid?'':'Есаптағы белгиленген қәтени дүзетиң.';
     update()
    }
   });
   quoteValid=quoteUI.read().valid;
   id('Side').scrollTop=0
  }
  function saveSizes(){
   if(!quoteValid){
    err='Есаптағы белгиленген қәтени дүзетиң.';id('Side').scrollTop=0;update();return false
   }
   clearTimeout(quoteTimer);sheet=fieldSheet();paint();return true
  }
  function startBill(){
   if(!hasPlane())return;
   if(!Object.keys(state.trace.measures||{}).length){
    const keys=slots.filter(k=>state.trace.planes.some(p=>p.slot===k));
    const measures=quoteGuess17(state.trace,keys,img.width/img.height,2.8);
    if(Object.keys(measures).length){
     saveStep();state.trace.measures=measures;
     state.trace.calc={...state.trace.calc,suggested:true};
     if(!state.trace.calc.open){
      const cm=v=>Math.floor(v*100)/100;
      state.trace.calc.open=quoteOpening17(state.trace,keys).filter(o=>measures[o.slot]).slice(0,30).map(o=>{
       const {w,h}=measures[o.slot];
       return {slot:o.slot,x:cm(o.x*w),y:cm(o.y*h),w:cm(o.w*w),h:cm(o.h*h),approx:true}
      }).filter(o=>o.w>0&&o.h>0)
     }
    }
   }
   view='plan';sheet=null;update()
  }
  function bundle(){
   // A drawing may carry the panel swatches used by this photo. Never send
   // external URLs, client data or unedited catalog prices through a drawing file.
   const textures=[],layouts=[],used=new Map(),walls=models();
   for(const k of slots){
    if(!state.trace.planes.some(p=>p.slot===k))continue;
    const w=walls[slotNumber(k)];
    if(w.graphic||!w.bands.every(b=>getMat(b.key)?.key?.startsWith('p:')&&b.kind==='panel'&&/^data:image\/(webp|jpeg|png);base64,/.test(getMat(b.key).src)&&b.w/w.w>=.005))continue;
    const bands=w.bands.map(b=>{
     if(!used.has(b.key)){
      const m=getMat(b.key);used.set(b.key,textures.length);textures.push({name:m.name,src:m.src,unit:m.unit,rate:state.trace.calc?.rates?.[b.key]})
     }
     return [used.get(b.key),b.w/w.w]
    });
    layouts.push({slot:k,bands})
   }
   if(!layouts.length||textures.length>12||textures.some(m=>m.name.length>64||m.src.length>1800000))return;
   const pix=textures.reduce((s,m)=>{const a=art.get(materials.find(t=>m.src===t.src)?.key);return a?s+a.width*a.height:s},0);
   if(pix>9000000||JSON.stringify(textures).length+picture.photo.length>10900000)return;
   return {textures,layouts}
  }
  async function autoTrace(){
   if(draft.length){err='Алды менен сызықты жабың ямаса тоқтатың.';update();return}
   pending=true;update();
   try{
    await new Promise(resolve=>setTimeout(resolve,24));if(!alive())return;
    const trace=detect(background());
    if(state.trace.measures)trace.measures=clone(state.trace.measures);
    if(state.trace.calc)trace.calc=clone(state.trace.calc);
    saveStep();state.trace=trace;select(0);pan=false;cv.style.touchAction='none';active('pan',false);
    repaint()
   }catch{err='Дийўал табылмады. Шегин қол менен сызың.'}
   finally{pending=false;if(alive())update()}
  }
  function setViewSize(){
   if(view==='plan'&&!sheet){sheet=fieldSheet();sizeFields()}
   else if(view!=='plan'){sheet=null;quoteValid=true;clearTimeout(quoteTimer)}
   const target=sheet||img;
   if(cv.width!==target.width||cv.height!==target.height){
    cv.width=target.width;cv.height=target.height;
    zoom=1;pan=false;paper.scrollLeft=paper.scrollTop=0;layout()
   }
  }
  function paint(){
   c.setTransform(1,0,0,1,0,0);
   if(brush){
    c.drawImage(img,0,0,cv.width,cv.height);
    c.globalAlpha=.54;c.drawImage(brush.ctx.canvas,0,0,cv.width,cv.height);c.globalAlpha=1;return
   }
   c.drawImage(view==='plan'&&sheet?sheet:view==='before'?before:view==='clean'?background():rendered||background(),0,0,cv.width,cv.height);
   if(view!=='draw')return;
   if(rendered&&(mode!=='edit'||state.hole)){c.globalAlpha=mode==='hole'?.87:.54;c.drawImage(background(),0,0,cv.width,cv.height);c.globalAlpha=1}
   c.setTransform(cv.width/boxW,0,0,cv.height/boxH,0,0);
   const editing=mode==='edit';
   for(const [i,p] of state.trace.planes.entries()){
    const focus=editing&&!state.hole&&state.selected===i;
    drawPath(p.points,focus?'#00bc8b':'#93f4cc',true,focus,focus)
   }
   for(const [i,p] of state.trace.holes.entries()){
    const focus=editing&&state.hole&&state.selected===i;
    drawPath(p,focus?'#ed621c':'#f1ac70',true,focus,focus)
   }
   if(draft.length){
    drawPath(draft,mode==='wall'?'#00bd85':'#ff7a30',false,!free);
    if(!free&&hover){
     c.setLineDash([5,4]);drawPath([draft.at(-1),hover],mode==='wall'?'#21d09b':'#ff7a30',false,false);c.setLineDash([])
    }
   }
  }
  function repaint(){rendered=visible()?project(1600):null;paint()}
  function update(){
   const plan=view==='plan';setViewSize();
   root.classList.toggle('trPlan',plan);id('Measure').hidden=!plan;
   const drawing=mode!=='edit',isWall=slot()!==undefined&&slots.includes(slot());
   for(const k of ['wall','hole','edit'])active(k,k===mode&&view==='draw');
   for(const k of ['before','after','clean','draw','plan'])active(k,k===view);
   root.classList.toggle('trCleaning',!!brush);id('Cleaner').hidden=!brush;
   tool('clean').hidden=!current()&&!picture.trace?.cleaned;
   active('erase',!!brush&&!brush.keep);active('keep',!!brush?.keep);
   for(const k of ['cleanup','brush','finishBrush'])disable(k,pending||draft.length);
   active('point',!free);active('free',free);
   disable('hole',!hasPlane());disable('edit',!hasPlane());
   disable('finish',draft.length<3);disable('stop',!draft.length&&!hasPlane());
   disable('undo',!undo.length&&!draft.length);disable('redo',!redo.length||draft.length);
   for(const k of ['apply','export','image','after','plan','sheet','stage','furnish','chat'])disable(k,!visible()||draft.length||pending||state.trace.planes.some(p=>!slots.includes(p.slot)));
   if(plan&&!quoteValid)for(const key of ['sheet','apply','export'])disable(key,true);
   disable('auto',pending||draft.length);
   id('Mode').hidden=id('Finish').hidden=!drawing;
   tool('replace').hidden=!!(undo.length||draft.length);id('Slot').disabled=pending;
   id('Bind').hidden=slot()===undefined;id('Stock').hidden=!isWall;
   id('Slot').value=isWall?slot():'';
   const scroll=id('Layers').scrollTop;id('Layers').innerHTML=tags();id('Layers').scrollTop=scroll;
   const parts=isWall&&!drawing?sections(slot()):[];
   id('Band').hidden=parts.length<2;
   if(parts.length<2||part>=parts.length)part=-1;
   if(parts.length>=2){
    const opts='<option value="-1">Пүтин дийўал</option>'+parts.map((p,i)=>'<option translate="no" value="'+i+'">'+(i+1)+' · '+esc(p.name)+'</option>').join('');
    if(id('Part').dataset.items!==opts){id('Part').innerHTML=opts;id('Part').dataset.items=opts}
    id('Part').value=String(part)
   }
   if(isWall){
    const k=currentKey(slot());
    id('Name').textContent=getMat(k)?.name||studioLocalize.text('Ҳәзирги дизайн',api.lang);
    for(const b of id('Tiles').querySelectorAll('button'))b.setAttribute('aria-pressed',String(materials[+b.dataset.n].key===k))
   }
   tool('remove').hidden=drawing||!selected();tool('vertex').hidden=drawing||vertex<0||path()?.length<=3;
   let hint=mode==='wall'?'Панель қойылатуғын дийўалдың мүйешлерин избе-из басың.':'Терезе, кондиционер ямаса басқа заттың шегин сызың.';
   if(!drawing)hint='Ноқатты сүйреп жылжытың. Жаңа ноқат қосыў ушын сызықты басың.';
   if(!drawing&&state.trace.autoOutline)hint='Автомат сызылған шеклерди тексериң. Дүзетиў ушын ноқатты сүйреп жылжытың.';
   else if(free)hint='Саусағыңыз ямаса тышқан менен шегин сызып шығың.';
   else if(draft.length>=3)hint='Биринши ноқатты ямаса «Сызықты жабыў» түймесин басың.';
   if(pan)hint='Фотосүўретти жылжытың. Сызыў ушын «Жылжытыў» түймесин қайта басың.';
   if(view!=='draw')hint=plan?'Өлшемлерди, бос орынларды ҳәм баҳаларды тексериң.':view==='before'?'Алдын':'Кейин';
   if(view==='clean')hint='Таза фото';
   if(brush)hint='Қызыл менен белгиленген жерлер алып тасланады.';
   if(view==='after'&&current())hint='Тазаланған фотоға дизайн қойылды.';
   id('Hint').textContent=err||(pending?'Сүўрет таярланып атыр…':note||hint);id('Hint').classList.toggle('trError',!!err);
   cv.style.cursor=pan?'grab':view==='draw'||brush?'crosshair':'default';paint()
  }
  function saveStep(prev=clone(state)){undo.push(prev);if(undo.length>45)undo.shift();redo.length=0}
  function select(i,hole=false){part=-1;mode='edit';state.selected=i;state.hole=hole;vertex=-1;draft=[];view='draw';hover=null}
  function changeMode(key){
   if(draft.length){view='draw';err='Алды менен сызықты жабың ямаса тоқтатың.';update();return false}
   pan=false;cv.style.touchAction='none';active('pan',false);view='draw';vertex=-1;
   if(key==='wall')nextSlot=chooseFree();
   mode=key;return true
  }
  function finish(){
   if(draft.length>384){err='Ноқатлар жүдә көп. Қысқарақ сызық сызың.';update();return}
   if(!traceSimple(draft)){err='Сызықлар кесилиспесин. «Кери» менен дүзетиң.';update();return}
   const cut=mode==='hole',arr=cut?state.trace.holes:state.trace.planes;
   if(arr.length>=(cut?128:32)){err='Бөлеклер саны шегине жетти.';update();return}
   saveStep();arr.push(cut?draft:{points:draft,slot:nextSlot});
   select(arr.length-1,cut);err='';repaint();update()
  }
  function step(back){
   if(draft.length){draft.pop();view='draw';update();return}
   const from=back?undo:redo,to=back?redo:undo;if(!from.length)return;
   to.push(clone(state));part=-1;state=from.pop();mode=hasPlane()?'edit':'wall';view='draw';vertex=-1;
   if(!hasPlane())nextSlot=slots[index];
   repaint();update()
  }

  const xy=e=>{
   const b=cv.getBoundingClientRect();
   return [clamp((e.clientX-b.left)/b.width,0,1),clamp((e.clientY-b.top)/b.height,0,1)]
  };
  const distance=(a,b)=>Math.hypot((a[0]-b[0])*boxW,(a[1]-b[1])*boxH);
  function nearest(points,p,r){
   let best=-1;
   points.forEach((q,i)=>{const d=distance(q,p);if(d<r){best=i;r=d}});
   return best
  }
  function onLine(points,p,r){
   let index=-1;
   for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length];
    const x=(b[0]-a[0])*boxW,y=(b[1]-a[1])*boxH;
    const t=clamp(((p[0]-a[0])*boxW*x+(p[1]-a[1])*boxH*y)/(x*x+y*y||1),0,1);
    const diff=distance(p,[a[0]+t*x/boxW,a[1]+t*y/boxH]);
    if(diff<r){index=i;r=diff}
   }
   return index
  }
  function inside(points,[x,y]){
   let hit=false;
   for(let i=0,j=points.length-1;i<points.length;j=i++){
    const a=points[i],b=points[j];
    if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit
   }
   return hit
  }
  function snap(p){
   if(mode!=='wall')return p;
   for(const plane of state.trace.planes){
    const i=nearest(plane.points,p,7);
    if(i>=0)return plane.points[i].slice()
   }
   return p
  }
  cv.onpointerdown=e=>{
   if(e.button>0||pending||drag)return;
   if(pan){
    if(e.pointerType==='touch')return;
    drag={id:e.pointerId,kind:'pan',x:e.clientX,y:e.clientY,left:paper.scrollLeft,top:paper.scrollTop};
    cv.setPointerCapture(e.pointerId);return
   }
   if(brush){
    e.preventDefault();drag={kind:'mask',id:e.pointerId};cv.setPointerCapture(e.pointerId);
    touchBrush(xy(e));return
   }
   if(view!=='draw')return;
   e.preventDefault();err='';hover=null;
   const p=xy(e),radius=e.pointerType==='touch'?16:10;
   if(mode!=='edit'){
    if(!free&&draft.length>=3&&distance(draft[0],p)<radius+4){finish();return}
    if(!free&&draft.length&&distance(draft.at(-1),p)<3)return;
    if(draft.length>=384){err='Ноқатлар жүдә көп. Қысқарақ сызық сызың.';update();return}
    draft.push(snap(p));drag={id:e.pointerId,kind:free?'free':'point'};
   }else{
    let j=path()?nearest(path(),p,radius):-1,edge=-1;
    if(j<0&&path())edge=onLine(path(),p,radius*.62);
    if(j<0&&edge<0){
     const h=state.trace.holes.findLastIndex(points=>inside(points,p));
     const i=state.trace.planes.findLastIndex(plane=>inside(plane.points,p));
     if(h>=0)select(h,true);else if(i>=0)select(i);else vertex=-1;
     update();return
    }
    drag={id:e.pointerId,kind:'node',old:clone(state),changed:false};
    if(edge>=0){j=edge+1;path().splice(j,0,p);drag.changed=true}
    vertex=j
   }
   cv.setPointerCapture(e.pointerId);update()
  };
  cv.onpointermove=e=>{
   if(!drag){
    if(mode!=='edit'&&view==='draw'&&draft.length&&!free){hover=xy(e);paint()}
    return
   }
   if(e.pointerId!==drag.id)return;
   const p=xy(e);
   if(drag.kind==='mask'){touchBrush(p);return}
   if(drag.kind==='pan'){paper.scrollLeft=drag.left+drag.x-e.clientX;paper.scrollTop=drag.top+drag.y-e.clientY;return}
   if(drag.kind==='node'){path()[vertex]=p;drag.changed=true}
   if(drag.kind==='point')draft[draft.length-1]=snap(p);
   if(drag.kind==='free'&&draft.length<4096&&distance(p,draft.at(-1))>=2)draft.push(p);
   paint()
  };
  cv.onpointerleave=()=>{if(!drag){hover=null;paint()}};
  cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{
   if(!drag||e.pointerId!==drag.id)return;
   const op=drag;drag=null;
   if(op.kind==='pan')return;
   if(op.kind==='node'&&op.changed){
    if(e.type!=='pointerup'||path().length>384||!traceSimple(path())){
     state=op.old;vertex=-1;err='Сызықлар кесилиспесин. «Кери» менен дүзетиң.'
    }else{saveStep(op.old);repaint()}
   }
   if(op.kind==='free'){
    if(e.type!=='pointerup'){draft=[];update();return}
    draft=traceSimplify(draft,boxW,boxH,2);
    if(draft.length>3&&distance(draft[0],draft.at(-1))<10)draft.pop();
    if(draft.length>=3&&traceSimple(draft)){finish();return}
    draft=[];err='Шегин қайта сызың. Сызықлар кесилиспесин.'
   }
   update()
  };
  cv.ondblclick=e=>{e.preventDefault();if(view==='draw'&&!free&&mode!=='edit'&&draft.length>=3)finish()};
  cv.onwheel=e=>{if(e.ctrlKey||drag)return;e.preventDefault();zoomTo(zoom*(e.deltaY<0?1.25:.8),e)};
  id('Slot').onchange=e=>{
   if(pending)return;
   const k=Number(e.target.value);
   if(!slots.includes(k))return;
   part=-1;if(mode==='wall')nextSlot=k;
   else if(selected()&&!state.hole){saveStep();selected().slot=k;repaint()}
   err='';update()
  };
  async function material(n){
   const m=materials[n],key=slot();if(!m||!slots.includes(key))return;
   pending=true;update();
   try{
    if(!art.has(m.key))art.set(m.key,await readImage(m.src));
    if(!alive())return;
    saveStep();
    if(part>=0){
     const w=models()[slotNumber(key)];
     state.choices[key]=w.bands.map((b,j)=>({key:part===j?m.key:b.key,f:b.w/w.w}))
    }else state.choices[key]=m.key;
    view='draw';repaint()
   }catch{err='Сүўрет ашылмады. Қайта жүклең.'}
   finally{pending=false;if(alive())update()}
  }
  root.onclick=async e=>{
   const b=e.target.closest('[data-tr]');if(!b||b.disabled||pending||drag)return;
   const a=b.dataset.tr,n=Number(b.dataset.n);
   err='';
   note='';
   if(['furnish','stage','chat'].includes(a))return arrangePhoto(a);
   if(a==='cleanup'||a==='brush'||a==='finishBrush')return declutter(a);
   if(brush&&!['plus','minus','pan','fit'].includes(a)){
    if(a==='erase'||a==='keep')brush.keep=a==='keep';
    if(a==='resetBrush')brush.ctx.clearRect(0,0,img.width,img.height);
    if(a==='cancelBrush'){view=brush.prev;brush=null}
    update();return
   }
   if(a==='cancel')return api.back();
   if(a==='auto')return autoTrace();
   if(view==='plan'&&['sheet','apply','export'].includes(a)&&!saveSizes())return;
   if(a==='sheet')return triggerDownload(sheet.toDataURL('image/png'),'Bambuk-Esap.png');
   if(a==='replace')return loading(null);
   if(a==='wall'||a==='hole'||a==='edit'){if(!changeMode(a))return}
   if(a==='free'||a==='point'){
    if(draft.length){err='Алды менен сызықты жабың ямаса тоқтатың.';update();return}
    view='draw';free=a==='free'
   }
   if(a==='undo'||a==='redo')return step(a==='undo');
   if(a==='finish')return finish();
   if(a==='stop'){view='draw';draft=[];hover=null;if(hasPlane())select(0);else mode='wall'}
   if(a==='select'||a==='cut'){
    if(!changeMode('edit'))return;
    select(n,a==='cut')
   }
   if(a==='remove'&&selected()){
    saveStep();list().splice(state.selected,1);
    if(hasPlane())select(0);
    else{state.trace.holes=[];select(-1);mode='wall';nextSlot=slots[index]}
    repaint()
   }
   if(a==='vertex'&&vertex>=0&&path()?.length>3){
    const p=path().filter((_,j)=>j!==vertex);
    if(traceSimple(p)){
     saveStep();path().splice(vertex,1);vertex=-1;repaint()
    }else err='Сызықлар кесилиспесин. «Кери» менен дүзетиң.'
   }
   if(a==='plan'&&view!=='plan')return startBill();
   if(a==='draw'||a==='after'||a==='before'||a==='clean'||a==='plan'){view=a;hover=null}
   if(a==='plus'||a==='minus'||a==='fit')zoomTo(a==='fit'?1:a==='plus'?zoom*1.5:zoom/1.5);
   if(a==='pan'){pan=!pan;layout()}
   if(a==='mat')return material(n);
   if(a==='image'){
    if(view==='clean')triggerDownload(outputPhoto(),'Bambuk-taza.jpg');
    else triggerDownload(project(2400).toDataURL('image/jpeg',.96),'Bambuk-design.jpg')
   }
   if(a==='export'){
    const url=URL.createObjectURL(new Blob([traceFile(outputPhoto(),{...state.trace,cleaned:!!current()||picture.trace?.cleaned},bundle(),state.items18)],{type:'application/json'}));
    triggerDownload(url,'Bambuk-drawing.json');setTimeout(()=>URL.revokeObjectURL(url),30000)
   }
   if(a==='apply'){
    pending=true;update();
    const choices=Object.fromEntries(Object.entries(state.choices).filter(([k])=>state.trace.planes.some(p=>p.slot===Number(k))));
    const updated={...picture,items18:validItems18(state.items18),room:3,confidence:1,trace:clone(state.trace),quad:traceQuad(state.trace.planes[0].points)};
    updated.photo=outputPhoto();
    if(current()){
     const v=current();
     updated.cleanOriginal=picture.cleanOriginal||picture.photo;updated.cleanCuts=v.cuts;
     updated.cleanMask=v.selection||(v.mask&&cleanSelection16(v.mask,img.width,img.height).canvas.toDataURL('image/png'))
    }else{delete updated.cleanOriginal;delete updated.cleanCuts;delete updated.cleanMask}
    delete updated.photoMask;delete updated.exclusions;
    delete updated.presetData;delete updated.autoTrace;delete updated.traceError;
    try{await api.save(updated,choices,preset.stock)}
    catch{pending=false;err='Сақланбады. Қайта көриң.';if(alive())update()}
    return
   }
   update()
  };
  root.onkeydown=e=>{
   if(pending||drag||brush||['SELECT','INPUT'].includes(e.target.tagName))return;
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();step(!e.shiftKey)}
   if(e.key==='Enter'&&e.target===cv&&draft.length>=3){e.preventDefault();finish()}
   if(e.key==='Backspace'&&draft.length){e.preventDefault();step(true)}
  };
  if(typeof ResizeObserver!=='undefined'){
   const resize=new ResizeObserver(()=>{if(alive())layout();else resize.disconnect()});
   resize.observe(paper)
  }
  layout();
  const launch=()=>{
   if(!alive()||!hasPlane())return;
   if(api.bill)startBill();
   else if(api.stage)return arrangePhoto(state.items18?.length?'furnish':'stage')
  };
  if(startClean)return declutter('cleanup').then(launch);
  repaint();update();return launch()
 }
 return loading(original)
}
