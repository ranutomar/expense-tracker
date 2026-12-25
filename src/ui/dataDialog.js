import { attachLightDismissFallback } from './editDialog.js';
import { expensesToCsv, exportJsonBackup, parseBackupJson, parseCsvExpenses } from '../exportImport.js';

function downloadFile(doc, filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = doc.createElement('a');
  a.href = url;
  a.download = filename;
  doc.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function createDataDialog(doc, { getState, getCategories, getVisibleExpenses, onImportExpenses, onRestoreBackup, onLoadSample, onNotify }) {
  const dialog = doc.createElement('dialog');
  dialog.id = 'data-dialog';
  dialog.className = 'modal-dialog';
  dialog.setAttribute('aria-labelledby', 'data-dialog-title');
  dialog.setAttribute('closedby', 'any');
  dialog.innerHTML = `
    <div class="dialog-header">
      <h1 id="data-dialog-title" class="dialog-title">Export &amp; Import Data</h1>
      <button type="button" class="btn btn-sm btn-ghost" data-close aria-label="Close data tools">✕</button>
    </div>
    <div class="data-tools-grid">
      <div class="data-tool-group">
        <h2>Export</h2>
        <div class="row-actions">
          <button type="button" id="export-csv-all" class="btn btn-sm btn-primary">Export All CSV</button>
          <button type="button" id="export-csv-filtered" class="btn btn-sm btn-ghost">Export Filtered CSV</button>
          <button type="button" id="export-json-btn" class="btn btn-sm btn-ghost">Export JSON Backup</button>
        </div>
      </div>
      <div class="data-tool-group">
        <h2>Import</h2>
        <label for="import-file-input" class="hint-inline">Select a .csv or .json backup file</label>
        <input id="import-file-input" type="file" accept=".csv,.json,text/csv,application/json">
      </div>
      <div class="data-tool-group">
        <h2>Demo Data</h2>
        <button type="button" id="load-sample-btn" class="btn btn-sm btn-ghost">Load Sample Expenses</button>
      </div>
      <p id="data-dialog-err" class="field-error" role="alert"></p>
    </div>
  `;
  doc.body.appendChild(dialog);
  attachLightDismissFallback(dialog);

  const errEl = dialog.querySelector('#data-dialog-err');
  const fileInput = dialog.querySelector('#import-file-input');

  dialog.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dialog.close()));

  dialog.querySelector('#export-csv-all')?.addEventListener('click', () => {
    const csv = expensesToCsv(getState().expenses, getCategories());
    downloadFile(doc, 'expenses-all.csv', csv, 'text/csv;charset=utf-8');
    onNotify?.('Exported all expenses to CSV.');
  });

  dialog.querySelector('#export-csv-filtered')?.addEventListener('click', () => {
    const csv = expensesToCsv(getVisibleExpenses(), getCategories());
    downloadFile(doc, 'expenses-filtered.csv', csv, 'text/csv;charset=utf-8');
    onNotify?.('Exported filtered expenses to CSV.');
  });

  dialog.querySelector('#export-json-btn')?.addEventListener('click', () => {
    const json = exportJsonBackup(getState());
    downloadFile(doc, 'expense-tracker-backup.json', json, 'application/json');
    onNotify?.('Exported JSON backup.');
  });

  dialog.querySelector('#load-sample-btn')?.addEventListener('click', () => {
    onLoadSample?.();
    dialog.close();
  });

  fileInput?.addEventListener('change', async () => {
    errEl.textContent = '';
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      if (file.name.toLowerCase().endsWith('.json')) {
        const backup = parseBackupJson(text);
        onRestoreBackup(backup);
        onNotify?.(`Restored ${backup.expenses.length} expenses from JSON.`);
      } else {
        const imported = parseCsvExpenses(text, getCategories());
        if (!imported.length) throw new Error('No valid expense rows found in CSV.');
        onImportExpenses(imported);
        onNotify?.(`Imported ${imported.length} expenses from CSV.`);
      }
      fileInput.value = '';
      dialog.close();
    } catch (err) {
      errEl.textContent = err.message || 'Import failed.';
    }
  });

  return {
    open() {
      errEl.textContent = '';
      fileInput.value = '';
      dialog.showModal();
    },
  };
}
