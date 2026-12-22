// Fill the selected runs using texture from the same panel, preserving its grain.
// Use the other axis only for lines that were selected from edge to edge.
function fillDesignSelection(frame,mask,vertical=true){
 const {width:w,height:h,data}=frame;
 const size=w*h,missing=new Uint8Array(size);
 let count=0;
 for(let i=0;i<size;i++)if(mask[i*4+3]>20){missing[i]=1;count++}
 if(!count||count>size*.85)return false;
 function pass(down){
  const n=down?h:w,step=down?w:1,lines=down?w:h;
  for(let j=0;j<lines;j++){
   const start=down?j:j*w;
   let k=0,good=0;
   while(k<n){
    if(!missing[start+k*step]){good++;k++;continue}
    const lo=k;
    while(k<n&&missing[start+k*step])k++;
    const hi=k;
    let after=0;
    while(hi+after<n&&after<hi-lo&&!missing[start+(hi+after)*step])after++;
    if(!good&&!after)break;
    // Mirror the first clean strip on either side. Blend within a gap,
    // reducing the influence of isolated flecks left in a selection.
    const a=Math.min(good,hi-lo,96),b=Math.min(after,96);
    const reflect=(pos,len)=>Math.min(pos%(2*len),2*len-1-pos%(2*len));
    for(let y=lo;y<hi;y++){
     const i=start+y*step;
     const top=4*(start+step*(a?lo-1-reflect(y-lo,a):hi));
     const bottom=4*(start+step*(b?hi+reflect(hi-1-y,b):lo-1));
     const u=(hi-y)*Math.min(a,8),v=(y-lo+1)*Math.min(b,8),f=v/(u+v);
     for(let c=0;c<3;c++)data[4*i+c]=data[top+c]*(1-f)+data[bottom+c]*f;
     missing[i]=0;count--
    }
    good=0
   }
  }
 }
 pass(vertical);
 if(count)pass(!vertical);
 return !count
}

async function editDesignObjects(src,lang,onApply,options={}){
 const t=(k,u,r)=>lang==='ru'?r:lang==='uz'?u:k;
 const title=t('Сүўреттеги затларды алып таслаў','Suratdagi buyumlarni olib tashlash','Убрать предметы с фото');
 const help=t('Алып таслайтуғын затты толық бояң.','Olib tashlanadigan buyumni to‘liq bo‘yang.','Закрасьте предмет целиком.');
 const boxHelp=t('Затты бир мүйешинен қарсы мүйешине шекем сүйреп белгилең.','Buyumni bir burchagidan qarama-qarshi burchagigacha tortib belgilang.','Выделите предмет от одного угла до противоположного.');
 const confirmLabel=options.add?t('Дизайнға қосыў','Dizaynga qo‘shish','Добавить в дизайн'):t('Қолланыў','Qo‘llash','Применить');
 const preview=t('Нәтийже','Natija','Результат'),edit=t('Белгилеў','Belgilash','Выделить');
 const button=(id,name,ic='')=>'<button type="button" data-pc="'+id+'" class="chip">'+(ic?icon(ic):'')+name+'</button>';
 dialog(title,`<div id="pcDesign" translate="no">
  <div role="status">${t('Сүўрет ашылып атыр…','Surat ochilmoqda…','Загрузка фото…')}</div>
  <div class="pcBody" hidden>
   <div class="pcModes" role="group" aria-label="${t('Белгилеў усылы','Belgilash usuli','Способ выделения')}">
    ${button('box',t('Төртмүйеш','To‘rtburchak','Прямоугольник'),'expand')}
    ${button('brush',t('Қәлем','Qalam','Кисть'),'edit')}
   </div>
   <div class="pcFrame"><div class="pcPaper">
    <canvas class="pcBackground" aria-hidden="true"></canvas><canvas class="pcMask" aria-label="${boxHelp}"></canvas><span hidden></span><i class="pcRect" hidden></i>
   </div></div>
   <label>${t('Қәлем өлшеми','Qalam o‘lchami','Кисть')}<input type="range" min="4" max="96" value="30"><output>30</output></label>
   <div class="pcTools">${button('undo',t('Кери','Orqaga','Отменить'),'back')}${button('reset',t('Тазалаў','Tozalash','Сбросить'))}${button('preview',preview,'compare')}</div>
  </div>
 </div>`,btn('close',t('Бийкарлаў','Bekor qilish','Отмена'),'','soft')+
 (options.download?'<button type="button" id="pcDownload" class="btn soft" disabled>'+icon('download')+t('Сақлаў','Saqlash','Скачать')+' JPG</button>':'')+
 '<button type="button" id="pcApply" class="btn green" disabled>'+icon('check')+confirmLabel+'</button>',true);
 modal.scrollTop=0;
 const root=$('#pcDesign'),apply=$('#pcApply'),q=s=>root.querySelector(s);
 const status=q('[role=status]'),undo=q('[data-pc=undo]'),reset=q('[data-pc=reset]'),show=q('[data-pc=preview]');
 const box=q('[data-pc=box]'),brush=q('[data-pc=brush]'),selection=q('.pcRect'),download=$('#pcDownload');
 let img;
 try{img=await readImage(src)}catch{status.textContent=t('Сүўрет ашылмады.','Surat ochilmadi.','Не удалось открыть фото.');return}
 if(!modal.open||!root.isConnected)return;
 const {width:w,height:h}=img,cv=q('.pcMask'),base=q('.pcBackground'),size=q('input'),cursor=q('.pcPaper span');
 cv.width=base.width=w;cv.height=base.height=h;
 q('.pcPaper').style.setProperty('--pc-ratio',String(w/h));
 const c=cv.getContext('2d',{willReadFrequently:true}),back=base.getContext('2d',{willReadFrequently:true});
 back.drawImage(img,0,0);q('.pcBody').hidden=false;
 c.strokeStyle=c.fillStyle='#ff4a21';c.lineCap=c.lineJoin='round';
 let viewing=false,drag=null,rectMode=true;
 const strokes=[];
 function controls(){
  undo.disabled=reset.disabled=show.disabled=apply.disabled=!strokes.length||!!drag;
  if(download)download.disabled=apply.disabled;
  box.disabled=brush.disabled=!!drag;
  box.setAttribute('aria-pressed',String(rectMode));brush.setAttribute('aria-pressed',String(!rectMode));
  q('label').hidden=rectMode;
  cv.setAttribute('aria-label',rectMode?boxHelp:help);
  show.setAttribute('aria-pressed',String(viewing));
  show.innerHTML=icon(viewing?'edit':'compare')+(viewing?edit:preview);
  cv.hidden=viewing;size.disabled=viewing;
  status.textContent=viewing?t('Белгиленген жер дөгерегиндеги өрнек пенен толтырылды.','Belgilangan joy atrofdagi naqsh bilan to‘ldirildi.','Область заполнена узором с соседних участков.'):rectMode?boxHelp:help;
  if(viewing||rectMode)cursor.hidden=true
 }
 function mark(stroke,pos){
  if(stroke.rect){c.fillRect(...stroke.rect);return}
  const [x,y]=stroke.points[pos];
  if(!pos){c.beginPath();c.arc(x,y,stroke.d/2,0,Math.PI*2);c.fill();return}
  c.lineWidth=stroke.d;c.beginPath();c.moveTo(...stroke.points[pos-1]);c.lineTo(x,y);c.stroke()
 }
 function repaint(){
  c.clearRect(0,0,w,h);
  for(const stroke of strokes)for(let i=0;i<(stroke.rect?1:stroke.points.length);i++)mark(stroke,i);
  viewing=false;back.drawImage(img,0,0);controls()
 }
 function result(){
  if(viewing)return true;
  const frame=back.getImageData(0,0,w,h);
  if(!fillDesignSelection(frame,c.getImageData(0,0,w,h).data)){
   status.textContent=t('Киширек жерди белгилең.','Kichikroq joyni belgilang.','Выделите участок поменьше.');return false
  }
  back.putImageData(frame,0,0);viewing=true;controls();return true
 }
 function pointer(e){
  const b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
  if(rectMode){
   if(!drag||e.pointerId!==drag.id)return;
   const u=Math.min(w,Math.max(0,x*w/b.width)),v=Math.min(h,Math.max(0,y*h/b.height));
   if(!drag.origin)drag.origin=[u,v];
   const [a,b0]=drag.origin;
   const l=Math.floor(Math.min(a,u)),r=Math.ceil(Math.max(a,u)),top=Math.floor(Math.min(b0,v)),bottom=Math.ceil(Math.max(b0,v));
   drag.rect=[l,top,r-l,bottom-top];
   Object.assign(selection.style,{left:l/w*100+'%',top:top/h*100+'%',width:(r-l)/w*100+'%',height:(bottom-top)/h*100+'%'});
   selection.hidden=false;
   return
  }
  cursor.style.left=x+'px';cursor.style.top=y+'px';
  cursor.style.width=cursor.style.height=size.value+'px';cursor.hidden=false;
  if(!drag||e.pointerId!==drag.id)return;
  drag.points.push([x*w/b.width,y*h/b.height]);mark(drag,drag.points.length-1)
 }
 cv.onpointerdown=e=>{
  if(drag||e.button!==0||viewing)return;
  cv.setPointerCapture(e.pointerId);drag={id:e.pointerId,d:+size.value*w/cv.getBoundingClientRect().width,points:[]};
  strokes.push(drag);controls();pointer(e)
 };
 cv.onpointermove=pointer;
 cv.onpointerleave=()=>{cursor.hidden=true};
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{
  if(e.pointerId!==drag?.id)return;
  if(rectMode&&e.type==='pointerup')pointer(e);
  const last=drag;
  drag=null;cursor.hidden=selection.hidden=true;
  if(e.type!=='pointerup'||(rectMode&&(!last.rect||last.rect[2]<2||last.rect[3]<2))){
   strokes.pop();repaint();return
  }
  if(rectMode)mark(last,0);
  controls()
 };
 box.onclick=()=>{rectMode=true;repaint()};
 brush.onclick=()=>{rectMode=false;repaint()};
 size.oninput=()=>{q('output').value=size.value};
 undo.onclick=()=>{strokes.pop();repaint()};
 reset.onclick=()=>{strokes.length=0;repaint()};
 show.onclick=()=>viewing?repaint():result();
 if(download)download.onclick=()=>{
  if(result())triggerDownload(base.toDataURL('image/jpeg',.95),'Bambuk-Studio.jpg')
 };
 apply.onclick=()=>{
  if(!result())return;
  const photo=base.toDataURL('image/jpeg',.95);
  closeDialog();onApply(photo)
 };
 controls()
}
