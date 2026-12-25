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

function splitCsvLines(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  const clean = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && clean[i + 1] === '\n') i += 1;
      row.push(cell);
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((v) => v !== '')) rows.push(row);
  return rows;
}

export function parseCsvExpenses(rawCsv, categories = []) {
  const rows = splitCsvLines(rawCsv);
  if (rows.length < 2) return [];
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const catByName = new Map(categories.map((c) => [c.name.toLowerCase(), c.id]));
  const imported = [];

  for (let i = 1; i < rows.length; i += 1) {
    const rec = {};
    header.forEach((col, idx) => { rec[col] = rows[i][idx] ?? ''; });
    const rawCat = String(rec.category || 'other').trim();
    const categoryId = catByName.get(rawCat.toLowerCase()) || rawCat.toLowerCase() || 'other';
    try {
      imported.push(createExpense({
        title: rec.title,
        amount: rec.amount,
        date: rec.date,
        category: categoryId,
        paymentMethod: rec.paymentmethod || 'card',
        tags: rec.tags ? rec.tags.split(';') : [],
        notes: rec.notes || '',
        recurring: rec.recurring || 'none',
      }));
    } catch {
      // Skip malformed rows
    }
  }
  return imported;
}
