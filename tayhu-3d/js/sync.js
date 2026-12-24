/* TAYHU 3D — telefon hám kompyuterdegi dúkan maǵlıwmatın birdey qılıw (Puter.js: paydalanıwshınıń óz Puter akkauntındaǵı KV saqlawı).
   merge() — taza esap: base (sońǵı ret birdey bolǵan halı), local hám server úshewinen jańa hal. Buyırtpa — id boyınsha, sklad — háreketler
   (moves) dizimin qosıp qayta esaplaw, bahalar — gilt boyınsha. Serverde: `tayhu3d` = {rev, n, chain, epoch}, `tayhu3d.<rev>.<i>` = {s: bólek}. */
const canon = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
export const same = (a, b) => canon(a) === canon(b);
export const blank = () => ({ kassa: { v: 1, no: 0, orders: [], stock: {}, moves: [], cost: {} }, price: {}, work: 0 });
// eki jaqta da ózgerse — serverdegisi qaladı
const map3 = (b = {}, l = {}, s = {}) => { const out = { ...s }; for (const k of new Set([...Object.keys(b), ...Object.keys(l)])) if (!same(l[k], b[k]) && same(s[k], b[k])) { if (k in l) out[k] = l[k]; else delete out[k]; } return out; };

export function merge(base, local, server) {
  base ||= blank(); const B = base.kassa, L = local.kassa, S = server.kassa, map = a => new Map(a.map(o => [o.id, o])), bo = map(B.orders), lo = map(L.orders), so = map(S.orders), at = o => o.u || o.at || 0, orders = [];
  for (const s of S.orders) {
    const l = lo.get(s.id), b = bo.get(s.id); if (!l) { if (!(b && same(b, s))) orders.push(s); continue; }   // jergilikli óshirilgen
    const lc = !b || !same(l, b), sc = !b || !same(s, b); orders.push(same(l, s) ? s : lc && !sc ? l : sc && !lc ? s : at(l) > at(s) ? l : s);
  }
  // jańa jergilikli buyırtpalar; nomeri bánt bolsa — jańa nomer
  const used = new Set(orders.map(o => o.no)); let top = Math.max(0, B.no, L.no, S.no, ...S.orders.map(o => o.no), ...L.orders.map(o => o.no));
  for (const l of [...L.orders].sort((a, b) => a.at - b.at)) if (!so.has(l.id) && !bo.has(l.id)) { const o = used.has(l.no) ? { ...l, no: ++top } : l; used.add(o.no); orders.push(o); }
  orders.sort((a, b) => a.no - b.no || a.at - b.at);
  // háreketler: serverdegisi + usı jerde jańa qosılǵanları (nusqadan tiklengende alıp taslanǵanı qaytıp kelmeydi)
  const seen = new Set([...S.moves, ...B.moves].map(m => m.k)), moves = [...S.moves, ...L.moves.filter(m => !seen.has(m.k))];
  // buyırtpa halı menen skladtan alınǵanı sáykes bolıwı kerek (mısalı, bir jerde satılıp, ekinshisinde biykarlanǵan)
  for (const o of orders) {
    const want = {}, have = {}; if (o.st === 'sold') for (const l of o.lines) if (l.took) want[l.id] = (want[l.id] || 0) - l.n; for (const m of moves) if (m.o === o.id) have[m.id] = (have[m.id] || 0) + m.d;
    for (const id of new Set([...Object.keys(want), ...Object.keys(have)])) { const d = (want[id] || 0) - (have[id] || 0); if (d) moves.push({ id, t: d > 0 ? 'back' : 'sale', d, q: 0, at: at(o), k: `fix|${o.id}|${id}|${at(o)}|${d}`, no: o.no, o: o.id }); }
  }
  moves.sort((a, b) => a.at - b.at || (a.k < b.k ? -1 : a.k > b.k ? 1 : 0));
  const stock = {}, name = id => L.stock[id]?.name || S.stock[id]?.name || '';
  const out = moves.map(m => { const s = stock[m.id] ||= { name: name(m.id), q: 0 }; if (m.t === 'set') { const d = m.q - s.q; s.q = m.q; return { ...m, d }; } s.q = Math.max(0, s.q + m.d); return { ...m, q: s.q }; });
  for (const [id, s] of Object.entries({ ...S.stock, ...L.stock })) stock[id] ||= { name: s.name, q: s.q };
  return { kassa: { v: 1, no: top, orders, stock, moves: out, cost: map3(B.cost, L.cost, S.cost) }, price: map3(base.price, local.price, server.price), work: local.work !== base.work && server.work === base.work ? local.work : server.work };
}

/* ---------- Puter ---------- */
export function puterCloud() {
  let p = null; const P = () => window.puter, one = f => f.catch(e => { throw e instanceof Error ? e : Object.assign(new Error('cloud'), { raw: e }); });
  return {
    ready: () => P()?.kv ? Promise.resolve() : p ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'https://js.puter.com/v2/'; s.onload = () => P()?.kv ? ok() : no(new Error('load')); s.onerror = () => { p = null; s.remove(); no(new Error('load')); }; document.head.append(s); }),
    signedIn: () => { try { return !!P().auth.isSignedIn(); } catch { return false; } },
    signIn: o => one(P().auth.signIn(o)), signOut: () => P().auth.signOut(), user: () => one(P().auth.getUser()),
    get: k => one(P().kv.get(k)), set: (k, v) => one(P().kv.set(k, v)), del: k => one(P().kv.del(k))
  };
}
export function why(e) {
  let raw = ''; try { raw = JSON.stringify(e?.raw ?? '') || ''; } catch { /* */ } const all = `${raw} ${e?.message || ''}`.toLowerCase();
  return /popup_blocked/.test(all) ? 'Кириў айнасы ашылмады: браузерде pop-up айналарға рухсат берип, қайта басың.' : /auth_window_closed/.test(all) ? 'Кириў айнасы жабылып қалды. Қайта басың.'
    : /load/.test(e?.message || '') ? 'Puter хызмети жүкленбеди. Интернетти тексериң.' : /insufficient_funds|402|storage_limit|413/.test(all) ? 'Puter аккаунтыңыздың бийпул лимити таўсылған.'
    : /too_many|429/.test(all) ? 'Көп сораў жиберилди. Бираздан кейин өзи қайта урынады.' : /401|unauthor|token|forbidden|403/.test(all) ? 'Puter аккаунтына қайта кириў керек.'
    : /bad$/.test(e?.message || '') ? 'Сервердеги мағлыўмат оқылмады.' : 'Байланыс жоқ. Бираздан кейин өзи қайта урынады.';
}

/* ---------- qozǵawshı ---------- */
const META = 'tayhu3d-sync', HEAD = 'tayhu3d', CH = 150000;
const uid = () => crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
const ascii = s => s.replace(/[\u007f-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
// ctx: {cloud, doc()→{kassa,price,work}, apply(doc), valid(x)→doc|null, show(state)}
export function engine(ctx) {
  const meta = () => { try { return JSON.parse(localStorage.getItem(META)) || {}; } catch { return {}; } }, save = m => { try { localStorage.setItem(META, JSON.stringify(m)); } catch { throw Object.assign(new Error('full'), { full: 1 }); } };
  let busy = false, again = false, timer = 0, state = {}; const c = ctx.cloud, set = s => { state = { ...state, ...s }; ctx.show(state); };
  async function pull(h) {
    const parts = await Promise.all(Array.from({ length: h.n }, (_, i) => c.get(`${HEAD}.${h.rev}.${i}`))); if (parts.some(p => !p || typeof p.s !== 'string')) { again = true; return null; }   // usı waqıtta basqa qurılma jańasın jazǵan
    let d = null; try { d = ctx.valid(JSON.parse(parts.map(p => p.s).join(''))); } catch { /* buzılǵan */ } if (!d) throw new Error('bad'); return d;
  }
  async function once() {
    await c.ready(); if (!c.signedIn()) return set({ need: 1 }); const u = await c.user(); let m = meta(); if (!m.on) return; if (m.user && m.user !== u.username) m = { on: 1 };
    const head = await c.get(HEAD), rev = head?.rev || null, known = rev && rev === m.rev && m.base; let server = blank();
    if (rev && !known) { server = await pull(head); if (!server) return; } else if (known) server = m.base;
    const push = async (out, epoch) => {
      const h2 = await c.get(HEAD); if ((h2?.rev || null) !== rev) { again = true; return; }
      const id = uid(), text = ascii(JSON.stringify(out)), n = Math.max(1, Math.ceil(text.length / CH));
      for (let i = 0; i < n; i++) await c.set(`${HEAD}.${id}.${i}`, { s: text.slice(i * CH, (i + 1) * CH) });
      await c.set(HEAD, { rev: id, n, at: Date.now(), epoch, chain: [...(epoch === head?.epoch ? head.chain || [] : []), id].slice(-40) });
      save({ ...meta(), rev: id, base: out, epoch, at: Date.now() }); if (rev) for (let i = 0; i < head.n; i++) c.del(`${HEAD}.${rev}.${i}`).catch(() => {});
    };
    // usı jerden jergilikli jazıwǵa shekem kútiw joq: oqıw hám jazıw arasında adamnıń ózgerisi kirip qalmaydı
    const local = ctx.doc(), info = { on: 1, user: u.username, temp: !!u.is_temp, at: Date.now() };
    if (m.force) { save({ ...info, rev: m.rev, base: m.base, epoch: m.epoch, force: 1 }); await push(local, uid()); if (!again) { const x = meta(); delete x.force; save(x); } return; }   // nusqadan tiklengen: serverdegisi almastırıladı
    // meniń sońǵı jazǵanım basqa qurılmanıki menen almasıp ketken bolsa, base isenimsiz: tek qosıp biriktiriledi.
    // Basqa qurılmada nusqadan tiklengen bolsa (epoch basqa): ol alıp taslaǵanı ketedi, usı jerde jańa qosılǵanı qaladı
    const moved = rev && m.epoch && head.epoch !== m.epoch, out = merge(moved || !m.rev || head?.chain?.includes(m.rev) ? m.base : null, local, server); if (!same(out, local)) ctx.apply(out);
    save({ ...info, rev, base: rev ? server : null, epoch: head?.epoch }); if (!rev || !same(out, server)) await push(out, head?.epoch || uid());
  }
  async function run() {
    if (!meta().on) return; if (busy) { again = true; return; } busy = true; clearTimeout(timer); set({ busy: 1, err: '', need: 0 });
    try { let n = 0; do { again = false; await once(); } while (again && ++n < 4); set({ busy: 0 }); } catch (e) { console.warn('sync', e?.raw || e); set({ busy: 0, err: e.full ? 'Браузерде орын жоқ.' : why(e), need: /401|unauthor|token/i.test(JSON.stringify(e?.raw || '')) ? 1 : state.need }); } finally { busy = false; }
  }
  const soon = (ms = 1500) => { if (!meta().on) return; clearTimeout(timer); timer = setTimeout(run, ms); };
  return { run, soon, meta, state: () => state, on: () => { save({ ...meta(), on: 1 }); return run(); }, off: () => { clearTimeout(timer); save({}); state = {}; }, force: () => { const m = meta(); if (m.on) { save({ ...m, force: 1 }); soon(100); } } };
}
