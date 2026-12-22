// The plan and the perspective use the same footprint in floor metres.
function planPointer18(canvas,e){
 const b=canvas.getBoundingClientRect(),k=Math.min(b.width/canvas.width,b.height/canvas.height);
 const {L,T,S}=canvas.freeTransform;
 return {x:((e.clientX-b.left-b.width/2)/k+canvas.width/2-L)/S,
         z:((e.clientY-b.top-b.height/2)/k+canvas.height/2-T)/S,
         margin:Math.min(.18,(e.pointerType==='touch'?10:4)/(k*S))}
}
function planPick18(items,pt,prefer=-1){
 let best=-1;
 for(let j=0;j<items.length;j++){
  const p=items[j],dx=pt.x-p.x,dz=pt.z-p.z,c=Math.cos(p.a),s=Math.sin(p.a);
  if(Math.abs(c*dx+s*dz)<=p.w/2+pt.margin&&Math.abs(c*dz-s*dx)<=p.d/2+pt.margin){
   best=j;if(j===prefer)break
  }
 }
 return best
}
// Keep the walls, textures and rug cached while moving one item.
function movePlan18(cv,geo,walls,d,art,bg){
 if(!bg){
  bg=document.createElement('canvas');
  const base={...d,free:[],freeSelected:-1};
  if(geo)shapePlan(bg,geo,walls,-1,base,art);else studioPlan(bg,walls,-1,base,art)
 }
 if(cv.width!==bg.width||cv.height!==bg.height){cv.width=bg.width;cv.height=bg.height}
 const c=cv.getContext('2d');
 c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.drawImage(bg,0,0);
 const {L,T,S}=cv.freeTransform=bg.freeTransform;
 drawFreePlan18(c,d,L,T,S);c.restore();return bg
}
function moveRoom18({room,walls,art,lang,scene,apply}){
 const t=(k,u,r)=>lang==='ru'?r:lang==='uz'?u:k;
 const names={bed:t('Кровать','Karavot','Кровать'),sofa:t('Диван','Divan','Диван'),media:t('ТВ зона','TV zona','ТВ-зона'),desk:t('Жумыс столы','Ish stoli','Рабочий стол'),chair:t('Кресло','Kreslo','Кресло'),hall:t('Айна','Ko‘zgu','Зеркало'),olive:t('Өсимлик','O‘simlik','Растение'),shelves:t('Китап шкафы','Kitob javoni','Книжный шкаф'),prints:t('Картиналар','Kartinalar','Картины')};
 const geo=room.shape?wallGeometry(room.shape):null,W=geo?.width||walls[0].w,D=geo?.depth||walls[1].w;
 const defaults=freeList18(walls,{sides:room.interior.sides?.map(({elevations,...side})=>side)},geo);
 let backdrop,items=freeList18(walls,room.interior,geo),idx=items.length?0:-1,drag=null,preview=false,job=0,angle=0,pitch=-.095,model=null,frame=0,edit=null;
 const followsWalls=()=>items.length===defaults.length&&items.every((p,i)=>{
  const q=defaults[i];
  return !p.home&&p.item===q.item&&p.side===q.side&&
   ['x','z','w','d','a'].every(k=>Math.abs(p[k]-q[k])<1e-8)
 });
 const height=p=>vertical18(p,walls[0].h),cm=n=>Math.round(n*100),unit=t('см','sm','см');
 const elevationTitle=t('Бийиклиги','Balandligi','Высота от пола');
 const lower=t('Төмен','Pastga','Ниже'),raise=t('Жоқары','Yuqoriga','Выше');
 const past=[],future=[],deg=a=>(Math.round(a*180/Math.PI)%360+360)%360;
 const act=(key,text,ic='')=>'<button data-mv="'+key+'" type="button">'+(ic?icon(ic):'')+text+'</button>';
 const range=(id,label,max,min,step)=>'<label>'+label+'<output id="mv'+id+'Out"></output><input id="mv'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'"></label>';
 const title=t('Мебельди жайластырыў','Mebelni joylashtirish','Расстановка мебели');
 dialog(title,'<div id="mv18" translate="no"><section><div class="mvTop">'+act('plan',t('Жоқарыдан','Tepadan','Сверху'))+act('preview','3D')+
   act('undo',t('Кери','Orqaga','Назад'),'back')+act('redo','↷')+'</div>'+
   '<div class="mvStage"><canvas id="mvBoard" tabindex="0" aria-label="'+title+'"></canvas></div><div id="mvStatus" role="status"></div></section>'+
   '<aside><div class="mvSel"><select id="mvPick" aria-label="'+title+'"></select>'+act('delete',t('Өшириў','O‘chirish','Удалить'),'trash')+'</div>'+
   '<div class="mvAdjust">'+range('Angle',t('Бурыў','Burish','Поворот'),359,0,1)+range('Size',t('Ени','Eni','Ширина'),5,.1,.01)+
   '<div class="mvVertical">'+range('Elevation',elevationTitle,200,-45,1)+
    '<div class="mvNudge">'+act('lower','− '+lower)+act('floor',t('Полға қойыў','Polga qo‘yish','На пол'))+act('raise','+ '+raise)+'</div></div></div>'+
   '<div class="mvOps">'+act('left','↶ 90°')+act('right','↷ 90°')+act('copy',t('Көшириў','Nusxa','Копия'))+'</div>'+
   '<b>'+t('Мебель қосыў','Mebel qo‘shish','Добавить мебель')+'</b><div class="mvShelf">'+Object.keys(names).map(k=>
   '<button type="button" data-mv="add" data-item="'+k+'"><img src="'+k+'.webp" alt=""><span>'+names[k]+'</span></button>').join('')+'</div></aside>'+
   '<footer>'+act('reset',t('Баслапқы ҳалы','Boshlang‘ich holat','Сбросить'))+act('cancel',t('Бийкарлаў','Bekor qilish','Отмена'))+
   act('apply',t('Қолланыў','Qo‘llash','Применить'),'check')+'</footer></div>','',true);
 modal.scrollTop=0;
 const get=k=>document.getElementById('mv'+k),root=get('18'),cv=get('Board'),pick=get('Pick'),status=get('Status');
 const tool=k=>root.querySelector('[data-mv="'+k+'"]');
 tool('reset').title=t('Мебельдиң орнын, өлшемин ҳәм бийиклигин қайтарыў','Mebelning joyi, o‘lchami va balandligini tiklash','Вернуть исходное положение, размеры и высоту мебели');
 const active=()=>modal.open&&root.isConnected&&root===get('18');
 const fit=p=>{
  fit18(p,geo,W,D);
  if(Number.isFinite(p.elevation))p.elevation=height(p).base;
  return p
 },config=()=>({...room.interior,free:items,floor:room.floor});
 const elevation=get('Elevation');
 elevation.setAttribute('aria-label',elevationTitle);
 tool('lower').title=lower+' · 1 '+unit;
 tool('raise').title=raise+' · 1 '+unit;
 function aim(){
  const p=items[idx];if(!p)return;
  const dx=p.x-(geo?.center.x??W/2),dz=p.z-(geo?.center.z??D/2);
  angle=Math.hypot(dx,dz)<.4?p.a:Math.atan2(dx,-dz);pitch=-.095
 }
 function draw(){
  if(preview){
   if(model){
    const fast=!!(drag||edit);
    furnitureFrame42(cv,model,angle,pitch,fast?740:1320,.60,.86,true,fast)
   }
   return
  }
  const d={...config(),freeSelected:idx};
  backdrop=movePlan18(cv,geo,walls,d,art,backdrop)
 }
 let rebuild=false;
 function schedule(rebuildScene=false){
  rebuild||=rebuildScene;
  if(!frame)frame=requestAnimationFrame(()=>{
   frame=0;
   const changed=rebuild;rebuild=false;
   if(!active())return;
   if(preview&&changed)inside();else draw()
  })
 }
 function controls(list=true){
  const p=items[idx];
  if(list){
   pick.innerHTML=items.length?items.map((o,i)=>'<option value="'+i+'">'+(i+1)+' · '+names[o.item]+'</option>').join(''):'<option>—</option>';
   pick.value=String(idx)
  }
  tool('reset').disabled=!items.length;
  pick.disabled=!items.length;
  for(const k of ['delete','copy','left','right'])tool(k).disabled=!p;
  tool('undo').disabled=!past.length;tool('redo').disabled=!future.length;
  tool('plan').setAttribute('aria-pressed',String(!preview));tool('preview').setAttribute('aria-pressed',String(preview));
  for(const k of ['Angle','Size','Elevation'])get(k).disabled=!p;
  const v=p?height(p):{min:0,max:0,base:0},value=cm(v.base);
  elevation.min=cm(v.min);elevation.max=cm(v.max);elevation.value=value;
  const label=p?(value>0?'+':'')+value+' '+unit:'—';
  get('ElevationOut').textContent=label;
  elevation.setAttribute('aria-valuetext',label);
  tool('lower').disabled=!p||value<=cm(v.min);
  tool('raise').disabled=!p||value>=cm(v.max);
  tool('floor').disabled=!p;
  if(p){
   get('Angle').value=deg(p.a);get('Size').max=Math.max(.18,Math.min(Math.hypot(W,D),Math.max(p.w,furnishings[p.item].w*1.75)));
   get('Size').value=p.w
  }
  get('AngleOut').textContent=p?deg(p.a)+'°':'—';
  get('SizeOut').textContent=p?p.w.toFixed(2)+' '+t('м','m','м'):'—';
  status.textContent=preview?t('Бөлмени бурыў ушын сүйрең. Мебельди «Жоқарыдан» көринисинде жылжытың.','Xonani aylantirish uchun suring. Mebelni «Tepadan» ko‘rinishida joylashtiring.','Проведите по экрану, чтобы повернуть комнату. Перемещайте мебель в режиме «Сверху».'):t('Мебельди таңлап, қалаған жериңизге сүйрең.','Mebelni tanlab, kerakli joyga suring.','Перетащите мебель в нужное место.');
  cv.style.cursor=drag?'grabbing':preview||items.length?'grab':'default'
 }
 function plan(){job++;preview=false;model=null;controls();draw()}
 function syncHeight(){
  // The room surfaces do not change as the object moves vertically. Update
  // live layers, including any changes made while the room was loading.
  for(const part of model?.decor.free||[]){
   const p=items[part.sourceIndex];
   if(p)part.layers[0].base=height(p).base
  }
 }
 async function inside(focus=false){
  if(focus)aim();
  const token=++job;preview=true;model=null;controls();
  status.textContent=t('Көринис таярланып атыр…','Ko‘rinish tayyorlanmoqda…','Подготовка вида…');
  try{
   const next=await scene(clone(config()));
   if(!active()||job!==token)return;
   model=next;syncHeight();controls();draw()
  }catch{
   if(active()&&job===token){plan();status.textContent=t('3D ашылмады.','3D ochilmadi.','Не удалось открыть 3D.')}
  }
 }
 function refresh(focus=false){if(preview)inside(focus);else plan()}
 const snapshot=()=>({items:clone(items),idx});
 function save(old=snapshot()){past.push(old);if(past.length>40)past.shift();future.length=0}
 function step(back){
  const [src,dst]=back?[past,future]:[future,past];
  if(!src.length)return;
  dst.push(snapshot());const prev=src.pop(),refocus=idx!==prev.idx||items.length!==prev.items.length;
  items=prev.items;idx=prev.idx;refresh(refocus)
 }
 function add(p){
  if(items.length>=32){status.textContent=t('32 затқа шекем.','32 tagacha.','До 32 предметов.');return}
  save();fit(p);p.home=furnitureHome18(p);items.push(p);idx=items.length-1;refresh(true)
 }
 function setHeight(value){
  const p=items[idx];if(!p)return;
  const {min,max}=height(p);
  p.elevation=clamp(value/100,min,max);
  if(!preview)return inside(true);
  syncHeight();controls(false);schedule()
 }
 function endEdit(){if(edit){edit=null;schedule()}}
 elevation.oninput=()=>{
  if(!items[idx]||drag)return;
  if(!edit){edit=snapshot();save(edit)}
  setHeight(+elevation.value)
 };
 elevation.onchange=elevation.onblur=endEdit;
 for(const k of ['Size','Angle']){
  const input=get(k);
  input.oninput=()=>{
   const p=items[idx];if(!p)return;
   if(!edit){edit=snapshot();save(edit)}
   if(k==='Angle')p.a=+input.value*Math.PI/180;
   else{p.d*=+input.value/p.w;p.w=+input.value}
   fit(p);controls(false);
   schedule(preview)
  };
  input.onchange=input.onblur=endEdit
 }
 pick.onchange=()=>{idx=+pick.value;edit=null;if(preview)aim();controls(false);schedule()};
 root.onclick=event=>{
  const b=event.target.closest('[data-mv]');if(!b||drag||b.disabled)return;
  const k=b.dataset.mv,p=items[idx];edit=null;
  if(k==='cancel')return closeDialog();
  if(k==='apply'){
   job++;closeDialog();
   const levels=followsWalls()?items.filter((p,i)=>Math.abs(height(p).base-height(defaults[i]).base)>1e-8)
    .map(p=>({side:p.side,item:p.item,y:height(p).base})):null;
   return apply(clone(items),idx,levels)
  }
  if(k==='preview')return inside(true);
  if(k==='plan')return plan();
  if(k==='undo'||k==='redo')return step(k==='undo');
  if(k==='reset'){
   const restored=resetFurniture18(items,defaults,walls,geo);
   if(JSON.stringify(restored)!==JSON.stringify(items))save();
   items=restored;idx=items.length?0:-1;return refresh(true)
  }
  if(k==='add')return add(newPiece18(b.dataset.item,walls,geo));
  if(!p)return;
  if(k==='lower'||k==='raise'||k==='floor'){
   const value=k==='floor'?0:cm(height(p).base)+(k==='raise'?1:-1);
   if(value/100!==height(p).base)save();
   return setHeight(value)
  }
  if(k==='copy')return add({...p,x:p.x+(p.x<W/2?.32:-.32),z:p.z+(p.z<D/2?.32:-.32)});
  save();
  if(k==='delete'){items.splice(idx,1);idx=Math.min(items.length-1,idx)}
  if(k==='left'||k==='right'){p.a+=(k==='left'?-1:1)*Math.PI/2;fit(p)}
  refresh(k==='delete')
 };
 cv.onpointerdown=e=>{
  if(e.button>0||drag||preview&&!model)return;
  e.preventDefault();cv.focus({preventScroll:true});
  if(preview){
   // A tap selects a piece for the controls. All 3D drags turn only
   // the camera, even when the first pixel belongs to that piece.
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle,pitch,hit:furnitureHit42(cv,e),
    threshold:e.pointerType==='touch'?5:3,turned:false}
  }else{
   const pt=planPointer18(cv,e),index=planPick18(items,pt,idx);
   if(index<0)return;
   idx=index;
   drag={id:e.pointerId,dx:items[idx].x-pt.x,dz:items[idx].z-pt.z,old:snapshot()}
  }
  cv.setPointerCapture(e.pointerId);controls();if(!preview)schedule()
 };
 cv.oncontextmenu=e=>{if(preview)e.preventDefault()};
 cv.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(preview){
   if(!drag.turned&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<drag.threshold)return;
   drag.turned=true;
   angle=drag.angle+(drag.x-e.clientX)*3/cv.clientWidth;
   pitch=clamp(drag.pitch+(e.clientY-drag.y)/cv.clientHeight,-.32,.32)
  }else{
   const pos=planPointer18(cv,e),p=items[idx];
   p.x=pos.x+drag.dx;p.z=pos.z+drag.dz;fit(p)
  }
  schedule()
 };
 cv.onpointercancel=cv.onpointerup=cv.onlostpointercapture=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(preview){
   if(e.type==='pointerup'&&!drag.turned&&items[drag.hit]&&
    Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<drag.threshold)idx=drag.hit
  }else if(drag.old){
   if(e.type!=='pointerup')items=drag.old.items;
   else if(JSON.stringify(drag.old.items)!==JSON.stringify(items))save(drag.old)
  }
  drag=null;
  controls();draw()
 };
 cv.onkeydown=e=>{
  if(drag||preview||!items[idx])return;
  const step=e.shiftKey?.10:.02,p=items[idx];
  const dir={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];
  if(!dir)return;
  e.preventDefault();save();p.x+=dir[0];p.z+=dir[1];fit(p);plan()
 };
 plan()
}
