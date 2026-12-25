import test from 'node:test';
import assert from 'node:assert/strict';
import { getCategoryBreakdown, getDailySeries, getMonthlyTrendSeries, getPaymentBreakdown } from '../src/chartsData.js';
import { buildCategoryDonutSvg, buildDailyBarSvg, buildMonthlyTrendSvg } from '../src/ui/charts.js';
import { BASE_CATEGORIES } from '../src/store.js';
import { PAYMENT_METHODS } from '../src/expense.js';

test('chartsData aggregates category breakdown, daily series, and 6-month trend', () => {
  const expenses = [
    { id: '1', amount: 60, date: '2026-04-02', category: 'food', paymentMethod: 'cash' },
    { id: '2', amount: 40, date: '2026-04-02', category: 'transport', paymentMethod: 'card' },
    { id: '3', amount: 100, date: '2026-03-15', category: 'food', paymentMethod: 'card' },
  ];
  const breakdown = getCategoryBreakdown(expenses.slice(0, 2), BASE_CATEGORIES);
  assert.equal(breakdown[0].id, 'food');
  assert.equal(breakdown[0].pct, 60);

  const daily = getDailySeries(expenses, '2026-04');
  assert.equal(daily.length, 30);
  assert.equal(daily[1].amount, 100);

  const trend = getMonthlyTrendSeries(expenses, '2026-04', 3);
  assert.deepEqual(trend.map((t) => t.monthKey), ['2026-02', '2026-03', '2026-04']);
  assert.equal(trend[1].amount, 100);

  const payMix = getPaymentBreakdown(expenses, PAYMENT_METHODS);
  assert.equal(payMix[0].id, 'card');
  assert.equal(payMix[0].amount, 140);

  assert.match(buildCategoryDonutSvg(breakdown, '$100.00'), /<svg[^>]+role="img"/);
  assert.match(buildDailyBarSvg(daily), /<rect/);
  assert.match(buildMonthlyTrendSvg(trend), /<svg/);
});
