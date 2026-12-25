import { escapeHtml } from '../format.js';
import { PAYMENT_METHODS } from '../expense.js';

export function renderFilterBar(container, { filters, categories = [], onChange }) {
  if (!container) return;
  const catOptions = categories
    .map((c) => `<option value="${escapeHtml(c.id)}" ${filters.category === c.id ? 'selected' : ''}>${escapeHtml(c.icon)} ${escapeHtml(c.name)}</option>`)
    .join('');
  const payOptions = PAYMENT_METHODS
    .map((m) => `<option value="${m.id}" ${filters.paymentMethod === m.id ? 'selected' : ''}>${m.label}</option>`)
    .join('');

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

  for (const id of ['filter-category', 'filter-payment', 'filter-sort']) {
    container.querySelector(`#${id}`)?.addEventListener('change', (e) => {
      onChange({ ...filters, [e.target.name]: e.target.value });
    });
  }

  form?.addEventListener('submit', (e) => e.preventDefault());
}
