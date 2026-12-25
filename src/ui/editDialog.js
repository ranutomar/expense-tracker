import { escapeHtml } from '../format.js';
import { PAYMENT_METHODS, validateExpenseInput } from '../expense.js';

export function attachLightDismissFallback(dialog) {
  if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
  const outside = (e) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (e) => {
    pressedOutside = outside(e);
  });
  dialog.addEventListener('pointerup', (e) => {
    if (pressedOutside && outside(e)) dialog.close();
  });
}

export function createEditDialog(doc, { onSave }) {
  const dialog = doc.createElement('dialog');
  dialog.id = 'edit-expense-dialog';
  dialog.className = 'modal-dialog';
  dialog.setAttribute('aria-labelledby', 'edit-dialog-title');
  dialog.setAttribute('closedby', 'any');
  dialog.innerHTML = `
    <div class="dialog-header">
      <h1 id="edit-dialog-title" class="dialog-title">Edit Expense</h1>
      <button type="button" class="btn btn-sm btn-ghost" data-close aria-label="Close edit dialog">✕</button>
    </div>
    <form id="edit-expense-form" class="dialog-form" novalidate>
      <input type="hidden" name="id">
      <div class="field">
        <label for="edit-title">Title <span aria-hidden="true">*</span></label>
        <input id="edit-title" name="title" type="text" maxlength="120" required autofocus aria-describedby="edit-title-err">
        <span id="edit-title-err" class="field-error" role="alert"></span>
      </div>
      <div class="field">
        <label for="edit-amount">Amount <span aria-hidden="true">*</span></label>
        <input id="edit-amount" name="amount" type="number" step="0.01" min="0.01" inputmode="decimal" required aria-describedby="edit-amount-err">
        <span id="edit-amount-err" class="field-error" role="alert"></span>
      </div>
      <div class="field">
        <label for="edit-date">Date <span aria-hidden="true">*</span></label>
        <input id="edit-date" name="date" type="date" required aria-describedby="edit-date-err">
        <span id="edit-date-err" class="field-error" role="alert"></span>
      </div>
      <div class="field">
        <label for="edit-category">Category <span aria-hidden="true">*</span></label>
        <select id="edit-category" name="category" required aria-describedby="edit-category-err"></select>
        <span id="edit-category-err" class="field-error" role="alert"></span>
      </div>
      <div class="field">
        <label for="edit-payment">Payment Method</label>
        <select id="edit-payment" name="paymentMethod">
          ${PAYMENT_METHODS.map((m) => `<option value="${m.id}">${m.label}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label for="edit-tags">Tags</label>
        <input id="edit-tags" name="tags" type="text" placeholder="e.g., work, travel">
      </div>
      <div class="field">
        <label for="edit-notes">Notes</label>
        <textarea id="edit-notes" name="notes" rows="2" maxlength="300"></textarea>
      </div>
      <div class="dialog-actions">
        <button type="button" class="btn btn-ghost" data-close>Cancel</button>
        <button type="submit" class="btn btn-primary">Save changes</button>
      </div>
    </form>
  `;
  doc.body.appendChild(dialog);
  attachLightDismissFallback(dialog);

  const form = dialog.querySelector('#edit-expense-form');
  const fields = ['title', 'amount', 'date', 'category'];

  function clearErrors() {
    for (const f of fields) {
      const errEl = form.querySelector(`#edit-${f}-err`);
      if (errEl) errEl.textContent = '';
      form.elements[f]?.removeAttribute('aria-invalid');
    }
  }

  dialog.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => dialog.close('cancel'));
  });

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
    clearErrors();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const id = String(fd.get('id') || '');
    const values = {
      title: fd.get('title'),
      amount: fd.get('amount'),
      date: fd.get('date'),
      category: fd.get('category'),
      paymentMethod: fd.get('paymentMethod'),
      tags: fd.get('tags'),
      notes: fd.get('notes'),
    };
    const res = validateExpenseInput(values);
    clearErrors();
    if (!res.valid) {
      for (const f of fields) {
        if (res.errors[f]) {
          form.querySelector(`#edit-${f}-err`).textContent = res.errors[f];
          form.elements[f]?.setAttribute('aria-invalid', 'true');
        }
      }
      const first = fields.find((f) => res.errors[f]);
      if (first) form.elements[first]?.focus();
      return;
    }
    onSave(id, values);
    dialog.close('save');
  });

  return {
    open(expense, categories) {
      const catSelect = form.elements.category;
      catSelect.innerHTML = categories
        .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.icon)} ${escapeHtml(c.name)}</option>`)
        .join('');
      form.elements.id.value = expense.id;
      form.elements.title.value = expense.title;
      form.elements.amount.value = String(expense.amount);
      form.elements.date.value = expense.date;
      form.elements.category.value = expense.category;
      form.elements.paymentMethod.value = expense.paymentMethod || 'card';
      form.elements.tags.value = Array.isArray(expense.tags) ? expense.tags.join(', ') : '';
      form.elements.notes.value = expense.notes || '';
      clearErrors();
      dialog.showModal();
    },
  };
}
