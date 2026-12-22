// The same per-pixel visibility test serves the main room and the placement
// dialog. Do not pick the rug, shadows or transparent parts of a sprite.
const furnitureViews42=new WeakMap();
function furnitureFrame42(canvas,scene,yaw,pitch,width,ratio,zoom,contain,fast){
 let pick=null;
 if(!fast&&scene.decor.free?.length){
  pick={};
  for(const p of scene.decor.free)for(const layer of p.layers)layer.objectId=p.sourceIndex+1
 }else if(!fast&&!scene.decor.free){
  // Wall presets have no movable indices. Mark visible furniture pixels so
  // tapping one in the main room does not select the wall behind it.
  const rows=scene.geo?scene.objects.map(o=>o.items):scene.decor.layers;
  for(const row of rows)for(const layer of row){pick??={};layer.objectId=1}
 }
 renderPerspective(canvas,yaw,pitch,width,scene,false,false,ratio,zoom,pick);
 if(pick)furnitureViews42.set(canvas,{...pick,w:canvas.width,h:canvas.height,contain});
 else furnitureViews42.delete(canvas)
}
function furnitureBox42(canvas,pick){
 const {left,top,width,height}=canvas.getBoundingClientRect();
 if(!pick.contain)return {left,top,width,height};
 const k=Math.min(width/pick.w,height/pick.h),w=pick.w*k,h=pick.h*k;
 return {left:left+(width-w)/2,top:top+(height-h)/2,width:w,height:h}
}
function furnitureAt42(pick,box,x,y){
 const u=(x-box.left)/box.width,v=(y-box.top)/box.height;
 if(!(u>=0&&v>=0&&u<1&&v<1))return -1;
 return (pick.ids[Math.floor(v*pick.h)*pick.w+Math.floor(u*pick.w)]||0)-1
}
function furnitureHit42(canvas,e){
 const pick=furnitureViews42.get(canvas);
 return pick?furnitureAt42(pick,furnitureBox42(canvas,pick),e.clientX,e.clientY):-1
}
// Keep wall number buttons clear of visible furniture.
function markerHeight42(canvas,x,preferred){
 const pick=furnitureViews42.get(canvas);
 if(!pick)return preferred;
 const box={left:0,top:0,width:100,height:100};
 const rx=1800/Math.max(1,canvas.clientWidth),ry=1800/Math.max(1,canvas.clientHeight);
 for(const y of [preferred,44,36,29,22,68,75,51]){
  let clear=true;
  for(const dx of [-rx,0,rx])for(const dy of [-ry,0,ry]){
   if(furnitureAt42(pick,box,x+dx,y+dy)>=0)clear=false
  }
  if(clear)return y
 }
 return preferred
}
