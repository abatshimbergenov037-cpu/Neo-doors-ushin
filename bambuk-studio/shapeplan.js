// Shape plan and dialog sketch share the same arclength coordinates as the wall cards.
function shapePlan(canvas,geo,walls=[],active=0,decor={},art,compact=false){
 const W=canvas.width=compact?1152:1536,H=canvas.height=compact?720:948;
 const c=canvas.getContext('2d'),ink='#173f30',accent='#ed6828',tau=Math.PI*2;
 const S=Math.min((W-496)/geo.width,(H-242)/geo.depth),A=S*geo.width,B=S*geo.depth;
 const L=(W-A)/2,T=(H-B)/2,thick=Math.max(6,Math.min(28,Math.min(A,B)*.06));
 canvas.freeTransform={L,T,S};
 const bound=(n,a,b)=>Math.min(b,Math.max(a,n));
 const edges=geo.edges.map(e=>e.points.map(p=>[L+p.x*S,T+p.z*S]));
 function point(i,t){
  const e=edges[i],s=bound(t,0,1)*(e.length-1),k=Math.min(e.length-2,Math.floor(s));
  return e[k].map((v,n)=>v+(e[k+1][n]-v)*(s-k))
 }
 function path(i,from=0,to=1){
  const edge=edges[i],last=edge.length-1;
  c.beginPath();c.moveTo(...point(i,from));
  for(let j=Math.floor(last*from)+1;j<last*to&&j<last;j++)c.lineTo(...edge[j]);
  c.lineTo(...point(i,to))
 }
 function stroke(color,w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 function fill(color){c.fillStyle=color;c.fill()}
 function block(x,y,w,h,color,r=0){
  if(r&&c.roundRect){c.beginPath();c.roundRect(x,y,w,h,r);fill(color)}
  else{c.fillStyle=color;c.fillRect(x,y,w,h)}
 }
 function circle(x,y,r,color){c.beginPath();c.arc(x,y,r,0,tau);fill(color)}
 function orient(i,a,b){
  const [x,y]=point(i,a),[u,v]=point(i,b);
  c.save();c.translate(x,y);c.rotate(Math.atan2(v-y,u-x));return Math.hypot(u-x,v-y)
 }
 function shade(blur){
  c.shadowColor=blur?'#1b2d2244':'transparent';c.shadowBlur=blur;c.shadowOffsetY=blur*.38
 }
 function furniture(id){
  // The local x axis runs along the chord behind the piece. y is measured in widths.
  const box=(x,y,w,h,color,r=.025)=>{shade(9);block(x,y,w,h,color,r);shade(0)};
  const white='#fff9eb',cream='#eddfca',oak='#a5744d';
  function tree(x,y,r){
   circle(x,y,r*.6,cream);
   c.save();c.translate(x,y);
   for(let j=0;j<24;j++){
    c.rotate(2.4);
    c.beginPath();c.ellipse(0,-r*.38,r*.165,r*(.61-j*.014),.26,0,tau);
    fill(['#385635','#72853d','#587737','#89a052'][j%4])
   }
   c.restore()
  }
  if(id==='bed'){
   box(.19,0,.62,.72,'#988267');box(.2,.03,.60,.66,'#f0e6d4');
   for(const x of [0,.83]){
    box(x,.01,.17,.15,oak);circle(x+.085,.07,.046,'#f9cd76');circle(x+.085,.07,.039,white)
   }
   for(const x of [.22,.51])box(x,.045,.27,.14,white);
   box(.18,.24,.64,.47,'#f9f4e8');box(.18,.22,.64,.065,cream);
   block(.18,.49,.64,.145,'#838b70');
   for(let i=0;i<9;i++)block(.18,.5+i*.015,.64,.004,'#faf6d940')
  }else if(id==='sofa'||id==='chair'){
   const single=id==='chair',h=single?.65:.38;
   box(0,0,1,h,'#baa38a',.06);
   for(let j=0;j<(single?1:3);j++)box(.065+j*.29,.03,single?.87:.283,h-.05,cream,.04);
   box(.055,0,.89,h*.32,white,.04);
   for(const x of [0,.92])box(x,h*.13,.08,h*.84,'#e5d6bf');
   for(const x of [.18,.82]){
    c.save();c.translate(x,h*.41);c.rotate(x>.5?-.4:.4);
    box(-.077,-.05,.154,.102,x>.5?'#718066':'#bc7753');c.restore()
   }
  }else if(id==='olive')tree(.5,.42,.42);
  else if(id!=='prints'){
   const d=id==='shelves'?.39:id==='desk'?.28:id==='hall'?.21:.14;
   box(0,0,1,d,oak,.012);
   if(id==='shelves')for(let j=0;j<10;j++)block(.05+.06*j,.07,.052,.2,[cream,'#965640','#5c5248','#cdc6b1'][j%4]);
   else{block(.18,d*.18,.64,.024,'#252828');block(.78,d*.44,.11,d*.42,white)}
   if(id==='desk'){box(.38,.3,.24,.20,cream);box(.38,.48,.24,.053,'#a8957f')}
   tree(id==='shelves'?.835:.088,d*.5,Math.min(.13,d*.59))
  }
 }
 block(0,0,W,H,compact?'#f1f5f0':'#efeee9');
 for(let x=12;x<W;x+=28)for(let y=12;y<H;y+=28)block(x,y,2.2,2.2,'#1436261a');
 c.lineJoin='round';c.beginPath();for(const edge of edges)for(const p of edge)c.lineTo(...p);c.closePath();
 shade(19);fill(compact?'#d8e7de':'#b89770');stroke(ink,thick+7);shade(0);
 c.save();c.clip();
 if(!compact){
  const board=Math.max(8,.19*S),len=board*7;
  const tone=['#d1b392','#b3b2a8','#e6d4b9','#735239'][decor.floor]||'#d1b392';
  block(L,T,A,B,tone);
  for(let j=0;j*board<A;j++)for(let y=T-(.37*j%1)*len;y<T+B;y+=len){
   const x=L+j*board;
   block(x,y,board,len,((j*3+Math.floor(y/len))%5<2)?'#54331a18':'#fff1cd15');
   block(x,y,board,1,'#492d184f');block(x,y,1,len,'#492d183b');block(x+1,y,1,len,'#fffaf153')
  }
  if(decor.rug&&typeof drawRug==='function'){
   const w=Math.min(A*.65,S*3.8),h=Math.min(B*.60,S*3);
   drawRug(c,(W-w)/2,(H-h)/2,w,h)
  }
  if(!Array.isArray(decor.free))for(let i=0;i<edges.length;i++){
   const w=walls[i],side=decor.sides?.[i];
   if(!w||!side||typeof dressSide!=='function')continue;
   for(const p of dressSide(w,side,Math.min(geo.width,geo.depth))){
    const width=orient(i,p.x/w.w,(p.x+p.w)/w.w);
    c.translate(0,thick*.59);c.scale(width,Math.min(width,Math.min(A,B)*.76));furniture(p.item);c.restore()
   }
  }
  if(decor.night)block(L,T,A,B,'#19192a44')
 }
 for(const [i,w] of walls.entries())for(const o of w.openings||[]){
  const len=orient(i,o.x/w.w,(o.x+o.w)/w.w);
  if(o.kind==='door'){
   if(o.handle==='left'){c.translate(len,0);c.scale(-1,1)}
   c.beginPath();c.arc(0,0,len,0,tau*.25);c.lineTo(0,0);fill('#fffefa5e');
   c.setLineDash([6,5]);stroke('#62523b',2);block(-2,0,5,len,'#544333')
  }else if(!compact&&!decor.night){
   const g=c.createLinearGradient(0,0,0,Math.max(1,len));g.addColorStop(0,'#fff6d1cb');g.addColorStop(1,'#fffadb00');
   c.transform(1,0,.34,1,0,0);for(const x of [0,len*.51])block(x,0,len*.49,len,g)
  }
  c.restore()
 }
 c.restore();
 for(let i=0;i<edges.length;i++){
  const wall=walls[i],selected=i===active;
  c.lineCap='round';path(i);stroke(selected?accent:ink,thick+7);
  stroke(compact?(selected?'#ffbe83':'#648a77'):'#ccab84',thick-3);
  c.lineCap='butt';
  if(!compact&&wall){
   let offset=0;
   for(const b of wall.bands||[]){
    const end=offset+b.w;
    path(i,offset/wall.w,end/wall.w);stroke(b.color||'#c19c73',thick-3);
    const tex=art?.get?.(b.key);
    if(tex?.width)try{stroke(c.createPattern(tex,'repeat'),thick-3)}catch{}
    const step=Math.max((b.kind==='rail'?.05:b.pw)||1.22,6/S);
    for(let k=offset;k<end-.0001;k+=step){
     path(i,k/wall.w,(k+2/S)/wall.w);stroke('#2b200e77',thick-3)
    }
    offset=end
   }
  }
  for(const o of wall?.openings||[]){
   const from=o.x/wall.w,to=(o.x+o.w)/wall.w;
   path(i,from,to);stroke('#fff',thick+7);
   if(o.kind==='window'){
    stroke('#abdbf4',thick);stroke('#477889',2);
    const n=o.variant==='single'?1:o.variant==='triple'?3:2;
    for(let j=1;j<n;j++){
     const f=from+(to-from)*j/n;path(i,f,f+4/(S*wall.w));stroke('#fff',thick+3)
    }
   }
   for(const f of [from,to]){const q=3/(S*wall.w);path(i,f-q/2,f+q/2);stroke('#314a40',thick+6)}
  }
 }
 if(!compact&&Array.isArray(decor.free))drawFreePlan18(c,decor,L,T,S);
 // Keep text upright and separate even where a bay's short returns converge.
 const tags=[],hits=[];
 c.textAlign='center';c.textBaseline='middle';
 for(let i=0;i<edges.length;i++){
  const [x,y]=point(i,.5),[a,b]=point(i,.48),[d,e]=point(i,.52);
  const angle=Math.atan2(e-b,d-a),nx=Math.sin(angle),ny=-Math.cos(angle);
  const w=218,h=80,dist=68+Math.abs(nx)*62;
  let best;
  for(const off of [0,1,-1,2,-2,3,-3,4,-4])for(const distance of [dist,dist+90,dist+185]){
   const u=bound(x+distance*nx-off*ny*111,w/2+8,W-w/2-8);
   const v=bound(y+distance*ny+off*nx*90,h/2+8,H-h/2-8);
   const conflict=tags.some(q=>Math.abs(u-q.u)<w+6&&Math.abs(v-q.v)<h+6);
   const margin=(u-x)*nx+(v-y)*ny-(Math.abs(nx)*w+Math.abs(ny)*h)/2;
   const score=(conflict?5000:0)+Math.max(0,18-margin)*5+Math.hypot(u-x,v-y);
   if(!best||score<best.score)best={u,v,score}
  }
  const {u,v}=best,col=i===active?accent:ink;
  tags.push(best);
  c.beginPath();c.moveTo(x+(thick*.5+2)*nx,y+(thick*.5+2)*ny);c.lineTo(u,v);stroke(col,3);
  const pos=u+(nx<-.3?1:-1)*69;hits.push({x:pos,y:v});
  shade(8);block(u-w/2,v-h/2,w,h,'#fff',h/2);shade(0);
  circle(pos,v,34,col);c.font='bold 36px Inter, Arial';c.fillStyle='#fff';c.fillText(i+1,pos,v+1);
  c.font='bold 34px Inter, Arial';c.fillStyle=ink;
  const meters=geo.edges[i].size??geo.edges[i].length;
  c.fillText(String(+meters.toFixed(3)).replace('.',',')+' м',u+(pos<u?34:-34),v+1,128)
 }
 return hits
}
