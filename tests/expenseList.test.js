import test from 'node:test';
import assert from 'node:assert/strict';
import { buildExpenseListHtml } from '../src/ui/expenseList.js';
import { BASE_CATEGORIES } from '../src/store.js';

test('buildExpenseListHtml renders empty state safely', () => {
  const html = buildExpenseListHtml({
    expenses: [],
    categories: BASE_CATEGORIES,
    settings: { currency: 'USD', locale: 'en-US' },
    totalCount: 0,
  });
  assert.match(html, /No expenses yet/);
});

test('buildExpenseListHtml escapes XSS in expense title and renders formatted amount', () => {
  const html = buildExpenseListHtml({
    expenses: [
      { id: 'e1', title: '<img src=x onerror=alert(1)>', amount: 19.5, date: '2026-04-02', category: 'food' },
    ],
    categories: BASE_CATEGORIES,
    settings: { currency: 'USD', locale: 'en-US' },
    totalCount: 1,
  });
  assert.doesNotMatch(html, /<img/);
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(html, /\$19\.50/);
});
