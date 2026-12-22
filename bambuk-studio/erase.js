icons.eraseObject='M4 18l-1-1a2 2 0 0 1 0-3L14 3a2 2 0 0 1 3 0l4 4a2 2 0 0 1 0 3L10 21H7l-3-3ZM8 9l7 7M10 21h11';
// Object ids are assigned to this snapshot only. Never write pixel maps into
// the project. Shaped rooms copy the layers when projecting onto each wall.
function eraseTargets(scene){
 const {decor,geo,floor:f}=scene;
 const items=[null],pick={items};
 if(decor.free){
  for(const p of decor.free){
   const id=items.push({item:p.item,side:p.side,index:decor.fromSides?undefined:p.sourceIndex})-1;
   for(const layer of p.layers)layer.objectId=id
  }
 }else{
  decor.layers.forEach((row,side)=>row.forEach(p=>{
   p.objectId=items.push({item:p.item,side})-1
  }));
  if(geo)scene.objects=shapeObjects(geo,decor)
 }
 if(decor.rug){
  const px=Math.min(230,(window.innerWidth<780?1000:1500)/Math.max(scene.xSize,scene.zSize));
  pick.rug={id:items.push({item:'rug'})-1,
   x:geo?geo.center.x*px:f.w/2,y:geo?geo.center.z*px:f.h/2,
   halfW:Math.min(f.w*(geo?.58:.76),px*(geo?3.7:3.8))/2,
   halfH:Math.min(f.h*(geo?.6:.79),px*3)/2}
 }
 return pick
}
function removeRoomTarget(interior,entry){
 if(entry.item==='rug'){interior.rug=false;return}
 if(Number.isInteger(entry.index)){
  if(interior.free?.[entry.index]?.item===entry.item)interior.free.splice(entry.index,1);
  return
 }
 const side=interior.sides[entry.side];
 if(side&&!side.removed?.includes(entry.item))(side.removed??=[]).push(entry.item)
}

function roomEraser({interior,restore,scene,apply,yaw,pitch,lang,hasDesign,editPhoto,upload}){
 const t=(k,u,r)=>lang==='ru'?r:lang==='uz'?u:k;
 const title=t('Затларды алыў','Buyumlarni olib tashlash','Убрать предметы');
 const help=t('Алып таслайтуғын затты басың. Бөлмени бурыў ушын сүйрең.','Keraksiz buyumni bosing. Xonani burish uchun suring.','Нажмите на предмет, чтобы убрать его. Потяните, чтобы повернуть комнату.');
 const noItems=t('Бөлмеде зат қалмады.','Xona bo‘sh.','В комнате не осталось предметов.');
 const button=(key,text,ic='')=>'<button type="button" data-er="'+key+'">'+(ic?icon(ic):'')+text+'</button>';
 dialog(title,`<section id="roomErase" translate="no">
  <div class="erTools">
   ${button('undo',t('Кери','Ortga','Отменить'),'back')}
   ${button('all',t('Ҳәммесин алыў','Hammasini olib tashlash','Убрать всё'),'trash')}
   ${button('restore',t('Қайтарыў','Qaytarish','Вернуть всё'))}
  </div>
  <div class="erView"><canvas aria-label="${help}"></canvas></div>
  <div class="erNote" role="status"></div>
  <div class="erShelf"></div>
  <div class="erBottom">
   ${button('photo',hasDesign?t('Сүўреттен өшириў','Suratdan o‘chirish','Убрать с фото'):t('Сүўрет жүклеў','Surat yuklash','Загрузить фото'),'image')}
   <input type="file" hidden accept="image/*">
   ${button('cancel',t('Бийкарлаў','Bekor qilish','Отмена'))}
   ${button('apply',t('Қолланыў','Qo‘llash','Применить'),'check')}
  </div>
 </section>`,'',true);
 modal.scrollTop=0;
 const root=$('#roomErase'),cv=root.querySelector('canvas'),shelf=root.querySelector('.erShelf');
 const note=root.querySelector('.erNote'),tool=k=>root.querySelector('[data-er="'+k+'"]');
 const photoTool=hasDesign?editPhoto:upload;
 tool('photo').hidden=!photoTool;
 const active=()=>root.isConnected&&modal.open;
 const base=clone(restore||interior),history=[];
 let draft=clone(interior),model,pick,drag=null,busy=false,frame=0,version=0;
 const name=k=>k==='rug'?t('Гилем','Gilam','Ковёр'):studioLocalize.text(furnishings[k].name,lang);
 const wall=n=>studioLocalize.text((n+1)+'-дийўал',lang);
 function draw(fast=false){
  if(!active()||!model||!cv.clientWidth||!cv.clientHeight)return;
  const ratio=cv.clientHeight/cv.clientWidth;
  const width=Math.round((fast?590:Math.min(1536,Math.max(920,cv.clientWidth*1.35)))/Math.max(1,ratio));
  const zoom=clamp(ratio/.70,.64,.82)+Math.max(0,ratio-.82)*.66;
  renderPerspective(cv,yaw,pitch,width,model,false,false,ratio,zoom,fast?null:pick)
 }
 function buttons(){
  tool('undo').disabled=busy||!history.length;
  tool('restore').disabled=busy||JSON.stringify(draft)===JSON.stringify(base);
  tool('all').disabled=busy||!pick||pick.items.length<2;
  tool('apply').disabled=busy;
  tool('photo').disabled=busy||JSON.stringify(interior)!==JSON.stringify(draft);
  root.setAttribute('aria-busy',String(busy))
 }
 function display(){
  const left=shelf.scrollLeft;
  shelf.innerHTML=pick.items.map((entry,i)=>{
   if(!entry)return '';
   const {item,side}=entry,text=esc(name(item));
   const img=item==='rug'?'<i>'+icon('rug')+'</i>':'<img alt="" src="'+item+'.webp">';
   const where=Number.isInteger(side)?'<small>'+wall(side)+'</small>':'';
   return '<button type="button" data-target="'+i+'">'+img+'<span>'+text+where+'</span>'+icon('x')+'</button>'
  }).join('');
  shelf.scrollLeft=left;
  note.textContent=pick.items.length>1?help:noItems;
  buttons()
 }
 async function redraw(){
  const tick=++version;
  busy=true;buttons();
  note.textContent=t('Көринис таярланып атыр…','Ko‘rinish tayyorlanmoqda…','Подготовка вида…');
  try{
   const next=await scene(draft);
   if(tick!==version||!active())return;
   model=next;pick=eraseTargets(model);busy=false;display();draw()
  }catch{
   if(!active()||tick!==version)return;
   busy=false;model=null;pick=null;shelf.replaceChildren();buttons();
   tool('apply').disabled=true;
   note.textContent=t('Көринис ашылмады. Қайта көриң.','Qayta urinib ko‘ring.','Не удалось открыть. Попробуйте ещё раз.')
  }
 }
 function remember(){history.push(clone(draft));if(history.length>50)history.shift()}
 function remove(id){
  if(busy||!pick?.items[id])return;
  remember();removeRoomTarget(draft,pick.items[id]);redraw()
 }
 function hit(e){
  if(!pick?.ids)return 0;
  const b=cv.getBoundingClientRect();
  const x=Math.floor((e.clientX-b.left)*cv.width/b.width),y=Math.floor((e.clientY-b.top)*cv.height/b.height);
  return x>=0&&x<cv.width&&y>=0&&y<cv.height?pick.ids[y*cv.width+x]:0
 }
 cv.onpointerdown=e=>{
  if(!model||busy||drag||e.button!==0)return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,rotate:false};
  cv.setPointerCapture(e.pointerId)
 };
 cv.onpointermove=e=>{
  if(!drag){if(!busy)cv.style.cursor=hit(e)?'pointer':'grab';return}
  if(drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.rotate&&Math.hypot(dx,dy)<6)return;
  drag.rotate=true;cv.style.cursor='grabbing';
  yaw=drag.yaw-2.5*dx/cv.clientWidth;pitch=clamp(drag.pitch+dy/cv.clientHeight,-.38,.36);
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw(true)})
 };
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(frame){cancelAnimationFrame(frame);frame=0}
  const tap=!drag.rotate&&e.type==='pointerup'&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6;
  drag=null;cv.style.cursor='grab';
  if(!tap)return draw();
  const target=hit(e);
  if(target)remove(target);
  else note.textContent=pick.items.length<=1?noItems:t('Төменнен затты таңлаң ямаса сүўретти өңлең.','Quyidan buyumni tanlang yoki suratni tahrirlang.','Выберите предмет внизу или измените фото.')
 };
 const dirty=()=>JSON.stringify(draft)!==JSON.stringify(interior);
 const commit=()=>{if(dirty())apply(clone(draft),yaw,pitch)};
 root.onclick=e=>{
  const b=e.target.closest('button');if(!b||drag||b.disabled)return;
  const k=b.dataset.er;
  if(k==='cancel')return closeDialog();
  if(busy)return;
  if(b.dataset.target)return remove(+b.dataset.target);
  if(k==='apply'){closeDialog();commit();return}
  if(k==='photo'){
   if(!hasDesign)return root.querySelector('input').click();
   closeDialog();return editPhoto()
  }
  if(k==='all'){
   remember();draft.rug=false;
   if(draft.free)draft.free=[];
   else for(const side of draft.sides){side.item='none';side.art=false;side.tree=false;delete side.removed}
  }else if(k==='undo'&&history.length)draft=history.pop();
  else if(k==='restore'){remember();draft=clone(base)}
  else return;
  redraw()
 };
 root.querySelector('input').onchange=async e=>{
  const file=e.target.files?.[0];e.target.value='';
  if(!file||busy)return;
  busy=true;buttons();
  try{
   const src=await readUpload(file,1600);
   if(!active())return;
   closeDialog();upload(src,file.name)
  }catch{busy=false;buttons();note.textContent=t('Сүўрет ашылмады.','Surat ochilmadi.','Фото не открылось.')}
 };
 const resize=new ResizeObserver(()=>{if(!busy&&!drag)draw()});
 resize.observe(cv);
 modal.addEventListener('close',()=>{resize.disconnect();if(frame)cancelAnimationFrame(frame)},{once:true});
 redraw()
}
