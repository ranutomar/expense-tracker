import { escapeHtml, formatCurrency, formatMonthLabel } from '../format.js';

export function renderKpiSummary(container, { summary, categories, settings, onBudgetSave, onMonthShift }) {
  if (!container) return;
  const currency = settings?.currency || 'USD';
  const locale = settings?.locale || 'en-US';
  const catMap = new Map(categories.map((c) => [c.id, c]));
  const topCat = summary.topCategory
    ? catMap.get(summary.topCategory.category) || { name: summary.topCategory.category, icon: '📦' }
    : null;

  const remainingText = summary.remaining === null
    ? 'No budget set'
    : formatCurrency(summary.remaining, { currency, locale });
  const remainingClass = summary.remaining !== null && summary.remaining < 0 ? 'kpi-danger' : '';
  const deltaBadge = summary.momDeltaPct === null
    ? ''
    : `<span class="delta-badge ${summary.momDeltaPct > 0 ? 'delta-up' : 'delta-down'}">${summary.momDeltaPct > 0 ? '+' : ''}${summary.momDeltaPct.toFixed(0)}% vs last mo</span>`;

  const pct = Math.min(100, Math.round(summary.budgetPct));
  const statusClass = summary.budgetPct >= 100 ? 'budget-over' : summary.budgetPct >= 80 ? 'budget-warn' : 'budget-ok';
  const alertHtml = summary.budget > 0 && summary.budgetPct >= 100
    ? `<div class="budget-alert budget-alert-over" role="status">Budget exceeded by ${escapeHtml(formatCurrency(Math.abs(summary.remaining), { currency, locale }))}.</div>`
    : summary.budget > 0 && summary.budgetPct >= 80
      ? `<div class="budget-alert budget-alert-warn" role="status">Approaching monthly limit (${summary.budgetPct.toFixed(0)}% used).</div>`
      : '';
  const catBudgets = Object.entries(settings?.categoryBudgets || {}).filter(([, cap]) => Number(cap) > 0);
  const catBudgetsHtml = catBudgets.length
    ? `<div class="cat-budget-strip">${catBudgets.map(([catId, cap]) => {
        const cat = catMap.get(catId) || { name: catId, icon: '📦' };
        const spent = summary.byCategory.get(catId) || 0;
        const over = spent > cap;
        return `<span class="badge ${over ? 'badge-over' : ''}">${escapeHtml(cat.icon)} ${escapeHtml(cat.name)}: ${escapeHtml(formatCurrency(spent, { currency, locale }))} / ${escapeHtml(formatCurrency(cap, { currency, locale }))}</span>`;
      }).join('')}</div>`
    : '';

  container.innerHTML = `
    <div class="month-nav">
      <button type="button" class="btn btn-sm btn-ghost" data-month-shift="-1" aria-label="Previous month">◀ Prev</button>
      <strong class="month-nav-label">${escapeHtml(formatMonthLabel(summary.monthKey, { locale }))}</strong>
      <button type="button" class="btn btn-sm btn-ghost" data-month-shift="1" aria-label="Next month">Next ▶</button>
    </div>
    <div class="kpi-grid">
      <article class="card kpi-card">
        <span class="kpi-label">${escapeHtml(formatMonthLabel(summary.monthKey, { locale }))}</span>
        <strong class="kpi-value">${escapeHtml(formatCurrency(summary.totalSpent, { currency, locale }))}</strong>
        <span class="kpi-sub">${summary.count} expense${summary.count === 1 ? '' : 's'} ${deltaBadge}</span>
      </article>

      <article class="card kpi-card">
        <span class="kpi-label">Remaining Budget</span>
        <strong class="kpi-value ${remainingClass}">${escapeHtml(remainingText)}</strong>
        <span class="kpi-sub">${summary.budget > 0 ? `of ${escapeHtml(formatCurrency(summary.budget, { currency, locale }))}` : 'Set a monthly target'}</span>
      </article>

      <article class="card kpi-card">
        <span class="kpi-label">Daily Average</span>
        <strong class="kpi-value">${escapeHtml(formatCurrency(summary.dailyAverage, { currency, locale }))}</strong>
        <span class="kpi-sub">Projected: ${escapeHtml(formatCurrency(summary.projectedTotal, { currency, locale }))}</span>
      </article>

      <article class="card kpi-card">
        <span class="kpi-label">Top Category</span>
        <strong class="kpi-value">${topCat ? `${escapeHtml(topCat.icon)} ${escapeHtml(topCat.name)}` : '—'}</strong>
        <span class="kpi-sub">${summary.topCategory ? escapeHtml(formatCurrency(summary.topCategory.amount, { currency, locale })) : 'No data yet'}</span>
      </article>
    </div>

    <div class="card budget-bar-card">
      <form id="budget-form" class="budget-form">
        <label for="monthly-budget-input" class="budget-label">Monthly Budget</label>
        <input id="monthly-budget-input" name="budget" type="number" step="1" min="0" value="${summary.budget || ''}" placeholder="e.g. 2000">
        <button type="submit" class="btn btn-sm btn-primary">Save</button>
      </form>
      ${summary.budget > 0 ? `
        <div class="budget-progress-wrap">
          <div class="budget-progress-meta">
            <span>${summary.budgetPct.toFixed(1)}% used</span>
            <span>${summary.budgetPct >= 100 ? 'Over budget!' : `${pct}%`}</span>
          </div>
          <progress class="budget-progress ${statusClass}" max="100" value="${pct}"></progress>
        </div>
      ` : ''}
      ${alertHtml}
      ${summary.largestExpense ? `
        <p class="insight-line">
          Largest: <strong>${escapeHtml(summary.largestExpense.title)}</strong> (${escapeHtml(formatCurrency(summary.largestExpense.amount, { currency, locale }))})
          • Weekend spend: <strong>${escapeHtml(formatCurrency(summary.weekendTotal, { currency, locale }))}</strong>
        </p>
      ` : ''}
      ${catBudgetsHtml}
    </div>
  `;

  container.querySelector('#budget-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = container.querySelector('#monthly-budget-input')?.value;
    if (onBudgetSave) onBudgetSave(val);
  });

  container.querySelectorAll('button[data-month-shift]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (onMonthShift) onMonthShift(Number(btn.dataset.monthShift));
    });
  });
}
