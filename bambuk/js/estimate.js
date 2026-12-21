/* Bambuk panel — smeta for the client: A4 pages drawn on canvas, then pictures (JPEG) or one PDF.
   The texts come ready in the chosen language from app.js (estimateDoc), here they are only laid out. */
import { productCanvas, texSize } from './tex.js';

export const PAGE = { w: 1240, h: 1754 }; // A4 at 150 dpi
const M = 76, CW = PAGE.w - 2 * M, TOP = 72, TOP2 = 132, BOT = PAGE.h - 104;
const C = { green: '#173f2e', green2: '#245a41', cane: '#e2c46f', ink: '#151a16', soft: '#4f5a52', mute: '#76817a', line: '#dde3de', bg2: '#f3f5f1', row: '#f7f9f6' };
const FONT = '"Golos Text", system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
const F = (w, s) => `${w} ${s}px ${FONT}`;

const loadImg = src => new Promise(res => {
  if (!src) { res(null); return; }
  const im = new Image();
  im.onload = () => res(im);
  im.onerror = () => res(null);
  im.src = src;
});
// a product picture, waiting for an uploaded photo to finish loading
const prodPic = p => new Promise(res => {
  const c = productCanvas(p, 'sw', () => res(c));
  if (!c.wait) res(c);
});

function wrap(g, text, maxW) {
  const out = [];
  for (const para of String(text ?? '').split('\n')) {
    let cur = '';
    for (const w of para.split(/\s+/).filter(Boolean)) {
      const s = cur ? cur + ' ' + w : w;
      if (!cur || g.measureText(s).width <= maxW) cur = s;
      else { out.push(cur); cur = w; }
    }
    out.push(cur);
  }
  // a word longer than the line is cut by letters
  return out.flatMap(l => {
    if (g.measureText(l).width <= maxW) return [l];
    const parts = [];
    let s = '';
    for (const ch of l) { if (s && g.measureText(s + ch).width > maxW) { parts.push(s); s = ch; } else s += ch; }
    parts.push(s);
    return parts;
  });
}
function rrect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
function text(g, s, x, y, font, color, align = 'left') {
  g.font = font; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic';
  g.fillText(s, x, y);
}
function logo(g, x, y, s) {
  const k = s / 40;
  g.save(); g.translate(x, y); g.scale(k, k);
  g.fillStyle = C.cane; rrect(g, 0, 0, 40, 40, 10); g.fill();
  g.strokeStyle = C.green; g.lineWidth = 4.5; g.lineCap = 'round';
  g.beginPath(); for (const sx of [13, 22, 31]) { g.moveTo(sx, 6); g.lineTo(sx, 34); } g.stroke();
  g.strokeStyle = C.cane; g.lineWidth = 2;
  g.beginPath(); for (const [sx, sy] of [[10.6, 15], [19.6, 23], [28.6, 12], [10.6, 27], [28.6, 25]]) { g.moveTo(sx, sy); g.lineTo(sx + 4.8, sy); } g.stroke();
  g.restore();
}
function swatch(g, p, src, x, y, s) {
  g.save(); rrect(g, x, y, s, s, 8); g.clip();
  if (!src) { g.fillStyle = C.bg2; g.fillRect(x, y, s, s); }
  else if (p.type === 'slat' && !p.img) { const sw = s / 3; for (let i = 0; i < 3; i++) g.drawImage(src, x + i * sw, y, sw, s); }
  else { const a = Math.min(src.width, src.height); g.drawImage(src, (src.width - a) / 2, 0, a, a, x, y, s, s); }
  g.restore();
  g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 1.5; rrect(g, x, y, s, s, 8); g.stroke();
}

// one wall: paint, panels with their picture, profiles, doors and windows, its sizes
function drawWall(g, x, y, cw, ch, wall, pics) {
  const L = wall.lay, W = Math.max(0.1, L.width), H = Math.max(0.1, L.H);
  text(g, wall.title, x, y + 24, F(700, 22), C.ink);
  const aw = cw - 40, ah = ch - 44 - 36, s = Math.min(aw / W, ah / H);
  const dw = W * s, dh = H * s, ox = x + 34 + (aw - dw) / 2, oy = y + 44;
  const Y = v => oy + (H - v) * s;
  g.fillStyle = wall.paint; g.fillRect(ox, oy, dw, dh);
  for (const z of L.zones) {
    const src = z.prod && pics.get(z.prod);
    if (!src || L.hc <= 0) continue;
    const [tw, th] = texSize(z.prod), pat = g.createPattern(src, 'repeat');
    pat.setTransform(new DOMMatrix([tw * s / src.width, 0, 0, th * s / src.height, ox + z.x0 * s, oy + H * s]));
    g.fillStyle = pat;
    g.fillRect(ox + z.x0 * s, Y(L.hc), (z.x1 - z.x0) * s, L.hc * s);
  }
  g.strokeStyle = wall.prof; g.lineWidth = Math.max(2, s * 0.022); g.lineCap = 'butt';
  g.beginPath(); for (const l of L.prof) { g.moveTo(ox + l.x0 * s, Y(l.y0)); g.lineTo(ox + l.x1 * s, Y(l.y1)); } g.stroke();
  for (const o of L.opens) {
    const door = o.t === 'door', rx = ox + o.x0 * s, ry = Y(o.y1), rw = (o.x1 - o.x0) * s, rh = (o.y1 - o.y0) * s;
    g.fillStyle = door ? '#f1ece3' : '#cfe3f1'; g.fillRect(rx, ry, rw, rh);
    g.strokeStyle = '#7d8781'; g.lineWidth = 2; g.strokeRect(rx, ry, rw, rh);
    if (door) { g.fillStyle = '#7d8781'; g.beginPath(); g.arc(rx + rw - 0.1 * s, Y(1), 4, 0, 7); g.fill(); }
    else { g.beginPath(); g.moveTo(rx + rw / 2, ry); g.lineTo(rx + rw / 2, ry + rh); g.stroke(); }
  }
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.5; g.strokeRect(ox, oy, dw, dh);
  text(g, wall.w, ox + dw / 2, oy + dh + 28, F(600, 19), C.soft, 'center');
  g.save(); g.translate(ox - 12, oy + dh / 2); g.rotate(-Math.PI / 2);
  text(g, wall.h, 0, 0, F(600, 19), C.soft, 'center');
  g.restore();
}

/* layout: items placed one under another, a new page when one does not fit */
export async function estimatePages(d) {
  try { await Promise.all([400, 500, 600, 700, 800].map(w => document.fonts.load(F(w, 20), 'Смета ҳәм № 1'))); } catch (e) { /* system font */ }
  const prods = new Set();
  d.lines.forEach(l => l.prod && prods.add(l.prod));
  d.rooms.forEach(r => r.walls.forEach(w => w.lay.zones.forEach(z => z.prod && prods.add(z.prod))));
  const pics = new Map(await Promise.all([...prods].map(async p => [p, await prodPic(p)])));
  const shots = await Promise.all(d.rooms.map(r => Promise.all([r.shot, r.ph].map(u => u ? loadImg(u) : null))));

  const g0 = document.createElement('canvas').getContext('2d');
  const items = [];
  const add = (h, draw, o = {}) => items.push({ h, draw, ...o });

  // header: logo, shop, its phone and address; on the right the title, number and date
  g0.font = F(400, 21);
  const shopLines = d.shop.line ? wrap(g0, d.shop.line, 640) : [];
  const hh = Math.max(92, 52 + shopLines.length * 30) + 34;
  add(hh, (g, y) => {
    logo(g, M, y, 84);
    g.font = F(800, 42);
    const nm = wrap(g, d.shop.name, 600)[0];
    text(g, nm, M + 106, y + 40, F(800, 42), C.green);
    shopLines.forEach((l, i) => text(g, l, M + 106, y + 76 + i * 30, F(400, 21), C.soft));
    text(g, d.title, M + CW, y + 40, F(800, 44), C.ink, 'right');
    text(g, d.sub, M + CW, y + 76, F(500, 22), C.soft, 'right');
    g.fillStyle = C.green; g.fillRect(M, y + hh - 16, CW, 4);
    g.fillStyle = C.cane; g.fillRect(M, y + hh - 12, 180, 4);
  });

  // client and the area
  if (d.client.length) {
    const colW = (CW - 48 - 24) / 2;
    g0.font = F(600, 24);
    const cells = d.client.map(([k, v]) => ({ k, v: wrap(g0, v, colW) }));
    const rows = [];
    for (let i = 0; i < cells.length; i += 2) rows.push(cells.slice(i, i + 2));
    const rh = rows.map(r => 30 + Math.max(...r.map(c => c.v.length)) * 32);
    const h = 40 + rh.reduce((a, b) => a + b, 0) + (rows.length - 1) * 12;
    add(h + 26, (g, y) => {
      g.fillStyle = C.bg2; rrect(g, M, y, CW, h, 16); g.fill();
      let yy = y + 20;
      rows.forEach((r, ri) => {
        r.forEach((c, ci) => {
          const x = M + 24 + ci * (colW + 24);
          text(g, c.k, x, yy + 20, F(500, 18), C.mute);
          c.v.forEach((l, li) => text(g, l, x, yy + 50 + li * 32, F(600, 24), C.ink));
        });
        yy += rh[ri] + 12;
      });
    });
  }

  // rooms: name and size, the 3D picture, wall drawings
  d.rooms.forEach((r, ri) => {
    add(58, (g, y) => {
      text(g, r.title, M, y + 38, F(700, 32), C.ink);
      g.font = F(700, 32);
      text(g, r.dims, M + g.measureText(r.title).width + 16, y + 38, F(500, 24), C.mute);
    }, { keep: true });
    // the 3D picture, then the client's own photo with the panels on it
    for (const im of shots[ri]) {
      if (!im) continue;
      const h = Math.min(560, Math.round(CW * im.height / im.width));
      add(h + 24, (g, y) => {
        g.save(); rrect(g, M, y, CW, h, 16); g.clip();
        const k = Math.max(CW / im.width, h / im.height);
        g.drawImage(im, M + (CW - im.width * k) / 2, y + (h - im.height * k) / 2, im.width * k, im.height * k);
        g.restore();
      });
    }
    // the walls side by side, as wide as they really are against each other; four to a row at most
    // (a round or many-sided room has more)
    for (let i = 0; i < r.walls.length; i += 4) {
      const row = r.walls.slice(i, i + 4), gap = 18, ch = 230, sum = row.reduce((a, w) => a + Math.max(0.5, w.lay.width), 0);
      const room = CW - gap * (row.length - 1), ws = row.map(w => Math.min(520, room * Math.max(0.5, w.lay.width) / sum));
      add(ch + 16, (g, y) => {
        let x = M;
        row.forEach((w, k) => { drawWall(g, x, y, ws[k], ch, w, pics); x += ws[k] + gap; });
      });
    }
    add(16, () => {});
  });

  // the table
  const cols = { no: M + 14, name: M + 62, qty: M + CW - 420, price: M + CW - 214, sum: M + CW - 14 };
  const nameW = cols.qty - 150 - cols.name - 64;
  const thead = { h: 52, draw: (g, y) => {
    g.fillStyle = C.green; rrect(g, M, y, CW, 52, 10); g.fill();
    const f = F(600, 20), c = '#ffffff', b = y + 33;
    text(g, d.head[0], cols.no, b, f, c);
    text(g, d.head[1], cols.name, b, f, c);
    text(g, d.head[2], cols.qty, b, f, c, 'right');
    text(g, d.head[3], cols.price, b, f, c, 'right');
    text(g, d.head[4], cols.sum, b, f, c, 'right');
  } };
  items.push({ ...thead, keep: true, head: true });
  d.lines.forEach((l, i) => {
    g0.font = F(600, 23);
    const nm = wrap(g0, l.name, nameW);
    g0.font = F(400, 19);
    const sb = l.sub ? wrap(g0, l.sub, nameW) : [];
    const h = Math.max(l.prod ? 56 : 0, nm.length * 30 + sb.length * 25) + 30;
    add(h, (g, y) => {
      if (i % 2) { g.fillStyle = C.row; g.fillRect(M, y, CW, h); }
      g.fillStyle = C.line; g.fillRect(M, y + h - 1.5, CW, 1.5);
      const b = y + 15 + 23, tx = l.prod ? cols.name + 66 : cols.name;
      text(g, String(i + 1), cols.no, b, F(500, 21), C.mute);
      if (l.prod) swatch(g, l.prod, pics.get(l.prod), cols.name, y + 15, 52);
      nm.forEach((s, k) => text(g, s, tx, b + k * 30, F(600, 23), C.ink));
      sb.forEach((s, k) => text(g, s, tx, b + nm.length * 30 - 4 + k * 25, F(400, 19), C.mute));
      text(g, l.qty, cols.qty, b, F(500, 22), C.ink, 'right');
      text(g, l.price, cols.price, b, F(400, 22), C.soft, 'right');
      text(g, l.sum, cols.sum, b, F(700, 22), C.ink, 'right');
    }, { row: true });
  });

  // totals
  const tw = 600, tx = M + CW - tw, th = d.totals.length * 40 + 112;
  items.push({ h: th + 24, tail: true, draw: (g, y) => {
    let yy = y + 30;
    d.totals.forEach(([k, v]) => {
      text(g, k, tx + 24, yy + 6, F(500, 22), C.soft);
      text(g, v, M + CW - 24, yy + 6, F(600, 22), C.ink, 'right');
      yy += 40;
    });
    const by = y + th - 92;
    g.fillStyle = C.green; rrect(g, tx, by, tw, 92, 16); g.fill();
    text(g, d.pay[0], tx + 28, by + 56, F(600, 24), '#ffffff');
    text(g, d.pay[1], M + CW - 28, by + 60, F(800, 42), C.cane, 'right');
  } });

  // the shop's note: how long the price holds, prepayment, ...
  if (d.note) {
    g0.font = F(400, 22);
    const nl = wrap(g0, d.note, CW - 56);
    const h = nl.length * 32 + 40;
    add(h + 10, (g, y) => {
      g.fillStyle = C.bg2; rrect(g, M, y, CW, h, 14); g.fill();
      g.fillStyle = C.cane; g.fillRect(M, y + 14, 5, h - 28);
      nl.forEach((l, i) => text(g, l, M + 30, y + 42 + i * 32, F(400, 22), C.soft));
    });
  }

  // pages
  const pages = [];
  let page = null, y = 0;
  const newPage = () => { page = []; pages.push(page); y = pages.length === 1 ? TOP : TOP2; };
  newPage();
  items.forEach((it, i) => {
    const next = items[i + 1];
    const need = it.h + (it.keep && next ? next.h : 0);
    const top = pages.length === 1 ? TOP : TOP2;
    if (y + need > BOT && y > top) {
      const old = page;
      newPage();
      // the totals never stand alone: the last two rows of the table come along
      const moved = [];
      if (it.tail) while (moved.length < 2 && old.length > 2 && old[old.length - 1].row) moved.unshift(old.pop());
      if (moved.length && old[old.length - 1].head) old.pop(); // no table header left without rows
      if (it.row || moved.length) { page.push({ ...thead, y }); y += thead.h; }
      for (const m of moved) { page.push({ ...m, y }); y += m.h; }
    }
    page.push({ ...it, y });
    y += it.h;
  });

  return pages.map((items, pi) => {
    const cv = document.createElement('canvas');
    cv.width = PAGE.w; cv.height = PAGE.h;
    const g = cv.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, PAGE.w, PAGE.h);
    if (pi) {
      logo(g, M, 52, 44);
      text(g, d.shop.name, M + 60, 84, F(700, 24), C.green);
      text(g, `${d.title} ${d.sub}`, M + CW, 84, F(500, 20), C.soft, 'right');
      g.fillStyle = C.line; g.fillRect(M, 112, CW, 2);
    }
    for (const it of items) it.draw(g, it.y);
    g.fillStyle = C.line; g.fillRect(M, BOT + 34, CW, 2);
    g.font = F(400, 18);
    text(g, wrap(g, d.foot, CW - 140)[0] || '', M, BOT + 68, F(400, 18), C.mute);
    if (pages.length > 1) text(g, `${pi + 1} / ${pages.length}`, M + CW, BOT + 68, F(500, 18), C.mute, 'right');
    return cv;
  });
}

/* PDF with one JPEG per page (A4) */
export async function makePDF(jpegs, title = '') {
  const enc = new TextEncoder(), parts = [], offs = [];
  let len = 0;
  const put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const obj = (n, ...body) => { offs[n] = len; put(`${n} 0 obj\n`); body.forEach(put); put('\nendobj\n'); };
  const n = jpegs.length, pw = 595.28, ph = 841.89, info = 3 + 3 * n;
  put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
  obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  obj(2, `<< /Type /Pages /Kids [${jpegs.map((_, i) => `${3 + 3 * i} 0 R`).join(' ')}] /Count ${n} >>`);
  for (let i = 0; i < n; i++) {
    const p = 3 + 3 * i, bytes = new Uint8Array(await jpegs[i].arrayBuffer()), cs = `q ${pw} 0 0 ${ph} 0 0 cm /I${i} Do Q`;
    obj(p, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /I${i} ${p + 2} 0 R >> >> /Contents ${p + 1} 0 R >>`);
    obj(p + 1, `<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
    obj(p + 2, `<< /Type /XObject /Subtype /Image /Width ${PAGE.w} /Height ${PAGE.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`, bytes, '\nendstream');
  }
  const u16 = s => '<FEFF' + Array.from({ length: s.length }, (_, i) => s.charCodeAt(i).toString(16).padStart(4, '0')).join('') + '>';
  obj(info, `<< /Title ${u16(title)} /Producer (Bambuk panel) >>`);
  const xref = len, size = info + 1;
  put(`xref\n0 ${size}\n0000000000 65535 f \n` + offs.slice(1).map(o => String(o).padStart(10, '0') + ' 00000 n \n').join(''));
  put(`trailer\n<< /Size ${size} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: 'application/pdf' });
}
