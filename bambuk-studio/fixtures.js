// Paint an opening onto a front-facing wall texture before projection.
// (x, y) is its upper left. All trim stays within the opening, except the
// soft contact shadows and the window sill. The caller can clip the wall.
function drawFixture(ctx, kind, x, y, w, h, options={}) {
  if (!ctx || ![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) return;
  options=options||{};
  const paint=options.finish==='oak'?['#e5c598','#d0a372','#ba8959','#96643d','#69432c']:
    options.finish==='walnut'?['#926243','#805134','#623b2a','#4b2d21','#311c14']:
    options.finish==='black'?['#4b4f53','#3b3d40','#292b2f','#1d1e21','#121214']:null;
  const door = kind === 'door';
  const u = door ? Math.min(w/360, h/700) : Math.min(w/430, h/430, Math.max(w,h)/620);
  const W = w/u, H = h/u, c = ctx;
  c.save();
  try {
    c.translate(x,y);
    c.scale(u,u);
    c.shadowColor = 'transparent';
    function grad(a,b,d,e,...colors) {
      const g=c.createLinearGradient(a,b,d,e);
      colors.forEach((color,j)=>g.addColorStop(j/(colors.length-1),color));
      return g;
    }
    const vert = (a,b,...colors)=>grad(0,a,0,b,...colors);
    const horiz = (a,b,...colors)=>grad(a,0,b,0,...colors);
    function fill(x,y,w,h,color) {
      c.fillStyle=color;
      c.fillRect(x,y,w,h);
    }
    function soft(x,y,w,h,r,color) {
      c.beginPath(); c.fillStyle=color;
      r=Math.min(w/2,h/2,r);
      c.moveTo(x+r,y);
      c.arcTo(x+w,y,x+w,y+h,r);
      c.arcTo(x+w,y+h,x,y+h,r);
      c.arcTo(x,y+h,x,y,r);
      c.arcTo(x,y,x+w,y,r);
      c.closePath(); c.fill();
    }
    function disk(x,y,r,color) {
      c.fillStyle=color;
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    }
    function poly(color,...a) {
      c.beginPath(); c.fillStyle=color;
      c.moveTo(a[0],a[1]);
      for(let j=2;j<a.length;j+=2)c.lineTo(a[j],a[j+1]);
      c.closePath(); c.fill();
    }
    // Graduated contact shadows independent of the canvas backing scale.
    for(let j=8;j>=1;j--){
      const d=j*j*.26;
      fill(-d*.46,-d*.38,W+d*1.42,H+(door ? .38 : 1.65)*d,'rgba(35,23,13,.073)');
    }
    // Product photos are already cropped to the actual opening. Preserve
    // their orientation, including any photographed handles or ornament.
    const art=options.picture;
    if (art && art.width>0 && art.height>0 && art.complete!==false) {
      try {
        c.drawImage(art,0,0,W,H);
        fill(0,0,2,H,'#32281dcc');
        fill(W-2,0,2,H,'#362617ba');
        fill(0,0,W,2,'#2f231dc0');
        fill(0,H-2,W,2,'#2c201ace');
        fill(2,2,W-4,8,vert(2,10,'#1b130b3a','#1b130b00'));
        fill(2,2,5,H-4,horiz(2,7,'#1b130b25','#1b130b00'));
        return;
      } catch (_) { /* Fall back to the selected finish if the image expired. */ }
    }
    const lit=grad(0,0,W*.78,H,'#fffdf5','#ece8df','#c6bfb4');
    if(door) {
      // Subtle longitudinal grain, deterministic for thumbnails and exports.
      function grain(x,y,width,height){
        if (!paint || options.finish==='black')return;
        c.save();c.beginPath();c.rect(x,y,width,height);c.clip();
        const count=Math.min(240,Math.ceil(width*.55));
        for(let i=0;i<count;i++){
          const a=x+width*(i+.25+.2*Math.cos(i*4.6))/count;
          const b=Math.sin(i*.17)*2.8+Math.sin(i*4.2);
          c.strokeStyle=i%4===1?'#ffdbaf16':i%7===3?'#30170a23':'#30170a13';
          c.lineWidth=.48+1.15*Math.cos(i*7.1)**2;
          c.beginPath();c.moveTo(a,y);
          c.bezierCurveTo(a+b,y+height*.35,a-b*.5,y+height*.66,a+b*.3,y+height);
          c.stroke();
        }
        c.restore();
      }
      // Mitred plaster casing, reveal and recessed flush leaf.
      fill(0,0,W,H,'#4b4239');
      fill(.9,.4,W-2,H-1,paint?grad(0,0,W,H,paint[1],paint[2],paint[3]):lit);
      fill(.8,1,2,H-1,paint?paint[0]:'#fffdf5');
      fill(1,1,W-3,1.6,paint?paint[0]:'#fffef9');
      fill(W-3,1,2,H-1,paint?paint[4]:'#998e80');
      poly('#71695936',0,0,18,20,19,19);
      poly('#71695936',W,0,W-18,20,W-19,19);
      fill(17,19,W-34,H-19,paint?'#170e09':'#3c362f');
      fill(17,19,3,H-19,paint?paint[4]:horiz(17,20,'#a79884','#6d6457'));
      fill(W-21,19,4,H-19,paint?paint[2]:horiz(W-21,W-17,'#a19786','#fffdf8'));
      fill(20,19,W-41,4,paint?paint[4]:vert(19,23,'#76695a','#3d362d'));
      fill(22,24,W-46,H-28,paint?grad(0,0,W,H,...paint.slice(0,4)):grad(0,0,W,H,'#f3efe6','#eae5db','#d8d1c4','#c4bcaf'));
      grain(22,24,W-46,H-28);
      fill(22,24,W-46,36,vert(24,60,'#47362548','#5146330e','#51463300'));
      fill(22,24,19,H-28,horiz(22,41,'#65554234','#69584400'));
      fill(W-34,24,10,H-28,horiz(W-34,W-24,'#806e5900','#806e591c'));
      fill(23,H-66,W-47,62,vert(H-66,H-4,'#6f5e4a00','#6f5e4a0d','#42342322'));
      fill(22,H-6,W-46,2,'#675c50');
      // A wide opening has two separately decorated leaves.
      const count=W>H*.75?2:1, leaf=(W-46)/count;
      function panel(l,t,width,height,glazing){
        const r=l+width,b=t+height;
        fill(l,t,width,height,'#120b065c');
        fill(l+2,t+2,width-4,height-4,paint?grad(l,t,r,b,paint[1],paint[2],paint[3]):grad(l,t,r,b,'#fffdf5','#ded8cb','#c4bcaf'));
        poly('#fff7df4d',l+1,t+1,r-1,t+1,r-7,t+7,l+7,t+7,l+7,b-7,l+1,b-1);
        poly('#190b0644',l+7,b-7,r-7,b-7,r-7,t+7,r-1,t+1,r-1,b-1,l+1,b-1);
        fill(l+8,t+8,width-16,height-16,'#1e130e36');
        if(glazing){
          fill(l+9,t+9,width-18,height-18,'#2d2a25');
          fill(l+11,t+11,width-22,height-22,grad(l,t,r,b,'#9eaeb0','#c8d2cf','#e9e4d8','#9bacae','#728289'));
          if(options.variant==='mirror'){
            // Reflect a lit interior, a high narrow window and a floor line.
            const a=l+11,z=r-11,mid=a+(z-a)*.58, lo=b-11,hi=t+11;
            fill(a,hi,z-a,lo-hi,vert(hi,lo,'#868784','#ddd9ce','#c3bfb4','#918575'));
            poly('#e3e0d4',mid,t+height*.08,z,hi,z,lo,mid,t+height*.81);
            poly('#766857',a,t+height*.85,mid,t+height*.81,z,lo,a,lo);
            poly('#fff9ec',a,hi,mid,t+height*.08,z,hi);
            const fw=(mid-a)*.64,fx=a+(mid-a)*.16;
            fill(fx-3,t+height*.19,fw+6,height*.39,'#837e70');
            fill(fx,t+height*.19+3,fw,height*.39-6,vert(t,t+height*.57,'#a7cbd7','#eff6fb','#e5ebcf'));
            fill(fx+fw*.5-2,t+height*.19,4,height*.39,'#fbf8f0');
            fill(a,hi,z-a,lo-hi,grad(a,hi,z,lo,'#ffffff4a','#95b4cb55','#abbaaf39'));
          }
          poly('#fffef72b',l+11,t+11,r-11,t+11,l+11,t+height*.52);
          poly('#fffef721',r-11,t+height*.18,r-11,t+height*.24,l+11,t+height*.72,l+11,t+height*.66);
          fill(l+11,t+11,width-22,16,vert(t+11,t+27,'#15222946','#15222900'));
          fill(l+11,t+11,8,height-22,horiz(l+11,l+19,'#15222935','#15222900'));
        }else{
          fill(l+10,t+10,width-20,height-20,paint?grad(l,t,r,b,paint[0],paint[1],paint[2],paint[3]):grad(l,t,r,b,'#f6f2e9','#e4dfd4','#c5bdb1'));
          grain(l+10,t+10,width-20,height-20);
          poly('#fff9ea47',l+11,t+11,r-11,t+11,r-20,t+20,l+20,t+20,l+20,b-20,l+11,b-11);
          poly('#190e0b2c',l+20,b-20,r-20,b-20,r-20,t+20,r-11,t+11,r-11,b-11,l+11,b-11);
        }
      }
      if (options.handle==='left'){c.translate(W,0);c.scale(-1,1)}
      if(options.variant==='classic'||options.variant==='glass'||options.variant==='mirror'){
        for(let i=0;i<count;i++){
          const pad=Math.min(62,leaf*.2),l=22+i*leaf+pad, d=leaf-2*pad;
          if(options.variant==='classic'){
            panel(l,72,d,H*.47-72,false);
            panel(l,H*.58,d,H*.42-74,false);
          }else panel(l,72,d,H-146,true);
        }
      }else{
        const rail=W-84;
        fill(rail,24,1.4,H-28,paint?'#180e086b':'#7569597c');
        fill(rail+1.4,24,1.1,H-28,paint?'#fffaf542':'#fffff5a1');
      }
      if(W>H*.75) {
        fill(W*.5-1,24,3,H-28,'#5c5349');
        fill(W*.5-3,24,2,H-28,'#fffdf2aa');
      }
      // Dark champagne bronze round escutcheon and solid lever.
      const hx=W>H*.75 ? W*.5-26 : W-53, hy=H*.523;
      for(let j=6;j>0;j--){
        disk(hx+2,hy+4,10+j,'#3d2a1811');
        soft(hx-48-j*.5,hy+2-j*.35,53+j,8+j,4,'#37271112');
      }
      disk(hx,hy,10.4,'#393129');
      disk(hx,hy,9.5,vert(hy-10,hy+10,'#e3cca1','#62584a','#302b24','#756246'));
      disk(hx,hy,7.3,'#3f372d');
      disk(hx+1,hy-1,5.9,vert(hy-6,hy+5,'#b29976','#2e2821'));
      soft(hx-51,hy-5,56,8,2,'#28221e');
      soft(hx-51,hy-5,55.4,7,2,vert(hy-5,hy+2,'#d1b489','#62523f','#393129','#201c18'));
      fill(hx-48,hy-4.8,48,.8,'#ecdec4');
      disk(hx+1,hy+28,7.5,'#6f5a443b');
      disk(hx,hy+26,7,vert(hy+19,hy+33,'#b09774','#524638','#2d2820','#7d694f'));
      disk(hx,hy+25,2.1,'#16140f');
      fill(hx-1,hy+25,2,5,'#16140f');
      return;
    }

    // Window recess and aluminium frame.
    fill(0,0,W,H,'#696759');
    fill(1,1,W-2,H-2,lit);
    fill(3,3,W-6,H-6,'#898373');
    const reveal=15;
    poly('#dedad0',3,3,reveal,reveal,reveal,H-reveal,3,H-3);
    poly('#aaa89f',W-3,3,W-reveal,reveal,W-reveal,H-reveal,W-3,H-3);
    poly('#918f84',3,3,W-3,3,W-reveal,reveal,reveal,reveal);
    poly('#f8f6ec',3,H-3,W-3,H-3,W-reveal,H-reveal,reveal,H-reveal);
    fill(14,14,W-28,H-28,paint?paint[4]:'#666459');
    fill(16,16,W-32,H-32,paint?vert(0,H,paint[3],paint[1],paint[2]):grad(0,0,0,H,'#cccac2','#f7f6ee','#e5e1d7'));
    fill(22,22,W-44,H-44,paint?paint[4]:'#9f9e94');
    fill(24,24,W-48,H-48,paint?vert(0,H,paint[0],paint[1],paint[2]):'#faf9f1');
    fill(31,31,W-62,H-62,paint?paint[4]:'#74746c');
    fill(33,33,W-66,H-66,'#33382f');

    const a=35,b=35,A=W-2*a,B=H-2*b;
    // One continuous view across every pane.
    const pic=typeof gardenImage!=='undefined' && gardenImage;
    const iw=pic && (pic.naturalWidth || pic.width), ih=pic && (pic.naturalHeight || pic.height);
    let shown=false;
    if(iw>0 && ih>0 && pic.complete!==false){
      const scale=Math.max(A/iw,B/ih);
      try {
        c.drawImage(pic,(iw-A/scale)/2,(ih-B/scale)/2,A/scale,B/scale,a,b,A,B);
        shown=true;
      } catch (_) { /* A loading or invalid image uses the sunlit trees below. */ }
    }
    if(!shown) {
      fill(a,b,A,B,vert(b,b+B,'#a4c8da','#e6e9d9','#fff5df','#86a364','#9cb861'));
      let seed=8157;
      const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
      c.save(); c.beginPath(); c.rect(a,b,A,B); c.clip();
      for(let j=0;j<13;j++){
        const x=a+A*rand(), y=b+B*(.16+rand()*.58), size=Math.min(A,B)*(.14+rand()*.22);
        poly('#72795c',x-size*.035,b+B,x+size*.035,b+B,x+size*.011,y,x-size*.01,y);
        for(let k=0;k<65;k++){
          const t=rand()*Math.PI*2,r=Math.sqrt(rand())*size, dx=Math.cos(t)*r,dy=Math.sin(t)*r;
          const v=Math.round((.39-dy/size*.16+rand()*.22)*100);
          disk(x+dx,y+dy,(.05+rand()*.21)*size,'hsla('+(65+rand()*36)+',38%,'+v+'%,.8)');
        }
      }
      c.restore();
    }
    fill(a,b,A,B,grad(a,b,a+A*.28,b+B,'#e8fcff30','#ecfcfd0d','#88bec923'));
    fill(a,b,A,30,vert(b,b+30,'#0c1f2438','#16303700'));
    fill(a,b,16,B,horiz(a,a+16,'#132b2d2a','#22313000'));
    poly('#ffffff15',a,b,a+A*.65,b,a+A*.38,b+B,a,b+B);
    poly('#ffffff12',a+A*.7,b,a+A*.77,b,a+A*.5,b+B,a+A*.43,b+B);
    const cols=options.variant==='single'?1:options.variant==='double'?2:options.variant==='triple'?3:W/H>1.52?3:W/H>.62?2:1;
    for(let j=1;j<cols;j++){
      const x=a+A*j/cols;
      fill(x-14,31,28,H-62,'#43453f');
      fill(x-12,26,24,H-52,paint?horiz(x-12,x+12,paint[3],paint[0],paint[1],paint[2],paint[4]):horiz(x-12,x+12,'#b9b9b0','#fffef5','#f2f0e9','#dfded6','#9f9d94'));
      fill(x-1,25,1.5,H-50,paint?paint[4]:'#aca99f');
      fill(x+1,25,1.6,H-50,paint?paint[0]:'#fffef9');
    }
    const hx=cols===1?W-29:a+A/cols+6, hy=H*.49;
    soft(hx-4,hy-9,9,27,3,'#938f85');
    soft(hx-3,hy-9,7,25,3,'#f2efe4');
    soft(hx-2,hy,8,36,3,'#574d412d');
    soft(hx-3.2,hy-3,6.4,35,3,horiz(hx-3.2,hx+3.2,'#908a7d','#fdfdf9','#bcb6ad'));
    // Projecting sill with a contact shadow below its lip.
    for(let j=8;j>=1;j--)fill(-7-j*.55,H+4,W+14+j*1.1,j*1.65,'#22190c12');
    poly('#fffdf2',4,H-6,W-4,H-6,W+10,H+1,-10,H+1);
    fill(-10,H+1,W+20,6,vert(H+1,H+7,'#e2ded4','#c8c4ba','#a6a397'));
    if(options.curtains){
      // Short, pleated curtains stay within the measured opening.
      const span=Math.min(W*.224,H*.28);
      for(let side=0;side<2;side++){
        c.save();
        if(side){c.translate(W,0);c.scale(-1,1)}
        fill(0,6,span+22,H-11,horiz(span,span+22,'#30201248','#30201200'));
        for(let i=0;i<5;i++){
          const at=i*span/5,step=span/5,end=H-7-(i%2)*3;
          const tone=horiz(at,at+step,'#978574','#f3eade','#e3d4c4','#c0af9e','#96816f');
          poly(tone,at,5,at+step+1,5,at+step*.94,H*.5,at+step+1,end,at,end-2,at-step*.12,H*.5);
        }
        fill(0,6,span,23,vert(6,29,'#361f1382','#361f1300'));
        c.restore();
      }
      fill(0,0,W,8,vert(0,8,'#302720','#b69c77','#4e3e32'));
    }
  } finally {
    c.restore();
  }
}
