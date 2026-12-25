import test from 'node:test';
import assert from 'node:assert/strict';
import { countActiveFilters, createDefaultFilters, filterAndSortExpenses } from '../src/filters.js';

const sample = [
  { id: '1', title: 'Coffee', amount: 5, date: '2026-04-01', category: 'food', paymentMethod: 'cash', tags: ['morning'], notes: 'Latte' },
  { id: '2', title: 'Flight', amount: 300, date: '2026-04-05', category: 'transport', paymentMethod: 'card', tags: ['work'], notes: '' },
  { id: '3', title: 'Book', amount: 25, date: '2026-04-03', category: 'education', paymentMethod: 'bank', tags: ['learning'], notes: 'JS guide' },
];

test('filterAndSortExpenses filters by query, category, amount, and sorts', () => {
  const f = { ...createDefaultFilters(), query: 'guide' };
  assert.deepEqual(filterAndSortExpenses(sample, f).map((e) => e.id), ['3']);

  const byAmt = filterAndSortExpenses(sample, { ...createDefaultFilters(), sortBy: 'amount-desc' });
  assert.deepEqual(byAmt.map((e) => e.id), ['2', '3', '1']);
  assert.equal(countActiveFilters({ ...createDefaultFilters(), category: 'food', minAmount: 10 }), 2);
});
