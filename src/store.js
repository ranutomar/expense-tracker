import { createExpense, updateExpense } from './expense.js';
import { materializeRecurringExpenses } from './recurring.js';
import { createDefaultState, loadState, saveState } from './storage.js';

export const CURRENCIES = [
  { code: 'USD', locale: 'en-US', label: 'USD ($)' },
  { code: 'EUR', locale: 'de-DE', label: 'EUR (€)' },
  { code: 'GBP', locale: 'en-GB', label: 'GBP (£)' },
  { code: 'INR', locale: 'en-IN', label: 'INR (₹)' },
  { code: 'JPY', locale: 'ja-JP', label: 'JPY (¥)' },
];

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

  function removeExpensesBulk(ids) {
    const idSet = new Set(ids);
    const removed = state.expenses.filter((e) => idSet.has(e.id));
    if (!removed.length) return [];
    state = {
      ...state,
      expenses: state.expenses.filter((e) => !idSet.has(e.id)),
    };
    persist();
    notify();
    return removed;
  }

  function duplicateExpense(id) {
    const target = state.expenses.find((e) => e.id === id);
    if (!target) return null;
    return addExpense({
      title: `${target.title} (Copy)`,
      amount: target.amount,
      date: target.date,
      category: target.category,
      paymentMethod: target.paymentMethod,
      tags: target.tags,
      notes: target.notes,
    });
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

  function addCategory({ name, icon = '🏷️', color = '#14b8a6' }) {
    const cleanName = String(name ?? '').trim();
    if (!cleanName) throw new Error('Category name is required.');
    const id = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `cat-${Date.now()}`;
    if (getCategories().some((c) => c.id === id || c.name.toLowerCase() === cleanName.toLowerCase())) {
      throw new Error('Category already exists.');
    }
    const category = { id, name: cleanName.slice(0, 32), icon: String(icon || '🏷️').slice(0, 4), color: color || '#14b8a6', custom: true };
    state = { ...state, categories: [...state.categories, category] };
    persist();
    notify();
    return category;
  }

  function removeCategory(id) {
    if (BASE_CATEGORIES.some((c) => c.id === id)) return false;
    state = {
      ...state,
      categories: state.categories.filter((c) => c.id !== id),
      expenses: state.expenses.map((e) => (e.category === id ? { ...e, category: 'other' } : e)),
    };
    persist();
    notify();
    return true;
  }

  function runRecurring(today) {
    const created = materializeRecurringExpenses(state.expenses, { today, idGenerator });
    if (!created.length) return 0;
    state = { ...state, expenses: [...created, ...state.expenses] };
    persist();
    notify();
    return created.length;
  }

  function savePreset(name, filters) {
    const clean = String(name ?? '').trim();
    if (!clean) return null;
    const preset = { id: `preset-${Date.now()}`, name: clean.slice(0, 28), filters: { ...filters } };
    state = { ...state, savedPresets: [...state.savedPresets, preset] };
    persist();
    notify();
    return preset;
  }

  function removePreset(id) {
    state = { ...state, savedPresets: state.savedPresets.filter((p) => p.id !== id) };
    persist();
    notify();
  }

  function setMonthlyBudget(amount) {
    const val = Math.max(0, Math.round((Number(amount) || 0) * 100) / 100);
    state = { ...state, settings: { ...state.settings, monthlyBudget: val } };
    persist();
    notify();
    return val;
  }

  function setCategoryBudget(categoryId, amount) {
    const val = Math.max(0, Math.round((Number(amount) || 0) * 100) / 100);
    const nextBudgets = { ...(state.settings.categoryBudgets || {}) };
    if (val > 0) nextBudgets[categoryId] = val;
    else delete nextBudgets[categoryId];
    state = { ...state, settings: { ...state.settings, categoryBudgets: nextBudgets } };
    persist();
    notify();
  }

  function replaceState(nextData) {
    state = {
      ...createDefaultState(),
      ...nextData,
      settings: {
        ...createDefaultState().settings,
        ...(nextData.settings || {}),
      },
    };
    persist();
    notify();
  }

  function setCurrency(currencyCode) {
    const found = CURRENCIES.find((c) => c.code === currencyCode) || CURRENCIES[0];
    state = {
      ...state,
      settings: { ...state.settings, currency: found.code, locale: found.locale },
    };
    persist();
    notify();
    return found;
  }

  function clearAllData() {
    state = createDefaultState();
    persist();
    notify();
  }

  function reloadFromStorage() {
    const fresh = loadState(storage);
    if (fresh.state) {
      state = fresh.state;
      notify();
    }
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
    removeExpensesBulk,
    duplicateExpense,
    restoreExpense,
    addCategory,
    removeCategory,
    savePreset,
    removePreset,
    setMonthlyBudget,
    setCategoryBudget,
    setCurrency,
    clearAllData,
    reloadFromStorage,
    replaceState,
    runRecurring,
    subscribe,
  };
}
