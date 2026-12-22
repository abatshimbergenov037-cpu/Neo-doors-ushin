Object.assign(icons,{
 orders43:'M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2M8 2h8v4H8zM8 11h8M8 15h8M8 19h4',
 stock43:'M12 2 2 7v10l10 5 10-5V7L12 2ZM2 7l10 5 10-5M12 12v10',
 profit43:'M3 20h18M6 16v-5m6 5V7m6 9V3',
 catalog43:'M3 5h18M3 12h18M3 19h11m4-2 3 3-3 3'
});
async function business43(page,context){
 const {lang,products,bill}=context,L=ledger43;
 const t=(kk,ru,uz)=>lang==='ru'?ru:lang==='uz'?uz:kk;
 const local=document.documentElement.dataset.prepared!=='1'&&!shopOwner;
 const labels={orders:t('Буйыртпалар','Заказы','Buyurtmalar'),stock:t('Склад','Склад','Ombor'),profit:t('Пайда','Прибыль','Foyda')};
 const statuses={open:t('Ашық','Открыт','Ochiq'),sold:t('Сатылды','Продан','Sotildi'),cancelled:t('Бийкарланды','Отменён','Bekor qilindi')};
 const box=document.createElement('dialog');
 box.id='book43';box.lang=lang==='kaa'?'kaa-Cyrl':lang;
 const btn=(action,text,ic='',cls='')=>`<button type="button" class="b43-btn ${cls}" data-b43="${action}">${ic?icon(ic):''}${text}</button>`;
 const sku=new Map(products.map(p=>[p.key,p]));
 let data,rev,busy=false,host,backTab,search='',filter='';
 const errMessages={
  shortage:t('Складта жетиспейди','Недостаточно на складе','Omborda yetarli emas'),
  initial:t('Складтағы санын киритиң','Укажите остаток на складе','Ombordagi sonni kiriting'),
  cost:t('Сатып алыў баҳасын киритиң','Укажите закупочную цену','Xarid narxini kiriting'),
  price:t('Сатыў баҳасын киритиң','Укажите цену продажи','Sotish narxini kiriting'),
  empty:t('Материал қосың.','Добавьте материал.','Material qo‘shing.'),
  duplicate:t('Бул материал қосылған.','Материал уже добавлен.','Bu material allaqachon qo‘shilgan.'),
  number:t('Санды, баҳаны ҳәм жеңилликти тексериң.','Проверьте количество, цены и скидку.','Miqdor, narx va chegirmani tekshiring.'),
  stale:t('Мағлыўмат басқа терезеде өзгерген. Қайта ашың.','Данные изменились. Откройте раздел заново.','Ma’lumot o‘zgargan. Bo‘limni qayta oching.'),
  413:t('Сақлаў ушын орын жетпейди.','Недостаточно места.','Joy yetarli emas.'),
  403:t('Магазин ийеси ретинде қайта кириң.','Войдите заново как владелец.','Do‘kon egasi sifatida qayta kiring.')
 };
 const localKey='localLedger43';
 // Never use a browser copy on a network error or overwrite a later revision.
 async function access(draft){
  if(local){
   const loadLocal=()=>{
    const raw=localStorage.getItem('bambuk.v1.'+localKey);
    return raw?JSON.parse(raw):{rev:null,data:null}
   };
   if(!draft)return loadLocal();
   const write=()=>{
    if(loadLocal().rev!==rev)throw {code:'stale'};
    const next={rev:crypto.randomUUID(),data:draft};
    if(!persist(localKey,next))throw {code:413};
    return next
   };
   return navigator.locks?navigator.locks.request(localKey,write):write()
  }
  const r=await fetch('/api/ledger',{method:draft?'PUT':'GET',credentials:'same-origin',cache:'no-store',
   ...(draft?{headers:{'Content-Type':'application/json'},body:JSON.stringify({rev,data:draft})}:{})});
  if(!r.ok)throw {code:r.status===409?'stale':r.status};
  return r.json()
 }
 const head=Object.entries(labels).map(([k,v])=>`<button type="button" data-tab43="${k}">${icon(k+'43')}${v}</button>`).join('');
 box.innerHTML=`<div class="b43-head"><div role="group">${head}</div><button type="button" aria-label="${t('Жабыў','Закрыть','Yopish')}" data-close43>${icon('x')}</button></div>
  <div id="bookError43" role="alert" hidden></div><section id="bookBody43"></section>
  ${local?`<div class="b43-storage">${t('Мағлыўмат тек усы браузерде сақланады.','Данные хранятся только в этом браузере.','Ma’lumot faqat shu brauzerda saqlanadi.')}</div>`:''}`;
 const error=box.querySelector('#bookError43');
 const showError=e=>{
  error.hidden=false;
  error.textContent=(errMessages[e.code]||t('Байланысты тексерип, қайта ашың.','Проверьте соединение и откройте раздел заново.','Ulanishni tekshirib, qayta oching.'))+(e.product?' · '+e.product:'');
  error.scrollIntoView({block:'nearest'})
 };
 function show(tab){
  error.hidden=true;
  const old=box.querySelector('#bookBody43');
  host=old.cloneNode(false);old.replaceWith(host);box.scrollTop=0;
  box.setAttribute('aria-label',labels[tab]);
  for(const b of box.querySelectorAll('[data-tab43]'))b.setAttribute('aria-pressed',String(b.dataset.tab43===tab))
 }
 function open(tab,target){
  if(busy||!data)return;
  backTab=tab;show(tab);
  const api={products,data,t,open,detail,catalog:()=>{box.close();context.catalog()},
   adjust:(key,type,amount,cost)=>commit('adjust',[sku.get(key),type,amount,cost],()=>open('stock'))};
  if(tab==='stock')return stock43(host,api,target);
  if(tab==='profit')return profit43(host,api);
  orders()
 }
 async function commit(action,args,done){
  if(busy)return false;
  busy=true;box.inert=true;box.setAttribute('aria-busy','true');
  let value;
  try{
   const result=L.change(data,action,...args);
   const saved=await access(result.draft);
   data=saved.data;rev=saved.rev;value=result.result
  }catch(e){showError(e);return false}
  finally{busy=false;box.inert=false;box.removeAttribute('aria-busy')}
  done(value);return true
 }
 box.querySelector('[data-close43]').onclick=()=>{if(!busy)box.close()};
 box.oncancel=e=>{if(busy)e.preventDefault()};
 box.onclose=()=>box.remove();
 for(const b of box.querySelectorAll('[data-tab43]'))b.onclick=()=>open(b.dataset.tab43);
 document.body.append(box);show(page==='estimate'?'orders':page);
 host.textContent=t('Жүкленип атыр…','Загрузка…','Yuklanmoqda…');
 box.showModal();
 const date=ts=>new Date(ts).toLocaleDateString('ru-RU',{timeZone:'Asia/Tashkent'});
 const sectionTitle=t('Буйыртпа','Заказ','Buyurtma');
 const back=t('Артқа','Назад','Orqaga'),sum=t('Жәми','Итого','Jami');
 const qty=t('Саны','Кол-во','Soni'),piece=t('дана','шт.','dona'),extra=t('Қосымша шығын, сум','Доп. расходы, сум','Qo‘shimcha xarajat, so‘m');
 const title=o=>o.client||o.title||sectionTitle;
 const status=o=>`<span class="b43-status ${esc(o.status)}">${esc(statuses[o.status])}</span>`;
 const productTitle=l=>{
  const p=sku.get(l.key);
  return `<div class="b43-product">${p?.src?`<img alt="" src="${esc(p.src)}">`:icon(l.custom?'receipt':'stock43')}<span><b>${esc(l.name||t('Қосымша қатар','Доп. строка','Qo‘shimcha qator'))}</b>
  ${p?.code?`<small>${esc(p.code)}</small>`:''}</span></div>`
 };
 const field=(name,label,value,kind='numeric',placeholder='')=>`<label class="b43-field"><span>${label}</span><input name="${name}" inputmode="${kind}" maxlength="${kind==='numeric'?17:95}" value="${esc(value)}" placeholder="${esc(placeholder)}" autocomplete="off"></label>`;
 const get=name=>host.querySelector('[name="'+name+'"]').value.trim();
 const number=(name,optional=false)=>{const v=get(name).replace(/\s/g,'');return !v&&optional?0:/^\d+$/.test(v)?Number(v):NaN};
 const act=(name,f)=>{const b=host.querySelector('[data-b43="'+name+'"]');if(b)b.onclick=f};
 const payments=payments44({t,btn,field,number,commit});
 Object.assign(errMessages,payments.errors);
 const estimateLabel=t('Сметадан алыў','Из сметы','Smetadan olish');
 const newLabel=t('Жаңа буйыртпа','Новый заказ','Yangi buyurtma');
 try{
  const info=await access();
  if(!box.open)return;
  data=info.data||L.empty();rev=info.rev;
  for(const item of data.stock)if(!sku.has(item.key)){
   const p={key:item.key,name:item.name,unit:'piece',price:'',kind:'panel'};
   products.push(p);sku.set(p.key,p)
  }
 }catch(e){host.textContent='';showError(e);return}
 if(page==='estimate')create(true);else open(page);

 function orders(){
  const matches=(o,k)=>k==='due'?L.balance(o).due>0:!k||o.status===k;
  const filtersText={'':t('Барлығы','Все','Barchasi'),due:t('Қарызы бар','С долгом','Qarzdor'),...statuses};
  host.innerHTML=`<div class="b43-tools"><input type="search" class="b43-search" value="${esc(search)}" aria-label="${t('Излеў','Поиск','Qidirish')}" placeholder="${t('Клиент, телефон ямаса №','Клиент, телефон или №','Mijoz, telefon yoki №')}">
    <div class="b43-row">${btn('new',newLabel,'plus')}${btn('estimate',estimateLabel,'receipt','primary')}</div></div>
    <div class="b43-filters">${Object.entries(filtersText).map(([k,v])=>`<button type="button" data-filter43="${k}">${v} <b>${data.orders.filter(o=>matches(o,k)).length}</b></button>`).join('')}</div><div class="b43-list"></div>`;
  act('new',()=>create(false));act('estimate',()=>create(true));
  const list=host.querySelector('.b43-list'),filters=host.querySelectorAll('[data-filter43]');
  function draw(){
   filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter43===filter)));
   const rows=data.orders.filter(o=>matches(o,filter)&&[o.client,o.phone,o.title,'№'+o.number].join(' ').toLowerCase().includes(search.trim().toLowerCase())).reverse();
   list.innerHTML=payments.summary(rows)+rows.map((o,i)=>`<button type="button" class="b43-order" data-order43="${i}">
     <span><b>${esc(title(o))}</b><small>№${esc(o.number)} · ${date(o.created)}${o.phone?' · '+esc(o.phone):''}</small></span>
     ${status(o)}<span class="pay44-list">${payments.amounts(o)}</span>${icon('down')}</button>`).join('')||
    `<div class="b43-empty">${icon('orders43')}<b>${data.orders.length?t('Буйыртпа табылмады','Заказы не найдены','Buyurtma topilmadi'):t('Ҳәзирше буйыртпа жоқ','Пока нет заказов','Hozircha buyurtma yo‘q')}</b>
    ${data.orders.length?'':`<span class="b43-muted">${t('Ашық сметадан материалларды алың ямаса жаңа буйыртпа ашың.','Перенесите материалы из сметы или создайте новый заказ.','Materiallarni smetadan oling yoki yangi buyurtma oching.')}</span>`}</div>`;
   list.onclick=e=>{const b=e.target.closest('[data-order43]');if(b)detail(rows[+b.dataset.order43].id)}
  }
  filters.forEach(b=>b.onclick=()=>{filter=b.dataset.filter43;draw()});
  host.querySelector('input').oninput=e=>{search=e.target.value;draw()};draw()
 }
 function create(fromBill){
  if(fromBill&&!bill?.ok){
   open('orders');error.hidden=false;error.textContent=t('Дәслеп сметадағы өлшемлерди тексериң.','Проверьте размеры в смете.','Smetadagi o‘lchamlarni tekshiring.');return
  }
  const lines=fromBill?bill.lines.filter(l=>l.count>0).map(L.line):[];
  form({title:fromBill?context.title:'',client:fromBill?context.client?.name:'',phone:fromBill?context.client?.phone:'',
   lines,services:fromBill?bill.labor+bill.delivery+bill.extra:0,discount:fromBill?bill.discount:0,expense:0})
 }
 function form(o){
  show('orders');
  const orderTitle=o.id?sectionTitle+' №'+esc(o.number):newLabel;
  const salePrice=t('Сатыў баҳасы','Цена продажи','Sotish narxi');
  host.innerHTML=`<div class="b43-tools">${btn('back',back,'back')}<h3>${orderTitle}</h3></div>
   <div class="b43-pair">${field('client',t('Клиент','Клиент','Mijoz'),o.client,'text')}
   ${field('phone',t('Телефон','Телефон','Telefon'),o.phone,'tel','+998')}</div>
   <div class="b43-note" data-missing43 hidden>${t('Сары менен белгиленген материаллардың сатыў баҳасын киритиң.','Укажите цены продажи в выделенных полях.','Belgilangan joylarga sotish narxini kiriting.')}</div>
   <div class="b43-items"></div>
   <select class="b43-add" aria-label="${t('Материал қосыў','Добавить материал','Material qo‘shish')}"></select>
   <div class="b43-pair">${field('services',t('Орнатыў, жеткизиў ҳәм басқа хызметлер, сум','Монтаж, доставка и другие услуги, сум','O‘rnatish, yetkazish va xizmatlar, so‘m'),o.services)}
   ${field('discount',t('Жеңиллик, сум','Скидка, сум','Chegirma, so‘m'),o.discount)}</div>
   ${payments.entry(o)}
   <div class="b43-footer"><span>${sum} <b id="b43-total"></b></span>${btn('save',t('Буйыртпаны сақлаў','Сохранить заказ','Buyurtmani saqlash'),'save','primary')}</div>`;
  const items=host.querySelector('.b43-items'),select=host.querySelector('select');
  const sync=()=>{
   for(const f of ['client','phone'])o[f]=get(f);
   for(const f of ['services','discount'])o[f]=number(f,true);
   o.lines.forEach((l,i)=>{
    l.count=number('count'+i);l.price=number('price'+i);
    items.querySelector('[data-amount="'+i+'"]').textContent=l.count>0&&l.price>0?money(L.amount(l)):'—'
   });
   host.querySelector('[data-missing43]').hidden=o.lines.every(l=>l.price>0);
   const out=host.querySelector('#b43-total');
   let total=null;
   try{total=L.totals(o)}catch{}
   out.textContent=total===null?'—':money(total);
   payments.preview(host,o,total)
  };
  function draw(){
   items.innerHTML=o.lines.map((l,i)=>`<div class="b43-line">
    ${productTitle(l)}
    ${field('count'+i,qty+' · '+piece,l.count||'')}
    ${field('price'+i,salePrice+' / '+(l.unit==='area'?'м²':piece),dec(l.price||''),'numeric',t('Баҳа','Цена','Narx'))}
    <b data-amount="${i}"></b><button type="button" data-drop43="${i}" aria-label="${t('Алып таслаў','Убрать','Olib tashlash')}">${icon('x')}</button></div>`).join('');
   select.innerHTML=`<option value="">＋ ${t('Материал қосыў','Добавить материал','Material qo‘shish')}</option>`+products.map((p,i)=>o.lines.some(l=>l.key===p.key)?'':`<option value="${i}">${esc(p.name)}${p.code?' · '+esc(p.code):''}</option>`).join('');
   sync()
  }
  items.onclick=e=>{const b=e.target.closest('[data-drop43]');if(b){o.lines.splice(+b.dataset.drop43,1);draw()}};
  select.onchange=()=>{if(select.value!==''){o.lines.push(L.line(products[+select.value]));draw();items.querySelectorAll('[name^=count]').item(o.lines.length-1).select()}};
  host.oninput=()=>{error.hidden=true;sync()};
  act('back',()=>o.id?detail(o.id):open('orders'));
  act('save',()=>{
   sync();
   const missing=o.lines.findIndex(l=>!(l.price>0));
   if(missing!==-1){const field=host.querySelector('[name="price'+missing+'"]');field.focus();field.select();return}
   commit('save',[o],id=>{filter=search='';detail(id)})
  });draw()
 }

 function detail(id){
  let o=data.orders.find(v=>v.id===id);
  if(!o)return open('orders');
  show('orders');
  const active=o.status==='open',sold=o.status==='sold';
  const initial=t('Складта, дана','На складе, шт.','Omborda, dona');
  const costLabel=t('Сатып алыў, сум / дана','Закупка, сум / шт.','Xarid, so‘m / dona');
  const profit=t('Пайда','Прибыль','Foyda');
  const short=l=>{const rec=L.stockFor(data,l.key);return !l.custom&&rec&&rec.qty<l.count};
  const rows=o.lines.map((l,i)=>{
   const rec=L.stockFor(data,l.key);
   const stock=l.custom?'<span></span>':rec?
    `<span class="b43-muted ${short(l)?'b43-loss':''}">${initial}<b>${dec(rec.qty)}</b></span>`:
    field('init'+i,initial,'','numeric','—');
   const showCost=l.cost!=null?`<span class="b43-muted">${costLabel}<b>${dec(l.cost)}</b></span>`:'';
   return `<div class="b43-sale">
    <div>${productTitle(l)}<small class="b43-muted">${dec(l.count)} ${piece} · ${money(l.price)} / ${l.unit==='area'?'м²':piece}</small></div>
    ${active?stock+field('cost'+i,costLabel,dec(rec?.cost),'numeric','—'):showCost}
    <b>${money(l.amount)}</b></div>`
  }).join('');
  const cancelText=sold?t('Сатыўды қайтарыў','Вернуть продажу','Sotuvni qaytarish'):t('Буйыртпаны бийкарлаў','Отменить заказ','Buyurtmani bekor qilish');
  const prompt=sold?t('Материаллар складқа қайтады ҳәм бул сатыў пайдадан алынады.','Товар вернётся на склад, продажа будет исключена из прибыли.','Mahsulot omborga qaytadi, savdo foydadan chiqariladi.'):t('Буйыртпаны бийкарлайсыз ба?','Отменить заказ?','Buyurtma bekor qilinsinmi?');
  const info=active&&o.lines.some(l=>!l.custom&&!L.stockFor(data,l.key))?
   t('Складқа еле қосылмаған материаллардың сатыўдан алдынғы санын киритиң.','Для новых позиций укажите остаток до продажи.','Yangi mahsulotlar uchun sotishdan oldingi qoldiqni kiriting.'):'';
  const extraRow=(label,v)=>v?`<div><span>${label}</span> <b>${money(v)}</b></div>`:'';
  host.innerHTML=`<div class="b43-tools">${btn('back',back,'back')}<h3>${sectionTitle} №${esc(o.number)} ${status(o)}</h3>${active?btn('edit',t('Өзгертиў','Изменить','Tahrirlash'),'edit'):''}</div>
   <div class="b43-buyer"><b>${esc([o.client,o.phone,o.title].filter(Boolean).join(' · '))}</b><span class="b43-muted">${date(o.cancelledAt||o.soldAt||o.created)}</span></div>
   <section class="pay44-panel"></section>
   ${info?`<div class="b43-note">${info}</div>`:''}
   ${rows}
   <div class="b43-breakdown">
    ${extraRow(t('Хызметлер','Услуги','Xizmatlar'),o.services)}
    ${extraRow(t('Жеңиллик','Скидка','Chegirma'),-o.discount)}
    ${!active?extraRow(extra,o.expense):''}
   </div>
   ${active?field('expense',extra,o.expense):''}
   <div class="b43-footer"><span>${sum} <b>${money(o.total)}</b></span>
    ${sold||active?`<span>${profit} <b id="b43-profit"></b></span>`:''}
    ${active?btn('sell',t('Сатылды','Продано','Sotildi'),'check','primary'):''}</div>
   <div class="b43-row b43-bottom">
    ${active?`<span class="b43-muted">${t('«Сатылды» түймесин басқанда материаллар складтан алынады.','При продаже материалы спишутся со склада.','Sotilganda materiallar ombordan ayriladi.')}</span>`:''}
    ${active||sold?btn('cancel',cancelText,'','danger'):''}
   </div>
   <div class="b43-note" id="b43-confirm" hidden><b>${prompt}</b><div class="b43-row">${btn('no',t('Яқ','Нет','Yo‘q'))}${btn('yes',t('Аўа','Да','Ha'),'check','danger')}</div></div>`;
  // Payment saves redraw just this section. Keep unsaved stock and cost inputs intact.
  const paymentPanel=host.querySelector('.pay44-panel');
  const mountPayments=(updated=false)=>{
   o=data.orders.find(v=>v.id===id);
   payments.panel(paymentPanel,o,mountPayments,updated)
  };
  mountPayments();
  const inputs=()=>o.lines.map((l,i)=>({cost:number('cost'+i),initial:!l.custom&&!L.stockFor(data,l.key)?number('init'+i):null}));
  function update(){
   error.hidden=true;
   const out=host.querySelector('#b43-profit');
   if(!out)return;
   const values=active?inputs():o.lines;
   const total=values.reduce((v,line,i)=>v+line.cost*o.lines[i].count,active?number('expense',true):o.expense);
   out.textContent=Number.isSafeInteger(total)?money(o.total-total):'—';
   out.classList.toggle('b43-loss',total>o.total)
  }
  act('back',()=>open(backTab==='profit'&&sold?'profit':'orders'));
  act('edit',()=>form(structuredClone(o)));
  act('sell',()=>{
   const pending=paymentPanel.querySelector('[name="payment"]');
   if(pending?.value.trim()){
    pending.focus();error.hidden=false;
    error.textContent=t('Дәслеп төлемди сақлаң ямаса бийкарлаң.','Сначала сохраните или отмените ввод платежа.','Avval to‘lovni saqlang yoki bekor qiling.');
    error.scrollIntoView({block:'nearest'});return
   }
   commit('sell',[id,inputs(),number('expense',true)],()=>detail(id))
  });
  const confirm=host.querySelector('#b43-confirm');
  act('cancel',()=>{
   const paid=L.balance(o).paid;
   confirm.querySelector('b').textContent=prompt+(paid>0?' '+t('Киритилген төлем автомат қайтарылмайды.','Деньги клиенту автоматически не возвращаются.','Pul mijozga avtomatik qaytarilmaydi.')+' '+money(paid):'');
   confirm.hidden=false;confirm.scrollIntoView({block:'nearest'})
  });
  act('no',()=>{confirm.hidden=true});
  act('yes',()=>commit('cancel',[id],()=>detail(id)));
  host.oninput=update;update()
 }
}
