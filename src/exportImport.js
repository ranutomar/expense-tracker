import { createExpense } from './expense.js';

function csvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function expensesToCsv(expenses, categories = []) {
  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const header = ['id', 'title', 'amount', 'date', 'category', 'paymentMethod', 'tags', 'notes', 'recurring'];
  const rows = expenses.map((e) => [
    e.id,
    e.title,
    e.amount.toFixed(2),
    e.date,
    catMap.get(e.category) || e.category,
    e.paymentMethod || 'card',
    Array.isArray(e.tags) ? e.tags.join(';') : '',
    e.notes || '',
    e.recurring || 'none',
  ]);
  return '\uFEFF' + [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');
}

export function exportJsonBackup(state) {
  return JSON.stringify({
    version: state.version || 1,
    exportedAt: new Date().toISOString(),
    expenses: state.expenses || [],
    categories: state.categories || [],
    settings: state.settings || {},
    savedPresets: state.savedPresets || [],
  }, null, 2);
}

export function parseBackupJson(rawText) {
  const parsed = JSON.parse(rawText);
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.expenses)) {
    throw new Error('Invalid backup format: missing expenses array.');
  }
  const validExpenses = [];
  for (const item of parsed.expenses) {
    try {
      const normalized = createExpense(item, { idGenerator: () => item.id || crypto.randomUUID() });
      validExpenses.push(normalized);
    } catch {
      // Skip invalid entries
    }
  }
  return {
    expenses: validExpenses,
    categories: Array.isArray(parsed.categories) ? parsed.categories : [],
    settings: parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : {},
    savedPresets: Array.isArray(parsed.savedPresets) ? parsed.savedPresets : [],
  };
}
