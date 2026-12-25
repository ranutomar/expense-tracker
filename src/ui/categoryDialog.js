import { escapeHtml } from '../format.js';
import { attachLightDismissFallback } from './editDialog.js';

export function createCategoryDialog(doc, { onAdd, onRemove, onSetBudget, getCategories, getCategoryBudgets }) {
  const dialog = doc.createElement('dialog');
  dialog.id = 'category-dialog';
  dialog.className = 'modal-dialog';
  dialog.setAttribute('aria-labelledby', 'cat-dialog-title');
  dialog.setAttribute('closedby', 'any');
  dialog.innerHTML = `
    <div class="dialog-header">
      <h1 id="cat-dialog-title" class="dialog-title">Manage Categories</h1>
      <button type="button" class="btn btn-sm btn-ghost" data-close aria-label="Close categories">✕</button>
    </div>
    <form id="add-category-form" class="cat-add-form">
      <input name="icon" type="text" maxlength="4" value="🏷️" aria-label="Category emoji" class="cat-icon-input">
      <input name="name" type="text" maxlength="32" required placeholder="New category name" aria-label="Category name">
      <input name="color" type="color" value="#14b8a6" aria-label="Category color" class="cat-color-input">
      <button type="submit" class="btn btn-primary btn-sm">Add</button>
    </form>
    <p id="cat-dialog-err" class="field-error" role="alert"></p>
    <ul id="cat-dialog-list" class="cat-manage-list"></ul>
  `;
  doc.body.appendChild(dialog);
  attachLightDismissFallback(dialog);

  const form = dialog.querySelector('#add-category-form');
  const listEl = dialog.querySelector('#cat-dialog-list');
  const errEl = dialog.querySelector('#cat-dialog-err');

  function renderList() {
    const budgets = getCategoryBudgets ? getCategoryBudgets() : {};
    listEl.innerHTML = getCategories()
      .map((c) => `
        <li class="cat-manage-item">
          <span class="cat-pill" style="--cat-color: ${escapeHtml(c.color)}">${escapeHtml(c.icon)} ${escapeHtml(c.name)}</span>
          <div class="row-actions">
            <input type="number" min="0" step="10" class="cat-budget-input" data-cat-budget="${escapeHtml(c.id)}"
              value="${budgets[c.id] || ''}" placeholder="Cap" aria-label="Monthly cap for ${escapeHtml(c.name)}">
            ${c.custom ? `<button type="button" class="btn btn-sm btn-danger-outline" data-remove-cat="${escapeHtml(c.id)}">Remove</button>` : '<span class="badge">Default</span>'}
          </div>
        </li>
      `)
      .join('');
  }

  dialog.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dialog.close()));
  listEl.addEventListener('change', (e) => {
    const id = e.target.dataset?.catBudget;
    if (id && onSetBudget) onSetBudget(id, e.target.value);
  });
  listEl.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-remove-cat]');
    if (!btn) return;
    onRemove(btn.dataset.removeCat);
    renderList();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    errEl.textContent = '';
    const fd = new FormData(form);
    try {
      onAdd({ name: fd.get('name'), icon: fd.get('icon'), color: fd.get('color') });
      form.elements.name.value = '';
      renderList();
    } catch (err) {
      errEl.textContent = err.message;
    }
  });

  return {
    open() {
      errEl.textContent = '';
      renderList();
      dialog.showModal();
    },
  };
}
