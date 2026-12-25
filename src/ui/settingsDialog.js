import { attachLightDismissFallback } from './editDialog.js';
import { CURRENCIES } from '../store.js';

export function createSettingsDialog(doc, { getSettings, onCurrencyChange, onClearAll }) {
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
  dialog.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dialog.close()));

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
      dialog.showModal();
    },
  };
}
