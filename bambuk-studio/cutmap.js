// Stock stays upright. Match estimate()'s best-fit decreasing rule, but keep
// the destination of each piece so shared sheets can be drawn and printed.
function cutSheetLayouts(line){
 if(!line.blanks?.length)return null;
 const height=Math.round(line.ph*1000);
 const bins=new Map(),done=[];
 function place(sheet,blank,n){
  sheet.cuts.push({...blank,count:n,bottom:height-sheet.free});
  sheet.free-=n*blank.length;
  if(!sheet.free)done.push(sheet);
  else{
   if(!bins.has(sheet.free))bins.set(sheet.free,[]);
   bins.get(sheet.free).push(sheet)
  }
 }
 for(const b of [...line.blanks].sort((a,b)=>b.length-a.length)){
  if(b.length<=0||b.length>height||b.width<=0||b.width>Math.round(line.pw*1000))return null;
  let left=b.count;
  while(left){
   let free=height;
   for(const space of bins.keys())if(space>=b.length&&space<free)free=space;
   const fit=Math.floor(free/b.length);
   if(free===height&&left>=fit){
    // Even a very tall wall needs only one record for its full sheets.
    const count=Math.floor(left/fit);
    place({free,count,cuts:[]},b,fit);
    left-=count*fit
   }else{
    const stack=bins.get(free);
    const sheet=stack?stack.pop():{free,count:1,cuts:[]};
    if(stack&&!stack.length)bins.delete(free);
    if(sheet.count>1){
     if(!bins.has(free))bins.set(free,[]);
     bins.get(free).push({...sheet,count:sheet.count-1,cuts:sheet.cuts.slice()});
     sheet.count=1
    }
    const n=Math.min(fit,left);place(sheet,b,n);left-=n
   }
  }
 }
 for(const stack of bins.values())for(const sheet of stack)done.push(sheet);
 if(done.reduce((sum,s)=>sum+s.count,0)!==line.base)return null;
 done.sort((a,b)=>a.cuts[0].wall-b.cuts[0].wall||a.cuts[0].row-b.cuts[0].row);
 // Combine consecutive identical cuts only when they really are interchangeable.
 const grouped=[];
 for(const sheet of done){
  const prev=grouped.at(-1),a=prev?.cuts[0],b=sheet.cuts[0];
  if(prev?.cuts.length===1&&sheet.cuts.length===1&&a.wall===b.wall&&a.band===b.band&&
    b.row===prev.lastRow+1&&a.length===b.length&&a.width===b.width&&a.count===b.count&&
    sheet.count===prev.perRow&&JSON.stringify(a.openings)===JSON.stringify(b.openings)){
   prev.lastRow=b.row;prev.count+=sheet.count
  }else grouped.push({...sheet,perRow:sheet.count,lastRow:b.row})
 }
 return grouped
}

const studioCutMap=(()=>{
 const mm=n=>Math.round(n*1000);
 const size=(w,h)=>dec(w)+' × '+dec(h);
 const percent=(n,d)=>(n*100/d).toFixed(5)+'%';
 const thumbnails=new WeakMap();
 function texture(line,api){
  const img=api.images?.get(line.key),fallback=api.swatches?.get(line.key);
  if(typeof img==='string')return img;
  if(img?.width&&img?.height){
   if(thumbnails.has(img))return thumbnails.get(img);
   // Reuse a reduced copy for repeated sheets, especially uploaded panel photos.
   try{
    const scale=Math.min(1,800/Math.max(img.width,img.height));
    const ctx=buffer(Math.max(1,Math.round(img.width*scale)),Math.max(1,Math.round(img.height*scale)));
    ctx.drawImage(img,0,0,ctx.canvas.width,ctx.canvas.height);
    const src=ctx.canvas.toDataURL('image/jpeg',.92);
    thumbnails.set(img,src);return src
   }catch{}
  }
  return img?.currentSrc||img?.src||fallback
 }
 function diagram(sheet,line,room,src){
  const W=mm(line.pw),H=mm(line.ph);
  const ratio=Math.max(line.kind==='rail'?.22:.28,Math.min(W/H,1.8));
  const parts=[],labels=[],notes=[];
  const code=b=>room+'.'+(b.wall+1)+'-'+b.row;
  function mask(x,y,w,h,cls=''){
   if(w<=0||h<=0)return;
   parts.push('<i class="cm-off '+cls+'" style="left:'+percent(x,W)+';bottom:'+percent(y,H)+';width:'+percent(w,W)+';height:'+percent(h,H)+'"></i>')
  }
  mask(0,H-sheet.free,W,sheet.free);
  const multi=sheet.cuts.length>1;
  for(const b of sheet.cuts){
   const length=b.length*b.count,tag=code(b),hole=b.openings.length>0;
   const range=!multi&&sheet.lastRow>b.row?'–'+sheet.lastRow:'';
   mask(b.width,b.bottom,W-b.width,length);
   if(b.bottom)parts.push('<i class="cm-seam" style="bottom:'+percent(b.bottom,H)+'"></i>');
   if(b.count>1)parts.push('<i class="cm-repeat" style="bottom:'+percent(b.bottom,H)+';height:'+percent(length,H)+';background-size:100% '+percent(1,b.count)+'"></i>');
   for(const o of b.openings)mask(o.x,b.bottom+o.y,o.w,o.h,'cm-hole');
   if(!multi||length/H>=.17){
    const y=multi?b.bottom+length/2:Math.max(.14*H,length/2);
    labels.push('<b class="cm-code" style="bottom:'+percent(y,H)+'">'+tag+(hole?' *':'')+'</b>')
   }
   notes.push('<span class="cm-measure">'+(multi||range?'<b>'+tag+range+'</b>':'')+
    '<span>'+size(b.width,b.length)+(hole?' *':'')+(b.count>1?' ×'+dec(b.count):'')+'</span></span>')
  }
  return '<figure class="cm-sheet"><div class="cm-board cm-'+line.kind+'" style="--cmRatio:'+ratio+'">'+
   (src?'<img class="cm-photo" src="'+esc(src)+'" alt="'+esc(line.name)+'">':'<span class="cm-missing">Фото жоқ</span>')+
   (line.kind==='rail'?'<i class="cm-ribs"></i>':'')+parts.join('')+labels.join('')+
   '</div><figcaption><strong>×'+dec(sheet.count)+'</strong>'+notes.join('')+'</figcaption></figure>'
 }
 function cutList(t,api){
  const rooms=api.rooms?.length?api.rooms:[{bill:t,name:''}];
  const sections=rooms.map(({name,bill},i)=>{
   const groups=(bill?.lines||[]).filter(l=>l.kind==='panel'||l.kind==='rail').map(l=>{
    const sheets=cutSheetLayouts(l),src=texture(l,api);
    const waste=Math.max(0,l.base*mm(l.pw)*mm(l.ph)-Math.round(l.net*1e6))/1e6;
    const offcut=dec(waste,6)+' м²';
    const stock='<span>'+size(mm(l.pw),mm(l.ph))+' мм</span>';
    const title='<div class="cm-title"><strong'+(String(l.key).startsWith('p:')?' translate="no"':'')+'>'+esc(l.name)+'</strong> — <b>'+dec(l.base)+' <span>'+(l.kind==='rail'?'рейка':'лист')+'</span></b>'+
     '<span class="cm-rem"> · <span>қалдық</span> <span>'+offcut+'</span></span></div>';
    const reserve=l.spare?' · <span>Запас</span> +'+dec(l.spare):'';
    const list=sheets?'<div class="cm-grid">'+sheets.map(sheet=>diagram(sheet,l,i+1,src)).join('')+'</div>':
     '<div class="cm-short">'+sampleLine(l,src)+(bill.cuts||[]).filter(c=>c.key===l.key).map(c=>
      '<div><span>'+(c.wall+1)+'-дийўал, '+(c.band+1)+'-бөлек</span> · '+size(mm(c.width),mm(c.length))+(c.notched?' *':'')+' ×'+dec(c.count)+'</div>').join('')+'</div>';
    return '<section class="cm-material">'+title+'<div class="cm-stock">'+stock+reserve+'</div>'+list+'</section>'
   }).join('');
   if(!groups)return '';
   const index=(i+1)+'-бөлме';
   const heading=rooms.length>1||name&&name!==index?'<h4><span>'+index+'</span>'+(name&&name!==index?' · <span translate="no">'+esc(name)+'</span>':'')+'</h4>':'';
   return heading+groups
  }).join('');
  if(!sections)return '<p class="sb-caption">Кесилетуғын бөлеклер жоқ.</p>';
  return '<div class="cm-map"><p class="cm-intro">«1.2-3» — 1-бөлме, 2-дийўал, 3-қатар. Кесиў өлшемлери миллиметрде берилген.</p>'+
   '<div class="cm-key"><span><i class="cm-off"></i>Қалдық</span><span><i class="cm-off cm-hole"></i>Есик ямаса терезе *</span></div>'+
   sections+'<p class="sb-caption">Кесиў өлшемлери запассыз берилген. * белгиси бар бөлекте есик ямаса терезе орны кесиледи. Дана санын қол менен өзгертиў кесиў картасын өзгертпейди.</p></div>'
 }
 function sampleLine(l,src){
  return src?'<img src="'+esc(src)+'" width="60" alt="'+esc(l.name)+'">':''
 }
 return cutList
})();
