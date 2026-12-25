import { getTodayISO } from './expense.js';

export function getDatePresetRange(preset, now = new Date()) {
  const today = getTodayISO(now);
  if (preset === 'this-month') {
    return { dateFrom: `${today.slice(0, 7)}-01`, dateTo: today };
  }
  if (preset === 'last-7') {
    const dt = new Date(now);
    dt.setDate(dt.getDate() - 6);
    return { dateFrom: getTodayISO(dt), dateTo: today };
  }
  if (preset === 'last-30') {
    const dt = new Date(now);
    dt.setDate(dt.getDate() - 29);
    return { dateFrom: getTodayISO(dt), dateTo: today };
  }
  return { dateFrom: '', dateTo: '' };
}

export function createDefaultFilters() {
  return {
    query: '',
    category: 'all',
    paymentMethod: 'all',
    dateFrom: '',
    dateTo: '',
    minAmount: '',
    maxAmount: '',
    tag: '',
    sortBy: 'date-desc',
  };
}

export function countActiveFilters(filters) {
  let count = 0;
  if (filters.query?.trim()) count += 1;
  if (filters.category && filters.category !== 'all') count += 1;
  if (filters.paymentMethod && filters.paymentMethod !== 'all') count += 1;
  if (filters.dateFrom) count += 1;
  if (filters.dateTo) count += 1;
  if (filters.minAmount !== '' && filters.minAmount != null) count += 1;
  if (filters.maxAmount !== '' && filters.maxAmount != null) count += 1;
  if (filters.tag?.trim()) count += 1;
  return count;
}

export function filterAndSortExpenses(expenses, filters = createDefaultFilters()) {
  const q = String(filters.query ?? '').trim().toLowerCase();
  const tagFilter = String(filters.tag ?? '').trim().replace(/^#/, '').toLowerCase();
  const minAmt = filters.minAmount !== '' && filters.minAmount != null ? Number(filters.minAmount) : null;
  const maxAmt = filters.maxAmount !== '' && filters.maxAmount != null ? Number(filters.maxAmount) : null;

  const filtered = expenses.filter((exp) => {
    if (filters.category && filters.category !== 'all' && exp.category !== filters.category) return false;
    if (filters.paymentMethod && filters.paymentMethod !== 'all' && (exp.paymentMethod || 'card') !== filters.paymentMethod) return false;
    if (filters.dateFrom && exp.date < filters.dateFrom) return false;
    if (filters.dateTo && exp.date > filters.dateTo) return false;
    if (minAmt !== null && Number.isFinite(minAmt) && exp.amount < minAmt) return false;
    if (maxAmt !== null && Number.isFinite(maxAmt) && exp.amount > maxAmt) return false;
    if (tagFilter && !(Array.isArray(exp.tags) && exp.tags.includes(tagFilter))) return false;
    if (q) {
      const haystack = `${exp.title} ${exp.notes || ''} ${(exp.tags || []).join(' ')}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sortBy = filters.sortBy || 'date-desc';
  return [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'date-asc':
        return a.date.localeCompare(b.date) || a.title.localeCompare(b.title);
      case 'amount-desc':
        return b.amount - a.amount || b.date.localeCompare(a.date);
      case 'amount-asc':
        return a.amount - b.amount || b.date.localeCompare(a.date);
      case 'title-asc':
        return a.title.localeCompare(b.title);
      case 'date-desc':
      default:
        return b.date.localeCompare(a.date) || (b.createdAt || '').localeCompare(a.createdAt || '');
    }
  });
}
