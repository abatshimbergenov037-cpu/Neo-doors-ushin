// The same two prepared designs are available in the calculator, the studio
// and both project lists. They keep their original per-room storage keys.
const Prepared24=(()=>{
 const owner=document.documentElement.dataset.prepared==='1';
 const params=new URLSearchParams(location.search);
 const keys={'02':'bambuk-prepared-02-v23','01':'bambuk-prepared-01-v22','recent':'bambuk-tv-photo-v23','other':'bambuk-auto-photo-v20'};
 const originals=[['02','ТВ-зона','Бамбук панель'],['01','Мийманхана','Панель ҳәм мебель']];
 const get=id=>{try{return !!localStorage.getItem(keys[id])}catch{return false}};
 const entries=()=>[...originals,...(get('recent')?[['recent','Соңғы фото','ТВ-зона']]:[]),...(get('other')?[['other','Соңғы фото · Мийманхана','Өз бөлмем']]:[])];
 const thumb=id=>['recent','other'].includes(id)?'<span class="recent24">'+icon('camera')+'</span>':'<img alt="" width="80" height="48" src="/api/preview24/'+id+'">';
 function cards(){
  if(!owner)return '';
  return '<div class="roomList24">'+entries().map(([id,name,info])=>
   '<button type="button" data-desk24="'+id+'">'+thumb(id)+'<span><b>'+name+'</b><small>'+(get(id)?'Өзгерислер сақланған':info)+'</small></span></button>').join('')+'</div>'
 }
 function tabs(){
  if(!owner)return '';
  return '<div class="switch24" role="group" aria-label="Жойбарды таңлаў">'+
   originals.map(([id,name])=>'<button type="button" data-desk24="'+id+'">'+name+'</button>').join('')+
   '<button type="button" data-desk24="walls" aria-pressed="true">4 дийўал</button><button type="button" data-count29 title="Панель ҳәм тарақ есабы">Есап</button></div>'
 }
 const homeUrl=id=>'./?studio=1&room='+id;
 const editorUrl=id=>'/design?room='+(id==='recent'?'02&recent=1':id==='other'?'01&recent=1':id);
 let current='',desk=null,frame=null,seq=0;
 const writeUrl=id=>{try{history.replaceState(null,'',homeUrl(id))}catch{}};
 function select(id){
  current=id;
  for(const b of desk.querySelectorAll('.switch24 [data-desk24]'))b.setAttribute('aria-pressed',String(b.dataset.desk24===(id==='recent'?'02':id==='other'?'01':id)));
  writeUrl(id)
 }
 function close(){
  seq++;current='';
  if(desk){desk.remove();desk=frame=null}
  document.body.classList.remove('editing24');
  if(Studio.active()){writeUrl('walls');window.dispatchEvent(new Event('resize'))}
 }
 function mount(){
  const host=document.getElementById('atelier');
  desk=document.createElement('section');desk.id='projectDesk24';
  desk.innerHTML='<div class="deskHead24"><button class="deskLogo24" data-desk24="home" aria-label="Бас бет"><img alt="" src="mark.svg">Bambuk Studio</button>'+tabs()+
  '<div class="deskActions24"><button data-desk24="saved">'+icon('folder')+'Сақланғанлар</button><button data-desk24="home">Бас бет</button></div></div>'+
  '<div id="projectPane24"></div>';
  host.appendChild(desk);document.body.classList.add('editing24')
 }
 async function open(id){
  if(!owner)return;
  if(modal.open)closeDialog();
  if(id==='home'){close();if(Studio.active())Studio.back();else showPage('design');return}
  if(id==='saved'){Studio.savedBox();return}
  if(id==='walls'){close();if(!Studio.active())Studio.enter();writeUrl('walls');return}
  if(!Object.hasOwn(keys,id))return;
  if(!Studio.active())Studio.enter();
  if(!desk||!desk.isConnected)mount();
  if(current===id&&frame?.isConnected)return;
  const token=++seq;select(id);
  const pane=document.getElementById('projectPane24'),url=editorUrl(id);
  pane.innerHTML='<div class="load24" role="status">Дизайн ашылып атыр…</div>';
  const fail=()=>{
   if(seq!==token)return;
   frame=null;
   pane.innerHTML='<div class="load24"><span>Дизайн жүкленбеди.</span> <button data-desk24="'+id+'">Қайта ашыў</button> <a href="'+url+'">Редакторда ашыў</a></div>'
  };
  try{
   // Load only the trusted same-origin editor template. The template still
   // requests its protected assets from the owner-only API.
   const res=await fetch(url,{cache:'no-store',redirect:'error'});
   if(!res.ok||!res.headers.get('content-type')?.includes('text/html'))throw Error();
   const source=await res.text();
   if(seq!==token)return;
   if(!source.includes('name="bambuk-editor" content="24"'))throw Error();
   const panel=document.createElement('iframe');frame=panel;
   panel.title=id==='01'||id==='other'?'Мийманхана':'Бамбук панель · ТВ-зона';
   panel.setAttribute('allow', 'clipboard-write \'self\'; web-share \'self\'');
   panel.dataset.studio24=id;
   panel.openRoom24=open;
   panel.addTiles25=rows=>PanelShelf.addPrivate(rows);
   panel.dataset.start25=!document.body.dataset.seen25?params.get('view')||'':'';
   document.body.dataset.seen25='1';
   panel.changeRoom24=id=>changed(panel.contentWindow,id);
   panel.localTiles24=async()=>{
    try{await writeQueue;const entries=await operation("getAll");return entries.find(e=>e.id===catalogId)?.tiles||localProducts()}catch{return localProducts()}
   };
   panel.retry24=()=>{if(frame===panel){const id=current;frame=null;open(id)}};
   panel.onerror=fail;
   panel.srcdoc=source;
   pane.replaceChildren(panel)
  }catch{fail()}
 }
 if(owner){
  document.addEventListener('click',e=>{
   const b=e.target.closest('[data-desk24]');if(!b)return;
   e.preventDefault();open(b.dataset.desk24)
  });
  const box=document.getElementById('home24');box.innerHTML='<h2>Таяр дизайнлар</h2>'+cards();
  window.addEventListener('pageshow',()=>{box.innerHTML='<h2>Таяр дизайнлар</h2>'+cards()})
 }
 function start(){
  if(!params.has('studio'))return;
  const skip=['draw','move','shape','fixtures','design','panels','shop','new'].some(k=>params.has(k));
  if(owner&&!skip&&(!params.has('room')||Object.hasOwn(keys,params.get('room'))))open(params.get('room')||'02');
  else Studio.enter()
 }
 function changed(source,id){
  if(frame?.contentWindow===source&&Object.hasOwn(keys,id))select(id)
 }
 return {cards,tabs,start,open,changed,close,owner}
})();
