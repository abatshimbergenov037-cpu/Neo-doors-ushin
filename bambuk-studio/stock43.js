// Physical quantities and purchase costs always use whole items. The catalog
// can independently quote the customer per item or per square metre.
function stock43(host,api,targetKey){
 const {t,products,data}=api;
 const tracked=new Map(data.stock.map(s=>[s.key,s]));
 const pcs=t('дана','шт.','dona'),sum=t('сум','сум','so‘m');
 const displayCash=x=>dec(x,0)+' '+sum;
 const costTitle=t('Сатып алыў','Закупка','Xarid');
 const sellTitle=t('Сатыў','Продажа','Sotuv');
 const balance=t('Қалдық','Остаток','Qoldiq');
 const catalog=t('Каталог ҳәм баҳалар','Каталог и цены','Katalog va narxlar');
 const actions={
  in:t('Кирис','Приход','Kirim'),
  out:t('Шығыс','Расход','Chiqim'),
  adjust:t('Дүзетиў','Коррекция','Tuzatish'),
  sale:t('Сатылды','Продажа','Sotuv'),
  return:t('Қайтарылды','Возврат','Qaytarish')
 };
 const total=data.stock.reduce((s,p)=>s+p.qty,0);
 const unknown=data.stock.filter(p=>p.qty>0&&p.cost==null).length;
 const value=data.stock.reduce((s,p)=>s+p.qty*(p.cost??0),0);
 const stat=(label,v,css='')=>'<div class="'+css+'"><span>'+label+'</span><b>'+v+'</b></div>';
 const name=p=>'<span class="sk43-name">'+
  (p.src?'<img src="'+esc(p.src)+'" alt="" loading="lazy">':'<span class="sk43-icon">'+icon('panel')+'</span>')+
  '<span><b data-no-lang>'+esc(p.name)+'</b><small>'+esc([p.code,p.pw&&p.ph?dec(p.pw*1000)+' × '+dec(p.ph*1000)+' '+t('мм','мм','mm'):''].filter(Boolean).join(' · '))+'</small></span></span>';
 const selling=p=>p.price!=null&&p.price!==''&&Number.isFinite(+p.price)?
  displayCash(+p.price)+' / '+(p.unit==='area'?t('м²','м²','m²'):pcs):'—';
 const search=t('Аты ямаса коды бойынша излеў','Найти по названию или коду','Nomi yoki kodi bo‘yicha izlash');
 const view=document.createElement('div');
 view.className='sk43';
 host.replaceChildren(view);
 view.innerHTML='<div class="sk43-list"><div class="b43-stats">'+
  stat(t('Есаптағы түрлер','Позиций на учёте','Hisobdagi turlar'),dec(data.stock.length))+
  stat(t('Складта','На складе','Omborda'),dec(total)+' '+pcs)+
  stat(t('Сатып алыў қуны','Стоимость по закупке','Xarid qiymati'),unknown||!Number.isSafeInteger(value)?'—':displayCash(value),'accent')+'</div>'+
  (unknown?'<div class="b43-muted">'+t('Сатып алыў баҳасы жоқ материаллар','Позиций без закупочной цены','Xarid narxi yo‘q materiallar')+' · '+dec(unknown)+'</div>':'')+
  '<div class="b43-tools sk43-tools"><input type="search" placeholder="'+search+'" aria-label="'+search+'">'+
  '<label><input type="checkbox"> '+t('Есаптағылар','На учёте','Hisobdagilar')+'</label>'+
  '<button class="b43-btn" type="button">'+icon('panel')+catalog+'</button></div>'+
  '<div class="sk43-line sk43-heading"><span>'+t('Материал','Материал','Material')+'</span><span>'+balance+'</span>'+
  '<span>'+costTitle+' / '+pcs+'</span><span>'+sellTitle+'</span><span></span></div>'+
  '<div class="sk43-results"></div></div><div class="sk43-edit" hidden></div>';
 const list=view.querySelector('.sk43-list'),edit=view.querySelector('.sk43-edit');
 const results=list.querySelector('.sk43-results'),query=list.querySelector('[type=search]'),filter=list.querySelector('[type=checkbox]');
 const normalize=s=>s.trim().toLowerCase().replace(/[\s-]/g,'');
 function showList(){
  const term=normalize(query.value);
  const rows=[];
  products.forEach((p,i)=>{
   const record=tracked.get(p.key);
   if((filter.checked&&!record)||!normalize(p.name+' '+(p.code||'')).includes(term))return;
   const count=record?dec(record.qty)+' '+pcs:'—';
   const cost=record?.cost!=null?displayCash(record.cost):'—';
   const label=record?t('Өзгертиў','Изменить','Tahrirlash'):t('Қосыў','Добавить','Qo‘shish');
   rows.push('<button type="button" class="sk43-line sk43-row" data-product="'+i+'">'+name(p)+
    '<b class="sk43-count'+(record?.qty===0?' zero':'')+'">'+count+'</b>'+
    '<span class="sk43-price"><small>'+costTitle+' / '+pcs+'</small>'+cost+'</span>'+
    '<span class="sk43-price"><small>'+sellTitle+'</small>'+selling(p)+'</span>'+
    '<span class="sk43-action">'+icon(record?'edit':'plus')+label+'</span></button>')
  });
  results.innerHTML=rows.join('')||'<div class="b43-empty">'+t('Материал табылмады','Материал не найден','Material topilmadi')+'</div>';
 }
 query.oninput=filter.onchange=showList;
 list.querySelector('button').onclick=()=>api.catalog();
 results.onclick=e=>{
  const row=e.target.closest('[data-product]');
  if(row)form(products[+row.dataset.product],row)
 };
 function history(p){
  const events=data.moves.filter(m=>m.key===p.key).reverse().sort((a,b)=>b.at-a.at);
  if(!events.length)return '';
  const format=new Intl.DateTimeFormat('ru-RU',{timeZone:'Asia/Tashkent',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
  return '<h3>'+t('Склад ҳәрекетлери','Движение товара','Ombor harakati')+'</h3>'+
   '<div class="sk43-events">'+events.map(m=>
   '<div><span><b>'+esc(actions[m.type])+(m.number?' №'+esc(m.number):'')+'</b><small>'+esc(format.format(m.at))+'</small></span>'+
   '<b class="'+(m.delta<0?'zero':'')+'">'+(m.delta>0?'+':'')+dec(m.delta)+' '+pcs+'</b>'+
   '<span>'+balance+' · '+dec(m.qty)+' '+pcs+'<small>'+costTitle+' · '+(m.cost==null?'—':displayCash(m.cost))+'</small></span></div>').join('')+'</div>';
 }
 function form(p,prev){
  const record=tracked.get(p.key),qty=record?.qty??0;
  const back=t('Материаллар','Материалы','Materiallar');
  const costLabel=t('Бир дананың сатып алыў баҳасы','Закупочная цена за штуку','Bir dona xarid narxi');
  list.hidden=true;
  edit.hidden=false;
  edit.innerHTML='<button type="button" class="sk43-back">'+icon('back')+back+'</button>'+
   '<div class="sk43-info">'+name(p)+'<span><small>'+balance+'</small><b>'+(record?dec(qty)+' '+pcs:'—')+'</b></span>'+
   '<span><small>'+sellTitle+'</small><b>'+selling(p)+'</b></span></div>'+
   '<form><div class="sk43-options">'+(record?['in','out','adjust'].map(k=>
    '<button type="button" data-op="'+k+'">'+actions[k]+'</button>').join(''):'')+'</div>'+
   '<div class="sk43-inputs"><label class="b43-field"><span></span><input inputmode="numeric" autocomplete="off" maxlength="16" name="amount" required></label>'+
   '<label class="b43-field">'+costLabel+', '+sum+'<input name="cost" inputmode="numeric" autocomplete="off" maxlength="18" value="'+dec(record?.cost)+'" placeholder="—"></label></div>'+
   '<span class="b43-muted sk43-hint"></span><div class="sk43-save"><output aria-live="polite"></output>'+
   '<button type="submit" class="b43-btn primary">'+icon('save')+t('Сақлаў','Сохранить','Saqlash')+'</button></div></form>'+history(p);
  const backButton=edit.querySelector('button'),f=edit.querySelector('form');
  const {amount,cost}=f.elements;
  const submit=f.querySelector('[type=submit]'),preview=f.querySelector('output');
  const actionsBar=[...f.querySelectorAll('[data-op]')];
  let type,busy=false;
  function number(input){
   const raw=input.value.replace(/\s/g,'');
   if(!raw)return null;
   return /^\d+$/.test(raw)&&Number.isSafeInteger(+raw)?+raw:NaN
  }
  function check(){
   const n=number(amount),c=number(cost),min=type==='adjust'?0:1;
   const result=type==='adjust'?n:qty+(type==='out'?-n:n);
   const invalid=t('Пүтин сан киритиң','Введите целое число','Butun son kiriting');
   amount.setCustomValidity(n===null||!(n>=min)||!Number.isSafeInteger(result)?invalid+' ≥ '+min:
    result>1e6?balance+' ≤ '+dec(1e6):
    result<0?t('Складта жеткиликли материал жоқ','Недостаточно товара на складе','Omborda material yetarli emas'):'');
   const maxCost=Math.min(1e12,Math.floor(Number.MAX_SAFE_INTEGER/Math.max(1,amount.validity.valid?result:1)));
   cost.setCustomValidity(c!==null&&!(c<=maxCost)?invalid+' · 0 – '+dec(maxCost):'');
   preview.textContent=amount.validity.valid?t('Жаңа қалдық','Новый остаток','Yangi qoldiq')+' · '+dec(result)+' '+pcs:
    n===null?'':amount.validationMessage;
   preview.classList.toggle('zero',!amount.validity.valid);
   f.querySelector('.sk43-hint').textContent=c===null?t('Сатыў ўақтында сатып алыў баҳасын киритиң.','Введите цену закупки при продаже.','Sotishda xarid narxini kiriting.'):
    record&&c!==record.cost?t('Жаңа баҳа барлық қалдыққа қолланылады.','Новая цена применяется ко всему остатку.','Yangi narx butun qoldiqqa qo‘llanadi.'):'';
  }
  function select(k){
   type=k;
   actionsBar.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.op===k)));
   amount.previousElementSibling.textContent=(k==='adjust'?(record?t('Жаңа қалдық','Новый остаток','Yangi qoldiq'):t('Басланғыш қалдық','Начальный остаток','Boshlang‘ich qoldiq')):actions[k])+', '+pcs;
   amount.value=record&&k==='adjust'?String(qty):'';
   amount.placeholder=k==='adjust'?'0':'1';
   check()
  }
  backButton.onclick=()=>{
   if(busy)return;
   edit.hidden=true;edit.replaceChildren();list.hidden=false;(prev||query).focus()
  };
  for(const b of actionsBar)b.onclick=()=>{if(!busy){select(b.dataset.op);amount.select()}};
  f.oninput=check;
  f.onsubmit=async e=>{
   e.preventDefault();check();
   if(busy||!f.reportValidity())return;
   busy=true;
   const buttons=[backButton,amount,cost,submit,...actionsBar];
   buttons.forEach(b=>b.disabled=true);
   try{await api.adjust(p.key,type,number(amount),number(cost))}
   finally{busy=false;buttons.forEach(b=>b.disabled=false)}
  };
  select(record?'in':'adjust');
  backButton.scrollIntoView({block:'nearest'});
  amount.focus({preventScroll:true})
 }
 showList();
 const target=products.find(p=>p.key===targetKey);
 if(target)form(target)
}
