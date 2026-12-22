// Normalized image coordinates, implicit closing edge. Touching or reversed
// segments are invalid, but extra collinear vertices along a run are fine.
function traceSimple(points){
 const eps=1e-10;
 if(!Array.isArray(points)||points.length<3||!points.every(p=>Array.isArray(p)&&p.length===2&&p.every(t=>Number.isFinite(t)&&t>=0&&t<=1)))return false;
 const n=points.length,at=i=>points[i%n];
 const side=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
 const crosses=(a,b,c,d)=>Math.min(side(a,b,c),side(a,b,d))<=eps&&Math.max(side(a,b,c),side(a,b,d))>=-eps;
 let area=0;
 for(let i=0;i<n;i++){
  const a=at(i),b=at(i+1),c=at(i+2);
  if(Math.abs(side(a,b,c))<=eps&&(b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1])<=0)return false;
  area+=a[0]*b[1]-b[0]*a[1];
  for(let j=i+2;j<n;j++){
   if(!i&&j===n-1)continue;
   const u=at(j),v=at(j+1);
   if(Math.max(a[0],b[0])<Math.min(u[0],v[0])||Math.min(a[0],b[0])>Math.max(u[0],v[0])||
      Math.max(a[1],b[1])<Math.min(u[1],v[1])||Math.min(a[1],b[1])>Math.max(u[1],v[1]))continue;
   if(crosses(a,b,u,v)&&crosses(u,v,a,b))return false
  }
 }
 return Math.abs(area)>1e-7
}

// Fit perspective to the exterior of the silhouette, ignoring notches.
function traceQuad(points){
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 const x0=Math.min(...xs),y0=Math.min(...ys),x1=Math.max(...xs),y1=Math.max(...ys),w=x1-x0,h=y1-y0;
 const box=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
 if(!(w>0&&h>0))return [[0,0],[1,0],[1,1],[0,1]];
 const sorted=points.map(([x,y])=>[(x-x0)/w,(y-y0)/h]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 function chain(list){
  const q=[];
  for(const p of list){while(q.length>1&&cross(q.at(-2),q.at(-1),p)<=1e-10)q.pop();q.push(p)}
  q.pop();return q
 }
 const hull=chain(sorted).concat(chain(sorted.reverse()));
 const image=quad=>quad.map(([x,y])=>[Math.max(0,Math.min(1,x0+x*w)),Math.max(0,Math.min(1,y0+y*h))]);
 if(hull.length===4){
  // Score rotations by facing direction instead of minimum x+y. A narrow
  // wall at the edge of the frame can have two very steep oblique edges.
  const q=hull.concat(hull);
  let start=0,best=-Infinity;
  for(let i=0;i<4;i++){
   const [a,b,c,d]=q.slice(i,i+4);
   const score=b[0]+c[0]-a[0]-d[0]+c[1]+d[1]-a[1]-b[1];
   if(score>best){start=i;best=score}
  }
  const ordered=q.slice(start,start+4);
  if(ordered.every((p,i)=>cross(p,ordered[(i+1)%4],ordered[(i+2)%4])>1e-5))return image(ordered)
 }
 // The longest run facing each cardinal direction supplies a supporting
 // slope. Shift the line to touch the hull so all selected pixels fit.
 function edge(axis,sign){
  let span=0,m=0;
  hull.forEach((p,i)=>{
   const q=hull[(i+1)%hull.length],dx=q[axis]-p[axis],dy=q[1-axis]-p[1-axis];
   if(sign*dx>span&&Math.abs(dy)<.85*Math.abs(dx)){span=sign*dx;m=dy/dx}
  });
  const fn=axis===0?sign: -sign;
  return [m,Math.min(...hull.map(p=>fn*(p[1-axis]-m*p[axis])))*fn]
 }
 const top=edge(0,1),bottom=edge(0,-1),left=edge(1,-1),right=edge(1,1);
 function corner([m,b],[n,c]){const x=(c+n*b)/(1-m*n);return [x,m*x+b]}
 const quad=image([corner(top,left),corner(top,right),corner(bottom,right),corner(bottom,left)]);
 return quad.every((p,i)=>cross(p,quad[(i+1)%4],quad[(i+2)%4])>1e-8&&
  points.every(v=>cross(p,quad[(i+1)%4],v)>=-1e-9))?quad:box
}

// Iterative Ramer–Douglas–Peucker reduction in displayed pixels.
function traceSimplify(points,w,h,tolerance=2){
 if(points.length<3)return points.slice();
 const end=points.length-1,stack=[[0,end]],keep=new Uint8Array(end+1);
 keep[0]=keep[end]=1;
 while(stack.length){
  const [a,b]=stack.pop(),p=points[a],q=points[b],dx=(q[0]-p[0])*w,dy=(q[1]-p[1])*h,den=dx*dx+dy*dy;
  let best=tolerance*tolerance,at=-1;
  for(let i=a+1;i<b;i++){
   const x=(points[i][0]-p[0])*w,y=(points[i][1]-p[1])*h;
   const u=den?Math.min(1,Math.max(0,(x*dx+y*dy)/den)):0;
   const d=(x-u*dx)**2+(y-u*dy)**2;
   if(d>best){at=i;best=d}
  }
  if(at>=0){keep[at]=1;stack.push([a,at],[at,b])}
 }
 return points.filter((p,i)=>keep[i])
}
