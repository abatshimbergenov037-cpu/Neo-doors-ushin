// Local foreground estimate from contours in contact with the skirting
// and patches that differ from the surrounding floor. Only a proposed mask.
function cleanDetect16(src,w,h,trace){
 const {min,max,round,abs,ceil}=Math;
 const mask=new Uint8Array(w*h),removed=[],line=cleanBase16(trace,w,h);
 const unit=max(2,round(min(w,h)*.013)),pad=max(3,round(unit*1.35));
 const regions=[];let furnished=false;
 for(const [index,points] of (trace.holes||[]).entries()){
  const poly=points.map(([x,y])=>[x*w,y*h]);
  let l=w,r=0,t=h,b=0,area=0;
  poly.forEach(([x,y],i)=>{
   const q=poly[(i+1)%poly.length];area+=x*q[1]-y*q[0];
   t=min(t,y);b=max(b,y);l=min(l,x);r=max(r,x)
  });
  const width=r-l,height=b-t,fill=abs(area)*.5/(width*height||1);
  const base=line[min(w-1,round((r+l)/2))];
  if(width>w*.52&&height>h*.23&&b>base-.06*h)furnished=true;
  // Avoid tall structural openings, wall-mounted equipment, sockets,
  // large pieces of furniture and perimeter shadows.
  if(t<h*.3||height>h*.53||width>w*.49||height<h*.01||width<w*.006||
     width*height<w*h*.00025||base>=h-.01*h||height>2.1*width&&b-t>h*.38||
     (fill>.84&&height>h*.31&&width<h*.36)||l<.005*w||r>.995*w)continue;
  regions.push({l,r,t,b,base,index,poly,selected:b>=base-.023*h&&t<=base+.06*h&&
    height>h*.026&&width>w*.017})
 }
 const close=unit*1.18;
 // A scaffold can be a single silhouette or several crossing bars.
 const groups=[];
 for(const seed of regions){
  if(seed.used||!seed.selected)continue;
  const group=[seed];seed.used=true;
  for(let n=0;n<group.length;n++){
   const a=group[n];
   for(const b of regions){
    if(b.used||a.l>b.r+close||b.l>a.r+close||a.t>b.b+close||b.t>a.b+close)continue;
    group.push(b);b.used=true
   }
  }
  const l=min(...group.map(g=>g.l)),r=max(...group.map(g=>g.r)),t=min(...group.map(g=>g.t)),b=max(...group.map(g=>g.b));
  if(r-l>w*.55||b-t>h*.53||r-l<.028*w&&b-t<.065*h)continue;
  const span=r-l,base=line[min(w-1,round((l+r)/2))];
  if(base>=h||t>base)continue;
  const rows=[];
  for(const g of group){
   removed.push(g.index);
   for(let i=0;i<g.poly.length;i++){
    const [x,y]=g.poly[i],[u,v]=g.poly[(i+1)%g.poly.length];
    const count=ceil(abs(y-v))+1;
    for(let a=0;a<=count;a++){
     const d=round(y+(v-y)*a/count),s=x+(u-x)*a/count;
     for(let j=max(0,d-pad);j<=min(h-1,d+pad);j++){
      const edge=pad+Math.sqrt(max(0,pad*pad-(d-j)**2));
      const pair=rows[j]||(rows[j]=[w,0]);pair[0]=min(pair[0],s-edge);pair[1]=max(pair[1],s+edge)
     }
    }
   }
  }
  const tall=max(base-t,b-t),wide=span>h*.18;
  const end=min(h,round(max(b,base)+max(.8*span,.46*tall,.06*h)));
  const bottom=max(0,round(base-unit*1.8));
  // The wall contour ends at the skirting. Allow room for leaning bags
  // and feet which are projected onto the floor below it.
  for(let j=bottom;j<end;j++){
   const f=(j-bottom)/max(1,end-bottom),margin=pad*(wide?2:1.2)+f*min(.43*span,h*.15);
   const pair=rows[j]||(rows[j]=[w,0]);pair[0]=min(pair[0],l-margin);pair[1]=max(pair[1],r+margin)
  }
  for(let j=0;j<rows.length;j++)if(rows[j]){
   const p=rows[j],k=j*w;
   mask.fill(255,k+max(0,Math.floor(p[0])),k+min(w,ceil(p[1])))
  }
  groups.push({l,r,b:base,t,end})
 }
 // Floor patch statistics. Compare local brightness, color balance and
 // texture to robust midpoints, excluding edges and walls.
 const step=max(4,round(min(w,h)*.021)),cols=ceil(w/step),rows=ceil(h/step);
 const grid=[],tiles=[];
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const x=i*step,y=j*step;
  const mid=min(w-1,x+(step>>1)),base=line[mid];
  if(y<base+.028*h||x+step*.45>w||y+step*.12>h||abs(base-line[x])>.04*h)continue;
  let tone=0,red=0,blue=0,texture=0,n=0;
  for(let v=y;v<min(h,y+step);v+=2)for(let u=x;u<min(w-1,x+step);u+=2){
   const idx=4*(v*w+u),g=src[idx+1];
   tone+=g;red+=src[idx]-g;blue+=src[idx+2]-g;texture+=abs(src[idx+5]-g);n++
  }
  if(!n)continue;
  const key=j*cols+i,p={key,x,y,i,j,base,t:tone/n,r:red/n,b:blue/n,g:texture/n};
  tiles.push(p);grid[key]=p
 }
 if(tiles.length<15)return {mask,removed};
 const pool=tiles.filter(p=>!mask[p.y*w+p.x]);
 const ref=pool.length<24?tiles:pool;
 const median=fn=>ref.map(fn).sort((a,b)=>a-b)[ref.length>>1];
 const T=median(p=>p.t),R=median(p=>p.r),B=median(p=>p.b),G=median(p=>p.g);
 const delta=max(28,median(p=>abs(p.t-T))*2.35);
 const chroma=max(10,median(p=>abs(p.r-R)+abs(p.b-B))*3.6);
 for(const p of tiles){
  const lum=abs(p.t-T),color=abs(p.r-R)+abs(p.b-B);
  p.odd=lum>delta||color>chroma||p.g<G*.45&&lum>delta*.68;
  p.strong=lum>delta*1.4||color>chroma*1.45;
 }
 const moves=[-cols,cols,-1,1];
 for(const seed of tiles){
  if(!seed.odd||seed.seen)continue;
  seed.seen=true;let strong=0,near=false;
  const cluster=[seed];
  for(let k=0;k<cluster.length;k++){
   const p=cluster[k];
   if(p.strong)strong++;
   if(groups.some(o=>p.x>o.l-step*4&&p.x<o.r+step*4&&p.y<o.end+step*3))near=true;
   for(const m of moves){
    const n=grid[p.key+m];
    if(n?.odd&&!n.seen&&abs(n.i-p.i)<2){n.seen=true;cluster.push(n)}
   }
  }
  if(cluster.length<3||cluster.length>tiles.length*.44||strong<(near?1:max(4,.42*cluster.length)))continue;
  const l=min(...cluster.map(p=>p.x)),r=max(...cluster.map(p=>p.x+step)),t=min(...cluster.map(p=>p.y)),b=max(...cluster.map(p=>p.y+step));
  if(!near&&(r-l>w*.3||b-t<step*2||r-l<step*2||furnished&&(l<w*.14||r>w*.86)))continue;
  for(const p of cluster){
   const d=round(step*(near?1.55:1.0));
   for(let j=max(0,p.y-d,round(p.base));j<min(h,p.y+step+d);j++){
    mask.fill(255,j*w+max(0,p.x-d),j*w+min(w,p.x+step+d))
   }
  }
 }
 return {mask,removed:removed.sort((a,b)=>a-b)}
}
