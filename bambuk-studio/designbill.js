// A photograph proposes stock and relative widths. The physical cutting
// calculator is the single source of piece counts, openings and reserve.
const DesignBill=(()=>{
 const samples=new Map();
 function pixels(img,w,h,dark=false){
  const ctx=buffer(w,h);
  ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,w,h);
  if(dark){ctx.fillStyle='#120d0a88';ctx.fillRect(0,0,w,h)}
  return ctx.getImageData(0,0,w,h)
 }
 async function analyse(src,materials,own=false){
  const img=await readImage(src);
  const scale=Math.min(480/img.width,320/img.height);
  const photo=pixels(img,Math.max(12,Math.round(img.width*scale)),Math.max(12,Math.round(img.height*scale)));
  const pool=materials.filter(m=>m.src&&(!own||!m.example));
  const current=new Map(materials.map(m=>[m.key,m.src]));
  for(const [k,value] of samples)if(current.get(k)!==value.src)samples.delete(k);
  // Decode a small batch at a time on phones. Don't treat a missing custom
  // sample as the default tan colour of the UI placeholder.
  const refs=[];
  for(let i=0;i<pool.length;i+=4){
   const batch=await Promise.all(pool.slice(i,i+4).map(async m=>{
    let cached=samples.get(m.key);
    if(!cached||cached.src!==m.src){
     try{
      const tile=await readImage(m.src);
      const data=pixels(tile,72,80,m.key==='dark'||m.key==='darkR');
      cached={data,src:m.src};
      if(samples.size>=240)samples.delete(samples.keys().next().value);
      samples.set(m.key,cached)
     }catch{return null}
    }
    return {key:m.key,kind:m.kind,example:m.example,data:cached.data}
   }));
   refs.push(...batch.filter(Boolean))
  }
  if(!refs.length)throw Error('Missing swatches');
  const layout=matchDesignBands(photo,refs);
  if(!layout.length||layout.some(b=>!current.has(b.key)||!(b.fraction>0)))throw Error('No match');
  return {layout,ratio:img.width/img.height,own}
 }
 // A centred picture only covers a portion of the width. Keep the existing
 // material at either side. All cuts run vertically through the panel height.
 function layout(wall,graphic){
  const {scan,mode,under}=graphic;
  const width=Math.round(wall.w*1000);
  const span=mode==='center'?Math.min(.74,.84*(wall.height||wall.h)*scan.ratio/wall.w):1;
  const side=(1-span)*.5,parts=[];
  const add=(key,fraction)=>{
   if(!(fraction>0))return;
   const last=parts.at(-1);
   if(last?.key===key)last.fraction+=fraction;
   else parts.push({key,fraction})
  };
  const base=under?.length?under:wall.bands;
  add(base[0].key,side);
  for(const b of scan.layout)add(b.key,b.fraction*span);
  add(base.at(-1).key,side);
  // Quantize boundaries, not each width. Merge sub-20 mm slivers.
  let cursor=0,previous=0;const bands=[];
  for(const [i,b] of parts.entries()){
   cursor+=b.fraction;
   const right=i===parts.length-1?width:Math.round(cursor*width);
   if(right-previous<20&&right!==width)continue;
   if(width-right>0&&width-right<20)continue;
   const last=bands.at(-1);
   if(last?.key===b.key)last.w=(Math.round(last.w*1000)+right-previous)/1000;
   else bands.push({key:b.key,w:(right-previous)/1000});
   previous=right
  }
  return bands
 }
 function count(wall,reserve){
  return bandBill([wall],{reserve,includeProfiles:false,includeGlue:false,closed:false})
 }
 function lines(bill,mat){
  if(!bill.ok)return '<p class="dbWarn">Өлшемлерди тексериң.</p>';
  if(!bill.lines.length)return '<p>0 дана</p>';
  return bill.lines.map(row=>{
   const m=mat(row.key);
   const image=m.src?'<img alt="" src="'+esc(m.src)+'">':'';
   const extra=row.spare?' · '+dec(row.base)+' + '+dec(row.spare):'';
   return '<div class="dbLine"><span class="stChip '+(m.kind==='rail'?'rail ':'')+(['dark','darkR'].includes(m.key)?'darkwood':'')+'">'+image+'</span>'+
    '<span class="dbName"><b '+(m.example?'':'translate="no"')+'>'+esc(row.name)+'</b><small>'+esc(m.code)+' · '+dec(row.pw*100)+' × '+dec(row.ph*100)+' см'+extra+'</small></span>'+
    '<strong>'+dec(row.count)+' дана</strong></div>'
  }).join('')
 }
 return {analyse,layout,count,lines}
})();

// Review edits are local until Apply. Last section always fills the remainder.
function reviewDesignBands({wall,materials,mat,model,reserve,apply}){
 let bands=wall.bands.map(b=>({...b}));
 const total=Math.round(wall.w*1000);
 const button=(id,label,ic='')=>'<button type="button" data-review="'+id+'" class="chip">'+(ic?icon(ic):'')+label+'</button>';
 dialog('Панельлерди дүзетиў',`
  <section id="dbReview">
   <div class="dbDrawing"><img alt="" src="${esc(wall.graphic.src)}"><div id="dbScale"></div></div>
   <div class="dbMeta"><b>${dec(wall.w)} × ${dec(wall.height||wall.h)} м</b><span>Шептен оңға қарай</span></div>
   <div id="dbInputs"></div>
   <div id="dbError" class="dbWarn" role="alert" hidden></div>
   <div class="dbMeta">${button('add','Бөлек қосыў','plus')}${button('reset','Қайтарыў','back')}</div>
   <div id="dbEstimate" aria-live="polite"></div>
  </section>`,btn('close','Бийкарлаў','','soft')+'<button type="button" id="dbApply" class="btn green">'+icon('check')+'Қолланыў</button>',true);
 modal.scrollTop=0;
 const host=$('#dbReview'),fields=$('#dbInputs'),error=$('#dbError'),done=$('#dbApply');
 const inputRows=()=>[...fields.querySelectorAll('.dbEditLine')];
 function compute(){
  const next=[];let available=total;
  for(const [i,row] of inputRows().entries()){
   const size=row.querySelector('input');
   const mm=size?Math.round(num(size.value)*10):available;
   if(!(mm>=20&&mm<=available))break;
   next.push({key:row.querySelector('select').value,w:mm/1000});available-=mm
  }
  const valid=next.length===bands.length&&available===0;
  done.disabled=!valid;error.hidden=valid;
  error.textContent=valid?'':'Ҳәр бөлек кеминде 2 см болыўы керек. Улыўма енди тексериң.';
  fields.querySelector('output').textContent=valid?dec(next.at(-1).w*100,1)+' см':'—';
  if(!valid){$('#dbEstimate').innerHTML='';return false}
  bands=next;
  const estimate=DesignBill.count(model(bands),reserve);
  $('#dbEstimate').innerHTML=DesignBill.lines(estimate,mat);
  $('#dbScale').innerHTML=bands.map((b,i)=>'<span style="width:'+100*b.w/wall.w+'%">'+(i+1)+'</span>').join('');
  done.disabled=!estimate.ok;return estimate.ok
 }
 function render(){
  fields.innerHTML=bands.map((b,i)=>{
   const choices=materials.map(m=>'<option value="'+esc(m.key)+'" '+(m.key===b.key?'selected':'')+'>'+esc(m.name)+' · '+esc(m.code)+'</option>').join('');
   return '<div class="dbEditLine"><b>'+(i+1)+'</b><label>Панель<select>'+choices+'</select></label>'+
     '<label>'+(i===bands.length-1?'Қалғаны<output></output>':'Ени, см<input inputmode="decimal" maxlength="9" value="'+dec(b.w*100,1)+'">')+'</label>'+
     '<button type="button" data-del="'+i+'" aria-label="Бөлекти өшириў" '+(bands.length<2?'disabled':'')+'>'+icon('x')+'</button></div>'
  }).join('');
  compute()
 }
 fields.oninput=compute;
 host.onclick=e=>{
  const button=e.target.closest('button');if(!button)return;
  const key=button.dataset.review;
  if(key==='reset')bands=wall.bands.map(b=>({...b}));
  else if(key==='add'){
   if(!compute())return;
   const width=Math.max(...bands.map(b=>b.w));
   if(width<.04||bands.length>=24){error.hidden=false;error.textContent='Бул бөлекти тағы бөлиў мүмкин емес.';return}
   const i=bands.findIndex(b=>b.w===width),half=Math.floor(width*500)/1000;
   bands.splice(i,1,{key:bands[i].key,w:half},{key:bands[i].key,w:width-half})
  }else if(button.dataset.del!==undefined&&bands.length>1){
   const i=+button.dataset.del;
   bands[i===bands.length-1?i-1:i+1].w+=bands[i].w;
   bands.splice(i,1)
  }else return;
  render()
 };
 done.onclick=()=>{if(compute()){closeDialog();apply(bands)}};
 render()
}
