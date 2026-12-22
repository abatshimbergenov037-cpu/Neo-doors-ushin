// Present only this room and design thumbnails. Never display file names,
// customer details, editing controls, estimates or other saved projects.
icons.showRoom='M3 4h18v13H3zM12 17v4M8 21h8M10 8l5 2.5-5 2.5z';
function showClientRoom({original,lang,active,slots,choices,preview,result}){
 const t=value=>studioLocalize.text(value,lang);
 const label=t('Дайын дизайнлар');
 const dialog=document.createElement('dialog');
 dialog.id='stClientView';dialog.lang=lang==='kaa'?'kaa-Cyrl':lang;
 dialog.setAttribute('aria-label',t('Клиентке көрсетиў'));
 let upload=0;
 dialog.innerHTML=`
  <button type="button" class="cvImage" aria-label="${esc(t('Түймелерди көрсетиў ямаса жасырыў'))}"><canvas></canvas></button>
  <div class="cvInfo" aria-live="polite"></div>
  <div class="cvCompare" hidden>
   <button type="button" data-cv="before">${esc(t('Алдын'))}</button>
   <button type="button" data-cv="after">${esc(t('Кейин'))}</button>
  </div>
  <button type="button" class="cvToggle" data-cv="designs" aria-label="${esc(label)}" aria-expanded="false" aria-controls="cvDesigns">
   ${icon('grid')}<span>${esc(label)}</span><span>${esc(t('Дизайнлар'))}</span>
  </button>
  <section id="cvDesigns" aria-label="${esc(label)}" hidden>
   <div class="cvHeading"><strong></strong><button type="button" data-cv="restore" hidden>${esc(t('Басланғыш дизайн'))}</button></div>
   <div class="cvGrid">
    ${choices.map((choice,i)=>`<button type="button" data-choice="${i}">
     <img src="${esc(choice.thumb)}" alt="" loading="lazy"><span>${esc(choice.id?t('Дизайн')+' '+(++upload):t(choice.name))}</span>
    </button>`).join('')}
   </div>
  </section>
  <button type="button" class="cvClose" autofocus aria-label="${esc(t('Жабыў'))}" data-cv="close">${icon('x')}</button>
  <div class="cvMessage" role="status" hidden></div>
  <div class="cvTray" role="group" aria-label="${esc(t('Сүўретлер'))}"></div>`;
 const q=selector=>dialog.querySelector(selector);
 const canvas=q('canvas'),stage=q('.cvImage'),info=q('.cvInfo'),tray=q('.cvTray'),compare=q('.cvCompare'),message=q('.cvMessage');
 const toggle=q('.cvToggle'),panel=q('#cvDesigns'),grid=q('.cvGrid');
 let state=original,slides=[],current=0,before=false,job=0,start=null,swiped=false;
 let camera=null,frame=0;
 function rebuild(n,kind){
  const seen=new Set(),views=fourPictures(state.model,240);
  slides=[];
  state.room.walls.forEach((w,i)=>{
   const title=t((i+1)+'-дийўал'),photo=state.room.photos?.[i],ref=w.graphic;
   if(photo?.photo){
    // A photo can depict a different wall or several hand-traced walls.
    const indices=photo.trace?.planes?.map(p=>slots.indexOf(p.slot)).filter(k=>k>=0)||[];
    const target=indices.length&&!indices.includes(i)?indices[0]:i;
    slides.push({kind:'photo',n:i,target,src:photo.cleanOriginal||photo.photo,title,alt:t('Бөлме фотосы')})
   }
   slides.push({kind:'room',n:i,target:i,src:views[i],title,alt:'3D'});
   if(ref?.src&&!seen.has(ref.src)){
    seen.add(ref.src);
    slides.push({kind:'design',n:i,target:i,src:ref.src,title,alt:t('Дизайн фотосы')})
   }
  });
  tray.innerHTML=slides.map(({kind,title,alt,src},i)=>`<button type="button" data-slide="${i}" aria-label="${esc(title+' · '+alt)}">
   <img alt="" src="${esc(src)}"><span>${esc(kind==='room'?title:kind==='photo'?t('Реал фото'):t('Дизайн'))}</span></button>`).join('');
  current=Math.max(0,slides.findIndex(s=>s.n===n&&(!kind||s.kind===kind)))
 }
 function picker(open,keyboard=false){
  panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
  if(!open){toggle.focus({preventScroll:true});return}
  const {target}=slides[current],w=state.room.walls[target];
  q('.cvHeading strong').textContent=t((target+1)+'-дийўал');
  q('[data-cv=restore]').hidden=state===original;
  const selected=w.graphic?.originalId||w.graphic?.id;
  const first=choices.findIndex(c=>c.tayhu?!w.graphic&&w.bands.length===1&&w.bands[0].key===c.tayhu:
   c.id?selected===c.id:state.room.preset===c.index&&w.bands.length>1);
  [...grid.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===first)));
  const tile=grid.children[Math.max(0,first)];
  grid.scrollTop=tile.offsetTop-(grid.clientHeight-tile.offsetHeight)/2;
  if(keyboard)tile.focus({preventScroll:true})
 }
 function status(value){message.hidden=!value;message.textContent=value||''}
 function center(){
  const b=tray.children[current];
  tray.scrollLeft=b.offsetLeft+(b.offsetWidth-tray.clientWidth)/2
 }
 function drawImage(image){
  canvas.width=image.width;canvas.height=image.height;
  canvas.getContext('2d').drawImage(image,0,0)
 }
 function highlight(){
  const slide=slides[current];
  info.innerHTML=esc(slide.title)+'<span> · '+esc(slide.alt)+'</span>';
  info.setAttribute('aria-label',slide.title+' · '+slide.alt);
  [...tray.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
  center()
 }
 function roomFrame(fast=false){
  const model=state.model;
  const ratio=clamp(stage.clientHeight/Math.max(1,stage.clientWidth),.51,1.04);
  if(!camera){
   const n=slides[current].n,yaw=model.geo?model.geo.edges[n].aim:n*turn;
   camera={yaw,pitch:-.045}
  }
  const width=fast?720:clamp(Math.round(stage.clientWidth*(window.devicePixelRatio||1)),1100,1920);
  renderPerspective(canvas,camera.yaw,camera.pitch,width,model,false,false,ratio,clamp(ratio/.75,.68,1.35))
 }
 function rotateFrame(fast){
  if(!dialog.open||!camera||slides[current].kind!=='room')return;
  roomFrame(fast);
  // Select the wall at the centre of the view for the next design choice.
  // Changing the highlighted thumbnail must never reset the camera.
  const {geo,xSize,zSize}=state.model,dx=Math.sin(camera.yaw),dz=-Math.cos(camera.yaw);
  const {camX,camZ}=roomCamera(state.model,camera.yaw);
  const side=geo?shapeRay(geo,camX,camZ,dx,dz).side:
   Math.abs(dx)*(dz>0?zSize-camZ:camZ)>Math.abs(dz)*(dx>0?xSize-camX:camX)?(dx>0?1:3):(dz>0?2:0);
  if(slides[current].n===side)return;
  const i=slides.findIndex(s=>s.kind==='room'&&s.n===side);
  if(i>=0){current=i;highlight()}
 }
 function stopGesture(){
  if(frame){cancelAnimationFrame(frame);frame=0}
  start=null
 }
 async function paint(afterChange=false){
  stopGesture();
  const stamp=++job,slide=slides[current],ok=()=>stamp===job&&dialog.open;
  const photo=slide.kind==='photo';
  stage.dataset.kind=slide.kind;
  if(!afterChange||slide.kind!=='room')camera=null;
  highlight();
  compare.hidden=!photo;
  q('[data-cv=before]').setAttribute('aria-pressed',String(before));
  q('[data-cv=after]').setAttribute('aria-pressed',String(!before));
  if(!afterChange)canvas.hidden=true;
  status(t('Сүўрет таярланып атыр…'));
  try{
   if(slide.kind==='room')roomFrame();
   else{
    let image;
    if(photo&&!before){
     try{image=await result(state,slide.n)}
     catch{
      if(!ok())return;
      if(afterChange)return select(slides.findIndex(s=>s.kind==='room'&&s.n===slide.target));
      compare.hidden=true;info.textContent=slide.title+' · '+t('Басланғыш фото');info.setAttribute('aria-label',info.textContent);
      image=await readImage(slide.src)
     }
    }else image=await readImage(slide.src);
    if(!ok())return;
    drawImage(image)
   }
   if(!ok())return;
   canvas.hidden=false;status('')
  }catch{
   if(ok()){compare.hidden=true;canvas.hidden=true;status(t('Көринис ашылмады'))}
  }
 }
 async function change(choice){
  const slide=slides[current],stamp=++job;
  picker(false);status(t('Сүўрет таярланып атыр…'));
  try{
   const next=choice?await preview(state,choice,slide.target):original;
   if(!dialog.open||stamp!==job)return;
   state=next;before=false;
   // A client can keep turning while the selected finish is loading.
   rebuild(slides[current].n,slide.kind==='photo'?'photo':'room');
   await paint(true)
  }catch{
   if(dialog.open&&stamp===job)status(t('Дизайн алмастырылмады. Басқа дизайнды таңлаң.'))
  }
 }
 function select(i){
  if(!panel.hidden)picker(false);
  current=(i+slides.length)%slides.length;before=false;paint()
 }
 dialog.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.cv==='close'){dialog.close();return}
  if(b.dataset.cv==='designs'){picker(panel.hidden,e.detail===0);return}
  if(b.dataset.cv==='restore'){change(null);return}
  if(b.dataset.choice!=null){change(choices[Number(b.dataset.choice)]);return}
  if(b.dataset.slide!=null){select(Number(b.dataset.slide));return}
  if(!panel.hidden){picker(false);return}
  if(b.dataset.cv){before=b.dataset.cv==='before';paint();return}
  if(b===stage&&(!swiped||(!e.pointerType&&e.detail===0))){
   dialog.classList.toggle('cvQuiet');
   if(!dialog.classList.contains('cvQuiet'))center()
  }
 });
 stage.oncontextmenu=e=>{if(slides[current].kind==='room')e.preventDefault()};
 stage.onpointerdown=e=>{
  if(!e.isPrimary||e.button>0||start)return;
  swiped=false;
  start={id:e.pointerId,x:e.clientX,y:e.clientY,room:slides[current].kind==='room',yaw:camera?.yaw,pitch:camera?.pitch};
  stage.setPointerCapture(e.pointerId)
 };
 function turnRoom(e){
  const dx=e.clientX-start.x,dy=e.clientY-start.y;
  if(!swiped&&Math.hypot(dx,dy)<(e.pointerType==='touch'?5:3))return;
  if(!panel.hidden)picker(false);
  swiped=true;
  camera.yaw=start.yaw-dx/Math.max(1,stage.clientWidth)*2.5;
  camera.pitch=clamp(start.pitch+dy/Math.max(1,stage.clientHeight),-.34,.32)
 }
 stage.onpointermove=e=>{
  if(!start||start.id!==e.pointerId||!start.room||!camera)return;
  turnRoom(e);
  if(swiped&&!frame)frame=requestAnimationFrame(()=>{frame=0;rotateFrame(true)})
 };
 stage.onpointercancel=stage.onlostpointercapture=stage.onpointerup=e=>{
  if(!start||start.id!==e.pointerId)return;
  const {room,x,y}=start,up=e.type==='pointerup';
  if(room&&camera&&up)turnRoom(e);
  stopGesture();
  if(room){
   if(swiped)rotateFrame(false);
   return
  }
  const dx=e.clientX-x,dy=e.clientY-y;
  if(up&&Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4){
   swiped=true;select(current+(dx<0?1:-1))
  }
 };
 dialog.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.key==='Escape'){
   e.preventDefault();if(panel.hidden)dialog.close();else picker(false)
  }else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();
   const delta=e.key==='ArrowRight'?1:-1;
   if(panel.hidden)select(current+delta);
   else grid.children[(Number(e.target.dataset.choice||0)+delta+choices.length)%choices.length].focus()
  }
 });
 dialog.addEventListener('cancel',e=>{if(!panel.hidden){e.preventDefault();picker(false)}});
 let lastW=0,lastH=0;
 const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(()=>{
  if(!dialog.open||lastW===stage.clientWidth&&lastH===stage.clientHeight)return;
  lastW=stage.clientWidth;lastH=stage.clientHeight;
  if(slides[current].kind==='room'&&!canvas.hidden)roomFrame();
  center()
 });
 rebuild(active);
 const closed=new Promise(resolve=>dialog.addEventListener('close',()=>{
  job++;stopGesture();observer?.disconnect();dialog.remove();resolve(state)
 },{once:true}));
 document.body.appendChild(dialog);dialog.showModal();
 lastW=stage.clientWidth;lastH=stage.clientHeight;
 observer?.observe(stage);paint();
 return closed
}
