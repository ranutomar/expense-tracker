import { createStore } from './store.js';
import { renderEntryForm } from './ui/entryForm.js';
import { renderExpenseList } from './ui/expenseList.js';
import { createEditDialog } from './ui/editDialog.js';

export const APP_INFO = {
  name: 'Expense Tracker',
  version: '1.0.0',
};

export function initApp(doc = globalThis.document) {
  if (!doc || !doc.getElementById('main-content')) return false;

  const store = createStore();
  const entrySection = doc.getElementById('entry-section');
  const listSection = doc.getElementById('list-section');

  const editDialog = createEditDialog(doc, {
    onSave: (id, values) => {
      store.editExpense(id, values);
    },
  });

  function renderAll() {
    const state = store.getState();
    const categories = store.getCategories();
    renderExpenseList(listSection, {
      expenses: state.expenses,
      categories,
      settings: state.settings,
      totalCount: state.expenses.length,
      onEdit: (id) => {
        const exp = store.getState().expenses.find((e) => e.id === id);
        if (exp) editDialog.open(exp, store.getCategories());
      },
      onDelete: (id) => {
        store.removeExpense(id);
      },
    });
  }

  renderEntryForm(entrySection, {
    categories: store.getCategories(),
    onSubmit: (values) => {
      store.addExpense(values);
    },
  });

  store.subscribe(renderAll);
  renderAll();

  return store;
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    initApp(document);
  });
}
