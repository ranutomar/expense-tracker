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
