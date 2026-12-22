// Only completed sales consume pieces. Stock and order snapshots are persisted together.
const ledger43=(()=>{
 const empty=()=>({version:1,stock:[],moves:[],orders:[]});
 const valid=(x,limit=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=0&&x<=limit;
 function requireValue(ok,code='number',name=''){if(!ok)throw Object.assign(new Error(code),{code,product:name})}
 const stockFor=(data,key)=>data.stock.find(item=>item.key===key);
 function move(data,stock,delta,cost,type,at,number){
  const qty=stock.qty+delta;
  requireValue(qty>=0,'shortage',stock.name);
  requireValue(valid(qty,1e6)&&(cost===null||valid(cost,1e12)&&valid(cost*qty)));
  data.moves.push({key:stock.key,name:stock.name,qty,cost,delta,at,type,number});
  stock.qty=qty;stock.cost=cost
 }
 function adjust(data,product,type,amount,cost,at=Date.now()){
  requireValue(product?.key&&['adjust','in','out'].includes(type)&&valid(amount,1e6)&&(amount||type==='adjust'));
  let item=stockFor(data,product.key);
  if(!item){
   item={key:product.key,name:product.name,qty:0,cost:null};
   data.stock.push(item)
  }
  item.name=product.name;
  move(data,item,type==='in'?amount:type==='out'?-amount:amount-item.qty,cost,type,at)
 }
 // Stock is always in whole pieces. A sale priced in m² uses the purchased
 // area (including cuts and reserve), matching studioBillTotals.
 function line(product){
  const {key,name,custom}=product;
  const count=product.count??1,price=product.price===''?0:Number(product.price);
  const factor=product.unit==='area'?Math.round(product.pw*product.ph*1e6)/1e6:1;
  return {key,name,custom:!!custom,unit:product.unit==='area'?'area':'piece',factor,count,price}
 }
 function amount(l){
  const x=l.price*(Math.round(l.count*l.factor*1e6)/1e6);
  return Number.isInteger(x)?x:Math.round(x+x*Number.EPSILON)
 }
 function totals(order){
  let material=0;
  const seen=new Set();
  for(const l of order.lines){
   requireValue(l.key&&!seen.has(l.key),'duplicate');
   seen.add(l.key);
   requireValue(valid(l.count,1e6)&&l.count>0&&Number.isFinite(l.factor)&&l.factor>0);
   requireValue(valid(l.price,1e12)&&l.price>0,'price',l.name);
   const value=amount(l);
   requireValue(valid(value));material+=value
  }
  const {services,discount,expense}=order;
  requireValue([material,services,discount,expense,material+services].every(n=>valid(n))&&discount<=material+services);
  return material+services-discount
 }
 // A missing payment history means the older order has never been reconciled.
 // Record corrections as differences to keep both original amounts and dates.
 function balance(order){
  const paid=Array.isArray(order.payments)?order.payments.reduce((v,p)=>v+p.amount,0):null;
  return {paid,due:order.status==='cancelled'?0:paid===null?null:order.total-paid}
 }
 function pay(data,id,value,mode='add',at=Date.now()){
  const order=data.orders.find(o=>o.id===id);
  requireValue(order&&['open','sold'].includes(order.status),'stale');
  requireValue(valid(value)&&(mode==='set'||mode==='add'&&value>0),'payment');
  const previous=balance(order).paid;
  const target=mode==='add'?(previous??0)+value:value;
  requireValue(valid(target)&&target<=order.total,'excess');
  requireValue(previous!==target,'samePayment');
  (order.payments??=[]).push({at,amount:target-(previous??0),type:mode==='set'&&previous!==null?'correction':'payment'});
  return order.id
 }
 function save(data,order,at=Date.now()){
  requireValue(order.lines.length,'empty');
  const total=totals(order);
  let current=data.orders.find(o=>o.id===order.id);
  if(order.id){
   requireValue(current?.status==='open','stale');
   requireValue((balance(current).paid??0)<=total,'belowPaid')
  }
  else{
   current={id:crypto.randomUUID(),number:(data.orders.at(-1)?.number||0)+1,created:at,status:'open',soldAt:null,payments:[]};
   data.orders.push(current)
  }
  const {client,phone,title,services,discount,expense}=order;
  Object.assign(current,{client,phone,title,services,discount,expense,total,
   lines:order.lines.map(l=>({...l,amount:amount(l),cost:null}))});
  if(!order.id&&order.paid!==undefined&&order.paid!==0)pay(data,current.id,order.paid,'add',at);
  return current.id
 }
 function sell(data,id,inputs,expense,at=Date.now()){
  const order=data.orders.find(o=>o.id===id);
  requireValue(order?.status==='open','stale');
  requireValue(valid(expense)&&order.total===totals(order));
  let sum=expense;
  order.lines.forEach((l,i)=>{
   const {cost,initial}=inputs[i];
   requireValue(valid(cost,1e12),'cost',l.name);
   if(!l.custom){
    if(!stockFor(data,l.key)){
     requireValue(valid(initial,1e6),'initial',l.name);
     adjust(data,l,'adjust',initial,cost,at)
    }
    const item=stockFor(data,l.key);
    move(data,item,-l.count,item.cost??cost,'sale',at,order.number)
   }
   l.cost=cost;
   sum+=l.count*cost
  });
  requireValue(valid(sum));
  Object.assign(order,{expense,status:'sold',soldAt:at})
 }
 function cancel(data,id,at=Date.now()){
  const order=data.orders.find(o=>o.id===id);
  requireValue(order&&['open','sold'].includes(order.status),'stale');
  if(order.status==='sold')for(const l of order.lines){
   if(l.custom)continue;
   const item=stockFor(data,l.key);
   requireValue(item,'stale');
   move(data,item,l.count,item.cost,'return',at,order.number)
  }
  order.status='cancelled';order.cancelledAt=at
 }
 // A failed validation or write (including a stock shortage late in a sale)
 // discards the working copy; no partial deductions reach the active ledger.
 function change(data,action,...args){
  const draft=structuredClone(data);
  const result=({adjust,save,sell,cancel,pay})[action](draft,...args);
  return {draft,result}
 }
 return {empty,line,amount,totals,stockFor,balance,change}
})();
