// Payment entries change the customer's balance only, never stock or sale profit.
function payments44({t,btn,field,number,commit}){
 const L=ledger43;
 const paidLabel=t('Төленди','Оплачено','To‘landi');
 const dueLabel=t('Қалған қарыз','Остаток долга','Qolgan qarz');
 const settled=t('Толық төленди','Оплачено полностью','To‘liq to‘landi');
 const totalLabel=t('Буйыртпа суммасы','Сумма заказа','Buyurtma summasi');
 const unknown=t('Төлем киритилмеген','Оплата не указана','To‘lov kiritilmagan');
 const initial=t('Клиент берген ақша, сум','Получено от клиента, сум','Mijoz bergan pul, so‘m');
 const fillLabel=t('Толық сумма','Вся сумма','To‘liq summa');
 const errors={
  payment:t('Төлемди пүтин сум менен киритиң.','Введите сумму оплаты в целых сумах.','To‘lovni butun so‘mda kiriting.'),
  excess:t('Төлем буйыртпа суммасынан артық.','Оплата превышает сумму заказа.','To‘lov buyurtma summasidan oshib ketdi.'),
  belowPaid:t('Буйыртпа суммасы төленген ақшадан аз. Дәслеп төлемди дүзетиң.','Сумма заказа меньше оплаченной. Сначала исправьте оплату.','Buyurtma summasi to‘lovdan kam. Avval to‘lovni tuzating.'),
  samePayment:t('Төлем суммасы өзгермеди.','Сумма оплаты не изменилась.','To‘lov miqdori o‘zgarmadi.')
 };
 const value=n=>n===null?'—':money(n);
 const amountCell=(label,n,cls='')=>`<span class="pay44-cell ${cls}"><small>${label}</small><b>${value(n)}</b></span>`;
 function amounts(order){
  const {paid,due}=L.balance(order),cancelled=order.status==='cancelled';
  return amountCell(totalLabel,order.total)+amountCell(paidLabel,paid)+
    amountCell(cancelled?dueLabel:due===0?settled:due===null?unknown:dueLabel,due,cancelled?'':due>0?'pay44-due':due===0?'pay44-settled':'')
 }
 function entry(order){
  const {paid}=L.balance(order);
  return `<div class="pay44-entry">
   ${order.id?amountCell(paidLabel,paid):`<div class="pay44-input">${field('paid',initial,'','numeric','0')}
    ${btn('fill-initial',fillLabel)}</div>`}
   <div class="pay44-cell" aria-live="polite" data-due44></div>
  </div>`
 }
 function preview(host,order,total){
  const node=host.querySelector('[data-due44]'),existing=!!order.id;
  const paid=existing?L.balance(order).paid:number('paid',true);
  if(!existing)order.paid=paid;
  const bad=!Number.isSafeInteger(paid)&&paid!==null;
  const excess=total!==null&&paid>total;
  const due=bad||excess||total===null||paid===null?null:total-paid;
  const message=bad?errors.payment:excess?(existing?errors.belowPaid:errors.excess):'';
  node.classList.toggle('pay44-due',due>0||!!message);
  node.classList.toggle('pay44-settled',due===0);
  node.innerHTML=message?`<strong role="alert">${message}</strong>`:`<small>${paid===null?unknown:due===0&&total>0?settled:dueLabel}</small><b>${value(due)}</b>`;
  const fill=host.querySelector('[data-b43="fill-initial"]');
  if(fill){
   fill.disabled=!(total>0);
   fill.onclick=()=>{
    const input=host.querySelector('[name="paid"]');
    input.value=dec(total);input.dispatchEvent(new Event('input',{bubbles:true}))
   }
  }
 }
 function summary(rows){
  const active=rows.filter(o=>o.status!=='cancelled');
  if(!active.length)return '';
  let paid=0,due=0,missing=0;
  for(const o of active){
   const result=L.balance(o);
   if(result.paid===null){missing++;continue}
   paid+=result.paid;due+=result.due
  }
  return `<div class="pay44-summary">${amountCell(t('Жәми төленди','Всего оплачено','Jami to‘landi'),paid)}
   ${amountCell(t('Жәми қарыз','Общий долг','Jami qarz'),due,due?'pay44-due':'pay44-settled')}
   ${missing?`<span class="b43-muted">${t('Төлеми белгисиз буйыртпалар есапқа кирмеди','Не учтены заказы без данных об оплате','To‘lovi noma’lum buyurtmalar hisobga olinmadi')} · ${missing}</span>`:''}</div>`
 }
 const stamp=new Intl.DateTimeFormat('ru-RU',{timeZone:'Asia/Tashkent',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
 function panel(root,o,onSaved,updated=false){
  const {paid,due}=L.balance(o),active=o.status!=='cancelled',history=o.payments||[];
  const changeLabel=t('Төлемди дүзетиў','Исправить оплату','To‘lovni tuzatish');
  const addition=t('Төлем қосыў','Добавить оплату','To‘lov qo‘shish');
  const saveLabel=t('Төлемди сақлаў','Сохранить оплату','To‘lovni saqlash');
  const fillDue=t('Қалғанын толық','Весь остаток','Qoldiqni to‘liq');
  const cancel=t('Бийкарлаў','Отмена','Bekor qilish');
  const paymentTitle=t('Төлемлер тарийхы','История оплат','To‘lovlar tarixi');
  root.innerHTML=`<div class="pay44-header">
    <div class="pay44-numbers">${amounts(o)}</div>
    ${active&&(due===null||due>0)?btn('addPayment',paid===null?t('Төлем киритиў','Внести оплату','To‘lov kiritish'):addition,'plus','primary'):''}
   </div>
   <div class="pay44-form" hidden></div>
   ${updated?`<div class="pay44-ok" role="status">${icon('check')}${t('Төлем сақланды','Оплата сохранена','To‘lov saqlandi')}</div>`:''}
   ${history.length?`<div class="pay44-log">
    <details><summary>${paymentTitle} · ${history.length} ${icon('down')}</summary>
     ${[...history].reverse().map(p=>`<div><span>${p.type==='correction'?t('Дүзетиў','Исправление','Tuzatish'):t('Төлем','Оплата','To‘lov')} <small>${stamp.format(p.at)}</small></span>
      <b>${p.amount>0?'+':''}${money(p.amount)}</b></div>`).join('')}
    </details>
    ${active?btn('correct',changeLabel,'edit'):''}
   </div>`:''}`;
  const on=(name,fn)=>{const node=root.querySelector('[data-b43="'+name+'"]');if(node)node.onclick=fn};
  const form=root.querySelector('.pay44-form');
  const hide=()=>{form.hidden=true;form.replaceChildren()};
  function edit(mode){
   root.querySelector('.pay44-ok')?.remove();
   const set=mode==='set',correct=set&&paid!==null;
   const label=correct?t('Дурыс төленген жәми сумма, сум','Верная общая сумма оплаты, сум','Jami to‘langan to‘g‘ri summa, so‘m'):
    paid?t('Қосымша төлем, сум','Новый платёж, сум','Yangi to‘lov, so‘m'):initial;
   const max=set?o.total:due;
   form.hidden=false;
   form.innerHTML=`<div class="pay44-input">${field('payment',label,correct?dec(paid):'','numeric','0')}
    ${btn('full',set?fillLabel:fillDue)}</div>
    <output aria-live="polite"></output>
    <div class="b43-row">${btn('closePay',cancel)}${btn('commitPay',saveLabel,'check','primary')}</div>`;
   const input=form.querySelector('input'),out=form.querySelector('output'),save=form.querySelector('[data-b43="commitPay"]');
   function check(){
    const n=number('payment');
    const invalid=!Number.isSafeInteger(n)||n<0||(!set&&n===0),same=correct&&n===paid;
    save.disabled=invalid||n>max||same;
    out.classList.toggle('b43-loss',!!input.value&&!same&&save.disabled);
    out.textContent=!input.value?'':invalid?errors.payment:n>max?errors.excess:dueLabel+' · '+money(max-n)
   }
   input.oninput=check;
   on('full',()=>{input.value=dec(max);check()});
   on('closePay',hide);
   on('commitPay',()=>{
    check();if(save.disabled)return;
    commit('pay',[o.id,number('payment'),mode],()=>onSaved(true))
   });
   check();input.focus();input.select()
  }
  on('addPayment',()=>edit(paid===null?'set':'add'));
  on('correct',()=>edit('set'))
 }
 return {errors,entry,preview,amounts,summary,panel}
}
