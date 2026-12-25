import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../src/store.js';
import { createMemoryStorage } from '../src/storage.js';
import { buildSampleExpenses } from '../src/sampleData.js';

test('store adds, edits, removes, and restores expenses with persistence', () => {
  const mem = createMemoryStorage();
  let seq = 0;
  const store = createStore({ storage: mem, idGenerator: () => `exp-${++seq}` });

  const added = store.addExpense({
    title: 'Groceries',
    amount: 42.5,
    date: '2026-04-02',
    category: 'food',
  });
  assert.equal(added.id, 'exp-1');
  assert.equal(store.getState().expenses.length, 1);

  const edited = store.editExpense('exp-1', { amount: 50 });
  assert.equal(edited.amount, 50);

  const removed = store.removeExpense('exp-1');
  assert.equal(removed.id, 'exp-1');
  assert.equal(store.getState().expenses.length, 0);

  store.restoreExpense(removed);
  assert.equal(store.getState().expenses.length, 1);
  assert.equal(store.getState().expenses[0].amount, 50);

  const custom = store.addCategory({ name: 'Pets', icon: '🐾', color: '#f97316' });
  assert.equal(custom.id, 'pets');
  store.addExpense({ title: 'Vet', amount: 30, date: '2026-04-03', category: 'pets' });
  assert.equal(store.removeCategory('pets'), true);
  assert.equal(store.getState().expenses[0].category, 'other');

  store.setCurrency('INR');
  assert.equal(store.getState().settings.currency, 'INR');
  assert.equal(store.getState().settings.locale, 'en-IN');

  const sample = buildSampleExpenses(new Date(2026, 3, 15));
  assert.ok(sample.length >= 6);
  store.clearAllData();
  assert.equal(store.getState().expenses.length, 0);
});
