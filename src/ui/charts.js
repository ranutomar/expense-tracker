export function renderCharts(container, { expenses, categories, monthKey, settings }) {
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

  container.innerHTML = `
    <div class="charts-grid">
      <section class="card chart-card" aria-label="Category breakdown">
        <h2 class="section-title">By Category</h2>
        <div id="chart-category-body"></div>
      </section>
      <section class="card chart-card" aria-label="Daily spending">
        <h2 class="section-title">Daily Spending</h2>
        <div id="chart-daily-body"></div>
      </section>
    </div>
  `;
}
