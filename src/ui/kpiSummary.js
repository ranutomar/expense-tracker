import { escapeHtml, formatCurrency, formatMonthLabel } from '../format.js';

export function renderKpiSummary(container, { summary, categories, settings }) {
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

  container.innerHTML = `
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
  `;
}
