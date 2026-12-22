// One physical edge per editable face. Only projection uses the segmented arcs.
const shapeNames={rect:'Төрт мүйешли',round:'Дөңгелек',hex:'Алты мүйешли',arc:'Ийилген дийўал',bay:'Эркер'};
const shapeMM=n=>Math.round(n*1000)/1000;
function wallGeometry(d){
 const {type,width:W,depth:D,rise:s,side:a,front:b,wall:j}=d;
 const edges=[],tau=2*Math.PI;
 let area,center;
 function add(points,slot,length){
  const p=points[0],q=points.at(-1);
  edges.push({points,slot,length:length??Math.hypot(q.x-p.x,q.z-p.z),yaw:Math.atan2(q.z-p.z,q.x-p.x)})
 }
 if(type==='round'){
  const R=d.diameter/2;center={x:R,z:R};area=Math.PI*R*R;
  for(let i=0;i<4;i++){
   const points=Array.from({length:41},(_,k)=>{
    const t=(i-.5+k/40)*tau/4;
    return {x:R+R*Math.sin(t),z:R-R*Math.cos(t)}
   });
   add(points,i,tau*R/4)
  }
 }else if(type==='hex'){
  const h=a*Math.sqrt(3)/2;
  const corners=[[a/2,0],[1.5*a,0],[2*a,h],[1.5*a,2*h],[a/2,2*h],[0,h]].map(([x,z])=>({x,z}));
  for(let i=0;i<6;i++)add([corners[i],corners[(i+1)%6]],[0,1,4,2,3,5][i],a);
  area=3*a*h;center={x:a,z:h}
 }else{
  area=W*D;center={x:W/2,z:D/2};
  const p=[{x:0,z:0},{x:W,z:0},{x:W,z:D},{x:0,z:D}];
  for(let i=0;i<4;i++){
   const start=p[i],end=p[(i+1)%4];
   if(i!==j||type==='rect'){add([start,end],i);continue}
   const length=i%2?D:W,cos=(end.x-start.x)/length,sin=(end.z-start.z)/length;
   const point=(x,z)=>({x:start.x+x*cos+z*sin,z:start.z+x*sin-z*cos});
   center=point(length/2,s*.3-(i%2?W:D)/2);
   if(type==='bay'){
    const l=point((length-b)/2,s),r=point((length+b)/2,s);
    add([start,l],4);add([l,r],i,b);add([r,end],5);
    area+=s*(b+length)/2
   }else{
    const angle=4*Math.atan2(2*s,length),radius=length**2/(8*s)+s/2;
    const pts=Array.from({length:81},(_,k)=>{
     const t=angle*(k/80-.5);
     return point(length/2+radius*Math.sin(t),s-2*radius*Math.sin(t/2)**2)
    });
    pts[0]=start;pts[80]=end;
    add(pts,i,radius*angle);
    area+=radius*radius*(angle-Math.sin(angle))/2
   }
  }
 }
 const pts=edges.flatMap(e=>e.points);
 const x0=Math.min(...pts.map(p=>p.x)),z0=Math.min(...pts.map(p=>p.z));
 const width=Math.max(...pts.map(p=>p.x))-x0,depth=Math.max(...pts.map(p=>p.z))-z0;
 center.x-=x0;center.z-=z0;
 const segments=[],smooth=[];
 let perimeter=0,mm=0;
 for(const [i,e] of edges.entries()){
  e.points=e.points.map(p=>({x:p.x-x0,z:p.z-z0}));
  const count=e.points.length-1;
  perimeter+=e.length;
  // Distribute the residual to keep the rounded perimeter exact to a millimetre.
  e.size=(Math.round(perimeter*1000)-mm)/1000;mm+=Math.round(e.size*1000);
  const next=edges[(i+1)%edges.length];
  smooth.push(type==='round'||(type==='arc'&&(i===j||next.slot===j)&&Math.abs(2*s-(j%2?D:W))<1e-6));
  const p=e.points[0],q=e.points.at(-1);
  const mid=count===1?{x:(p.x+q.x)/2,z:(p.z+q.z)/2}:e.points[count/2];
  e.aim=Math.atan2(mid.x-center.x,center.z-mid.z);
  for(let k=0;k<count;k++){
   const v=e.points[k],u=e.points[k+1],dx=u.x-v.x,dz=u.z-v.z;
   segments.push({x:v.x,z:v.z,dx,dz,side:i,offset:k/count,scale:1/count})
  }
 }
 return {type,width,depth,area,center,perimeter,edges,segments,smooth}
}
function shapeRay(geo,x,z,dx,dz){
 let dist=Infinity,side=0,frac=0;
 for(const s of geo.segments){
  const cross=dx*s.dz-dz*s.dx;
  if(cross<=1e-10)continue;
  const a=s.x-x,b=s.z-z,u=(a*dz-b*dx)/cross;
  if(u< -1e-8||u>1.00000001)continue;
  const t=(a*s.dz-b*s.dx)/cross;
  if(t>=0&&t<dist){dist=t;side=s.side;frac=s.offset+u*s.scale}
 }
 return {dist,side,frac}
}
function shapeAnchor(edge,u){
 const last=edge.points.length-1,p=Math.min(last,Math.max(0,u*last)),i=Math.min(last-1,Math.floor(p));
 const a=edge.points[i],b=edge.points[i+1],len=Math.hypot(b.x-a.x,b.z-a.z);
 return {x:a.x+(p-i)*(b.x-a.x),z:a.z+(p-i)*(b.z-a.z),tx:(b.x-a.x)/len,tz:(b.z-a.z)/len}
}
function shapeCamera(room,yaw,overview,zoom){
 const geo=room.geo,{x,z}=geo.center,sn=Math.sin(yaw),cs=Math.cos(yaw);
 const front=shapeRay(geo,x,z,sn,-cs),back=shapeRay(geo,x,z,-sn,cs);
 const retreat=room.decor?.free?back.dist*.88:Math.min(back.dist*.52,1.6,front.dist*.66);
 const eye=Math.min(room.ht*.49,1.48),reach=front.dist+retreat;
 let focal=clamp(.44*reach/2.86,.34,.83);
 if(room.decor?.free)focal=clamp(.09*reach,.36,.60);
 if(overview)focal=clamp(Math.min(.91*reach/geo.edges[front.side].length,.5*reach/room.ht),.13,1.9);
 return {sn,cs,eye,camX:x-sn*retreat,camZ:z+cs*retreat,focal:focal*zoom}
}

// Stable slots preserve each wall's photos, materials and openings across changes of plan.
function shapeConfig(r,active=0){
 const {w:width,h:height}=r.walls[0],depth=r.walls[1].w;
 if(r.shape)return {...r.shape,height};
 const span=active%2?depth:width;
 return {type:'rect',width,depth,height,wall:active,side:shapeMM(Math.max(2,Math.min(40,(width+depth)/3))),
  diameter:width,rise:shapeMM(Math.min(1,span/4)),front:shapeMM(span*.56)}
}
function shapeFields(d){
 if(d.type==='round')return ['diameter','height'];
 if(d.type==='hex')return ['side','height'];
 return ['width','depth',...(d.type==='bay'?['front']:[]),...(['arc','bay'].includes(d.type)?['rise']:[]),'height']
}
function buildShapedRoom(r,d,clear=false){
 const special=['arc','bay'].includes(d.type),span=d.wall%2?d.depth:d.width;
 if(!shapeFields(d).every(k=>Number.isFinite(d[k])&&d[k]>=(['rise','front'].includes(k)?.05:.4)&&d[k]<=40))
  return {error:'Өлшемлерди тексериң. Бөлме өлшеми 0,4 м ден 40 м ге шекем.'};
 if(d.type==='arc'&&2*d.rise>span+1e-8)return {error:'Ийилиў тереңлиги дийўал ениниң ярымынан аспаўы керек.'};
 if(d.type==='bay'&&d.front>=span)return {error:'Эркердиң алдыңғы бети дийўалдан тар болыўы керек.'};
 const geo=wallGeometry(d),old=r.shape?wallGeometry(r.shape).edges:null;
 const shelf={...r.spareWalls};
 r.walls.forEach((wall,i)=>shelf[old?.[i].slot??i]={wall,side:r.interior.sides[i],photo:r.photos[i]});
 const next={...r,walls:[],photos:[],interior:{...r.interior,sides:[]}};
 let moved=false,invalid=[],badBand=false,limit=false,removed=false;
 for(const [i,edge] of geo.edges.entries()){
  const previous=shelf[edge.slot],w=edge.size,h=d.height;
  const base=previous?.wall||{height:'',bands:[{key:r.walls.find(t=>t.bands.length===1)?.bands[0].key||r.walls[0].bands[0].key,w}],openings:[]};
  const wall={...base,w,h,bands:designBands(base.bands,w),openings:base.openings.map(o=>({...o}))};
  if(wall.bands.some(b=>b.w<.02))badBand=true;
  if(wall.height>h)limit=true;
  const holes=wall.openings;
  if(holes.length){
   const dx=shapeMM(Math.max(0,...holes.map(o=>o.x+o.w-w))),dy=shapeMM(Math.max(0,...holes.map(o=>o.y+o.h-h)));
   if(holes.some(o=>o.x<dx-1e-6||o.y<dy-1e-6)){
    if(!clear)invalid.push(i+1);
    else{removed=true;wall.openings=[]}
   }else if(dx||dy){
    for(const o of holes){o.x=shapeMM(o.x-dx);o.y=shapeMM(o.y-dy)}
    moved=true
   }
  }
  next.walls.push(wall);
  next.photos.push(previous?.photo||null);
  next.interior.sides.push(previous?.side||{item:'none',position:1,art:false,tree:false});
  delete shelf[edge.slot]
 }
 next.spareWalls=shelf;
 if(d.type==='rect')delete next.shape;else next.shape={...d};
 if(badBand||limit)return {error:badBand?'Дийўалдың бөлеклери жүдә тар. Енин үлкейтиң.':'Панель бийиклиги бөлмеден бийик. Өлшемди тексериң.',geo};
 const index=special?geo.edges.findIndex(e=>e.slot===d.wall):0;
 return {geo,next,index,moved,removed,invalid}
}
function shapeSideSettings(layout,r){
 const data=r.shape?wallGeometry(r.shape).edges:null;
 if(!data)return layout;
 return {...layout,sides:data.map(e=>layout.sides[e.slot]||{item:'none',position:1,art:false,tree:false})}
}
function shapeHeading(r,i,fallback=0){
 return r.shape?wallGeometry(r.shape).edges[i].aim:i*Math.PI/2+fallback
}
function shapeIcon(type){
 const path={rect:'M4 6H28V26H4Z',round:'M28 16a12 12 0 1 1-24 0 12 12 0 1 1 24 0',hex:'M2 16 9 4h14l7 12-7 12H9Z',arc:'M4 27V13Q16 -3 28 13V27Z',bay:'M4 27V12L11 5H21L28 12V27Z'}[type];
 return '<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"><path fill="currentColor" fill-opacity="0.08" d="'+path+'"/></svg>'
}


// Anchor upright objects to the tangent of the wall at the centre of the object.
function shapeObjects(geo,decor){
 const objects=[];
 for(const [i,e] of geo.edges.entries()){
  for(const item of decor.layers[i]){
   const pose=shapeAnchor(e,(item.x+item.w/2)/e.size);
   const setBack=e.points.length===2?0:Math.min(item.w*.25,item.w**2/(8*e.length)*Math.PI);
   objects.push({...pose,items:[{...item,x:-item.w/2,depth:Math.max(item.depth,setBack)}]})
  }
 }
 return objects
}
function shapeDecorColumn(room,camera,pixels,w,h,col,horizon,focus,dx,dz,hit){
 const {camX,camZ,eye}=camera;
 for(const obj of room.objects){
  const {tx,tz,x,z,items}=obj,a=x-camX,b=z-camZ;
  decorColumn(pixels,w,h,col,eye,horizon,focus,a*tz-b*tx,dx*tz-dz*tx,-a*tx-b*tz,dx*tx+dz*tz,hit,items,room.decor.night)
 }
}
// Floor and ceiling follow the same boundary as the wall projection.
function shapedDeck(c,w,h,px,geo,decor,ceiling,windows){
 const margin=Math.min(.23,Math.min(geo.width,geo.depth)*.09);
 const path=shrink=>{
  c.beginPath();
  const dx=geo.center.x*px,dz=geo.center.z*px;
  for(const e of geo.edges)for(const p of e.points)c.lineTo(dx+(p.x*px-dx)*shrink,dz+(p.z*px-dz)*shrink);
  c.closePath()
 };
 if(ceiling){
  c.fillStyle='#e0dcd2';c.fillRect(0,0,w,h);
  bloom(c,w*.47,h*.47,w*.68,h*.82,'#fffcf4db','#fff5de00');
  c.save();path(1-margin*2/Math.min(geo.width,geo.depth));
  c.strokeStyle='#998165';c.lineWidth=Math.max(2,px*.035);c.stroke();
  c.shadowColor='#ffe0a3';c.shadowBlur=12;c.strokeStyle='#fffbea';c.lineWidth=Math.max(1,px*.021);c.stroke();c.restore();
 }else if(decor.rug){
  const a=Math.min(w*.58,px*3.7),b=Math.min(h*.6,px*3);
  drawRug(c,geo.center.x*px-a/2,geo.center.z*px-b/2,a,b)
 }
 if(!ceiling&&decor.free)freeFloor18(c,px,decor);
 for(const [i,e] of geo.edges.entries()){
  if(ceiling){
   const count=clamp(Math.round(e.length/1.5),1,18);
   for(let j=0;j<count;j++){
    const p=shapeAnchor(e,(j+.5)/count);
    const x=px*(p.x*.76+.24*geo.center.x),y=px*(p.z*.76+.24*geo.center.z);
    bloom(c,x,y,px*.34,px*.34,'#fff8deff','#fff7dc00');
    c.fillStyle='#775f48';c.beginPath();c.arc(x,y,px*.058,0,Math.PI*2);c.fill();
    c.fillStyle='#fffef7';c.beginPath();c.arc(x,y,px*.046,0,Math.PI*2);c.fill()
   }
  }else{
   for(const a of decor.layout[i]){
    if(a.item==='prints')continue;
    const p=shapeAnchor(e,(a.x+a.w/2)/e.size);
    c.save();c.translate(p.x*px,p.z*px);c.rotate(Math.atan2(p.tz,p.tx));
    bloom(c,0,px*a.depth*.7,px*a.w*.73,px*(a.depth*1.55+.18),'#180e08a5','#180e0500');
    if(!a.base)bloom(c,0,px*a.depth,px*a.w*.56,px*(a.depth*.25+.04),'#18120cd4','#18120c00');
    c.restore()
   }
   if(!decor.night)for(const a of windows[i]){
    const p=shapeAnchor(e,(a.x+a.w/2)/e.size);
    bloom(c,p.x*px,p.z*px,px*a.w*1.45,px*2.9,'#fff5d5af','#fff5e000')
   }
  }
 }
 c.save();path(1);c.strokeStyle=ceiling?'#36251548':'#1b100a79';c.lineWidth=px*.028;
 c.shadowColor='#150f09b0';c.shadowBlur=px*.145;c.stroke();c.restore();
 if(decor.night){c.fillStyle=ceiling?'#1b162454':'#150e2470';c.fillRect(0,0,w,h)}
}
