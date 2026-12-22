// A wall elevation. All untrusted measurements become whole millimetres first.
function wallDiagram(s, i = 0) {
  const wall = s?.walls?.[i];
  const mm = v => Math.round(1000 * (typeof v === 'number' ? v :
    typeof v === 'string' && v.length <= 32 && v.trim() ? Number(v.replace(',', '.')) : NaN));
  const valid = n => n > 0 && n <= 1e6;
  const w = mm(wall?.w), h = mm(wall?.h), pw = mm(s?.pw), ph = mm(s?.ph);
  if (!valid(w) || !valid(h)) return '';
  const fmt = n => String(n / 1000).replace('.', ',') + ' м';
  const px = n => Math.round(n * 100) / 100;
  const scale = Math.min(296 / w, 126 / h), W = px(w * scale), H = px(h * scale);
  const L = px(182 - W / 2), T = px(95 - H / 2);
  const hor = s.dir === 'h', across = hor ? h : w, along = hor ? w : h;
  const holes = [];
  const list = Array.isArray(wall.openings) ? wall.openings : [];
  for (const o of list.slice(0, 128)) {
    const x = mm(o?.x ?? 0), y = mm(o?.y ?? 0), a = mm(o?.w), b = mm(o?.h);
    if (!valid(a) || !valid(b) || !(x >= 0 && y >= 0 && x+a <= w && y+b <= h)) continue;
    const [l, r, lo, hi] = hor ? [y, y+b, x, x+a] : [x, x+a, y, y+b];
    holes.push({x, y, a, b, l, r, lo, hi, door: o.kind === 'door'});
  }
  let panels = '', seams = '', fixtures = '';
  const box = (x,y,a,b,style) => `<rect x="${px(x)}" y="${px(y)}" width="${px(a)}" height="${px(b)}" ${style}/>`;
  // Below screen resolution omit dense seam lines instead of drawing a solid block.
  if (valid(pw) && pw * scale >= 2) {
    for (let l = 0, j = 0; l < across; l += pw, j++) {
      const r = Math.min(across, l+pw);
      if (j % 2) panels += box(l*scale, 0, (r-l)*scale, along*scale, 'fill="#e5c39a"');
      if (l) seams += `M${px(l*scale)} 0V${px(along*scale)}`;
      if (!valid(ph) || ph >= along || ph*scale < 2) continue;
      // Partial-width openings are cut out. A full-width gap restarts the panel run.
      const events = [];
      for (const o of holes) {
        const overlap = Math.min(r,o.r) - Math.max(l,o.l);
        if (overlap > 0) events.push([o.lo,overlap],[o.hi,-overlap]);
      }
      events.sort((a,b) => a[0] - b[0]);
      let start = 0, sum = 0;
      const run = end => {
        for (let u = start + ph; u < end; u += ph)
          seams += `M${px(l*scale)} ${px(u*scale)}H${px(r*scale)}`;
      };
      for (let z = 0; z < events.length;) {
        const at = events[z][0], wasGap = sum >= r-l;
        do { sum += events[z++][1]; } while (z < events.length && events[z][0] === at);
        if (!wasGap && sum >= r-l) run(at);
        if (wasGap && sum < r-l) start = at;
      }
      if (sum < r-l) run(along);
    }
  }
  for (const o of holes) {
    const x = o.x*scale, y = (h-o.b-o.y)*scale, a = o.a*scale, b = o.b*scale;
    fixtures += box(x,y,a,b,`fill="${o.door?'#fffffc':'#ecf6f4'}" stroke="#195b48" stroke-width="1.3"`);
    if (a < 9 || b < 10) continue;
    fixtures += box(x+2.5,y+2.5,a-5,b-5,'fill="none" stroke="#85a79e" stroke-width=".75"');
    fixtures += o.door
      ? `<circle cx="${px(x+a-5)}" cy="${px(y+b*.54)}" r="1.35" fill="#195b48"/>`
      : `<path d="M${px(x+a/2)} ${px(y+2.5)}V${px(y+b-2.5)}" stroke="#639082"/>`;
  }
  const title = `Дийўал ${fmt(w)} × ${fmt(h)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title}" viewBox="0 0 340 166" style="display:block;width:100%;height:auto;max-width:460px;margin:auto">
    <title>${title}</title>
    <g transform="translate(${L} ${T})">
      <path stroke="#75978c" fill="none" stroke-width=".9" d="M0 -8H${W}M0 -12v8M${W} -12v8 M-8 0V${H}M-12 0h8M-12 ${H}h8"/>
      <g text-anchor="middle" fill="#195b48" font-family="Arial,sans-serif" font-size="13" font-weight="600">
        <text x="${W/2}" y="-15">${fmt(w)}</text>
        <text transform="translate(-15 ${H/2}) rotate(-90)">${fmt(h)}</text>
      </g>
      <rect width="${W}" height="${H}" fill="#efd5b1"/>
      <g transform="translate(0 ${H}) scale(1 -1)${hor?' matrix(0 1 1 0 0 0)':''}">
        ${panels}${seams ? `<path d="${seams}" stroke="#aa8057" stroke-width=".9" fill="none"/>` : ''}
      </g>
      <rect width="${W}" height="${H}" fill="none" stroke="#966f48" stroke-width="1.1"/>
      ${fixtures}
    </g>
  </svg>`;
}
