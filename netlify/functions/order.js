/* Neo Doors — buyırtpanı Telegramǵa jiberiw (Netlify funkciyası).
 *
 * Netlify > Site configuration > Environment variables:
 *   TG_TOKEN — @BotFather bergen bot tokeni (mısalı 123456:ABC-...)
 *   TG_CHAT  — buyırtpa barıwı kerek chat id (bir neshe bolsa útir menen: 11111,-100222)
 * Ózgertkennen keyin saytqa qayta deploy etiń.
 */
const http = require('http');
const https = require('https');

const API = (process.env.TG_API || 'https://api.telegram.org').replace(/\/$/, '');
const HEAD = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff'
};
const reply = (code, obj) => ({ statusCode: code, headers: HEAD, body: JSON.stringify(obj) });

const esc = s => String(s ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const str = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim().slice(0, max);
const money = v => Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' swm';

function post(url, data, timeout = 5000) {
  return new Promise(resolve => {
    const body = JSON.stringify(data);
    const u = new URL(url);
    const req = (u.protocol === 'http:' ? http : https).request(u, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) },
      timeout
    }, res => {
      let buf = '';
      res.setEncoding('utf8');
      res.on('data', c => { buf += c; });
      res.on('end', () => { let j = null; try { j = JSON.parse(buf); } catch (e) { /* not json */ } resolve({ status: res.statusCode, json: j }); });
    });
    req.on('timeout', () => req.destroy(new Error('timeout')));
    req.on('error', e => resolve({ status: 0, json: null, error: e.message }));
    req.end(body);
  });
}

function orderId() {
  // short, readable: day of month + 4 base36 chars, e.g. 17-K3F9
  const d = new Date(Date.now() + 5 * 3600e3); // Tashkent time
  const r = Math.floor(Math.random() * 36 ** 4).toString(36).toUpperCase().padStart(4, '0');
  return String(d.getUTCDate()).padStart(2, '0') + '-' + r;
}

function stamp() {
  const d = new Date(Date.now() + 5 * 3600e3);
  const p = n => String(n).padStart(2, '0');
  return `${p(d.getUTCDate())}.${p(d.getUTCMonth() + 1)}.${d.getUTCFullYear()} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
}

exports.handler = async event => {
  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers: { ...HEAD, Allow: 'POST, OPTIONS' }, body: '' };
  if (event.httpMethod === 'GET') {
    const ok = !!(process.env.TG_TOKEN && process.env.TG_CHAT);
    return reply(200, { ok: true, service: 'neo-doors-order', telegram: ok ? 'configured' : 'not_configured' });
  }
  if (event.httpMethod !== 'POST') return reply(405, { ok: false, error: 'method' });

  const token = (process.env.TG_TOKEN || process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chats = (process.env.TG_CHAT || process.env.TELEGRAM_CHAT_ID || '').split(/[\s,;]+/).filter(Boolean);
  if (!token || !chats.length) return reply(503, { ok: false, error: 'not_configured' });

  let raw = event.body || '';
  if (event.isBase64Encoded) raw = Buffer.from(raw, 'base64').toString('utf8');
  if (raw.length > 30000) return reply(413, { ok: false, error: 'too_large' });
  let o;
  try { o = JSON.parse(raw); } catch (e) { return reply(400, { ok: false, error: 'json' }); }
  if (!o || typeof o !== 'object') return reply(400, { ok: false, error: 'json' });

  // spam: hidden field filled, or the form was sent faster than a person can type
  if (o.website || (typeof o.t === 'number' && o.t < 500)) return reply(200, { ok: true, id: orderId() });

  const name = str(o.name, 60);
  const phone = '+998' + String(o.phone || '').replace(/\D/g, '').replace(/^998/, '').slice(0, 9);
  const method = o.method === 'pickup' ? 'pickup' : 'delivery';
  const address = str(o.address, 200);
  const note = str(o.note, 500);
  const source = str(o.source, 120);
  const install = !!o.install;
  const pay = o.pay === 'nasiya' ? 'nasiya' : o.pay === 'naq' ? 'naq' : '';
  const items = (Array.isArray(o.items) ? o.items : []).slice(0, 40).map(x => ({
    n: Math.max(0, Math.min(999, parseInt(x && x.n, 10) || 0)),
    name: str(x && x.name, 80),
    type: str(x && x.type, 30),
    series: str(x && x.series, 40),
    qty: Math.max(1, Math.min(99, parseInt(x && x.qty, 10) || 1)),
    size: str(x && x.size, 30),
    price: Math.max(0, Number(x && x.price) || 0),
    img: /^img\/doors\/[\w-]+\.(jpe?g|png|webp)$/i.test(String(x && x.img)) ? String(x.img) : ''
  })).filter(x => x.n && x.name);

  if (name.length < 2 || phone.length !== 13 || !items.length || (method === 'delivery' && address.length < 3)) {
    return reply(400, { ok: false, error: 'invalid' });
  }

  const host = (event.headers && (event.headers['x-forwarded-host'] || event.headers.host)) || '';
  const site = (process.env.URL || (host ? 'https://' + host : '')).replace(/\/$/, '');
  const id = orderId();
  const count = items.reduce((a, x) => a + x.qty, 0);
  const sum = items.reduce((a, x) => a + x.price * x.qty, 0);

  const lines = items.map((x, k) => {
    const link = site ? `<a href="${esc(site)}/dukan/#/p/${x.n}">${esc(x.name)}</a>` : esc(x.name);
    return `${k + 1}. <b>${link}</b> — ${x.qty} dana\n    ${esc(x.type)} · ${esc(x.series)}\n    Ólshemi: ${x.size ? esc(x.size) : 'ólshewshi ólshep beredi'}` +
      (x.price ? `\n    Baxası: ${money(x.price)}` : '');
  });
  const text = [
    `🛒 <b>Jańa buyırtpa № ${id}</b>`,
    `🕒 ${stamp()}`,
    '',
    `👤 ${esc(name)}`,
    `📞 ${phone}`,
    method === 'pickup' ? '🏬 Dúkannan alıp ketedi' : `🚚 Jetkizip beriw: ${esc(address)}`,
    `🔧 Ornatıw: ${install ? 'kerek' : 'kerek emes'}`,
    ...(pay ? [pay === 'nasiya' ? '💳 Tólew: <b>NASIYA</b>' : '💵 Tólew: tolıq tólew'] : []),
    '',
    `<b>Tovarlar (${count} dana):</b>`,
    ...lines,
    ...(sum ? ['', `💰 Jámi: <b>${money(sum)}</b>`] : []),
    ...(note ? ['', `💬 ${esc(note)}`] : []),
    ...(source ? ['', `📣 Derek: ${esc(source)}`] : [])
  ].join('\n').slice(0, 4000);

  const sent = await Promise.all(chats.map(chat => post(`${API}/bot${token}/sendMessage`, {
    chat_id: chat, text, parse_mode: 'HTML', disable_web_page_preview: true
  })));
  const okCount = sent.filter(r => r.json && r.json.ok).length;
  if (!okCount) {
    console.error('telegram failed', sent.map(r => (r.json && r.json.description) || r.error || r.status));
    return reply(502, { ok: false, error: 'telegram' });
  }

  // photos of the ordered doors, so the manager sees them at once (best effort)
  const photos = site ? items.filter(x => x.img).slice(0, 10) : [];
  if (photos.length) {
    const media = photos.map((x, k) => ({ type: 'photo', media: `${site}/${x.img}`, caption: `${k + 1}. ${x.name} — ${x.qty} dana` }));
    await Promise.all(chats.map(chat => photos.length === 1
      ? post(`${API}/bot${token}/sendPhoto`, { chat_id: chat, photo: media[0].media, caption: media[0].caption }, 3500)
      : post(`${API}/bot${token}/sendMediaGroup`, { chat_id: chat, media }, 3500)));
  }

  return reply(200, { ok: true, id });
};
