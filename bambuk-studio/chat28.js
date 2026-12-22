// The handoff is a visible photograph with a separate, readable brief below it.
// No images or prompts in URLs. Never report a clipboard write as a sent chat.
function makeBrief28(photo,prompt,lang='kaa'){
 const w=photo.naturalWidth||photo.width,h=photo.naturalHeight||photo.height;
 if(!w||!h)throw Error('photo');
 const cv=document.createElement('canvas'),c=cv.getContext('2d');
 const factor=Math.min(2200/Math.max(w,h),Math.max(1,1120/w));
 const pw=Math.max(1,Math.round(w*factor)),ph=Math.max(1,Math.round(h*factor)),width=Math.max(800,pw);
 const size=Math.round(Math.max(19,width/46)),pad=Math.round(size*1.4),lh=Math.round(size*1.31);
 const font=size+'px Arial, sans-serif',limit=width-2*pad;
 c.font=font;
 const rows=[];
 for(const paragraph of String(prompt||'').trim().split(/\r?\n/)){
  if(!paragraph.trim())continue;
  let line='';
  for(const word of paragraph.trim().split(/\s+/u)){
   const next=line?line+' '+word:word;
   if(c.measureText(next).width<=limit){line=next;continue}
   if(line)rows.push(line);line='';
   if(c.measureText(word).width<=limit){line=word;continue}
   for(const ch of word){
    if(c.measureText(line+ch).width>limit){rows.push(line);line=''}
    line+=ch
   }
  }
  if(line)rows.push(line)
 }
 if(!rows.length||rows.length>96)throw Error('prompt');
 cv.width=width;cv.height=ph+pad*2+lh*(1+rows.length);
 c.fillStyle='#fff';c.fillRect(0,0,width,cv.height);
 c.imageSmoothingQuality='high';c.drawImage(photo,Math.floor((width-pw)/2),0,pw,ph);
 c.fillStyle='#185242';c.fillRect(0,ph,width,Math.ceil(size/5));c.textBaseline='top';
 c.font='bold '+size+'px Arial, sans-serif';
 const label=lang==='ru'?'Задание для фото выше · Результат без текста':lang==='uz'?'Yuqoridagi foto uchun topshiriq · Natija matnsiz':'Жоқарыдағы фото ушын тапсырма · Нәтийже жазыўсыз';
 c.fillText(label,pad,ph+pad,limit);
 c.fillStyle='#18251f';c.font=font;
 rows.forEach((s,i)=>c.fillText(s,pad,ph+pad+(1+i)*lh,limit));
 return cv
}
function handoff28(host,input,photo,lang='kaa'){
 const tr=(a,b,c)=>lang==='ru'?c:lang==='uz'?b:a;
 const url='https://chatgpt.com/';
 const copyOpen=tr('Көшириў ҳәм ChatGPT ашыў','Nusxalash va ChatGPT ochish','Скопировать и открыть ChatGPT');
 const copy=tr('Тек көшириў','Faqat nusxalash','Только копировать');
 const save=tr('PNG сақлаў','PNG saqlash','Сохранить PNG');
 const open=tr('ChatGPT ашыў','ChatGPT ochish','Открыть ChatGPT');
 const share=tr('Бөлисиў','Ulashish','Поделиться');
 const note=tr('Бос чат ашылса, «Ask ChatGPT» жолына Ctrl + V менен қойың. Сүўрет қосылған соң Enter басың.','Foto va topshiriq bitta PNG faylda. ChatGPT’da Ctrl + V bosing, rasm qo‘shilgach yuboring.','Фото и задание в одном PNG. Вставьте его в ChatGPT через Ctrl + V и отправьте после появления фото.');
 const fallback=tr('Көшириўге рухсат жоқ. «PNG сақлаў» түймесин басың. ChatGPT-де «+» арқалы усы файлды қосып жибериң.','Nusxalash imkonsiz. PNG faylni saqlang, ChatGPT’da «+» orqali biriktirib yuboring.','Копирование недоступно. Сохраните PNG, прикрепите его через «+» в ChatGPT и отправьте.');
 const done=tr('Көширилди. ChatGPT-де хабар жазатуғын жерге Ctrl + V басың. Сүўрет қосылған соң жибериң.','Nusxalandi. ChatGPT xabar maydonida Ctrl + V bosing va rasm chiqqach yuboring.','Скопировано. Нажмите Ctrl + V в поле сообщения ChatGPT и отправьте после появления фото.');
 const saved=tr('ChatGPT-де «+» басың. Bambuk-ChatGPT.png файлын таңлап жибериң.','ChatGPT’da «+» ni bosing. Bambuk-ChatGPT.png faylini tanlab yuboring.','В ChatGPT нажмите «+», выберите Bambuk-ChatGPT.png и отправьте.');
 const preparing=tr('Таярланып атыр…','Tayyorlanmoqda…','Подготовка…');
 const failure=tr('Тапсырманы тексериң ямаса JPG ҳәм текстти бөлек қосың.','Topshiriqni tekshiring yoki JPG va matnni alohida yuboring.','Проверьте задание или отправьте JPG и текст отдельно.');
 host.classList.add('bundle28');
 host.innerHTML='<div class="head28"><button type="button" class="go28">'+copyOpen+'</button></div>'+
  '<div role="status" aria-live="polite" class="notice28"></div>'+
  '<div class="ways28"><button type="button" class="clip28">'+copy+'</button><a class="save28" download="Bambuk-ChatGPT.png">'+save+'</a><button type="button" class="share28" hidden>'+share+'</button></div>'+
  '<a class="link28" href="'+url+'" rel="noopener noreferrer" target="_blank" hidden>'+open+'</a>';
 const q=sel=>host.querySelector(sel),go=q('.go28'),clip=q('.clip28'),link=q('.link28'),download=q('.save28'),system=q('.share28'),status=q('.notice28');
 const say=(s,state='')=>{status.hidden=!s;status.textContent=s;status.dataset.state=state};
 const enable=ok=>{go.disabled=clip.disabled=system.disabled=!ok;download.setAttribute('aria-disabled',String(!ok))};
 let serial=0,objectUrl='',timer=null,blob=null,file=null;
 function clear(){
  serial++;clearTimeout(timer);if(objectUrl)URL.revokeObjectURL(objectUrl);objectUrl='';blob=file=null;
  download.removeAttribute('href');link.hidden=system.hidden=true;enable(false);say('')
 }
 function prepare(){
  clear();const tag=serial;
  say(preparing);
  timer=setTimeout(()=>{
   if(tag!==serial)return;
   try{
    const canvas=makeBrief28(photo(),input.value,lang);
    canvas.toBlob(result=>{
     if(tag!==serial)return;
     if(!result||result.size>19e6){say(failure,'warn');return}
     blob=result;download.href=objectUrl=URL.createObjectURL(blob);
     enable(true);say(host.id==='transfer28'?note:'');
     try{file=new File([blob],'Bambuk-ChatGPT.png',{type:'image/png'});system.hidden=!(navigator.share&&navigator.canShare?.({files:[file]}))}catch{}
    },'image/png')
   }catch{say(failure,'warn')}
  },60)
 }
 async function write(launch){
  if(!blob)return;
  const token=serial;enable(false);
  try{
   await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);
   if(token!==serial)return;
   say(done,'ok');link.hidden=false;
   if(launch){try{window.open(url,'_blank','noopener,noreferrer')}catch{}}
  }catch{
   if(token===serial){say(fallback,'warn');link.hidden=false;download.focus({preventScroll:true})}
  }finally{if(token===serial)enable(true)}
 }
 go.onclick=()=>write(true);clip.onclick=()=>write(false);
 download.onclick=e=>{if(!blob){e.preventDefault();return}say(saved,'ok');link.hidden=false};
 system.onclick=async()=>{
  if(!file||!blob)return;
  const token=serial;
  try{await navigator.share({files:[file]});if(token===serial)say(tr('Таңланған программада жибериўди тастыйықлаң.','Tanlangan dasturda yuborishni tasdiqlang.','Подтвердите отправку в выбранном приложении.'))}
  catch(e){if(token===serial)say(e.name==='AbortError'?note:fallback)}
 };
 input.addEventListener('input',prepare);
 return {prepare,clear,reset:()=>{say(note);link.hidden=true},destroy:()=>{clear();input.removeEventListener('input',prepare)}}
}
