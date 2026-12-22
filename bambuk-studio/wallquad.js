// Reconstruct the wall plane from the visible silhouette. Interior holes and
// recesses in the outline (e.g. a sofa) should not pull a boundary inward.
function wallCorners(mask,w,h){
 const fallback=()=>[[.075,.08],[.925,.08],[.925,.79],[.075,.79]];
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<8||h<8||!mask||mask.length!==w*h)return fallback();
 const n=w*h,marks=new Uint8Array(n),queue=new Int32Array(n);
 let count=0;
 // Retain multiple sizeable islands: an opening can divide one wall.
 for(let start=0;start<n;start++){
  if(mask[start]<128||marks[start])continue;
  let end=1;
  queue[0]=start;marks[start]=1;
  const add=k=>{if(!marks[k]&&mask[k]>=128){marks[k]=1;queue[end++]=k}};
  for(let head=0;head<end;head++){
   const k=queue[head],x=k%w;
   if(x>0)add(k-1);
   if(x<w-1)add(k+1);
   if(k>=w)add(k-w);
   if(k<n-w)add(k+w)
  }
  if(end<Math.max(9,n*.003))continue;
  for(let j=0;j<end;j++)marks[queue[j]]=2;
  count+=end
 }
 if(count<n*.04)return fallback();
 const edges=[new Int32Array(w).fill(h),new Int32Array(h).fill(w),new Int32Array(w).fill(h),new Int32Array(h).fill(w)];
 for(let k=0;k<n;k++)if(marks[k]===2){
  const x=k%w,y=(k/w)|0;
  if(y<edges[0][x])edges[0][x]=y;
  if(h-1-y<edges[2][x])edges[2][x]=h-1-y;
  if(x<edges[3][y])edges[3][y]=x;
  if(w-1-x<edges[1][y])edges[1][y]=w-1-x
 }
 // In local coordinates each edge has wall on its positive side.
 // Vote for slopes near the outside of the mask, then refine subpixel.
 function fit(values,depth,side){
  const size=values.length,x=[],y=[];
  for(let i=0;i<size;i++)if(values[i]<depth){
   x.push((i+.5)/size-.5);y.push(values[i])
  }
  const len=x.length,width=x[len-1]-x[0];
  const reach=side?Math.min(.32*depth,.32*size):Math.min(.65*depth,.68*size);
  const tol=Math.max(1.5,depth*.009),scale=Math.max(1,tol*.43);
  const offset=reach*.5+scale,bins=new Uint16Array(Math.ceil((depth+2*offset)/scale)+2);
  const slack=Math.floor(len*.025);
  let score=-Infinity,a=0,b=0;
  const steps=Math.max(2,Math.ceil(reach/tol*1.5));
  for(let j=-steps;j<=steps;j++){
   const m=reach*j/steps;
   bins.fill(0);
   for(let i=0;i<len;i++)bins[((y[i]-m*x[i]+offset)/scale)|0]++;
   let slot=0,seen=0;
   while(slot<bins.length-1&&seen+bins[slot]<=slack)seen+=bins[slot++];
   const intercept=(slot+.5)*scale-offset;
   let vote=0,lo=1,hi=-1;
   for(let i=0;i<len;i++){
    const d=Math.abs(y[i]-m*x[i]-intercept)/tol;
    if(d<1.65){
     vote+=1-d*d/2.73;
     if(d<1.1){lo=Math.min(lo,x[i]);hi=Math.max(hi,x[i])}
    }
   }
   const rank=vote*(.6+.4*Math.max(0,hi-lo)/Math.max(width,.01))-len*.05*Math.abs(m)/reach;
   if(rank>score){score=rank;a=m;b=intercept}
  }
  if(score<.06*len)a=0;
  else for(let pass=0;pass<3;pass++){
   let s=0,sx=0,sy=0,sxx=0,sxy=0;
   for(let i=0;i<len;i++){
    const d=(y[i]-a*x[i]-b)/(tol*(pass===0?2:1.35));
    if(Math.abs(d)>=1)continue;
    const wt=(1-d*d)**2;
    s+=wt;sx+=wt*x[i];sy+=wt*y[i];sxx+=wt*x[i]*x[i];sxy+=wt*x[i]*y[i]
   }
   const det=s*sxx-sx*sx;
   if(s<5||det<s*s*.002)break;
   a=Math.max(-reach,Math.min(reach,(s*sxy-sx*sy)/det));b=(sy-a*sx)/s
  }
  const limits=y.map((p,i)=>p-a*x[i]).sort((u,v)=>u-v);
  b=limits[Math.floor(len*.015)]-.55;
  return [a/depth,(b-.5*a)/depth,score/len]
 }
 const top=fit(edges[0],h,false),bottom=fit(edges[2],h,false),left=fit(edges[3],w,true),right=fit(edges[1],w,true);
 bottom[0]*=-1;bottom[1]=1-bottom[1];right[0]*=-1;right[1]=1-right[1];
 // A tall wardrobe or a curtain may expose just one short piece of a
 // vertical edge. Use the other edge's direction when this happens.
 function alignWeak(line,other,values,isRight){
  if(line[2]>=.21||other[2]<.45||Math.abs(line[0]-other[0])<.08)return;
  const offsets=[];
  for(let i=0;i<h;i++)if(values[i]<w){
   const x=(isRight?1-values[i]/w:values[i]/w)-other[0]*(i+.5)/h;
   offsets.push(x)
  }
  offsets.sort((a,b)=>isRight?b-a:a-b);
  line[0]=other[0];
  line[1]=offsets[Math.floor(offsets.length*.015)]+(isRight?.55:-.55)/w
 }
 alignWeak(left,right,edges[3],false);alignWeak(right,left,edges[1],true);
 const clamp=t=>Math.max(0,Math.min(1,t));
 function cross([a,b],[c,d]){
  const x=(c*b+d)/(1-c*a);
  return [clamp(x),clamp(a*x+b)]
 }
 const quad=[cross(top,left),cross(top,right),cross(bottom,right),cross(bottom,left)];
 if(quad.every(([x,y],i)=>{
  const [u,v]=quad[(i+1)%4],[r,t]=quad[(i+2)%4];
  return (u-x)*(t-y)-(v-y)*(r-x)>.015
 }))return quad;
 // Unstable intersections from narrow, occluded or irregular masks.
 const box=edges.map((v,i)=>Array.from(v).reduce((a,b)=>Math.min(a,b),i%2?w:h)/(i%2?w:h));
 return [[box[3],box[0]],[1-box[1],box[0]],[1-box[1],1-box[2]],[box[3],1-box[2]]]
}
