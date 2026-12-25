export const STORAGE_KEY = 'expense-tracker:state:v1';
export const SCHEMA_VERSION = 1;

export function createDefaultState() {
  return {
    version: SCHEMA_VERSION,
    expenses: [],
    categories: [],
    settings: {
      currency: 'USD',
      locale: 'en-US',
      monthlyBudget: 0,
      categoryBudgets: {},
    },
    savedPresets: [],
  };
}

export function createMemoryStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
  };
}

function getSafeStorage(storage) {
  if (storage) return storage;
  try {
    if (typeof globalThis.localStorage !== 'undefined') {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function loadState(storage) {
  const store = getSafeStorage(storage);
  const fallback = createDefaultState();
  if (!store) return { state: fallback, error: null };

  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) return { state: fallback, error: null };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return { state: fallback, error: 'Corrupted saved data; using defaults.' };
    }
    return {
      state: {
        ...fallback,
        ...parsed,
        expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
        categories: Array.isArray(parsed.categories) ? parsed.categories : [],
        savedPresets: Array.isArray(parsed.savedPresets) ? parsed.savedPresets : [],
        settings: {
          ...fallback.settings,
          ...(parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {}),
          categoryBudgets: {
            ...(parsed.settings?.categoryBudgets || {}),
          },
        },
      },
      error: null,
    };
  } catch {
    return { state: fallback, error: 'Could not parse saved data; using defaults.' };
  }
}

export function saveState(state, storage) {
  const store = getSafeStorage(storage);
  if (!store) return { ok: false, error: 'Storage unavailable.' };
  try {
    const payload = JSON.stringify({ ...state, version: SCHEMA_VERSION });
    store.setItem(STORAGE_KEY, payload);
    return { ok: true, error: null };
  } catch (err) {
    return { ok: false, error: err?.message || 'Failed to save state.' };
  }
}
