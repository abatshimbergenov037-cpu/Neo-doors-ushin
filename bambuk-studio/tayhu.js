// Keep stock keys separate from user uploads. Room illustrations never enter the wall renderer.
const Tayhu=(()=>{
 const families=[['Ағаш','Yog‘och','Дерево'],['Бир реңли','Bir rangli','Однотонные'],['Тас','Tosh','Камень'],['Нағыслы','Naqshli','Узоры'],['Металлик','Metallik','Металлик']];
 const models=[
  ["B-4","",0,"#8c7c66"],
  ["B-18","",1,"#cdcbba"],
  ["B-29","",0,"#bdb8af"],
  ["B-112","",2,"#847e79"],
  ["B-209","",1,"#bbbeb5"],
  ["B-210","",2,"#787873"],
  ["B-224","",1,"#dad7c5"],
  ["B-229","",2,"#d5dad8"],
  ["B-237","",0,"#968c7a"],
  ["B-242","",0,"#9a7869"],
  ["B-243","",0,"#ccbd9c"],
  ["B-244","",0,"#837b77"],
  ["B-255","",3,"#848275"],
  ["B-258","",3,"#ceac64"],
  ["B-259","",0,"#8c6948"],
  ["B-260","",3,"#d2aa5e"],
  ["B-265","",4,"#796e66"],
  ["B-266","",4,"#6e6f66"],
  ["B-267","",4,"#a39e6c"],
  ["B-268","",4,"#9b9a8a"],
  ["B-277","SOFT-TOUCH",1,"#dc5a2a"],
  ["B-278","",1,"#717d6b"],
  ["B-281","ZARLI",1,"#d86d2a"],
  ["B-285","",0,"#b47455"],
  ["B-288","",3,"#bdae9d"],
  ["B-289","",0,"#9c9385"],
  ["B-297","",3,"#49494a"],
  ["B-584","",1,"#cad3d5"],
  ["B-606","",1,"#d6dbdd"]
 ];
 const panels=models.map(([code,finish,family,color])=>{
  const base='tayhu-'+code.toLowerCase();
  return {key:base,name:'TAYHU '+code+(finish?' '+finish:''),code,kind:'panel',family,finish,
   example:true,tayhu:true,pw:1.22,ph:3,unit:'piece',price:'',color,src:base+'.webp',
   roomPhoto:base+'-room.webp',realPhoto:code==='B-285'?base+'-real.webp':''}
 });
 function interiorCards(wall){
  const selected=!wall.graphic&&wall.bands.length===1?wall.bands[0].key:null;
  return panels.map(m=>`<button type="button" data-st="tayhuPreset" data-key="${m.key}" translate="no" title="${m.name}" aria-pressed="${m.key===selected}">
   <img loading="lazy" decoding="async" src="${m.roomPhoto}" width="1080" height="608" alt=""><span>TAYHU ${m.code}</span>
  </button>`).join('')
 }
 const locale=lang=>lang==='uz'?1:lang==='ru'?2:0;
 function gallery({lang,rows,open,input,units}){
  const l=locale(lang),t=(...s)=>s[l],items=rows.filter(m=>m.tayhu);
  const search=t('Модель излеў','Model izlash','Найти модель');
  return `<details id="tyCatalog" ${open?'open':''}>
   <summary><span class="tyStack">${[0,3,7].map(i=>`<img alt="" src="${items[i].src}">`).join('')}</span>
    <span><strong>TAYHU</strong><small>${items.length} ${t('модель','model','моделей')} · 122 × 300 ${t('см','sm','см')}</small></span>${icon('down')}</summary>
   <div class="tyTools">
    <input id="tySearch" type="search" aria-label="${search}" placeholder="${search} · B-4" autocomplete="off">
    <select id="tyFamily" aria-label="${t('Түри','Turi','Вид')}"><option value="">${t('Барлығы','Barchasi','Все виды')}</option>${families.map((a,i)=>`<option value="${i}">${a[l]}</option>`).join('')}</select>
   </div>
   <div class="tyCards">${rows.map((m,i)=>!m.tayhu?'':`<article class="tyCard" data-ci="${i}">
    <button type="button" class="tyPreview" aria-label="${m.name} · ${t('Үлкейтиў','Kattalashtirish','Увеличить')}">
     <span class="tyPair"><img loading="lazy" alt="" src="${m.roomPhoto}"><img loading="lazy" alt="" src="${m.src}"></span>
     <span class="tyTitle"><strong>${m.code}</strong><small>${m.finish||families[m.family][l]}</small></span>
    </button>
    <div class="tyPrice">${input(m.price,m.name+' · Баҳа')}<select aria-label="${m.name} · Бирлик">${units(m)}</select></div>
   </article>`).join('')}</div>
   <p id="tyEmpty" role="status" hidden>${t('Модель табылмады','Model topilmadi','Модель не найдена')}</p>
  </details>`
 }
 function wire(root,{lang,rows,wall,part,apply}){
  const l=locale(lang),t=(...s)=>s[l];
  const search=root.querySelector('#tySearch'),select=root.querySelector('#tyFamily');
  const cards=[...root.querySelectorAll('.tyCard')];
  const normal=v=>v.toLowerCase().replace(/[^0-9a-zа-яёәғқңўҳ]/gi,'');
  function filter(){
   const text=normal(search.value);
   for(const el of cards){
    const m=rows[+el.dataset.ci];
    el.hidden=!!((select.value!==''&&m.family!==+select.value)||!normal(m.name+' '+families[m.family][l]).includes(text))
   }
   root.querySelector('#tyEmpty').hidden=cards.some(c=>!c.hidden)
  }
  search.oninput=select.onchange=filter;
  let dirty=false;
  const track=e=>{if(e.target.closest('[data-ci],[data-rate]'))dirty=true};
  root.addEventListener('input',track);root.addEventListener('change',track);
  for(const card of cards)card.querySelector('.tyPreview').onclick=()=>{
   const list=cards.filter(el=>!el.hidden).map(el=>rows[+el.dataset.ci]);
   const d=document.createElement('dialog');
   const goal=part<0?t(wall+'-дийўал',wall+'-devor','Стена '+wall):t(wall+'-дийўал · '+(part+1)+'-бөлек',wall+'-devor · '+(part+1)+'-qism','Стена '+wall+' · часть '+(part+1));
   const use=dirty?t('Сақлаў ҳәм қолланыў','Saqlash va qo‘llash','Сохранить и применить'):t('Қолланыў','Qo‘llash','Применить');
   d.className='tyViewer';d.setAttribute('aria-labelledby','tyModel');
   d.innerHTML=`<div class="tyHead"><div><strong id="tyModel"></strong><small id="tyMeta"></small></div>
    <button type="button" class="bare" aria-label="${t('Жабыў','Yopish','Закрыть')}" autofocus>${icon('x')}</button></div>
    <div class="tyStage"><img alt=""></div>
    <div class="tyNav"><button type="button" data-step="-1" aria-label="${t('Алдыңғы','Oldingi','Предыдущая')}">‹</button>
     <div class="tyTabs"></div><button type="button" data-step="1" aria-label="${t('Кейинги','Keyingi','Следующая')}">›</button></div>
    <div class="tyApply"><strong>${goal}</strong><button type="button" class="btn green">${use}</button></div>`;
   const q=s=>d.querySelector(s);
   let pos=list.indexOf(rows[+card.dataset.ci]),mode=0;
   const labels=[t('Интерьер · AI','Interyer · AI','Интерьер · ИИ'),t('Панель','Panel','Панель'),t('Фото','Foto','Фото')];
   function update(){
    const m=list[pos],src=[m.roomPhoto,m.src,m.realPhoto];
    if(!src[mode])mode=0;
    q('#tyModel').textContent=m.name;
    q('#tyMeta').textContent=families[m.family][l]+' · 122 × 300 '+t('см','sm','см')+' · '+(pos+1)+' / '+list.length;
    q('.tyStage img').src=src[mode];q('.tyStage img').alt=m.name+' · '+labels[mode];
    q('.tyTabs').innerHTML=src.map((url,i)=>url?`<button type="button" data-mode="${i}" aria-pressed="${mode===i}">${labels[i]}</button>`:'').join('');
   }
   const step=delta=>{pos=(pos+delta+list.length)%list.length;update()};
   for(const b of d.querySelectorAll('[data-step]')){b.disabled=list.length<2;b.onclick=()=>step(+b.dataset.step)}
   q('.tyTabs').onclick=e=>{const b=e.target.closest('[data-mode]');if(!b)return;mode=+b.dataset.mode;update();q('[data-mode="'+mode+'"]').focus({preventScroll:true})};
   d.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}};
   q('.bare').onclick=()=>d.close();
   q('.tyApply button').onclick=()=>{d.close();apply(list[pos].key,dirty)};
   d.onclose=()=>d.remove();document.body.appendChild(d);update();d.showModal()
  }
 }
 return {panels,gallery,wire,interiorCards}
})();
