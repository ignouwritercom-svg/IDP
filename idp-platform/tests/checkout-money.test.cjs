const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadSource } = require('./cms-test-helpers.cjs');
const { formatCheckoutAmount, getStripeCheckoutQuote } = loadSource('src/lib/checkout-client.ts');

test('discounted totals show currency precision instead of binary floating-point tails', () => {
  assert.equal(formatCheckoutAmount(1999 - 1979.01, 'INR'), '₹19.99');
  assert.equal(formatCheckoutAmount(21 - 20.79, 'USD'), '$0.21');
  assert.equal(formatCheckoutAmount(21, 'USD'), '$21.00');
  assert.equal(formatCheckoutAmount(0, 'INR'), '₹0.00');
  assert.equal(formatCheckoutAmount(1000, 'JPY'), '¥1,000');
});

test('INR coupon discount is converted proportionally when quoting the USD gateway', () => {
  assert.deepEqual(getStripeCheckoutQuote('INR', 1999 * 0.9, 1999, 21), { currency: 'USD', amount: 18.9, available: true });
  assert.deepEqual(getStripeCheckoutQuote('USD', 18.9, 21, 21), { currency: 'USD', amount: 18.9, available: true });
});

test('a small discounted INR order is not silently increased to the Stripe minimum', () => {
  assert.deepEqual(getStripeCheckoutQuote('INR', 1999 - 1979.01, 1999, 21), { currency: 'USD', amount: 0.21, available: false });
  assert.equal(getStripeCheckoutQuote('INR', 19.99, 0, 21).available, false);
  assert.equal(getStripeCheckoutQuote('USD', 0, 21, 21).available, false);
});
