// Perspective-aware texture quilting on the visible floor. Read only the
// unmasked source. The protected skirting and the walls never become donors.
function cleanFloor16(src,out,mask,w,h,line){
 const {min,max,abs,round,floor}=Math,n=w*h,scale=min(w,h)/720;
 let first=h,left=w,right=0,todo=0;
 const d=new Uint16Array(n),lum=new Uint8Array(n),pad=max(1,round(5*scale));
 const hist=new Uint32Array(256),tones=new Float32Array(w);
 let count=0;
 for(let x=0;x<w;x++)for(let y=max(0,Math.ceil(line[x]));y<h;y++){
  const i=y*w+x;
  if(mask[i]){left=min(left,x);right=max(right,x);first=min(first,y);todo++;continue}
  const j=4*i;
  const l=(src[j]*3+src[j+1]*6+src[j+2]+5)/10|0;
  lum[i]=l;hist[l]++;count++;
  d[i]=y>=line[x]+pad?min(x+1,w-x,h-y,y+1):0
 }
 if(!todo)return;
 const reach=max(20,floor(.26*w)),cols=new Float64Array(w+1),pop=new Uint32Array(w+1);
 for(let x=0;x<w;x++){
  cols[x+1]=cols[x];pop[x+1]=pop[x];
  for(let y=max(0,Math.ceil(line[x]));y<h;y++)if(!mask[x+y*w]){cols[x+1]+=lum[x+y*w];pop[x+1]++}
 }
 for(let x=0;x<w;x++){
  const a=max(0,x-reach),b=min(w,x+reach);
  tones[x]=(cols[b]-cols[a]+.002*cols[w])/(pop[b]-pop[a]+.002*count||1)
 }
 if(!count){
  // No visible texture. Keep the room boundary and synthesize neutral shading.
  for(let x=left;x<=right;x++)for(let y=max(0,Math.ceil(line[x]));y<h;y++){
   const j=4*(x+y*w),v=118+round(22*(y-line[x])/max(h-line[x],1));
   out[j]=v+3;out[j+1]=v;out[j+2]=v-5
  }
  return
 }
 function quantile(f){
  let target=count*f;
  for(let i=0;i<256;i++)if((target-=hist[i])<=0)return i;
  return 255
 }
 const median=quantile(.5),spread=max(16,quantile(.8)-quantile(.2));
 // Chessboard distance bounds a clean sample square even at sloped edges.
 const low=min(median-2,max(8,median-1.75*spread));
 for(let j=1;j<h;j++){
  let i=j*w+1;
  for(let x=1;x<w-1;x++,i++)if(d[i])
   d[i]=lum[i]<low?0:min(d[i],1+min(d[i-1],d[i-w-1],d[i-w],d[i-w+1]))
 }
 let peak=0;
 for(let j=h-2;j>=0;j--){
  let i=j*w+w-2;
  for(let x=w-2;x>0;x--,i--)if(d[i]){
   d[i]=min(d[i],1+min(d[i+1],d[i+w-1],d[i+w],d[i+w+1]));
   peak=max(d[i],peak)
  }
 }
 const R=min(max(7,round(25*scale)),floor((peak-pad)/1.5));
 if(R<4){
  // A very thin or fragmented floor has no complete patch to sample.
  const free=[];
  for(let i=0;i<n;i++)if(!mask[i]&&floor(i/w)>=line[i%w])free.push(4*i);
  for(let x=left;x<=right;x++)for(let y=max(0,Math.ceil(line[x]));y<h;y++){
   const j=4*(x+y*w),s=free[((x*7+y*11)>>>0)%free.length];
   if(mask[j/4])for(let c=0;c<3;c++)out[j+c]=src[s+c]
  }
  return
 }
 const margin=max(2,round(.19*R)),step=2*(R-margin),hop=max(1,floor(R/8));
 const known=new Uint8Array(n),visit=new Uint16Array(n),bank=[];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=y*w+x;
  if(y>=line[x]&&!mask[i])known[i]=1;
  if(d[i]>R+pad&&x%hop===0&&y%hop===0)bank.push(i)
 }
 if(!bank.length)return;
 let rng=1237129;
 const random=()=>((rng=Math.imul(1664525,rng)+1013904223|0)>>>0)/4294967296;
 const horiz=.47*h,cy=.5*w,positions=[],vals=[];
 const stride=max(2,round(R/7)),tries=min(bank.length,min(160,max(20,round(750000/max(todo,1)*10))));
 for(let my=first+R-margin;my<h+R;my+=step)for(let mx=left+R-margin;mx<=right+R;mx+=step){
  const x0=max(0,mx-R),x1=min(w,mx+R),y0=max(0,my-R),y1=min(h,my+R);
  let missing=false;
  positions.length=0;vals.length=0;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
   const i=y*w+x;
   if(!known[i]){if(mask[i]&&y>=line[x])missing=true;continue}
   if((y-y0)%stride||(x-x0)%stride)continue;
   positions.push(x-mx,y-my);vals.push((out[4*i]*3+out[4*i+1]*6+out[4*i+2])*.1)
  }
  if(!missing)continue;
  let best=Infinity,bx,by,bk,bs,bi;
  const z=max(.18*h,my-horiz);
  for(let trial=0;trial<tries;trial++){
   const i=bank[tries===bank.length?trial:floor(random()*bank.length)];
   const sx=i%w,sy=floor(i/w),avail=(d[i]-pad-1)/R;
   const k=min(1.25,max(.77,(sy-horiz)/z),avail);
   const slant=max(-avail+k,min(avail-k,((sx-cy)-(mx-cy)*k)/z));
   let cost=0,L=0,S=0;
   for(let q=0;q<vals.length;q++){
    const dx=positions[2*q],dy=positions[2*q+1],key=i+round(dx*k+dy*slant)+w*round(dy*k);
    const delta=min(70,abs(lum[key]-vals[q]));cost+=delta*delta
   }
   for(let r=-2;r<=2;r++)for(let t=-2;t<=2;t++){const f=lum[i+round(t*.38*R)+w*round(r*.38*R)];L+=f;S+=f*f}
   cost=.41*cost/max(1,vals.length)+.12*(L*.04-median)**2-1.1*min(S/25-(L/25)**2,spread*spread*.47)+20*abs(sx-mx)/w+620*((sy-my)/max(h*.36,z))**2+150*visit[i];
   if(cost<best){best=cost;bx=sx;by=sy;bk=k;bs=slant;bi=i}
  }
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)visit[bi+hop*(a+w*b)]++;
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
   const i=x+y*w;
   if(!mask[i]||y<line[x])continue;
   const dx=x-mx,dy=y-my,u=bx+dx*bk+dy*bs,v=by+dy*bk;
   const a=floor(u),b=floor(v),tx=u-a,ty=v-b;
   const alpha=known[i]?min(1,(x-x0+.5)/(2*margin),(y-y0+.5)/(2*margin)):1;
   const j=4*(a+w*b),gain=max(.65,min(1.2,(tones[x]+24)/(tones[bx]+24)));
   for(let c=0;c<3;c++){
    const p=j+c,near=src[p]*(1-tx)+src[p+4]*tx,far=src[p+w*4]*(1-tx)+src[p+4+w*4]*tx;
    out[4*i+c]=(1-alpha)*out[4*i+c]+alpha*gain*((1-ty)*near+ty*far)
   }
   known[i]=1
  }
 }
}
