/* Neo Doors — flipbook katalog */
{
  const IT = window.NEO_ITEMS || [];
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = n => String(n).padStart(2, '0');

  /* ---------------- content ---------------- */
  const SER = [
    { k: 'rossiya-krashenye', t: 'Rossiya krashenye', d: 'Boyalǵan ishki esikler' },
    { k: 'eko-shpon', t: 'Eko shpon', d: 'Eko shpon qaplamalı ishki esikler' },
    { k: 'mestnye-krashenye', t: 'Mestnye krashenye', d: 'Jergilikli boyalǵan ishki esikler' },
    { k: 'bella', t: 'Bella', d: 'Ishki esikler seriyası' },
    { k: 'skinovyy', t: 'Skinovyy', d: 'Ishki esikler seriyası' }
  ];
  const PH = [['+998 90 700 33 77', '+998907003377'], ['+998 95 029 37 70', '+998950293770']];
  const HOURS = 'Seysenbi–Jeksenbi: 09:00–18:00';
  const byN = n => IT.find(i => i.n === n);
  const ent = IT.filter(i => i.s === 'entrance');
  const inter = IT.filter(i => i.s !== 'entrance');
  SER.forEach(s => { s.items = IT.filter(i => i.s === s.k); });
  const serOf = i => i.s === 'entrance' ? 'Sirtqi esikler' : 'Ishki esikler · ' + (SER.find(s => s.k === i.s) || {}).t;

  // split a list into pages of at most `max`, as evenly as possible
  const chunk = (a, max) => {
    const p = Math.ceil(a.length / max), b = Math.floor(a.length / p), x = a.length % p, out = [];
    for (let k = 0, i = 0; k < p; k++) { const n = b + (k < x ? 1 : 0); out.push(a.slice(i, i + n)); i += n; }
    return out;
  };

  /* ---------------- page plan ---------------- */
  const plan = [{ t: 'cover' }, { t: 'about' }, { t: 'toc' }, { t: 'div', k: 'entrance' }];
  chunk(ent, 2).forEach(g => plan.push({ t: 'ent', items: g }));
  plan.push({ t: 'div', k: 'interior' });
  SER.forEach(s => chunk(s.items, 4).forEach((g, j) => plan.push({ t: 'int', s, items: g, first: j === 0 })));
  plan.push({ t: 'steps' }, { t: 'contact' });
  if (plan.length % 2 === 0) plan.push({ t: 'gallery' }); // keep the back cover on a left page
  plan.push({ t: 'back' });
  const N = plan.length;

  // page numbers (1-based) for everything the contents page points at
  const P = {};
  plan.forEach((pg, i) => {
    const n = i + 1;
    if (pg.t === 'div') P[pg.k] = n;
    if (pg.t === 'ent' && !P.entFirst) P.entFirst = n;
    if (pg.t === 'ent') P.entLast = n;
    if (pg.t === 'int' && pg.first) pg.s.p0 = n;
    if (pg.t === 'int') pg.s.p1 = n;
    if (pg.t === 'steps') P.steps = n;
    if (pg.t === 'contact') P.contact = n;
    (pg.items || []).forEach(it => { it.p = n; });
  });

  /* ---------------- page templates ---------------- */
  const IC = {
    ok: '<svg viewBox="0 0 24 24"><path d="M8.5 12.5l2.5 2.5 4.5-5"/><circle cx="12" cy="12" r="9"/></svg>',
    truck: '<svg viewBox="0 0 24 24"><rect x="2.5" y="7" width="12.5" height="10" rx="1.5"/><path d="M15 10h3.5l3 3.5V17H15z"/><circle cx="7" cy="18" r="1.6"/><circle cx="18" cy="18" r="1.6"/></svg>',
    ruler: '<svg viewBox="0 0 24 24"><path d="M3 15.5L15.5 3 21 8.5 8.5 21z"/><path d="M7 11.5l2 2M10 8.5l2 2M13 5.5l2 2"/></svg>',
    home: '<svg viewBox="0 0 24 24"><path d="M4 20.5V9.5l8-6 8 6v11"/><path d="M9.5 20.5V14h5v6.5"/></svg>',
    zoom: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2M8 11h6M11 8v6"/></svg>'
  };
  const wm = '<span class="wm"><b>NEO</b>DOORS</span>';
  const hd = label => `<div class="hd">${wm}<span>${esc(label)}</span></div>`;
  const ft = n => `<div class="ft"><b>${n}</b><span>Neo Doors · Esikler katalogı 2026</span></div>`;
  const img = (i, cls = '') => `<img src="${esc(i.img)}" alt="${esc(i.name)}" class="${cls}" loading="lazy" decoding="async">`;
  const card = i => `<button class="pc" type="button" data-n="${i.n}" aria-label="${esc(i.name)} — tolıǵıraq"><span class="ph">${img(i)}<span class="zoom">${IC.zoom}</span></span><span class="pt"><span class="no">№ ${pad(i.n)}</span><span class="nm">${esc(i.code)}</span><span class="sp">${esc(i.spec)}</span></span></button>`;
  const tel = () => PH.map(p => `<a href="tel:${p[1]}">${p[0]}</a>`).join('');
  const tocRow = (title, note, page, sub) => {
    const nt = note ? `<small>${esc(note)}</small>` : '';
    return `<button class="tr${sub ? ' sub' : ''}" type="button" data-go="${page}"><b>${esc(title)}</b>${sub ? nt + `<i>${page}</i>` : `<i>${page}</i>` + nt}</button>`;
  };

  // the fourth cell on pages that hold three doors
  let promo = 0;
  const PROMO = [
    () => `<div class="cta"><h4>Ólshewshini shaqırıń</h4><p>Spesialist úyińizge kelip esik ornın ólshep beredi. Arnaulı ólshem hám tús boyınsha da buyırtpa qabıllaymız.</p><div class="tel">${tel()}<small>${HOURS}</small></div></div>`,
    () => `<div class="cta dk2"><h4>150+ model shou-rumda</h4><p>Bul katalogta modellerdiń bir bólimi berilgen. Tolıq katalogtı Aǵash Bazar bazarındaǵı «Neo Doors» dúkanında kóriń.</p><div class="tel"><small>${HOURS}</small><small>Kiriw aldında avtoturaq bar</small></div></div>`,
    () => `<div class="cta"><h4>Súwret jiberiń</h4><p>Oyıǵıńızdıń súwretin yaki ólshemlerin Telegram arqalı jiberiń — jumıs kúni ishinde juwap beremiz hám byudjetke say 2–3 variant usınamız.</p><div class="tel">${tel()}</div></div>`,
    () => `<div class="cta dk2"><h4>Kepillik hám jetkiziw</h4><p>Barlıq ónimge kepillik beriledi. Nókis boyınsha 3–7 kúnde jetkizip, ornatıp beremiz.</p><div class="tel">${tel()}</div></div>`
  ];

  const T = {
    cover: () => ({
      cls: 'dk cover', hard: 1,
      html: `<div class="bg"><img src="${byN(12).img}" alt="" style="object-position:50% 40%"></div>
      <div class="cv">
        <div class="row"><img src="img/logo.webp" alt="Neo Doors"><div class="yr"><b>2026</b>Katalog</div></div>
        <h1>Úyińiz ushın esikler</h1>
        <div class="sub">Sirtqi hám ishki esikler · ${IT.length} model</div>
        <div class="bt"><span>Nókis · Aǵash Bazar</span><b>${PH[0][0]}</b></div>
      </div>`
    }),
    about: n => ({
      cls: '',
      html: `<div class="ab-img"><img src="${byN(1).img}" alt="${esc(byN(1).name)}"></div>
      <div class="ab">
        <div class="ey">Neo Doors · Nókis</div>
        <h2>Esik – úyińizdiń birinshi tásiri</h2>
        <p>Biz siz ushın isenimli, sapalı hám kórkem esiklerdi usınamız. Bul katalogta bar bolǵan modellerdiń bir bólimi — tolıq katalogtı shou-rumda kóriwińiz múmkin.</p>
        <div class="facts"><div><b>150+</b><span>katalogta model</span></div><div><b>3–7</b><span>kúnde jetkiziw</span></div><div><b>Kepillik</b><span>barlıq ónimge</span></div></div>
        <div class="svc">
          <div>${IC.ok}<p style="margin:0"><b>Kepillik</b><span>barlıq ónimge</span></p></div>
          <div>${IC.truck}<p style="margin:0"><b>Jetkiziw</b><span>Nókis boyınsha</span></p></div>
          <div>${IC.home}<p style="margin:0"><b>Arnaulı buyırtpa</b><span>ólshem hám tús boyınsha</span></p></div>
          <div>${IC.ruler}<p style="margin:0"><b>Ólshew hám ornatıw</b><span>spesialist úyińizge keledi</span></p></div>
        </div>
      </div>${ft(n)}`
    }),
    toc: n => ({
      cls: '',
      html: `<div class="toc"><h2>Mazmunı</h2>
        ${tocRow('Biz haqqımızda', '', 2)}
        ${tocRow('Sirtqi esikler', ent.length + ' model · metall sirtqi esikler', P.entrance)}
        ${tocRow('Ishki esikler', inter.length + ' model · ' + SER.length + ' seriya', P.interior)}
        ${SER.map(s => tocRow(s.t, s.items.length + ' model', s.p0, 1)).join('')}
        ${tocRow('Buyırtpa beriw', 'ólshew, jetkiziw, ornatıw', P.steps)}
        ${tocRow('Baylanıs', 'telefon, mánzil, jumıs waqtı', P.contact)}
      </div>
      <div class="mos">${[5, 12, 16, 31, 46].map(k => img(byN(k))).join('')}</div>${ft(n)}`
    }),
    div: (n, pg) => pg.k === 'entrance' ? {
      cls: 'dk dv',
      html: `<div class="bg"><img src="${byN(7).img}" alt="" style="object-position:50% 35%"></div>
      <div class="dvc">${wm}
        <div class="cnt">${ent.length} model · ${P.entFirst}–${P.entLast} betler</div>
        <h2>Sirtqi esikler</h2>
        <p>Úyińizdi qorǵaytuǵın bekkem metall esikler — zamanagóy hám klassikalıq dizaynda.</p>
        <ul class="feat"><li>Sanlı qulıplı modeller</li><li>Aǵash tekstura hám fresa dekor</li><li>Eki qanatlı hám framugalı esikler</li><li>Shıńı panelli dizayn</li></ul>
        ${ft(n)}
      </div>`
    } : {
      cls: 'dk dv lt',
      html: `<div class="bg"><img src="${byN(31).img}" alt="" style="object-position:50% 30%"></div>
      <div class="dvc">${wm}
        <div class="cnt">${inter.length} model · ${SER.length} seriya</div>
        <h2>Ishki esikler</h2>
        <div class="sl">${SER.map(s => tocRow(s.t, s.items.length + ' model', s.p0)).join('')}</div>
        ${ft(n)}
      </div>`
    },
    ent: (n, pg) => ({
      cls: 'dk',
      html: `${hd('Sirtqi esikler')}<div class="grid g2">${pg.items.map(card).join('')}</div>${ft(n)}`
    }),
    int: (n, pg) => {
      const cells = pg.items.map(card);
      if (cells.length === 3) cells.push(PROMO[promo++ % PROMO.length]());
      return {
        cls: '',
        html: `${hd('Ishki esikler · ' + pg.s.t)}${pg.first ? `<div class="sb"><h2>${esc(pg.s.t)}</h2><p><b>${pg.s.items.length} model</b>${esc(pg.s.d)}</p></div>` : ''}<div class="grid">${cells.join('')}</div>${ft(n)}`
      };
    },
    steps: n => ({
      cls: 'cr',
      html: `<div class="st"><h2>Buyırtpa beriw ańsat</h2>
        <p class="lead">Katalogtan unaǵan modeldi belgileń — qalǵanın biz isleymiz.</p>
        <div class="steps">
          <div><em>1</em><p style="margin:0"><b>Modeldi saylań</b><span>Usı katalogtan esikti saylań yamasa shou-rumǵa kelip tiri kóriń.</span></p></div>
          <div><em>2</em><p style="margin:0"><b>Ólshew</b><span>Spesialist úyińizge kelip, esik ornın dál ólshep beredi.</span></p></div>
          <div><em>3</em><p style="margin:0"><b>Jetkiziw</b><span>Nókis boyınsha 3–7 kún ishinde jetkizip beremiz.</span></p></div>
          <div><em>4</em><p style="margin:0"><b>Ornatıw hám kepillik</b><span>Esikti ornatamız, barlıq ónimge kepillik beriledi.</span></p></div>
        </div>
        <div class="note"><b>Telegram arqalı jazıń:</b> oyıǵıńızdıń súwretin yaki ólshemlerin jiberiń — jumıs kúni ishinde juwap beremiz hám byudjetke say 2–3 variant usınamız.</div>
      </div>
      <div class="strip">${[26, 44, 60].map(k => img(byN(k))).join('')}</div>${ft(n)}`
    }),
    contact: n => ({
      cls: '',
      html: `<div class="ct"><h2>Baylanıs</h2>
        <p class="lead">Biz benen baylanısıń — stilińizge say esik saylap beremiz.</p>
        <div class="ph2">${tel()}<small>${HOURS}</small></div>
        <dl>
          <dt>Mánzil</dt><dd>Qaraqalpaqstan Respublikası, Nókis qalası, Aǵash Bazar bazarı, «Neo Doors» dúkanı</dd>
          <dt>Shou-rum</dt><dd>Kiriw aldında avtoturaq bar</dd>
          <dt>E-pochta</dt><dd>hello@neodoors.uz</dd>
          <dt>Sayt</dt><dd>neodoorsl.netlify.app</dd>
        </dl>
      </div>
      <div class="ct-img"><img src="${byN(44).img}" alt="" loading="lazy"></div>${ft(n)}`
    }),
    gallery: n => ({
      cls: '',
      html: `${hd('Galereya')}<div class="grid">${[3, 19, 41, 63].map(k => card(byN(k))).join('')}</div>${ft(n)}`
    }),
    back: () => ({
      cls: 'dk back', hard: 1,
      html: `<img class="lg" src="img/logo.webp" alt="Neo Doors">
      <p class="tg">Sapalı. Bekkem. Esikler.</p>
      <div class="bk">${tel()}<span>${HOURS}</span><span>Nókis · Aǵash Bazar · «Neo Doors» dúkanı</span></div>
      <div class="cp">© 2026 Neo Doors</div>`
    })
  };

  // render every page once; the same markup is reused for the book and the thumbnails
  const R = plan.map((pg, i) => {
    const r = T[pg.t](i + 1, pg);
    r.side = i === 0 ? 'r' : (i % 2 ? 'l' : 'r');
    return r;
  });
  const pageHTML = () => R.map((r, i) =>
    `<div class="page ${r.side}${r.hard ? ' hard' : ''}"${r.hard ? ' data-density="hard"' : ''} data-p="${i + 1}"><div class="pg ${r.cls}">${r.html}</div></div>`
  ).join('');

  /* ---------------- viewer ---------------- */
  const stage = $('#stage'), book = $('#book'), rng = $('#rng');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RATIO = 600 / 848;
  const ZOOMS = [1, 1.5, 2, 2.75];
  let pf = null, mode = null, cur = 0, zi = 0, auto = null, snd = true;
  try { snd = localStorage.getItem('neo-sound') !== '0'; } catch (e) { /* no storage */ }

  const fit = () => {
    const cs = getComputedStyle(stage);
    const aw = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const ah = stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const m = (aw < 700 || aw / ah < 1.0) ? 'portrait' : 'landscape';
    const pw = Math.max(120, Math.min(m === 'portrait' ? aw : aw / 2, ah * RATIO));
    return { m, w: Math.floor((m === 'portrait' ? 1 : 2) * pw * ZOOMS[zi]) };
  };

  const size = w => {
    book.style.width = w + 'px';
    book.style.maxWidth = 'none';
    book.style.minWidth = '0';
    book.style.minHeight = '0';
  };

  const build = start => {
    const f = fit();
    if (pf) {
      // tear down without removing #book (PageFlip.destroy() would delete it)
      try { pf.getRender().stopped = true; pf.getUI().destroy(); } catch (e) { /* already gone */ }
      pf = null;
    }
    book.removeAttribute('style');
    book.className = '';
    book.innerHTML = pageHTML();
    size(f.w);
    mode = f.m;
    pf = new St.PageFlip(book, {
      width: 600, height: 848, size: 'stretch',
      minWidth: mode === 'portrait' ? 100000 : 40, maxWidth: 5000, minHeight: 40, maxHeight: 8000,
      usePortrait: mode === 'portrait', showCover: true, autoSize: true,
      drawShadow: true, maxShadowOpacity: 0.5, flippingTime: reduce ? 250 : 850,
      mobileScrollSupport: false, clickEventForward: true, useMouseEvents: true,
      swipeDistance: 30, showPageCorners: true, disableFlipByClick: false, startPage: start
    });
    pf.loadFromHTML(book.querySelectorAll('.page'));
    size(f.w);
    book.classList.add(mode === 'portrait' ? 'pm' : 'lm');
    pf.update();
    const pan = document.createElement('div');
    pan.className = 'pan';
    book.appendChild(pan);
    bindPan(pan);
    pf.on('flip', e => { cur = e.data; sync(); });
    pf.on('changeState', e => { if (e.data === 'flipping') flipSound(); });
    pf.on('changeOrientation', () => sync());
    cur = pf.getCurrentPageIndex();
    sync();
  };

  const relayout = () => {
    if (!pf) return;
    const f = fit();
    if (f.m !== mode) { build(cur); return; }
    size(f.w);
    pf.update();
  };

  // label of what is visible now, e.g. "4–5"
  const spread = i => {
    if (mode === 'portrait' || i === 0) return [i + 1];
    const s = i % 2 ? i : i - 1;
    return s + 1 >= N ? [N] : [s + 1, Math.min(s + 2, N)];
  };

  const sync = () => {
    const sp = spread(cur);
    $('#pgc').textContent = sp.join('–');
    $('#pgt').textContent = '/ ' + N;
    rng.max = N;
    rng.value = sp[0];
    const atStart = cur <= 0, atEnd = sp[sp.length - 1] >= N;
    ['#bFirst', '#bPrev', '#sPrev'].forEach(s => { $(s).disabled = atStart; });
    ['#bLast', '#bNext', '#sNext'].forEach(s => { $(s).disabled = atEnd; });
    try { history.replaceState(null, '', '#bet-' + sp[0]); } catch (e) { /* sandboxed */ }
    document.querySelectorAll('.th').forEach(t => t.classList.toggle('cur', sp.includes(+t.dataset.go)));
    preloadAround(sp[0]);
    if (atEnd && auto) toggleAuto(false);
  };

  const go = p => {
    if (!pf) return;
    const i = Math.max(0, Math.min(N - 1, p - 1));
    if (spread(cur).includes(i + 1)) return;
    if (zi > 0 || Math.abs(i - cur) > 6) { pf.turnToPage(i); cur = pf.getCurrentPageIndex(); sync(); }
    else pf.flip(i);
  };
  const next = () => pf && pf.flipNext();
  const prev = () => pf && pf.flipPrev();

  /* ---- page sound (synthesised paper swish, no audio file) ---- */
  let ac = null;
  const flipSound = () => {
    if (!snd) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime, len = 0.42, sr = ac.sampleRate;
      const buf = ac.createBuffer(1, Math.floor(sr * len), sr), d = buf.getChannelData(0);
      for (let k = 0; k < d.length; k++) { const x = k / d.length; d[k] = (Math.random() * 2 - 1) * ((1 - x) ** 2) * Math.min(1, x * 14); }
      const src = ac.createBufferSource(); src.buffer = buf;
      const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.7;
      bp.frequency.setValueAtTime(700, t); bp.frequency.exponentialRampToValueAtTime(3200, t + 0.32);
      const g = ac.createGain(); g.gain.value = 0.32;
      src.connect(bp).connect(g).connect(ac.destination);
      src.start(t);
    } catch (e) { /* audio not allowed */ }
  };

  /* ---- autoplay ---- */
  const toggleAuto = on => {
    const b = $('#bAuto');
    if (on === undefined) on = !auto;
    clearInterval(auto); auto = null;
    if (on) {
      if (spread(cur).includes(N)) go(1);
      auto = setInterval(next, 3800);
    }
    b.setAttribute('aria-pressed', String(!!on));
  };

  /* ---- zoom ---- */
  const setZoom = k => {
    zi = Math.max(0, Math.min(ZOOMS.length - 1, k));
    stage.classList.toggle('z', zi > 0);
    $('#bZout').disabled = zi === 0;
    const cx = stage.scrollLeft + stage.clientWidth / 2, cy = stage.scrollTop + stage.clientHeight / 2;
    const ow = book.offsetWidth || 1;
    relayout();
    const r = book.offsetWidth / ow;
    stage.scrollLeft = cx * r - stage.clientWidth / 2;
    stage.scrollTop = cy * r - stage.clientHeight / 2;
  };

  // when zoomed, drag pans the page; a tap still opens a door card or link
  function bindPan(el) {
    let sx = 0, sy = 0, moved = 0, id = null;
    el.addEventListener('pointerdown', e => { id = e.pointerId; sx = e.clientX; sy = e.clientY; moved = 0; el.setPointerCapture(id); el.classList.add('drag'); });
    el.addEventListener('pointermove', e => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      moved += Math.abs(dx) + Math.abs(dy);
      stage.scrollLeft -= dx; stage.scrollTop -= dy;
      sx = e.clientX; sy = e.clientY;
    });
    const end = e => {
      if (e.pointerId !== id) return;
      id = null; el.classList.remove('drag');
      if (moved < 8) {
        el.style.display = 'none';
        const t = document.elementFromPoint(e.clientX, e.clientY);
        el.style.display = '';
        const a = t && t.closest('.pc,[data-go],a');
        if (a) a.click();
      }
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  /* ---- image preloading: nearby pages first ---- */
  const loaded = new Set();
  const want = [];
  let busy = 0;
  const pump = () => {
    while (busy < 4 && want.length) {
      const src = want.shift();
      if (loaded.has(src)) continue;
      loaded.add(src); busy++;
      const im = new Image();
      im.onload = im.onerror = () => { busy--; pump(); };
      im.src = src;
    }
  };
  const srcsOf = p => { const r = R[p - 1]; return r ? [...r.html.matchAll(/src="([^"]+)"/g)].map(m => m[1]) : []; };
  const preloadAround = p => {
    const list = [];
    for (let k = p - 2; k <= p + 5; k++) list.push(...srcsOf(k));
    want.unshift(...list.filter(s => !loaded.has(s)));
    pump();
  };

  /* ---- panel: contents, thumbnails, search ---- */
  const panel = $('#panel');
  let thumbsDone = false;
  const openPanel = (view, keep) => {
    if (!keep && panel.classList.contains('open') && panel.dataset.view === view) { closePanel(); return; }
    panel.dataset.view = view;
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    panel.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.view === view)));
    panel.querySelectorAll('.pv').forEach(v => v.classList.toggle('on', v.dataset.pv === view));
    if (view === 'thumbs') {
      if (!thumbsDone) {
        thumbsDone = true;
        $('#vThumbs').innerHTML = R.map((r, i) =>
          `<div class="th" role="button" tabindex="0" data-go="${i + 1}" aria-label="${i + 1}-bet"><div class="tbx ${r.side}"><div class="pg ${r.cls}" inert aria-hidden="true">${r.html}</div></div><span>${i + 1}</span></div>`
        ).join('');
        sync();
      }
      const tb = $('#vThumbs .tbx');
      if (tb) $('#vThumbs').style.setProperty('--k', tb.clientWidth / 600);
      const c = $('#vThumbs .th.cur');
      if (c) c.scrollIntoView({ block: 'center' });
    }
    if (view === 'search' && !keep) setTimeout(() => $('#q').focus(), 50);
  };
  const closePanel = () => { panel.classList.remove('open'); panel.setAttribute('aria-hidden', 'true'); };
  const narrow = () => innerWidth < 900;

  $('#vToc').innerHTML = [
    ['Muqaba', '', 1], ['Biz haqqımızda', '', 2], ['Mazmunı', '', 3],
    ['Sirtqi esikler', ent.length + ' model', P.entrance],
    ['Ishki esikler', inter.length + ' model', P.interior],
    ...SER.map(s => [s.t, s.items.length + ' model · ' + s.p0 + '–' + s.p1 + ' betler', s.p0, 1]),
    ['Buyırtpa beriw', '', P.steps], ['Baylanıs', '', P.contact], ['Artqı muqaba', '', N]
  ].map(([t, note, p, sub]) => `<button class="tocrow${sub ? ' sub' : ''}" type="button" data-go="${p}"><b>${esc(t)}</b><i>${p}</i>${note ? `<small>${esc(note)}</small>` : ''}</button>`).join('');

  const norm = s => String(s).toLowerCase().replace(/ё/g, 'е');
  const search = () => {
    const q = norm($('#q').value.trim()).replace(/^№\s*/, '');
    const hits = IT.filter(i => !q || norm([i.n, pad(i.n), i.name, i.code, i.spec, serOf(i)].join(' ')).includes(q));
    $('#qn').textContent = q ? (hits.length ? hits.length + ' model tabıldı' : 'Hesh nárse tabılmadı') : IT.length + ' model';
    $('#vRes').innerHTML = hits.map(i =>
      `<button class="res" type="button" data-hit="${i.n}"><img src="${esc(i.img)}" alt="" loading="lazy"><span><b>${esc(i.code)}</b><small>№ ${pad(i.n)} · ${esc(serOf(i))}</small></span><i>${i.p}-bet</i></button>`
    ).join('');
  };
  search();

  const flash = n => {
    setTimeout(() => {
      book.querySelectorAll(`.pc[data-n="${n}"]`).forEach(c => {
        c.classList.add('hl');
        setTimeout(() => c.classList.remove('hl'), 2200);
      });
    }, 900);
  };

  /* ---- lightbox ---- */
  const lb = $('#lb');
  let lbN = 1;
  const showItem = n => {
    const i = byN(n); if (!i) return;
    lbN = n;
    $('#lbImg').src = i.img;
    $('#lbImg').alt = i.name;
    $('#lbNo').textContent = '№ ' + pad(i.n) + ' · ' + i.p + '-bet';
    $('#lbName').textContent = i.code;
    $('#lbSer').textContent = serOf(i);
    $('#lbSpec').textContent = i.s === 'entrance' ? i.spec : '';
    $('#lbPrev').disabled = n <= 1;
    $('#lbNext').disabled = n >= IT.length;
  };
  const openItem = n => {
    showItem(n);
    if (auto) toggleAuto(false);
    try { if (!lb.open) lb.showModal(); } catch (e) { lb.setAttribute('open', ''); }
  };
  const closeLb = () => { try { lb.close(); } catch (e) { lb.removeAttribute('open'); } };

  /* ---- toast & copy link ---- */
  let tt = null;
  const toast = msg => {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('on');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600);
  };

  /* ---------------- events ---------------- */
  book.addEventListener('click', e => {
    const c = e.target.closest('.pc');
    if (c) { openItem(+c.dataset.n); return; }
    const g = e.target.closest('[data-go]');
    if (g) go(+g.dataset.go);
  });
  panel.addEventListener('click', e => {
    const tab = e.target.closest('.tabs button');
    if (tab) { openPanel(tab.dataset.view); return; }
    const g = e.target.closest('[data-go]');
    if (g) { go(+g.dataset.go); if (narrow()) closePanel(); return; }
    const h = e.target.closest('[data-hit]');
    if (h) { const it = byN(+h.dataset.hit); go(it.p); flash(it.n); if (narrow()) closePanel(); }
  });
  panel.addEventListener('keydown', e => {
    const t = e.target.closest('.th');
    if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); t.click(); }
  });
  $('#pClose').onclick = closePanel;
  $('#q').addEventListener('input', search);
  // header search box (desktop) shows its results in the side panel
  $('#hq').addEventListener('input', () => {
    $('#q').value = $('#hq').value;
    search();
    openPanel('search', true);
  });
  $('#hq').addEventListener('keydown', e => {
    if (e.key === 'Enter') { const r = $('#vRes .res'); if (r) r.click(); }
    if (e.key === 'Escape') closePanel();
  });

  $('#bFirst').onclick = () => go(1);
  $('#bLast').onclick = () => go(N);
  $('#bPrev').onclick = $('#sPrev').onclick = prev;
  $('#bNext').onclick = $('#sNext').onclick = next;
  $('#bPg').onclick = () => openPanel('thumbs');
  $('#bToc').onclick = () => openPanel('toc');
  $('#bThumbs').onclick = () => openPanel('thumbs');
  $('#bSearch').onclick = () => openPanel('search');
  $('#bZin').onclick = () => setZoom(zi === ZOOMS.length - 1 ? 0 : zi + 1);
  $('#bZout').onclick = () => setZoom(zi - 1);
  $('#bAuto').onclick = () => toggleAuto();
  const sb = $('#bSound');
  sb.setAttribute('aria-pressed', String(snd));
  sb.onclick = () => {
    snd = !snd;
    sb.setAttribute('aria-pressed', String(snd));
    try { localStorage.setItem('neo-sound', snd ? '1' : '0'); } catch (e) { /* no storage */ }
    toast(snd ? 'Bet dawısı qosıldı' : 'Bet dawısı óshirildi');
  };
  const fb = $('#bFull');
  if (!document.fullscreenEnabled) fb.style.display = 'none';
  fb.onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen().catch(() => toast('Tolıq ekran bul jerde islemeydi'));
  };
  $('#bLink').onclick = () => {
    const url = location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => toast('Silteme kóshirildi'), () => toast(url));
    } else toast(url);
  };
  rng.addEventListener('change', () => go(+rng.value));
  rng.addEventListener('input', () => { $('#pgc').textContent = rng.value; });

  $('#lbClose').onclick = closeLb;
  $('#lbPrev').onclick = () => showItem(lbN - 1);
  $('#lbNext').onclick = () => showItem(lbN + 1);
  $('#lbGo').onclick = () => { const it = byN(lbN); closeLb(); go(it.p); flash(it.n); };
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });

  document.addEventListener('keydown', e => {
    if (lb.open) {
      if (e.key === 'ArrowLeft' && lbN > 1) showItem(lbN - 1);
      if (e.key === 'ArrowRight' && lbN < IT.length) showItem(lbN + 1);
      return;
    }
    if (e.target.closest('input,textarea')) { if (e.key === 'Escape') closePanel(); return; }
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
    else if (e.key === 'Home') go(1);
    else if (e.key === 'End') go(N);
    else if (e.key === 'Escape') closePanel();
    else if (e.key === '+' || e.key === '=') setZoom(zi + 1);
    else if (e.key === '-') setZoom(zi - 1);
  });

  // stop autoplay as soon as the reader takes over
  ['#bFirst', '#bLast', '#bPrev', '#bNext', '#sPrev', '#sNext'].forEach(s => $(s).addEventListener('pointerdown', () => auto && toggleAuto(false)));
  book.addEventListener('pointerdown', () => auto && toggleAuto(false));

  let rt = null;
  const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(relayout, 120); });
  ro.observe(stage);

  const fromHash = () => { const m = /^#bet-(\d+)$/.exec(location.hash); return m ? Math.max(1, Math.min(N, +m[1])) : 1; };
  addEventListener('hashchange', () => { const p = fromHash(); if (!spread(cur).includes(p)) go(p); });

  /* ---------------- start ---------------- */
  build(fromHash() - 1);

  // loader: wait for the pages that are on screen first, showing real progress
  const first = [...new Set([...srcsOf(1), ...srcsOf(2), ...srcsOf(3), ...srcsOf(fromHash()), ...srcsOf(fromHash() + 1)])];
  let done = 0;
  const ld = $('#ld'), ldb = $('#ldb'), ldt = $('#ldt');
  const tick = () => {
    done++;
    ldb.style.width = Math.round(done / first.length * 100) + '%';
    ldt.textContent = 'Katalog ashılıp atır… ' + done + ' / ' + first.length;
    if (done >= first.length) finish();
  };
  const finish = () => {
    if (ld.classList.contains('hide')) return;
    ld.classList.add('hide');
    setTimeout(() => { ld.remove(); want.push(...IT.map(i => i.img)); pump(); }, 450);
  };
  first.forEach(s => { loaded.add(s); const im = new Image(); im.onload = im.onerror = tick; im.src = s; });
  setTimeout(finish, 8000);
}
