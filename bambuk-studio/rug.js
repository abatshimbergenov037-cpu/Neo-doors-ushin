// Warm flat-weave wool with raised, gently curved pile and a bound edge.
function drawRug(ctx,x,y,w,h) {
 if(![x,y,w,h].every(Number.isFinite)||Math.min(w,h)<3)return;
 const c=ctx, m=Math.min(w,h),r=.055*m, q=Math.max(.45,Math.min(2,m/430));
 const outline=(d=0)=>{
  const z=Math.max(.1,r-d),a=w-d,b=h-d;
  c.beginPath();c.moveTo(d+z,d);c.lineTo(a-z,d);c.quadraticCurveTo(a,d,a,d+z);
  c.lineTo(a,b-z);c.quadraticCurveTo(a,b,a-z,b);c.lineTo(d+z,b);
  c.quadraticCurveTo(d,b,d,b-z);c.lineTo(d,d+z);c.quadraticCurveTo(d,d,d+z,d);c.closePath();
 };
 c.save();
 try{
  c.translate(x,y);outline();
  c.shadowColor='#27160970';c.shadowBlur=11*q;c.shadowOffsetY=4*q;
  c.fillStyle='#a69982';c.fill();
  c.shadowColor='#241508a0';c.shadowBlur=3*q;c.shadowOffsetY=2*q;c.fill();
  c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;
  c.clip();
  const base=c.createLinearGradient(.07*w,0,.8*w,h);
  [[0,'#ddd0bb'],[.29,'#f2e7d5'],[.75,'#e4d8c4'],[1,'#d9cbb6']].forEach(([p,v])=>base.addColorStop(p,v));
  c.fillStyle=base;c.fillRect(0,0,w,h);
  // Three drifting, interlocked contours in tonal shades of unbleached wool.
  c.lineCap='round';
  const strand=(path,width,color)=>{
   c.beginPath();c.moveTo(path[0]*w,path[1]*h);
   for(let i=2;i<path.length;i+=6)c.bezierCurveTo(path[i]*w,path[i+1]*h,path[i+2]*w,path[i+3]*h,path[i+4]*w,path[i+5]*h);
   c.lineWidth=width*m;c.strokeStyle=color;c.stroke();
  };
  const tuft=(curve,t)=>{
   c.save();c.translate(q*.7,q*1.6);strand(curve,t+.003,'#6a4b2829');c.restore();
   c.save();c.translate(-q*.5,-q);strand(curve,t+.002,'#fffef3ae');c.restore();
   strand(curve,t,'#ebdfcb');
   strand(curve,t*.87,'#f9f0dc70');
  };
  if(m>35){
   const flow=[-.15,.68,.04,.71,.16,.64,.24,.38,.32,.12,.5,.14,.67,-.13];
   strand(flow,.33,'#ab907526');tuft(flow,.225);
   for(const v of [-.066,-.032,.003,.038,.073]){c.save();c.translate(v*w,v*h);tuft(flow,.014);c.restore()}
   const arc=[.28,1.2,.3,.75,.46,.55,.74,.6,.92,.63,1,.49,1.14,.38];
   strand(arc,.30,'#a68e6f27');tuft(arc,.147);
   c.save();c.translate(.07*w,.085*h);tuft(arc,.024);c.restore();
   c.save();c.translate(.1*w,.12*h);tuft(arc,.016);c.restore();
   const curl=[.96,-.2,.95,.12,.72,.16,.69,.34,.65,.56,.99,.29,1.12,.12];
   tuft(curl,.036);
   c.save();c.translate(-.056*w,-.04*h);tuft(curl,.018);c.restore();
  }
  // All yarn texture uses one small tile, generated on first draw only.
  if(!drawRug.yarn){
   const n=192;
   const tile=c.canvas.ownerDocument?.createElement('canvas')||
    (typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(n,n):new c.canvas.constructor(n,n));
   tile.width=n;tile.height=n;
   const tx=tile.getContext('2d'),im=tx.createImageData(n,n),d=im.data;
   let seed=29241;
   function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
   const warp=Array.from({length:n},()=>rand()-.5);
   for(let j=0,k=0;j<n;j++){
    const line=rand()-.5;
    let run=0;
    for(let i=0;i<n;i++,k+=4){
     if(i%3===0)run=rand()-.5;
     const weave=((i+((j>>1)&1)*2)&3);
     const v=.49*(rand()-.5)+.17*run+.12*line+.11*warp[i]+(weave===0?-.10:weave===2?.08:0)+(j%4===0?-.09:.03);
     if(v<0){d[k]=81;d[k+1]=59;d[k+2]=36;d[k+3]=-v*113}
     else{d[k]=255;d[k+1]=255;d[k+2]=249;d[k+3]=v*419}
    }
   }
   tx.putImageData(im,0,0);drawRug.yarn=tile;
  }
  c.fillStyle=c.createPattern(drawRug.yarn,'repeat');c.fillRect(0,0,w,h);
  outline(q);c.strokeStyle='#937d5f80';c.lineWidth=q*2;c.stroke();
  if(m>35){
   outline(2.3*q);c.strokeStyle='#fffef4bd';c.lineWidth=q*1.25;c.stroke();
   outline(2*q);c.setLineDash([q,q*1.8]);c.lineWidth=3.7*q;c.strokeStyle='#9c876e73';c.stroke()
  }
 }finally{c.restore()}
}
