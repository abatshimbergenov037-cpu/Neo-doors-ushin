// A notched cut still needs its full rectangular blank. Never rotate the grain.
// A reusable remnant must belong to exactly the same stock and billing unit.
function quoteCount17(walls,reserve=0){
 const result=bandBill(walls,{reserve,includeProfiles:false,includeGlue:false});
 if(!result.ok)return result;
 const number=v=>Number(String(v??'').replace(/\s/g,'').replace(',','.')),mm=v=>Math.round(number(v)*1000);
 const id=b=>JSON.stringify([b.key,b.kind??'panel',mm(b.pw),mm(b.ph),number(b.price),b.unit??'piece']);
 const groups=new Map();
 for(const cut of result.cuts){
  const product=id(walls[cut.wall].bands[cut.band]);
  if(!groups.has(product))groups.set(product,new Map());
  const group=groups.get(product),w=mm(cut.width),h=mm(cut.length),size=w+'x'+h;
  if(!group.has(size))group.set(size,{w,h,n:0});
  group.get(size).n+=cut.count
 }
 // Retain the original length-only plan as a valid upper bound. Also try
 // homogeneous grids and several guillotine layouts, accepting only full plans.
 let budget=1600000;
 function stockCount(line){
  const W=mm(line.pw),H=mm(line.ph),group=groups.get(id(line));
  if(!group||line.base<=1)return line.base;
  let fixed=0,grids=0,area=0,count=0;
  const items=[];
  for(const p of group.values()){
   if(p.w===W&&p.h===H){fixed+=p.n;continue}
   count+=p.n;area+=p.w*p.h*p.n;
   grids+=Math.ceil(p.n/(Math.floor(W/p.w)*Math.floor(H/p.h)));
   items.push(p)
  }
  let best=Math.min(line.base-fixed,grids);
  const min=Math.ceil(area/(W*H));
  if(best<=min||count>6000||items.length<2||budget<=0)return fixed+best;
  const minW=Math.min(...items.map(p=>p.w)),minH=Math.min(...items.map(p=>p.h));
  function layout(split){
   const spaces=[];
   let sheets=0;
   function save(w,h){if(w>=minW&&h>=minH)spaces.push({w,h})}
   for(const p of items)for(let j=0;j<p.n;j++){
    if((budget-=1+spaces.length)<0)return best;
    let at=-1,score=Infinity;
    for(let k=0;k<spaces.length;k++){
     const s=spaces[k];
     if(p.w<=s.w&&p.h<=s.h&&s.w*s.h<score){score=s.w*s.h;at=k}
    }
    if(at<0&&++sheets>=best)return best;
    const {w,h}=at<0?{w:W,h:H}:spaces.splice(at,1)[0];
    // The two remaining rectangles are disjoint under either split.
    const across=split===0||(split===2&&(h-p.h)*w>=(w-p.w)*h);
    save(w-p.w,across?p.h:h);
    save(across?w:p.w,h-p.h)
   }
   return sheets
  }
  for(const order of [(a,b)=>b.h-a.h||b.w-a.w,(a,b)=>b.w-a.w||b.h-a.h,(a,b)=>b.w*b.h-a.w*a.h||b.w-a.w]){
   items.sort(order);
   for(const split of [0,1,2]){
    best=Math.min(best,layout(split));
    if(best===min||budget<=0)return best+fixed
   }
  }
  return best+fixed
 }
 let material=0,panels=0,rails=0;
 for(const line of result.lines){
  const base=stockCount(line),part=base*number(reserve)/100;
  const spare=Math.ceil(part-Number.EPSILON*part*2),count=base+spare;
  const purchased=count*mm(line.pw)*mm(line.ph)/1e6;
  const quantity=line.unit==='area'?purchased:count,value=quantity*line.price;
  const amount=Number.isInteger(value)?value:Math.round(value+Number.EPSILON*value);
  Object.assign(line,{base,spare,count,purchased,quantity,amount});
  material+=amount;
  if(line.kind==='rail')rails+=count;else panels+=count
 }
 return {...result,panels,rails,material,subtotal:material,total:material}
}
