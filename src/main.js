import { createStore } from './store.js';
import { STORAGE_KEY } from './storage.js';
import { renderEntryForm } from './ui/entryForm.js';
import { renderExpenseList } from './ui/expenseList.js';
import { createEditDialog } from './ui/editDialog.js';
import { createConfirmDialog } from './ui/confirmDialog.js';
import { createToastManager } from './ui/toast.js';
import { createCategoryDialog } from './ui/categoryDialog.js';
import { createDefaultFilters, filterAndSortExpenses } from './filters.js';
import { renderFilterBar } from './ui/filterBar.js';
import { computeMonthlySummary, getNextMonthKey, getPreviousMonthKey } from './analytics.js';
import { getTodayISO } from './expense.js';
import { renderKpiSummary } from './ui/kpiSummary.js';
import { renderCharts } from './ui/charts.js';
import { createDataDialog } from './ui/dataDialog.js';
import { createSettingsDialog } from './ui/settingsDialog.js';
import { buildSampleExpenses } from './sampleData.js';
import { applyThemePreference, getStoredTheme, THEME_STORAGE_KEY, toggleTheme } from './theme.js';

export const APP_INFO = {
  name: 'Expense Tracker',
  version: '1.0.0',
};

export function initApp(doc = globalThis.document) {
  if (!doc || !doc.getElementById('main-content')) return false;

  const store = createStore();
  store.runRecurring();
  const kpiSection = doc.getElementById('kpi-section');
  const entrySection = doc.getElementById('entry-section');
  const filtersSection = doc.getElementById('filters-section');
  const chartsSection = doc.getElementById('charts-section');
  const listSection = doc.getElementById('list-section');
  let filters = createDefaultFilters();
  let activeMonth = getTodayISO().slice(0, 7);

  const toast = createToastManager(doc);
  const confirmDialog = createConfirmDialog(doc);
  const categoryDialog = createCategoryDialog(doc, {
    getCategories: () => store.getCategories(),
    getCategoryBudgets: () => store.getState().settings.categoryBudgets || {},
    onSetBudget: (id, val) => {
      store.setCategoryBudget(id, val);
    },
    onAdd: (cat) => {
      store.addCategory(cat);
      toast.show(`Category "${cat.name}" added.`);
      renderEntry();
      renderFilters();
    },
    onRemove: (id) => {
      store.removeCategory(id);
      toast.show('Category removed.');
      renderEntry();
      renderFilters();
    },
  });

  const dataDialog = createDataDialog(doc, {
    getState: () => store.getState(),
    getCategories: () => store.getCategories(),
    getVisibleExpenses: () => filterAndSortExpenses(store.getState().expenses, filters),
    onImportExpenses: (items) => {
      for (const item of items) store.addExpense(item);
    },
    onRestoreBackup: (backup) => store.replaceState(backup),
    onLoadSample: () => {
      const sample = buildSampleExpenses();
      for (const item of sample) store.addExpense(item);
      toast.show(`Loaded ${sample.length} sample expenses.`);
    },
    onNotify: (msg) => toast.show(msg),
  });

  const settingsDialog = createSettingsDialog(doc, {
    getSettings: () => store.getState().settings,
    onCurrencyChange: (code) => {
      const cur = store.setCurrency(code);
      toast.show(`Currency set to ${cur.code}.`);
    },
    onClearAll: async () => {
      const ok = await confirmDialog.ask({
        title: 'Clear all data?',
        message: 'This removes all expenses, custom categories, and budgets.',
        confirmLabel: 'Clear everything',
      });
      if (!ok) return false;
      store.clearAllData();
      toast.show('All data cleared.');
      return true;
    },
  });

  const headerActions = doc.getElementById('header-actions');
  if (headerActions) {
    headerActions.innerHTML = `
      <button type="button" id="open-categories-btn" class="btn btn-sm btn-ghost">Categories</button>
      <button type="button" id="open-data-btn" class="btn btn-sm btn-ghost">Export / Import</button>
      <button type="button" id="theme-toggle-btn" class="btn btn-sm btn-ghost" aria-label="Toggle dark or light theme">Theme</button>
      <button type="button" id="open-settings-btn" class="btn btn-sm btn-ghost">Settings</button>
    `;
    headerActions.querySelector('#open-categories-btn')?.addEventListener('click', () => categoryDialog.open());
    headerActions.querySelector('#open-data-btn')?.addEventListener('click', () => dataDialog.open());
    headerActions.querySelector('#theme-toggle-btn')?.addEventListener('click', () => {
      toggleTheme(doc);
    });
    headerActions.querySelector('#open-settings-btn')?.addEventListener('click', () => settingsDialog.open());
  }

  function renderEntry() {
    renderEntryForm(entrySection, {
      categories: store.getCategories(),
      onSubmit: (values) => {
        const added = store.addExpense(values);
        toast.show(`Added "${added.title}".`);
      },
    });
  }
  const editDialog = createEditDialog(doc, {
    onSave: (id, values) => {
      store.editExpense(id, values);
      toast.show('Expense updated.');
    },
  });

  const selectedIds = new Set();

  function renderFilters() {
    renderFilterBar(filtersSection, {
      filters,
      categories: store.getCategories(),
      presets: store.getState().savedPresets,
      onChange: (next) => {
        filters = next;
        renderAll();
      },
      onSavePreset: (current) => {
        const label = current.category !== 'all' ? current.category : (current.query || 'Custom view');
        const saved = store.savePreset(label, current);
        if (saved) {
          toast.show(`Saved view "${saved.name}".`);
          renderFilters();
        }
      },
      onRemovePreset: (id) => {
        store.removePreset(id);
        renderFilters();
      },
    });
  }

  function renderAll() {
    const state = store.getState();
    const categories = store.getCategories();
    const summary = computeMonthlySummary(state.expenses, {
      monthKey: activeMonth,
      monthlyBudget: state.settings.monthlyBudget,
    });
    renderKpiSummary(kpiSection, {
      summary,
      categories,
      settings: state.settings,
      onMonthShift: (delta) => {
        activeMonth = delta < 0 ? getPreviousMonthKey(activeMonth) : getNextMonthKey(activeMonth);
        renderAll();
      },
      onBudgetSave: (val) => {
        const saved = store.setMonthlyBudget(val);
        toast.show(saved > 0 ? `Monthly budget set to ${saved}.` : 'Monthly budget cleared.');
      },
    });
    const visibleExpenses = filterAndSortExpenses(state.expenses, filters);
    renderCharts(chartsSection, {
      expenses: visibleExpenses,
      categories,
      monthKey: activeMonth,
      settings: state.settings,
      onCategoryClick: (catId) => {
        filters = { ...filters, category: filters.category === catId ? 'all' : catId };
        renderFilters();
        renderAll();
      },
    });
    renderExpenseList(listSection, {
      expenses: visibleExpenses,
      categories,
      settings: state.settings,
      totalCount: state.expenses.length,
      selectedIds,
      sortBy: filters.sortBy,
      onSortColumn: (col) => {
        if (col === 'title') {
          filters = { ...filters, sortBy: 'title-asc' };
        } else {
          const next = filters.sortBy === `${col}-desc` ? `${col}-asc` : `${col}-desc`;
          filters = { ...filters, sortBy: next };
        }
        renderFilters();
        renderAll();
      },
      onSelectToggle: (id, checked) => {
        if (checked) selectedIds.add(id);
        else selectedIds.delete(id);
        renderAll();
      },
      onSelectAll: (checked, ids) => {
        for (const id of ids) {
          if (checked) selectedIds.add(id);
          else selectedIds.delete(id);
        }
        renderAll();
      },
      onBulkDelete: async (ids) => {
        if (!ids.length) return;
        const ok = await confirmDialog.ask({
          title: `Delete ${ids.length} expenses?`,
          message: `Remove ${ids.length} selected expenses?`,
          confirmLabel: 'Delete all',
        });
        if (!ok) return;
        const removed = store.removeExpensesBulk(ids);
        selectedIds.clear();
        if (removed.length) toast.show(`Deleted ${removed.length} expenses.`);
      },
      onTagClick: (tag) => {
        filters = { ...filters, tag: filters.tag === tag ? '' : tag };
        renderFilters();
        renderAll();
      },
      onEdit: (id) => {
        const exp = store.getState().expenses.find((e) => e.id === id);
        if (exp) editDialog.open(exp, store.getCategories());
      },
      onDuplicate: (id) => {
        const copy = store.duplicateExpense(id);
        if (copy) toast.show(`Duplicated "${copy.title}".`);
      },
      onDelete: async (id) => {
        const exp = store.getState().expenses.find((e) => e.id === id);
        if (!exp) return;
        const ok = await confirmDialog.ask({
          title: 'Delete expense?',
          message: `Remove "${exp.title}"? You can undo right after.`,
          confirmLabel: 'Delete',
        });
        if (!ok) return;
        const removed = store.removeExpense(id);
        if (removed) {
          toast.show(`Deleted "${removed.title}".`, {
            actionLabel: 'Undo',
            onAction: () => {
              store.restoreExpense(removed);
              toast.show(`Restored "${removed.title}".`);
            },
          });
        }
      },
    });
  }

  renderEntry();
  renderFilters();

  store.subscribe(renderAll);
  renderAll();

  doc.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(doc.activeElement?.tagName)) return;
    if (e.key === '/') {
      e.preventDefault();
      doc.getElementById('filter-query')?.focus();
    } else if (e.key === 'n') {
      e.preventDefault();
      doc.getElementById('exp-title')?.focus();
    } else if (e.key === '?') {
      e.preventDefault();
      toast.show('Shortcuts: / Search • n New expense • Esc Close modal');
    }
  });

  doc.getElementById('quick-add-fab')?.addEventListener('click', () => {
    const titleInput = doc.getElementById('exp-title');
    titleInput?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    titleInput?.focus();
  });

  if (typeof globalThis.addEventListener === 'function') {
    globalThis.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEY) {
        store.reloadFromStorage();
        renderEntry();
        renderFilters();
      }
      if (e.key === THEME_STORAGE_KEY) {
        applyThemePreference(getStoredTheme(), doc);
      }
    });
  }

  return store;
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    initApp(document);
  });
}
