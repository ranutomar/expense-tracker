import { escapeHtml } from '../format.js';
import { PAYMENT_METHODS } from '../expense.js';
import { countActiveFilters, createDefaultFilters, getDatePresetRange } from '../filters.js';

export function renderFilterBar(container, { filters, categories = [], onChange }) {
  if (!container) return;
  const catOptions = categories
    .map((c) => `<option value="${escapeHtml(c.id)}" ${filters.category === c.id ? 'selected' : ''}>${escapeHtml(c.icon)} ${escapeHtml(c.name)}</option>`)
    .join('');
  const payOptions = PAYMENT_METHODS
    .map((m) => `<option value="${m.id}" ${filters.paymentMethod === m.id ? 'selected' : ''}>${m.label}</option>`)
    .join('');

  const activeCount = countActiveFilters(filters);

  container.innerHTML = `
    <div class="card">
      <search>
        <form id="filter-form" class="filter-form" aria-label="Search and filter expenses">
          <div class="filter-row">
            <div class="field filter-search-field">
              <label for="filter-query">Search <span class="hint-inline">(Press / to focus)</span></label>
              <input id="filter-query" name="query" type="search" value="${escapeHtml(filters.query)}"
                placeholder="Search title, notes, or tags..." autocomplete="off">
            </div>

            <div class="field">
              <label for="filter-category">Category</label>
              <select id="filter-category" name="category">
                <option value="all">All categories</option>
                ${catOptions}
              </select>
            </div>

            <div class="field">
              <label for="filter-payment">Payment</label>
              <select id="filter-payment" name="paymentMethod">
                <option value="all">All methods</option>
                ${payOptions}
              </select>
            </div>

            <div class="field">
              <label for="filter-sort">Sort by</label>
              <select id="filter-sort" name="sortBy">
                <option value="date-desc" ${filters.sortBy === 'date-desc' ? 'selected' : ''}>Newest first</option>
                <option value="date-asc" ${filters.sortBy === 'date-asc' ? 'selected' : ''}>Oldest first</option>
                <option value="amount-desc" ${filters.sortBy === 'amount-desc' ? 'selected' : ''}>Highest amount</option>
                <option value="amount-asc" ${filters.sortBy === 'amount-asc' ? 'selected' : ''}>Lowest amount</option>
                <option value="title-asc" ${filters.sortBy === 'title-asc' ? 'selected' : ''}>Title (A–Z)</option>
              </select>
            </div>
          </div>

          <div class="filter-row">
            <div class="field">
              <label for="filter-from">From date</label>
              <input id="filter-from" name="dateFrom" type="date" value="${escapeHtml(filters.dateFrom)}">
            </div>
            <div class="field">
              <label for="filter-to">To date</label>
              <input id="filter-to" name="dateTo" type="date" value="${escapeHtml(filters.dateTo)}">
            </div>
            <div class="field">
              <label for="filter-min">Min amount</label>
              <input id="filter-min" name="minAmount" type="number" step="0.01" min="0" placeholder="0.00" value="${escapeHtml(filters.minAmount)}">
            </div>
            <div class="field">
              <label for="filter-max">Max amount</label>
              <input id="filter-max" name="maxAmount" type="number" step="0.01" min="0" placeholder="Any" value="${escapeHtml(filters.maxAmount)}">
            </div>
            <div class="field">
              <span class="filter-label">Quick dates</span>
              <div class="preset-chips" role="group" aria-label="Quick date presets">
                <button type="button" class="chip-btn" data-date-preset="this-month">This month</button>
                <button type="button" class="chip-btn" data-date-preset="last-7">Last 7d</button>
                <button type="button" class="chip-btn" data-date-preset="last-30">Last 30d</button>
                <button type="button" class="chip-btn" data-date-preset="all">All</button>
              </div>
            </div>
            <div class="field filter-clear-field">
              <button type="button" id="clear-filters-btn" class="btn btn-sm btn-ghost" ${activeCount === 0 ? 'disabled' : ''}>
                Clear filters${activeCount > 0 ? ` (${activeCount})` : ''}
              </button>
            </div>
          </div>
        </form>
      </search>
    </div>
  `;

  const form = container.querySelector('#filter-form');
  const queryInput = container.querySelector('#filter-query');
  let timer = null;
  queryInput?.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      onChange({ ...filters, query: queryInput.value });
    }, 150);
  });

  for (const id of ['filter-category', 'filter-payment', 'filter-sort', 'filter-from', 'filter-to', 'filter-min', 'filter-max']) {
    container.querySelector(`#${id}`)?.addEventListener('change', (e) => {
      onChange({ ...filters, [e.target.name]: e.target.value });
    });
  }

  container.querySelector('#clear-filters-btn')?.addEventListener('click', () => {
    const reset = createDefaultFilters();
    renderFilterBar(container, { filters: reset, categories, onChange });
    onChange(reset);
  });

  form?.addEventListener('click', (e) => {
    const presetBtn = e.target.closest('button[data-date-preset]');
    if (!presetBtn) return;
    const range = getDatePresetRange(presetBtn.dataset.datePreset);
    const next = { ...filters, ...range };
    form.elements.dateFrom.value = next.dateFrom;
    form.elements.dateTo.value = next.dateTo;
    onChange(next);
  });

  form?.addEventListener('submit', (e) => e.preventDefault());
}
