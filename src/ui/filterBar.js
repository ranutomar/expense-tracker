import { escapeHtml } from '../format.js';

export function renderFilterBar(container, { filters, onChange }) {
  if (!container) return;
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
          </div>
        </form>
      </search>
    </div>
  `;

  const queryInput = container.querySelector('#filter-query');
  let timer = null;
  queryInput?.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      onChange({ ...filters, query: queryInput.value });
    }, 150);
  });

  container.querySelector('#filter-form')?.addEventListener('submit', (e) => e.preventDefault());
}
