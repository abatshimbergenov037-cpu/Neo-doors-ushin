// All lengths enter in metres. Geometry is calculated at millimetre precision.
// One cut list per panel model. Gross, openings, net and purchased are in m².
function estimate(s = {}) {
  const fail = (error, wall = -1, index = -1) => ({ok:false, error, wall, index});
  const number = x => typeof x === 'number' ? x :
    typeof x === 'string' && x.trim() ? Number(x.trim().replace(',', '.')) : NaN;
  const mm = x => Math.round(number(x) * 1000);
  const lengthOK = n => n > 0 && n <= 1000000;
  const m2 = n => n / 1e6;
  if (!Array.isArray(s?.walls) || !s.walls.length) return fail('wall');
  const pw = mm(s.pw), ph = mm(s.ph);
  const horizontal = s.dir === 'h';
  if (!lengthOK(pw) || !lengthOK(ph) || !['v','h',undefined].includes(s.dir)) return fail('panel');
  const [price, rate, deliveryFee, extras, reserve, pct] =
    ['price','labor','delivery','extra','reserve','discount'].map(k => number(s[k] === undefined ? 0 : s[k]));
  if (![price,rate,deliveryFee,extras,reserve,pct].every(n => Number.isFinite(n) && n >= 0) ||
      pct > 100 || reserve > 100 || !['piece','area',undefined].includes(s.unit)) return fail('rate');
  if (s.walls.length > 1000) return fail('limit');
  const details = [], lengths = new Map();
  let full = 0, grossMM = 0, openingsMM = 0, work = 0;
  for (let i = 0; i < s.walls.length; ++i) {
    const wall = s.walls[i], w = mm(wall?.w), h = mm(wall?.h);
    if (!lengthOK(w) || !lengthOK(h)) return fail('wall',i);
    const holes = wall.openings ?? [];
    if (!Array.isArray(holes)) return fail('opening',i);
    const across = horizontal ? h : w, along = horizontal ? w : h;
    const strips = Math.ceil(across / pw);
    work += (strips + holes.length) * (holes.length + 1);
    if (work > 2e6) return fail('limit',i);
    const rects = [];
    let area = 0, pieces = 0;
    for (let j = 0; j < holes.length; ++j) {
      const o = holes[j], a = mm(o?.w), b = mm(o?.h), x = mm(o?.x ?? 0), y = mm(o?.y ?? 0);
      if (!lengthOK(a) || !lengthOK(b) || !Number.isFinite(x+y)) return fail('opening',i,j);
      if (x < 0 || y < 0 || x+a > w || y+b > h) return fail('bounds',i,j);
      const [l,r,lo,hi] = horizontal ? [y,y+b,x,x+a] : [x,x+a,y,y+b];
      if (rects.some(o => l < o.r && r > o.l && lo < o.hi && hi > o.lo)) return fail('overlap',i,j);
      rects.push({l,r,lo,hi});
      area += a*b;
    }
    // Use full-length stock first. Only the last piece of each continuous
    // run can use a remnant. Avoid unnecessary joints and assume no kerf.
    function run(n) {
      full += Math.floor(n / ph);
      pieces += Math.ceil(n / ph);
      const rem = n % ph;
      if (rem) lengths.set(rem, (lengths.get(rem) || 0) + 1);
    }
    for (let l = 0; l < across; l += pw) {
      const r = Math.min(l + pw, across);
      // A partly cut strip still needs its full length. Adjacent apertures
      // can jointly form a gap across the whole strip.
      const events = [];
      for (const o of rects) {
        const span = Math.min(o.r,r) - Math.max(o.l,l);
        if (span > 0) events.push([o.lo,span],[o.hi,-span]);
      }
      events.sort((a,b) => a[0]-b[0]);
      let start = 0, covered = 0;
      for (let k = 0; k < events.length;) {
        const at = events[k][0], gap = covered === r-l;
        do { covered += events[k++][1]; } while (k < events.length && events[k][0] === at);
        if (!gap && covered === r-l) run(at-start);
        if (gap && covered !== r-l) start = at;
      }
      run(along-start);
    }
    grossMM += w*h;
    openingsMM += area;
    details.push({gross:m2(w*h), openings:m2(area), net:m2(w*h-area), strips, pieces});
  }
  // Best-fit decreasing for the remaining lengths, shared across all walls.
  // Keep identical remnants together so large repeated orders run quickly.
  const bins = new Map();
  function keep(size, n) {
    if (size && n) bins.set(size,(bins.get(size) || 0)+n);
  }
  let base = full;
  for (const [length,quantity] of [...lengths].sort((a,b) => b[0]-a[0])) {
    let left = quantity;
    while (left > 0) {
      let space = ph;
      for (const rem of bins.keys()) if (length <= rem && rem < space) space = rem;
      const fit = Math.floor(space/length);
      const take = Math.min(Math.ceil(left / fit), bins.get(space) ?? left);
      if (space === ph) base += take;
      else if (take === bins.get(space)) bins.delete(space);
      else bins.set(space,bins.get(space)-take);
      const used = Math.min(left,take*fit);
      keep(space-fit*length,Math.floor(used/fit));
      if (used % fit) keep(space-(used % fit)*length,1);
      left -= used;
    }
  }
  const gross = m2(grossMM), openings = m2(openingsMM), net = m2(grossMM-openingsMM);
  const frac = base*reserve/100;
  const spare = Math.ceil(frac - Number.EPSILON * frac * 2), count = base+spare;
  const purchased = m2(count*pw*ph);
  const money = n => Number.isInteger(n) ? n : Math.round(n + n*Number.EPSILON);
  const material = money((s.unit === 'area' ? purchased : count)*price);
  const labor = money(net*rate), delivery = money(deliveryFee), extra = money(extras);
  const subtotal = material+labor+delivery+extra;
  if (!Number.isSafeInteger(subtotal) || !Number.isSafeInteger(count*pw*ph)) return fail('limit');
  const discount = Math.min(subtotal,money(subtotal*pct/100));
  return {ok:true,gross,openings,net,base,spare,count,purchased,material,labor,delivery,extra,
    subtotal,discount,total:subtotal-discount,details};
}
