// sklad/voice.js тексериўи (Node): node tools/sklad-voice-test.js
const assert = require('assert/strict');
const V = require('../sklad/voice.js');

const toks = s => V.parse(s).toks.map(t => (t.n !== undefined ? t.n : t.w[0]));

// сораў сөзлери алып тасланады, санлар сөз бенен айтылса да танылады (қарақалпақша, қазақша, өзбекше, орысша)
assert.deepEqual(toks('Ламинат сегиз отыз еки неше бар?'), ['ламинат', '8', '32']);
assert.deepEqual(toks('ламинат сегіз отыз екі неше бар'), ['ламинат', '8', '32']);
assert.deepEqual(toks("laminat sakkiz o'ttiz ikki nechta bor"), ['ламинат', '8', '32']);
assert.deepEqual(toks('сколько осталось ламинат восемь на тридцать два'), ['ламинат', '8', '32']);
assert.deepEqual(toks('Джарвис, наличник мардон неше штук қалды складта'), ['наличник', 'мардон']);
assert.deepEqual(toks('он еки он үш'), ['12', '13']);
assert.deepEqual(toks('мың тоғыз жүз сексен'), ['1980']);
assert.deepEqual(toks('две тысячи на восемьсот'), ['2000', '800']);
assert.deepEqual(V.parse('еки жүз сексен').toks[0].parts, ['200', '80']);
assert.equal(V.parse('наличник баҳасы қанша').intent, 'price');
assert.equal(V.parse('сколько стоит наличник').intent, 'price');
assert.equal(V.parse('қандай реңлери бар').intent, 'list');
assert.equal(V.parse('қандай реңлери бар').toks.length, 0);
assert.equal(V.parse('оның ишинде 200 80').cont, true);
assert.equal(V.parse('центр').intent, 'qty'); // «цен…» менен басланған ҳәр сөз баҳа емес

// сөзлер: қосымта, орысша жалғаў, бир ҳәрип қәте
assert.ok(V.wordScore('ламинатан', 'ламинат') > 0);   // «ламинаттан»
assert.ok(V.wordScore('двери', V.forms('дверь')[0]) > 0);
assert.ok(V.wordScore('мардон', 'мардан') > 0);
assert.equal(V.wordScore('замок', 'ламинат'), 0);
assert.equal(V.wordScore(V.forms('белый')[0], V.forms('белла')[0]), 0); // «Белла» сериясы «белый» емес
assert.deepEqual(V.forms('KRONO'), ['кроно']);
assert.ok(V.forms('CAHTA').includes('санта')); // латын ҳәриплери менен жазылған кирилл сөз
assert.deepEqual(V.forms('Cанта'), ['санта']); // аралас жазылған

const items = [
  { name: 'ЛАМИНАТ 8*32 KRONO дуб светлый', sku: 'L-832-1', cat: 'ЛАМИНАТ', brand: 'KRONO', qty: 120, unit: 'м2' },
  { name: 'ЛАМИНАТ 8*32 KRONO орех', sku: 'L-832-2', cat: 'ЛАМИНАТ', brand: 'KRONO', qty: 0, unit: 'м2' },
  { name: 'ЛАМИНАТ 12*33 TARKETT дуб', sku: 'L-1233', cat: 'ЛАМИНАТ', brand: 'TARKETT', qty: 40, unit: 'м2' },
  { name: 'ДВЕРИ МЕЖ-КОМ Мардан 66.64 200*80 белый', sku: 'D-66', cat: 'ДВЕРИ МЕЖ-КОМ', brand: 'Мардон Дорс', qty: 29, unit: 'шт' },
  { name: 'ДВЕРИ МЕЖ-КОМ Мардан 66.64 200*70 белый', sku: 'D-67', cat: 'ДВЕРИ МЕЖ-КОМ', brand: 'Мардон Дорс', qty: 11, unit: 'шт' },
  { name: 'ДВЕРИ МЕЖ-КОМ Белла 200*80 серый', sku: 'D-B', cat: 'ДВЕРИ МЕЖ-КОМ', brand: 'Белла', qty: 7, unit: 'шт' },
  { name: 'ДВЕРИ НАРУЖНЫЕ Санта 205*96', sku: 'D-S', cat: 'ДВЕРИ НАРУЖНЫЕ', qty: 3, unit: 'шт' },
  { name: 'НАЛИЧНИК Мардан белый 70мм', sku: 'N-1', cat: 'НАЛИЧНИК', brand: 'Мардон Дорс', qty: 744.05, unit: 'шт' },
  { name: 'ЗАМОК Apecs 5300', sku: 'Z-1', cat: 'ЗАМОК', qty: 15, unit: 'шт' },
  { name: 'Бамбук панель 2800*1220*5 мрамор', sku: 'B-1', cat: 'БАМБУК ПАНЕЛЬ', qty: 60, unit: 'шт' },
];
const idx = V.index(items);
const whs = ['Нукус главный склад', 'Декор', 'А-Базар'];
const names = (text, opts) => V.ask(idx, [].concat(text), Object.assign({ whs }, opts)).r.hits.map(h => h.it.sku).sort();

assert.deepEqual(names('ламинат сегиз отыз еки неше бар'), ['L-832-1', 'L-832-2']);
assert.deepEqual(names('ламинаттан неше қалды'), ['L-1233', 'L-832-1', 'L-832-2']);
assert.deepEqual(names('ламинат крона'), ['L-832-1', 'L-832-2']);            // «KRONO» — «крона» деп еситилсе де
assert.deepEqual(names('есик еки жүз сексен ақ'), ['D-66']);                  // есик → двери, ақ → белый, 280 → 200 ҳәм 80
assert.deepEqual(names('двери двести на восемьдесят белые'), ['D-66']);
assert.deepEqual(names('есиклер 20080'), ['D-66', 'D-B']);                    // сан қосылып еситилсе
assert.deepEqual(names('мардон есик алпыс алты'), ['D-66', 'D-67']);          // «66.64» моделиниң 66-сы
assert.deepEqual(names('сыртқы есик санта'), ['D-S']);                        // белгисиз сөз («сыртқы») кесент етпейди
assert.deepEqual(names('қулып'), ['Z-1']);
assert.deepEqual(names('апекс замок'), ['Z-1']);
assert.deepEqual(names('бамбук панель мрамор қанша турады'), ['B-1']);
assert.deepEqual(names('самолёт'), []);
assert.deepEqual(names('неше бар'), []);

// склад аты
let a = V.ask(idx, ['декор складында бамбук панель неше бар'], { whs });
assert.deepEqual(a.r.wh, ['Декор']); assert.deepEqual(a.r.hits.map(h => h.it.sku), ['B-1']);
a = V.ask(idx, ['на складе базар ламинат сколько'], { whs });
assert.deepEqual(a.r.wh, ['А-Базар']); assert.equal(a.r.hits.length, 3);
a = V.ask(idx, ['главный складта наличник'], { whs });
assert.deepEqual(a.r.wh, ['Нукус главный склад']); assert.deepEqual(a.r.hits.map(h => h.it.sku), ['N-1']);

// ҳәмме сөзге сәйкес товар жоқ — ең сийрек сөз бойынша жақыны
a = V.ask(idx, ['ламинат таркет орех'], { whs });
assert.equal(a.r.partial, true); assert.ok(a.r.hits.length >= 1);

// бир неше таныў вариантынан жақсысы таңланады
a = V.ask(idx, ['лимонад сегиз', 'ламинат 8 32'], { whs });
assert.deepEqual(a.r.hits.map(h => h.it.sku).sort(), ['L-832-1', 'L-832-2']);

// алдыңғы сораўды даўам еттириў
const ctx = V.ask(idx, ['мардон есик'], { whs }).p;
assert.deepEqual(names('оның ишинде 200 80', { ctx }), ['D-66']);
assert.deepEqual(names('200 70', { ctx }), ['D-67']);
assert.deepEqual(names('қандай реңлери бар', { ctx }), ['D-66', 'D-67']);
assert.equal(V.ask(idx, ['қандай реңлери бар'], { whs, ctx }).p.intent, 'list');
assert.deepEqual(names('замок', { ctx }), ['Z-1']); // жаңа товар — алдыңғысына қосылмайды

// сөзлердиң көбиси табылмаса — жуўап жоқ (бир ортақ сөз бойынша басқа товар айтылмайды)
assert.deepEqual(names('плинтус сосна ақ'), []);
a = V.ask(idx, ['бамбук самолёт'], { whs });
assert.equal(a.r.partial, true); assert.deepEqual(a.r.hits.map(h => h.it.sku), ['B-1']); assert.deepEqual(a.r.dropped, ['самолёт']);

// таныўшы сораў сөзлерин бузып жазса да («неше бар» → «не шабар»), товар табылады
assert.deepEqual(names('ламинат не шабар'), ['L-1233', 'L-832-1', 'L-832-2']);
assert.deepEqual(names('қоймада наличник нешеуі бар'), ['N-1']);
a = V.ask(idx, ['наличник пластик алюминий'], { whs });
assert.equal(a.r.partial, true); assert.deepEqual(a.r.hits.map(h => h.it.sku), ['N-1']);

// таныўшы сөзлерди басқаша жазса да табылады
assert.deepEqual(names('ламинат крано отыз еки сегиз'), ['L-832-1', 'L-832-2']);       // «кроно» → «крано»
assert.deepEqual(names('ламинат 8.32 неше бар'), ['L-832-1', 'L-832-2']);               // «сегиз отыз еки» → «8.32»
assert.deepEqual(names('ламинат 8 мм 32 класс'), ['L-832-1', 'L-832-2']);               // товарда жоқ өлшем бирликлери кесент етпейди
assert.deepEqual(names('мардан есик сексенлик ақ'), ['D-66']);                          // «сексенлик» → 80
assert.deepEqual(names('мардан қапы 200 80'), ['D-66']);                                // «қапы» → двери
assert.deepEqual(names('тар кет ламинат'), ['L-1233']);                                 // «таркетт» екиге бөлинип жазылған
assert.deepEqual(names('ламинаттың кроносы неше дана қалды екен'), ['L-832-1', 'L-832-2']);
a = V.ask(idx, ['ламинат тоқсан тоғыз'], { whs });                                      // бундай өлшем жоқ — ламинатлар «дәл емес» деп шығады
assert.equal(a.r.partial, true); assert.deepEqual(a.r.dropped, ['99']);
a = V.ask(idx, ['ламинат абракадабра қалдыма'], { whs });                               // бир артық сөз — ламинатлар табылады, бирақ «дәл емес»
assert.equal(a.r.hits.length, 3); assert.equal(a.r.partial, true);

// товарлардың айырмашылығы (жуўапта қысқа айтыў ушын)
assert.deepEqual(V.labels(['ЛАМИНАТ 8*32 KRONO дуб светлый', 'ЛАМИНАТ 8*32 KRONO орех']), ['дуб светлый', 'орех']);
assert.deepEqual(V.labels(['ДВЕРИ МЕЖ-КОМ Мардан 66.64 200*80 белый', 'ДВЕРИ МЕЖ-КОМ Мардан 66.64 200*70 белый']), ['200*80', '200*70']);
assert.deepEqual(V.labels(['ПЕНА монтажная']), ['ПЕНА монтажная']);
assert.deepEqual(V.labels(['Бамбук панель 2800*1220*5 мрамор', 'Бамбук панель 2800*1220*8 дуб']), ['5 мрамор', '8 дуб']);
assert.deepEqual(V.labels(['ПЕНА', 'ПЕНА монтажная']), ['ПЕНА', 'монтажная']);

console.log('sklad voice: OK');
