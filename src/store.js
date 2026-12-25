import { createExpense, updateExpense } from './expense.js';
import { createDefaultState, loadState, saveState } from './storage.js';

export const BASE_CATEGORIES = [
  { id: 'food', name: 'Food & Dining', color: '#ef4444', icon: '🍽️' },
  { id: 'transport', name: 'Transport', color: '#3b82f6', icon: '🚗' },
  { id: 'housing', name: 'Housing', color: '#8b5cf6', icon: '🏠' },
  { id: 'utilities', name: 'Utilities', color: '#06b6d4', icon: '💡' },
  { id: 'entertainment', name: 'Entertainment', color: '#ec4899', icon: '🎬' },
  { id: 'health', name: 'Health', color: '#10b981', icon: '🩺' },
  { id: 'shopping', name: 'Shopping', color: '#f59e0b', icon: '🛍️' },
  { id: 'education', name: 'Education', color: '#6366f1', icon: '📚' },
  { id: 'other', name: 'Other', color: '#64748b', icon: '📦' },
];

export function createStore({ storage, idGenerator } = {}) {
  const loaded = loadState(storage);
  let state = loaded.state || createDefaultState();
  const listeners = new Set();

  function persist() {
    return saveState(state, storage);
  }

  function notify() {
    for (const fn of listeners) fn(state);
  }

  function getState() {
    return state;
  }

  function getCategories() {
    return [...BASE_CATEGORIES, ...state.categories];
  }

  function addExpense(input) {
    const expense = createExpense(input, { idGenerator });
    state = {
      ...state,
      expenses: [expense, ...state.expenses],
    };
    persist();
    notify();
    return expense;
  }

  function editExpense(id, patch) {
    const idx = state.expenses.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    const updated = updateExpense(state.expenses[idx], patch);
    const next = [...state.expenses];
    next[idx] = updated;
    state = { ...state, expenses: next };
    persist();
    notify();
    return updated;
  }

  function removeExpense(id) {
    const target = state.expenses.find((e) => e.id === id);
    if (!target) return null;
    state = {
      ...state,
      expenses: state.expenses.filter((e) => e.id !== id),
    };
    persist();
    notify();
    return target;
  }

  function restoreExpense(expense) {
    if (!expense || !expense.id) return;
    if (state.expenses.some((e) => e.id === expense.id)) return;
    state = {
      ...state,
      expenses: [expense, ...state.expenses].sort((a, b) => b.date.localeCompare(a.date)),
    };
    persist();
    notify();
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  return {
    initialError: loaded.error,
    getState,
    getCategories,
    addExpense,
    editExpense,
    removeExpense,
    restoreExpense,
    subscribe,
  };
}
