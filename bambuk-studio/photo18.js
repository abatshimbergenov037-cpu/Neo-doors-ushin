// Positions are the centre of the lower edge in normalized image coordinates.
const photoStock18={
 sofa:[.45,'Диван','Divan','Диван'],bed:[.48,'Кровать','Karavot','Кровать'],
 chair:[.18,'Кресло','Kreslo','Кресло'],media:[.46,'ТВ зона','TV zona','ТВ-зона'],
 desk:[.39,'Жумыс столы','Ish stoli','Стол'],shelves:[.16,'Китап шкафы','Javon','Стеллаж'],
 olive:[.13,'Өсимлик','O‘simlik','Растение'],hall:[.26,'Айна','Ko‘zgu','Зеркало'],
 prints:[.21,'Картиналар','Suratlar','Картины']
};
function validItems18(items){
 return (Array.isArray(items)?items:[]).slice(0,32).filter(p=>p&&typeof p.item==='string'&&Object.hasOwn(photoStock18,p.item)&&[p.x,p.y,p.w].every(Number.isFinite)).map(p=>({
  item:p.item,x:Math.max(0,Math.min(1,p.x)),y:Math.max(.025,Math.min(1,p.y)),w:Math.max(.025,Math.min(1.25,p.w)),flip:p.flip===true
 }))
}
function photoPaint18(cv,base,items,images){
 const c=cv.getContext('2d'),W=cv.width,H=cv.height;
 c.clearRect(0,0,W,H);c.drawImage(base,0,0,W,H);
 return items.map(p=>{
  const im=images.get(p.item);
  if(!im?.width)return null;
  const w=W*p.w,h=w*im.height/im.width,x=p.x*W,y=p.y*H;
  c.save();c.translate(x,y);
  if(p.flip)c.scale(-1,1);
  if(!['media','prints'].includes(p.item)){
   c.save();c.scale(w*.61,Math.min(w*.055,h*.15));
   const g=c.createRadialGradient(0,0,0,0,0,1);
   g.addColorStop(0,'#1e110782');g.addColorStop(1,'#1e110700');
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  c.drawImage(im,-w/2,-h,w,h);c.restore();
  return {x:x-w/2,y:y-h,w,h}
 })
}
async function placeOnPhoto18(base,items,load){
 const data=validItems18(items);
 if(!data.length)return base;
 const cv=document.createElement('canvas');cv.width=base.width;cv.height=base.height;
 const images=new Map(await Promise.all([...new Set(data.map(p=>p.item))].map(async k=>[k,await load(k)])));
 photoPaint18(cv,base,data,images);
 return cv
}
async function photoArrange18({base,items=[],load,lang,onSave,trace=null,style='custom'}){
 let theme=style;
 const i=lang==='uz'?2:lang==='ru'?3:1,t=(...names)=>names[i-1],name=k=>photoStock18[k][i];
 const dlg=document.createElement('dialog');dlg.className='pf18';
 const b=(id,text)=>'<button type="button" data-f="'+id+'">'+text+'</button>';
 const title=t('Мебель жайластырыў','Mebel joylash','Расставить мебель');
 const help=t('Мебельди таңлап, фотоның үстинде сүйрең.','Mebelni tanlang va suratda suring.','Добавьте мебель и двигайте её по фото.');
 dlg.setAttribute('aria-label',title);
 dlg.innerHTML='<div class="pfTop"><strong>'+title+'</strong>'+b('cancel',t('Бийкарлаў','Bekor qilish','Отмена'))+'</div>'+
 '<div class="pfAuto"><strong>'+t('Автодизайн','Avtodizayn','Автодизайн')+'</strong>'+b('living',t('Мийманхана','Mehmonxona','Гостиная'))+b('bedroom',t('Жатын бөлме','Yotoqxona','Спальня'))+b('work',t('Кабинет','Kabinet','Кабинет'))+b('gpt',typeof roomRender18!=='undefined'&&roomRender18?'GPT дизайн':'ChatGPT ↗')+'</div>'+
 '<div class="pfView"><canvas tabindex="0" aria-label="'+help+'"></canvas></div><div class="pfPick"></div>'+
 '<div class="pfBar"><select aria-label="'+title+'"></select><label>'+t('Өлшем','O‘lcham','Размер')+' <input type="range" min="2.5" max="125" step="0.5"></label>'+
 b('flip',t('Аўдарыў','Akslantirish','Отразить'))+b('front',t('Алға','Oldinga','Вперёд'))+b('back',t('Артқа','Orqaga','Назад'))+
 b('del',t('Өшириў','O‘chirish','Удалить'))+'</div><div class="pfHelp" role="status"></div>'+
 '<div class="pfEnd">'+b('undo',t('↶ Кери','↶ Qaytish','↶ Отменить'))+b('clear',t('Тазалаў','Tozalash','Очистить'))+
 b('jpg','↓ JPG')+b('apply',t('Қолланыў','Qo‘llash','Применить'))+'</div>';
 const q=s=>dlg.querySelector(s),btn=k=>q('[data-f="'+k+'"]'),cv=q('canvas'),c=cv.getContext('2d'),picker=q('.pfPick'),range=q('input'),list=q('select'),status=q('.pfHelp');
 let arr=validItems18(items),at=arr.length-1,rects=[],drag=null,frame=0,scaling=false,busy=true;
 const images=new Map(),undo=[];
 const save=()=>{undo.push([validItems18(arr),at]);if(undo.length>45)undo.shift()};
 cv.width=base.width;cv.height=base.height;
 const W=cv.width,H=cv.height;
 const paint=()=>{
  rects=photoPaint18(cv,base,arr,images);
  const r=rects[at];
  if(!r)return;
  const k=Math.max(1,W/Math.max(300,cv.clientWidth));
  c.save();c.strokeStyle='#143929';c.lineWidth=k*3;c.strokeRect(r.x,r.y,r.w,r.h);
  c.strokeStyle='#ffdc94';c.lineWidth=k*1.6;c.strokeRect(r.x,r.y,r.w,r.h);c.restore()
 };
 function draw(){
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;paint()})
 }
 function update(){
  const p=arr[at];scaling=false;
  list.innerHTML=arr.length?arr.map((v,j)=>'<option value="'+j+'">'+(j+1)+' · '+name(v.item)+'</option>').join(''):'<option>—</option>';
  list.value=String(at);
  range.value=p?p.w*100:25;
  range.disabled=list.disabled=!p;
  btn('flip').disabled=btn('del').disabled=!p;
  btn('front').disabled=!p||at===arr.length-1;
  btn('back').disabled=at<1;
  btn('undo').disabled=!undo.length;btn('clear').disabled=!arr.length;
  status.textContent=arr.length>=32?t('Шек 32 дана','Chegara 32 dona','Не более 32 предметов'):help;
  draw()
 }
 document.body.appendChild(dlg);
 dlg.onclose=()=>{if(frame)cancelAnimationFrame(frame);dlg.remove()};
 dlg.showModal();
 c.drawImage(base,0,0,W,H);
 status.textContent=t('Жүкленип атыр…','Yuklanmoqda…','Загрузка…');
 btn('apply').disabled=btn('jpg').disabled=true;
 const keys=Object.keys(photoStock18);
 picker.innerHTML=keys.map(k=>b(k,'<canvas width="134" height="76"></canvas><span>'+name(k)+'</span>')).join('');
 dlg.onclick=async e=>{
  const key=e.target.closest('[data-f]')?.dataset.f;if(!key||drag)return;
  if(key==='cancel')return dlg.close();
  if(busy)return;
  const p=arr[at];
  if(key==='apply'){
   busy=true;btn('apply').disabled=true;
   try{await onSave(validItems18(arr));dlg.close()}
   catch{busy=false;btn('apply').disabled=false;status.textContent=t('Қайта көриң.','Qayta urining.','Повторите попытку.')}
   return
  }
  if(['living','bedroom','work'].includes(key)){
   save();theme=key;arr=autoItems18(base,trace,key).filter(p=>images.has(p.item));at=arr.length-1;update();return
  }
  if(key==='gpt'||key==='jpg'){
   const image=document.createElement('canvas');image.width=W;image.height=H;
   photoPaint18(image,base,arr,images);
   if(key==='gpt')return chatPhoto18(image,lang,theme);
   const a=document.createElement('a');a.href=image.toDataURL('image/jpeg',.96);a.download='Bambuk-Mebel.jpg';a.click();return
  }
  if(key==='undo'){if(undo.length)[arr,at]=undo.pop()}
  else if(images.has(key)){
   if(arr.length>=32)return;
   save();
   const n=arr.filter(p=>p.item===key).length,im=images.get(key),wall=key==='prints'||key==='media';
   const w=Math.min(photoStock18[key][0],H/W*im.width/im.height*(wall?.42:.74));
   arr.push({item:key,x:.5+[0,-.18,.18,-.29,.29][n%5],y:key==='prints'?.51:key==='media'?.74:.875,w:Math.max(.025,w),flip:false});
   at=arr.length-1
  }else if(key==='clear'){save();arr=[];at=-1}
  else if(p){
   save();
   if(key==='del'){arr.splice(at,1);at=Math.min(at,arr.length-1)}
   if(key==='flip')p.flip=!p.flip;
   if(key==='front'||key==='back'){arr.splice(at,1);at+=key==='front'?1:-1;arr.splice(at,0,p)}
  }
  update()
 };
 await Promise.all(keys.map(async k=>{
  const b=btn(k);
  try{
   const im=await load(k),s=Math.min(130/im.width,74/im.height);
   b.querySelector('canvas').getContext('2d').drawImage(im,67-im.width*s/2,38-im.height*s/2,im.width*s,im.height*s);
   images.set(k,im)
  }catch{b.disabled=true}
 }));
 if(!dlg.open)return;
 busy=false;btn('apply').disabled=btn('jpg').disabled=false;
 list.onchange=()=>{at=+list.value;update()};
 range.oninput=()=>{
  if(!arr[at])return;
  if(!scaling)save();scaling=true;
  arr[at].w=+range.value/100;draw()
 };
 range.onchange=()=>{scaling=false};
 const probe=document.createElement('canvas').getContext('2d',{willReadFrequently:true});probe.canvas.width=probe.canvas.height=1;
 const xy=e=>{
  const b=cv.getBoundingClientRect();
  return [(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height]
 };
 function hit(x,y){
  let hit=-1;
  for(let j=rects.length-1;j>=0;j--){
   const r=rects[j];if(!r)continue;
   const u=(x*W-r.x)/r.w,v=(y*H-r.y)/r.h;if(u<0||u>1||v<0||v>1)continue;
   if(hit<0)hit=j;
   const p=arr[j],im=images.get(p.item);probe.clearRect(0,0,1,1);
   probe.drawImage(im,(p.flip?1-u:u)*im.width,v*im.height,1,1,0,0,1,1);
   if(probe.getImageData(0,0,1,1).data[3]>25)return j
  }
  return hit
 }
 const move=(p,x,y)=>{p.x=Math.max(0,Math.min(1,x));p.y=Math.max(.025,Math.min(1,y));draw()};
 cv.onpointerdown=e=>{
  if(busy||drag||e.button>0)return;
  const [x,y]=xy(e);at=hit(x,y);update();if(at<0)return;
  const p=arr[at];
  cv.setPointerCapture(e.pointerId);drag={id:e.pointerId,dx:p.x-x,dy:p.y-y}
 };
 cv.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(!drag.moved){save();drag.moved=true;btn('undo').disabled=false}
  const [x,y]=xy(e);move(arr[at],x+drag.dx,y+drag.dy)
 };
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{if(e.pointerId===drag?.id)drag=null};
 cv.onkeydown=e=>{
  const p=arr[at];if(busy||drag||!p)return;
  if(e.key==='Delete'){btn('del').click();return}
  const step=e.shiftKey?10:1;
  if(e.key.startsWith('Arrow')){
   e.preventDefault();if(!e.repeat)save();btn('undo').disabled=false;
   move(p,p.x+step*((e.key==='ArrowRight')-(e.key==='ArrowLeft'))/W,p.y+step*((e.key==='ArrowDown')-(e.key==='ArrowUp'))/H)
  }
 };
 update()
}

// Find the most frontal open wall and use its visible skirting as the baseline.
function autoItems18(base,trace,type='living'){
 const aspect=base.width/base.height,cl=(x,l,h)=>Math.max(l,Math.min(h,x));
 let score=0,mid=.5,span=.64,ground=.83;
 for(const p of trace?.planes||[]){
  const xs=p.points.map(v=>v[0]),ys=p.points.map(v=>v[1]),l=Math.min(...xs),r=Math.max(...xs),w=r-l;
  if(w<.17)continue;
  const low=Math.max(...ys),high=Math.min(...ys);
  const feet=p.points.filter(v=>v[1]>high+.72*(low-high)).map(v=>v[1]);
  const penalty=((l<.015||r>.985)&&w<.72)?.7:1;
  let merit=w*penalty;
  for(const h of trace.holes||[]){
   if(!h.length)continue;
   const hx=h.map(v=>v[0]),hy=h.map(v=>v[1]),c=(Math.max(...hx)+Math.min(...hx))/2;
   if(c>l&&c<r&&Math.max(...hy)-Math.min(...hy)>.34)merit*=.65
  }
  if(merit>score){score=merit;span=cl(w,.34,.83);mid=cl((l+r)/2,.34,.66);ground=cl(feet.reduce((a,b)=>a+b,0)/feet.length,.55,.86)}
 }
 const put=(item,x,y,w,flip=false)=>{
  const r={sofa:.31,chair:1.14,olive:2,media:.44,desk:.51,bed:.44,shelves:2.2,prints:.66,hall:1.04}[item];
  w=Math.min(w,.9,(y-.07)/(aspect*r));
  return {item,x:cl(x,w/2,1-w/2),y:Math.min(.99,y),w,flip}
 };
 const left=cl(mid-span*.63,.10,.30),right=cl(mid+span*.63,.70,.89);
 const y=cl(ground+.066,.67,.935),plant=put('olive',left,y-.018,cl(span*.29,.105,.166));
 if(type==='bedroom')return [plant,put('bed',mid,Math.min(.975,y+.05),cl(span*.96,.41,.64)),put('prints',mid,ground-.3,span*.39)];
 if(type==='work')return [put('shelves',left,ground+.03,span*.28),put('desk',mid,y,span*.78),put('olive',right,y,.12)];
 return [plant,put('sofa',mid,y,cl(span*1.03,.4,.64)),put('chair',right,Math.min(.995,y+.095),cl(span*.43,.16,.24),true)]
}
// Explicit handoff only. No room data are sent from the site.
function chatPhoto18(base,lang,style='living'){
 const pick=(k,u,r)=>lang==='uz'?u:lang==='ru'?r:k;
 const c=document.createElement('canvas');c.width=base.width;c.height=base.height;c.getContext('2d').drawImage(base,0,0);
 const d=document.createElement('dialog');d.className='pf18 pfChat18';
 const text=pick('Усы фотодан фотореалистлик интерьер жаса. Бөлмениң формасын, түсириў мүйешин, терезени, есикти, кондиционерди, бамбук панельлердиң реңин, нағысын ҳәм шеклерин сақла.','Shu suratdan fotorealistik interyer yarat. Xonaning shakli, rakursi, eshik, deraza, konditsioner, bambuk panellar rangi, naqshi va choklarini saqla.','Создай фотореалистичный интерьер по этому фото. Сохрани геометрию, ракурс, окна, двери, кондиционер, цвета, фактуру и швы бамбуковых панелей.')+' '+
 (style==='bedroom'?pick('Жатын бөлме.','Yotoqxona.','Спальня.'):style==='work'?pick('Жумыс кабинети.','Ish xonasi.','Рабочий кабинет.'):style==='custom'?'':pick('Жайлы мийманхана.','Shinam mehmonxona.','Уютная гостиная.'))+' '+
 pick('Мебельди белгиленген орынларында сақла. Бос жерлерге сәйкес мебель, жумсақ жыллы жарық ҳәм табиғый сая қос. Жазыўсыз бир сүўрет жаса.','Mebel joylashuvini saqla. Bo‘sh joylarni mos mebel bilan to‘ldir. Iliq yorug‘lik va tabiiy soyalar qo‘sh. Matnsiz bitta rasm yarat.','Сохрани расстановку мебели. Дополни пустые зоны подходящей мебелью, добавь мягкое тёплое освещение и естественные тени. Одно изображение без надписей.');
 const b=(k,l)=>'<button type="button" data-chat="'+k+'">'+l+'</button>';
 d.innerHTML='<div class="pfTop"><strong>ChatGPT · '+pick('Интерьер дизайны','Interyer dizayni','Дизайн интерьера')+'</strong>'+b('close','×')+'</div>'+
 '<p>'+pick('Фото ҳәм тапсырма бирге көшириледи. Бос чат ашылса, «Ask ChatGPT» жолында Ctrl + V басың. Сүўрет көринген соң Enter басың.','Surat va topshiriq birga nusxalanadi. Bo‘sh chat ochilsa, «Ask ChatGPT» maydonida Ctrl + V bosing. Surat chiqqach Enter bosing.','Фото и задание копируются вместе. В пустом чате нажмите Ctrl + V в поле «Ask ChatGPT». Когда появится фото, нажмите Enter.')+'</p>'+
 '<img alt="'+pick('Бөлме дизайны','Xona dizayni','Дизайн комнаты')+'"><textarea aria-label="ChatGPT" rows="3" maxlength="2500"></textarea>'+
 '<button type="button" class="q29Launch" data-count29>'+pick('Панель ҳәм тарақ есабы','Panel va reyka hisobi','Расчёт панелей и реек')+'</button>'+
 '<div class="transfer28"></div><details class="separate28"><summary>'+pick('Фото ҳәм текстти бөлек алыў','Foto va matnni alohida olish','Фото и текст по отдельности')+'</summary><div class="pfEnd">'+b('save',pick('JPG сақлаў','JPG saqlash','Сохранить JPG'))+b('copy',pick('Текстти көшириў','Matnni nusxalash','Скопировать текст'))+'</div><div class="separateMsg28" role="status"></div></details>';
 const img=d.querySelector('img'),msg=d.querySelector('textarea'),out=d.querySelector('.separateMsg28');
 msg.value=text;img.src=c.toDataURL('image/jpeg',.97);
 const pack=handoff28(d.querySelector('.transfer28'),msg,()=>c,lang);
 d.onclick=async e=>{
  const k=e.target.closest('[data-chat]')?.dataset.chat;
  if(k==='close')d.close();
  if(k==='save'){const a=document.createElement('a');a.href=img.src;a.download='Bambuk-ChatGPT.jpg';a.click()}
  if(k==='copy'){
   pack.reset();try{await navigator.clipboard.writeText(msg.value);out.textContent=pick('Көширилди','Nusxalandi','Скопировано')}
   catch{msg.focus();msg.select();out.textContent=pick('Белгиленген текстти көширип алың.','Matnni nusxalang.','Скопируйте выделенный текст.')}
  }
 };
 if(typeof roomRender18!=='undefined'&&roomRender18)directRender18(d,c,msg,img,out,pick);
 d.onclose=()=>{pack.destroy();d.remove()};document.body.appendChild(d);d.showModal();pack.prepare()
}

// Only enabled for the signed-in shop owner with the server-side key configured.
function directRender18(d,c,msg,img,out,t){
 const btn=document.createElement('button'),note=document.createElement('p');
 msg.maxLength=1800;
 btn.type='button';btn.className='makeRoom18';
 btn.textContent=t('GPT дизайн жаратыў','GPT dizayn yaratish','Создать GPT-дизайн');
 note.textContent=t('Усы фото ҳәм тапсырма OpenAI-ға жибериледи. Бир сүўрет ушын API есабынан ақы алыныўы мүмкин.','Surat va topshiriq OpenAI ga yuboriladi. Bitta rasm uchun API hisobingizdan haq olinishi mumkin.','Фото и запрос будут отправлены в OpenAI. Возможна оплата одного изображения со счёта API.');
 msg.after(note,btn);btn.after(out);
 let url=null;
 d.addEventListener('close',()=>{if(url)URL.revokeObjectURL(url)});
 btn.onclick=async()=>{
  if(btn.disabled||!msg.value.trim())return;
  btn.disabled=msg.disabled=true;
  out.textContent=t('Дизайн таярланып атыр…','Dizayn tayyorlanmoqda…','Готовим дизайн…');
  try{
   const f=document.createElement('canvas'),ratio=Math.min(1,1600/Math.max(c.width,c.height));
   f.width=Math.max(1,Math.round(c.width*ratio));f.height=Math.max(1,Math.round(c.height*ratio));
   f.getContext('2d').drawImage(c,0,0,f.width,f.height);
   let src=f.toDataURL('image/jpeg',.94);
   if(src.length>3200000)src=f.toDataURL('image/jpeg',.81);
   const r=await fetch('/api/room-render',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({src,prompt:msg.value,confirm:true})});
   if(!r.ok||!r.headers.get('content-type')?.startsWith('image/jpeg'))throw Error();
   const blob=await r.blob();if(!d.open)return;
   url=URL.createObjectURL(blob);
   const test=new Image();test.src=url;await test.decode();
   if(!d.open)return;
   img.src=url;img.style.maxHeight='62dvh';msg.hidden=btn.hidden=note.hidden=true;
   d.querySelector('p').textContent=t('Сүўретти JPG түринде сақлаң.','Suratni JPG qilib saqlang.','Сохраните изображение в JPG.');
   d.querySelector('.pfEnd').innerHTML='<button type="button" data-chat="save">↓ JPG</button>';
   out.textContent='';d.scrollTop=0
  }catch{
   if(url){URL.revokeObjectURL(url);url=null}
   out.textContent=t('GPT дизайны алынбады. Төмендеги ChatGPT түймесин қолланып көриң.','GPT rasmni yaratolmadi. Quyidagi ChatGPT tugmasidan foydalaning.','Изображение не получено. Попробуйте кнопку ChatGPT ниже.');
   btn.disabled=msg.disabled=false
  }
 }
}
