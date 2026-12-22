// Plan coordinates are metres. a is the angle of the width axis; positive
// angles turn an object clockwise as seen from above.
const depths18={sofa:1.1,bed:2.23,media:.4,desk:1.35,olive:.88,chair:1,hall:.36,shelves:.36,prints:.045};
function fit18(p,geo,W,D){
 W=geo?.width||W;D=geo?.depth||D;
 const {sin,cos,abs,min,max}=Math;
 if(!Number.isFinite(p.a))p.a=0;
 if(!Number.isFinite(p.x))p.x=W/2;
 if(!Number.isFinite(p.z))p.z=D/2;
 const c=cos(p.a),s=sin(p.a),f=furnishings[p.item];
 if(!(Number.isFinite(p.w)&&p.w>0))p.w=f.w;
 if(!(Number.isFinite(p.d)&&p.d>0))p.d=depths18[p.item]*p.w/f.w;
 const rx=(abs(c)*p.w+abs(s)*p.d)/2,rz=(abs(s)*p.w+abs(c)*p.d)/2;
 const k=min(1,W/(2*rx),D/(2*rz));
 p.w*=k;p.d*=k;
 p.x=max(rx*k,min(W-rx*k,p.x));
 p.z=max(rz*k,min(D-rz*k,p.z));
 if(!geo||geo.type==='rect')return p;
 // Shift each inward wall plane by the projected half-width of the
 // oriented footprint. Their intersection is the valid locus of its centre.
 const limits=geo.segments.map(({x,z,dx,dz})=>{
  const length=Math.hypot(dx,dz),u=-dz/length,v=dx/length;
  return [u,v,u*x+v*z,(abs(u*c+v*s)*p.w+abs(v*c-u*s)*p.d)/2]
 });
 if(limits.every(([u,v,t,r])=>u*p.x+v*p.z>=t+r-1e-9))return p;
 function polygon(scale){
  let poly=[[0,0],[W,0],[W,D],[0,D]];
  for(const [u,v,t,r] of limits){
   const next=[],border=t+r*scale;
   let [x,z]=poly[poly.length-1],a=u*x+v*z-border;
   for(const [X,Z] of poly){
    const b=u*X+v*Z-border;
    if((a<0)!==(b<0))next.push([x+(X-x)*a/(a-b),z+(Z-z)*a/(a-b)]);
    if(b>=0)next.push([X,Z]);
    x=X;z=Z;a=b
   }
   if(!next.length)return [];
   poly=next
  }
  return poly
 }
 let poly=polygon(1);
 if(!poly.length){
  let low=0,high=1;
  for(let i=0;i<15;i++){
   const mid=(low+high)/2,q=polygon(mid);
   if(q.length){low=mid;poly=q}else high=mid
  }
  p.w*=low;p.d*=low
 }
 let best=Infinity,bx=p.x,bz=p.z;
 for(let i=0;i<poly.length;i++){
  const [x,z]=poly[i],[X,Z]=poly[(i+1)%poly.length],u=X-x,v=Z-z;
  const t=max(0,min(1,((p.x-x)*u+(p.z-z)*v)/(u*u+v*v||1)));
  const xx=x+t*u,zz=z+t*v,dist=(xx-p.x)**2+(zz-p.z)**2;
  if(dist<best){best=dist;bx=xx;bz=zz}
 }
 p.x=bx;p.z=bz;return p
}
// Heights are measured from the floor in metres. Allow a small negative
// visual correction for the perspective already baked into the artwork.
// Auto-mounted pieces keep their original base unless explicitly moved.
function vertical18(p,ht){
 const f=furnishings[p.item],k=Math.min(p.w/f.w,ht*.98/(f.h+(f.base||0))),h=f.h*k;
 const auto=p.item==='prints'?Math.min(ht-h-.03,Math.max(ht*.59-h/2,1.57)):k*(f.base||0);
 const min=-Math.floor(100*Math.min(.45,h*.45))/100,max=Math.max(0,Math.floor((ht-h)*100+1e-7)/100);
 return {h,min,max,base:clamp(Number.isFinite(p.elevation)?p.elevation:Math.max(0,auto),min,max)}
}
// An added piece or a copy has no wall preset. Keep its original footprint
// separate from the editable coordinates, including across saves and drags.
function furnitureHome18({x,z,w,d,a,elevation}){
 const home={x,z,w,d,a};
 if(Number.isFinite(elevation))home.elevation=elevation;
 return home
}
function freeList18(walls,interior,geo){
 const W=geo?.width||walls[0].w,D=geo?.depth||walls[1].w;
 const fit=p=>fit18(p,geo,W,D);
 if(Array.isArray(interior.free))return interior.free.filter(p=>p&&Object.hasOwn(depths18,p.item)).map(({item,x,z,w,d,a,side,elevation,home})=>{
  const p=fit({item,x,z,w,d,a,side:Number.isInteger(side)&&walls[side]?side:0});
  if(Number.isFinite(elevation))p.elevation=vertical18({...p,elevation},walls[0].h).base;
  if(home&&[home.x,home.z,home.w,home.d,home.a].every(Number.isFinite)&&home.w>0&&home.d>0)p.home=furnitureHome18(home);
  return p
 });
 const items=[];
 walls.forEach((wall,i)=>{
  const span=geo?Math.min(W,D):i%2?W:D;
  for(const part of dressSide(wall,interior.sides?.[i]||{},span)){
   const {item,w}=part,f=furnishings[item],d=Math.min(span*.63,depths18[item]*w/f.w);
   const u=part.x+w/2;
   const anchor=geo?shapeAnchor(geo.edges[i],u/wall.w):null;
   const a=anchor?Math.atan2(anchor.tz,anchor.tx):i*Math.PI/2;
   const x=anchor?anchor.x:[u,W,W-u,0][i],z=anchor?anchor.z:[0,u,D,D-u][i];
   const y=d/2+(item==='prints'?0:.036);
   const p=fit({item,x:x-Math.sin(a)*y,z:z+Math.cos(a)*y,w,d,a,side:i});
   if(item==='prints'||Number.isFinite(interior.sides?.[i]?.elevations?.[item])){
    p.elevation=vertical18({...p,elevation:part.base},walls[0].h).base
   }
   items.push(p)
  }
 });
 return items
}
function newPiece18(item,walls,geo){
 return {item,x:geo?.center.x??walls[0].w/2,z:geo?.center.z??walls[1].w/2,
  w:furnishings[item].w,d:item==='prints'?.06:depths18[item],a:0,side:0}
}
function resetFurniture18(items,defaults,walls,geo){
 // Match each original piece once. Never bring back removed objects or
 // replace custom furniture with a generic bedroom or living-room set.
 const available=defaults.slice(),placed=[];
 for(const p of items){
  const i=p.home?-1:available.findIndex(q=>q.item===p.item&&q.side===p.side);
  if(i>=0){placed.push({...available.splice(i,1)[0]});continue}
  // Older projects did not record where additions were first placed.
  // Use the original Add dimensions and centre, offsetting duplicate centres.
  const q=newPiece18(p.item,walls,geo);
  if(p.home)Object.assign(q,p.home);
  else{
   const dx=p.x<q.x?-.32:.32,dz=p.z<q.z?-.32:.32;
   while(placed.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<.01)){q.x+=dx;q.z+=dz}
  }
  q.side=p.side;
  q.home=furnitureHome18(p.home||q);
  placed.push(q)
 }
 return freeList18(walls,{free:placed},geo)
}
async function freeDecor18(walls,interior,geo){
 const list=freeList18(walls,interior,geo),ht=walls[0].h;
 const ids=[...new Set(list.map(p=>p.item))];
 const images=new Map(await Promise.all(ids.map(async id=>[id,await furnitureImage(id).catch(()=>null)])));
 const free=list.filter(p=>images.get(p.item)).map(p=>{
  const {h,base}=vertical18(p,ht);
  const layer={item:p.item,x:-p.w/2,w:p.w,h,depth:0,base,surface:images.get(p.item)};
  return {...p,sourceIndex:list.indexOf(p),tx:Math.cos(p.a),tz:Math.sin(p.a),layers:[layer]}
 });
 const {rug,night}=interior;
 return {free,fromSides:!Array.isArray(interior.free),key:JSON.stringify(['free',rug,night,list]),night,rug,furnished:!!rug||!!free.length,
  layout:walls.map(()=>[]),layers:walls.map(()=>[]),missing:list.length!==free.length}
}
function freeColumn18(room,cam,rgba,w,h,col,horizon,focus,dx,dz,hit){
 // Every column can have its own depth ordering, especially where two
 // rotated cut-outs overlap. Keep the existing alpha and night compositor.
 const visible=[];
 for(const p of room.decor.free){
  // The image, contact shadows and floor plan share one fixed room axis.
  // Only the camera ray changes as the viewer turns.
  const {tx,tz}=p,a=cam.camX-p.x,b=cam.camZ-p.z;
  const denom=dx*tz-dz*tx;
  if(Math.abs(denom)<1e-8)continue;
  const t=(b*tx-a*tz)/denom;
  if(t<.04||t>hit+.001)continue;
  const u=(a+t*dx)*tx+(b+t*dz)*tz;
  if(Math.abs(u)>=p.w/2)continue;
  visible.push({span:t,u,layers:p.layers})
 }
 if(visible.length>1)visible.sort((a,b)=>b.span-a.span);
 for(const p of visible){
  decorColumn(rgba,w,h,col,cam.eye,horizon,focus,p.span,1,p.u,0,hit,p.layers,room.decor.night)
 }
}
function freeFloor18(c,px,decor){
 for(const p of decor.free||[]){
  if(p.item==='prints')continue;
  // Only the broad, stationary shadow is baked into the floor. Contact
  // follows the actual feet in decorColumn, including during slider drags.
  const a=p.w*px*(p.item==='olive'?.44:1),b=p.d*px;
  c.save();c.translate(p.x*px,p.z*px);c.rotate(p.a);
  bloom(c,0,0,a*.76,b*.76+px*.13,'#1a100a86','#180e0800');
  c.restore()
 }
}
