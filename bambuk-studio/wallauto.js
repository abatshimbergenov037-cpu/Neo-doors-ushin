// Read the room locally. Fit long coherent luminance transitions, then
// vectorize the remaining non-wall islands as individually editable cutouts.
function traceDetect(imageData,slots,index=0){
 const {width:w,height:h,data}=imageData,n=w*h,{min,max,abs,round}=Math;
 const {mask,confidence}=findWallMask(data,w,h),quad=wallCorners(mask,w,h);
 const home=slots[index]??slots[0],main=points=>({planes:[{points,slot:home}],holes:[]});
 const fallback=()=>main(traceSimple(quad)?quad:[[.06,.1],[.94,.1],[.94,.82],[.06,.82]]);
 if(!confidence||w<60||h<60)return fallback();
 const slope=new Float32Array(n),y=new Float32Array(n),top=new Float32Array(n),edge=new Float32Array(n);
 for(let k=0;k<n;k++)y[k]=.28*data[4*k]+.57*data[4*k+1]+.15*data[4*k+2];
 for(let j=5;j<h-5;j++)for(let i=3;i<w-3;i++){
  const k=j*w+i;
  let d=0,b=0;
  for(let p=k-2;p<=k+2;p++){
   d+=y[p+w*2]-y[p-w*2];
   b+=y[p+w*4]-y[p+w*2]+y[p-w*2]-y[p-w*4]
  }
  const g=(d-.6*b)/5;
  top[k]=min(1,max(0,(abs(g)-3.3)/9))*(g>=0?1:.89);
  slope[k]=min(1,max(0,(abs(y[k-2]-y[k+2])-3.5)/9));
  edge[k]=min(1,max(0,((y[k-w*2]-y[k+w*2])-3)/20))
 }
 // Look primarily across the width of the picture. A lamp, sofa, or
 // window can occlude the line, so contiguous support isn't mandatory.
 function fit(values,lower){
  const base=lower ? .55:0,end=lower ? .97:.36;
  let best=0,chosen=null;
  const step=max(1,round(w/160)),offs=new Int32Array(w);
  for(let dy=-round(w*.24);dy<round(w*.24);dy+=3){
   const m=dy/w;
   for(let i=3;i<w-3;i+=step)offs[i]=round(m*(i-w*.5))*w+i;
   for(let mid=round(h*base)+4;mid<h*end;mid++){
    let sum=0,lo=w,hi=0,streak=0,longest=0;
    for(let i=3;i<w-3;i+=step){
     const p=mid*w+offs[i];
     if(!values[p]||!lower&&!mask[p+8*w]){streak=0;continue}
     if(lower&&(!mask[p-w*4]||mask[p+w*4]))continue;
     const value=values[p]*(1-.95*abs(i/w-.5));
     sum+=value;if(value>.26){streak+=step;longest=max(streak,longest)}else streak=0;if(value>.26){lo=min(lo,i);hi=i}
    }
    if(longest<w*.065||hi<w*.45||lo>w*.55)continue;
    if(lower&&mid<.7*h&&max(quad[2][1],quad[3][1])>.72)continue;
    const score=sum*step/w*(1-abs(m))*(.68+2.5*min(longest/w,.3));
    if(score>best){best=score;chosen={m,b:mid-m*w*.5,score,lo,hi}}
   }
  }
  return best>(lower ? .095:.19)?chosen:null
 }
 let up=fit(top,false),down=fit(edge,true);
 const lerp=(a,b,t)=>a+(b-a)*t;
 const at=(line,x)=>line.m*x+line.b;
 const topAt=x=>up?at(up,x):h*lerp(quad[0][1],quad[1][1],x/w);
 const floorAt=x=>down?at(down,x):h*lerp(quad[3][1],quad[2][1],x/w);
 // Test for a meeting with a rising ceiling and descending baseboard.
 // The ceiling may leave the frame before reaching the image margin.
 const corners=[];
 for(const dir of [-1,1]){
  if(!up||slots.length<2||up.score>.67)break;
  let best=0,choice;
  for(let x=round(.08*w);x<=w*.44;x+=2){
   const a=dir<0?x:w-x,b=topAt(a);
   if(abs(a-(dir<0?up.lo:up.hi))>.135*w||dir<0&&up.lo<.04*w||dir>0&&up.hi>.96*w)continue;
   if(b<.03*h||b>.38*h)continue;
   const L=min(x,round(.36*w));
   let front=0,beyond=0;
   for(let d=1;d<=min(.17*w,L);d+=2){
    const u=a-dir*d,v=a+dir*d;
    front+=top[round(topAt(u))*w+u]||0;beyond+=top[round(topAt(v))*w+v]||0
   }
   if(beyond>front*1.4&&beyond>w*.025)continue;
   for(let rate=.05;rate<7;rate=rate*1.06+.008){
    if(abs(-dir*rate-up.m)<.085)continue;
    const len=min(L,Math.floor((b-4)/rate));
    if(len<5||len*(1+rate)<.065*w)continue;
    let count=0,extent=0;
    for(let d=1;d<len;d++){
     const p=round(b-d*rate)*w+a+dir*d;
     if(!mask[p+6*w])continue;
     const v=max(top[p],.91*top[p-w],.91*top[p+w],rate>.32?max(slope[p],slope[p-1],slope[p+1]):0);
     count+=v;if(v>.35)extent=d
    }
    const ratio=count/len;
    if(ratio<.56||extent<len*.57)continue;
    const span=min(.2*w,len*Math.sqrt(1+rate*rate));
    const score=span*(ratio-.20)+min(w*.04,.5*front)-beyond*.6-abs(a-(dir<0?up.lo:up.hi))*.3;
    if(score>best){best=score;choice={dir,a,b,rate,len,ratio}}
   }
  }
  if(best<w*.045||!choice)continue;
  const {a,b,rate}=choice;
  const c=floorAt(a);
  let bestFloor=0,r=(c-h*.5)/max(h*.16,b)*rate;
  for(let m=.04;m<7;m=m*1.06+.012){
   const len=min(dir<0?a:w-a,Math.floor((h-c-6)/m));
   if(len<7||len*(1+m)<.045*w)continue;
   let sum=0;
   for(let d=1;d<len;d++){
    const p=round(c+d*m)*w+a+dir*d;
    sum+=max(edge[p],.85*edge[p-w],.85*edge[p+w])
   }
   const score=(sum/len-.42)*min(.19*w,len*Math.sqrt(1+m*m));
   if(score>bestFloor){bestFloor=score;r=m}
  }
  if(rate<.18&&bestFloor<w*.012)continue;
  if(rate<.5){
   // Prefer the visible smooth-wall limit over patterns on a tiled floor.
   const bottomSlopes=[],topSlopes=[];
   for(let i=dir<0?3:w-4;abs(i-a)>min(.05*w,.4*abs(a-(dir<0?0:w)));i-=dir){
    let j=h-1;
    while(j>.5*h&&mask[j*w+i]<128)j--;
    const d=abs(i-a),m=(j-c)/d;if(m>0&&m<rate*2)bottomSlopes.push(m);
    let best=0,selected;
    for(let t=max(4,round(b-d*.5));t<b;t++){
     const rank=top[t*w+i]-.45*abs((b-t)/d-rate);
     if(rank>best){best=rank;selected=(b-t)/d}
    }
    if(best>.63)topSlopes.push(selected)
   }
   if(bottomSlopes.length>.035*w)r=bottomSlopes.sort((a,b)=>a-b)[Math.floor(bottomSlopes.length*.27)];
   if(topSlopes.length>.06*w)choice.rate=topSlopes.sort((a,b)=>a-b)[Math.floor(topSlopes.length*.22)]
  }
  corners.push({...choice,c,r})
 }
 // A short diagonal return between two flatter walls leaves two
 // slope changes. Fit the outer ceiling and baseboard independently
 // and accept a break only when their endpoints are in agreement.
 const bays=[];
 for(const side of corners){
  const {dir,a,rate,r}=side,origin=dir<0?0:w-1,L=abs(origin-a);
  if(!down||rate>.52||r>.55||L<.15*w||slots.length<=1+corners.length+bays.length)continue;
  function outer(base){
   const sign=base?-1:1,values=base?edge:top;
   const start=base?side.c+r*L:side.b-rate*L;
   const scoreAt=(u,v)=>{
    const p=round(v)*w+origin-dir*u;
    if(!mask[p+sign*6*w])return 0;
    const strength=max(values[p]||0,.8*(values[p+w]||0),.8*(values[p-w]||0));
    if(!base)return strength;
    return strength*(mask[p-2*w]&& !mask[p+2*w]?1:0.28)
   };
   let best=0,fit;
   for(let slope=-.08;slope<=.25;slope+=1/L){
    for(let y0=round(start-h*.06);y0<start+h*.06;y0++){
     let sum=0;
     for(let u=4;u<L*.65;u+=2)sum+=scoreAt(u,y0+sign*slope*u);
     if(sum>best){best=sum;fit={slope,y0}}
    }
   }
   if(best<.16*L)return;
   const line=u=>fit.y0+sign*fit.slope*u;
   let k=0,total=0,maxSum=0;
   for(let u=4;u<L;u++){
    total+=scoreAt(u,line(u))-.53;
    if(total>maxSum){maxSum=total;k=u}
   }
   if(k<L*.36||k>L*.95)return;
   return {line,k,slope:fit.slope,scoreAt}
  }
  const t=outer(false),f=outer(true);
  if(!t||!f||abs(t.k-f.k)>.15*L)continue;
  const k=round(.35*t.k+.65*f.k),z=origin-dir*k;
  const b=t.line(k),c=f.line(k);
  let best=0,x;
  for(let j=max(k+.028*w,L-.07*w);j<L+.06*w;j+=1){
   const px=round(origin-dir*j),d=abs(px-z);
   const m=(topAt(px)-b)/d,q=(c-floorAt(px))/d;
   if(m<t.slope+.11||q<f.slope+.08||m>1.4||q>1.4)continue;
   let ts=0,fs=0;
   for(let u=0;u<d;u++){
    ts+=t.scoreAt(k+u,b+m*u);
    fs+=f.scoreAt(k+u,c-q*u)
   }
   if(ts/d<.52||fs/d<.09&&ts/d<.76)continue;
   const score=(ts+fs)/d-.11*abs(j-L)/L;
   if(score>best){best=score;x=px}
  }
  if(best<.76)continue;
  bays.push({a:x,b:topAt(x),c:floorAt(x),dir,z,rate:(topAt(x)-b)/abs(z-x),r:(c-floorAt(x))/abs(z-x),bay:true});
  Object.assign(side,{a:z,b,c,rate:t.slope,r:f.slope})
 }
 const inner=bays.concat(corners);
 const left=inner.find(t=>t.dir<0),right=inner.find(t=>t.dir>0);
 const map=(x,y)=>[max(0,min(1,x/w)),max(0,min(1,y/h))];
 const x0=left?.a??quad[0][0]*w,x1=right?.a??quad[1][0]*w;
 const x2=right?.a??quad[2][0]*w,x3=left?.a??quad[3][0]*w;
 const face=[map(x0,topAt(x0)),map(x1,topAt(x1)),map(x2,floorAt(x2)),map(x3,floorAt(x3))];
 if(!traceSimple(face)||min(x1-x0,x2-x3)<.12*w||face[3][1]-face[0][1]<.21||face[2][1]-face[1][1]<.21)return fallback();
 const result=main(face),seenSlots=new Set([home]);
 for(const {a,b,c,dir,rate,r,z=dir<0?0:w,bay} of corners.concat(bays)){
  const d=abs(z-a);
  const points=[map(a,b)];
  if(b-rate*d<-1)points.push(map(a+dir*b/rate,0));
  points.push(map(z,b-rate*d),map(z,c+r*d));
  if(c+r*d>h+1)points.push(map(a+dir*(h-c)/r,h));
  points.push(map(a,c));
  const slot=bay?slots.find(k=>!seenSlots.has(k)):slots[(index+dir+slots.length)%slots.length];
  if(!seenSlots.has(slot)&&traceSimple(points)){result.planes.push({points,slot});seenSlots.add(slot)}
 }
 const cut=new Uint8Array(n),floor=new Int32Array(w),pad=2;
 for(let i=0;i<w;i++){
  const side=corners.find(t=>t.dir*(i-t.a)>0)||(i<x0?left:i>x1?right:null);
  const u=side?side.b-side.rate*abs(i-side.a):topAt(i);
  const v=side?side.c+side.r*abs(i-side.a):floorAt(i);
  const l=side?0:min(x0,x3),r=side?w:max(x1,x2);
  if(i<l||i>r)continue;
  if(side&&v>floorAt(i)+pad){
   // Continue down a smooth side wall until the skirting line; the
   // horizontal mask below the front wall can truncate this region.
   const before=round(floorAt(i)-h*.09)*w+i;
   if(mask[before])for(let j=round(floorAt(i)-h*.085);j<min(h-2,v);j++)
    if(abs(y[j*w+i]-y[before])<25&&edge[j*w+i]<.5)mask[j*w+i]=255
  }
  floor[i]=min(h,Math.ceil(v)-3);
  for(let j=max(0,Math.floor(u)+1);j<min(h,Math.ceil(v)-3);j++)if(mask[j*w+i]<128)cut[j*w+i]=1
 }
 // Emit the directed exposed grid edges, keeping solid pixels on the right.
 const pitch=w+1,bits=new Uint8Array(pitch*(h+1)),moves=[1,pitch,-1,-pitch];
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k++){
  if(!cut[k])continue;
  const p=k+j;
  if(!j||!cut[k-w])bits[p]|=1;
  if(i===w-1||!cut[k+1])bits[p+1]|=2;
  if(j===h-1||!cut[k+w])bits[p+1+pitch]|=4;
  if(!i||!cut[k-1])bits[p+pitch]|=8
 }
 const contours=[];
 // Fixtures with a wall-coloured face may contribute only a U-shaped
 // outline. Close shallow concavities of small isolated fixtures.
 function convex(path){
  const sorted=path.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  function chain(points){
   const hull=[];
   for(const p of points){
    while(hull.length>=2){
     const a=hull.at(-2),b=hull.at(-1);
     if((b[0]-a[0])*(p[1]-a[1])>(b[1]-a[1])*(p[0]-a[0]))break;
     hull.pop()
    }
    hull.push(p)
   }
   hull.pop();return hull
  }
  return chain(sorted).concat(chain(sorted.reverse()))
 }
 for(let start=0;start<bits.length;start++)while(bits[start]){
  let p=start,d=31-Math.clz32(bits[p]),area=0,xlow=w,xhigh=0,ylow=h,yhigh=0;
  const path=[];
  do{
   const i=p%pitch,j=p/pitch|0;
   xlow=min(xlow,i);xhigh=max(xhigh,i);ylow=min(ylow,j);yhigh=max(yhigh,j);
   path.push([i/w,min(h,j+(j===floor[i]||j===floor[i-1]?5:0))/h]);
   bits[p]&=~(1<<d);p+=moves[d];
   if(d&1)area+=d===1?i:-i;
   d=bits[p]&(1<<((d+1)%4))?(d+1)%4:bits[p]&(1<<d)?d:(d+3)%4
  }while(p!==start&&bits[p]&&path.length<n*3)
  if(p!==start||area<max(22,.00022*n)||area>.54*n||min(xhigh-xlow,yhigh-ylow)<4)continue;
  if(area/(xhigh-xlow)<3||area/(yhigh-ylow)<3)continue;
  if(path.length>4096){
   const step=Math.ceil(path.length/4096),len=Math.ceil(path.length/step);
   for(let i=1;i<len;i++)path[i]=path[i*step];
   path.length=len
  }
  path.push(path[0]);
  for(const tolerance of [1.65,2.6,4.2,7,10]){
   let points=traceSimplify(path,w,h,tolerance).slice(0,-1);
   if(xhigh-xlow<w*.21&&yhigh-ylow<h*.21&&yhigh<h*.65&&area>.0006*n&&points.length>10)points=convex(points);
   if(points.length<=128&&traceSimple(points)){contours.push({points,area});break}
  }
 }
 contours.sort((a,b)=>b.area-a.area);
 result.holes=contours.slice(0,35).map(c=>c.points);
 return result
}
