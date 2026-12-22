// The two disclosures are mounted at the editor root so a small canvas,
// a scrolled wall list or a narrow palette cannot clip either list.
icons.homeStudio='M3 10l9-7 9 7v10H3zM9 20v-7h6v7';
const studioMenus=(()=>{
 let panel=null,anchor=null;
 function close(refocus=false){
  if(!panel)return;
  const target=anchor;
  panel.hidden=true;anchor.setAttribute('aria-expanded','false');
  panel=anchor=null;
  if(refocus&&target.isConnected)target.focus({preventScroll:true})
 }
 function position(){
  if(!panel)return;
  if(!anchor.isConnected||!anchor.getClientRects().length)return close();
  const rect=anchor.getBoundingClientRect();
  const gap=8,w=document.documentElement.clientWidth,h=window.innerHeight;
  const left=anchor.id==='stProjectButton'?rect.left:rect.right-panel.offsetWidth;
  const top=Math.min(rect.bottom+6,Math.max(gap,h-190));
  panel.style.maxHeight=Math.max(100,h-top-gap)+'px';
  panel.style.left=clamp(left,gap,Math.max(gap,w-panel.offsetWidth-gap))+'px';
  panel.style.top=top+'px'
 }
 function toggle(b){
  const previous=anchor;
  close();
  if(previous===b)return;
  const list=document.getElementById(b.getAttribute('aria-controls'));
  if(!list)return;
  anchor=b;panel=list;panel.hidden=false;panel.scrollTop=0;
  b.setAttribute('aria-expanded','true');position();
  list.querySelector('button:not([hidden])')?.focus({preventScroll:true})
 }
 const outside=e=>{
  if(panel&&!panel.contains(e.target)&&!anchor.contains(e.target))close()
 };
 document.addEventListener('pointerdown',outside,true);
 document.addEventListener('focusin',outside,true);
 document.addEventListener('click',e=>{
  const trigger=e.target.closest('#atelier [data-disclosure]');
  if(trigger)return toggle(trigger);
  if(!panel)return;
  if(panel.contains(e.target)&&e.target.closest('button'))close(true);
  else outside(e)
 },true);
 document.addEventListener('keydown',e=>{
  if(!panel)return;
  if(e.key==='Escape'){
   e.stopPropagation();e.preventDefault();close(true);return
  }
  if(e.target.tagName==='SELECT')return;
  const items=[...panel.querySelectorAll('button:not([hidden]),select')].filter(b=>b.getClientRects().length);
  const i=items.indexOf(e.target);
  if(e.key==='Tab'&&e.shiftKey&&i===0){e.preventDefault();close(true);return}
  if(e.key==='Tab'&&!e.shiftKey&&i===items.length-1){close(true);return}
  if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key)||!items.length)return;
  e.preventDefault();
  const next=e.key==='Home'?0:e.key==='End'?items.length-1:(i+items.length+(e.key==='ArrowUp'?-1:1))%items.length;
  items[next].focus()
 },true);
 window.addEventListener('resize',position);
 return {close}
})();
