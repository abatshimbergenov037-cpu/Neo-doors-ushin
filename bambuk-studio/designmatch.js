// Estimate vertical runs of similar cladding. Widths are relative to the visible
// design, never absolute measurements. The caller supplies real wall dimensions.
function matchDesignBands(imageData,refs){
 const {round,abs,min,max,hypot}=Math;
 const {width:w}=imageData;
 if(!w||!imageData.height||!refs.length)return [];
 const clamp01=v=>min(1,max(0,v));
 // Soft-trim outliers so a lamp, the floor or a TV is less likely to set a colour.
 function middle(a,trim=.22){
  a.sort((a,b)=>a-b);
  const lo=Math.floor(a.length*trim),hi=a.length-lo;
  let sum=0;for(let i=lo;i<hi;i++)sum+=a[i];
  return sum/(hi-lo||1)
 }
 function columns({width,height,data},wall){
  const top=Math.floor(height*(wall?.105:.035)),bottom=Math.ceil(height*(wall?.73:.965)),step=max(1,round((bottom-top)/(wall?76:34)));
  const cols=[],stride=wall?1:max(1,round(width/34));
  for(let x=0;x<width;x+=stride){
   const L=[],A=[],B=[],X=[],Y=[],E=[];
   for(let y=top;y<bottom;y+=step){
    const k=4*(y*width+x),r=data[k],g=data[k+1],b=data[k+2];
    if(data[k+3]<80)continue;
    const l=(r+2*g+b)*.25;
    // Mild preference for the upper half, often free of foreground objects.
    for(let n=wall&&y<.39*height?2:1;n;n--){
     L.push(l);A.push(r-g);B.push(g-b);
     if(x){
      const dx=abs(g-data[k-3]);X.push(dx);
      E.push(dx*.5+.25*(abs(r-data[k-4])+abs(b-data[k-2])))
     }
     if(y)Y.push(abs(g-data[k+1-4*width]))
    }
   }
   cols.push([middle(L,.3),middle(A,.3),middle(B,.3),middle(X,.05),middle(Y,.05),middle(E,.35)])
  }
  return cols
 }
 function describe(cols,l,r){
  const a=cols.slice(l,r);
  const [L,A,B,X,Y,E]=[0,1,2,3,4,5].map(i=>middle(a.map(c=>c[i]),i>2?.13:.1));
  const dev=middle(a.map(c=>abs(c[0]-L)),.1);
  // Grooves generate many consistently strong, vertically aligned gradients.
  const ribs=clamp01((E-8-Y*.5)/11)*clamp01((dev-3)/9);
  return {L,A,B,X,Y,dev,ribs}
 }
 const cols=columns(imageData,true);
 const span=max(2,round(w*.052)),gap=max(1,round(w*.004)),minimum=max(2,round(w*.029));
 const peaks=[];
 for(let x=minimum;x<=w-minimum;x++){
  const edge=cols[x][5];
  if(edge<7)continue;
  const a=describe(cols,max(0,x-span),x-gap),b=describe(cols,x+gap,min(w,x+span));
  const delta=hypot(a.L-b.L,1.35*(a.A-b.A),1.35*(a.B-b.B),55*(a.ribs-b.ribs));
  const threshold=18+1.3*(a.dev+b.dev);
  if(delta<threshold||edge<max(7,.36*(a.X+b.X)))continue;
  // Prefer the true material boundary to a high-contrast groove beside it.
  let agreement=0;
  const d=min(minimum,max(2,round(span*.2)));
  for(let j=0;j<d;j++){
   const x0=cols[x-j-1],x1=cols[x+j];
   agreement+=(x1[0]-x0[0])*(b.L-a.L)+1.82*((x1[1]-x0[1])*(b.A-a.A)+(x1[2]-x0[2])*(b.B-a.B))
  }
  const strength=(delta-threshold*.56)*(.55+.25*min(1,edge/48)+.2*clamp01(agreement/(d*delta*delta)));
  peaks.push({x,strength})
 }
 // Keep distinct edges only. A thin joint between identical panels is not a band.
 const edges=[0,w];
 for(const {x} of peaks.sort((a,b)=>b.strength-a.strength)){
  if(edges.every(t=>abs(x-t)>=minimum))edges.push(x);
  if(edges.length===9)break
 }
 edges.sort((a,b)=>a-b);
 const catalog=refs.map(ref=>{
  let sample;
  if(ref.data?.width&&ref.data?.height)sample=describe(columns(ref.data,false),0,ref.data.width);
  else{
   const hex=String(ref.color||'').replace('#','');
   if(!/^[a-f\d]{6}$/i.test(hex))return null;
   const [r,g,b]=hex.match(/../g).map(v=>parseInt(v,16));
   sample={L:(r+2*g+b)*.25,A:r-g,B:g-b,X:0,Y:0,dev:0,ribs:0}
  }
  return {ref,sample}
 }).filter(Boolean);
 if(!catalog.length)return [];
 function nearest(a){
  let best=Infinity,key;
  for(const {sample:b,ref} of catalog){
   const rail=ref.kind==='rail',rib=rail?1:b.ribs;
   // Slat shadows lower the average brightness and colour saturation.
   const shade=1-(rail?.19:0)*a.ribs,scale=1-(rail?.12:0)*a.ribs;
   const tone=.64*(a.L-b.L*shade);
   const light=min(1.16,max(.78,(a.L+16)/(b.L*shade+16)));
   const color=hypot(a.A-b.A*scale*light,a.B-b.B*scale*light);
   const grain=c=>(c.X-c.Y)/(c.X+c.Y+2);
   const texture=rail?0:hypot(27*(grain(a)-grain(b)),min(22,abs(a.dev-b.dev)*.84),min(14,abs(a.Y-b.Y)*1.5));
   const score=hypot(tone,color,texture,56*(a.ribs-rib))+(ref.example?6:0);
   if(score<best){best=score;key=ref.key}
  }
  return key
 }
 const bands=[];
 for(let i=1;i<edges.length;i++){
  const l=edges[i-1],r=edges[i],pad=Math.floor((r-l)*.045);
  const key=nearest(describe(cols,l+pad,r-pad)),fraction=(r-l)/w;
  const last=bands.at(-1);
  if(last&&last.key===key)last.fraction+=fraction;
  else bands.push({key,fraction})
 }
 return bands
}
