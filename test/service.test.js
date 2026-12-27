const test = require('node:test');
const assert = require('node:assert');
const { calculateTotal, calculateFinal } = require('../src/service');

test('savat hisobi: narx * soni', () => {
  const items = [
    { bookId: 1, qty: 2 }, // 90000
    { bookId: 2, qty: 1 }, // 38000
  ];
  assert.strictEqual(calculateTotal(items), 128000);
});

test("3 tadan ko'p kitobga 10% chegirma", () => {
  const items = [{ bookId: 3, qty: 4 }]; // 208000 -> 187200
  assert.strictEqual(calculateFinal(items), 187200);
});

test("noma'lum kitob xato beradi", () => {
  assert.throws(() => calculateTotal([{ bookId: 99, qty: 1 }]), /topilmadi/);
});
