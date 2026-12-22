const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const icons={
 sofa:'M4 11V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v4M7 14h10v-2a2.5 2.5 0 0 1 5 0v4a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-4a2.5 2.5 0 0 1 5 0zm-2 5v2m14-2v2',
 receipt:'M5 21V3l3 1.8L12 3l4 1.8L19 3v18l-3-1.8L12 21l-4-1.8zM9 9h6m-6 4h6',
 folder:'M2 18V6a2 2 0 0 1 2-2h5l2.5 3H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Zm0-8h20',
 plus:'M5 12h14M12 5v14', down:'m6 9 6 6 6-6',save:'M4 3h12l5 5v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM7 3v6h9V3M7 21v-7h10v7',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
 expand:'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6',shrink:'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6',
 compare:'M12 2v20M8 5H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h4m8 0h4a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-4',
 split:'m8 8-4 4 4 4m8 0 4-4-4-4',
 image:'M20.5 12v7A1.5 1.5 0 0 1 19 20.5H5A1.5 1.5 0 0 1 3.5 19V5A1.5 1.5 0 0 1 5 3.5h8M17 6h6m-3-3v6M4 18l5-5 3 3 4-5 4 5M10 8.5a1.5 1.5 0 1 0-3 0 1.5 1.5 0 0 0 3 0',
 edit:'m5 15-1 5 5-1L21 7l-4-4zm9-9 4 4',
 ruler:'m2 16 14-14 6 6L8 22zM6 12l2 2m1-5 3 3m0-6 2 2',
 panel:'m12 2 10 5-10 5L2 7zm-10 10 10 5 10-5M2 17l10 5 10-5',
 vertical:'M3 4h18v16H3zm6 0v16m6-16v16',
 horiz:'M3 4h18v16H3zm0 5h18M3 15h18',
 door:'M5 21V3h12v18M3 21h18M13 12h.5',
 window:'M4 3h16v18H4zm8 0v18M4 12h16',
 check:'m4 12 5 5L20 6', x:'M6 6l12 12M6 18 18 6',
 slat:'M3 4v16M7 4v16m5-16v16m5-16v16m4-16v16',smooth:'M3 4h18v16H3zm9 0v16',mix:'M3 4h18v16H3zm5 0v16m4-16v16',
 tune:'M3 6h6m4 0h8M3 18h10m4 0h4M9 4v4h4V4zM13 16v4h4v-4z',
 print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zm11-3h.5',
 trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15m-9 4v7m4-7v7',
 bed:'M3 18V6m18 12v-7a2 2 0 0 0-2-2h-8v6M3 15h18M9 11a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
 tv:'M2 4h20v13H2zm5 17h10',copy:'M8 8h13v13H8zM4 16H3V3h13v1',
 grid:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
 camera:'M2 7h5l2-3h6l2 3h5v13H2zm14 6a4 4 0 1 0-8 0 4 4 0 0 0 8 0',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zm-10-1v6m0-10v.5',
 back:'M9 14 3 8l6-6M3 8h11a7 7 0 0 1 0 14'
};
function icon(n){return `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[n]}"/></svg>`}
$$('[data-i]').forEach(i=>i.innerHTML=icon(i.dataset.i));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>typeof v==='number'?v:typeof v==='string'&&v.trim()!==''?Number(v.replace(/\s/g,'').replace(',','.')):NaN;
const dec=(v,d=3)=>Number.isFinite(num(v))?num(v).toLocaleString('ru-RU',{maximumFractionDigits:d}).replace(/\u00a0/g,' '):'';
const money=v=>dec(v,0)+' сум', area=v=>dec(v,4)+' м²';
const roomNames=['Мийманхана','Жатын бөлме','ТВ зона','Өз бөлмем'], roomIcons=['sofa','bed','tv','camera'];
const roomUrls=['living.webp','bedroom.webp','tv.webp'];
const finishes=['Ақ емен','Алтын емен','Жаңғақ','Ақ мрамор','Травертин','Қара мрамор'];
const styles=['Тегис','Рейкалы','Аралас'], styleIcons=['smooth','slat','mix'];
let timer;
function toast(message){ const el=$('#toast'); el.hidden=false;el.textContent=message;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,3500) }
function triggerDownload(href,name){let a=document.createElement('a');a.href=href;a.download=name;document.body.append(a);a.click();a.remove()}
const modal=$('#modal');
function dialog(title,body,actions='',wide=false){
 modal.className=wide?'wide':'';
 modal.innerHTML=`<div class="row"><h2>${esc(title)}</h2><button class="bare" data-act="close" aria-label="Жабыў">${icon('x')}</button></div>${body}${actions?'<div class="dialogActions">'+actions+'</div>':''}`;
 if(!modal.open)modal.showModal();
}
function btn(id,label,ic='',type='green'){return `<button class="btn ${type}" data-act="${id}">${ic?icon(ic):''}${label}</button>`}
function closeDialog(){modal.close()}
modal.addEventListener('click',e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)modal.close()}});
function safeLoad(key){try{return JSON.parse(localStorage.getItem('bambuk.v1.'+key))}catch{return null}}
function persist(key,value){try{localStorage.setItem('bambuk.v1.'+key,JSON.stringify(value));return true}catch{return false}}
const clone=o=>JSON.parse(JSON.stringify(o));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
