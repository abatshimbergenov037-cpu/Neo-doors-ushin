// All cutting and boundary operations use whole millimetres. Exposed edges
// come from the odd-parity outline of the cladding and the clipped apertures.
function bandBill(walls,opts={}){
 const fail=(error,wall=-1,index=-1)=>({ok:false,error,wall,index});
 const number=v=>typeof v==='number'?v:typeof v==='string'&&v.trim()?Number(v.replace(/\s+/g,'').replace(',','.')):NaN;
 const rate=v=>v==null||typeof v==='string'&&!v.trim()?0:number(v);
 const mm=v=>Math.round(number(v)*1000),m=v=>v/1000,m2=v=>v/1000000;
 const dim=x=>x>0&&x<=1000000;
 const money=x=>Number.isInteger(x)?x:Math.round(x+x*Number.EPSILON);
 const ceil=x=>Math.ceil(x-2*Number.EPSILON*x);
 if(!Array.isArray(walls)||!walls.length)return fail('wall');
 if(walls.length>1000)return fail('limit');
 if(!opts||typeof opts!=='object')return fail('rate');
 const rates=['reserve','labor','delivery','extra','discount','joinPrice','cornerPrice','edgePrice','gluePrice'].map(k=>rate(opts[k]));
 const [reserve,laborRate,del,extras,pct,joinPrice,cornerPrice,edgePrice,gluePrice]=rates;
 const stock=mm(opts.profileLength??3),coverage=number(opts.glueCoverage??3);
 const hasProfiles=opts.includeProfiles!==false,hasGlue=opts.includeGlue!==false;
 if(!rates.every(x=>Number.isFinite(x)&&x>=0)||reserve>100||pct>100||
    hasProfiles&&!dim(stock)||hasGlue&&(!Number.isFinite(coverage)||coverage<=0))return fail('rate');
 const groups=new Map(),details=[],cutRows=new Map(),ends=[],lines=[];
 let grossMM=0,openingMM=0,joins=0,edges=0,corners=0,work=0;
 const tooMuch=n=>(work+=n)>2000000;
 function segment(map,axis,lo,hi){
  if(!map.has(axis))map.set(axis,[]);
  map.get(axis).push(lo,hi)
 }
 function intervals(events){
  if(!events)return [];
  events.sort((a,b)=>a-b);
  const out=[];
  for(let j=0;j<events.length;j+=2){
   const a=events[j],b=events[j+1];if(b<=a)continue;
   if(out.length&&out[out.length-1][1]===a)out[out.length-1][1]=b;
   else out.push([a,b])
  }
  return out
 }
 const sum=spans=>spans.reduce((n,p)=>n+p[1]-p[0],0);
 function shared(a,b){
  let i=0,j=0,len=0;
  while(i<a.length&&j<b.length){
   len+=Math.max(0,Math.min(a[i][1],b[j][1])-Math.max(a[i][0],b[j][0]));
   if(a[i][1]<b[j][1])i++;else j++
  }
  return len
 }
 // Intersecting an aperture exactly along its edge also interrupts a join.
 function seam(holes,vertical,at,lo,hi){
  if(!holes.length)return hi-lo;
  const spans=[];
  for(const h of holes){
   const a=vertical?h.x:h.y,b=a+(vertical?h.w:h.h);
   if(at<a||at>b)continue;
   const u=vertical?h.y:h.x,v=u+(vertical?h.h:h.w);
   if(u<hi&&v>lo)spans.push([Math.max(u,lo),Math.min(v,hi)])
  }
  spans.sort((a,b)=>a[0]-b[0]);
  let end=lo,n=0;
  for(const [u,v] of spans){n+=Math.max(0,u-end);end=Math.max(end,v)}
  return n+hi-end
 }
 // Capture the original strip and its clipped openings before equal sizes are
 // merged in the bill. Row numbers advance across material changes on a wall.
 let row=0;
 function trim(i,j,g,dir,holes,across,along){
  const {pw,ph,key,name,kind}=g;
  if(tooMuch(Math.ceil(across/pw)*(holes.length+1)))return false;
  for(let a=0;a<across;a+=pw){
   const b=Math.min(across,a+pw),width=b-a;
   row++;
   if(a&&(kind!=='rail'||opts.railJoins))joins+=seam(holes,true,a,0,along);
   const events=[];
   for(const o of holes){
    const span=Math.min(b,o.x+o.w)-Math.max(a,o.x);
    if(span>0)events.push([o.y,span],[o.y+o.h,-span])
   }
   events.sort((a,b)=>a[0]-b[0]);
   function add(length,count,notched,base=0){
    if(!count||!length)return;
    if(g.blanks){
     const openings=[];
     if(notched)for(const o of holes){
      const x=Math.max(o.x,a),right=Math.min(o.x+o.w,b);
      const y=Math.max(o.y,base),top=Math.min(o.y+o.h,base+length);
      if(right>x&&top>y)openings.push({x:x-a,y:y-base,w:right-x,h:top-y})
     }
     if(g.blanks.length>=10000)g.blanks=null;
     else g.blanks.push({wall:i,band:j,row,width,length,count,openings})
    }
    const id=[i,j,width,length,+notched].join('/');
    if(!cutRows.has(id))cutRows.set(id,{wall:i,band:j,key,name,kind,dir,width:m(width),length:m(length),count:0,notched});
    cutRows.get(id).count+=count;g.length+=count*length
   }
   // Keep the same continuous-strip convention as estimate(). A notch in
   // only part of the width is cut out after taking the rectangular blank.
   function run(start,end){
    const n=end-start;if(n<=0)return true;
    const full=Math.floor(n/ph),tail=n%ph,ns=Math.ceil(n/ph)-1;
    if(!events.length){
     joins+=ns*width;add(ph,full,false);add(tail,1,false);return true
    }
    if(tooMuch((ns+1)*(holes.length+1)))return false;
    for(let u=start;u<end;u+=ph){
     const v=Math.min(u+ph,end);
     if(u>start)joins+=seam(holes,false,u,a,b);
     add(v-u,1,holes.some(o=>o.x<b&&o.x+o.w>a&&o.y<v&&o.y+o.h>u),u)
    }
    return true
   }
   let covered=0,start=0;
   for(let k=0;k<events.length;){
    const pos=events[k][0],wasGap=covered===width;
    do{covered+=events[k++][1]}while(k<events.length&&events[k][0]===pos);
    if(!wasGap&&covered===width&&!run(start,pos))return false;
    if(wasGap&&covered!==width)start=pos
   }
   if(!run(start,along))return false
  }
  return true
 }
 for(let i=0;i<walls.length;i++){
  row=0;
  const wall=walls[i],w=mm(wall?.w),h=mm(wall?.h);
  if(!dim(w)||!dim(h))return fail('wall',i);
  const bands=wall.bands,raw=wall.openings??[];
  if(!Array.isArray(bands)||!bands.length)return fail('panel',i);
  if(!Array.isArray(raw))return fail('opening',i);
  if(bands.length>1000||tooMuch((raw.length+bands.length)*(raw.length+1)))return fail('limit',i);
  const holes=[];
  for(let j=0;j<raw.length;j++){
   const q=raw[j],x=mm(q?.x??0),y=mm(q?.y??0),ow=mm(q?.w),oh=mm(q?.h);
   if(!dim(ow)||!dim(oh)||!Number.isFinite(x+y))return fail('opening',i,j);
   if(x<0||y<0||x+ow>w||y+oh>h)return fail('bounds',i,j);
   if(holes.some(o=>x<o.x+o.w&&o.x<x+ow&&y<o.y+o.h&&o.y<y+oh))return fail('overlap',i,j);
   holes.push({x,y,w:ow,h:oh})
  }
  const vEdges=new Map(),hEdges=new Map();
  function rectangle(left,right,base,top){
   segment(vEdges,left,base,top);segment(vEdges,right,base,top);
   segment(hEdges,base,left,right);segment(hEdges,top,left,right)
  }
  let left=0,acc=0,wallGross=0,wallOpen=0,prev=null;
  for(let j=0;j<bands.length;j++){
   const band=bands[j],pw=mm(band?.pw),ph=mm(band?.ph),bh=mm(band?.h??wall.h);
   const dir=band?.dir??'v',unit=band?.unit??'piece',price=rate(band?.price),kind=band?.kind??'panel';
   if(!dim(pw)||!dim(ph)||band?.key==null||!['v','h'].includes(dir)||!['panel','rail'].includes(kind))return fail('panel',i,j);
   if(!['piece','area'].includes(unit)||!Number.isFinite(price)||price<0)return fail('rate',i,j);
   acc+=number(band.w);
   let right=mm(acc);
   if(j===bands.length-1&&Math.abs(right-w)<=1)right=w;
   const bw=right-left;
   if(!dim(bw)||!dim(bh)||right>w||bh>h)return fail('wall',i,j);
   const key=band.key,name=String(band.name??key);
   const groupId=JSON.stringify([key,kind,pw,ph,price,unit]);
   if(!groups.has(groupId))groups.set(groupId,{key,name,kind,pw,ph,price,unit,length:0,parts:[],indices:[],blanks:opts.cutMap?[]:null});
   const group=groups.get(groupId);
   if(prev&&(prev.kind!=='rail'||kind!=='rail'||prev.key!==key||opts.railJoins)){
    joins+=seam(holes,true,left,0,Math.min(prev.bh,bh))
   }
   prev={bh,kind,key};
   wallGross+=bw*bh;
   rectangle(left,right,0,bh);
   const cutouts=[];
   for(const o of holes){
    const x0=Math.max(o.x,left),x1=Math.min(o.x+o.w,right),y1=Math.min(o.y+o.h,bh);
    if(x1<=x0||y1<=o.y)continue;
    rectangle(x0,x1,o.y,y1);wallOpen+=(x1-x0)*(y1-o.y);
    const x=x0-left,y=o.y,a=x1-x0,b=y1-o.y;
    cutouts.push(dir==='v'?{x,y,w:a,h:b}:{x:y,y:x,w:b,h:a})
   }
   // Rotate horizontal sections so identical stock uses one offcut pool.
   const across=dir==='v'?bw:bh,along=dir==='v'?bh:bw;
   if(!trim(i,j,group,dir,cutouts,across,along))return fail('limit',i,j);
   group.parts.push({w:m(across),h:m(along),openings:cutouts.map(o=>({x:m(o.x),y:m(o.y),w:m(o.w),h:m(o.h)}))});
   group.indices.push(i);
   left=right
  }
  if(left!==w)return fail('wall',i,bands.length-1);
  for(const [x,events] of vEdges)if(x!==0&&x!==w)edges+=sum(intervals(events));
  for(const [y,events] of hEdges)if(opts.perimeter||y!==0&&y!==h)edges+=sum(intervals(events));
  ends.push({left:intervals(vEdges.get(0)),right:intervals(vEdges.get(w))});
  grossMM+=wallGross;openingMM+=wallOpen;
  details.push({gross:m2(wallGross),openings:m2(wallOpen),net:m2(wallGross-wallOpen)})
 }
 const closed=opts.closed??(ends.length>2);
 for(let i=0;i<ends.length;i++){
  if(i===ends.length-1&&!closed){
   if(opts.perimeter)edges+=sum(ends[i].right)+sum(ends[0].left);
   break
  }
  const a=ends[i].right,b=ends[(i+1)%ends.length].left,c=shared(a,b);
  if(opts.smooth?.[i]){
   const last=walls[i].bands.at(-1),first=walls[(i+1)%walls.length].bands[0];
   if(last.kind!=='rail'||first.kind!=='rail'||last.key!==first.key||opts.railJoins)joins+=c
  }else corners+=c;
  edges+=sum(a)+sum(b)-2*c
 }
 const gross=m2(grossMM),openings=m2(openingMM),net=m2(grossMM-openingMM);
 let panels=0,rails=0,profiles=0,material=0,complete=true;
 function line(row){
  const quantity=row.unit==='area'?row.purchased:row.count;
  const amount=money(row.price*quantity);
  if(row.count>0&&!row.price)complete=false;
  if(row.count>0)lines.push({...row,quantity,amount});
  material+=amount
 }
 for(const g of groups.values()){
  const {key,kind,name,price,unit}=g,pw=m(g.pw),ph=m(g.ph);
  const r=estimate({walls:g.parts,pw,ph,dir:'v',unit,price,reserve});
  if(!r.ok)return fail(r.error,g.indices[r.wall]??g.indices[0],r.index);
  if(kind==='rail')rails+=r.count;else panels+=r.count;
  line({key,kind,name,price,unit,pw,ph,base:r.base,spare:r.spare,count:r.count,net:r.net,purchased:r.purchased,length:m(g.length),...(opts.cutMap?{blanks:g.blanks}:{})})
 }
 if(hasProfiles){
  for(const [key,name,mmLength,price] of [
   ['join','Бириктириўши профиль (H)',joins,joinPrice],
   ['corner','Ишки мүйеш профили',corners,cornerPrice],
   ['edge','Шет профили (F)',edges,edgePrice]
  ]){
   const count=Math.ceil(mmLength/stock);profiles+=count;
   line({key,kind:key,name,count,base:count,spare:0,net:0,length:m(mmLength),price,unit:'piece',pw:0,ph:m(stock),purchased:m(count*stock)})
  }
 }
 if(hasGlue&&net>0){
  const count=ceil(net/coverage);
  line({key:'glue',kind:'glue',name:'Желим',count,base:count,spare:0,net,length:0,price:gluePrice,unit:'piece',pw:0,ph:0,purchased:count,coverage})
 }
 const labor=money(laborRate*net),delivery=money(del),extra=money(extras),subtotal=material+labor+delivery+extra;
 if(!Number.isSafeInteger(subtotal)||!Number.isSafeInteger(grossMM)||lines.some(x=>!Number.isSafeInteger(x.count)))return fail('limit');
 const discount=Math.min(subtotal,money(subtotal*pct/100));
 return {ok:true,net,gross,openings,panels,rails,profiles,lines,details,cuts:[...cutRows.values()],material,labor,delivery,extra,discount,subtotal,total:subtotal-discount,complete}
}
