const test = require('node:test');
const assert = require('node:assert/strict');
const { computeInvoiceFigures } = require('../lib/invoice.js');
const { computeTotals, round2 } = require('../lib/pricing.js');

function order(id, items, coupon) {
  return { id, customer: 'Walk-in', date: '01/12/2026', paymentMode: 'cash', status: 'completed', items, coupon: coupon || '' };
}

// #1001 - 5% and 12% items, no coupon
const o1001 = order(1001, [
  { id: 1, name: 'Rice', hsn: '1006', gstRate: 5, price: 100, qty: 2 },
  { id: 2, name: 'Ghee', hsn: '0405', gstRate: 12, price: 400, qty: 1 }
], '');

// #1002 - SAVE10 (minOrder 500 met, Rs150 cap not reached)
const o1002 = order(1002, [
  { id: 3, name: 'Tea', hsn: '0902', gstRate: 18, price: 250, qty: 2 }
], 'SAVE10');

// #1004 - SAVE10 on Rs2,240 (invoice ignores maxDiscount cap today)
const o1004 = order(1004, [
  { id: 4, name: 'Coffee', hsn: '0901', gstRate: 18, price: 1120, qty: 2 }
], 'SAVE10');

// #1008 - all 18%, no coupon
const o1008 = order(1008, [
  { id: 5, name: 'Syrup', hsn: '2106', gstRate: 18, price: 300, qty: 1 },
  { id: 6, name: 'Coffee blend', hsn: '0901', gstRate: 18, price: 200, qty: 1 }
], '');

test('CURRENT BEHAVIOUR: #1001 invoice figures (5% and 12%, no coupon)', (t) => {
  const inv = computeInvoiceFigures(o1001);
  const price = computeTotals(o1001.items, o1001.coupon);
  assert.deepStrictEqual(inv.subtotal, price.subtotal);
  assert.deepStrictEqual(inv.discount, price.discount);
  assert.deepStrictEqual(inv.tax, price.tax);
  assert.deepStrictEqual(inv.total, price.total);
  assert.deepStrictEqual(inv.cgst, price.cgst);
  assert.deepStrictEqual(inv.sgst, price.sgst);
  assert.deepStrictEqual(inv.subtotal, 600);
  assert.deepStrictEqual(inv.discount, 0);
  assert.deepStrictEqual(inv.tax, 58);
  assert.deepStrictEqual(inv.total, 658);
  assert.deepStrictEqual(inv.cgst, 29);
  assert.deepStrictEqual(inv.sgst, 29);
});

test('CURRENT BEHAVIOUR: #1002 invoice figures (SAVE10, no cap)', (t) => {
  const inv = computeInvoiceFigures(o1002);
  const price = computeTotals(o1002.items, o1002.coupon);
  assert.deepStrictEqual(inv.subtotal, price.subtotal);
  assert.deepStrictEqual(inv.discount, price.discount);
  assert.deepStrictEqual(inv.tax, price.tax);
  assert.deepStrictEqual(inv.total, price.total);
  assert.deepStrictEqual(inv.cgst, price.cgst);
  assert.deepStrictEqual(inv.sgst, price.sgst);
  assert.deepStrictEqual(inv.subtotal, 500);
  assert.deepStrictEqual(inv.discount, 50);
  assert.deepStrictEqual(inv.tax, 81);
  assert.deepStrictEqual(inv.total, 531);
  assert.deepStrictEqual(inv.cgst, 40.5);
  assert.deepStrictEqual(inv.sgst, 40.5);
});

test('CURRENT BEHAVIOUR: #1004 invoice figures (SAVE10 on Rs2,240; invoice ignores maxDiscount cap)', (t) => {
  const inv = computeInvoiceFigures(o1004);
  const price = computeTotals(o1004.items, o1004.coupon);
  assert.deepStrictEqual(inv.subtotal, price.subtotal);
  assert.deepStrictEqual(inv.discount, price.discount);
  assert.deepStrictEqual(inv.tax, price.tax);
  assert.deepStrictEqual(inv.total, price.total);
  assert.deepStrictEqual(inv.cgst, price.cgst);
  assert.deepStrictEqual(inv.sgst, price.sgst);
  assert.deepStrictEqual(inv.subtotal, 2240);
  assert.deepStrictEqual(inv.discount, 150);
  assert.deepStrictEqual(inv.tax, 376.2);
  assert.deepStrictEqual(inv.total, 2466.2);
  assert.deepStrictEqual(inv.cgst, 188.1);
  assert.deepStrictEqual(inv.sgst, 188.1);
  assert.deepStrictEqual(price.discount, 150);
  assert.deepStrictEqual(price.tax, round2((2240 - 150) * 0.18));
  assert.deepStrictEqual(price.total, 2466.2);
});

test('CURRENT BEHAVIOUR: #1008 invoice figures (all 18%, no coupon)', (t) => {
  const inv = computeInvoiceFigures(o1008);
  const price = computeTotals(o1008.items, o1008.coupon);
  assert.deepStrictEqual(inv.subtotal, price.subtotal);
  assert.deepStrictEqual(inv.discount, price.discount);
  assert.deepStrictEqual(inv.tax, price.tax);
  assert.deepStrictEqual(inv.total, price.total);
  assert.deepStrictEqual(inv.cgst, price.cgst);
  assert.deepStrictEqual(inv.sgst, price.sgst);
  assert.deepStrictEqual(inv.subtotal, 500);
  assert.deepStrictEqual(inv.discount, 0);
  assert.deepStrictEqual(inv.tax, 90);
  assert.deepStrictEqual(inv.total, 590);
  assert.deepStrictEqual(inv.cgst, 45);
  assert.deepStrictEqual(inv.sgst, 45);
});

test('CORRECT BEHAVIOUR: invoice matches what checkout billed (subtotal, GST, total)', (t) => {
  for (const o of [o1001, o1002, o1004, o1008]) {
    const inv = computeInvoiceFigures(o);
    const price = computeTotals(o.items, o.coupon);
    assert.deepStrictEqual(inv.subtotal, price.subtotal, 'order ' + o.id + ' subtotal');
    assert.deepStrictEqual(inv.discount, price.discount, 'order ' + o.id + ' discount');
    assert.deepStrictEqual(inv.tax, price.tax, 'order ' + o.id + ' tax');
    assert.deepStrictEqual(inv.total, price.total, 'order ' + o.id + ' total');
    assert.deepStrictEqual(inv.cgst, price.cgst, 'order ' + o.id + ' cgst');
    assert.deepStrictEqual(inv.sgst, price.sgst, 'order ' + o.id + ' sgst');
  }
});
