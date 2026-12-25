export const THEME_STORAGE_KEY = 'color-scheme';

export function getStoredTheme(storage = globalThis.localStorage) {
  try {
    const val = storage?.getItem(THEME_STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : 'system';
  } catch {
    return 'system';
  }
}

export function getSystemDark(win = globalThis) {
  try {
    return Boolean(win.matchMedia?.('(prefers-color-scheme: dark)').matches);
  } catch {
    return false;
  }
}

export function applyThemePreference(pref, doc = globalThis.document, storage = globalThis.localStorage) {
  const meta = doc?.querySelector?.('meta[name="color-scheme"]');
  if (pref === 'light' || pref === 'dark') {
    try { storage?.setItem(THEME_STORAGE_KEY, pref); } catch {}
    if (meta) meta.content = pref;
    return pref;
  }
  try { storage?.removeItem(THEME_STORAGE_KEY); } catch {}
  if (meta) meta.content = 'light dark';
  return 'system';
}

export function toggleTheme(doc = globalThis.document, storage = globalThis.localStorage, win = globalThis) {
  const stored = getStoredTheme(storage);
  const sysDark = getSystemDark(win);
  const renderedDark = stored === 'dark' || (stored === 'system' && sysDark);
  const target = renderedDark ? 'light' : 'dark';
  const matchesSystem = (target === 'dark' && sysDark) || (target === 'light' && !sysDark);
  return applyThemePreference(matchesSystem ? 'system' : target, doc, storage);
}
