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

// iBox API жуўабы
const ib = P.fromIbox([
  { id: 1, name: 'Есик A', sku: 'A1', quantity: 131, unit_short_name: 'шт', avg_cost: 96.38, total_cost: [{ total: 12625.355, currency_code: 'USD' }],
    expected_income: { income: 12117.5, currency_code: 'USD' }, product_brand_name: 'Мар', product_category_name: 'ДВЕРИ', product_group_name: 'Классика' },
  { id: 2, name: 'Наличник B', sku: 'B2', quantity: '744.05', unit_short_name: 'шт', avg_cost: '35328.27',
    total_cost: [{ total: 130000, currency_code: 'UZS' }, { total: '2142.7529', currency_code: 'USD' }], expected_income: null },
  { id: 3, name: '' },
], 'USD');
assert.equal(ib.items.length, 2);
assert.deepEqual(ib.items[0].cost, { USD: 12625.355 }); assert.deepEqual(ib.items[0].revenue, { USD: 12117.5 }); assert.deepEqual(ib.items[0].avg, { USD: 96.38 });
assert.deepEqual(ib.items[1].cost, { UZS: 130000, USD: 2142.7529 }); assert.equal(ib.items[1].qty, 744.05); assert.equal(ib.items[1].revenue, undefined);
assert.equal(ib.items[0].k, P.toItems([['Товар', 'Артикул', 'На складе'], ['Есик A', 'A1', 1]]).items[0].k); // файл менен бирдей ачқыч
assert.equal(P.curOf({ code: 'сум' }), 'UZS'); assert.equal(P.curOf(3), ''); assert.equal(P.curOf('1'), ''); assert.equal(P.curOf('kzt'), 'KZT');
// валюта бойынша ишки қатарлар ҳәм бир товардың еки қатары
const ib2 = P.fromIbox([
  { id: 7, name: 'Есик C', quantity: 2, avg_cost: 10, data: [{ currency_code: 'USD', total: 20, income: 30 }, { currency_code: 'UZS', total: 1000, income: 1500 }] },
  { id: 8, name: 'Есик D', quantity: 1, total_cost: { total: 5, currency_code: 'USD' } },
  { id: 8, name: 'Есик D', quantity: 1, total_cost: { total: 60000, currency_code: 'UZS' } },
], 'USD');
assert.equal(ib2.items.length, 2);
assert.deepEqual(ib2.items[0].cost, { USD: 20, UZS: 1000 }); assert.deepEqual(ib2.items[0].revenue, { USD: 30, UZS: 1500 });
assert.deepEqual(ib2.items[1].cost, { USD: 5, UZS: 60000 }); assert.equal(ib2.items[1].qty, 1);
const ib3 = P.fromIbox([{ id: 1, name: 'Есик A', sku: 'A1', quantity: 5 }], 'USD', 'Дүкан');
assert.equal(ib3.items[0].store, 'Дүкан');
assert.equal(ib3.items[0].k, P.toItems([['Товар', 'Артикул', 'На складе', 'Склад'], ['Есик A', 'A1', 5, 'Дүкан']]).items[0].k);

assert.throws(() => P.toItems([['a', 'b'], ['1', '2']]), { code: 'no-header' });
console.log('sklad parse: OK');
