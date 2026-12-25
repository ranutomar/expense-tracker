import { attachLightDismissFallback } from './editDialog.js';
import { CURRENCIES } from '../store.js';
import { applyThemePreference, getStoredTheme, getSystemDark } from '../theme.js';

export function createSettingsDialog(doc, { getSettings, onCurrencyChange, onClearAll, onThemeChange }) {
  const dialog = doc.createElement('dialog');
  dialog.id = 'settings-dialog';
  dialog.className = 'modal-dialog';
  dialog.setAttribute('aria-labelledby', 'settings-dialog-title');
  dialog.setAttribute('closedby', 'any');
  dialog.innerHTML = `
    <div class="dialog-header">
      <h1 id="settings-dialog-title" class="dialog-title">Settings</h1>
      <button type="button" class="btn btn-sm btn-ghost" data-close aria-label="Close settings">✕</button>
    </div>
    <div class="data-tools-grid">
      <div class="field">
        <label for="settings-theme">Theme</label>
        <select id="settings-theme" name="theme">
          <option value="system">System (${getSystemDark() ? 'Currently dark' : 'Currently light'})</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </div>
      <div class="field">
        <label for="settings-currency">Currency</label>
        <select id="settings-currency" name="currency">
          ${CURRENCIES.map((c) => `<option value="${c.code}">${c.label}</option>`).join('')}
        </select>
      </div>
      <div class="data-tool-group">
        <h2>Danger Zone</h2>
        <button type="button" id="clear-all-data-btn" class="btn btn-sm btn-danger">Clear All Data</button>
      </div>
    </div>
  `;
  doc.body.appendChild(dialog);
  attachLightDismissFallback(dialog);

  const currencySelect = dialog.querySelector('#settings-currency');
  const themeSelect = dialog.querySelector('#settings-theme');
  dialog.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dialog.close()));

  themeSelect?.addEventListener('change', () => {
    applyThemePreference(themeSelect.value, doc);
    onThemeChange?.(themeSelect.value);
  });

  currencySelect?.addEventListener('change', () => {
    onCurrencyChange?.(currencySelect.value);
  });

  dialog.querySelector('#clear-all-data-btn')?.addEventListener('click', async () => {
    const ok = await onClearAll?.();
    if (ok) dialog.close();
  });

  return {
    open() {
      currencySelect.value = getSettings().currency || 'USD';
      themeSelect.value = getStoredTheme();
      dialog.showModal();
    },
  };
}
