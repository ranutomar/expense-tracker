# Expense Tracker

A personal expense tracker built with vanilla **HTML**, **CSS**, and **JavaScript** (ES modules, zero runtime dependencies).

## Features

- **Expense CRUD**: Add, edit (accessible `<dialog>`), duplicate, delete (with confirmation), bulk delete, and undo delete via toast notifications.
- **Rich Metadata**: Categories (9 built-in + custom categories with emoji & color), payment methods (`Card`, `Cash`, `Bank / UPI`, `Other`), normalized `#tags`, optional notes, and recurring cadences (`Weekly`, `Monthly` auto-materialized on load).
- **Search, Filters & Sorting**: Live debounced search, category & payment filters, date range + quick presets (`This month`, `Last 7d`, `Last 30d`), min/max amount range, clickable tag chips, sortable table headers (`aria-sort`), and saved filter views.
- **Monthly Budget & Insights**: Monthly KPI summary (`This Month`, `Remaining Budget`, `Daily Average`, `Top Category`), month-over-month delta badge, month switcher, budget progress bar with 80%/100% alerts, per-category monthly caps, and largest/weekend spend insights.
- **SVG Charts**: Interactive category donut chart (clickable slices/legend), daily spending bar chart, 6-month trend chart, and payment method breakdown.
- **Export & Import**: RFC-4180 CSV export (all or filtered), JSON backup export/restore, CSV import, and one-click demo sample data.
- **Dark Mode & Accessibility**: FOUC-free `color-scheme` (`light dark` + manual override), cross-tab sync, skip link, keyboard shortcuts (`/` search, `n` new expense, `?` help, `Esc` close dialog), responsive mobile cards, and print stylesheet.

## Running Locally

Serve the folder with any static HTTP server (required for ES modules):

```sh
npx serve .
# or
python -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## Running Tests

```sh
npm test
```

## Project Structure

- `index.html` — Semantic app shell and FOUC-free theme script
- `styles.css` — `light-dark()` tokens, responsive table/cards, dialogs, charts, print styles
- `src/` — Modular state (`store.js`, `storage.js`), domain logic (`expense.js`, `filters.js`, `analytics.js`, `chartsData.js`, `exportImport.js`, `recurring.js`, `theme.js`), and UI components (`src/ui/*`)
- `tests/` — Node.js built-in test runner (`node --test`) unit tests
