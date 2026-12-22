// Photo presets stay in this browser. The row loads thumbnails only, while a
// project keeps its own full image, independent of changes to the preset list.
const DesignPhotos=(()=>{
 let db,loading,tiles=[];
 const memory=new Map();
 function open(){
  if(!db)db=new Promise((resolve,reject)=>{
   const req=indexedDB.open('BambukStudioDesigns',1);
   req.onupgradeneeded=()=>{
    req.result.createObjectStore('tiles',{keyPath:'id'});
    req.result.createObjectStore('images')
   };
   req.onsuccess=()=>resolve(req.result);
   req.onerror=()=>reject(req.error)
  });
  return db
 }
 async function transaction(names,mode,run){
  const base=await open();
  return new Promise((resolve,reject)=>{
   const tx=base.transaction(names,mode);
   tx.onabort=()=>reject(tx.error);tx.onerror=()=>reject(tx.error);
   try{
    const req=run(...names.map(name=>tx.objectStore(name)));
    tx.oncomplete=()=>resolve(req?.result)
   }catch(e){tx.abort();reject(e)}
  })
 }
 function load(){
  if(!loading)loading=transaction(['tiles'],'readonly',s=>s.getAll())
   .then(rows=>{tiles=rows.sort((a,b)=>b.time-a.time)}).catch(()=>{});
  return loading
 }
 async function get(id){
  const tile=tiles.find(t=>t.id===id);
  if(!tile)throw Error('Unknown design');
  const src=memory.get(id)||await transaction(['images'],'readonly',s=>s.get(id));
  if(!src)throw Error('Missing photo');
  return {id,src,mode:tile.mode}
 }
 async function add(src,name,mode='cover'){
  await load();
  const image=await readImage(src),scale=Math.min(300/image.width,300/image.height,1);
  const ctx=buffer(Math.max(1,Math.round(image.width*scale)),Math.max(1,Math.round(image.height*scale)));
  ctx.drawImage(image,0,0,ctx.canvas.width,ctx.canvas.height);
  const thumb=ctx.canvas.toDataURL('image/jpeg',.83);
  const match=tiles.find(t=>t.thumb===thumb);
  const existing=match&&(await get(match.id).catch(()=>null))?.src===src;
  const id=existing?match.id:'design-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
  const tile={id,name:existing?match.name:(name||'Дизайн').trim().slice(0,80)||'Дизайн',thumb,mode,time:Date.now()};
  try{
   await transaction(['tiles','images'],'readwrite',(t,p)=>{t.put(tile);p.put(src,id)});
   memory.delete(id)
  }catch{memory.set(id,src)}
  tiles=[tile,...tiles.filter(t=>t.id!==id)];
  return {graphic:{id,src,mode},saved:!memory.has(id)}
 }
 async function remove(id){
  if(!memory.has(id))await transaction(['tiles','images'],'readwrite',(t,p)=>{t.delete(id);p.delete(id)});
  memory.delete(id);tiles=tiles.filter(t=>t.id!==id)
 }
 function row(selected){
  return tiles.map(t=>`<div class="stPhotoTile">
   <button type="button" data-st="photoPreset" data-key="${esc(t.id)}" aria-pressed="${selected===t.id}" title="${esc(t.name)}" translate="no">
    <img loading="lazy" src="${esc(t.thumb)}" alt=""><span>${esc(t.name)}</span>
   </button>
   <button type="button" data-st="removePreset" data-key="${esc(t.id)}" aria-label="Қатардан өшириў" title="Қатардан өшириў">${icon('trash')}</button>
  </div>`).join('')
 }
 // Presentation uses the saved design thumbnails without file names or edit controls.
 const thumbnails=()=>tiles.map(({id,thumb})=>({id,thumb}));
 return {load,add,get,remove,row,thumbnails}
})();
