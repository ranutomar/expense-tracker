import { escapeHtml, formatCurrency, formatDate } from '../format.js';
import { PAYMENT_METHODS } from '../expense.js';

export function buildExpenseListHtml({ expenses, categories, settings, totalCount, selectedIds = new Set(), sortBy = 'date-desc' }) {
  const catMap = new Map(categories.map((c) => [c.id, c]));
  const payMap = new Map(PAYMENT_METHODS.map((m) => [m.id, m.label]));
  const currency = settings?.currency || 'USD';
  const locale = settings?.locale || 'en-US';
  const sortDir = (field) => {
    if (sortBy === `${field}-asc`) return 'ascending';
    if (sortBy === `${field}-desc`) return 'descending';
    return 'none';
  };

  if (!expenses.length) {
    const emptyMsg = totalCount > 0
      ? 'No expenses match your current filters.'
      : 'No expenses yet. Add your first expense above to start tracking.';
    return `
      <div class="card">
        <div class="list-header">
          <h2 id="expense-list-heading" class="section-title">Expenses</h2>
          <span class="badge">0 shown</span>
        </div>
        <p class="empty-state">${escapeHtml(emptyMsg)}</p>
      </div>
    `;
  }

  const allSelected = expenses.every((e) => selectedIds.has(e.id));
  const selectedCount = expenses.filter((e) => selectedIds.has(e.id)).length;
  const filteredTotal = expenses.reduce((sum, e) => sum + e.amount, 0);

  const rowsHtml = expenses
    .map((exp) => {
      const cat = catMap.get(exp.category) || { name: exp.category, color: '#64748b', icon: '📦' };
      const payLabel = payMap.get(exp.paymentMethod || 'card') || 'Card';
      const recBadge = exp.recurring && exp.recurring !== 'none'
        ? `<span class="pay-badge">↻ ${escapeHtml(exp.recurring)}</span>`
        : '';
      const tagsHtml = Array.isArray(exp.tags) && exp.tags.length
        ? `<div class="cell-tags">${exp.tags.map((t) => `<button type="button" class="tag-chip" data-tag-filter="${escapeHtml(t)}">#${escapeHtml(t)}</button>`).join('')}</div>`
        : '';
      const notesHtml = exp.notes ? `<div class="cell-notes">${escapeHtml(exp.notes)}</div>` : '';
      const checked = selectedIds.has(exp.id) ? 'checked' : '';
      return `
        <tr data-expense-id="${escapeHtml(exp.id)}">
          <td class="cell-check">
            <input type="checkbox" class="row-select" data-select-id="${escapeHtml(exp.id)}" ${checked} aria-label="Select ${escapeHtml(exp.title)}">
          </td>
          <th scope="row" class="cell-title">
            <div>${escapeHtml(exp.title)} <span class="pay-badge">${escapeHtml(payLabel)}</span>${recBadge}</div>
            ${tagsHtml}
            ${notesHtml}
          </th>
          <td class="cell-category">
            <span class="cat-pill" style="--cat-color: ${escapeHtml(cat.color)}">
              <span aria-hidden="true">${escapeHtml(cat.icon)}</span>
              ${escapeHtml(cat.name)}
            </span>
          </td>
          <td class="cell-date">${escapeHtml(formatDate(exp.date, { locale }))}</td>
          <td class="cell-amount">${escapeHtml(formatCurrency(exp.amount, { currency, locale }))}</td>
          <td class="cell-actions">
            <div class="row-actions">
              <button type="button" class="btn btn-sm btn-ghost" data-action="edit" data-id="${escapeHtml(exp.id)}" aria-label="Edit ${escapeHtml(exp.title)}">Edit</button>
              <button type="button" class="btn btn-sm btn-ghost" data-action="duplicate" data-id="${escapeHtml(exp.id)}" aria-label="Duplicate ${escapeHtml(exp.title)}">Copy</button>
              <button type="button" class="btn btn-sm btn-danger-outline" data-action="delete" data-id="${escapeHtml(exp.id)}" aria-label="Delete ${escapeHtml(exp.title)}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join('');

  return `
    <div class="card">
      <div class="list-header">
        <h2 id="expense-list-heading" class="section-title">Expenses</h2>
        <div class="list-header-actions">
          ${selectedCount > 0 ? `<button type="button" id="bulk-delete-btn" class="btn btn-sm btn-danger">Delete selected (${selectedCount})</button>` : ''}
          <span class="badge">${expenses.length} of ${totalCount} • Total ${escapeHtml(formatCurrency(filteredTotal, { currency, locale }))}</span>
        </div>
      </div>
      <div tabindex="0" role="region" aria-labelledby="expense-list-heading" class="table-wrapper">
        <table class="expense-table">
          <caption class="visually-hidden">Recorded expenses</caption>
          <thead>
            <tr>
              <th scope="col" class="check-col">
                <input type="checkbox" id="select-all-expenses" ${allSelected ? 'checked' : ''} aria-label="Select all shown expenses">
              </th>
              <th scope="col" aria-sort="${sortDir('title')}">
                <button type="button" class="sort-header-btn" data-sort-col="title">Title</button>
              </th>
              <th scope="col">Category</th>
              <th scope="col" aria-sort="${sortDir('date')}">
                <button type="button" class="sort-header-btn" data-sort-col="date">Date</button>
              </th>
              <th scope="col" class="num-col" aria-sort="${sortDir('amount')}">
                <button type="button" class="sort-header-btn" data-sort-col="amount">Amount</button>
              </th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

export function renderExpenseList(container, { expenses, categories, settings, totalCount, selectedIds = new Set(), sortBy = 'date-desc', onSortColumn, onSelectToggle, onSelectAll, onBulkDelete, onTagClick, onEdit, onDuplicate, onDelete }) {
  if (!container) return;
  container.innerHTML = buildExpenseListHtml({ expenses, categories, settings, totalCount, selectedIds, sortBy });

  container.onchange = (e) => {
    if (e.target.id === 'select-all-expenses' && onSelectAll) {
      onSelectAll(e.target.checked, expenses.map((x) => x.id));
      return;
    }
    const id = e.target.dataset?.selectId;
    if (id && onSelectToggle) onSelectToggle(id, e.target.checked);
  };

  container.onclick = (e) => {
    const sortBtn = e.target.closest('button[data-sort-col]');
    if (sortBtn && onSortColumn) {
      onSortColumn(sortBtn.dataset.sortCol);
      return;
    }
    const tagBtn = e.target.closest('button[data-tag-filter]');
    if (tagBtn && onTagClick) {
      onTagClick(tagBtn.dataset.tagFilter);
      return;
    }
    if (e.target.id === 'bulk-delete-btn' && onBulkDelete) {
      onBulkDelete([...selectedIds]);
      return;
    }
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === 'edit' && onEdit) onEdit(id, btn);
    if (action === 'duplicate' && onDuplicate) onDuplicate(id, btn);
    if (action === 'delete' && onDelete) onDelete(id, btn);
  };
}
