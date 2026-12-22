// Classic 360° viewer. Only the project data goes to storage. Undo belongs
// to the particular layout, and survives changing the active wall.
const walkHistory=new WeakMap();
let walkPick=null;
function shownFurniture(side){
 const {removed=[],...visible}=side;
 if(removed.includes(side.item))visible.item='none';
 if(removed.includes('prints'))visible.art=false;
 if(removed.includes('olive'))visible.tree=false;
 return visible
}
function walkControls(){
 const show=panoramaMode();
 const quick=$('#quickFour'),undo=$('#undoFour');
 $('#removeFour').hidden=quick.hidden=undo.hidden=!show;
 if(!show){walkPick=null;return}
 const cfg=roomConfig();
 undo.hidden=!walkHistory.get(cfg)?.length;
 const shortcuts=[];
 for(const [item,word,ic] of [['sofa','Диванды','sofa'],['media','ТВ зонаны','tv']]){
  const list=cfg.sides.map((side,i)=>side.item===item?i:-1).filter(i=>i>=0);
  for(const i of list){
   const hidden=cfg.sides[i].removed?.includes(item);
   const label=(list.length>1?(i+1)+' · ':'')+word+(hidden?' қайтарыў':' алыў');
   shortcuts.push('<button type="button" data-act="toggleFour" data-index="'+i+'" class="'+(hidden?'bringBack':'')+'">'+icon(ic)+label+icon(hidden?'plus':'x')+'</button>')
  }
 }
 quick.innerHTML=shortcuts.join('');
 quick.hidden=!shortcuts.length
}
function walkCommit(next,message,past){
 const prev=roomConfig();
 const stack=past??[...(walkHistory.get(prev)||[]),prev].slice(-20);
 walkHistory.set(next,stack);
 s.interior=next;dirty=true;
 comparison(false);
 draw();
 if(message)toast(message)
}
function walkRemove(entry){
 const next=clone(roomConfig());
 removeRoomTarget(next,entry);
 const label=entry.item==='rug'?'Гилем':furnishings[entry.item].name;
 walkCommit(next,label+' алып тасланды')
}
async function walkAction(action,i){
 if(!panoramaMode())return;
 const cfg=roomConfig(),steps=walkHistory.get(cfg)||[];
 if(action==='undoFour'){
  if(!steps.length)return;
  return walkCommit({...steps.at(-1),night:cfg.night},'Кери қайтарылды',steps.slice(0,-1))
 }
 if(action==='toggleFour'){
  const side=cfg.sides[i],item=side?.item;
  if(!['sofa','media'].includes(item))return;
  if(!side.removed?.includes(item))return walkRemove({side:i,item});
  const next=clone(cfg);
  next.sides[i].removed=side.removed.filter(k=>k!==item);
  return walkCommit(next,furnishings[item].name+' қайтарылды')
 }
 if(action!=='removeFour'||modal.open)return;
 comparison(false);
 roomEraser({
  interior:cfg,restore:steps.length?{...steps[0],night:cfg.night}:null,
  yaw:roomYaw,pitch:roomPitch,lang:'kaa',scene:next=>roomPlanes(next),
  apply:(next,yaw,pitch)=>{
   if(s.interior!==cfg||!panoramaMode())return;
   roomYaw=yaw;roomPitch=pitch;
   walkCommit(next,'Бөлме жаңаланды')
  }
 })
}
function walkHit(e){
 if(!walkPick?.ids||!ready||!panoramaMode()||!$('#compare').hidden)return null;
 const b=photo.getBoundingClientRect();
 const x=Math.floor((e.clientX-b.left)*photo.width/b.width),y=Math.floor((e.clientY-b.top)*photo.height/b.height);
 if(x<0||x>=photo.width||y<0||y>=photo.height)return null;
 return walkPick.items[walkPick.ids[y*photo.width+x]]
}
