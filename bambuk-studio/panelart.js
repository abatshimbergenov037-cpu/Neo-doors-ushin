// A section's origin is its bottom left corner, with stock cuts measured in metres.
function studioFace(wall,images,opts={}){
 const pos=(x,fallback)=>Number.isFinite(+x)&&+x>0?+x:fallback;
 const W=pos(wall.w,1),H=pos(wall.h,1);
 const k=Math.min(pos(opts.scale,280),pos(opts.maxWidth,1650)/W,pos(opts.maxHeight,1040)/H,4096/W,4096/H);
 const cv=document.createElement('canvas');
 const w=cv.width=Math.max(1,Math.round(W*k)),h=cv.height=Math.max(1,Math.round(H*k));
 const ctx=cv.getContext('2d'),sx=w/W,sy=h/H;
 const profile=opts.profile||'#2b241d',bands=wall.bands||[],night=!!opts.night;
 const box=(x,y,ww,hh,fill)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,ww,hh)};
 function gradient(width,height,stops){
  const g=ctx.createLinearGradient(0,0,width,height);
  for(const [t,c] of stops)g.addColorStop(t,c);
  return g
 }
 function light(x,y,rx,ry,stops){
  ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
  const g=ctx.createRadialGradient(0,0,0,0,0,1);
  for(const [t,c] of stops)g.addColorStop(t,c);
  box(-1,-1,2,2,g);ctx.restore()
 }
 // Inset reveal, profile face, and a narrow light-catching edge.
 function join(x,y,len,across=false,edge=false){
  if(len<=0)return;
  const d=Math.max(edge?1.6:1.05,(edge?.013:.008)*k);
  ctx.save();ctx.translate(x,y);
  if(across)ctx.rotate(-Math.PI/2);
  box(-d,0,2*d,len,'#160d0b42');
  box(-.5*d,0,d,len,profile);
  box(-.5*d,0,Math.max(.46,d*.22),len,'#fef6db6b');
  box(.34*d,0,.28*d,len,'#130c0961');
  ctx.restore()
 }
 function surface(b,ox,bw,bh){
  ctx.save();ctx.beginPath();ctx.rect(ox,h-bh,bw,bh);ctx.clip();
  const hor=b.dir==='h',rail=b.kind==='rail';
  const across=hor?bh:bw,along=hor?bw:bh;
  const pitch=pos(b.pw,rail?.16:1.22)*(hor?sy:sx),len=pos(b.ph,3)*(hor?sx:sy);
  ctx.translate(ox,h-bh);
  if(hor){ctx.translate(0,bh);ctx.rotate(-Math.PI/2)}
  const img=images?.get?.(b.key);
  box(0,0,across,along,b.color||'#b49472');
  const unit=Math.max(2,pitch,across/200),length=Math.max(2,len,along/90);
  if(img?.width&&img?.height){
   // Rails from the same board keep a continuous grain between slats.
   const natural=rail&&!String(b.key).startsWith('p:');
   const span=natural?unit*Math.max(1,Math.round(1.2/pos(b.pw,.16))):unit;
   const mirror=!String(b.key).startsWith('p:');
   for(let x=0,i=0;x<across-.001;x+=span,i++){
    for(let p=0;p<along-.001;p+=length){
     const y=hor?p:along-p-length;
     ctx.save();ctx.translate(x,y);
     if(mirror&&i%2){ctx.translate(span,0);ctx.scale(-1,1)}
     ctx.drawImage(img,0,0,span+.35,length+.35);
     if(i%2)box(0,0,span,length,'#3320100b');
     ctx.restore()
    }
   }
  }
  if(rail||b.style===1||b.style===2){
   const count=rail?Math.max(1,Math.round(pos(b.pw,.16)/.04)):Math.max(1,Math.round(pos(b.pw,1.22)/.052));
   const step=Math.max(3,unit/count);
   // Diffuse light falls off across the milled, round-edged rib profile.
   const rib=gradient(step,0,[[0,'#0f0906ba'],[.13,'#150d08b9'],[.23,'#271b147d'],[.265,'#fff2c480'],[.36,'#fff4d91c'],[.68,'#160c0400'],[.91,'#150d0723'],[1,'#130e097e']]);
   for(let x=0;x<across-.001;x+=step){
    if(!rail&&b.style===2&&x>across*.22&&x<across*.8)continue;
    ctx.save();ctx.translate(x,0);box(0,0,step+.2,along,rib);ctx.restore()
   }
  }
  if(!rail&&unit>4)for(let x=unit;x<across-.15;x+=unit)join(x,0,along);
  if(length>4)for(let p=length;p<along-.15;p+=length)join(0,hor?p:along-p,across,true);
  ctx.restore()
 }
 ctx.imageSmoothingQuality='high';
 box(0,0,w,h,opts.paint||'#eee7db');
 const bounds=[];let left=0;
 if(!opts.blank){
  for(const b of bands){
   const right=Math.min(w,left+pos(b.w,0)*sx),width=right-left;
   const height=Math.min(H,b.h===0?0:pos(b.h,H))*sy;
   bounds.push({left,width,height});
   if(width>.01&&height>.01)surface(b,left,width,height);
   left=right
  }
  // A single mural spans the panel surface. Stock, edges and cuts stay unchanged.
  const decal=wall.graphic&&images?.get?.(wall.graphic.id);
  if(decal?.width&&decal?.height&&bounds.length){
   const height=Math.max(...bounds.map(b=>b.height));
   const cover=wall.graphic.mode==='cover';
   const scale=cover?Math.max(w/decal.width,height/decal.height):Math.min(.74*w/decal.width,.84*height/decal.height);
   // A measured design spans the whole width so both edge bands stay
   // visible even when the reference is a wide panorama.
   const fit=cover&&wall.graphic.aligned;
   const dw=fit?w:scale*decal.width,dh=fit?height:scale*decal.height;
   ctx.save();ctx.beginPath();
   for(const b of bounds)ctx.rect(b.left,h-b.height,b.width,b.height);
   ctx.clip();ctx.drawImage(decal,(w-dw)/2,h-(height+dh)/2,dw,dh);ctx.restore()
  }
  for(const [i,b] of bounds.entries()){
   const {left:x,width:ww,height:hh}=b;
   if(i){
    const extent=Math.max(bounds[i-1].height,hh);
    join(x,h-extent,extent,false,true)
   }
   if(hh<h-.1&&hh>0)join(x,h-hh,ww,true,true)
  }
 }
 if(opts.lights!==false){
  const edge=[[0,'#21140e8f'],[.027,'#21140e2b'],[.135,'#22120903'],[.76,'#21140e00'],[.961,'#26160930'],[1,'#130b0890']];
  if(!opts.smooth)box(0,0,w,h,gradient(w,0,edge));
  box(0,0,w,h,gradient(0,h,[[0,'#1f140da8'],[.035,'#2c1b132f'],[.29,'#1a0f0804'],[.68,'#311f101a'],[.92,'#1b100b38'],[1,'#1a100f94']]));
  if(night)box(0,0,w,h,'#2018287d');
  const n=Math.max(2,Math.min(14,Math.round(W/1.66)));
  ctx.save();ctx.globalCompositeOperation='screen';
  for(let i=0;i<n;i++){
   const x=w*(i+.5)/n;
   light(x,h*.12,Math.min(.89*k,w/n*.75),h*.71,[[0,night?'#ffd488a8':'#fff1d270'],[.37,night?'#ffa54e56':'#fcd4a035'],[1,'#f3bc7300']])
  }
  box(0,0,w,h,gradient(0,h,[[0,'#ffdb97d4'],[.026,'#f8c48758'],[.23,'#ffc08b00'],[1,'#ffc08100']]));
  ctx.restore();
  const b=Math.min(h*.12,Math.max(1,sy*.069));
  box(0,h-b-.15*b,w,1.15*b,'#120b083f');
  box(0,h-b,w,b,'#30251f');box(0,h-b,w,Math.max(.5,b*.08),'#ffefd173');
  box(0,h-b*.19,w,b*.19,'#170d0a88');
  box(0,0,w,Math.max(1,sy*.01),'#442c18');
  box(0,Math.max(1,sy*.01),w,Math.max(.55,sy*.006),'#fff5da')
 }
 if(opts.showFixtures!==false&&typeof drawFixture==='function'){
  for(const p of wall.openings||[]){
   if(p.w>0&&p.h>0&&p.x>=0&&p.y>=0)drawFixture(ctx,p.kind,p.x*sx,h-(+p.y+ +p.h)*sy,p.w*sx,p.h*sy,{...p,picture:images?.get?.(p.photoKey)})
  }
 }
 const selected=bounds[opts.selected];
 if(selected?.width>0&&selected.height>0){
  const pad=Math.min(selected.width*.1,selected.height*.1,Math.max(.9,k*.007));
  ctx.strokeStyle='#ff732f';ctx.lineWidth=pad*2;
  ctx.strokeRect(selected.left+pad,h-selected.height+pad,selected.width-pad*2,selected.height-pad*2)
 }
 return cv
}

function studioDiagram(wall,images,opts={}){
 const cv=document.createElement('canvas');
 const w=cv.width=Math.max(1,Math.min(4096,Math.round(+opts.maxWidth||740)));
 const h=cv.height=Math.max(1,Math.min(4096,Math.round(+opts.maxHeight||420)));
 const ctx=cv.getContext('2d'),W=+wall.w>0?+wall.w:1,H=+wall.h>0?+wall.h:1;
 const u=Math.min(w/740,h/420),k=Math.min((w-80*u)/W,(h-70*u)/H);
 const ww=W*k,hh=H*k,x=(w-ww+32*u)/2,y=(h-hh-34*u)/2;
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 box(0,0,w,h,opts.background||'#f4f6f3');
 const face=studioFace(wall,images,{...opts,scale:k,maxWidth:w,maxHeight:h,lights:false,showFixtures:false,selected:-1,night:false});
 ctx.drawImage(face,x,y,ww,hh);
 ctx.save();ctx.translate(x,y);
 let left=0;
 const dark='#25281f';
 for(const [i,b] of (wall.bands||[]).entries()){
  const bw=Math.min(ww-left,Math.max(0,+b.w*k)),bh=Math.min(hh,(b.h===0?0:+b.h||H)*k);
  if(i)box(left-1.6*u,hh-bh,3.2*u,bh,opts.profile||dark);
  if(i===opts.selected&&bw>0&&bh>0){
   box(left,hh-bh,bw,bh,'#ff7a221c');
   ctx.strokeStyle='#ff762c';ctx.lineWidth=u*6;ctx.strokeRect(left+3*u,hh-bh+3*u,Math.max(0,bw-u*6),Math.max(0,bh-u*6))
  }
  left+=bw
 }
 if(opts.showFixtures!==false)for(const p of wall.openings||[]){
  if(!(p.w>0&&p.h>0&&p.x>=0&&p.y>=0))continue;
  const a=p.x*k,b=hh-(+p.y+ +p.h)*k,l=p.w*k,r=p.h*k,d=p.kind==='door';
  if(typeof drawFixture==='function'){
   drawFixture(ctx,p.kind,a,b,l,r,{...p,picture:images?.get?.(p.photoKey)});
   ctx.lineWidth=Math.max(1,u*1.8);ctx.strokeStyle=dark;ctx.strokeRect(a,b,l,r);continue
  }
  ctx.lineWidth=3*u;ctx.strokeStyle=dark;box(a,b,l,r,d?'#e8e0cf':'#cce5ed');
  ctx.strokeRect(a,b,l,r);
  if(d){
   box(a+l*.8,b+r*.5,l*.15,u*4,dark)
  }else{
   box(a+l*.5-u,b,2*u,r,'#4a676f');box(a,b+r*.38-u,l,2*u,'#4a676f');
   ctx.beginPath();ctx.moveTo(a+l*.05,b+r*.3);ctx.lineTo(a+l*.18,b+r*.06);ctx.lineWidth=u*4;ctx.strokeStyle='#ffffff99';ctx.stroke()
  }
 }
 ctx.strokeStyle=dark;ctx.lineWidth=u*4;ctx.strokeRect(0,0,ww,hh);
 ctx.fillStyle='#192a22';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+(30*u)+'px Inter,Arial,sans-serif';
 const fmt=v=>String(Math.round(v*1000)/1000).replace('.',',')+' м';
 ctx.fillText(fmt(W),ww/2,hh+27*u,w*.92);
 ctx.translate(-25*u,hh/2);ctx.rotate(-Math.PI/2);ctx.fillText(fmt(H),0,0,h*.88);
 ctx.restore();return cv
}
