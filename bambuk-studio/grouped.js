// Estimate each matching cut list once. Services and discounts belong to the room.
function roomEstimate(state, specs) {
  const fail = (error, wall = -1) => ({ok:false,error,wall,index:-1});
  const number = v => typeof v === 'number' ? v :
    typeof v === 'string' && v.trim() ? Number(v.replace(/\s/g,'').replace(',','.')) : NaN;
  const rate = v => v == null || (typeof v === 'string' && !v.trim()) ? 0 : number(v);
  const walls = state?.walls;
  if (!Array.isArray(walls) || !walls.length) return fail('wall');
  if (walls.length > 1000) return fail('limit');
  if (!Array.isArray(specs) || specs.length !== walls.length)
    return fail('panel', Array.isArray(specs) && specs.length < walls.length ? specs.length : 0);
  const [reserve,laborRate,deliveryFee,extraFee,pct] =
    ['reserve','labor','delivery','extra','discount'].map(k => rate(state[k]));
  if (![reserve,laborRate,deliveryFee,extraFee,pct].every(v=>Number.isFinite(v) && v>=0) ||
      reserve>100 || pct>100) return fail('rate');

  const keyed = new Map();
  for (let i=0; i<walls.length; i++) {
    const spec = specs[i];
    if (!spec || spec.key == null || ![0,1,2].includes(spec.style ?? 0)) return fail('panel',i);
    const pw = number(spec.pw), ph = number(spec.ph), price = rate(spec.price);
    const dir = spec.dir ?? 'v', unit = spec.unit ?? 'piece';
    const key = JSON.stringify([spec.key,spec.style ?? 0,pw,ph,dir,price,unit]);
    if (!keyed.has(key)) keyed.set(key,{spec,indices:[],params:{pw,ph,dir,price,unit,reserve}});
    keyed.get(key).indices.push(i);
  }

  const details = Array(walls.length), groups = [];
  let grossMM = 0, openingsMM = 0, purchasedMM = 0, missingWall = -1;
  let base = 0, spare = 0, material = 0, firstError;
  for (const {spec,indices,params} of keyed.values()) {
    const r = estimate({...params,walls:indices.map(i=>walls[i])});
    if (!r.ok) {
      const wall = indices[r.wall<0 ? 0 : r.wall];
      if (!firstError || wall<firstError.wall) firstError = {...r,wall};
      continue;
    }
    const complete = r.count === 0 || params.price>0;
    groups.push({...r,spec,indices,complete});
    indices.forEach((i,j) => {
      details[i] = r.details[j];
      if (!complete && r.details[j].pieces && (missingWall<0 || i<missingWall)) missingWall = i;
    });
    grossMM += Math.round(r.gross*1e6);
    openingsMM += Math.round(r.openings*1e6);
    purchasedMM += Math.round(r.purchased*1e6);
    base += r.base;
    spare += r.spare;
    material += r.material;
  }
  if (firstError) return firstError;
  const gross = grossMM/1e6, openings = openingsMM/1e6, net = (grossMM-openingsMM)/1e6;
  const count = base+spare, purchased = purchasedMM/1e6;
  const money = n => Number.isInteger(n) ? n : Math.round(n+n*Number.EPSILON);
  const labor = money(laborRate*net), delivery = money(deliveryFee), extra = money(extraFee);
  const subtotal = material+labor+delivery+extra;
  if (!Number.isSafeInteger(subtotal) || !Number.isSafeInteger(purchasedMM)) return fail('limit');
  const discount = Math.min(subtotal,money(subtotal*pct/100));
  return {ok:true,gross,openings,net,base,spare,count,purchased,material,labor,delivery,extra,
    subtotal,discount,total:subtotal-discount,details,groups,complete:missingWall<0,missingWall};
}
