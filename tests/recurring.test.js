import test from 'node:test';
import assert from 'node:assert/strict';
import { materializeRecurringExpenses } from '../src/recurring.js';

test('materializeRecurringExpenses generates due weekly occurrences without duplicates', () => {
  let i = 0;
  const base = [{ id: 's1', title: 'Gym', amount: 20, date: '2026-04-01', category: 'health', recurring: 'weekly' }];
  const generated = materializeRecurringExpenses(base, { today: '2026-04-16', idGenerator: () => `g-${++i}` });
  assert.deepEqual(generated.map((e) => e.date), ['2026-04-08', '2026-04-15']);
  const secondPass = materializeRecurringExpenses([...base, ...generated], { today: '2026-04-16', idGenerator: () => `g-${++i}` });
  assert.equal(secondPass.length, 0);
});
