import { createStore } from './store.js';
import { renderEntryForm } from './ui/entryForm.js';

export const APP_INFO = {
  name: 'Expense Tracker',
  version: '1.0.0',
};

export function initApp(doc = globalThis.document) {
  if (!doc || !doc.getElementById('main-content')) return false;

  const store = createStore();
  const entrySection = doc.getElementById('entry-section');

  renderEntryForm(entrySection, {
    categories: store.getCategories(),
    onSubmit: (values) => {
      store.addExpense(values);
    },
  });

  return store;
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    initApp(document);
  });
}
