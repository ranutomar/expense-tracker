import { getTodayISO } from './expense.js';

export function getMonthKey(isoDate) {
  return typeof isoDate === 'string' && isoDate.length >= 7 ? isoDate.slice(0, 7) : '';
}

export function getPreviousMonthKey(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 2, 1));
  return dt.toISOString().slice(0, 7);
}

export function getNextMonthKey(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m, 1));
  return dt.toISOString().slice(0, 7);
}

export function computeMonthlySummary(expenses, { monthKey = getTodayISO().slice(0, 7), monthlyBudget = 0, now = new Date() } = {}) {
  const monthExpenses = expenses.filter((e) => getMonthKey(e.date) === monthKey);
  const prevKey = getPreviousMonthKey(monthKey);
  const prevMonthExpenses = expenses.filter((e) => getMonthKey(e.date) === prevKey);

  const totalSpent = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const prevTotal = prevMonthExpenses.reduce((sum, e) => sum + e.amount, 0);

  const byCategory = new Map();
  let largestExpense = null;
  let weekendTotal = 0;
  for (const exp of monthExpenses) {
    byCategory.set(exp.category, (byCategory.get(exp.category) || 0) + exp.amount);
    if (!largestExpense || exp.amount > largestExpense.amount) largestExpense = exp;
    const [y, m, d] = exp.date.split('-').map(Number);
    const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    if (day === 0 || day === 6) weekendTotal += exp.amount;
  }
  let topCategory = null;
  for (const [category, amount] of byCategory.entries()) {
    if (!topCategory || amount > topCategory.amount) {
      topCategory = { category, amount };
    }
  }

  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const elapsedDays = monthKey === getTodayISO(now).slice(0, 7) ? Math.max(1, now.getDate()) : daysInMonth;
  const dailyAverage = totalSpent / elapsedDays;
  const projectedTotal = dailyAverage * daysInMonth;

  const budget = Number(monthlyBudget) > 0 ? Number(monthlyBudget) : 0;
  const remaining = budget > 0 ? budget - totalSpent : null;
  const budgetPct = budget > 0 ? (totalSpent / budget) * 100 : 0;
  const momDeltaPct = prevTotal > 0 ? ((totalSpent - prevTotal) / prevTotal) * 100 : null;

  return {
    monthKey,
    count: monthExpenses.length,
    totalSpent,
    prevTotal,
    momDeltaPct,
    dailyAverage,
    projectedTotal,
    budget,
    remaining,
    budgetPct,
    topCategory,
    largestExpense,
    weekendTotal,
    byCategory,
  };
}
