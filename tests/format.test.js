import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, formatCurrency, formatDate, formatMonthLabel } from '../src/format.js';

test('formatCurrency formats USD and falls back safely', () => {
  assert.equal(formatCurrency(1234.5), '$1,234.50');
  assert.equal(formatCurrency(0), '$0.00');
  assert.equal(formatCurrency(50, { currency: 'INVALID' }), '$50.00');
});

test('formatDate formats ISO dates in UTC without day shift', () => {
  assert.equal(formatDate('2026-04-05'), 'Apr 5, 2026');
  assert.equal(formatDate('bad-date'), 'bad-date');
});

test('formatMonthLabel formats YYYY-MM into readable month', () => {
  assert.equal(formatMonthLabel('2026-12'), 'December 2026');
});

test('escapeHtml escapes special characters', () => {
  assert.equal(escapeHtml('<script>"x"&\'y\'</script>'), '&lt;script&gt;&quot;x&quot;&amp;&#39;y&#39;&lt;/script&gt;');
});
