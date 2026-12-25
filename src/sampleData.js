import { getTodayISO } from './expense.js';

export function buildSampleExpenses(now = new Date()) {
  const month = getTodayISO(now).slice(0, 7);
  return [
    { title: 'Monthly Rent', amount: 1250, date: `${month}-01`, category: 'housing', paymentMethod: 'bank', tags: ['fixed'], notes: 'Apartment lease' },
    { title: 'Whole Foods Market', amount: 84.6, date: `${month}-03`, category: 'food', paymentMethod: 'card', tags: ['groceries'], notes: 'Weekly produce' },
    { title: 'City Metro Pass', amount: 45, date: `${month}-04`, category: 'transport', paymentMethod: 'card', tags: ['commute'], notes: '' },
    { title: 'Electric & Gas Bill', amount: 96.4, date: `${month}-06`, category: 'utilities', paymentMethod: 'bank', tags: ['bills'], notes: '' },
    { title: 'Specialty Coffee', amount: 6.25, date: `${month}-07`, category: 'food', paymentMethod: 'cash', tags: ['cafe'], notes: 'Oat cappuccino' },
    { title: 'Cinema Tickets', amount: 28, date: `${month}-09`, category: 'entertainment', paymentMethod: 'card', tags: ['weekend'], notes: '' },
    { title: 'Pharmacy Refill', amount: 22.5, date: `${month}-10`, category: 'health', paymentMethod: 'card', tags: ['wellness'], notes: '' },
    { title: 'TypeScript Handbook', amount: 34, date: `${month}-12`, category: 'education', paymentMethod: 'card', tags: ['books'], notes: '' },
  ];
}
