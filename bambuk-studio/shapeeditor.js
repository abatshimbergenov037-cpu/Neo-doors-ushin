// Draft parameters only. Apply atomically replaces the selected room.
function shapeEditor(api){
 const {room:r,active}=api;
 const d=shapeConfig(r,active),id=k=>document.getElementById('sh'+k);
 const descriptions={
  rect:'Қарама-қарсы дийўаллардың узынлығы бирдей.',
  round:'Диаметрди киритиң. Дийўал төрт тең доғаға бөлинип, панель ҳәр бөлекке өз алдына есапланады.',
  hex:'Алты тәрепи де тең. Бир дийўалдың узынлығын киритиң.',
  arc:'Бир дийўал сыртқа қарай ийиледи. Тереңликти туўры сызықтың ортасынан доғаға шекем өлшең.',
  bay:'Бир дийўал сыртқа қарай үш бөлек болып шығады. Еки қыя тәрепи тең.'
 };
 const labels={width:'Узынлығы',depth:'Ени',diameter:'Диаметр',side:'Бир тәрепи',height:'Бийиклиги',rise:'Тереңлиги',front:'Алдыңғы бетиниң ени'};
 let cm=false,clear=false,draft;
 const unit=()=>cm?'см':'м';
 const tab=(t,val,content)=>'<button type="button" data-sh="'+t+'" data-v="'+val+'">'+content+'</button>';
 const types=Object.entries(shapeNames).map(([key,label])=>tab('type',key,shapeIcon(key)+'<span>'+label+'</span>')).join('');
 dialog('Дийўал формасы','<div id="shEditor">'+
  '<div class="shChoices">'+types+'</div>'+
  '<div class="shBody"><div class="shLeft"><canvas id="shPreview" width="1152" height="720" aria-label="Жоқарыдан"></canvas>'+
  '<div class="shMetrics">'+['Периметр','Пол майданы','Таза майдан'].map((label,i)=>'<div><span>'+label+'</span><b id="shSum'+i+'">—</b></div>').join('')+'</div></div>'+
  '<div class="shRight"><div class="shBar"><b id="shLabel"></b><div class="shUnits">'+tab('unit','m','м')+tab('unit','cm','см')+'</div></div>'+
  '<p id="shHelp"></p><div id="shWalls"></div><div id="shFields"></div><div id="shMeasure"></div>'+
  '<p id="shBend">Ийилген дийўал ушын панельдиң ийилиў мүмкиншилигин тексериң.</p>'+
  '<div id="shWarn" role="alert"></div><label id="shReset" hidden><input type="checkbox" id="shClear">Сыймаған дийўаллардағы есик ҳәм айналарды алып таслаў</label>'+
  '</div></div>'+
  '<div class="shFooter"><button class="btn soft" data-sh="cancel">Бийкарлаў</button><button class="btn green" id="shApply" data-sh="apply">'+icon('check')+'Қолланыў</button></div></div>','',true);
 const root=id('Editor');
 const fmt=v=>Number.isFinite(v)?String(shapeMM(v*(cm?100:1))):'';
 const notice=(el,txt)=>{el.hidden=!txt;el.textContent=txt};
 function update(){
  const q=draft=buildShapedRoom(r,d,clear),g=q.geo;
  const invalid=q.invalid?.length>0,blocked=invalid||!!q.error;
  id('Apply').disabled=blocked;
  id('Reset').hidden=!(invalid||q.removed);
  id('Clear').checked=clear;
  const err=q.error||(invalid?'Есик ямаса айна сыймайды. Дийўал өлшемин үлкейтиң. · '+q.invalid.map(n=>n+'-дийўал').join(' · '):q.moved?'Есик ямаса айна дийўал шегине жылжытылды. Орнын тексериң.':'');
  notice(id('Warn'),err);
  for(let i=0;i<3;i++)id('Sum'+i).textContent='—';
  const preview=id('Preview');
  preview.style.opacity=g?'1':'.32';
  if(g){
   shapePlan(preview,g,[],q.index??0,{},null,true);
   id('Sum0').textContent=dec(g.perimeter)+' м';
   id('Sum1').textContent=dec(g.area,2)+' м²';
   if(!blocked){
    const result=api.bill(q.next);
    if(result.ok)id('Sum2').textContent=dec(result.net,2)+' м²'
   }
  }
  const edge=g?.edges.find(e=>e.slot===d.wall);
  const value=g&&d.type==='arc'?['Доға узынлығы',edge.length]:g&&d.type==='bay'?['Қыя тәрепи',g.edges.find(e=>e.slot===4).length]:
   g&&d.type==='round'?['Бир доға',g.perimeter/4]:g&&d.type==='hex'?['Қарама-қарсы дийўаллар арасы',g.depth]:null;
  id('Measure').innerHTML=value?'<span>'+value[0]+'</span><b>'+dec(value[1])+' м</b>':''
 }
 function fields(){
  const one=['arc','bay'].includes(d.type);
  id('Label').textContent=shapeNames[d.type];id('Help').textContent=descriptions[d.type];
  id('Bend').hidden=!['round','arc'].includes(d.type);
  id('Walls').innerHTML=one?'<span>Дийўалды таңлаң</span><div>'+[0,1,2,3].map(i=>tab('wall',i,(i+1)+'-дийўал')).join('')+'</div>':'';
  id('Fields').innerHTML=shapeFields(d).map(k=>'<label class="stField"><span>'+labels[k]+'</span><span><input data-shfield="'+k+'" value="'+fmt(d[k])+'" inputmode="decimal" autocomplete="off" maxlength="10"><em>'+unit()+'</em></span></label>').join('');
  for(const b of root.querySelectorAll('button[data-v]')){
   const {sh,v}=b.dataset;
   b.setAttribute('aria-pressed',String(v===(sh==='type'?d.type:sh==='wall'?String(d.wall):cm?'cm':'m')))
  }
  update()
 }
 function align(){
  const width=d.wall%2?d.depth:d.width;
  if(d.type==='arc'&&d.rise>width/2)d.rise=shapeMM(width/4);
  if(d.type==='bay'&&d.front>=width)d.front=shapeMM(width*.56)
 }
 root.oninput=e=>{
  const key=e.target.dataset.shfield;if(!key)return;
  d[key]=shapeMM(num(e.target.value)/(cm?100:1));
  clear=false;update()
 };
 id('Clear').onchange=e=>{clear=e.target.checked;update()};
 root.onclick=e=>{
  const b=e.target.closest('[data-sh]');if(!b||b.disabled)return;
  const {sh,v}=b.dataset;
  if(sh==='cancel')return closeDialog();
  if(sh==='apply'){
   if(id('Apply').disabled||!draft.next)return;
   closeDialog();api.apply(draft.next,draft.index);return
  }
  if(sh==='unit')cm=v==='cm';
  else{
   clear=false;
   if(sh==='type')d.type=v;
   if(sh==='wall')d.wall=Number(v);
   align()
  }
  fields()
 };
 root.onfocusin=e=>{if(e.target.dataset.shfield)e.target.select()};
 fields()
}
