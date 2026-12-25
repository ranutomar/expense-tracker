import { getCategoryBreakdown, getDailySeries, getMonthlyTrendSeries, getPaymentBreakdown } from '../chartsData.js';
import { PAYMENT_METHODS } from '../expense.js';
import { escapeHtml, formatCurrency } from '../format.js';

let activeChartTab = 'daily';

export function buildPaymentMixHtml(items, { currency = 'USD', locale = 'en-US' } = {}) {
  return `<div class="pay-mix-list">
    ${items.map((item) => `
      <div class="pay-mix-row">
        <div class="pay-mix-meta">
          <span>${escapeHtml(item.label)}</span>
          <span>${escapeHtml(formatCurrency(item.amount, { currency, locale }))} (${item.pct.toFixed(0)}%)</span>
        </div>
        <progress class="budget-progress" max="100" value="${Math.round(item.pct)}"></progress>
      </div>
    `).join('')}
  </div>`;
}

export function buildMonthlyTrendSvg(series, { currency = 'USD', locale = 'en-US' } = {}) {
  const maxVal = Math.max(1, ...series.map((d) => d.amount));
  const width = 320;
  const height = 130;
  const barW = width / Math.max(1, series.length);

  const bars = series
    .map((d, i) => {
      const h = (d.amount / maxVal) * (height - 26);
      const x = (i * barW + 8).toFixed(1);
      const y = (height - 18 - h).toFixed(1);
      const w = Math.max(8, barW - 16).toFixed(1);
      return `<g>
        <rect x="${x}" y="${y}" width="${w}" height="${h.toFixed(1)}" rx="4" class="bar-rect">
          <title>${escapeHtml(d.monthKey)}: ${escapeHtml(formatCurrency(d.amount, { currency, locale }))}</title>
        </rect>
        <text x="${(i * barW + barW / 2).toFixed(1)}" y="${height - 4}" text-anchor="middle" class="bar-axis-label">${escapeHtml(d.monthKey.slice(5))}</text>
      </g>`;
    })
    .join('');

  return `<svg viewBox="0 0 ${width} ${height}" class="bar-svg" role="img" aria-label="6-month spending trend chart">${bars}</svg>`;
}

export function buildDailyBarSvg(series, { currency = 'USD', locale = 'en-US' } = {}) {
  const maxVal = Math.max(1, ...series.map((d) => d.amount));
  const width = 320;
  const height = 130;
  const barW = width / series.length;

  const bars = series
    .map((d, i) => {
      const h = (d.amount / maxVal) * (height - 22);
      const x = (i * barW + 1).toFixed(1);
      const y = (height - 16 - h).toFixed(1);
      const w = Math.max(2, barW - 2).toFixed(1);
      return `<rect x="${x}" y="${y}" width="${w}" height="${h.toFixed(1)}" rx="2" class="bar-rect">
        <title>${escapeHtml(d.date)}: ${escapeHtml(formatCurrency(d.amount, { currency, locale }))}</title>
      </rect>`;
    })
    .join('');

  return `<svg viewBox="0 0 ${width} ${height}" class="bar-svg" role="img" aria-label="Daily spending bar chart">
    ${bars}
    <text x="2" y="${height - 2}" class="bar-axis-label">1</text>
    <text x="${width - 16}" y="${height - 2}" class="bar-axis-label">${series.length}</text>
  </svg>`;
}

export function buildCategoryDonutSvg(breakdown, totalLabel = '') {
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

  return `<svg viewBox="0 0 150 150" class="donut-svg" role="img" aria-label="Spending by category chart">
    ${segments}
    ${totalLabel ? `<text x="75" y="79" text-anchor="middle" class="donut-center-text">${escapeHtml(totalLabel)}</text>` : ''}
  </svg>`;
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
  const totalAmount = expenses.reduce((s, e) => s + e.amount, 0);
  const dailySeries = getDailySeries(expenses, monthKey);
  const trendSeries = getMonthlyTrendSeries(expenses, monthKey, 6);
  const paymentMix = getPaymentBreakdown(expenses, PAYMENT_METHODS);

  const rightBodyHtml = activeChartTab === 'trend'
    ? buildMonthlyTrendSvg(trendSeries, { currency, locale })
    : activeChartTab === 'payment'
      ? buildPaymentMixHtml(paymentMix, { currency, locale })
      : buildDailyBarSvg(dailySeries, { currency, locale });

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
          ${buildCategoryDonutSvg(breakdown, formatCurrency(totalAmount, { currency, locale }))}
          <div class="chart-legend">${legendHtml}</div>
        </div>
      </section>
      <section class="card chart-card" aria-label="Spending trends">
        <div class="list-header">
          <h2 class="section-title">Spending Trends</h2>
          <div class="preset-chips" role="tablist" aria-label="Chart view">
            <button type="button" role="tab" aria-selected="${activeChartTab === 'daily'}" class="chip-btn ${activeChartTab === 'daily' ? 'chip-active' : ''}" data-chart-tab="daily">Daily</button>
            <button type="button" role="tab" aria-selected="${activeChartTab === 'trend'}" class="chip-btn ${activeChartTab === 'trend' ? 'chip-active' : ''}" data-chart-tab="trend">6-Mo</button>
            <button type="button" role="tab" aria-selected="${activeChartTab === 'payment'}" class="chip-btn ${activeChartTab === 'payment' ? 'chip-active' : ''}" data-chart-tab="payment">Payment</button>
          </div>
        </div>
        <div id="chart-daily-body">${rightBodyHtml}</div>
      </section>
    </div>
  `;

  container.onclick = (e) => {
    const tabBtn = e.target.closest('button[data-chart-tab]');
    if (tabBtn) {
      activeChartTab = tabBtn.dataset.chartTab;
      renderCharts(container, { expenses, categories, monthKey, settings, onCategoryClick });
      return;
    }
    const target = e.target.closest('[data-cat-filter], [data-cat-id]');
    if (!target || !onCategoryClick) return;
    onCategoryClick(target.dataset.catFilter || target.dataset.catId);
  };
}
