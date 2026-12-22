// Shared by the main calculator and the photo editor. Keep the quick estimate
// independent of the drawing, its material list and the selected photo.
;(()=>{
 const key='bambuk-quantity-29';
 const fmt=n=>Number(n.toFixed(5)).toString().replace('.',',');
 const names=['wall','height','center','left','right','pw','ph','sw','sh'];
 const labels={wall:'Дийўалдың ени',height:'Бийиклиги',center:'Ортадағы панельлердиң улыўма ени',left:'Шеп шеттиң ени',right:'Оң шеттиң ени',pw:'Панельдиң ени',ph:'Панельдиң узынлығы',sw:'Тарақтың пайдалы ени',sh:'Тарақтың узынлығы'};
 const field=(k,label=labels[k])=>`<label class="q29field">${label}<span><input aria-label="${labels[k]}, см" name="${k}" inputmode="decimal" type="text" autocomplete="off" maxlength="12" placeholder="—"><i>см</i></span></label>`;
 function open(launcher){
  const old=document.getElementById('quantity29');
  if(old?.open)return;
  old?.remove();
  const box=document.createElement('dialog');
  box.id='quantity29';
  box.setAttribute('aria-labelledby','q29title');
  box.innerHTML=`
   <div class="q29top"><h2 id="q29title">Панель ҳәм тарақ есабы</h2><button type="button" class="q29close" aria-label="Жабыў">×</button></div>
   <div class="q29body">
    <div class="q29form">
     <div class="q29row"><h3>Дийўал</h3><button type="button" class="q29link" id="q29new">Жаңа дийўал</button></div>
     <div class="q29two">${field('wall','Ени')}${field('height')}</div>
     <button type="button" class="q29link" id="q29get" hidden></button>
     <div class="q29mode" role="group" aria-label="Тарақтың жайласыўы"><button type="button" data-mode="equal">Тең шетлер</button><button type="button" data-mode="sides">Бөлек шетлер</button></div>
     <div id="q29mid">${field('center')}<p>Тек панель болса, дийўалдың толық енин жазың. Тек тарақ болса, 0 жазың.</p></div>
     <div id="q29edges" hidden><div class="q29two">${field('left')}${field('right')}</div><p>Тарақ жоқ шетке 0 жазың. Қалған жерге панель қойылады.</p></div>
     <div class="q29stock"><h3><i class="q29swatch q29wood"></i>Бир бамбук панель</h3><div class="q29two">${field('pw','Ени')}${field('ph','Узынлығы')}</div></div>
     <div class="q29stock"><h3><i class="q29swatch q29rib"></i>Бир тарақ</h3><div class="q29two">${field('sw','Пайдалы ени')}${field('sh','Узынлығы')}</div></div>
     <label class="q29check"><input type="checkbox" name="reuse">Бир шеттен артқан кесиндини екинши шетке ислетемен</label>
    </div>
    <div class="q29result">
     <div class="q29visual" aria-hidden="true">
      <div class="q29drawing"><div class="q29rib"></div><div class="q29wood"></div><div class="q29rib"></div></div>
      <div class="q29legend"><span>Шеп</span><span>Орта</span><span>Оң</span></div>
     </div>
     <div class="q29numbers" aria-live="polite" aria-atomic="true">
      <div><span>Бамбук панель</span><strong id="q29panels">—</strong> дана</div>
      <div><span>Тарақ</span><strong id="q29slats">—</strong> дана</div>
     </div>
     <div id="q29note" role="status"></div>
     <p id="q29extra"></p>
     <button type="button" class="q29copy" disabled>Есапты көшириў</button>
     <textarea readonly id="q29text" aria-label="Есап" rows="6" hidden></textarea>
     <p class="q29fine">Тик орнатыў ушын. Ҳәр шет ҳәм ҳәр қатар өз алдына пүтин данаға дейин дөңгелекленеди. Есик пенен терезе алып тасланбайды. Запас қосылмайды.</p>
    </div>
   </div>`;
  // A photo design already has a cut list. Show that list first and
  // leave the independent quick calculator available underneath it.
  const quote=launcher?.matches('#stQuickCalc')&&document.getElementById('stDesignQuote');
  if(quote){
   const title=quote.querySelector('.dbHead > div');
   const figures=quote.querySelector('#dbFigures');
   if(title&&figures){
    const summary=document.createElement('section');
    summary.className='dbReport';
    summary.append(title.cloneNode(true));
    for(const item of figures.children)summary.append(item.cloneNode(true));
    const note=quote.querySelector(':scope > small');
    if(note)summary.append(note.cloneNode(true));
    const fold=document.createElement('details'),label=document.createElement('summary');
    label.textContent=studioLocalize.text('Қол менен есаплаў',quote.closest('#atelier').lang);
    fold.append(label,box.querySelector('.q29body'));
    box.append(summary,fold)
   }
  }
  document.body.append(box);
  const q=s=>box.querySelector(s),inputs=Object.fromEntries(names.map(k=>[k,q('[name="'+k+'"]')]));
  const reuse=q('[name="reuse"]'),copy=q('.q29copy'),notice=q('#q29note'),diagram=q('.q29drawing');
  let prior={},result={},summary='';
  try{prior=JSON.parse(localStorage.getItem(key))||{}}catch{}
  for(const k of names)inputs[k].value=prior[k]??({pw:'122',ph:'300'}[k]||'');
  let sides=prior.sides===true;
  reuse.checked=prior.reuse===true;
  const values=()=>({...Object.fromEntries(names.map(k=>[k,inputs[k].value.trim()])),sides,reuse:reuse.checked});
  function render(){
   const v=values();
   try{localStorage.setItem(key,JSON.stringify(v))}catch{}
   q('#q29mid').hidden=sides;
   q('#q29edges').hidden=!sides;
   q('[data-mode="equal"]').setAttribute('aria-pressed',String(!sides));
   q('[data-mode="sides"]').setAttribute('aria-pressed',String(sides));
   result=count29({...v,left:sides?v.left:null});
   const r=result,k=r.error;
   const bad=k==='wide'?'center':k==='sides'?'right':k;
   for(const i of Object.values(inputs))i.removeAttribute('aria-invalid');
   const warn=bad && Boolean(v[bad]);
   if(warn)inputs[bad].setAttribute('aria-invalid','true');
   const parts=[r.left,r.center,r.right],place=['Шеп','Орта','Оң'];
   for(let j=0;j<3;j++){
    diagram.children[j].style.width=(r.wall?100*parts[j]/r.wall:[24,52,24][j])+'%';
    q('.q29legend').children[j].textContent=place[j]+(r.wall?' · '+fmt(parts[j])+' см':'');
   }
   q('.q29visual').classList.toggle('q29sample',!r.wall);
   q('#q29panels').textContent=r.panels??'—';
   q('#q29slats').textContent=r.slats??'—';
   const sub=[];
   if(r.panelRows>1)sub.push('Панель '+r.panelRows+' қатар.');
   if(r.slatRows>1)sub.push('Тарақ '+r.slatRows+' қатар.');
   if(sub.length)sub.push('Бийиклиги бойынша жалғаў керек.');
   if(r.saved)sub.push('Кесиндини ислетсеңиз, '+r.saved+' дана тарақ үнемленеди.');
   q('#q29extra').textContent=sub.join(' ');
   const note=k==='wide'?'Ортадағы бөлим дийўалдан кең болмаўы керек.':
    k==='sides'?'Еки шеттиң улыўма ени дийўалдан асып кетти.':
    warn?labels[k]+' ушын '+(['left','right','center'].includes(k)?'0 ямаса оң сан':['wall','height'].includes(k)?'оң сан':'кеминде 0,1 см')+' киргизиң.':
    k?({wall:'Дийўалдың енин ҳәм бийиклигин см менен жазың.',height:'Дийўалдың бийиклигин жазың.',center:'Ортадағы бамбук панельлердиң улыўма енин жазың.',left:'Шеп шеттиң енин жазың.',right:'Оң шеттиң енин жазың.',pw:'Бир панельдиң енин жазың.',ph:'Бир панельдиң узынлығын жазың.',sw:'Бир тарақтың пайдалы енин жазың.',sh:'Бир тарақтың узынлығын жазың.'})[k]:
    r.saved?'Еки шетке бирге '+r.slats+' дана тарақ керек.':
    r.slats?'Тарақ · Шепке '+r.leftCount+' дана, оңға '+r.rightCount+' дана.':'Дийўал толық бамбук панель менен қапланады.';
   notice.textContent=note;
   notice.classList.toggle('q29error',!!warn);
   copy.disabled=!!k;
   copy.textContent='Есапты көшириў';
   q('#q29text').hidden=true;
   summary=k?'':[
    'Дийўал '+fmt(r.wall)+' × '+fmt(r.height)+' см',
    parts.map((n,i)=>place[i]+' '+fmt(n)+' см').join('  ·  '),
    'Бамбук панель'+(r.panels?' ('+v.pw+' × '+v.ph+' см)':'')+' — '+r.panels+' дана',
    'Тарақ'+(r.slats?' ('+v.sw+' × '+v.sh+' см)':'')+' — '+r.slats+' дана',
    r.slats?note:'',sub.join(' '),'Тик орнатыў. Запассыз, есик ҳәм терезени алып тасламастан.'
   ].filter(Boolean).join('\n');
  }
  function clearWall(){
   for(const k of ['wall','height','center','left','right'])inputs[k].value='';
   reuse.checked=false;
   render();inputs.wall.focus();
  }
  const {cmw,cmh}=launcher?.dataset||{};
  if(+cmw>0&&+cmh>0){
   const get=q('#q29get');
   get.hidden=false;get.textContent='Дизайннан алыў · '+fmt(+cmw)+' × '+fmt(+cmh)+' см';
   get.onclick=()=>{clearWall();inputs.wall.value=fmt(+cmw);inputs.height.value=fmt(+cmh);render();inputs[sides?'left':'center'].focus()};
  }
  q('#q29new').onclick=clearWall;
  q('.q29close').onclick=()=>{box.close();box.remove()};
  for(const b of box.querySelectorAll('[data-mode]'))b.onclick=()=>{
   if(sides===(b.dataset.mode==='sides'))return;
   sides=!sides;
   for(const k of sides?['left','right']:['center'])inputs[k].value=result.wall?fmt(result[k]):'';
   render()
  };
  copy.onclick=async()=>{
   const text=summary;
   try{await navigator.clipboard.writeText(text);if(summary===text)copy.textContent='Көширилди ✓'}
   catch{if(summary!==text)return;const area=q('#q29text');area.value=text;area.hidden=false;area.select();copy.textContent='Текстти белгилеп көшириң'}
  };
  box.oninput=e=>{e.stopPropagation();render()};
  box.onkeydown=e=>e.stopPropagation();
  box.onclose=()=>box.remove();
  render();box.showModal();
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-count29]');
  if(b){e.preventDefault();e.stopPropagation();open(b)}
 },true);
 if(new URLSearchParams(location.search).get('esap')==='1')open();
})();
