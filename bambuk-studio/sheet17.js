// Attach the material estimate to the exported wall sketch. Quantities and
// amounts come from the same cut calculation that drives the editor.
function quoteSheet17(canvas,q,lang,art){
 const txt=(kk,uz,ru)=>lang==='ru'?ru:lang==='uz'?uz:kk;
 const W=1440,P=56,R=W-P,D=R-P,ink='#173a34',jade='#136352',slate='#4d6962',rule='#bacbc5',paper='#fdfdfa';
 const rows=q.lines||[],full=q.measured===q.totalWalls&&q.measured>0;
 const quoted=full&&q.complete&&Number.isFinite(q.total);
 const anyDemo=q.example||q.suggested,cm=txt('см','sm','см'),sqm=txt('м²','m²','м²'),sum=txt('сум','so‘m','сум');
 const num=(n,d=0)=>Number(n).toFixed(d).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'').replace(/\B(?=(\d{3})+(?!\d))/g,' ').replace('.',',');
 const area=n=>Number.isFinite(n)?num(n,2)+' '+sqm:'—';
 const band=74,top=132,end=top+band*Math.max(rows.length,1),h=end+201;
 const drawing=canvas.height*W/canvas.width,H=drawing+h;
 // Keep oversized, many-material sheets within mobile canvas limits.
 const scale=Math.min(canvas.width/W,Math.sqrt(15000000/(W*H)),7800/H);
 const c=buffer(Math.ceil(W*scale),Math.ceil(H*scale));c.scale(scale,scale);
 function fill(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function word(s,x,y,size,col,bold=false,align='left',width=D){
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;
  c.font=(bold?'700 ':'400 ')+size+'px Inter, Arial, sans-serif';
  c.fillText(String(s),x,y,width)
 }
 const right=(s,x,y,size,col,width,bold=false)=>word(s,x,y,size,col,bold,'right',width);
 fill(0,0,W+1,H+1,paper);c.drawImage(canvas,0,0,W,drawing);c.translate(0,drawing);
 fill(P,0,D,3,ink);
 word(txt('Панель сметасы','Panellar smetasi','Смета панелей'),P,42,31,ink,true,'left',410);
 if(anyDemo){
  const warning=q.suggested&&q.example?txt('Үлги өлшемлер ҳәм баҳалар','Namunaviy o‘lchamlar va narxlar','Пример размеров и цен'):
    q.suggested?txt('Үлги өлшемлер','Namunaviy o‘lchamlar','Пример размеров'):txt('Үлги баҳалар','Namunaviy narxlar','Пример цен');
  fill(P+421,20,422,43,'#faead5');word(warning,P+632,42,20,'#87481f',true,'center',398)
 }
 const scope=txt('Өлшеми бар дийўаллар','O‘lchamli devorlar','Стены с размерами');
 right(scope+'   '+q.measured+' / '+q.totalWalls,R,42,21,full?slate:'#9c461c',454,true);
 fill(P,78,D,54,'#e5eee9');
 word(txt('Материал','Material','Материал'),P+14,106,19,ink,true);
 const hdr=(s,x,w)=>right(s,x,106,19,ink,w,true);
 hdr(txt('Өлшем','O‘lcham','Размер')+', '+cm,550,162);
 hdr(txt('Майдан','Maydon','Площадь'),720,147);
 hdr(txt('Дана','Dona','Штук'),850,107);
 hdr(txt('Есаплаў','Hisoblash','Расчёт'),1142,270);
 hdr(txt('Сумма','Jami','Сумма')+', '+sum,R-15,205);
 if(!rows.length)word(txt('Өлшемлерди ҳәм панельлерди тексериң.','O‘lchamlar va panellarni tekshiring.','Проверьте размеры и выбор панелей.'),P+15,top+band/2,21,slate);
 rows.forEach((b,i)=>{
  const y=top+i*band,cy=y+band/2;
  if(i%2)fill(P,y,D,band,'#f3f6f2');
  const img=art?.get?.(b.key),x=P+15;
  if(img?.width&&img.height){
   const k=Math.min(img.width/40,img.height/50);
   c.drawImage(img,(img.width-k*40)/2,(img.height-k*50)/2,k*40,k*50,x,cy-25,40,50);
   c.strokeStyle=rule;c.lineWidth=1;c.strokeRect(x,cy-25,40,50)
  }else{
   fill(x,cy-25,40,50,'#e0eae4');
   word(String(i+1).padStart(2,'0'),x+20,cy,19,jade,true,'center')
  }
  word(b.name||'—',x+53,cy,21,ink,true,'left',247);
  right(b.pw>0&&b.ph>0?num(b.pw*100,1)+' × '+num(b.ph*100,1):'—',550,cy,20,slate,162);
  right(full?area(b.net):'—',720,cy,20,slate,147);
  right(full&&Number.isFinite(b.count)?num(b.count):'—',850,cy,24,ink,107,true);
  const perArea=b.unit==='area',rate=b.price>0?num(b.price):'—';
  const qty=full?perArea?area(b.purchased):num(b.count):'—';
  right(qty+' × '+rate,1142,cy,20,slate,270);
  right(full&&b.price>0&&Number.isFinite(b.amount)?num(b.amount):'—',R-15,cy,23,ink,205,true);
  fill(P,y+band-1,D,1,rule)
 });
 fill(P,end,D,94,ink);
 function stat(x,width,label,value,col='#fff'){
  word(label,x,end+25,18,'#d0e5db',false,'left',width);
  word(value,x,end+61,30,col,true,'left',width)
 }
 stat(P+20,280,txt('Таза майдан','Sof maydon','Чистая площадь'),full?area(q.net):'—');
 const pc=txt('Панель','Panel','Панели'),rl=txt('Рейка','Reyka','Рейки');
 stat(P+345,325,(q.rails?pc+' / '+rl:pc)+', '+txt('дана','dona','шт.'),full?num(q.panels)+(q.rails?' / '+num(q.rails):''):'—');
 fill(P+310,end+17,1,60,'#54766d');fill(P+710,end+17,1,60,'#54766d');
 const grand=anyDemo?txt('Үлги бойынша жәми','Namuna bo‘yicha jami','Итого по примеру'):txt('Жәми','Jami','Итого');
 right(grand,R-20,end+25,18,'#d0e5db',550);
 const due=!full?txt('Өлшемлерди киритиң','O‘lchamlarni kiriting','Укажите размеры'):txt('Баҳаларды киритиң','Narxlarni kiriting','Укажите цены');
 right(quoted?num(q.total)+' '+sum:due,R-20,end+61,quoted?33:24,'#f5d69a',550,true);
 const notes=[];
 if(full)notes.push(txt('Улыўма майдан','Umumiy maydon','Общая площадь')+' '+area(q.gross),
  txt('Шегерилген майдан','Chegirilgan maydon','Вычтено')+' '+area(q.openings));
 notes.push(txt('Қосымша қор','Zaxira','Запас')+' '+num(q.reserve||0,2)+'%');
 word(notes.join('     ·     '),P,end+123,19,slate,false,'left',D);
 word(txt('Монтаж, желим ҳәм профильлер баҳаға кирмейди.','Montaj, yelim va profillar narxga kiritilmagan.','Монтаж, клей и профили в стоимость не входят.'),P,end+155,19,slate,false,'left',D);
 return c.canvas
}
