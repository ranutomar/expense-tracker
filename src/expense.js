export const PAYMENT_METHODS = [
  { id: 'card', label: 'Card' },
  { id: 'cash', label: 'Cash' },
  { id: 'bank', label: 'Bank / UPI' },
  { id: 'other', label: 'Other' },
];

export const RECURRING_CADENCES = [
  { id: 'none', label: 'One-time' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
];

export function parseTags(raw) {
  if (Array.isArray(raw)) {
    return [...new Set(raw.map((t) => String(t).trim().replace(/^#/, '').toLowerCase()).filter(Boolean))].slice(0, 8);
  }
  return [
    ...new Set(
      String(raw ?? '')
        .split(/[,\s]+/)
        .map((t) => t.trim().replace(/^#/, '').toLowerCase())
        .filter(Boolean)
    ),
  ].slice(0, 8);
}

export function getTodayISO(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidISODate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [y, m, d] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function validateExpenseInput(input = {}) {
  const errors = {};
  const title = String(input.title ?? '').trim();
  const rawAmount = input.amount;
  const amount = typeof rawAmount === 'number' ? rawAmount : Number(String(rawAmount ?? '').trim());
  const date = String(input.date ?? '').trim();
  const category = String(input.category ?? '').trim();
  const notes = String(input.notes ?? '').trim();
  const paymentMethodRaw = String(input.paymentMethod ?? 'card').trim();
  const paymentMethod = PAYMENT_METHODS.some((m) => m.id === paymentMethodRaw) ? paymentMethodRaw : 'card';
  const tags = parseTags(input.tags);
  const recRaw = String(input.recurring ?? 'none').trim();
  const recurring = RECURRING_CADENCES.some((r) => r.id === recRaw) ? recRaw : 'none';

  if (!title) {
    errors.title = 'Title is required.';
  } else if (title.length > 120) {
    errors.title = 'Title must be 120 characters or fewer.';
  }

  if (notes.length > 300) {
    errors.notes = 'Notes must be 300 characters or fewer.';
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    errors.amount = 'Amount must be greater than 0.';
  } else if (amount > 100000000) {
    errors.amount = 'Amount is too large.';
  }

  if (!isValidISODate(date)) {
    errors.date = 'Enter a valid date (YYYY-MM-DD).';
  }

  if (!category) {
    errors.category = 'Category is required.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    normalized: {
      title,
      amount: Number.isFinite(amount) ? Math.round(amount * 100) / 100 : 0,
      date,
      category,
      notes,
      paymentMethod,
      tags,
      recurring,
    },
  };
}

export function createExpense(input, { idGenerator = () => crypto.randomUUID(), now = new Date() } = {}) {
  const result = validateExpenseInput(input);
  if (!result.valid) {
    const err = new Error('Invalid expense input');
    err.validationErrors = result.errors;
    throw err;
  }
  const timestamp = now.toISOString();
  return {
    id: idGenerator(),
    ...result.normalized,
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function updateExpense(existing, patch, { now = new Date() } = {}) {
  const merged = { ...existing, ...patch };
  const result = validateExpenseInput(merged);
  if (!result.valid) {
    const err = new Error('Invalid expense update');
    err.validationErrors = result.errors;
    throw err;
  }
  return {
    ...existing,
    ...result.normalized,
    updatedAt: now.toISOString(),
  };
}
