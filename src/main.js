export const APP_INFO = {
  name: 'Expense Tracker',
  version: '1.0.0',
};

export function initApp(doc = globalThis.document) {
  if (!doc) return false;
  return Boolean(doc.getElementById('main-content'));
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    initApp(document);
  });
}
