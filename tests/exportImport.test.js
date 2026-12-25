import test from 'node:test';
import assert from 'node:assert/strict';
import { expensesToCsv, exportJsonBackup, parseBackupJson, parseCsvExpenses } from '../src/exportImport.js';
import { BASE_CATEGORIES } from '../src/store.js';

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

test('exportJsonBackup and parseBackupJson round-trip valid expenses', () => {
  const json = exportJsonBackup({
    version: 1,
    expenses: [{ id: 'a1', title: 'Lunch', amount: 12, date: '2026-04-02', category: 'food' }],
    categories: [],
    settings: { currency: 'EUR' },
  });
  const parsed = parseBackupJson(json);
  assert.equal(parsed.expenses.length, 1);
  assert.equal(parsed.expenses[0].title, 'Lunch');
  assert.equal(parsed.settings.currency, 'EUR');
});

test('parseCsvExpenses parses exported CSV back into normalized expenses', () => {
  const csv = expensesToCsv([
    { id: '1', title: 'Taxi, Airport', amount: 35.5, date: '2026-04-04', category: 'transport', paymentMethod: 'card', tags: ['travel'], notes: 'Terminal 2', recurring: 'none' },
  ], BASE_CATEGORIES);
  const rows = parseCsvExpenses(csv, BASE_CATEGORIES);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].title, 'Taxi, Airport');
  assert.equal(rows[0].category, 'transport');
  assert.deepEqual(rows[0].tags, ['travel']);
});
