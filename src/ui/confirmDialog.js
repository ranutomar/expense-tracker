import { attachLightDismissFallback } from './editDialog.js';

export function createConfirmDialog(doc) {
  const dialog = doc.createElement('dialog');
  dialog.id = 'confirm-dialog';
  dialog.className = 'modal-dialog';
  dialog.setAttribute('aria-labelledby', 'confirm-dialog-title');
  dialog.setAttribute('closedby', 'any');
  dialog.innerHTML = `
    <h1 id="confirm-dialog-title" class="dialog-title">Confirm action</h1>
    <p id="confirm-dialog-message" class="confirm-message"></p>
    <form method="dialog" class="dialog-actions">
      <button type="submit" value="cancel" class="btn btn-ghost" autofocus>Cancel</button>
      <button type="submit" value="confirm" id="confirm-action-btn" class="btn btn-danger">Delete</button>
    </form>
  `;
  doc.body.appendChild(dialog);
  attachLightDismissFallback(dialog);

  const titleEl = dialog.querySelector('#confirm-dialog-title');
  const msgEl = dialog.querySelector('#confirm-dialog-message');
  const confirmBtn = dialog.querySelector('#confirm-action-btn');

  return {
    ask({ title = 'Confirm deletion', message = 'Are you sure?', confirmLabel = 'Delete' } = {}) {
      titleEl.textContent = title;
      msgEl.textContent = message;
      confirmBtn.textContent = confirmLabel;
      return new Promise((resolve) => {
        const onClose = () => {
          const accepted = dialog.returnValue === 'confirm';
          dialog.returnValue = '';
          resolve(accepted);
        };
        dialog.addEventListener('close', onClose, { once: true });
        dialog.showModal();
      });
    },
  };
}
