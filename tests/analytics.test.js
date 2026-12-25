import test from 'node:test';
import assert from 'node:assert/strict';
import { computeMonthlySummary, getNextMonthKey, getPreviousMonthKey } from '../src/analytics.js';

test('computeMonthlySummary calculates totals, remaining budget, and top category', () => {
  const expenses = [
    { id: '1', title: 'Groceries', amount: 100, date: '2026-04-04', category: 'food' },
    { id: '2', title: 'Rent', amount: 250, date: '2026-04-05', category: 'housing' },
    { id: '3', title: 'Dinner', amount: 200, date: '2026-03-10', category: 'food' },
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
  assert.equal(summary.largestExpense.title, 'Rent');
  assert.equal(summary.weekendTotal, 350);
});

test('month key helpers step across year boundaries', () => {
  assert.equal(getPreviousMonthKey('2026-01'), '2025-12');
  assert.equal(getNextMonthKey('2026-12'), '2027-01');
});
