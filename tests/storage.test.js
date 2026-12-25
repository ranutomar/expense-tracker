import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultState, createMemoryStorage, loadState, saveState, STORAGE_KEY } from '../src/storage.js';

test('loadState returns default state when storage is empty', () => {
  const mem = createMemoryStorage();
  const { state, error } = loadState(mem);
  assert.equal(error, null);
  assert.deepEqual(state, createDefaultState());
});

test('saveState persists and loadState restores expenses and settings', () => {
  const mem = createMemoryStorage();
  const initial = createDefaultState();
  initial.expenses.push({ id: '1', title: 'Tea', amount: 3.5, date: '2026-04-01', category: 'food' });
  initial.settings.monthlyBudget = 1200;

  const res = saveState(initial, mem);
  assert.equal(res.ok, true);

  const loaded = loadState(mem);
  assert.equal(loaded.error, null);
  assert.equal(loaded.state.expenses.length, 1);
  assert.equal(loaded.state.expenses[0].title, 'Tea');
  assert.equal(loaded.state.settings.monthlyBudget, 1200);
});

test('loadState recovers gracefully from corrupted JSON', () => {
  const mem = createMemoryStorage();
  mem.setItem(STORAGE_KEY, '{broken json');
  const { state, error } = loadState(mem);
  assert.ok(error);
  assert.deepEqual(state, createDefaultState());
});

test('saveState reports storage errors cleanly', () => {
  const failingStorage = {
    getItem: () => null,
    setItem: () => { throw new Error('QuotaExceededError'); },
  };
  const res = saveState(createDefaultState(), failingStorage);
  assert.equal(res.ok, false);
  assert.match(res.error, /QuotaExceededError/);
});
