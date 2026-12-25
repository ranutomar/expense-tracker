import { getTodayISO } from './expense.js';

function addDaysISO(iso, days) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

function addMonthsISO(iso, months) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + months, 1));
  const lastDay = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 0)).getUTCDate();
  dt.setUTCDate(Math.min(d, lastDay));
  return dt.toISOString().slice(0, 10);
}

export function getNextOccurrenceDate(isoDate, recurring) {
  if (recurring === 'weekly') return addDaysISO(isoDate, 7);
  if (recurring === 'monthly') return addMonthsISO(isoDate, 1);
  return null;
}

export function materializeRecurringExpenses(expenses, { today = getTodayISO(), idGenerator = () => crypto.randomUUID() } = {}) {
  const existingKeys = new Set(expenses.map((e) => `${e.seriesId || e.id}:${e.date}`));
  const generated = [];

  for (const exp of expenses) {
    if (!exp.recurring || exp.recurring === 'none') continue;
    const seriesId = exp.seriesId || exp.id;
    let cursor = getNextOccurrenceDate(exp.date, exp.recurring);
    let safety = 0;
    while (cursor && cursor <= today && safety < 24) {
      safety += 1;
      const key = `${seriesId}:${cursor}`;
      if (!existingKeys.has(key)) {
        existingKeys.add(key);
        generated.push({
          ...exp,
          id: idGenerator(),
          seriesId,
          date: cursor,
          recurring: 'none',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        });
      }
      cursor = getNextOccurrenceDate(cursor, exp.recurring);
    }
  }
  return generated;
}
