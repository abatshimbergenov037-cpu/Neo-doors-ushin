// Use each sale's original costs and final total, even after catalog prices change.
function profitReport43(orders,period,now=Date.now()){
 const calendar=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tashkent',year:'numeric',month:'2-digit',day:'2-digit'});
 const prefix=calendar.format(now).slice(0,period==='day'?10:period==='month'?7:0);
 const report={sales:0,materials:0,expenses:0,missing:0,rows:[]};
 for(const order of orders){
  if(order.status!=='sold')continue;
  const day=Number.isFinite(order.soldAt)?calendar.format(order.soldAt):'';
  if(!day.startsWith(prefix))continue;
  let materials=0,known=true;
  for(const line of order.lines){
   if(!line.count)continue;
   if(!Number.isFinite(line.cost)||line.cost<0){known=false;break}
   materials+=Math.round(line.count*line.cost)
  }
  const extra=order.expense??0;
  const cost=known?materials+extra:null;
  if(known)report.materials+=materials;
  else report.missing++;
  report.sales+=order.total;
  report.expenses+=extra;
  report.rows.push({order,day,cost,profit:known?order.total-cost:null})
 }
 report.rows.sort((a,b)=>b.order.soldAt-a.order.soldAt||b.order.number-a.order.number);
 report.cost=report.missing?null:report.materials+report.expenses;
 report.profit=report.missing?null:report.sales-report.cost;
 return report
}

function profit43(host,api){
 const {t}=api;
 const name=t('Буйыртпа','Заказ','Buyurtma');
 const sales=t('Сатыў суммасы','Выручка','Savdo summasi');
 const costs=t('Жәми қәрежет','Расходы','Jami xarajat');
 const profit=t('Пайда','Прибыль','Foyda');
 const periods=[['day',t('Бүгин','Сегодня','Bugun')],['month',t('Усы ай','Этот месяц','Shu oy')],['all',t('Барлығы','Всё время','Barchasi')]];
 const value=n=>n===null?'—':money(n);
 host.innerHTML=`<div class="pf43">
  <div class="b43-tools">
   <div class="pf43-filters" role="group" aria-label="${t('Дәўир','Период','Davr')}">
    ${periods.map(([k,label])=>`<button type="button" data-period="${k}">${label}</button>`).join('')}
   </div>
   <span class="b43-muted" data-count></span>
  </div>
  <div class="pf43-result"></div>
 </div>`;
 const root=host.querySelector('.pf43'),out=root.querySelector('.pf43-result');
 const buttons=root.querySelectorAll('[data-period]');
 const stat=(label,v,highlight=false)=>`<div${highlight?' class="accent"':''}><span>${label}</span><b>${value(v)}</b></div>`;
 function entry({order,day,cost,profit:net},i){
  const client=order.client||order.phone||name;
  return `<button type="button" class="pf43-line" data-sale="${i}">
   <span class="pf43-name"><b data-no-lang>${esc(client)}</b><small>№${esc(order.number)}${day?' · '+day.split('-').reverse().join('.'):''}</small></span>
   <span><small>${sales}</small>${value(order.total)}</span>
   <span><small>${costs}</small>${value(cost)}</span>
   <span class="pf43-net${net<0?' pf43-loss':''}"><small>${profit}</small>${value(net)}</span>
   ${icon('down')}
  </button>`
 }
 function draw(period){
  for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.period===period));
  const r=profitReport43(api.data.orders,period);
  root.querySelector('[data-count]').textContent=t('Сатылған буйыртпалар','Проданные заказы','Sotilgan buyurtmalar')+' · '+dec(r.rows.length);
  const warning=t('Сатып алыў баҳасы толық киритилмеген. Жәми қәрежет ҳәм пайда есапланбады.','Не все закупочные цены указаны. Итоговые расходы и прибыль не рассчитаны.','Xarid narxlari to‘liq kiritilmagan. Jami xarajat va foyda hisoblanmadi.');
  const summary=`<div class="b43-stats" aria-live="polite">
    ${stat(sales,r.sales)}${stat(costs,r.cost)}${stat(profit,r.profit,true)}
   </div>`;
  const split=`<div class="b43-muted pf43-breakdown"><span>${t('Материаллар','Материалы','Materiallar')} · ${money(r.materials)}</span>
    <span>${t('Қосымша қәрежетлер','Другие расходы','Boshqa xarajatlar')} · ${money(r.expenses)}</span></div>`;
  const list=`<div class="pf43-list">
   <div class="pf43-line pf43-head"><span>${name}</span><span>${sales}</span><span>${costs}</span><span>${profit}</span></div>
   ${r.rows.map(entry).join('')}
  </div>`;
  const empty=`<div class="b43-empty">
   <b>${t('Сатылған буйыртпа жоқ','Нет продаж за период','Bu davrda savdo yo‘q')}</b>
   <button type="button" class="b43-btn" data-orders>${icon('receipt')}${t('Буйыртпалар','Заказы','Buyurtmalar')}</button>
  </div>`;
  out.innerHTML=summary+(r.rows.length?((r.missing?`<div class="pf43-warning">${icon('info')}${warning}</div>`:split)+list):empty);
  out.onclick=e=>{
   const row=e.target.closest('[data-sale]');
   if(row)api.detail(r.rows[+row.dataset.sale].order.id);
   else if(e.target.closest('[data-orders]'))api.open('orders')
  }
 }
 for(const button of buttons)button.onclick=()=>draw(button.dataset.period);
 draw('all')
}
