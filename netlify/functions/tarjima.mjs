/* Neo Doors — WeChat awdarmashı ushın Claude funkciyası (tarjima/ beti usı jerge soraw jiberedi).
 *
 * Netlify > Project configuration > Environment variables:
 *   ANTHROPIC_API_KEY — Claude API gilti (platform.claude.com → API keys)
 *   TARJIMA_KOD       — betke kiriw kodı: tek kodı bar adam awdarma ala aladı
 * Ózgertkennen keyin saytqa qayta deploy etiń.
 *
 * Tekseriw: GET /.netlify/functions/tarjima → {"claude":true,"kod":true}
 * Juwap NDJSON aǵımı: {"d":"tekst bólimi"} ... sońında {"done":true} yamasa {"error":"..."}.
 */
import Anthropic from '@anthropic-ai/sdk';
import { createHash, timingSafeEqual } from 'node:crypto';
import P from '../../tarjima/prompts.js';

const MODEL = 'claude-opus-5-5';
const ORIGINS = [
  'https://neodoors-uz.github.io',
  'https://abatshimbergenov037-cpu.github.io',
  'https://neodoors-katalog.netlify.app'
];
const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_TEXT = 8000;
const MAX_IMAGES = 5;
const MAX_IMAGE_B64 = 2_500_000;
const MAX_BODY = 5_500_000; // Netlify accepts about 6 MB per request

const cors = req => {
  const o = req.headers.get('origin');
  const h = { Vary: 'Origin' };
  if (o && (ORIGINS.includes(o) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o))) {
    h['Access-Control-Allow-Origin'] = o;
    h['Access-Control-Allow-Headers'] = 'content-type, x-kod';
    h['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    h['Access-Control-Max-Age'] = '86400';
  }
  return h;
};

const json = (req, status, obj) => new Response(JSON.stringify(obj), {
  status,
  headers: { ...cors(req), 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
});

const kod = () => String(process.env.TARJIMA_KOD || '').trim();
const sha = s => createHash('sha256').update(String(s)).digest();
const kodOk = given => !!kod() && timingSafeEqual(sha(String(given || '').trim()), sha(kod()));

const errCode = e => {
  if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return 'key';
  if (e instanceof Anthropic.RateLimitError) return 'rate';
  if (e instanceof Anthropic.BadRequestError) return 'bad_request'; // also: credit balance too low
  if (e instanceof Anthropic.APIError) return 'upstream';
  return 'upstream';
};

// What Claude reads: the shared prompt plus the viewer's text or screenshots.
function content(o) {
  const scr = P.scripts.includes(o.scr) ? o.scr : 'kir';
  if (o.mode === 'img') {
    const imgs = Array.isArray(o.images) ? o.images : [];
    if (!imgs.length || imgs.length > MAX_IMAGES) return { error: 'images' };
    const blocks = [];
    for (const im of imgs) {
      const type = String((im && im.type) || ''), data = String((im && im.data) || '');
      if (!TYPES.includes(type) || !data || data.length > MAX_IMAGE_B64 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) return { error: 'image' };
      blocks.push({ type: 'image', source: { type: 'base64', media_type: type, data } });
    }
    return { content: [...blocks, { type: 'text', text: P.shots(scr, blocks.length) }] };
  }
  if (o.mode !== 'kaa' && o.mode !== 'zh') return { error: 'mode' };
  const text = String(o.text ?? '').replace(/\u0000/g, '').trim();
  if (!text) return { error: 'empty' };
  if (text.length > MAX_TEXT) return { error: 'too_large' };
  return { content: o.mode === 'zh' ? P.reply(scr, text) : P.text(scr, text) };
}

export default async req => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(req) });
  if (req.method === 'GET') {
    return json(req, 200, { ok: true, service: 'neo-doors-tarjima', claude: !!process.env.ANTHROPIC_API_KEY, kod: !!kod() });
  }
  if (req.method !== 'POST') return json(req, 405, { ok: false, error: 'method' });
  if (!kod() || !process.env.ANTHROPIC_API_KEY) return json(req, 503, { ok: false, error: 'not_configured' });
  if (!kodOk(req.headers.get('x-kod'))) return json(req, 401, { ok: false, error: 'kod' });

  const raw = await req.text();
  if (raw.length > MAX_BODY) return json(req, 413, { ok: false, error: 'too_large' });
  let o;
  try { o = JSON.parse(raw); } catch (e) { return json(req, 400, { ok: false, error: 'json' }); }
  if (!o || typeof o !== 'object') return json(req, 400, { ok: false, error: 'json' });
  const c = content(o);
  if (c.error) return json(req, c.error === 'too_large' ? 413 : 400, { ok: false, error: c.error });

  const client = new Anthropic();
  const ac = new AbortController();
  if (req.signal) req.signal.addEventListener('abort', () => ac.abort());
  const enc = new TextEncoder();

  const body = new ReadableStream({
    async start(ctrl) {
      const send = x => { try { ctrl.enqueue(enc.encode(JSON.stringify(x) + '\n')); } catch (e) { /* reader gone */ } };
      try {
        const stream = client.beta.messages.stream({
          model: MODEL,
          max_tokens: 8000,
          // low effort: a translation needs little thinking, and the page waits for it
          output_config: { effort: 'low' },
          // if Claude declines, the API retries the same request on a fallback model
          betas: ['server-side-fallback-2026-07-01'],
          fallbacks: 'default',
          messages: [{ role: 'user', content: c.content }]
        }, { signal: ac.signal });
        for await (const ev of stream) {
          if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta' && ev.delta.text) send({ d: ev.delta.text });
        }
        const msg = await stream.finalMessage();
        if (msg.stop_reason === 'refusal') send({ error: 'refused' });
        else send({ done: true, truncated: msg.stop_reason === 'max_tokens' });
      } catch (e) {
        if (!ac.signal.aborted) {
          console.error('tarjima:', e && e.status, e && e.message);
          send({ error: errCode(e) });
        }
      } finally {
        try { ctrl.close(); } catch (e) { /* already closed */ }
      }
    },
    cancel() { ac.abort(); }
  });

  return new Response(body, {
    headers: { ...cors(req), 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }
  });
};
