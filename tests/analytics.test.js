import test from 'node:test';
import assert from 'node:assert/strict';
import { computeMonthlySummary } from '../src/analytics.js';

test('computeMonthlySummary calculates totals, remaining budget, and top category', () => {
  const expenses = [
    { id: '1', amount: 100, date: '2026-04-02', category: 'food' },
    { id: '2', amount: 250, date: '2026-04-05', category: 'housing' },
    { id: '3', amount: 200, date: '2026-03-10', category: 'food' },
  ];
  const summary = computeMonthlySummary(expenses, {
    monthKey: '2026-04',
    monthlyBudget: 500,
    now: new Date(2026, 3, 10),
  });
  assert.equal(summary.totalSpent, 350);
  assert.equal(summary.remaining, 150);
  assert.equal(summary.budgetPct, 70);
  assert.equal(summary.topCategory.category, 'housing');
  assert.equal(summary.momDeltaPct, 75);
});
