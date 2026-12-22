// Only consider embedded, user-supplied panel artwork in a Neo Doors catalog.
// The caller decodes and re-encodes the chosen images before storing them.
function parseNeoPanels(raw){
 const bad=()=>{throw new Error('format')};
 if(typeof raw!=='string'||!raw.length||raw.length>48*1024*1024)bad();
 let data;
 try{data=JSON.parse(raw.charCodeAt(0)===0xfeff?raw.slice(1):raw)}
 catch{bad()}
 const catalog=data?.catalog;
 if(!Array.isArray(catalog)||catalog.length>4096)bad();
 const out={items:[],skipped:0,defaults:0};
 const clean=s=>typeof s==='string'?s.slice(0,256).replace(/[\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').trim():'';
 const limit=(s,n)=>s.slice(0,n).replace(/[\ud800-\udbff]$/,'').trim();
 function label(t,i){
  const text=clean(t.name)||clean(t.name?.kk)||clean(t.name?.ru);
  const code=limit(clean(typeof t.code==='number'?String(t.code):t.code),60);
  if(!code)return limit(text,60)||'Панель '+(i+1);
  if(!text||code.length>=56)return code;
  if(limit(text,60).toLowerCase().includes(code.toLowerCase()))return limit(text,60);
  return limit(text,57-code.length)+' · '+code
 }
 function price(v){
  if(typeof v==='string'){
   if(v.length>64)return '';
   const s=v.trim();
   if(!/^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:\.0+)?$/.test(s))return '';
   v=Number(s.replace(/\s/g,''))
  }
  return Number.isSafeInteger(v)&&v>0&&v<=9999999999999?v:''
 }
 function embedded(src){
  if(typeof src!=='string'||src.length>8*1024*1024)return false;
  const head=/^data:image\/(jpeg|png|webp);base64,/i.exec(src);
  if(!head)return false;
  const b=src.slice(head[0].length);
  if(b.length<16||b.length%4||!/^[A-Za-z0-9+/]+={0,2}$/.test(b))return false;
  // Fast signature checks for JPEG SOI, PNG, or RIFF + WEBP. Never fetch URLs.
  switch(head[1].toLowerCase()){
   case 'jpeg':return b.startsWith('/9j/');
   case 'png':return b.startsWith('iVBORw0KGgo');
   case 'webp':return b.startsWith('UklGR')&&b.startsWith('XRUJQ',11)
  }
 }
 for(const [i,t] of catalog.entries()){
  if(!t||typeof t!=='object'||Array.isArray(t)){out.skipped++;continue}
  if(t.type!=='panel'||(!t.img&&!(typeof t.id==='string'&&t.id.startsWith('u')))){out.defaults++;continue}
  if(!embedded(t.img)){out.skipped++;continue}
  out.items.push({src:t.img,name:label(t,i),price:price(t.price),unit:'piece',pw:1.22,ph:3})
 }
 return out
}
