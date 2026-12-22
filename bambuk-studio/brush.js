// Edit a private working copy. Only the green part inside the quad reaches the preview.
async function editDetectedWall(picture,onSave){
 const controls=[['erase','x','Өшириў'],['add','plus','Қосыў'],['corners','expand','Мүйешлер']];
 const cornerNames=['Жоқары шеп','Жоқары оң','Төменги оң','Төменги шеп'];
 dialog('Дийўал шегин дүзетиў',`
  <div id="wallBrush" aria-busy="true">
   <div class="wbLoad muted" role="status">Сүўрет ашылып атыр…</div>
   <div class="wbTools" hidden>
    <div class="seg wbModes" role="group" aria-label="Дүзетиў усылы">${controls.map(([mode,ic,label])=>`<button type="button" data-wb-mode="${mode}">${icon(ic)}${label}</button>`).join('')}</div>
    <div class="wbHelp"><span></span>Жасыл жерге панель қойылады.</div>
    <div class="wbFrame">
     <div class="wbStage">
      <img alt="Бөлме фотосы" draggable="false">
      <canvas aria-label="Панель қойылатуғын жер"></canvas>
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><polygon/><polygon/></svg>
      ${cornerNames.map((name,i)=>`<button type="button" class="wbHandle" data-wb-corner="${i}" aria-label="${name} мүйеш" hidden></button>`).join('')}
      <span class="wbCursor" hidden></span>
     </div>
    </div>
    <label class="wbSize">Қәлем өлшеми<input type="range" min="3" max="65" step="1" value="22" aria-label="Қәлем өлшеми"><output>22</output></label>
    <div class="wbHint muted" hidden>Төрт ноқатты дийўалдың мүйешлерине сүйреп апарың.</div>
    <div class="wbActions">
     <button class="chip wbUndo" type="button" disabled>${icon('back')}Кери</button>
     <button class="chip wbReset" type="button" disabled>Қайтарыў</button>
     <button class="chip wbFill" type="button">Толық бояў</button>
    </div>
    <div class="wbAlert error" role="alert" hidden></div>
   </div>
  </div>`,
  btn('close','Бийкарлаў','','soft')+'<button type="button" id="wbSave" class="btn green" disabled>'+icon('check')+'Қолланыў</button>',true);
 const editor=$('#wallBrush'), save=$('#wbSave');
 const get=q=>editor.querySelector(q);
 let img,mask;
 try{
  [img,mask]=await Promise.all([readImage(picture.photo),picture.photoMask?readImage(picture.photoMask).catch(()=>null):null]);
 }catch{
  get('.wbLoad').textContent='Сүўрет ашылмады. Қайта жүклең.';
  editor.setAttribute('aria-busy','false');return
 }
 if(!editor.isConnected||!modal.open)return;
 const stage=get('.wbStage'),canvas=get('canvas'),cursor=get('.wbCursor'),brush=get('input');
 const handles=Array.from(stage.querySelectorAll('.wbHandle'));
 const modes=Array.from(editor.querySelectorAll('[data-wb-mode]'));
 const tone='#178866',ratio=img.width/img.height;
 const w=Math.max(1,Math.round(850*Math.min(1,ratio))),h=Math.max(1,Math.round(850*Math.min(1,1/ratio)));
 const raw=buffer(w,h);
 canvas.width=w;canvas.height=h;
 const view=canvas.getContext('2d',{willReadFrequently:true});
 const copyQuad=q=>q.map(([x,y])=>[clamp(x,0,1),clamp(y,0,1)]);
 const validQuad=q=>Array.isArray(q)&&q.length===4&&q.every(p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1]))&&inOrder(q);
 let quad=validQuad(picture.quad)?copyQuad(picture.quad):[];
 if(!validQuad(quad))quad=[[.05,.08],[.95,.08],[.95,.86],[.05,.86]];
 const history=[];
 let mode='erase',active=null;
 stage.style.setProperty('--wb-ratio',String(ratio));
 get('img').src=picture.photo;
 function trace(ctx,points){
  ctx.beginPath();points.forEach(([x,y])=>ctx.lineTo(x*w,y*h));ctx.closePath()
 }
 function fillAll(){
  raw.globalCompositeOperation='source-over';raw.fillStyle=tone;raw.fillRect(0,0,w,h)
 }
 if(mask){
  raw.drawImage(mask,0,0,w,h);
  raw.globalCompositeOperation='source-in';raw.fillStyle=tone;raw.fillRect(0,0,w,h);
  raw.globalCompositeOperation='source-over'
 }else fillAll();
 for(const cut of picture.exclusions||[]){
  raw.save();trace(raw,cut);raw.globalCompositeOperation='destination-out';raw.fill();raw.restore()
 }
 // Store only coverage, never a second copy of the full photo.
 function snapshot(){
  const rgba=raw.getImageData(0,0,w,h).data,alpha=new Uint8Array(w*h);
  for(let i=0;i<alpha.length;i++)alpha[i]=rgba[4*i+3];
  return {alpha,quad:copyQuad(quad)}
 }
 const initial=snapshot();
 function remember(){
  if(history.length===12)history.shift();
  history.push(snapshot());get('.wbUndo').disabled=false;get('.wbReset').disabled=false;
  get('.wbAlert').hidden=true
 }
 function restore(state){
  const frame=raw.createImageData(w,h),rgba=frame.data;
  for(let i=0,j=0;i<state.alpha.length;i++,j+=4){
   rgba[j]=23;rgba[j+1]=136;rgba[j+2]=102;rgba[j+3]=state.alpha[i]
  }
  raw.putImageData(frame,0,0);quad=copyQuad(state.quad);draw();
  get('.wbUndo').disabled=!history.length;get('.wbReset').disabled=!history.length;
  get('.wbAlert').hidden=true
 }
 function draw(){
  view.clearRect(0,0,w,h);
  view.save();trace(view,quad);view.clip();view.drawImage(raw.canvas,0,0);view.restore();
  const path=quad.map(([x,y])=>x*1000+','+y*1000).join(' ');
  stage.querySelectorAll('polygon').forEach(el=>el.setAttribute('points',path));
  handles.forEach((el,i)=>{
   el.style.left=quad[i][0]*100+'%';el.style.top=quad[i][1]*100+'%'
  })
 }
 function setMode(next){
  if(active)return;
  mode=next;stage.dataset.tool=mode;cursor.hidden=true;
  modes.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.wbMode===mode)));
  handles.forEach(el=>el.hidden=mode!=='corners');
  get('.wbSize').hidden=mode==='corners';get('.wbHint').hidden=mode!=='corners'
 }
 function moveCorner(i,p){
  const test=copyQuad(quad);test[i]=p;
  if(inOrder(test)){quad=test;draw()}
 }
 function coords(e){
  const rect=stage.getBoundingClientRect();
  return [clamp((e.clientX-rect.left)/rect.width,0,1),clamp((e.clientY-rect.top)/rect.height,0,1)]
 }
 function aim(p){
  if(mode==='corners')return;
  cursor.hidden=false;cursor.style.left=p[0]*100+'%';cursor.style.top=p[1]*100+'%';
  cursor.style.width=cursor.style.height=brush.value+'px'
 }
 function stroke(a,b){
  const radius=Number(brush.value)*w/(2*stage.getBoundingClientRect().width);
  raw.save();raw.globalCompositeOperation=mode==='erase'?'destination-out':'source-over';
  raw.fillStyle=raw.strokeStyle=tone;raw.lineCap='round';raw.lineWidth=radius*2;
  if(a[0]===b[0]&&a[1]===b[1]){
   raw.beginPath();raw.arc(a[0]*w,a[1]*h,radius,0,Math.PI*2);raw.fill()
  }else{
   raw.beginPath();raw.moveTo(a[0]*w,a[1]*h);raw.lineTo(b[0]*w,b[1]*h);raw.stroke()
  }
  raw.restore();draw()
 }
 stage.onpointerdown=e=>{
  if(active||e.button!==0)return;
  const corner=e.target.closest('[data-wb-corner]');
  if(mode==='corners'&&!corner)return;
  e.preventDefault();
  const p=coords(e),index=corner?Number(corner.dataset.wbCorner):-1;
  if(corner)corner.focus({preventScroll:true});
  remember();active={id:e.pointerId,index,p};
  stage.setPointerCapture(e.pointerId);
  if(index<0){aim(p);stroke(p,p)}
 };
 stage.onpointermove=e=>{
  if(active&&active.id!==e.pointerId)return;
  const p=coords(e);if(e.pointerType!=='touch'||active)aim(p);
  if(!active)return;
  if(active.index>=0)moveCorner(active.index,p);
  else stroke(active.p,p);
  active.p=p
 };
 stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>{
  if(active?.id!==e.pointerId)return;
  active=null;cursor.hidden=true
 };
 stage.onpointerleave=()=>{if(!active)cursor.hidden=true};
 handles.forEach((el,i)=>el.onkeydown=e=>{
  if(active)return;
  const offsets={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  const delta=offsets[e.key];if(!delta)return;
  e.preventDefault();if(!e.repeat)remember();
  moveCorner(i,quad[i].map((v,j)=>clamp(v+delta[j]*(e.shiftKey?10:1)/(j?h:w),0,1)))
 });
 brush.oninput=()=>get('output').textContent=brush.value;
 modes.forEach(el=>el.onclick=()=>setMode(el.dataset.wbMode));
 get('.wbUndo').onclick=()=>{if(!active&&history.length)restore(history.pop())};
 get('.wbReset').onclick=()=>{if(!active){remember();restore(initial)}};
 get('.wbFill').onclick=()=>{if(!active){remember();fillAll();draw();setMode('corners')}};
 editor.onkeydown=e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){
   e.preventDefault();get('.wbUndo').click()
  }
 };
 save.onclick=()=>{
  if(active)return;
  const pixels=view.getImageData(0,0,w,h).data;
  let present=false;
  for(let i=3;i<pixels.length;i+=4)if(pixels[i]>100){present=true;break}
  if(!present){
   get('.wbAlert').hidden=false;
   get('.wbAlert').textContent='Дийўал белгиленбеди. «Қосыў» ямаса «Толық бояў» түймесин басың.';
   return
  }
  const updated={...picture,quad:copyQuad(quad),photoMask:canvas.toDataURL('image/png'),exclusions:[],confidence:1};
  save.disabled=true;closeDialog();onSave(updated)
 };
 draw();setMode(mask?'erase':'corners');
 get('.wbLoad').hidden=true;get('.wbTools').hidden=false;
 editor.setAttribute('aria-busy','false');save.disabled=false
}
