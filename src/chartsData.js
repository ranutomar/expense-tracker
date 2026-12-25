import { getMonthKey, getPreviousMonthKey } from './analytics.js';

export function getCategoryBreakdown(expenses, categories) {
  const catMap = new Map(categories.map((c) => [c.id, c]));
  const totals = new Map();
  let grandTotal = 0;

  for (const exp of expenses) {
    totals.set(exp.category, (totals.get(exp.category) || 0) + exp.amount);
    grandTotal += exp.amount;
  }

  return [...totals.entries()]
    .map(([id, amount]) => {
      const cat = catMap.get(id) || { id, name: id, color: '#64748b', icon: '📦' };
      return {
        id,
        name: cat.name,
        color: cat.color,
        icon: cat.icon,
        amount,
        pct: grandTotal > 0 ? (amount / grandTotal) * 100 : 0,
      };
    })
    .sort((a, b) => b.amount - a.amount);
}

export function getDailySeries(expenses, monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const buckets = Array.from({ length: daysInMonth }, (_, i) => ({
    day: i + 1,
    date: `${monthKey}-${String(i + 1).padStart(2, '0')}`,
    amount: 0,
  }));

  for (const exp of expenses) {
    if (getMonthKey(exp.date) !== monthKey) continue;
    const day = Number(exp.date.slice(8, 10));
    if (day >= 1 && day <= daysInMonth) buckets[day - 1].amount += exp.amount;
  }
  return buckets;
}

export function getMonthlyTrendSeries(expenses, endMonthKey, count = 6) {
  const months = [];
  let cursor = endMonthKey;
  for (let i = 0; i < count; i += 1) {
    months.unshift(cursor);
    cursor = getPreviousMonthKey(cursor);
  }
  const totals = new Map();
  for (const exp of expenses) {
    const mk = getMonthKey(exp.date);
    totals.set(mk, (totals.get(mk) || 0) + exp.amount);
  }
  return months.map((mk) => ({ monthKey: mk, amount: totals.get(mk) || 0 }));
}

export function getPaymentBreakdown(expenses, paymentMethods) {
  const payMap = new Map(paymentMethods.map((m) => [m.id, m.label]));
  const totals = new Map();
  let grandTotal = 0;
  for (const exp of expenses) {
    const id = exp.paymentMethod || 'card';
    totals.set(id, (totals.get(id) || 0) + exp.amount);
    grandTotal += exp.amount;
  }
  return [...totals.entries()]
    .map(([id, amount]) => ({
      id,
      label: payMap.get(id) || id,
      amount,
      pct: grandTotal > 0 ? (amount / grandTotal) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}
