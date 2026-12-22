// The photo defines faces and material proportions. Only measured dimensions
// and confirmed wall openings enter the order. One slot is one physical wall.
function quoteData17(trace,slots,design){
 const keys=slots.filter(k=>trace.planes.some(p=>p.slot===k)),calc=trace.calc||{},rates=calc.rates||{};
 const walls=[],stock=new Map(),ids=[],open=calc.open||[],reserve=calc.reserve??0;
 const mm=v=>Math.round(1000*v),valid=x=>Number.isFinite(x)&&x>=.05&&x<=100;
 let error='',badSlot=-1;
 for(const k of keys){
  const model=design[slots.indexOf(k)],m=trace.measures?.[k];
  if(!model?.bands?.length||model.graphic){error='graphic';badSlot=k;continue}
  const total=model.bands.reduce((a,b)=>a+b.w,0);
  let pos=0,last=0;
  const bands=model.bands.map((b,i)=>{
   const own=Object.hasOwn(rates,b.key),price=Number(own?rates[b.key]:b.price)||0;
   const prop={key:b.key,name:b.name,price,pw:b.pw,ph:b.ph,kind:b.kind||'panel',unit:b.unit||'piece',example:!!b.example&&!own};
   stock.set(b.key,prop);
   pos+=b.w;
   const edge=i===model.bands.length-1?mm(m?.w):Math.round(mm(m?.w)*pos/total);
   const width=(edge-last)/1000;last=edge;
   return {...prop,w:width,h:m?.h,dir:'v'}
  });
  if(!valid(m?.w)||!valid(m?.h))continue;
  ids.push(k);
  walls.push({w:m.w,h:m.h,bands,openings:open.filter(o=>o.slot===k).map(({x,y,w,h})=>({x,y,w,h}))})
 }
 const result=!error&&walls.length?quoteCount17(walls,reserve):null;
 if(result&&!result.ok){error=result.error;badSlot=ids[result.wall]}
 const completeWalls=walls.length===keys.length&&walls.length>0&&!error;
 const data=result?.ok?result:{gross:0,net:0,openings:0,panels:0,rails:0,total:0,complete:false};
 const lines=completeWalls?data.lines.map(b=>({...b,example:stock.get(b.key)?.example})):Array.from(stock.values());
 return {...data,measured:error?0:walls.length,totalWalls:keys.length,keys,stock:Array.from(stock.values()),lines,
   error,badSlot,complete:completeWalls&&!!data.complete,suggested:!!calc.suggested,example:lines.some(b=>b.example),reserve}
}
// The spans of a photographed window are a guide for the input fields.
// A sill projects beyond the jambs. Avoid including it in the width.
function quoteOpening17(trace,slots){
 const list=[],clip=x=>Math.max(0,Math.min(1,x));
 for(const hole of trace.holes||[]){
  for(const p of trace.planes){
   if(!slots.includes(p.slot))continue;
   const [a,b,c,d,e,f,g,h,j]=projective(traceProjection(p.points));
   const points=hole.map(([x,y])=>[(a*x+b*y+c)/(g*x+h*y+j),(d*x+e*y+f)/(g*x+h*y+j)]);
   const ys=points.map(z=>z[1]),top=Math.min(...ys),bottom=Math.max(...ys);
   if(!(top>=-.04&&bottom<=1.05&&bottom-top>.29&&bottom-top<1.04))continue;
   const xs=points.filter(z=>z[1]<=top+(bottom-top)*.78).map(z=>z[0]);
   const l=Math.min(...xs),r=Math.max(...xs);
   if(!(l>=-.02&&r<=1.02&&r-l>.075&&r-l<.87))continue;
   const area=Math.abs(points.reduce((s,[x,y],i)=>s+x*points[(i+1)%points.length][1]-y*points[(i+1)%points.length][0],0)/2);
   if(!(area>.65*(r-l)*(bottom-top)))continue;
   list.push({slot:p.slot,x:clip(l),y:clip(1-bottom),w:clip(r)-clip(l),h:clip(bottom)-clip(top)});break
  }
 }
 return list
}
function quotePanel17(host,{trace,slots,design,art,lang,onChange,ratio=16/9}){
 const t=(a,b,c)=>lang==='uz'?b:lang==='ru'?c:a;
 const m=t('м','m','м'),sqm=m+'²',som=t('сум','so‘m','сум'),pc=t('дана','dona','шт.');
 const word=t('Дийўал','Devor','Стена'),width=t('Ени','Eni','Ширина'),height=t('Бийиклиги','Balandligi','Высота');
 const amount=n=>Math.round(n).toLocaleString('en-US').replace(/,/g,' '),area=n=>Number(n.toFixed(3)).toString().replace('.',',');
 const field=(role,value,title,extra='')=>'<input data-q="'+role+'" '+extra+' aria-label="'+esc(title)+'" inputmode="'+(role==='rate'?'numeric':'decimal')+'" maxlength="'+(role==='rate'?16:7)+'" placeholder="—" autocomplete="off" value="'+esc(String(value??'').replace('.',','))+'">';
 const first=quoteData17(trace,slots,design),{stock,keys}=first;
 const one=(sel,node=host)=>node.querySelector(sel),all=(sel,node=host)=>Array.from(node.querySelectorAll(sel));
 const sel=k=>'[data-q="'+k+'"]',get=k=>one(sel(k)),num=x=>Number(String(x).replace(/[\s\u00a0]+/g,'').replace(',','.'));
 const label=k=>word+' '+(slots.indexOf(k)+1),sections=trace.measures||{};
 const side=(act,name)=>'<button type="button" data-qact="'+act+'">'+name+'</button>';
 const suggestions=quoteOpening17(trace,keys);
 const headings=t('Панель есабы','Panel hisobi','Расчёт панелей');
 const repeated=keys.find(k=>trace.planes.filter(p=>p.slot===k).length>1);
 const info=t('Бир дийўал номери бир рет есапланады.','Bitta devor raqami bir marta hisoblanadi.','Один номер стены учитывается один раз.');
 const currentRates={...trace.calc?.rates};
 host.innerHTML='<div class="qHead" data-q="status" role="status" aria-live="polite"></div>'+
  side('jump',t('Баҳаларды жазыў','Narxlarni kiritish','Ввести цены'))+
  '<details class="qHelp"><summary>'+t('Фотодан шамалап есаплаў','Suratdan taxminiy hisoblash','Прикинуть по фото')+'</summary>'+
   '<small>'+t('Бийикликке қарап көринген ени шамаланады. Бул түйме жазылған өлшемлерди алмастырады.','Ko‘ringan eni balandlikka qarab taxmin qilinadi. Kiritilgan o‘lchamlar almashtiriladi.','По высоте оценивается видимая ширина. Внесённые размеры будут заменены.')+'</small>'+
   '<label class="qExtra">'+height+', '+m+field('sampleH',sections[keys[0]]?.h||2.8,height,'data-ratio="'+Number(ratio)+'"')+'</label>'+
   side('guess',t('Шамалап толтырыў','Taxminiy to‘ldirish','Подставить оценку'))+'</details>'+
  '<div data-q="verified">'+side('accept',t('Өлшемлерди тексердим','O‘lchamlarni tekshirdim','Замеры проверены'))+'</div>'+
  '<button type="button" data-count29 class="q29Launch">'+t('Панель ҳәм тарақ есабы','Panel va reyka hisobi','Расчёт панелей и реек')+'</button>'+
  '<div class="qLabels"><b>'+word+'</b><span>'+width+', '+m+'</span><span>'+height+', '+m+'</span></div>'+
  keys.map(k=>'<div class="qDim" data-wall="'+k+'"><b>'+String(slots.indexOf(k)+1).padStart(2,'0')+'</b>'+
   field('w',sections[k]?.w,label(k)+' · '+width)+field('h',sections[k]?.h,label(k)+' · '+height)+'</div>').join('')+
  (keys.length>1?side('equal',t('Бийиклигин ҳәммесине қойыў','Balandlikni barchasiga qo‘llash','Одна высота для всех')):'')+
  (repeated!==undefined?'<small>'+info+'</small>':'')+
  '<details data-q="openbox" '+(trace.calc?.open?.length?'open':'')+'><summary>'+t('Есик ҳәм айна','Eshik va deraza','Двери и окна')+' · <span data-q="oc"></span></summary>'+
  '<small>'+t('Тек киритилген өлшемлер шегериледи. Сол шеттен ҳәм полдан аралықты көрсетин.','Faqat kiritilgan o‘lchamlar ayriladi. Chapdan va poldan masofani ko‘rsating.','Вычитаются только внесённые проёмы. Отступы от левого края и от пола.')+'</small>'+
  '<div data-q="holes"></div>'+side('add',t('+ Есик ямаса айна','+ Eshik yoki deraza','+ Добавить проём'))+
  (suggestions.length?side('suggest',t('Фотодан шамалап толтырыў','Suratdan taxminiy to‘ldirish','Прикинуть по фото')):'')+'</details>'+
  '<label class="qExtra">'+t('Запас, %','Zaxira, %','Запас, %')+field('reserve',first.reserve,'%', '')+'</label>'+
  '<b>'+t('Панель баҳалары','Panel narxlari','Цены панелей')+' · '+som+'</b>'+
  stock.map((b,i)=>'<div class="qLine"><div><canvas width="58" height="78" data-swatch="'+i+'"></canvas><span translate="no"><b>'+esc(b.name)+'</b><small>'+Math.round(b.pw*1000)/10+' × '+Math.round(b.ph*1000)/10+' '+t('см','sm','см')+' · '+(b.unit==='area'?sqm:pc)+'</small></span>'+
    field('rate',Object.hasOwn(currentRates,b.key)?currentRates[b.key]||'':b.price||'',b.name+' · '+som,'data-i="'+i+'"')+'</div><small data-sub="'+i+'"></small></div>').join('')+
  (stock.length>1&&new Set(stock.map(b=>b.unit)).size===1?side('copyrate',t('Бирдей баҳа қойыў','Bitta narx qo‘yish','Одна цена для всех')):'')+
  '<div data-q="bottom" class="qFoot"></div>'+
  '<small>'+t('Тек панельлер. Желим, профиль ҳәм монтаж кирмейди. Кесиўден алдын өлшемлерди тексериң.','Faqat panellar. Yelim, profil va montaj kirmaydi. Kesishdan oldin o‘lchamlarni tekshiring.','Только панели, без клея, профилей и монтажа. Проверьте замеры до раскроя.')+'</small>';
 for(const cv of all('[data-swatch]')){
  const img=art?.get(stock[+cv.dataset.swatch].key);
  if(img?.width)cv.getContext('2d').drawImage(img,0,0,58,78)
 }
 const row=(o={})=>{
  const el=document.createElement('div');el.className='qOpening';
  const cols=[['ow',width,o.w],['oh',height,o.h],['x',t('Солдан','Chapdan','Слева'),o.x??0],['y',t('Полдан','Poldan','От пола'),o.y??0]];
  el.innerHTML='<div><select aria-label="'+word+'">'+keys.map(k=>'<option value="'+k+'" '+(o.slot===k?'selected':'')+'>'+label(k)+'</option>').join('')+'</select>'+side('remove','×')+'</div>'+
   '<div class="qCols">'+cols.map(([a,title,v])=>'<label>'+title+', '+m+field(a,v,title)+'</label>').join('')+'</div>'+
   (o.approx?'<small>'+t('Шамалап алынды. Орнында тексериң.','Taxminiy. Joyida tekshiring.','Приблизительно. Проверьте на месте.')+'</small>':'');
  if(o.approx)el.dataset.approx='1';
  get('holes').appendChild(el)
 };
 for(const o of trace.calc?.open||[])if(keys.includes(o.slot))row(o);
 let lastH=null,lastRate=null,lastResult,notice='';
 const dims=()=>all('.qDim');
 const boxValues=()=>{
  const m={};
  for(const el of dims()){
   const w=num(one(sel('w'),el).value),h=num(one(sel('h'),el).value);
   if(w>=.05&&h>=.05&&w<=100&&h<=100)m[el.dataset.wall]={w,h}
  }
  return m
 };
 let suggested=!!trace.calc?.suggested;
 function sync(){
  const measures=boxValues(),open=[],rates={},reserve=num(get('reserve').value);
  let issue='',partial=false;
  for(const el of dims()){
   const k=el.dataset.wall,filled=one(sel('w'),el).value.trim()||one(sel('h'),el).value.trim();
   const invalid=!measures[k]&&!!filled;
   if(invalid)partial=true;
   el.classList.toggle('bad17',invalid)
  }
  for(const el of all('.qOpening')){
   const slot=+one('select',el).value;
   const read=k=>num(one(sel(k),el).value);
   const o={slot,w:read('ow'),h:read('oh'),x:read('x'),y:read('y')};
   if(el.dataset.approx)o.approx=true;
   if(!measures[slot]||!(o.w>0&&o.h>0&&o.x>=0&&o.y>=0))issue='opening';
   open.push(o)
  }
  get('oc').textContent=open.length;
  if(!(reserve>=0&&reserve<=100))issue='reserve';
  for(const el of all(sel('rate'))){
   const k=stock[+el.dataset.i].key,v=num(el.value);
   const ok=Number.isSafeInteger(v)&&v>=0&&v<=9999999999999;
   if(!ok)issue='price';
   el.classList.toggle('bad17',!ok);
   if(el.dataset.changed||Object.hasOwn(currentRates,k))rates[k]=ok?v:0
  }
  const approx=suggested||open.some(o=>o.approx);
  const calc={rates,open,reserve,suggested:approx};
  const q=quoteData17({...trace,measures,calc},slots,design);
  issue=issue||q.error||(partial?'partial':'');
  const errors={
   price:t('Баҳаға пүтин сан жазың.','Narxni butun sonda kiriting.','Укажите целую цену.'),
   reserve:t('Запас 0–100% болсын.','Zaxira 0–100% bo‘lsin.','Запас от 0 до 100%.'),
   opening:t('Дийўал ҳәм бос орын өлшемлерин толтырың.','Devor va ochiqlik o‘lchamlarini to‘ldiring.','Заполните размеры стены и проёма.'),
   bounds:t('Бос орын дийўалдан шығып кетти.','Ochiqlik devor chegarasidan chiqdi.','Проём выходит за границы стены.'),
   overlap:t('Есик ҳәм айна орынлары кесилиседи.','Ochiqliklar ustma-ust tushgan.','Проёмы пересекаются.'),
   graphic:t('Есап ушын панель таңлаң.','Hisoblash uchun panel tanlang.','Выберите панели для расчёта.'),
   partial:t('Ени ҳәм бийиклиги 0,05–100 м болсын.','Eni va balandligi 0,05–100 m.','Укажите ширину и высоту от 0,05 до 100 м.')
  };
  const msg=issue?(errors[issue]||t('Өлшемлерди тексериң.','O‘lchamlarni tekshiring.','Проверьте размеры.')):'';
  if(issue){q.complete=false;q.measured=0}
  const full=q.measured===q.totalWalls&&q.totalWalls>0;
  const status=get('status');
  const qty=full?amount(q.panels)+' '+t('панель','panel','пан.')+(q.rails?' + '+q.rails+' '+t('рейка','reyka','реек'):'')+' · '+area(q.net)+' '+sqm:q.measured+' / '+q.totalWalls+' '+t('дийўал','devor','стен');
  const note=approx?t('Фотода көринген бөлеклер ғана шамалап есапланды. Сатып алыўдан алдын өлшең.','Faqat ko‘rinadigan joylar taxminiy hisoblandi. Xariddan oldin o‘lchang.','Оценка только для видимых участков. Перед покупкой сделайте замеры.'):q.example?t('Үлги баҳалар','Namunaviy narxlar','Примерные цены'):'';
  const needed=full?t('Баҳаларды киритиң','Narxlarni kiriting','Введите цены'):t('Өлшемлерди киритиң','O‘lchamlarni kiriting','Введите размеры');
  status.innerHTML='<span>'+headings+'</span><strong>'+qty+'</strong><b>'+(q.complete?amount(q.total)+' '+som:needed)+'</b>'+
    (note?'<small>'+note+'</small>':'')+(msg||notice?'<small class="qAlert">'+(msg||notice)+'</small>':'');
  for(let i=0;i<stock.length;i++){
   const b=q.lines.find(b=>b.key===stock[i].key);
   one('[data-sub="'+i+'"]').textContent=full&&b?b.count+' '+pc+(b.unit==='area'?' · '+area(b.purchased)+' '+sqm:'')+'  ·  '+(b.price?amount(b.amount)+' '+som:'—'):full?'0 '+pc:''
  }
  get('bottom').textContent=(approx?t('Шамалап','Taxminan','Ориентировочно'):t('Жәми','Jami','Итого'))+' · '+(msg||(q.complete?amount(q.total)+' '+som:needed));
  get('verified').hidden=!approx;
  lastResult={valid:!issue,data:{measures,calc},q,msg};
  onChange(lastResult.data,q,!issue);
  return lastResult
 }
 host.oninput=e=>{
  notice='';
  const el=e.target;
  if(el.dataset.q==='h')lastH=el;
  if(el.dataset.q==='rate'){lastRate=el;el.dataset.changed='1'}
  sync()
 };
 host.onchange=e=>{if(e.target.tagName==='SELECT')sync()};
 host.onclick=e=>{
  const el=e.target.closest('[data-qact]');if(!el)return;
  const key=el.dataset.qact;notice='';
  if(key==='jump'){
   const firstRate=all(sel('rate')).find(el=>!num(el.value))||get('rate');
   firstRate?.focus();firstRate?.scrollIntoView?.({block:'center'});return
  }
  if(key==='equal'){
   const src=lastH?.value?lastH:all(sel('h')).find(el=>num(el.value)>0);
   if(src)for(const h of all(sel('h')))h.value=src.value;
   else notice=t('Алды менен бийиклигин жазың.','Avval balandlikni yozing.','Сначала укажите высоту.')
  }
  if(key==='guess'){
   const h=num(get('sampleH').value);
   if(!(h>=.05&&h<=100)){notice=t('Бийиклигин жазың.','Balandlikni yozing.','Введите высоту.');sync();return}
   const measures=quoteGuess17(trace,keys,get('sampleH').dataset.ratio||16/9,h);
   for(const el of dims()){
    const m=measures[el.dataset.wall];if(!m)continue;
    one(sel('w'),el).value=String(m.w).replace('.',',');one(sel('h'),el).value=String(m.h).replace('.',',')
   }
   suggested=true
  }
  if(key==='accept'){
   if(Object.keys(boxValues()).length!==keys.length||!lastResult?.valid)return;
   suggested=false;for(const el of all('.qOpening')){delete el.dataset.approx;one('small',el)?.remove()}
  }
  if(key==='copyrate'){
   const src=lastRate?.value?lastRate:all(sel('rate')).find(el=>num(el.value)>0);
   if(src)for(const el of all(sel('rate'))){el.value=src.value;el.dataset.changed='1'}
   else notice=t('Биринши баҳаны жазың.','Birinchi narxni yozing.','Сначала введите цену.')
  }
  if(key==='remove')el.closest('.qOpening').remove();
  if(key==='add'&&all('.qOpening').length<30)row();
  if(key==='suggest'){
   const m=boxValues(),existing=all('.qOpening').map(el=>+one('select',el).value);
   let cnt=0;
   for(const s of suggestions){
    const wall=m[s.slot];if(!wall||existing.includes(s.slot)||all('.qOpening').length>=30)continue;
    const cm=x=>Math.round(x*100)/100;
    row({slot:s.slot,x:cm(s.x*wall.w),y:cm(s.y*wall.h),w:cm(s.w*wall.w),h:cm(s.h*wall.h),approx:true});cnt++
   }
   if(!cnt)notice=t('Өлшемлерди ҳәм бар бос орынларды тексериң.','O‘lchamlarni va ochiqliklarni tekshiring.','Проверьте размеры и внесённые проёмы.')
  }
  sync()
 };
 sync();return {read:()=>lastResult}
}
// Approximate width of the visible part of an upright wall. The depth of each
// upright is inversely proportional to its pixel height. Lens and camera tilt
// are unknown. Do not extrapolate beyond the left/right image boundary.
function quoteGuess17(trace,keys,ratio,height){
 const out={},aspect=Number(ratio)||16/9,focal=.75*Math.max(aspect,1);
 for(const p of trace.planes){
  if(!keys.includes(p.slot))continue;
  const q=traceProjection(p.points);
  const side=(a,b)=>{
   const r=Math.abs(a[1]-b[1]);
   return [((a[0]+b[0])/2-.5)*aspect/r,focal/r]
  };
  const [x1,z1]=side(q[0],q[3]),[x2,z2]=side(q[1],q[2]);
  const w=Math.hypot(x2-x1,z2-z1)*height;
  if(Number.isFinite(w)&&w>=.05&&w<=100&&(!out[p.slot]||out[p.slot].w<w))out[p.slot]={w:Math.round(w*100)/100,h:height}
 }
 return out
}
