// sklad/parse.js тексериўи (Node): node tools/sklad-test.js
const assert = require('assert/strict');
const P = require('../sklad/parse.js');

assert.deepEqual(P.parseMoney('1 166 161.92 UZS'), { UZS: 1166161.92 });
assert.deepEqual(P.parseMoney('130 000 UZS\n2 142.7529 USD'), { UZS: 130000, USD: 2142.7529 });
assert.deepEqual(P.parseMoney('$ 1,234.5'), { USD: 1234.5 });
assert.deepEqual(P.parseMoney(1200.5, 'UZS'), { UZS: 1200.5 });
assert.deepEqual(P.parseQty('1 596 шт'), { n: 1596, unit: 'шт' });
assert.deepEqual(P.parseQty('744,05 шт'), { n: 744.05, unit: 'шт' });
assert.equal(P.parseNum('1,596'), 1596);
assert.equal(P.fold('M Санта'), P.fold('М САНТА')); // латын M = кирилл М

// iBox экранындағыдай: атама менен артикул бир ұяшықта, жоқарыда сәне, ақырында «Итого»
const r = P.toItems([
  ['Анализ остатков'], ['На дату: 18.12.2026'], [],
  ['', 'Товар', 'На складе', 'Сумма себестоимости', 'Ожидаемая выручка', 'Категория товара', 'Группа товара', 'Бренд', 'Поставщик'],
  ['', 'Есик A 200x80\nАртикул: A1', '131 шт', '12 625.355 USD', '12 117.5 USD', 'ДВЕРИ', 'Классика', 'Мар', 'X'],
  ['', 'Наличник B\nАртикул: B2', '744.05 шт', '130 000 UZS\n2 142.7529 USD', '', 'НАЛИЧНИК', '', '', ''],
  ['', 'ДВЕРИ'],
  ['', 'Итого', '', '493 238 USD'],
]);
assert.equal(r.reportDate, '18.12.2026');
assert.equal(r.items.length, 2);
assert.deepEqual(r.extraCols, ['Поставщик']);
const [a, b] = r.items;
assert.equal(a.name, 'Есик A 200x80'); assert.equal(a.sku, 'A1'); assert.equal(a.qty, 131); assert.equal(a.unit, 'шт');
assert.deepEqual(a.cost, { USD: 12625.355 }); assert.equal(a.cat, 'ДВЕРИ'); assert.deepEqual(a.x, ['X']);
assert.deepEqual(b.cost, { UZS: 130000, USD: 2142.7529 }); assert.equal(b.group, undefined);

const c = P.toItems(P.parseCSV('Наименование;Код;Остаток;Склад\r\n"Плинтус ""8см""";P1;770;Асосий\r\nВсего;;770;\r\n'));
assert.equal(c.items.length, 1); assert.equal(c.items[0].name, 'Плинтус "8см"'); assert.equal(c.items[0].store, 'Асосий');

// iBox бағана атлары инглисше ҳәм өзбекше (латын) болса да танылады
const en = P.toItems([['Product', 'In stock', 'Avg cost', 'Total cost', 'Expected revenue', 'Brand', 'Category', 'Group'], ['Door', '2 pcs', '10 USD', '20 USD', '30 USD', 'B', 'C', 'G']]);
assert.deepEqual(Object.keys(en.cols).sort(), ['avg', 'brand', 'cat', 'cost', 'group', 'name', 'qty', 'revenue']);
const uz = P.toItems([['Mahsulot', 'Omborda', "O'rtacha tannarx", 'Jami tannarx', 'Kutilayotgan tushum', 'Brend', 'Kategoriya', 'Guruh'], ['Eshik', 3, 1, 3, 5, 'B', 'C', 'G']]);
assert.deepEqual(Object.keys(uz.cols).sort(), ['avg', 'brand', 'cat', 'cost', 'group', 'name', 'qty', 'revenue']);

assert.throws(() => P.toItems([['a', 'b'], ['1', '2']]), { code: 'no-header' });
console.log('sklad parse: OK');
