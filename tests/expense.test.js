import test from 'node:test';
import assert from 'node:assert/strict';
import { createExpense, getTodayISO, isValidISODate, parseTags, updateExpense, validateExpenseInput } from '../src/expense.js';

test('parseTags normalizes, deduplicates, and caps tags', () => {
  assert.deepEqual(parseTags('#Work, travel, work, #Meals'), ['work', 'travel', 'meals']);
});

test('getTodayISO formats local date as YYYY-MM-DD', () => {
  const dt = new Date(2026, 2, 5);
  assert.equal(getTodayISO(dt), '2026-03-05');
});

test('isValidISODate rejects impossible calendar dates', () => {
  assert.equal(isValidISODate('2026-02-28'), true);
  assert.equal(isValidISODate('2026-02-30'), false);
  assert.equal(isValidISODate('2026-13-01'), false);
  assert.equal(isValidISODate('not-a-date'), false);
});

test('validateExpenseInput catches missing and invalid fields', () => {
  const res = validateExpenseInput({ title: '  ', amount: -5, date: '2026-99-99', category: '' });
  assert.equal(res.valid, false);
  assert.ok(res.errors.title);
  assert.ok(res.errors.amount);
  assert.ok(res.errors.date);
  assert.ok(res.errors.category);
});

test('createExpense normalizes and rounds amount to 2 decimals', () => {
  const exp = createExpense(
    { title: '  Coffee  ', amount: '4.567', date: '2026-04-10', category: 'food', paymentMethod: 'bank', notes: '  Oat latte  ' },
    { idGenerator: () => 'id-1', now: new Date('2026-04-10T10:00:00.000Z') }
  );
  assert.equal(exp.id, 'id-1');
  assert.equal(exp.title, 'Coffee');
  assert.equal(exp.amount, 4.57);
  assert.equal(exp.category, 'food');
  assert.equal(exp.paymentMethod, 'bank');
  assert.equal(exp.notes, 'Oat latte');
  assert.equal(exp.createdAt, '2026-04-10T10:00:00.000Z');
});

test('updateExpense updates fields and updatedAt timestamp', () => {
  const orig = createExpense(
    { title: 'Lunch', amount: 12, date: '2026-04-10', category: 'food' },
    { idGenerator: () => 'id-2', now: new Date('2026-04-10T10:00:00.000Z') }
  );
  const updated = updateExpense(orig, { amount: 15.5 }, { now: new Date('2026-04-10T12:00:00.000Z') });
  assert.equal(updated.amount, 15.5);
  assert.equal(updated.title, 'Lunch');
  assert.equal(updated.updatedAt, '2026-04-10T12:00:00.000Z');
});
