import { getCategoryBreakdown } from '../chartsData.js';
import { escapeHtml, formatCurrency } from '../format.js';

export function buildCategoryDonutSvg(breakdown) {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  const segments = breakdown
    .map((item) => {
      const dash = (item.pct / 100) * circumference;
      const seg = `<circle class="donut-seg" data-cat-id="${escapeHtml(item.id)}" cx="75" cy="75" r="${radius}"
        fill="none" stroke="${escapeHtml(item.color)}" stroke-width="22"
        stroke-dasharray="${dash.toFixed(2)} ${circumference.toFixed(2)}"
        stroke-dashoffset="${(-offset).toFixed(2)}"
        transform="rotate(-90 75 75)">
        <title>${escapeHtml(item.name)}: ${item.pct.toFixed(1)}%</title>
      </circle>`;
      offset += dash;
      return seg;
    })
    .join('');

  return `<svg viewBox="0 0 150 150" class="donut-svg" role="img" aria-label="Spending by category chart">${segments}</svg>`;
}

export function renderCharts(container, { expenses, categories, monthKey, settings, onCategoryClick }) {
  if (!container) return;
  if (!expenses.length) {
    container.innerHTML = `
      <div class="card">
        <h2 class="section-title">Charts & Breakdown</h2>
        <p class="empty-state">Add expenses to view category and spending charts.</p>
      </div>
    `;
    return;
  }

  const currency = settings?.currency || 'USD';
  const locale = settings?.locale || 'en-US';
  const breakdown = getCategoryBreakdown(expenses, categories);

  const legendHtml = breakdown
    .map((item) => `
      <button type="button" class="legend-item" data-cat-filter="${escapeHtml(item.id)}">
        <span class="legend-swatch" style="background: ${escapeHtml(item.color)}"></span>
        <span class="legend-name">${escapeHtml(item.icon)} ${escapeHtml(item.name)}</span>
        <span class="legend-val">${escapeHtml(formatCurrency(item.amount, { currency, locale }))} (${item.pct.toFixed(0)}%)</span>
      </button>
    `)
    .join('');

  container.innerHTML = `
    <div class="charts-grid">
      <section class="card chart-card" aria-label="Category breakdown">
        <h2 class="section-title">By Category</h2>
        <div class="donut-wrap">
          ${buildCategoryDonutSvg(breakdown)}
          <div class="chart-legend">${legendHtml}</div>
        </div>
      </section>
      <section class="card chart-card" aria-label="Daily spending">
        <h2 class="section-title">Daily Spending</h2>
        <div id="chart-daily-body"></div>
      </section>
    </div>
  `;

  container.onclick = (e) => {
    const target = e.target.closest('[data-cat-filter], [data-cat-id]');
    if (!target || !onCategoryClick) return;
    onCategoryClick(target.dataset.catFilter || target.dataset.catId);
  };
}
