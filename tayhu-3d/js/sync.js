/* TAYHU 3D — telefon hám kompyuterdegi dúkan maǵlıwmatın birdey qılıw (Puter.js: paydalanıwshınıń óz Puter akkauntındaǵı KV saqlawı).
   merge() — taza esap: base (sońǵı ret birdey bolǵan halı), local hám server úshewinen jańa hal. Buyırtpa — id boyınsha, sklad — serverdegi sanǵa
   usı jerdegi jańa háreketler (moves) qosıladı, bahalar — gilt boyınsha. Serverde: `tayhu3d` = {rev, n, chain, epoch}, `tayhu3d.<rev>.<i>` = {s: bólek}. */
const canon = x => JSON.stringify(x, (k, v) => v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(k => [k, v[k]])) : v);
export const same = (a, b) => canon(a) === canon(b);
export const blank = () => ({ kassa: { v: 1, no: 0, orders: [], stock: {}, moves: [], cost: {} }, price: {}, work: 0 });
// eki jaqta da ózgerse — serverdegisi qaladı
const map3 = (b = {}, l = {}, s = {}) => { const out = { ...s }; for (const k of new Set([...Object.keys(b), ...Object.keys(l)])) if (!same(l[k], b[k]) && same(s[k], b[k])) { if (k in l) out[k] = l[k]; else delete out[k]; } return out; };

const r3 = v => +(+v).toFixed(3), SET = new Set(['set', 'ibox']), took = o => { const w = {}; if (o?.st === 'sold') for (const l of o.lines) if (l.took) w[l.id] = r3((w[l.id] || 0) - l.n); return w; };
const group = (a, f) => { const m = new Map(); for (const x of a) { const k = f(x); if (k !== undefined) m.set(k, [...(m.get(k) || []), x]); } return m; };
// join — usı qurılma birinshi ret qosılıp atır: serverde bar materialdıń sanı serverdegidey qaladı
export function merge(base, local, server, join) {
  const sure = !!base; base ||= blank(); const B = base.kassa, L = local.kassa, S = server.kassa, map = a => new Map(a.map(o => [o.id, o])), bo = map(B.orders), lo = map(L.orders), so = map(S.orders), at = o => o.u || o.at || 0, orders = [], clash = [];
  for (const s of S.orders) {
    const l = lo.get(s.id), b = bo.get(s.id); if (!l) { if (!(b && same(b, s))) orders.push(s); continue; }   // jergilikli óshirilgen
    const lc = !b || !same(l, b), sc = !b || !same(s, b), o = same(l, s) ? s : lc && !sc ? l : sc && !lc ? s : at(l) > at(s) ? l : s; orders.push(o); if (lc && sc && !same(l, s)) clash.push([o, b]);
  }
  // jańa jergilikli buyırtpalar; nomeri bánt bolsa — jańa nomer
  const used = new Set(orders.map(o => o.no)); let top = Math.max(0, B.no, L.no, S.no, ...S.orders.map(o => o.no), ...L.orders.map(o => o.no));
  for (const l of [...L.orders].sort((a, b) => a.at - b.at)) if (!so.has(l.id) && !bo.has(l.id)) { const o = used.has(l.no) ? { ...l, no: ++top } : l; used.add(o.no); orders.push(o); }
  orders.sort((a, b) => a.no - b.no || a.at - b.at);
  // háreketler: serverdegisi + usı jerde jańa qosılǵanları. Eski háreketler kesip taslanadı (cut — sol waqıtqa shekemgisi joq bolıwı múmkin),
  // sonlıqtan san tariyxtan qayta esaplanbaydı: serverdegi sanǵa tek jańa háreketler qosıladı
  const sk = new Set(S.moves.map(m => m.k)), bk = new Set(B.moves.map(m => m.k)), cut = S.cut || 0, mine = L.moves.filter(m => !sk.has(m.k) && !bk.has(m.k) && m.at > cut), theirs = S.moves.filter(m => !bk.has(m.k));
  // eki jaqta da ózgergen buyırtpa: tańlanǵan halı menen skladtan alınǵanı sáykes bolıwı kerek (mısalı, bir jerde satılıp, ekinshisinde biykarlanǵan)
  for (const [o, b] of clash) {
    const want = took(o), was = took(b), have = {}; for (const m of [...theirs, ...mine]) if (m.o === o.id) have[m.id] = r3((have[m.id] || 0) + m.d);
    for (const id of new Set([...Object.keys(want), ...Object.keys(was), ...Object.keys(have)])) { const d = r3((want[id] || 0) - (was[id] || 0) - (have[id] || 0)); if (d) mine.push({ id, t: d > 0 ? 'back' : 'sale', d, q: 0, at: at(o), k: `fix|${o.id}|${id}|${at(o)}|${d}`, no: o.no, o: o.id }); }
  }
  const stock = {}, fresh = new Map(), last = Math.max(B.cut || 0, ...B.moves.slice(-1).map(m => m.at)), replay = sure && cut <= last, mm = group(mine, m => m.id), tm = group(theirs, m => m.id);
  for (const [id, s] of Object.entries(S.stock)) stock[id] = { ...s };
  for (const [id, l] of Object.entries(L.stock)) if (!stock[id] && (!B.stock[id] || mm.has(id))) stock[id] = { ...l };   // tek usı jerde bar material: sanı jergilikli
  if (!join) for (const [id, my] of mm) {
    if (!S.stock[id]) continue; const both = replay && tm.has(id), seq = [...(both ? tm.get(id) : []), ...my].sort((a, b) => a.at - b.at); let q = both ? B.stock[id]?.q || 0 : S.stock[id].q;
    for (const m of seq) { if (SET.has(m.t)) { fresh.set(m.k, { ...m, d: r3(m.q - q) }); q = m.q; } else { q = r3(Math.max(0, q + m.d)); fresh.set(m.k, { ...m, q }); } }
    stock[id] = { ...(seq.at(-1) === my.at(-1) && L.stock[id] || S.stock[id]), q };
  }
  let moves = [...S.moves, ...mine].map(m => fresh.get(m.k) || m).sort((a, b) => a.at - b.at), gone = Math.max(cut, L.cut || 0); if (moves.length > 4000) { gone = Math.max(gone, moves.at(-3001).at); moves = moves.slice(-3000); }
  const ib = [S.ib, L.ib].filter(Boolean).sort((a, b) => b.at - a.at)[0];
  return { kassa: { v: 1, no: top, orders, stock, moves, cost: map3(B.cost, L.cost, S.cost), ...(ib ? { ib } : {}), ...(gone ? { cut: gone } : {}) }, price: map3(base.price, local.price, server.price), work: local.work !== base.work && server.work === base.work ? local.work : server.work };
}
// iBox-tan alınǵan waqıt (ib.at) ǵana ózgerse, serverge qayta jazıwdıń keregi joq
const core = d => ({ ...d, kassa: { ...d.kassa, ib: d.kassa.ib && { ...d.kassa.ib, at: 0 } } });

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

/* ---------- jıynaqlar: joybarlar hám óz paneller ----------
   Hár zat óz giltinde: `tayhu3d-<name>` = {e: {id: [t, n, x]}} (t — sońǵı ózgergen waqtı, n — bólek sanı, x = 1 — óshirilgen),
   denesi `tayhu3d-<name>.<id>.<t>.<i>` = {s}. Eki qurılmada da ózgerse — keyin ózgergeni qaladı; óshirilgeni basqa qurılmada da óshedi.
   src: {name, list()→[{id, t}], text(id)→string, put(id, string, t)→bool, drop(id), dead()→{id: t}, bury({id: t})} */
export async function shelf(c, src) {
  const K = `${HEAD}-${src.name}`, ent = x => x && typeof x === 'object' && x.e && typeof x.e === 'object' ? Object.fromEntries(Object.entries(x.e).filter(([id, e]) => /^[\w-]{1,64}$/.test(id) && Array.isArray(e) && e[0] > 0 && e[1] >= 0 && e[1] < 200)) : {};
  const E = ent(await c.get(K)), old = [], local = new Map((await src.list()).map(p => [p.id, p.t])), dead = { ...src.dead() }; let dirty = 0, got = 0;
  const wipe = (id, r) => { for (let i = 0; i < r[1]; i++) old.push(`${K}.${id}.${r[0]}.${i}`); };
  // jazıwdan aldın qayta oqıladı: usı arada basqa qurılma qosqanı joǵalmaydı
  const flush = async () => { if (!dirty) return; const F = ent(await c.get(K)), now = Date.now(); for (const [id, f] of Object.entries(F)) if (!E[id] || f[0] > E[id][0]) E[id] = f; for (const [id, e] of Object.entries(E)) if (e[2] && now - e[0] > 2e10) delete E[id]; await c.set(K, { e: E }); dirty = 0; for (const k of old.splice(0)) c.del(k).catch(() => {}); };
  for (const id of new Set([...Object.keys(E), ...local.keys(), ...Object.keys(dead)])) {
    if (!/^[\w-]{1,64}$/.test(id)) continue; const r = E[id], lt = local.get(id), dt = dead[id] || 0; if (lt !== undefined) delete dead[id];
    if (r?.[2] && (lt === undefined || lt <= r[0])) { if (lt !== undefined) { await src.drop(id); got++; } delete dead[id]; continue; }   // basqa qurılmada óshirilgen
    if (lt === undefined && dt && (!r || dt >= r[0])) { if (r) wipe(id, r); E[id] = [dt, 0, 1]; dirty++; delete dead[id]; continue; }   // usı jerde óshirilgen
    if (r && !r[2] && (lt === undefined || lt < r[0])) {   // serverdegisi jańaraq
      const parts = await Promise.all(Array.from({ length: r[1] }, (_, i) => c.get(`${K}.${id}.${r[0]}.${i}`))); if (parts.some(p => !p || typeof p.s !== 'string')) continue;
      let ok = false; try { ok = await src.put(id, parts.map(p => p.s).join(''), r[0]); } catch (e) { console.warn('sync', id, e); } if (ok) got++; delete dead[id]; continue;
    }
    if (lt !== undefined && (!r || lt > r[0])) {   // usı jerdegisi jańaraq
      const text = ascii(await src.text(id)), n = Math.max(1, Math.ceil(text.length / CH)); if (n >= 200) continue;
      for (let i = 0; i < n; i++) await c.set(`${K}.${id}.${lt}.${i}`, { s: text.slice(i * CH, (i + 1) * CH) });
      if (r) wipe(id, r); E[id] = [lt, n]; if (++dirty >= 4) await flush();
    }
  }
  await flush(); src.bury(dead); return got;
}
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
    const moved = rev && m.epoch && head.epoch !== m.epoch, out = merge(moved || !m.rev || head?.chain?.includes(m.rev) ? m.base : null, local, server, !m.rev); if (!same(out, local)) ctx.apply(out);
    save({ ...info, rev, base: rev ? server : null, epoch: head?.epoch }); if (!rev || !same(core(out), core(server))) await push(out, head?.epoch || uid());
  }
  async function run() {
    if (!meta().on) return; if (busy) { again = true; return; } busy = true; clearTimeout(timer); set({ busy: 1, err: '', need: 0 });
    try { let n = 0; do { again = false; await once(); } while (again && ++n < 4); if (meta().on && !state.need) await ctx.more?.(c); set({ busy: 0 }); } catch (e) { console.warn('sync', e?.raw || e); set({ busy: 0, err: e.full ? 'Браузерде орын жоқ.' : why(e), need: /401|unauthor|token/i.test(JSON.stringify(e?.raw || '')) ? 1 : state.need }); } finally { busy = false; }
  }
  const soon = (ms = 1500) => { if (!meta().on) return; clearTimeout(timer); timer = setTimeout(run, ms); };
  return { run, soon, meta, state: () => state, on: () => { save({ ...meta(), on: 1 }); return run(); }, off: () => { clearTimeout(timer); save({}); state = {}; }, force: () => { const m = meta(); if (m.on) { save({ ...m, force: 1 }); soon(100); } } };
}
