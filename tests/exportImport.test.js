import test from 'node:test';
import assert from 'node:assert/strict';
import { expensesToCsv } from '../src/exportImport.js';

test('expensesToCsv escapes commas, quotes, and newlines properly', () => {
  const csv = expensesToCsv([
    {
      id: '1',
      title: 'Coffee, "Large"',
      amount: 5.5,
      date: '2026-04-01',
      category: 'food',
      paymentMethod: 'card',
      tags: ['morning', 'cafe'],
      notes: 'Line 1\nLine 2',
      recurring: 'none',
    },
  ]);
  assert.match(csv, /"Coffee, ""Large"""/);
  assert.match(csv, /"Line 1\nLine 2"/);
  assert.match(csv, /morning;cafe/);
});
