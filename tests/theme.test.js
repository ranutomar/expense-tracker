import test from 'node:test';
import assert from 'node:assert/strict';
import { applyThemePreference, getStoredTheme, THEME_STORAGE_KEY, toggleTheme } from '../src/theme.js';
import { createMemoryStorage } from '../src/storage.js';

test('theme module toggles against system preference and removes override on revert', () => {
  const mem = createMemoryStorage();
  const meta = { content: 'light dark' };
  const doc = { querySelector: () => meta };
  const winLight = { matchMedia: () => ({ matches: false }) };

  assert.equal(getStoredTheme(mem), 'system');
  assert.equal(toggleTheme(doc, mem, winLight), 'dark');
  assert.equal(mem.getItem(THEME_STORAGE_KEY), 'dark');
  assert.equal(meta.content, 'dark');

  assert.equal(toggleTheme(doc, mem, winLight), 'system');
  assert.equal(mem.getItem(THEME_STORAGE_KEY), null);
  assert.equal(meta.content, 'light dark');

  applyThemePreference('light', doc, mem);
  assert.equal(meta.content, 'light');
});
