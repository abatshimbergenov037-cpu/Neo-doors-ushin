/* Neo Doors — Склад: даўыслы излеў.
   Айтылған сораў («ламинат сегиз отыз еки неше бар?») → сөзлер → товарлар.
   Таныўшы қарақалпақша, қазақша, өзбекше (латын) ямаса орысша текст қайтарыўы мүмкин, товар атлары iBox-та көбинесе орысша —
   соның ушын еки тәреп те бир түрге келтириледи (canon), сөзлер дәл болмаса да жақыны табылады.
   Браузерде ҳәм Node-та (тест ушын) ислейди; сыртқы китапханасыз. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SkladVoice = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- бир түрге келтириў ---------- */
  // латын ҳәриплери кирилл сөздиң ишинде болса — түрине қарап (M / М, C / С …), parse.js-тегидей
  const LOOK = { a: 'а', b: 'в', c: 'с', e: 'е', h: 'н', i: 'і', k: 'к', m: 'м', o: 'о', p: 'р', t: 'т', x: 'х', y: 'у' };
  // пүтин латын сөз — оқылыўына қарап («krono» → «кроно», «sakkiz» → «саккиз»)
  const DI = [["o['‘’ʻ`]", 'у'], ["g['‘’ʻ`]", 'г'], ['sh', 'ш'], ['ch', 'ч'], ['zh', 'ж'], ['kh', 'х'], ['ts', 'ц'], ['ya', 'я'], ['yu', 'ю'], ['yo', 'е'], ['ye', 'е'], ['ck', 'к'], ['ph', 'ф'], ['th', 'т'], ['oo', 'у'], ['ee', 'и']]
    .map(([a, b]) => [new RegExp(a, 'g'), b]);
  const ONE = { a: 'а', b: 'б', c: 'к', d: 'д', e: 'е', f: 'ф', g: 'г', h: 'х', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м', n: 'н', o: 'о', p: 'п', q: 'к', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', w: 'в', x: 'х', y: 'й', z: 'з' };
  const phon = (w, x) => {
    for (const [re, b] of DI) w = w.replace(re, b);
    return w.replace(/[a-z]/g, c => (c === 'x' && x ? x : ONE[c])).replace(/['‘’ʻ`]/g, '');
  };
  // қарақалпақ / қазақ / өзбек ҳәриплери ҳәм жазылыўы ҳәр қыйлы болатуғын сеслер — бир ҳәрипке
  const SAME = { 'ә': 'а', 'ғ': 'г', 'қ': 'к', 'ң': 'н', 'ө': 'о', 'ү': 'у', 'ұ': 'у', 'ў': 'у', 'ҳ': 'х', 'һ': 'х', 'і': 'и', 'ї': 'и', 'ы': 'и', 'э': 'е', 'ё': 'е', 'й': 'и', 'щ': 'ш', 'ъ': '', 'ь': '' };
  const canon = w => w.replace(/[әғқңөүұўҳһіїыэёйщъь]/g, c => SAME[c]).replace(/дж/g, 'ж').replace(/(.)\1+/g, '$1');
  const CYR = /[а-яёәғқңөүұўҳһіїє]/;
  const WORD = /\d+(?:\.\d+)?|[a-zа-яёәғқңөүұўҳһіїє'‘’ʻ`]+/g;
  const prep = s => String(s == null ? '' : s).toLowerCase().replace(/(\d),(?=\d)/g, '$1.');
  const num = s => String(parseFloat(s));
  // сөз → мүмкин болған жазылыўлары (товар тәрепинде ҳәммеси, сораў тәрепинде биринши)
  function forms(w) {
    w = String(w).toLowerCase().replace(/^['‘’ʻ`]+|['‘’ʻ`]+$/g, '');
    if (!w) return [];
    if (CYR.test(w)) return [canon(w.replace(/[a-z]/g, c => LOOK[c] || ONE[c]).replace(/['‘’ʻ`]/g, ''))];
    const out = [canon(phon(w, 'х'))];
    if (w.includes('x')) out.push(canon(phon(w, 'кс')));
    if (/^[abcehkmoptxy]+$/.test(w)) out.push(canon(w.replace(/[a-z]/g, c => LOOK[c]))); // «CAHTA» — латын менен жазылған кирилл сөз
    return [...new Set(out)].filter(Boolean);
  }
  // текст → [{ n: '32' } | { w: ['ламинат', …] }]
  function tokens(s) {
    const out = [];
    for (const m of prep(s).match(WORD) || []) {
      if (/^\d/.test(m)) out.push({ n: num(m) });
      else { const f = forms(m); if (f.length) out.push({ w: f, raw: m }); }
    }
    return out;
  }
  const c1 = s => forms(prep(s))[0] || '';

  /* ---------- санлар сөз бенен ---------- */
  const NUMS = {};
  const addNums = (v, words) => { for (const w of words.split(' ')) NUMS[c1(w)] = v; };
  // қарақалпақша / қазақша / өзбекше
  addNums(1, 'бир бір bir'); addNums(2, 'еки екі икки ikki'); addNums(3, 'үш уч uch'); addNums(4, 'төрт тўрт tort'); addNums(5, 'бес беш besh');
  addNums(6, 'алты олти olti'); addNums(7, 'жети жеті етти yetti'); addNums(8, 'сегиз сегіз саккиз sakkiz'); addNums(9, 'тоғыз тўққиз toqqiz');
  addNums(10, 'он ўн'); addNums(20, 'жигирма жиырма йигирма yigirma'); addNums(30, 'отыз ўттиз ottiz'); addNums(40, 'қырық қирқ qirq');
  addNums(50, 'елиў елу эллик ellik'); addNums(60, 'алпыс олтмиш oltmish'); addNums(70, 'жетпис жетпіс етмиш yetmish');
  addNums(80, 'сексен саксон sakson'); addNums(90, 'тоқсан тўқсон toqson'); addNums(100, 'жүз юз yuz'); addNums(1000, 'мың минг ming');
  // орысша
  addNums(1, 'один одна одно'); addNums(2, 'два две'); addNums(3, 'три'); addNums(4, 'четыре'); addNums(5, 'пять'); addNums(6, 'шесть'); addNums(7, 'семь');
  addNums(8, 'восемь'); addNums(9, 'девять'); addNums(10, 'десять'); addNums(11, 'одиннадцать'); addNums(12, 'двенадцать'); addNums(13, 'тринадцать');
  addNums(14, 'четырнадцать'); addNums(15, 'пятнадцать'); addNums(16, 'шестнадцать'); addNums(17, 'семнадцать'); addNums(18, 'восемнадцать'); addNums(19, 'девятнадцать');
  addNums(20, 'двадцать'); addNums(30, 'тридцать'); addNums(40, 'сорок'); addNums(50, 'пятьдесят'); addNums(60, 'шестьдесят'); addNums(70, 'семьдесят');
  addNums(80, 'восемьдесят'); addNums(90, 'девяносто'); addNums(100, 'сто'); addNums(200, 'двести'); addNums(300, 'триста'); addNums(400, 'четыреста');
  addNums(500, 'пятьсот'); addNums(600, 'шестьсот'); addNums(700, 'семьсот'); addNums(800, 'восемьсот'); addNums(900, 'девятьсот'); addNums(1000, 'тысяча тысячи тысяч');
  const NUM_SFX = /^(.{2,}?)(?:лик|лиги|лигин|талик|ли|инши|нши)$/; // canon-нан кейин: «сексенлик», «жетпислик», «сегизинши»
  // «сегиз отыз еки» → 8, 32; «еки жүз сексен» → 280; «еки мың» → 2000
  function numWords(toks) {
    const out = [];
    let cur = null, tot = 0, on = false, parts = [];
    const flush = () => {
      if (on) { const t = { n: String(tot + (cur || 0)) }; if (parts.length > 1) t.parts = parts; out.push(t); }
      cur = null; tot = 0; on = false; parts = [];
    };
    for (const t of toks) {
      let v = t.w ? NUMS[t.w[0]] : undefined;
      if (v === undefined && t.w) { const m = NUM_SFX.exec(t.w[0]); if (m && NUMS[m[1]] !== undefined) v = NUMS[m[1]]; } // «сексенлик есик» → 80
      if (v === undefined) { flush(); out.push(t); continue; }
      if (v === 1000) { tot += (cur || 1) * 1000; cur = null; on = true; parts = [String(tot)]; continue; }
      if (v === 100) { if (cur !== null && cur >= 10) flush(); cur = (cur || 1) * 100; on = true; parts = parts.slice(0, tot ? 1 : 0).concat(String(cur)); continue; }
      if (cur !== null && (v >= 100 ? cur !== 0 : v >= 10 ? cur % 100 !== 0 : cur % 10 !== 0)) flush();
      // бөлеклери: мыңлық, жүзлик ҳәм қалғаны («еки жүз сексен» → 200, 80)
      if (v >= 100 || !cur || cur % 100 === 0) parts.push(String(v)); else parts[parts.length - 1] = String(cur % 100 + v);
      cur = (cur || 0) + v; on = true;
    }
    flush();
    return out;
  }

  /* ---------- сораў ---------- */
  const set = words => new Set(words.split(/\s+/).filter(Boolean).map(c1));
  const pre = words => words.split(/\s+/).filter(Boolean).map(c1);
  // товар аты емес сөзлер
  const STOP = set(`неше нешеў нешеу нешше неше-неше қанша канша қанча бар барма бармы ба ма ме бе па пе ғой гой екен еди
    қалды қалған қалдық қалдығы қалыпты жәми жами барлық барлығы ҳәмме ҳәммеси хамма дана тал шт штук штуки штука даналап
    айт айтшы айтып айтың бер бериң көрсет көрсетши тап табың изле излеп маған мағаны маған ҳәзир енди усы сол бул деген керек
    товар товарлар товарды зат затлар саны санын бизде бизлерде тур
    сколько есть ли осталось остаток остатки остатке остатка на в во всех всего общий общее общая у нас скажи покажи найди мне сейчас
    по из них это этот эта эти там тут еще ещё и а да нет же ну вот привет салам ассалаўма алейкум рахмет рақмет спасибо
    qancha nechta necha bor bormi qoldi qolgan jami hammasi dona ayt korsat top menga hozir va
    қоймада қойма нешеуі қаншасы барма екенин айтыңыз айтшы көрсетші көрсетиң тұр жатыр атыр шабар чебар
    қалдыма қалдыме қалмады қалмадыма жоқпа жоқ па барма бармеди бармекен екенин билиң билейин билгим келеди келеди айтып жибер
    қараң қарап қара көр көриң көрип складымда складта бизиң мениң бизге сизде хабар мағлыўмат туўралы ҳаққында
    мне надо нужно нужен нужна пожалуйста какой остаток наличие наличии имеется штуках всех складах
    джарвис жарвис jarvis жарвиз`);
  // өлшем бирликлери: товар атында бар болса — излеўге қатнасады, жоқ болса — итибарға алынбайды («8 мм», «33 класс», «80 лик»)
  const SOFT = set('мм см метр метрли метрлик класс классы кл лик ли талик размер өлшем өлшеми қалыңлығы қалыңлық толщина ени узынлығы бийиклиги');
  const STOP_PRE = pre('склад филиал дукан дүкан магазин неше канша скольк остат');
  // «баҳасы қанша?» — баҳа сорап атыр
  const PRICE = set('баҳа баға нарх нархи narxi цена цену цены цене ценой стоит стоят почем почём нарқы пул пулы сум сўм сом турады туратуғын туради turadi');
  const PRICE_PRE = pre('баҳа баға нарх стоим');
  // «қандай реңлери бар?» — дизимди сорап атыр
  const LIST = set(`қандай кандай қайсы қайсылары какие какой какая каких qanday qaysi
    түрлери түри түрин түрлері реңлери реңи рең реңдері цветлери светлери цвета цвет цветов түси түслери түстері түсте ranglari rangi
    өлшемлери өлшеми размерлери размеры размер razmerlari моделлери модели модел вариантлары варианты`);
  // «оның ишинде…» — алдыңғы сораўды даўам еттирип атыр
  const CONT = set('оның соның онын ишинде ишинен олардан булардан оннан соннан солардан shundan ichida');
  const WHCUE = pre('склад филиал дукан дүкан магазин');
  // қарақалпақша ат → iBox-тағы орысша ат (сораў сөзи усы менен басланса)
  const SYN = [['есик', 'двери дверь дверной'], ['ешик', 'двери дверь дверной'], ['қапы', 'двери дверь'], ['двер', 'двери дверь'],
    ['қулып', 'замок'], ['қулп', 'замок'], ['кулф', 'замок'], ['топса', 'петля петли'], ['тутқа', 'ручка'], ['көбик', 'пена'], ['көпик', 'пена'],
    ['төселме', 'подложка'], ['тақта', 'доска'], ['темир', 'металл металлическая входная железная'], ['киреберис', 'входная'], ['ишки', 'межкомнатная меж'],
    ['айна', 'стекло зеркало'], ['ойна', 'стекло зеркало'], ['шийше', 'стекло'], ['желим', 'клей'], ['бояў', 'краска'], ['бурама', 'саморез шуруп'],
    ['шеге', 'гвозди'], ['босаға', 'порог'], ['ашық', 'светлый'], ['тоқ', 'темный'], ['қою', 'темный'], ['еден', 'ламинат пол'],
    ['межком', 'меж'], ['меж', 'межкомнатная']].map(([a, b]) => [c1(a), b.split(' ').map(c1)]);
  // реңлер (тек пүтин сөз)
  const SYN1 = new Map([['ақ оқ', 'белый белая белое белые'], ['қара қора', 'черный черная черное черные'], ['сур кул күл кулранг', 'серый серая серое серые'],
    ['қоңыр', 'коричневый коричневая коричневое коричневые'], ['қызыл', 'красный красная красное красные'], ['сары сариқ', 'желтый желтая желтое желтые'],
    ['көк', 'синий синяя синее синие'], ['жасыл яшил', 'зеленый зеленая зеленое зеленые'], ['алтын олтин', 'золото золотой золотая золотые']]
    .flatMap(([a, b]) => a.split(' ').map(x => [c1(x), b.split(' ').map(c1)])));
  const starts = (w, list) => list.some(p => w.startsWith(p));

  // текст → { toks, intent: 'qty' | 'price' | 'list', cont, whc: [склад аты болыўы мүмкин сөзлер] }
  function parse(text) {
    const all = numWords(tokens(text));
    const toks = [], whc = [];
    let intent = 'qty', cont = false, price = false, list = false, whNext = false;
    for (let i = 0; i < all.length; i++) {
      const t = all[i];
      if (t.n !== undefined) { toks.push(t.parts ? { n: t.n, raw: t.n, parts: t.parts } : { n: t.n, raw: t.n }); continue; }
      const w = t.w[0];
      if (starts(w, WHCUE)) { // «декор складында», «на складе декор» — қасындағы сөз склад аты болыўы мүмкин
        const p = toks[toks.length - 1];
        if (p && p.w && !whc.includes(p)) whc.push(p);
        whNext = true;
        continue;
      }
      if (PRICE.has(w) || starts(w, PRICE_PRE)) { price = true; continue; }
      if (LIST.has(w)) { list = true; continue; }
      if (CONT.has(w)) { cont = true; continue; }
      if (STOP.has(w) || starts(w, STOP_PRE) || w.length < 2) continue;
      const alt = t.w.slice();
      for (const [a, b] of SYN) if (w.startsWith(a) && w.length - a.length <= 6) for (const x of b) if (!alt.includes(x)) alt.push(x);
      const tk = { w: alt, raw: t.raw };
      if (SOFT.has(w)) tk.soft = true;
      if (SYN1.has(w)) tk.x = SYN1.get(w); // рең: тек дәл усы сөзлер
      toks.push(tk);
      if (whNext) { whc.push(tk); whNext = false; }
    }
    if (price) intent = 'price'; else if (list) intent = 'list';
    return { toks, intent, cont, whc, text: String(text || '').trim() };
  }

  /* ---------- сөзлерди салыстырыў ---------- */
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      let lo = i;
      for (let j = 1; j <= b.length; j++) {
        const v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        cur.push(v);
        if (v < lo) lo = v;
      }
      if (lo > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }
  const ADJ = /^(.{3,}?)(?:ая|ое|ие|ого|ому|ои|ую|я|е|и)$/; // орысша сын есим жалғаўлары (canon-нан кейин: «белый» → «бели»)
  // q — сораўдағы сөз, w — товардағы сөз; 0 — уқсамайды, 1 — бирдей
  function wordScore(q, w) {
    if (q === w) return 1;
    const ql = q.length, wl = w.length;
    if (ql < 3 || wl < 2) return 0;
    if (w.startsWith(q)) return 0.9;
    if (wl >= 4 && q.startsWith(w) && ql - wl <= 6 && (ql - wl > 1 || q[ql - 1] === 'и')) return 0.8; // «ламинаттан», «наличниклер» — қосымта
    const qa = ADJ.exec(q), wa = ADJ.exec(w);
    if (qa && wa && qa[1] === wa[1]) return 0.85; // «белая» / «белый» / «белые»
    let cp = 0;
    while (cp < ql && cp < wl && q[cp] === w[cp]) cp++;
    if (cp >= 4 && Math.max(ql, wl) - cp <= 3) return 0.7; // «двери» / «дверь» / «дверей»
    if (cp >= 3 && ql >= 5 && wl >= 5 && ql - cp <= 2 && wl - cp <= 2) return 0.6; // «белый» / «белая»
    const mx = Math.min(ql, wl) >= 8 ? 2 : 1;
    if (Math.min(ql, wl) >= 5 && lev(q, w, mx) <= mx) return mx === 2 ? 0.5 : 0.6; // «мардан» / «мардон»
    if (wl >= 5 && ql > wl && ql - wl <= 6 && lev(q.slice(0, wl), w, 1) <= 1) return 0.5; // «мардоннан» / «мардан»
    // даўыслы сеслер ҳәм жуп даўыссызлар басқаша еситилген: «кроностар» / «краностар», «эггер» / «еккер», «добор» / «табор»
    if (ql >= 4 && wl >= 4 && Math.abs(ql - wl) <= 2) { const a = skel(q), b = skel(w); if (a.length >= 3 && a === b) return 0.5; }
    return 0;
  }
  const UNV = { 'б': 'п', 'в': 'ф', 'г': 'к', 'д': 'т', 'ж': 'ш', 'з': 'с', 'х': 'к', 'ч': 'ш', 'ц': 'с' };
  const skelMemo = new Map();
  function skel(w) {
    let x = skelMemo.get(w);
    if (x === undefined) { x = w.replace(/[аеиоуюя]/g, '').replace(/[бвгджзхчц]/g, c => UNV[c]).replace(/(.)\1+/g, '$1'); skelMemo.set(w, x); }
    return x;
  }

  /* ---------- товарлар дизими ---------- */
  // items: [{ name, sku, cat, group, brand }] → излеў ушын таяр дизим
  function index(items) {
    const words = new Map(), nums = new Map(); // сөз / сан → товар номерлери
    const put = (m, k, i) => { let s = m.get(k); if (!s) m.set(k, s = new Set()); s.add(i); };
    items.forEach((it, i) => {
      for (const t of tokens([it.name, it.sku, it.cat, it.group, it.brand].filter(Boolean).join(' '))) {
        if (t.n === undefined) { for (const f of t.w) put(words, f, i); continue; }
        put(nums, t.n, i);
        if (t.n.includes('.')) for (const x of t.n.split('.')) put(nums, num(x), i); // «66.64» — 66 ҳәм 64 те
      }
    });
    return { items, words, nums };
  }
  // бир сөзге сәйкес товарлар: Map(товар номери → балл)
  function hitsOf(idx, tok) {
    const res = new Map();
    res.best = 0;
    if (tok.n !== undefined) { for (const i of idx.nums.get(tok.n) || []) res.set(i, 1); res.best = res.size ? 1 : 0; return res; }
    const sc = new Map();
    let best = 0;
    for (const w of idx.words.keys()) {
      let s = 0;
      for (const q of tok.w) { const x = wordScore(q, w); if (x > s) s = x; }
      if (tok.x && tok.x.includes(w)) s = 1;
      if (s > 0) { sc.set(w, s); if (s > best) best = s; }
    }
    const min = Math.max(0.5, best - 0.1); // дәл сәйкеслик бар болса, уқсаслары алынбайды
    for (const [w, s] of sc) if (s >= min) for (const i of idx.words.get(w)) if ((res.get(i) || 0) < s) res.set(i, s);
    res.best = res.size ? best : 0;
    return res;
  }
  function splitNum(idx, t) {
    const ok = ps => ps.length > 1 && ps.every(x => idx.nums.has(x));
    if (t.parts && ok(t.parts)) return t.parts;
    if (t.n.includes('.') && ok(t.n.split('.').map(num))) return t.n.split('.').map(num); // «8.32» — таныўшы «сегиз отыз еки»ни усылай жазады
    if (/^\d{2,6}$/.test(t.n)) for (let i = 1; i < t.n.length; i++) {
      const a = t.n.slice(0, i), b = t.n.slice(i);
      if (b[0] !== '0' && ok([a, b]) && [...idx.nums.get(a)].some(x => idx.nums.get(b).has(x))) return [a, b];
    }
    return null;
  }
  // склад атлары ишинен сораўдағы сөзге сәйкесин табыў
  const WH_GEN = set('склад филиал дукан дүкан магазин');
  function whMatch(tok, whs) {
    const out = [];
    let best = 0;
    for (const name of whs) {
      let s = 0;
      for (const t of tokens(name)) if (t.w && !WH_GEN.has(t.w[0])) for (const f of t.w) for (const q of tok.w) { const x = wordScore(q, f); if (x > s) s = x; }
      if (s >= 0.6) { out.push([name, s]); if (s > best) best = s; }
    }
    return out.filter(x => x[1] >= best - 0.15).map(x => x[0]);
  }

  // idx, parse() нәтийжеси, { whs: склад атлары } →
  // { hits: [{ it, score }], partial, used: [сөзлер], dropped: [табылмаған сөзлер], wh: [склад атлары] }
  function search(idx, p, opts) {
    const whs = (opts && opts.whs) || [];
    let wh = [];
    const cand = [];
    const toks = [];
    for (const t of p.toks) { // «280» ҳеш бир товарда жоқ, бирақ «200» ҳәм «80» бар — өлшем айтылған («еки жүз сексен», «20080»)
      const sp = t.n !== undefined && !idx.nums.has(t.n) ? splitNum(idx, t) : null;
      if (sp) for (const n of sp) toks.push({ n, raw: n }); else toks.push(t);
    }
    // таныўшы бир сөзди екиге бөлип жазады: «кроно стар» → «кроностар», «евро хом» → «еврохом»
    const hs = toks.map(t => hitsOf(idx, t));
    for (let i = 0; i + 1 < toks.length; i++) {
      const a = toks[i], b = toks[i + 1];
      if (!a.w || !b.w || a.x || b.x || (hs[i].best >= 0.9 && hs[i + 1].best >= 0.9)) continue;
      const j = { w: [a.w[0] + b.w[0]], raw: a.raw + ' ' + b.raw }, hj = hitsOf(idx, j);
      if (hj.best >= 0.9 && hj.best > Math.min(hs[i].best, hs[i + 1].best)) { toks.splice(i, 2, j); hs.splice(i, 2, hj); }
    }
    toks.forEach((t, k) => {
      const h = hs[k];
      // склад аты: «… складында» деп айтылған ямаса бул сөз ҳеш бир товарда жоқ
      if (t.w && whs.length && (p.whc.includes(t) || !h.size)) {
        const m = whMatch(t, whs);
        if (m.length) { wh = wh.concat(m); return; }
      }
      if (t.soft && !h.size) return;
      cand.push({ t, h });
    });
    // ҳеш бир товарда жоқ сөзлер: қысқалары (1–2 ҳәрип) есапқа алынбайды — таныўшы сораў сөзлерин бузып жазыўы мүмкин («не шабар»)
    const used = cand.filter(c => c.h.size), dropped = cand.filter(c => !c.h.size && (c.t.n !== undefined || c.t.w[0].length > 2)).map(c => c.t.raw);
    const res = { hits: [], partial: false, used: used.map(c => c.t.raw), dropped, wh: [...new Set(wh)] };
    // табылған сөзлер тек сан ямаса рең болса, ал қалғаны ҳеш бир товарда жоқ — басқа товар сорап атыр («наличник мардан ақ» → тек «ақ»): жуўап бермеймиз
    if (!used.length || (dropped.length && used.every(c => c.t.n !== undefined || c.t.x))) return res;
    // ҳәр товар қайсы сөзлерге сәйкес келди (бит маска) ҳәм балы
    const N = idx.items.length || 1;
    // сийрек сөз — салмақлырақ; шамалап табылған сөз (балы 0.7-ден кем) — жеңилирек: ҳәмме сөзге сәйкес товар болмаса, биринши сол тасланады
    const strong = used.map(c => c.h.best >= 0.7);
    const wt = used.map((c, k) => Math.log(1 + N / c.h.size) * (strong[k] ? 1 : 0.3));
    const sig = new Map(), score = new Map();
    used.forEach((c, k) => { for (const [i, sc] of c.h) { sig.set(i, (sig.get(i) || 0) | (1 << k)); score.set(i, (score.get(i) || 0) + sc); } });
    const bits = (m, only) => { let n = 0; for (let k = 0; k < used.length; k++) if (m & (1 << k) && (!only || strong[k])) n++; return n; };
    const weight = m => { let x = 0; for (let k = 0; k < used.length; k++) if (m & (1 << k)) x += wt[k]; return x; };
    // ҳәмме сөзге сәйкес товар болмаса — ең көп (ҳәм ең сийрек) сөзлерге сәйкес келген топар алынады
    let pick = 0;
    for (const m of new Set(sig.values())) {
      const d = bits(m, true) - bits(pick, true) || bits(m) - bits(pick) || weight(m) - weight(pick);
      if (d > 0) pick = m;
    }
    const nStrong = strong.filter(Boolean).length;
    // тек шамалап табылған сөзлер тасланса — бул толық жуўап («ламинат» + бузылып еситилген артық сөз)
    res.partial = bits(pick, true) < nStrong || (!nStrong && bits(pick) < used.length) || dropped.length >= used.length;
    if (bits(pick, true) < Math.ceil(nStrong / 2)) return res; // сөзлердиң ярымы да сәйкес келмесе — табылмады
    if (bits(pick) < used.length) {
      res.used = used.filter((c, k) => pick & (1 << k)).map(c => c.t.raw);
      res.dropped = dropped.concat(used.filter((c, k) => !(pick & (1 << k))).map(c => c.t.raw));
    }
    for (const [i, m] of sig) if (m === pick) res.hits.push({ it: idx.items[i], score: score.get(i) });
    res.hits.sort((a, b) => b.score - a.score);
    return res;
  }

  // бир неше товар аты → олардың айырмашылығы (ҳәммесинде бар сөзлер алып тасланады):
  // «ЛАМИНАТ 8*32 Krono дуб светлый», «ЛАМИНАТ 8*32 Krono венге» → «дуб светлый», «венге»
  function labels(names) {
    const key = raw => tokens(raw).map(t => (t.n !== undefined ? '#' + t.n : t.w[0])).join(' ');
    // сөзлер; «2800*1220*5» сыяқлы өлшем — бөлеклери менен (айырмашылық тек биреўинде болса, сол ғана айтылады)
    const split = n => String(n).split(/[\s,;]+/).filter(Boolean).map(raw => {
      const ps = /^\d[\d.,]*(?:[*×xх]\d[\d.,]*){2,}$/i.test(raw) ? raw.split(/[*×xх]/i) : null;
      return ps ? { raw, ps: ps.map(x => ({ raw: x, k: key(x) })) } : { raw, k: key(raw) };
    });
    const rows = names.map(split);
    if (rows.length < 2) return names.slice();
    const cnt = new Map();
    for (const r of rows) for (const k of new Set(r.flatMap(x => (x.ps ? x.ps.map(y => y.k) : [x.k])))) cnt.set(k, (cnt.get(k) || 0) + 1);
    const own = x => x.k && cnt.get(x.k) < rows.length;
    return rows.map((r, i) => {
      const out = r.map(x => (x.ps ? x.ps.filter(own).map(y => y.raw).join('*') : own(x) ? x.raw : '')).filter(Boolean).join(' ').replace(/^[\s\-–—*×x/]+|[\s\-–—*×x/]+$/g, '');
      return out || names[i];
    });
  }

  // бир неше таныў варианты (texts) ишинен ең жақсысын таңлаў; ctx — алдыңғы сораў (parse нәтийжеси): «оның ишинде 8 32», «қандай реңлери бар?»
  function ask(idx, texts, opts) {
    const ctx = opts && opts.ctx;
    let best = null;
    for (const text of texts) {
      let p = parse(text), r = null, merged = false;
      if (ctx && ctx.toks.length) {
        if (!p.toks.length && (p.intent !== 'qty' || p.cont)) { p = Object.assign({}, p, { toks: ctx.toks, whc: ctx.whc }); merged = true; }
        else if (p.toks.length && (p.cont || p.toks.every(t => t.n !== undefined))) {
          const p2 = Object.assign({}, p, { toks: ctx.toks.concat(p.toks), whc: ctx.whc.concat(p.whc) });
          const r2 = search(idx, p2, opts);
          if (r2.hits.length && !r2.partial) { p = p2; r = r2; merged = true; }
        }
      }
      if (!r) r = search(idx, p, opts);
      const rank = (r.hits.length ? (r.partial ? 1 : 2) : 0) * 1e4 + r.used.length * 100 - r.dropped.length;
      if (!best || rank > best.rank) best = { p, r, rank, merged };
    }
    return best;
  }

  return { canon, forms, tokens, numWords, parse, wordScore, index, search, whMatch, ask, labels };
});
