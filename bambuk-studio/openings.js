// Coordinates in the project are metres from the bottom left.
// Keep edits local to this dialog, including changes on other walls.
function openingView(o){
 const {photoSrc,...view}=o;return view
}
function defaultOpening(wall,openings,kind){
 const snap=n=>Math.round(n*1000)/1000,door=kind==='door';
 const w=Math.min(door?.9:1.5,wall.w),h=Math.min(door?2.1:1.4,wall.h);
 const y=snap(Math.min(wall.h-h,door?0:.82)),x=snap(Math.min(wall.w-w,door?.15:(wall.w-w)/2));
 const box={kind,w,h,x,y,custom:true,finish:'white',variant:door?'plain':'double'};
 const xs=[x,0,snap(wall.w-w)],ys=[y];
 for(const o of openings){
  xs.push(snap(o.x+o.w+.08),snap(o.x-w-.08),snap(o.x+o.w),snap(o.x-w));
  if(!door)ys.push(snap(o.y+o.h+.05),snap(o.y-h-.05),snap(o.y+o.h),snap(o.y-h))
 }
 if(!door)ys.push(0,snap(wall.h-h));
 for(const Y of ys)for(const X of xs){
  if(X<0||Y<0||X+w>wall.w+.00001||Y+h>wall.h+.00001)continue;
  if(openings.every(o=>o.x>=X+w-.00001||o.y>=Y+h-.00001||o.x+o.w<=X+.00001||o.y+o.h<=Y+.00001))return {...box,x:X,y:Y}
 }
 return box
}
function openFixtureEditor(api){
 const $id=k=>document.getElementById('fx'+k);
 const snap=n=>Math.round(n*1000)/1000;
 const data=api.walls.map(w=>(w.openings||[]).map(o=>({...o,x:num(o.x??0),y:num(o.y??0),w:num(o.w),h:num(o.h)})));
 const art=new Map(api.images),measureNames={w:'Ени',h:'Бийиклиги',x:'Шептен',y:'Полдан'};
 const items=()=>data[index],current=()=>items()[selected];
 const wall=()=>api.models[index],kindName=t=>t==='door'?'Есик':'Терезе';
 const button=(action,label,ic='',attrs='')=>`<button type="button" data-fx="${action}" ${attrs}>${ic?icon(ic):''}${label}</button>`;
 const choice=(action,value,label,chosen,more='')=>button(action,label,'',`data-value="${value}" aria-pressed="${value===chosen}" ${more}`);
 const scaleValue=(n)=>Number.isFinite(n)?String(snap(n*(cm?100:1))):'';
 const norm=(v)=>snap(num(v)/(cm?100:1));
 let index=api.index,selected=api.selected??0,cm=true,busy=false,drag=null,frame=null,base=null,modified=false;
 if(api.add){selected=items().length;items().push(defaultOpening(wall(),items(),api.add));modified=true}
 if(!items().length)selected=-1;
 dialog('Есик ҳәм айна',`<div id="fxEditor">
  <div class="fxTabs" id="fxTabs"></div>
  <div class="fxBody">
   <div class="fxVisual">
    <div class="fxToolbar"><b id="fxSize"></b><div class="fxUnit">${button('cm','см')}${button('metre','м')}</div></div>
    <canvas id="stHoleDemo" tabindex="0" width="1000" height="610" aria-label="Есик ҳәм айна"></canvas>
    <p class="fxHint" id="fxHint"></p>
    <div class="fxNumbers"><span><span>Есик ҳәм терезе</span><b id="fxArea"></b></span><span><span>Таза майдан</span><b id="fxNet"></b></span></div>
   </div>
   <div class="fxSide">
    <div class="fxAdd">${button('door','Есик қосыў','plus')}${button('window','Айна қосыў','plus')}</div>
    <div id="fxList" class="fxList"></div>
    <div id="fxFields"></div>
   </div>
  </div>
  <div id="fxError" role="alert"></div>
  <div class="fxActions">
   <button type="button" data-st="deleteHole" class="link">${icon('trash')}Өшириў</button>
   ${button('cancel',api.back?'Артқа':'Бийкарлаў','','class="btn soft"')}
   <button type="button" data-st="setHole" class="btn green">${icon('check')}Қолланыў</button>
  </div>
  <input id="fxUpload" type="file" accept="image/*" hidden>
 </div>`,'',true);
 modal.scrollTop=0;
 const el=$id('Editor'),canvas=$('#stHoleDemo'),apply=$('[data-st=setHole]'),remove=$('[data-st=deleteHole]');
 const active=()=>modal.open&&el===$id('Editor');
 const status=t=>{$id('Error').textContent=t};
 function tabs(){
  const box=$id('Tabs');
  box.innerHTML=data.map((row,i)=>choice('wall',i,`<span>${i+1}-дийўал</span>${row.length?'<b>'+row.length+'</b>':''}`,index)).join('');
  box.hidden=data.length<2;
  $id('Size').textContent=dec(wall().w)+' × '+dec(wall().h)+' м'
 }
 function selectList(){
  const list=$id('List');
  list.hidden=!items().length;
  list.innerHTML=items().map((o,i)=>choice('pick',i,icon(o.kind)+'<span>'+kindName(o.kind)+'</span> '+(i+1),selected)).join('');
  const picked=list.querySelector('[aria-pressed=true]');
  if(picked&&list.scrollWidth>list.clientWidth)list.scrollLeft=picked.offsetLeft-list.offsetLeft
 }
 function fields(){
  const o=current(),host=$id('Fields');remove.hidden=!o;
  el.querySelector('[data-fx="cm"]').setAttribute('aria-pressed',String(cm));
  el.querySelector('[data-fx="metre"]').setAttribute('aria-pressed',String(!cm));
  $id('Hint').textContent=o?'Орнын өзгертиў ушын сүйрең. Өлшемин өзгертиў ушын мүйештеги ноқатты тартың.':'Есик ямаса айна қосыў ушын түймени басың.';
  if(!o){
   host.innerHTML='<div class="fxEmpty">'+icon('door')+icon('window')+'<span>Бул дийўалда есик ҳәм айна жоқ.</span></div>';
   return
  }
  const door=o.kind==='door',variants=door?[['plain','Тегис'],['classic','Классика'],['glass','Шийшели'],['mirror','Айналы есик']]:[['single','1 бөлек'],['double','2 бөлек'],['triple','3 бөлек']];
  const variant=o.variant||(door?'plain':o.w/o.h>1.52?'triple':o.w/o.h>.62?'double':'single');
  const finishes=[['white','Ақ','#f4f0e7'],['oak','Емен','#cba16d'],['walnut','Жаңғақ','#754833'],['black','Графит','#343737']];
  host.innerHTML=`<div class="fxType">${choice('type','door',icon('door')+'<span>Есик</span>',o.kind)}${choice('type','window',icon('window')+'<span>Айна (терезе)</span>',o.kind)}</div>
   <div class="fxInputs">${Object.entries(measureNames).map(([key,label])=>`<label><span>${label}</span><span class="fxNumber"><input autocomplete="off" maxlength="10" inputmode="decimal" id="fx_${key}" data-fxfield="${key}" value="${scaleValue(o[key])}"><small>${cm?'см':'м'}</small></span></label>`).join('')}</div>
   ${o.photoKey?`<div class="fxOwn"><img alt="" src="${esc(o.photoSrc)}">${button('clearPhoto','Фотоны алып таслаў','trash')}</div>`:`
    <div class="fxChoices">
     <label><span>Модель</span><span class="fxSelect"><select id="fxVariant">${variants.map(([v,label])=>'<option value="'+v+'"'+(v===variant?' selected':'')+'>'+label+'</option>').join('')}</select>${icon('down')}</span></label>
     <div><span>${door?'Тутқа':'Перде'}</span><div class="fxPair">${door?choice('handle','left','Шеп',o.handle||'right')+choice('handle','right','Оң',o.handle||'right'):choice('curtains','no','Жоқ',o.curtains?'yes':'no')+choice('curtains','yes','Бар',o.curtains?'yes':'no')}</div></div>
    </div>
    <div class="fxFinish"><span>Реңи</span>${finishes.map(([key,label,color])=>choice('finish',key,'<i style="background:'+color+'">'+icon('check')+'</i>',o.finish||'white','aria-label="'+label+'" title="'+label+'"')).join('')}<small>${finishes.find(a=>a[0]===(o.finish||'white'))?.[1]||''}</small></div>`}
   ${button('upload',o.photoKey?'Фотоны алмастырыў':'Өз фотомды қосыў','image','class="fxPhoto"')}
   <small class="fxPrivacy">Тек есиктиң ямаса айнаның туўрыдан түсирилген фотосын таңлаң. Фото тек усы жойбарда сақланады.</small>`
 }
 function render(){
  const w=wall(),ctx=canvas.getContext('2d'),o=current();
  if(!frame||!ctx)return;
  const {x,y,width,height,k}=frame;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='#eef1ed';ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(base,x,y,width,height);
  ctx.save();ctx.beginPath();ctx.rect(x,y,width,height);ctx.clip();
  for(const a of items()){
   if(![a.x,a.y,a.w,a.h].every(Number.isFinite)||!(a.w>0&&a.h>0)||a.w>w.w*2||a.h>w.h*2)continue;
   drawFixture(ctx,a.kind,x+a.x*k,y+height-(a.y+a.h)*k,a.w*k,a.h*k,{...a,picture:art.get(a.photoKey)})
  }
  ctx.restore();
  ctx.strokeStyle='#152d2366';ctx.lineWidth=2;ctx.strokeRect(x,y,width,height);
  if(!o||![o.x,o.y,o.w,o.h].every(Number.isFinite)||o.w<=0||o.h<=0)return;
  const X=x+o.x*k,Y=y+height-(o.y+o.h)*k,W=o.w*k,H=o.h*k;
  const ring=apply.disabled?'#b83023':'#fa6b29';
  ctx.lineWidth=5;ctx.strokeStyle=ring;ctx.strokeRect(X,Y,W,H);
  ctx.beginPath();ctx.arc(X+W,Y,16,0,Math.PI*2);ctx.fillStyle=ring;ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='white';ctx.stroke();
  ctx.fillStyle='#173f30';ctx.font='bold 24px Inter, Arial';ctx.textAlign='center';ctx.textBaseline='middle';
  const tag=scaleValue(o.w)+' × '+scaleValue(o.h)+(cm?' см':' м');
  const tw=Math.min(525,ctx.measureText(tag).width+28),tx=clamp(X+W/2,tw/2+6,canvas.width-tw/2-6),ty=Y>58?Y-30:Math.max(27,Y+30);
  ctx.fillRect(tx-tw/2,ty-20,tw,40);ctx.fillStyle='#fff';ctx.fillText(tag,tx,ty,tw-12)
 }
 function resetFrame(){
  const w=wall(),k=Math.min(934/w.w,544/w.h);
  const width=w.w*k,height=w.h*k;
  frame={x:(1000-width)/2,y:(610-height)/2,k,width,height};
  base=studioFace({...w,openings:[]},art,{...api.options,scale:k,maxWidth:940,maxHeight:555,showFixtures:false,lights:true})
 }
 function check(){
  const w=wall(),v=bandBill([{...w,openings:items()}],{includeGlue:false,includeProfiles:false});
  status(v.ok?'':errText[v.error]||'Өлшемлерди тексериң.');
  $id('Area').textContent=v.ok?area(v.openings):'—';
  $id('Net').textContent=v.ok?area(v.net):'—';
  apply.disabled=busy||!v.ok;
  for(const b of el.querySelectorAll('[data-fx=wall],[data-fx=pick],[data-fx=door],[data-fx=window]'))b.disabled=busy||!v.ok;
  render();return v.ok
 }
 function rebuild(wallChanged=false){
  if(wallChanged)resetFrame();
  tabs();selectList();fields();check()
 }
 function change(key,val){
  Object.assign(current(),{[key]:val,custom:true});modified=true
 }
 function updateValues(){
  for(const k in measureNames)$id('_'+k).value=scaleValue(current()[k]);
  check()
 }
 function add(kind){
  if(!check())return;
  selected=items().length;items().push(defaultOpening(wall(),items(),kind));modified=true;rebuild()
 }
 function del(){
  if(!current()||busy)return;
  items().splice(selected,1);selected=Math.min(selected,items().length-1);modified=true;rebuild()
 }
 async function upload(file){
  const o=current();if(!file||!o||busy)return;
  busy=true;el.inert=true;status('Сүўрет ашылып атыр…');
  try{
   const src=await readUpload(file,1350),image=await readImage(src);
   if(!active()||current()!==o)return;
   const key='fixture-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
   art.set(key,image);change('photoKey',key);o.photoSrc=src;
   busy=false;rebuild()
  }catch{if(active())status('Сүўрет жүкленбеди. JPG, PNG ямаса WebP файлын таңлаң.')}
  finally{busy=false;el.inert=false}
 }
 $id('Upload').onchange=e=>{const f=e.target.files?.[0];e.target.value='';return upload(f)};
 el.oninput=e=>{
  const key=e.target.dataset.fxfield;
  if(!key||!current())return;
  change(key,norm(e.target.value));check()
 };
 el.onchange=e=>{
  if(e.target.id==='fxVariant'&&current()){change('variant',e.target.value);check()}
 };
 el.onfocusin=e=>{if(e.target.dataset.fxfield)e.target.select()};
 el.onclick=e=>{
  const b=e.target.closest('button[data-fx]');if(!b||busy||b.disabled)return;
  const a=b.dataset.fx,v=b.dataset.value,o=current();
  if(a==='cancel')return api.back?api.back():closeDialog();
  if(a==='door'||a==='window')return add(a);
  if(a==='wall'){
   if(+v===index||!check())return;
   index=+v;selected=items().length?0:-1;return rebuild(true)
  }
  if(a==='pick'){if(!check())return;selected=+v;return rebuild()}
  if(a==='metre'||a==='cm'){cm=a==='cm';fields();return check()}
  if(!o)return;
  if(a==='upload')return $id('Upload').click();
  if(a==='type'&&v!==o.kind){
   change('kind',v);o.variant=v==='door'?'plain':'double';delete o.photoKey;delete o.photoSrc;
   if(v==='door')o.y=0;
   else if(o.y===0)o.y=snap(Math.min(.82,wall().h-o.h));
  }else if(a==='clearPhoto'){delete o.photoSrc;delete o.photoKey;change('custom',true)}
  else if(a==='handle'||a==='finish'||a==='curtains')change(a,a==='curtains'?v==='yes':v);
  else return;
  fields();check()
 };
 remove.onclick=del;
 apply.onclick=()=>{
  if(busy||!check())return;
  for(let i=0;i<data.length;i++){
   const r=bandBill([{...api.models[i],openings:data[i]}],{includeProfiles:false,includeGlue:false});
   if(!r.ok){index=i;selected=Math.max(0,r.index||0);rebuild(true);return}
  }
  return api.apply(data,index,modified)
 };
 const point=e=>{
  const r=canvas.getBoundingClientRect();
  return {x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height,radius:Math.max(22,16*canvas.width/r.width)}
 };
 function hit(e){
  const {x,y,radius}=point(e),u=(x-frame.x)/frame.k,v=(frame.y+frame.height-y)/frame.k,o=current();
  if(o&&Math.hypot(u-o.x-o.w,v-o.y-o.h)*frame.k<=radius)return {i:selected,resize:true};
  return {i:items().findIndex(t=>u>=t.x&&u<=t.x+t.w&&v>=t.y&&v<=t.y+t.h),resize:false}
 }
 canvas.onpointerdown=e=>{
  if(busy||drag||e.button>0)return;
  const {i,resize}=hit(e);if(i<0)return;
  if(i!==selected){if(!check())return;selected=i;rebuild()}
  const o=current();if(![o.w,o.h,o.x,o.y].every(Number.isFinite))return;
  e.preventDefault();canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,pt:point(e),origin:{...o},resize};
  canvas.style.cursor=resize?'nesw-resize':'grabbing'
 };
 canvas.onpointermove=e=>{
  if(!drag){const a=hit(e);canvas.style.cursor=a.resize?'nesw-resize':a.i>=0?'grab':'default';return}
  if(drag.id!==e.pointerId)return;
  const p=point(e),dx=(p.x-drag.pt.x)/frame.k,dy=(drag.pt.y-p.y)/frame.k;
  const o=drag.origin,w=wall(),cmSnap=v=>Math.round(v*100)/100;
  if(drag.resize){
   change('w',snap(clamp(cmSnap(o.w+dx),.01,w.w-o.x)));change('h',snap(clamp(cmSnap(o.h+dy),.01,w.h-o.y)))
  }else{
   change('x',snap(clamp(cmSnap(o.x+dx),0,Math.max(0,w.w-o.w))));change('y',snap(clamp(cmSnap(o.y+dy),0,Math.max(0,w.h-o.h))))
  }
  updateValues()
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null;canvas.style.cursor='grab'};
 canvas.onkeydown=e=>{
  const o=current(),move={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];
  if(!move||!o)return;e.preventDefault();
  const d=e.shiftKey?.1:.01;
  change('x',snap(clamp(o.x+d*move[0],0,wall().w-o.w)));
  change('y',snap(clamp(o.y+d*move[1],0,wall().h-o.h)));updateValues()
 };
 rebuild(true);
 const missing=new Map();
 for(const list of data)for(const o of list)if(o.photoSrc&&!art.has(o.photoKey))missing.set(o.photoKey,o.photoSrc);
 for(const [key,src] of missing)readImage(src).then(img=>{art.set(key,img);if(active())render()}).catch(()=>{if(active())status('Сүўретти ашыў мүмкин болмады.')});
 api.ready?.().then(images=>{if(!active())return;for(const [key,img] of images)art.set(key,img);resetFrame();render()})
}
