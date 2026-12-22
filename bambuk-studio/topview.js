// Plan in metres. Each wall is read left to right as seen from inside the room.
function studioPlan(canvas,walls,active,room={},images){
 const W=1536,H=900,c=canvas.getContext('2d'),pi=Math.PI,TAU=2*pi;
 canvas.width=W;canvas.height=H;
 const bound=(x,a,b)=>Math.min(b,Math.max(a,x)),num=(v,f=0)=>Number.isFinite(+v)?+v:f;
 const size=w=>bound(num(w?.w,4)||4,.2,1000);
 const X=size(walls[0]),Y=size(walls[1]),S=Math.min((W-248)/X,(H-242)/Y);
 const A=X*S,B=Y*S,L=(W-A)/2,T=(H-B)/2,wallT=bound(.15*S,19,29);
 const ink='#173f30',accent='#ef7130',points=[],night=!!room.night;
 let seed=673;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 canvas.freeTransform={L,T,S};
 const {rect,line,oval,glow,grad,shadow,clear,furnish}=planPainter18(c,night,random);
 function orient(i){
  c.save();c.translate(i===1||i===2?L+A:L,i>=2?T+B:T);c.rotate(i*pi/2)
 }
 function placements(wall,side,span){
  if(typeof dressSide==='function'&&typeof capRoom==='function')return dressSide(wall,side,span);
  const result=[],occupied=(wall.openings||[]).map(o=>[num(o.x)-.06,num(o.x)+num(o.w)+.06]),w=size(wall);
  for(const item of [side.item,...(side.tree&&side.item!=='olive'?['olive']:[])]){
   if(!widths[item])continue;
   let a=.12,best;
   for(const [start,end] of [...occupied,[w-.12,w]].sort((a,b)=>a[0]-b[0])){
    const width=Math.min(start-a,widths[item]);
    if(width>=widths[item]*.46){
     const x=bound(side.position===0?.32:side.position===2?w-width-.32:(w-width)/2,a,start-width);
     const score=width/widths[item]-Math.abs((x+width/2)/w-.5)*.15;
     if(!best||best.score<score)best={x,w:width,item,score}
    }
    a=Math.max(a,end)
   }
   if(best){result.push(best);occupied.push([best.x-.1,best.x+best.w+.1])}
  }
  return result
 }
 function dimensions(x,y,w,label,id,vertical=false){
  const color=id===active?accent:ink;
  c.save();c.translate(x,y);if(vertical)c.rotate(-pi/2);
  c.font='600 29px Inter, Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';
  const half=label?c.measureText(label).width*.5+16:0;
  const center=0,extra=half?half+19:0;
  if(w>=half*2+115){
   for(const j of [-1,1]){
    line(j*w*.5,-9,j*w*.5,9,'#869388',1.8);
    line(j*w*.5,0,j*(42+extra),0,'#b6c1b8',1.8)
   }
  }
  if(label){c.fillStyle=ink;c.fillText(label,center+43,1)}
  const px=center-extra;
  shadow(7,.23,3);oval(px,0,34,34,'white');clear();oval(px,0,30,30,color);
  c.translate(px,0);if(vertical)c.rotate(pi/2);
  c.fillStyle='white';c.font='bold 32px Inter, Arial, sans-serif';c.fillText(id+1,0,1);
  c.restore();points[id]={x:x+(vertical?0:px),y:y-(vertical?px:0)}
 }
 const widths={sofa:2.62,bed:3.12,media:3,desk:2.54,olive:.94,chair:1.43,hall:1.79,shelves:.97};
 const depths={sofa:1.1,bed:2.23,media:.4,desk:1.35,olive:.88,chair:1,hall:.36,shelves:.36};
 const holes=walls.map((side,i)=>(side.openings||[]).filter(o=>num(o.w)>0&&num(o.x)>=0&&num(o.x)<(i%2?Y:X)));
 const palette=[['#ceb495','#c09c73','#c09f7e','#d1b893'],['#aaa9a2','#c4c2b9','#b7b5af','#b3b2a8'],['#e0cbb0','#eddcc8','#ede0ce','#e5d7c4'],['#533b2c','#73533c','#684730','#805c3e']][room.floor]||['#cba681','#c19f78','#d3b392','#bda182'];
 rect(0,0,W,H,'#efeee9');
 c.fillStyle='#405b470f';for(let i=0;i<W;i+=28)for(let j=0;j<H;j+=28)c.fillRect(i,j,2,2);
 shadow(32,.25,14);rect(L-wallT,T-wallT,A+wallT*2,B+wallT*2,'#2d3932',4);clear();
 c.save();c.beginPath();c.rect(L,T,A,B);c.clip();
 const boardW=Math.max(.18*S,9),boardL=Math.max(1.45*S,72);
 for(let i=0;i*boardW<A;i++){
  const x=L+i*boardW;
  for(let y=T-(i*.381966%1)*boardL;y<T+B;y+=boardL){
   rect(x,y,boardW-.55,boardL-.55,palette[(random()*4)|0]);
   for(let j=0;j<10;j++){
    const k=x+boardW*random();line(k,y,k+random()*1.2-.6,y+boardL,j%2?'#3125150f':'#fff1d719',.7)
   }
   line(x,y,x,y+boardL,'#fff7ec50',.9)
  }
 }
 if(room.rug){
  const w=Math.min(A*.76,S*3.8),h=Math.min(B*.79,S*3);
  if(typeof drawRug==='function')drawRug(c,L+(A-w)/2,T+(B-h)/2,w,h);
  else{
   shadow(8,.35,2);rect(L+(A-w)/2,T+(B-h)/2,w,h,'#eae0cf',9);clear();
   c.lineWidth=3;c.strokeStyle='#cabcaa';c.strokeRect(L+(A-w)/2+7,T+(B-h)/2+7,w-14,h-14)
  }
 }
 for(let i=0;i<4;i++){
  orient(i);const w=i%2?B:A,d=i%2?A:B;
  rect(0,0,w,Math.min(S*.55,d*.25),grad(0,0,0,Math.min(S*.55,d*.25),'#21140865','#21140816','#21140800'));
  for(const o of holes[i]){
   if(o.kind!=='window')continue;
   const x=o.x*S,b=o.w*S,h=Math.min(.69*d,S*2.8);
   c.save();c.transform(1,0,.37,1,x,0);
   for(let j=0;j<2;j++)rect(j*b*.519,0,b*.475,h,grad(0,0,0,h,'#fff9d6b0','#fff7d545','#ffffff15'));
   c.restore();glow(x+b/2,0,b*1.7,h,'#fff3be72')
  }
  c.restore()
 }
 if(night)rect(L,T,A,B,'#180b2552');
 if(!Array.isArray(room.free))for(let i=0;i<4;i++){
  orient(i);
  const other=i%2?X:Y,side=room.sides?.[i]||{item:'none',position:1};
  const units=placements(walls[i],side,other);
  for(const p of units){
   if(!widths[p.item])continue;
   const scale=p.w/widths[p.item],z=Math.min(scale,other*.63/depths[p.item]);
   c.save();c.translate(p.x*S,.036*S);c.scale(scale*S,z*S);furnish(p.item);c.restore()
  }
  c.restore()
 }
 c.restore();
 for(let i=0;i<4;i++){
  orient(i);
  const w=i%2?B:A,d=i%2?A:B;
  const color=i===active?accent:'#2c3931';
  rect(-wallT,-wallT,w+2*wallT,wallT,color);
  let x=0;
  const segments=walls[i].bands?.length?walls[i].bands:[{w:w/S,color:'#bc9a71'}];
  for(const [j,band] of segments.entries()){
   const b=j===segments.length-1?w-x:bound(num(band.w,1)*S,0,w-x);
   if(b<.1)continue;
   const y=-wallT+3,t=wallT-6;
   rect(x,y,b,t,band.color||'#c19c73');
   const tx=images?.get?.(band.key);
   if(tx?.width&&tx?.height)try{c.drawImage(tx,0,Math.floor(tx.height*.33),tx.width,Math.max(1,Math.floor(tx.height*.22)),x,y,b,t)}catch{}
   const rail=band.kind==='rail'||band.style===1;
   const pitch=rail?Math.max(4,S*.038):Math.max(6,S*(num(band.pw,1.22)||1.22));
   for(let k=pitch;k<b;k+=pitch)rect(x+k,y,rail?1.6:1.9,t,rail?'#1e130d88':'#1e130d66');
   rect(x,y,b,t,grad(0,y,0,y+t,'#fffdfa32','#ffefdb00','#1d130f30'));
   if(j)rect(x-1.55,y,3.1,t,'#271d17');
   x+=b
  }
  for(const o of holes[i]){
   const left=num(o.x)*S,b=Math.min(w-left,num(o.w)*S);
   if(b<1)continue;
   rect(left,-wallT,b,wallT,'#faf7ef');
   if(o.kind==='door'){
    c.save();
    if(o.handle==='left'){c.translate(2*left+b,0);c.scale(-1,1)}
    const depth=Math.min(b,d*.83);
    rect(left,-2,4,depth+2,'#5b4935');
    line(left+4,0,left+4,depth,'#d9b686',2);
    c.save();c.scale(b,depth);c.beginPath();c.moveTo(left/b,0);c.arc(left/b,0,1,0,pi*.5);c.closePath();c.fillStyle='#fffcf331';c.fill();c.restore();
    c.save();c.setLineDash([6,5]);c.beginPath();c.ellipse(left,0,b,depth,0,0,pi*.5);c.strokeStyle='#5b4935';c.lineWidth=1.8;c.stroke();c.restore();c.restore()
   }else{
    rect(left,-wallT+4,b,wallT-8,'#c9e5ef');line(left,-wallT*.5,left+b,-wallT*.5,'#5e8794',2);
    const panes=o.variant==='single'?1:o.variant==='triple'?3:2;
    for(let j=1;j<panes;j++)line(left+b*j/panes,-wallT,left+b*j/panes,0,o.finish==='black'?'#303639':'#f7fbfc',4)
   }
   for(const a of [left,left+b])line(a,-wallT,a,0,'#423828',2.4)
  }
  if(active===i)rect(-wallT,-wallT-1,w+wallT*2,5,accent);
  c.restore()
 }
 if(Array.isArray(room.free))drawFreePlan18(c,room,L,T,S);
 const fmt=v=>String(+v.toFixed(3)).replace('.',',')+' м';
 const offset=wallT+49;
 dimensions(L+A/2,T-offset,A,fmt(X),0);
 dimensions(L+A+offset,T+B/2,B,'',1,true);
 dimensions(L+A/2,T+B+offset,A,'',2);
 dimensions(L-offset,T+B/2,B,fmt(Y),3,true);
 return points
}

// Reuse the same overhead silhouettes on rectangular and shaped floor plans.
function planPainter18(c,night,random){
 const TAU=Math.PI*2;
 function rect(x,y,w,h,color,r=0){
  c.fillStyle=color;
  if(r>0&&c.roundRect){c.beginPath();c.roundRect(x,y,w,h,Math.min(r,w*.5,h*.5));c.fill()}
  else c.fillRect(x,y,w,h)
 }
 function line(x,y,q,t,col,width){
  c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(q,t);c.stroke()
 }
 function oval(x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill()
 }
 function glow(x,y,w,h,col){
  if(w<=0||h<=0)return;
  c.save();c.translate(x,y);c.scale(w,h);
  const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,'transparent');
  rect(-1,-1,2,2,g);c.restore()
 }
 function grad(x,y,xx,yy,...colors){
  const g=c.createLinearGradient(x,y,xx,yy);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 function shadow(blur,alpha=.3,shift=0){
  c.shadowColor='rgba(38,25,13,'+alpha+')';c.shadowBlur=blur;c.shadowOffsetY=shift
 }
 const clear=()=>{c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0};
 function rounded(x,y,w,h,r,colors){
  rect(x,y,w,h,grad(x,y,x,y+h,...colors),r);
  if(c.roundRect&&Math.min(w,h)>.035){
   c.beginPath();c.roundRect(x+.009,y+.009,w-.018,h-.018,Math.min(r,.45*Math.min(w,h)));c.lineWidth=.005;c.strokeStyle='#583f2a32';c.stroke()
  }
 }
 const cloth=['#c2ac94','#fff5e3','#eee2cf','#e7dbc7','#b79e83'];
 const pillow=(x,y,w,h,a=0,fabric=cloth)=>{
  c.save();c.translate(x,y);c.rotate(a);
  shadow(6,.35,3);rounded(-w/2,-h/2,w,h,.068,fabric);clear();
  glow(-.1*w,-.04*h,w*.5,h*.47,'#fff9e931');c.restore()
 };
 function lamp(x,y){
  glow(x,y,.53,.53,night?'#ffd479ea':'#ffd78770');
  shadow(6,.32,3);oval(x,y,.145,.145,'#aa8246');clear();
  oval(x,y,.138,.138,'#fff6d9');oval(x,y,.10,.10,'#f7e5c1');oval(x,y,.087,.087,'#fff9e3');oval(x,y,.025,.025,'#b09762')
 }
 function plant(x,y,k){
  c.save();c.translate(x,y);c.scale(k,k);
  shadow(11,.35,7);oval(0,0,.224,.224,'#e1d7bb');clear();
  oval(0,0,.18,.18,'#463126');
  for(let j=0;j<35;j++){
   c.save();c.rotate(2.399*j);const h=(.3+.16*random())*(1-.014*j);
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.085,-h*.29,-.074,-h*.74,.008,-h);
   c.bezierCurveTo(.11,-h*.6,.054,-h*.29,0,0);
   c.fillStyle=grad(0,0,0,-h,'#10291e','#315334',['#829454','#6e8f42','#94a75e'][j%3]);c.fill();
   line(0,0,.008,-h*.89,'#e1db9265',.006);c.restore()
  }
  c.restore()
 }
 function table(w,d){
  shadow(11,.38,4);
  rounded(0,0,w,d,.035,['#9d7853','#926647','#69462e']);clear();
  for(let k=0;k<18;k++){
   const y=d*random();line(.02,y,w-.02,y+.005,k%2?'#ffead21d':'#38190825',.003+random()*.006)
  }
 }
 function books(x,y){
  c.save();c.translate(x,y);c.rotate(-.09);
  rect(-.147,-.101,.294,.202,'#5a4436',.007);rect(-.131,-.097,.251,.18,'#f5ead7',.004);
  rect(-.117,-.09,.025,.17,'#bc9665');line(-.062,-.025,.056,-.025,'#564737',.009);
  line(-.062,.012,.02,.012,'#958878',.006);c.restore()
 }
 function sofa(){
  shadow(12,.47,6);rounded(0,.02,2.62,.96,.11,['#efe1c9','#a59076']);clear();
  for(let i=0;i<3;i++)rounded(.177+i*.758,.219,.748,.71,.066,cloth);
  for(let i=0;i<2;i++){
   rounded(.025+i*2.433,.113,.153,.823,.062,cloth);
   pillow(.763+1.094*i,.2,1.09,.253,(i?-.02:.02))
  }
  pillow(.41,.33,.36,.22,.52,['#694330','#cb7d52','#a75932','#834730']);
  pillow(.7,.352,.37,.21,.17);
  pillow(2.197,.33,.407,.246,-.48,['#484c35','#a1a585','#798264','#494e39']);
  c.save();c.translate(1.87,.64);c.rotate(.12);
  rect(-.235,-.25,.47,.711,'#ad9f8a',.03);
  for(let k=0;k<14;k++)line(-.215+k*.033,-.23,-.215+k*.033,.474,'#f4e7cd87',.008);c.restore()
 }
 function bed(){
  for(const x of [.014,2.59]){
   c.save();c.translate(x,.045);table(.52,.45);lamp(.26,.22);c.restore()
  }
  shadow(15,.41,8);rounded(.58,0,1.96,2.23,.066,['#b6a58e','#a89681','#685646']);clear();
  rounded(.55,.012,2.02,.118,.04,cloth);
  rounded(.625,.157,1.87,2.01,.094,['#faf3e5','#f2ebde','#d8d0c0']);
  for(const x of [.04,1.04])pillow(1.014+x,.4,.83,.448,x<1?.038:-.035);
  pillow(1.21,.651,.63,.33,.048,['#7c624b','#d7bf97','#ad8d6f']);
  pillow(1.91,.651,.63,.33,-.033,['#695c4d','#bbb29f','#807766']);
  rounded(.564,.82,1.992,1.388,.064,['#c6baa7','#fffbf5','#eee7db','#f9f4e9','#d5caba']);
  rounded(.567,.783,1.986,.169,.032,['#e1dacd','#fff6e4','#e9e0d0','#c7bba7']);
  rect(.56,1.584,2,.454,grad(0,1.584,0,2.04,'#445644','#70836c','#96a893','#718774','#5c735f'),.02);
  for(let y=1.615;y<2.037;y+=.036)line(.55,y,2.568,y,'#f9f7d94f',.007)
 }
 function furnish(type){
  if(type==='bed')bed();
  else if(type==='sofa')sofa();
  else if(type==='chair'){
   c.save();c.translate(.86,.52);c.rotate(.18);shadow(14,.43,6);rounded(-.428,-.39,.854,.83,.22,cloth);clear();
   rounded(-.327,-.24,.654,.612,.13,cloth);pillow(.012,-.223,.602,.256,-.04,['#985f39','#cd8556','#ad6647']);c.restore();
   shadow(8,.3,3);oval(.209,.596,.205,.205,'#815737');clear();books(.22,.59);lamp(1.247,.188)
  }else if(type==='olive')plant(.47,.44,1);
  else if(type==='media'){
   table(3,.401);rect(.478,.097,2.044,.055,'#181b1a',.022);rect(.495,.144,2.015,.012,'#749197');
   books(2.737,.21);plant(.234,.172,.409)
  }else if(type==='hall'){
   table(1.79,.36);rect(.375,-.032,1.04,.051,'#b99e65',.012);
   plant(.216,.181,.429);books(1.209,.184);oval(1.53,.168,.107,.107,'#d5bf93');oval(1.53,.168,.089,.089,'#62422b')
  }else if(type==='desk'){
   table(2.54,.69);rect(.871,.164,.82,.064,'#22241f',.015);rect(.996,.422,.551,.159,'#f2efde',.017);
   for(let j=0;j<4;j++)line(1.024,.448+j*.028,1.522,.448+j*.028,'#b2afa0',.012);
   books(.503,.415);lamp(2.286,.216);plant(.222,.23,.38);
   shadow(9,.43,4);rounded(.982,.806,.576,.489,.114,['#8c7560','#dac7ae','#a98e71']);clear();
   rounded(.981,1.227,.58,.111,.045,cloth);
   for(const x of [.963,1.534])rect(x,.941,.054,.311,'#4c3e2e',.02)
  }else if(type==='shelves'){
   table(.97,.358);
   for(let j=0;j<10;j++)rect(.054+.061*j,.053,.05,.225,['#c99b67','#dedaca','#861','#69563b','#334e3e'][j%5]);
   plant(.813,.195,.32)
  }
 }
 return {rect,line,oval,glow,grad,shadow,clear,furnish}
}
function drawFreePlan18(c,room,L,T,S){
 const units={sofa:[2.62,1.1],bed:[3.12,2.23],media:[3,.4],desk:[2.54,1.35],olive:[.94,.88],chair:[1.43,1],hall:[1.79,.36],shelves:[.97,.36],prints:[1,.08]};
 let seed=673;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const {furnish,rect,oval,shadow,clear}=planPainter18(c,room.night,random);
 const pose=p=>{c.save();c.translate(L+p.x*S,T+p.z*S);c.rotate(p.a||0)};
 for(const p of room.free){
  if(!p||!Object.hasOwn(units,p.item)||!(p.w>0&&p.d>0))continue;
  const [w,d]=units[p.item],depth=p.item==='prints'?Math.max(10,p.d*S):p.d*S;
  pose(p);c.translate(-p.w*S/2,-depth/2);c.scale(p.w*S/w,depth/d);
  if(p.item==='prints'){
   shadow(4,.3,2);
   for(const x of [0,.34,.68]){
    rect(x,0,.32,.08,'#453830',.01);rect(x+.012,.014,.296,.038,'#ddc08d',.007)
   }
   clear()
  }else furnish(p.item);
  c.restore()
 }
 const p=room.free[room.freeSelected];
 if(!p||!(p.w>0&&p.d>0))return;
 const a=p.w*S/2+4,b=Math.max(6,p.d*S/2)+4;
 pose(p);
 c.lineJoin='round';
 c.lineWidth=6;c.strokeStyle='#fffffff0';c.strokeRect(-a,-b,2*a,2*b);
 c.setLineDash([15,9]);c.lineWidth=4;c.strokeStyle='#125742';c.strokeRect(-a,-b,2*a,2*b);c.setLineDash([]);
 for(const x of [-a,a])for(const z of [-b,b]){
  oval(x,z,8,8,'#fff');oval(x,z,5.5,5.5,'#15513e')
 }
 // The orange tip points to the front of the selected item.
 const y=b+2;
 c.beginPath();c.moveTo(-12,y-5);c.lineTo(12,y-5);c.lineTo(0,y+11);c.closePath();
 c.strokeStyle='#fff';c.lineWidth=5;c.stroke();c.fillStyle='#e55e24';c.fill();c.restore()
}
