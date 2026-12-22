// Perspective field sheet. Coordinates are in the original photo, not metres.
// Any photo-based rough dimensions carry an explicit warning on the sheet.
function traceDrawing(trace,slots,walls,opts={}){
 const lang=opts.lang,txt=(kk,uz,ru)=>lang==='ru'?ru:lang==='uz'?uz:kk;
 const ink='#173a34',jade='#136352',copper='#ad5b32',slate='#4d6962',rule='#bacbc5',paper='#fdfdfa';
 const ratio=(+opts.width||1280)/(+opts.height||720),W=1440,P=56,T=174;
 const ids=slots.filter(k=>trace.planes.some(p=>p.slot===k)),cols=Math.min(4,ids.length)||1,rows=Math.ceil(ids.length/cols);
 const pw=W-2*P,ph=Math.round(Math.max(470,Math.min(1140,pw/ratio)));
 const iw=Math.min(pw,ph*ratio),ih=iw/ratio,ox=(W-iw)/2,oy=T+(ph-ih)/2;
 const stock=[...new Map(ids.flatMap(k=>opts.design?.[slots.indexOf(k)]?.bands||[]).map(b=>[b.key,b])).values()];
 const colors=['#e6d7b4','#bccac5','#d4e7df','#f2ebd9','#ddc8bc','#e7d7d0','#cedbe7','#e6dec8'];
 const tones=new Map(stock.map((b,i)=>[b.key,colors[i%colors.length]]));
 const keyRows=Math.ceil(stock.length/4);
 const foot=T+ph+42,H=foot+rows*104+89+keyRows*65,s=1.5;
 const c=buffer(W*s,Math.ceil(H*s));c.scale(s,s);c.lineJoin='round';c.lineCap='round';
 const id=k=>String(slots.indexOf(k)+1).padStart(2,'0');
 const measured=k=>{const w=walls[slots.indexOf(k)];return !!((opts.dimensions===true||opts.dimensions?.[k]===true)&&w&&w.w>0&&w.h>0)};
 const complete=ids.length&&ids.every(measured),seams=opts.seams!==false&&ids.some(measured);
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const line=(x,y,u,v,col=rule,l=1)=>{c.strokeStyle=col;c.lineWidth=l;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()};
 function label(str,x,y,size,col=ink,bold=false,align='left',max=W){
  c.textAlign=align;c.textBaseline='middle';c.font=(bold?'700 ':'400 ')+size+'px Inter, Arial, sans-serif';
  c.fillStyle=col;c.fillText(str,x,y,max)
 }
 function mark(k,x,y,r=22){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=ink;c.fill();c.strokeStyle=paper;c.lineWidth=2;c.stroke();
  label(id(k),x,y+1,r*.91,'#fff',true,'center')
 }
 function path(pts){
  c.beginPath();for(const [x,y] of pts)c.lineTo(ox+x*iw,oy+y*ih);c.closePath()
 }
 function hatch(left,top,w,h){
  c.beginPath();for(let x=left-h;x<left+w;x+=18){c.moveTo(x,top+h);c.lineTo(x+h,top)}
  c.strokeStyle='#bfd6cc';c.lineWidth=.8;c.stroke()
 }
 box(0,0,W,H,paper);box(0,0,W,9,ink);
 for(let n=0;n<3;n++)box(P+n*10,42,7,40,n===1?'#bd8a46':ink);
 label('Bambuk Studio',P+44,63,26,ink,true);
 line(P+267,37,P+267,86);
 label(txt('Дийўаллар сызылмасы','Devorlar chizmasi','Схема стен'),P+300,61,36,ink,true);
 label(trace.calc?.suggested?txt('Шамалап алынған өлшемлер','Taxminiy o‘lchamlar','Приблизительные размеры'):txt('Фотодан сызылған','Surat asosida','По фотографии'),W-P,64,20,trace.calc?.suggested?copper:slate,true,'right',435);
 line(P,108,W-P,108,ink,1.7);
 function swatch(x,col,border,title){
  box(x,130,32,19,col);c.strokeStyle=border;c.lineWidth=1.8;c.strokeRect(x,130,32,19);
  label(title,x+46,140,19,ink)
 }
 swatch(P,'#d9ebe2',jade,txt('Панель қойылатуғын жер','Panel o‘rnatiladigan joy','Облицовка панелями'));
 swatch(P+341,paper,copper,txt('Фотодағы затлар','Suratdagi buyumlar','Объекты на фото'));
 if(seams){
  c.setLineDash([7,6]);line(P+630,140,P+671,140,jade,2);c.setLineDash([]);
  label(txt('Панель шеклери','Panel chegaralari','Стыки панелей'),P+683,140,19,ink)
 }
 label(txt('Масштабсыз','Masshtabsiz','Без масштаба'),W-P,140,19,slate,false,'right');
 // Technical grid is decorative and does not imply any measurement scale.
 box(P,T,pw,ph,'#f8faf8');
 for(let n=1;n*26<pw;n++)line(P+n*26,T,P+n*26,T+ph,n%5?'#e6ede9':'#d7e4de',.8);
 for(let n=1;n*26<ph;n++)line(P,T+n*26,W-P,T+n*26,n%5?'#e6ede9':'#d7e4de',.8);
 c.lineWidth=1;c.strokeStyle=rule;c.strokeRect(P,T,pw,ph);
 for(const [x,y] of [[P,T],[W-P,T],[W-P,T+ph],[P,T+ph]]){
  line(x-8,y,x+8,y,slate);line(x,y-8,x,y+8,slate)
 }
 // For u=constant the inverse homography gives a line A'x+B'y+C'=0.
 // Clip on each side to fill the visible part of a finish band, even
 // if the camera cropped one or more corners of the physical wall.
 function splits(p){
  const k=slots.indexOf(p.slot),w=walls[k],face=opts.design?.[k];
  const [A,B,C,D,E,F,G,J,K]=projective(traceProjection(p.points));
  const [mx,my]=p.points[0],sgn=Math.sign(G*mx+J*my+K)||1;
  const eq=u=>[(A-u*G)*sgn,(B-u*J)*sgn,(C-u*K)*sgn];
  function trim(poly,t,d){
   const [a,b,c]=eq(t),side=([x,y])=>d*(a*x+b*y+c),out=[];
   for(let i=0;i<poly.length;i++){
    const q=poly[i],r=poly[(i+1)%poly.length],v=side(q),z=side(r);
    if(v>=0)out.push(q);
    if((v>=0)!==(z>=0))out.push([q[0]+(r[0]-q[0])*v/(v-z),q[1]+(r[1]-q[1])*v/(v-z)])
   }
   return out
  }
  const div=(u,dotted)=>{
   const [a,b,d]=eq(u);
   if(!Number.isFinite(a+b+d)||Math.max(Math.abs(a),Math.abs(b))<1e-15)return;
   c.setLineDash(dotted?[9,6]:[]);
   if(Math.abs(a)>=Math.abs(b))line(ox-d/a*iw,oy,ox-(b+d)/a*iw,oy+ih,jade,dotted?1.75:2.6);
   else line(ox,oy-d/b*ih,ox+iw,oy-(a+d)/b*ih,jade,dotted?1.75:2.6);
   c.setLineDash([])
  };
  const bands=face?.bands?.length?face.bands:[{w:1,pw:1.22}];
  let start=0;
  for(const b of bands){
   const end=Math.min(1,start+b.w/(face?.w||1));
   const color=tones.get(b.key);
   if(color){
    const poly=trim(trim([[0,0],[1,0],[1,1],[0,1]],start,1),end,-1);
    if(poly.length){path(poly);c.fillStyle=color;c.fill()}
   }
   if(measured(p.slot)){
    const step=(b.pw||1.22)/w.w;
    for(let j=1;j<=240&&start+j*step<end-1e-5;j++)div(start+j*step,true);
    const vertical=(b.ph||3)/w.h;
    if(vertical<1){
     const strip=trim(trim([[0,0],[1,0],[1,1],[0,1]],start,1),end,-1);
     if(strip.length){
      c.save();path(strip);c.clip();c.setLineDash([9,6]);
      for(let j=1;j*vertical<1-1e-5&&j<=120;j++){
       const v=1-j*vertical,a=D-v*G,b=E-v*J,d=F-v*K;
       if(Math.abs(b)>Math.abs(a))line(ox,oy-d/b*ih,ox+iw,oy-(a+d)/b*ih,jade,1.75);
       else if(Math.abs(a)>1e-12)line(ox-d/a*iw,oy,ox-(b+d)/a*iw,oy+ih,jade,1.75)
      }
      c.restore()
     }
    }
   }
   if(start>0)div(start,false);
   start=end
  }
 }
 const cuts=trace.holes||[];
 const bounds=cuts.map(p=>{
  const x=p.map(v=>v[0]),y=p.map(v=>v[1]);
  return [Math.min(...x),Math.max(...x),Math.min(...y),Math.max(...y)]
 });
 const covered=(x,y)=>bounds.some(([x0,x1,y0,y1],i)=>x>=x0&&x<=x1&&y>=y0&&y<=y1&&inside(cuts[i],x,y));
 for(const p of trace.planes){
  if(!ids.includes(p.slot))continue;
  c.save();path(p.points);c.clip();
  box(ox,oy,iw,ih,slots.indexOf(p.slot)%2?'#e6f0e9':'#dbece4');hatch(ox,oy,iw,ih);
  splits(p);
  for(const cut of cuts){path(cut);c.fillStyle=paper;c.fill()}
  for(const cut of cuts){path(cut);c.lineWidth=1.7;c.strokeStyle=copper;c.stroke()}
  c.restore()
 }
 for(const p of trace.planes)if(ids.includes(p.slot)){
  path(p.points);c.strokeStyle=ink;c.lineWidth=2.7;c.stroke()
 }
 // Pick the label location within the visible area, clear of cut-outs.
 const hits=[];
 function inside(poly,x,y){
  let yes=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const [u,v]=poly[i],[a,b]=poly[j];
   if((v>y)!==(b>y)&&x<(a-u)*(y-v)/(b-v)+u)yes=!yes
  }
  return yes
 }
 for(const {points,slot} of trace.planes){
  if(!ids.includes(slot))continue;
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
  const x0=Math.min(...xs),y0=Math.min(...ys),dx=Math.max(...xs)-x0,dy=Math.max(...ys)-y0;
  let best=null,cost=Infinity;
  for(let row=1;row<16;row++)for(let col=1;col<16;col++){
   const x=x0+dx*col/16,y=y0+dy*row/16,u=ox+x*iw,v=oy+y*ih;
   const score=(row-5)**2+(col-8)**2;
   if(score>=cost||!inside(points,x,y)||covered(x,y)||hits.some(([a,b])=>(a-u)**2+(b-v)**2<2601))continue;
   let penalty=0;
   for(let i=0;i<8;i++){
    const a=x+Math.cos(i*Math.PI/4)*25/iw,b=y+Math.sin(i*Math.PI/4)*25/ih;
    if(!inside(points,a,b)||covered(a,b))penalty+=90
   }
   if(score+penalty<cost){best=[u,v];cost=score+penalty}
  }
  if(best){hits.push(best);mark(slot,...best,cost>85?16:23)}
 }
 const unit=lang==='uz'?'m':'м',dim=m=>(+m).toFixed(3).replace(/0$/,'').replace('.',',')+' '+unit;
 line(P,foot-12,W-P,foot-12,ink,1.5);
 ids.forEach((k,i)=>{
  const x=P+i%cols*pw/cols,y=foot+Math.floor(i/cols)*104,width=pw/cols;
  const wall=walls[slots.indexOf(k)],number=slots.indexOf(k)+1;
  if(i%cols)line(x,y+6,x,y+86);
  mark(k,x+34,y+44,21);
  label(number+txt('-дийўал','-devor','-я стена')+'    /    '+txt('Ени × бийиклиги','Eni × balandligi','Ширина × высота'),x+70,y+24,17,slate,false,'left',width-83);
  const dims=measured(k)?dim(wall.w)+' × '+dim(wall.h):'_____ '+unit+'  ×  _____ '+unit;
  label(dims,x+70,y+61,24,ink,true,'left',width-83)
 });
 if(stock.length)line(P,foot+rows*104-8,W-P,foot+rows*104-8);
 stock.forEach((b,i)=>{
  const ww=pw/4,x=P+i%4*ww,y=foot+rows*104+Math.floor(i/4)*65;
  const img=opts.art?.get?.(b.key);
  box(x+5,y+5,50,43,tones.get(b.key));
  c.lineWidth=1;c.strokeStyle=rule;c.strokeRect(x+5,y+5,50,43);
  if(img?.width)c.drawImage(img,Math.round(img.width*.04),Math.round(img.height*.25),Math.round(img.width*.92),Math.round(img.height*.36),x+26,y+5,45,43);
  label(String(b.name||''),x+82,y+26,19,ink,true,'left',ww-96)
 });
 line(P,H-83,W-P,H-83);
 label(trace.calc?.suggested?txt('Тек фотода көринген бөлеклер. Панель сатып алыўдан алдын өлшемлерди орнында тексериң.','Faqat suratda ko‘ringan qismlar. Xariddan oldin joyida o‘lchang.','Только видимые на фото участки. Перед покупкой сделайте замеры на месте.'):complete?txt('Ақ орынлар фотодағы затларды көрсетеди. Кесиўден алдын өлшемлерди орнында тексериң.','Oq joylar suratdagi buyumlarni bildiradi. Kesishdan oldin o‘lchamlarni joyida tekshiring.','Белым отмечены объекты на фото. Перед раскроем проверьте размеры на месте.'):
  txt('Фотодан анық өлшем алынбайды. Ҳәр дийўалдың енин ҳәм бийиклигин орнында өлшең.','Suratdan aniq o‘lcham olinmaydi. Har bir devorning eni va balandligini joyida o‘lchang.','По фото нельзя определить точные размеры. Измерьте ширину и высоту каждой стены на месте.'),P,H-43,20,ink,false,'left',pw-100);
 label('A–01',W-P,H-43,20,jade,true,'right');
 return c.canvas
}
