// The design generates quantities. Manual edits belong to this estimate only.
const {studioBillTotals,studioBillUI,studioPrintHTML}=(()=>{
 icons.sbSend='m21 3-7 18-4-7-7-4 18-7ZM10 14 21 3';
 const profile=k=>['join','corner','edge'].includes(k);
 const valid=(n,max=1e12)=>Number.isFinite(+n)&&+n>=0&&+n<=max;
 const val=(n,d=0)=>valid(n)?+n:d;
 const sumRound=x=>Number.isInteger(x)?x:Math.round(x+x*Number.EPSILON);
 const date=()=>new Date().toLocaleDateString('ru-RU',{timeZone:'Asia/Tashkent'});
 const lineId=l=>JSON.stringify([l.key,l.kind,l.pw||0,l.ph||0,l.unit||'piece']);
 const units=l=>l.unit==='area'?'м²':'дана';
 const label=l=>l.name||'Қосымша қатар';
 const note=t=>t.complete?'Жәми':'Баҳасы киритилгенлер';
 function studioBillTotals(bill,settings={}){
  if(!bill?.ok)return bill||{ok:false};
  if(bill.sbAdjusted)return bill;
  const amounts={panels:0,rails:0,profiles:0,material:0,complete:true};
  const lines=[...bill.lines,...(settings.customLines||[])].map((l,i)=>{
   const custom=i>=bill.lines.length,override=custom?{}:settings.lineEdits?.[lineId(l)]||{};
   const count=val(override.count,val(l.count)),price=val(override.price,val(l.price));
   const purchased=l.ph&&l.pw?Math.round(count*l.ph*l.pw*1e6)/1e6:profile(l.kind)?Math.round(count*l.ph*1000)/1000:count;
   const quantity=l.unit==='area'?purchased:count,amount=sumRound(price*quantity);
   if(l.kind==='panel')amounts.panels+=count;
   if(l.kind==='rail')amounts.rails+=count;
   if(profile(l.kind))amounts.profiles+=count;
   amounts.material+=amount;
   if(!price&&count>0)amounts.complete=false;
   return {...l,custom,source:i-bill.lines.length,keyId:lineId(l),count,price,amount,purchased,quantity,edited:Object.keys(override).length>0,suggested:l.count};
  });
  const labor=settings.labor==null?val(bill.labor):sumRound(val(settings.labor)*bill.net);
  const delivery=sumRound(val(settings.delivery,val(bill.delivery))),extra=sumRound(val(settings.extra,val(bill.extra)));
  const subtotal=amounts.material+labor+delivery+extra;
  const discount=settings.discount==null?val(bill.discount):sumRound(subtotal*Math.min(100,val(settings.discount))/100);
  if(!Number.isSafeInteger(subtotal))return {ok:false,error:'limit'};
  return {...bill,...amounts,sbAdjusted:true,lines,labor,delivery,extra,subtotal,discount,total:Math.max(0,subtotal-discount)};
 }
 function summary(t){
  return [['Материаллар ҳәм басқа қатарлар',t.material],['Орнатыў',t.labor],['Жеткизиў',t.delivery],['Қосымша қәрежет',t.extra],['Жеңиллик',-t.discount],[note(t),t.total]]
   .filter(([,v],i)=>i===0||i===5||!!v);
 }
 function quantityHint(l){
  if(l.pw&&l.ph)return dec(l.pw*1000)+' × '+dec(l.ph*1000)+' мм · '+area(l.net);
  if(profile(l.kind))return dec(l.length)+' м · '+dec(l.ph)+' м';
  return l.kind==='glue'&&l.net?area(l.net):'';
 }
 function sample(l,api){
  const img=api.images?.get(l.key),url=typeof img==='string'?img:img?.currentSrc||img?.src||api.swatches?.get(l.key);
  return '<span class="sb-swatch sb-'+esc(l.kind)+'">'+(url?'<img src="'+esc(url)+'" alt="">':icon(l.kind==='glue'?'tune':profile(l.kind)?'vertical':'panel'))+'</span>';
 }
 const tool=(key,text,ico='',css='')=>'<button type="button" data-sb="'+key+'" class="'+css+'">'+(ico?icon(ico):'')+text+'</button>';
 function nameAndInfo(l,api){
  return '<div class="sb-product">'+sample(l,api)+'<div><b>'+esc(label(l))+'</b><small>'+esc(quantityHint(l))+'</small></div></div>';
 }
 function standardRows(t,api){
  const field=(l,k,i,v)=>'<input type="text" inputmode="numeric" maxlength="16" data-sbfield="'+k+'" data-sbi="'+i+'" aria-label="'+esc(label(l))+' · '+(k==='count'?'Саны':'Баҳа')+'" value="'+v+'" placeholder="—">';
  return t.lines.map((l,i)=>{
   const name=l.custom?'<input class="sb-newname" data-sbfield="name" data-sbi="'+i+'" maxlength="70" aria-label="Қатар атамасы" placeholder="Атамасы" value="'+esc(l.name)+'">':nameAndInfo(l,api);
   const guide=l.custom?tool('remove','Өшириў','trash','sb-small'):l.edited?tool('reset','Қайтарыў','back','sb-small'):'';
   return '<div class="sb-line" data-sbline="'+i+'"><div class="sb-first">'+name+guide+'</div><div class="sb-num">'+field(l,'count',i,dec(l.count))+'<small>дана</small></div><div class="sb-num">'+field(l,'price',i,l.price?dec(l.price):'')+'<small>сум / '+units(l)+'</small></div><strong class="sb-amount">'+(l.price||!l.count?dec(l.amount):'—')+'</strong></div>'
  }).join('');
 }
 function shareText(t,api){
  return [api.title||'Бамбук панель',date(),api.currencyNote||'', 'Таза майдан · '+area(t.net),...t.lines.map(l=>label(l)+' · '+dec(l.count)+' дана · '+(l.price||!l.count?money(l.amount):'Баҳа киритилмеген')),...summary(t).slice(1).map(([n,v])=>n+' · '+money(v))].filter(Boolean).join('\n');
 }
 function studioPrintHTML(bill,settings={},api={}){
  const t=studioBillTotals(bill,settings);
  if(!t.ok)return '';
  const client=api.client||{};
  return '<div class="sb-doc"><div class="sb-dochead"><b>'+esc(api.title||'Бамбук панель')+'</b><span>Смета · '+date()+'</span></div>'+
   '<p>'+[client.name,client.phone,client.address].filter(Boolean).map(esc).join(' · ')+'</p>'+
   '<div class="sb-quick">'+esc(api.currencyNote||'')+' '+area(t.net)+' · Панельлер '+t.panels+' · Рейкалар '+t.rails+' · Профиль '+t.profiles+'</div>'+
   '<table><thead><tr><th>Атамасы</th><th>Саны</th><th>Баҳасы</th><th>Суммасы</th></tr></thead><tbody>'+
   t.lines.map(l=>'<tr><td>'+nameAndInfo(l,api)+'</td><td>'+dec(l.count)+' дана'+(l.unit==='area'?'<br>'+area(l.quantity):'')+'</td><td>'+(l.price?money(l.price)+' / '+units(l):'—')+'</td><td>'+(l.price||!l.count?money(l.amount):'—')+'</td></tr>').join('')+'</tbody></table>'+
   '<div class="sb-figures">'+summary(t).map(([k,v])=>'<div><span>'+k+'</span><b>'+money(v)+'</b></div>').join('')+'</div>'+
   (!t.complete?'<p>Баҳасы киритилмеген қатарлар жәмиге қосылмады.</p>':'')+
   (t.lines.some(l=>l.edited)?'<p>Айырым қатарлар қол менен өзгертилди.</p>':'')+
   '<h3>Кесиў картасы</h3>'+studioCutMap(t,api)+'</div>'
 }
 function studioBillUI(host,bill,settings,api){
  const t=studioBillTotals(bill,settings);
  const open=Array.from(host.querySelectorAll('details[open]')).map(e=>e.dataset.sbpanel);
  const expand=(key,title,content)=>'<details data-sbpanel="'+key+'" '+(open.includes(key)?'open':'')+'><summary>'+title+icon('down')+'</summary>'+content+'</details>';
  const rates=[['reserve','Запас, %'],['labor','Орнатыў, сум / м²'],['delivery','Жеткизиў, сум'],['extra','Қосымша, сум'],['discount','Жеңиллик, %']];
  const options='<div class="sb-extras">'+rates.map(([k,n])=>'<label>'+n+'<input maxlength="16" inputmode="decimal" data-sbfield="'+k+'" aria-label="'+n+'" value="'+dec(settings[k]||0)+'"></label>').join('')+'</div>';
  const message=!t.ok?(typeof errText!=='undefined'&&errText[t.error]||'Өлшемлерди ҳәм баҳаларды тексериң.'):'';
  const moneyBox=t.ok?'<div class="sb-head"><div><b>Смета</b><time>'+date()+'</time><span>'+esc(api.currencyNote||'')+'</span></div>'+
    (!t.complete?'<small>Баҳасы киритилгенлер</small>':'')+'<div class="sb-grand"><strong>'+dec(t.total)+'</strong><b>сум</b></div>'+
    '<div class="sb-chips"><span>Таза майдан <b>'+area(t.net)+'</b></span><span>Панельлер <b>'+t.panels+'</b></span><span>Рейкалар (3D) <b>'+t.rails+'</b></span><span>Профиль <b>'+t.profiles+'</b></span></div></div>':
    '<div class="sb-warning">'+(t.wall>=0?(+t.wall+1)+'-дийўал. ':'')+esc(message)+'</div>';
  const fewer=t.lines?.some(l=>!l.custom&&l.count<l.suggested);
  const lines=t.ok?(fewer?'<div class="sb-warning">Айырым материаллардың саны есапланғаннан аз.</div>':'')+(!t.complete?'<div class="sb-warning">Жәми баҳаны көриў ушын бос баҳаларды толтырың.</div>':'')+
   '<div class="sb-line sb-labels"><span>Атамасы</span><span>Саны</span><span>Баҳасы</span><span>Суммасы</span></div>'+
   standardRows(t,api)+
   '<div class="sb-actions">'+tool('add','Қатар қосыў','plus')+'</div>':'';
  const finish=t.ok?'<div class="sb-figures">'+summary(t).map(([n,v])=>'<div><span>'+n+'</span><b>'+money(v)+'</b></div>').join('')+'</div>'+
   '<div class="sb-actions sb-final"><button type="button" data-sb="share" aria-expanded="false" aria-controls="sbShare" class="sb-primary">'+icon('sbSend')+'Клиентке жибериў</button>'+
   (api.order?tool('order','Буйыртпаға қосыў','orders43'):'')+(api.save?tool('save','Сақлаў','save'):'')+tool('print','Басып шығарыў','print')+'</div>'+
   '<div id="sbShare" class="sb-share" hidden>'+tool('telegram','Telegram')+tool('whatsapp','WhatsApp')+tool('copy','Көширип алыў','copy')+'</div>'+
   expand('cuts','Кесиў картасы','<div class="sb-map-root"></div>'):'';
  host.innerHTML='<div class="sb-wrap">'+moneyBox+lines+expand('rates','Қосымша қәрежетлер',options)+finish+'</div>';
  // Avoid building hidden diagrams on every edit in the room designer.
  const cuts=host.querySelector('[data-sbpanel="cuts"]');
  if(cuts){
   const fill=()=>{
    const target=cuts.querySelector('.sb-map-root');
    if(cuts.open&&!target.firstChild)target.innerHTML=studioCutMap(t,api)
   };
   cuts.ontoggle=fill;fill()
  }
  let intent=null;
  host.onpointerdown=e=>{intent=e.target.closest('[data-sbfield],[data-sb],summary')};
  host.onpointerup=()=>{intent=null};
  host.onfocusin=e=>{if(e.target.dataset.sbfield)e.target.select()};
  host.onkeydown=e=>{if(e.key==='Enter'&&e.target.dataset.sbfield){e.preventDefault();e.target.blur()}};
  host.onchange=e=>{
   const input=e.target,k=input.dataset.sbfield;if(!k)return;
   const l=t.lines?.[+input.dataset.sbi];
   let v=input.value.trim();
   if(k!=='name'){
    v=v?num(v):0;
    const max=k==='reserve'||k==='discount'?100:k==='count'?1000000:1e12;
    if(!valid(v,max)||k==='count'&&!Number.isInteger(v)){
     input.value=dec(l?l[k]:settings[k]||0);
     toast('Санды тексериң.');return
    }
   }
   if(l){
    if(l.custom)settings.customLines[l.source][k]=v;
    else{
     settings.lineEdits ||= {};
     (settings.lineEdits[l.keyId] ||= {})[k]=v;
    }
   }else settings[k]=v;
   const next=intent;intent=null;
   if(next&&next!==input&&next.dataset.sbfield){
    const {sbfield,sbi}=next.dataset;
    api.change();
    requestAnimationFrame(()=>Array.from(host.querySelectorAll('[data-sbfield]')).find(q=>q.dataset.sbfield===sbfield&&q.dataset.sbi===sbi)?.focus());
   }else if(next&&next!==input){
    // A pointer-down that commits a pending edit must not remove the button before its click.
    const apply=()=>{if(host.isConnected)api.change()};
    const fallback=setTimeout(apply,700);
    host.addEventListener('click',()=>{clearTimeout(fallback);setTimeout(apply,0)},{once:true});
   }else api.change()
  };
  host.onclick=async e=>{
   const b=e.target.closest('[data-sb]');if(!b||!t.ok)return;
   const a=b.dataset.sb,index=+b.closest('[data-sbline]')?.dataset.sbline;
   if(a==='print')return api.print();
   if(a==='order')return api.order();
   if(a==='save')return api.save();
   if(a==='share'){
    const menu=host.querySelector('#sbShare');
    menu.hidden=!menu.hidden;b.setAttribute('aria-expanded',String(!menu.hidden));return
   }
   if(a==='add'){
    (settings.customLines ||= []).push({name:'',key:'extra-'+Date.now(),kind:'custom',unit:'piece',count:1,price:0});
    api.change();
    requestAnimationFrame(()=>Array.from(host.querySelectorAll('.sb-newname')).at(-1)?.focus());
    return
   }
   if(a==='reset'){delete settings.lineEdits[t.lines[index].keyId];api.change();return}
   if(a==='remove'){settings.customLines.splice(t.lines[index].source,1);api.change();return}
   const txt=shareText(studioBillTotals(bill,settings),api);
   if(a==='copy'){
    try{await navigator.clipboard.writeText(txt);toast('Смета көширилди')}
    catch{dialog('Смета','<textarea readonly rows="12" style="width:100%">'+esc(txt)+'</textarea>',btn('close','Жабыў'));modal.querySelector('textarea').select()}
    return
   }
   const url=a==='whatsapp'?'https://wa.me/?text='+encodeURIComponent(txt):'https://t.me/share/url?url='+encodeURIComponent(new URL('./?studio=1',document.baseURI).href)+'&text='+encodeURIComponent(txt);
   window.open(url,'_blank','noopener,noreferrer')
  }
 }
 return {studioBillTotals,studioBillUI,studioPrintHTML}
})();
