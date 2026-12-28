/* Жаңа объект: сызба (эскиз) ҳәм сүўретлерден бөлмелерди оқыў ямаса қолдан баслаў.
   Сызбаны Claude оқыйды («sample» имканияты, тек Claude ишиндеги бетте). Нәтийже — genState() ушын мағлыўмат. */
import { genState } from './data.js';
import { shrinkPhoto } from './tex.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const PROMPT = `You are reading a hand-drawn sketch (a floor plan with measurements, sometimes wall elevations) and photos of rooms. The data is used to calculate wall panels and a stretch ceiling. The sketch is usually among the first images; the photos show the same rooms and help with windows, doors and heights.

Build a simplified model made ONLY of rectangular rooms. Reply with ONLY one JSON object and no other text:
{"name": string, "rooms": [{"name": string, "w": number, "d": number, "h": number, "x": number, "y": number, "walls": {"n": [OPENING], "e": [OPENING], "s": [OPENING], "w": [OPENING]}}], "notes": [string]}
OPENING = {"t": "win" | "door" | "glass" | "open", "x": number, "w": number, "h": number, "s": number, "guess": boolean}

Rules:
- All numbers are in metres. Convert values written in cm or mm (320 -> 3.2, 2700 -> 2.7, 90 -> 0.9).
- Plan orientation is as drawn on the sketch: x to the right, y downward. "w" is the room size along x, "d" is the size along y, "h" is the ceiling height (2.7 if it is not written and cannot be seen).
- "x", "y" is the position of the room's top-left corner on the plan. Rooms that share a wall must touch exactly: no gap and no overlap. If the relative positions cannot be determined, use x = 0 and y = 0 for every room.
- Split an L-shaped or irregular room into rectangular parts that touch, and connect the parts with an "open" opening on both parts covering the shared side.
- Wall keys: "n" is the top wall on the plan, "s" the bottom wall, "w" the left wall, "e" the right wall.
- For an opening on an "n" or "s" wall, "x" is the distance from the room's LEFT edge on the plan to the opening's left edge. On an "e" or "w" wall, "x" is the distance from the room's TOP edge on the plan.
- "t": "win" is a window, "door" a door with a leaf, "glass" a glazed entrance or shop front, "open" a doorway without a door or a passage between rooms.
- "w" is the opening width, "h" its height, "s" the sill height above the floor (0 for doors). If not written: window 1.2 wide, 1.4 high, sill 0.9; door 0.9 wide, 2.1 high.
- A door or passage between two rooms must appear on BOTH rooms' walls at the matching place.
- "guess" is true when the position or size was estimated and not written on the sketch.
- "name" is the object's name if it is written, otherwise a short description. Write room names and notes in the Karakalpak language in Cyrillic script, short.
- "notes": up to 8 short remarks about what is unclear or assumed and must be checked on site.
- At most 10 rooms. Never invent rooms that are not on the sketch. If the images hold no usable plan or dimensions, reply {"rooms": [], "notes": ["<reason>"]}.`;

const ERR = {
  not_granted: 'Claude қа рухсат берилмеди. Қолдан киргизиўге болады.', sampling_disabled: 'Бул аккаунтта Claude қа сораў жибериў өширилген.',
  rate_limited: 'Лимит таўсылды яки сораў көп. Кейинирек қайта урынып көриң.', session_expired: 'Claude қа қайта кириў керек.',
  image_rejected: 'Сүўрет қабыл етилмеди (түри яки өлшеми). Басқа сүўрет таңлаң.', images_unavailable: 'Бул көринисте сүўрет жибериў ислемейди. Қолдан киргизиң.',
  refused: 'Claude бул сүўретлерди оқыўдан бас тартты.', invalid_json: 'Жуўап түсиниксиз шықты. Қайта урынып көриң.', empty_completion: 'Жуўап бос шықты. Қайта урынып көриң.'
};

export function openWizard(host, { base, onDone, toast }) {
  const st = { files: [], busy: false, msg: '', ctl: null, t0: 0, timer: 0, name: '', note: '' };
  const close = () => { if (st.ctl) st.ctl.abort(); clearInterval(st.timer); host.hidden = true; host.innerHTML = ''; host.onclick = host.onchange = host.oninput = null; };
  const draw = () => {
    host.innerHTML = `<div class="dlg wiz"><header><b>Жаңа объект</b><button class="x" data-w="close" aria-label="Жабыў">×</button></header>
      <p class="note">Клиент объектиниң сызбасын (эскиз, өлшемлери менен) ҳәм бөлмелердиң сүўретлерин таңлаң. Программа бөлмелерди оқып, чертёж, 3D, 360° ҳәм сметаны өзи дүзеди. Кейин өлшемлерди қолдан дүзетесиз.</p>
      <label class="row"><span>Объект аты</span><input class="in wide" id="wzName" value="${esc(st.name)}" placeholder="Мысалы: Айдос үйи" ${st.busy ? 'disabled' : ''}></label>
      <div class="thumbs">${st.files.map((f, i) => `<span class="th"><img src="${f.url}" alt="">${st.busy ? '' : `<button class="x" data-w="del:${i}" aria-label="Алып таслаў">×</button>`}</span>`).join('')}
        ${st.busy || st.files.length >= 8 ? '' : '<label class="th add">+ Сызба / сүўрет<input type="file" id="wzFiles" accept="image/*" multiple hidden></label>'}</div>
      <textarea class="in wide" id="wzNote" rows="2" placeholder="Қосымша түсиндирме (қәлесеңиз): мысалы, потолок бийиклиги 2,7 м" ${st.busy ? 'disabled' : ''}>${esc(st.note)}</textarea>
      <p class="wzmsg${st.busy ? ' busy' : ''}" id="wzMsg" role="status">${esc(st.msg)}</p>
      ${st.busy ? '<div class="btns"><button class="btn sm" data-w="stop">Тоқтатыў</button></div>'
        : `<div class="btns"><button class="btn" data-w="read" ${st.files.length ? '' : 'disabled'}>Сызбадан оқып, дүзиў</button><button class="btn sm" data-w="manual">Қолдан киргиземен</button></div>
      <p class="note">Сызбаны Claude оқыйды: сүўретлер Claude қа жибериледи ҳәм сизиң Claude лимитиңизден жумсалады. Биринши мәрте рухсат соралады. 1–2 минут алыўы мүмкин.</p>`}</div>`;
  };
  const finish = (data, how) => {
    const S = genState(data, base);
    if (st.name.trim()) S.client.name = st.name.trim().slice(0, 60);
    S.obj.imgs = st.files.slice(0, 3).map(f => f.small);
    close(); onDone(S, how);
  };
  async function read() {
    st.busy = true; st.msg = 'Claude қа қосылып атыр…'; st.ctl = new AbortController(); draw();
    const fail = m => { st.busy = false; st.msg = m; clearInterval(st.timer); st.ctl = null; draw(); };
    try {
      const sample = window.claude && claude.use ? await claude.use('sample') : null;
      if (st.ctl.signal.aborted) return fail('');
      if (!sample) return fail('Бул көринисте сызбаны автомат оқыў ислемейди (ол тек Claude ишинде ашылған бетте ислейди). «Қолдан киргиземен» ди басың.');
      const lim = await sample.limits().catch(() => null);
      if (!lim || !lim.images) return fail(ERR.images_unavailable);
      st.t0 = Date.now();
      st.timer = setInterval(() => { const el = host.querySelector('#wzMsg'); if (el) el.textContent = `Сызба оқылып атыр… ${Math.round((Date.now() - st.t0) / 1000)} с (1–2 минут алыўы мүмкин)`; }, 1000);
      st.msg = 'Сызба оқылып атыр…'; draw();
      const data = await sample.json(PROMPT + (st.note.trim() ? '\n\nComment from the measurer (may be in Karakalpak or Russian):\n' + st.note.trim().slice(0, 1500) : ''),
        { images: st.files.slice(0, lim.images.maxCount || 4).map(f => f.blob), modelTier: 'complex', signal: st.ctl.signal });
      clearInterval(st.timer);
      const rooms = data && Array.isArray(data.rooms) ? data.rooms.filter(r => r && +r.w > 0 && +r.d > 0) : [];
      if (!rooms.length) return fail('Сызбадан бөлмелерди оқый алмадым' + (data && Array.isArray(data.notes) && data.notes[0] ? ': ' + String(data.notes[0]).slice(0, 200) : '') + '. Анығырақ сүўрет таңлаң яки қолдан киргизиң.');
      finish(data, 'ai');
    } catch (e) {
      if (e && e.code === 'cancelled') return fail('Тоқтатылды.');
      console.warn(e); fail((e && ERR[e.code]) || 'Сызбаны оқыўда қәте шықты. Қайта урынып көриң яки қолдан киргизиң.');
    }
  }
  host.onclick = e => {
    if (e.target === host && !st.busy) return close();
    const b = e.target.closest('[data-w]'); if (!b) return;
    const [a, v] = b.dataset.w.split(':');
    if (a === 'close') close();
    else if (a === 'del') { st.files.splice(+v, 1); draw(); }
    else if (a === 'stop') { if (st.ctl) st.ctl.abort(); }
    else if (a === 'manual') finish({ name: st.name.trim() || 'Жаңа объект', rooms: [{ name: 'Бөлме 1', w: 4, d: 3, h: 2.7 }], notes: [] }, 'manual');
    else if (a === 'read') read();
  };
  host.oninput = e => { if (e.target.id === 'wzName') st.name = e.target.value; if (e.target.id === 'wzNote') st.note = e.target.value; };
  host.onchange = async e => {
    if (e.target.id !== 'wzFiles') return;
    const list = [...e.target.files].filter(f => /^image\//.test(f.type)).slice(0, 8 - st.files.length);
    for (const f of list) {
      try {
        const url = (await shrinkPhoto(f, 1500)).url, small = (await shrinkPhoto(f, 760)).url;
        const bin = atob(url.split(',')[1]), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
        st.files.push({ url, small, blob: new Blob([u8], { type: 'image/jpeg' }) });
      } catch (err) { toast('Сүўрет ашылмады: ' + f.name); }
    }
    st.msg = ''; draw();
  };
  host.hidden = false; draw();
}

// үлкен сүўретти көрсетиў (сызбаны салыстырып тексериў ушын)
export function showImage(host, src) {
  host.innerHTML = `<div class="dlg wiz"><header><b>Сызба / сүўрет</b><button class="x" data-w="close" aria-label="Жабыў">×</button></header><img class="big" src="${esc(src)}" alt=""></div>`;
  host.onclick = e => { if (e.target === host || e.target.closest('[data-w="close"]')) { host.hidden = true; host.innerHTML = ''; host.onclick = null; } };
  host.hidden = false;
}
