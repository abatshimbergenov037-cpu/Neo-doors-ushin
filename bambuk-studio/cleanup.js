// Wall, skirting and floor are reconstructed independently, in local image space.
function cleanBase16(trace,w,h){
 const line=new Float32Array(w);
 for(const {points} of trace.planes){
  for(let i=0;i<points.length;i++){
   const [a,b]=points[i],[c,d]=points[(i+1)%points.length];
   const first=Math.max(0,Math.ceil(Math.min(a,c)*w-.5)),end=Math.min(w,Math.ceil(Math.max(a,c)*w-.5));
   for(let x=first;x<end;x++){
    const y=(b+(d-b)*((x+.5)/w-a)/(c-a))*h;
    line[x]=Math.max(line[x],Math.min(h,y))
   }
  }
 }
 let last=-1;
 for(let x=0;x<w;x++)if(line[x]>0){
  for(let j=last+1;j<x;j++)line[j]=last<0?line[x]:line[last]+(line[x]-line[last])*(j-last)/(x-last);
  last=x
 }
 line.fill(last<0 ? .84*h : line[last],last+1);
 return line
}
function cleanRestore16(img,trace,mask,source){
 const w=img.width,h=img.height,ctx=buffer(w,h),base=cleanBase16(trace,w,h);
 const data=source||rgb(img),src=data.data,out=new Uint8ClampedArray(src);
 const trim=Math.max(2,Math.round(h*.029)),line=base.map(y=>Math.min(h,Math.ceil(y)+trim));
 // Diffuse the low-frequency wall light across the selection. At coarse
 // scales a solid edge is much more reliable than a single exposed pixel.
 const W=Math.ceil(w/4),H=Math.ceil(h/4),field=new Float32Array(W*H*4);
 for(let x=0;x<w;x++)for(let y=0;y<base[x]-1;y++){
  const i=y*w+x;if(mask[i])continue;
  const j=((y>>2)*W+(x>>2))*4;
  for(let k=0;k<3;k++)field[j+k]+=src[4*i+k];
  field[j+3]++
 }
 function fill(a,n,m){
  const u=Math.ceil(n/2),v=Math.ceil(m/2),b=new Float32Array(u*v*4);
  if(n===1&&m===1){
   for(let k=0;k<3;k++)a[k]=a[3]?a[k]/a[3]:174;
   return
  }
  for(let y=0;y<m;y++)for(let x=0;x<n;x++){
   const i=(y*n+x)*4,j=((y>>1)*u+(x>>1))*4;
   for(let k=0;k<4;k++)b[j+k]+=a[i+k]
  }
  fill(b,u,v);
  const missing=[];
  for(let y=0;y<m;y++)for(let x=0;x<n;x++){
   const i=(y*n+x)*4,j=((y>>1)*u+(x>>1))*4;
   if(!a[i+3])missing.push(i);
   for(let k=0;k<3;k++)a[i+k]=a[i+3]?a[i+k]/a[i+3]:b[j+k]
  }
  for(let t=0;t<8;t++)for(const i of missing){
   const l=i%(n*4)===0?0:-4,r=i%(n*4)===n*4-4?0:4,top=i<n*4?0:-n*4,bot=i>=(m-1)*n*4?0:n*4;
   for(let k=i;k<i+3;k++)a[k]=(a[k+l]+a[k+r]+a[k+top]+a[k+bot])*.25
  }
 }
 fill(field,W,H);
 for(let x=0;x<w;x++)for(let y=0;y<base[x];y++){
  const i=y*w+x;if(!mask[i])continue;
  const j=((y>>2)*W+(x>>2))*4;
  const grain=((Math.imul(i+71,2654435761)>>>24)-128)/98;
  for(let k=0;k<3;k++)out[i*4+k]=field[j+k]+grain
 }
 // Rejoin the skirting across the gap in coordinates relative to the wall.
 const bases=base.map(y=>Math.ceil(y));
 for(let y=0;y<trim;y++){
  let l=-1,r=0;
  const good=x=>{
   const j=bases[x]+y;
   return j>0&&j+1<h&&!mask[(j-1)*w+x]&&!mask[j*w+x]&&!mask[(j+1)*w+x]
  };
  for(let x=0;x<w;x++){
   const i=(bases[x]+y)*w+x;
   if(good(x)){l=x;continue}
   if(i>=w*h||!mask[i])continue;
   r=Math.max(x+1,r);
   while(r<w&&!good(r))r++;
   const f=l<0?1:r>=w?0:(x-l)/(r-l);
   const delta=bases[x]-base[x];
   for(let k=0;k<3;k++){
    const sample=s=>{
     const pos=Math.min(h-1,base[s]+y+delta);
     const at=Math.floor(pos),fraction=pos-at;
     const j=(at*w+s)*4+k;
     return fraction?src[j]*(1-fraction)+src[j+w*4]*fraction:src[j]
    };
    const alt=bases[x]?out[(bases[x]*w+x-w)*4+k]*.85:155;
    out[i*4+k]=(l<0?alt:sample(l))*(1-f)+(r>=w?alt:sample(r))*f
   }
  }
 }
 cleanFloor16(src,out,mask,w,h,line);
 data.data.set(out);ctx.putImageData(data,0,0);
 return ctx.canvas
}
function cleanPhoto16(img,trace){
 const data=rgb(img),{mask,removed}=cleanDetect16(data.data,img.width,img.height,trace);
 if(!mask.some(Boolean))return null;
 return {canvas:cleanRestore16(img,trace,mask,data),mask,removed,trace:{...trace,holes:trace.holes.filter((_,i)=>!removed.includes(i))}}
}
// A traced cutout should disappear from the drawing only if the user
// painted over it. Use scanline sampling instead of bounding rectangles.
function cleanHoles16(mask,w,h,holes){
 const removed=[];
 holes.forEach((poly,index)=>{
  let all=0,covered=0;
  const ys=poly.map(p=>p[1]*h),lo=Math.floor(Math.min(...ys)),hi=Math.ceil(Math.max(...ys));
  for(let y=lo;y<hi;y+=Math.max(1,Math.floor((hi-lo)/48))){
   const v=(y+.5)/h,xs=[];
   for(let i=0;i<poly.length;i++){
    const [a,b]=poly[i],[c,d]=poly[(i+1)%poly.length];
    if((b>v)!==(d>v))xs.push(w*(a+(v-b)*(c-a)/(d-b)))
   }
   xs.sort((a,b)=>a-b);
   for(let i=0;i+1<xs.length;i+=2)for(let x=Math.ceil(xs[i]-.5);x<xs[i+1]-.5;x++){
    all++;if(mask[y*w+x])covered++
   }
  }
  if(all&&covered/all>.78)removed.push(index)
 });
 return removed
}

// Save the selection with local projects so the owner can correct a previous pass.
// A portable design export deliberately contains only the finished room.
function cleanSelection16(mask,w,h){
 const ctx=buffer(w,h),data=ctx.createImageData(w,h);
 for(let i=0;i<mask.length;i++)if(mask[i]){
  const k=i*4;data.data[k]=246;data.data[k+1]=53;data.data[k+2]=27;data.data[k+3]=255
 }
 ctx.putImageData(data,0,0);return ctx
}
