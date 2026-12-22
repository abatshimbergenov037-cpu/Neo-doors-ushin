// Local fallback for a single wall photographed approximately straight on.
// Flood smooth regions using colour gradients; match disconnected patches
// under different illumination in a luminance/chrominance space.
function findWallMask(data,w,h){
 const n=w*h,mask=new Uint8ClampedArray(n);
 if(w<10||h<10||data.length<4*n)return {mask,confidence:0};
 const make=()=>new Float32Array(n),Y=make(),U=make(),V=make(),scratch=make(),edge=make();
 const max=Math.max, min=Math.min, abs=Math.abs;
 for(let p=0;p<n;p++){
  const i=4*p,r=data[i],g=data[i+1],b=data[i+2];
  Y[p]=.27*r+.62*g+.11*b;U[p]=r-g;V[p]=b-g
 }
 for(const a of [Y,U,V]){
  for(let i=0;i<n;i++){
   const x=i%w;
   scratch[i]=(a[x?i-1:i]+2*a[i]+a[x<w-1?i+1:i])*.25
  }
  for(let i=0;i<n;i++)a[i]=(scratch[i>=w?i-w:i]+2*scratch[i]+scratch[i<n-w?i+w:i])*.25
 }
 function contrast(i,j){
  return abs(Y[i]-Y[j])+.43*(abs(U[i]-U[j])+abs(V[i]-V[j]))
 }
 const hist=new Uint32Array(256);
 for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p++){
  const a=contrast(x?p-1:p,x<w-1?p+1:p),b=contrast(y?p-w:p,y<h-1?p+w:p);
  const c=max(a,b)+.28*min(a,b);
  edge[p]=c;hist[min(255,c|0)]++
 }
 let q=0;for(let tally=0;q<255&&tally<n*.24;q++)tally+=hist[q];
 const threshold=min(19,4+q*1.22);
 // Look for long nearly horizontal or vertical creases at the image perimeter.
 // Subtract neighbouring gradients to ignore texture and slow changes in light.
 function border(vertical,reverse){
  const a=vertical?h:w,b=vertical?w:h,step=vertical?1:w;
  const limit=Math.round(b*(vertical ? .225:reverse ? .38:.29));
  const pitch=max(1,Math.round(a/70)), shift=vertical ? .17:.255;
  const lane=new Uint8Array(n),base=min(16,2.4+q*.84);
  for(let x=1;x<a-1;x+=pitch)for(let y=5;y<min(b-5,limit+a*shift*.51);y++){
   const p=vertical?x*w+(reverse?b-1-y:y):(reverse?b-1-y:y)*w+x;
   const d=contrast(p-step*2,p+step*2);
   const near=.5*(contrast(p-step*5,p-step*2)+contrast(p+step*5,p+step*2));
   const v=d-.77*near;
   if(v>base)lane[x*b+y]=min(255,(v-base)*17+97);
  }
  const minSpan=a*(vertical ? .36:.42)/pitch;
  let best=0,m=0,c=0;
  const ustep=new Int32Array(a),bits=new Int16Array(a),mid=a*.5;
  const dmax=Math.ceil(a*shift/4)*4;
  for(let delta=-dmax;delta<=dmax;delta+=4){
   const slope=delta/a;
   let count=0;
   for(let x=1;x<a-1;x+=pitch){
    const offset=Math.round(slope*(x-mid));
    ustep[count]=x*b+offset;
    bits[count++]=1<<((x*8/a)|0)
   }
   for(let y=5;y<limit;y+=vertical?1:2){
    let score=0,spread=0,on=0;
    for(let k=0;k<count;k++){
     const v=lane[ustep[k]+y];
     if(v){score+=v;on++;spread|=bits[k]}
    }
    if(on<minSpan||!(spread&3)||!(spread&192))continue;
    // The top of a sofa can resemble a skirting board. Require evidence
    // near at least one outside edge for a floor boundary.
    if(reverse&&!vertical&&!(spread&129))continue;
    const value=(score+on*114)*pitch/(a*369);
    if(value>best){best=value;m=slope;c=y}
   }
  }
  const accept=best>(vertical ? .47:reverse ? .32:.29);
  if(!accept)return [0,-2,0,0];
  let from=0;
  if(vertical){
   // A vertical object such as a tall cabinet can look like a corner.
   // Do not project its edge beyond the top of the detected object.
   for(let x=1;x<a-1;x+=pitch){
    const j=Math.round(c+m*(x-mid));
    if(lane[x*b+j]&&lane[(x+pitch)*b+j]){from=max(0,x-pitch);break}
   }
  }
  return [m,c-m*a*.5,best,from]
 }
 const top=border(false,false),base=border(false,true),left=border(true,false),right=border(true,true);
 const skip=new Uint8Array(n);
 for(let i=0;i<n;i++){
  const x=i%w,y=(i/w)|0;
  if(y<top[0]*x+top[1]||h-y-1<base[0]*x+base[1]||y>=left[3]&&x<left[0]*y+left[1]||y>=right[3]&&w-x-1<right[0]*y+right[1])skip[i]=1
 }
 const labels=new Int32Array(n),fifo=new Int32Array(n);
 let candidates=[],core;
 for(let attempt=0;attempt<2;attempt++){
  const limit=threshold*(attempt?2:1);
  labels.fill(0);candidates=[];
  for(let i=0;i<n;i++)if(skip[i]||edge[i]>limit)labels[i]=-1;
  let id=0;
  for(let i=0;i<n;i++){
   if(labels[i])continue;
   let length=1,xmin=w,xmax=0,ymin=h,ymax=0,weight=0,l=0,u=0,v=0,sq=0,flat=0;
   fifo[0]=i;labels[i]=++id;
   for(let k=0;k<length;k++){
    const p=fifo[k],x=p%w,y=(p/w)|0;
    xmin=min(x,xmin);xmax=max(x,xmax);ymin=min(y,ymin);ymax=max(y,ymax);
    const dx=(x/w-.5)*1.8,dy=(y/h-.36)*2.68;
    weight+=max(0,1-dx*dx-dy*dy);
    const z=Y[p];l+=z;sq+=z*z;u+=U[p];v+=V[p];flat+=edge[p];
    if(x>0&&!labels[p-1]){labels[p-1]=id;fifo[length++]=p-1}
    if(x<w-1&&!labels[p+1]){labels[p+1]=id;fifo[length++]=p+1}
    if(y>0&&!labels[p-w]){labels[p-w]=id;fifo[length++]=p-w}
    if(y<h-1&&!labels[p+w]){labels[p+w]=id;fifo[length++]=p+w}
   }
   if(length<max(8,n*.00012))continue;
   l/=length;u/=length;v/=length;flat/=length;
   const sigma=Math.sqrt(max(0,sq/length-l*l));
   const score=(weight+.03*length)*(.5+(xmax-xmin)/w)*(.52+.48*min(1,max(0,(l-12)/78)))*(l>=250 ? .6:1)*(ymin<h*.42?1:.42);
   candidates.push({id,length,xmin,xmax,ymin,ymax,score,l,u,v,sigma,flat});
  }
  candidates.sort((a,b)=>b.score-a.score);core=candidates[0];
  if(core&&core.length>n*.054&&core.score>n*.014)break;
 }
 if(!core)return {mask,confidence:0};
 const selected=new Set([core.id]);
 const yTop=core.ymin/h,yEnd=core.ymax/h;
 const dc=(l,u,v)=>{
  const factor=max(.65,min(1.35,(l+50)/(core.l+50)));
  return Math.hypot(u-core.u*factor,v-core.v*factor)
 };
 for(const c of candidates){
  if(c===core||c.length<n*.00045)continue;
  if(c.ymin/h>min(.79,yEnd+.095)||c.ymax/h<max(.16,yTop-.04))continue;
  if(c.ymin/h>.64&&c.ymax/h>.88||c.ymin/h<.06&&c.ymax/h<.27)continue;
  if(c.length<n*.002&&c.flat>core.flat*2+1.5)continue;
  if(c.xmax<core.xmax-3&&c.xmin>core.xmin+3&&c.ymax<core.ymax-3&&c.ymin>core.ymin+3&&c.length<.012*n)continue;
  const overlap=Math.max(0,Math.min(core.xmax,c.xmax)-Math.max(core.xmin,c.xmin));
  const allowed=overlap<.12*w?12:16;
  if(dc(c.l,c.u,c.v)<allowed&&abs(c.l-core.l)<max(45,core.sigma*2.4)&&c.l>30&&c.l<249)selected.add(c.id)
 }
 let count=0;
 for(let i=0;i<n;i++)if(selected.has(labels[i])){mask[i]=255;fifo[count++]=i}
 const seeds=count;
 for(let k=0,layer=0;layer<7&&k<count;layer++){
  const end=count;
  for(;k<end;k++){
   const p=fifo[k],x=p%w;
   for(let d=0;d<4;d++){
    const t=d===0?p-w:d===1?p+w:d===2?x?p-1:-1:x<w-1?p+1:-1;
    if(t<0||t>=n||skip[t]||mask[t]||contrast(t,p)>min(31,threshold*1.35+7))continue;
    if(edge[t]>threshold*(layer<2?4:2.6)||dc(Y[t],U[t],V[t])>24)continue;
    mask[t]=255;fifo[count++]=t
   }
  }
 }
 // Recover sun patches and modest gradients enclosed by known wall pixels.
 // Hard high-contrast borders and rectangular openings stay excluded.
 const seen=new Uint8Array(n);
 for(let i=0;i<n;i++){
  if(mask[i]||seen[i])continue;
  let length=1,open=false,bottom=0,top=h,xmin=w,xmax=0,lum=0,peak=0,strong=0,cDiff=0;
  fifo[0]=i;seen[i]=1;
  for(let k=0;k<length;k++){
   const p=fifo[k],y=p/w|0,x=p-y*w;
   if(!x||!y||x===w-1||y===h-1||skip[p])open=true;
   if(!open){
    bottom=max(bottom,y);top=min(top,y);xmin=min(xmin,x);xmax=max(xmax,x);
    lum+=Y[p];peak=max(peak,edge[p]);if(edge[p]>37)strong++;
    cDiff+=dc(Y[p],U[p],V[p])
   }
   if(x>0&&!mask[p-1]&&!seen[p-1]){seen[p-1]=1;fifo[length++]=p-1}
   if(x<w-1&&!mask[p+1]&&!seen[p+1]){seen[p+1]=1;fifo[length++]=p+1}
   if(y>0&&!mask[p-w]&&!seen[p-w]){seen[p-w]=1;fifo[length++]=p-w}
   if(y<h-1&&!mask[p+w]&&!seen[p+w]){seen[p+w]=1;fifo[length++]=p+w}
  }
  if(open||length>n*.048)continue;
  const density=length/((bottom-top+1)*(xmax-xmin+1));
  const sun=density<.79&&lum/length>core.l+20&&peak<96&&strong<.25*length;
  const soft=density<.85&&lum/length>core.l-12&&peak<70&&strong<.13*length;
  if(length<6&&peak<20||cDiff/length<28&&(sun||soft)){
   for(let j=0;j<length;j++){mask[fifo[j]]=255;count++}
  }
 }
 const blur=new Uint8ClampedArray(n);
 for(let i=0;i<n;i++)blur[i]=(mask[i%w?i-1:i]+6*mask[i]+mask[i%w<w-1?i+1:i])/8;
 for(let i=0;i<n;i++)mask[i]=(blur[i>=w?i-w:i]+6*blur[i]+blur[i<n-w?i+w:i])/8;
 let confidence=min(1,core.length/(n*.19))*min(1,core.score/(n*.062))*(.45+.55*seeds/count);
 if(count>.84*n||core.ymin>h*.42||core.ymax<h*.33)confidence*=.46;
 return {mask,confidence:min(.88,confidence)}
}
