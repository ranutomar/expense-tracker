import { getTodayISO, PAYMENT_METHODS, RECURRING_CADENCES, validateExpenseInput } from '../expense.js';

export function renderEntryForm(container, { categories, onSubmit }) {
  if (!container) return;

  const optionsHtml = categories
    .map((c) => `<option value="${c.id}">${c.icon} ${c.name}</option>`)
    .join('');
  const paymentHtml = PAYMENT_METHODS
    .map((m) => `<option value="${m.id}">${m.label}</option>`)
    .join('');

  container.innerHTML = `
    <div class="card">
      <h2 id="add-expense-heading" class="section-title">Add Expense</h2>
      <form id="expense-form" class="expense-form" aria-labelledby="add-expense-heading" novalidate>
        <div class="form-grid">
          <div class="field">
            <label for="exp-title">Title <span aria-hidden="true">*</span></label>
            <input id="exp-title" name="title" type="text" maxlength="120" required
              placeholder="e.g., Grocery run" aria-describedby="exp-title-err">
            <span id="exp-title-err" class="field-error" role="alert"></span>
          </div>

          <div class="field">
            <label for="exp-amount">Amount <span aria-hidden="true">*</span></label>
            <input id="exp-amount" name="amount" type="number" step="0.01" min="0.01"
              inputmode="decimal" required placeholder="0.00" aria-describedby="exp-amount-err">
            <div class="preset-chips" role="group" aria-label="Quick amount presets">
              <button type="button" class="chip-btn" data-preset-amount="5">+5</button>
              <button type="button" class="chip-btn" data-preset-amount="10">+10</button>
              <button type="button" class="chip-btn" data-preset-amount="25">+25</button>
              <button type="button" class="chip-btn" data-preset-amount="50">+50</button>
              <button type="button" class="chip-btn" data-preset-amount="100">+100</button>
            </div>
            <span id="exp-amount-err" class="field-error" role="alert"></span>
          </div>

          <div class="field">
            <label for="exp-date">Date <span aria-hidden="true">*</span></label>
            <input id="exp-date" name="date" type="date" required value="${getTodayISO()}"
              aria-describedby="exp-date-err">
            <span id="exp-date-err" class="field-error" role="alert"></span>
          </div>

          <div class="field">
            <label for="exp-category">Category <span aria-hidden="true">*</span></label>
            <select id="exp-category" name="category" required aria-describedby="exp-category-err">
              ${optionsHtml}
            </select>
            <span id="exp-category-err" class="field-error" role="alert"></span>
          </div>

          <div class="field">
            <label for="exp-payment">Payment Method</label>
            <select id="exp-payment" name="paymentMethod">
              ${paymentHtml}
            </select>
          </div>

          <div class="field">
            <label for="exp-tags">Tags <span class="hint-inline">(comma-separated)</span></label>
            <input id="exp-tags" name="tags" type="text" placeholder="e.g., work, travel">
          </div>

          <div class="field">
            <label for="exp-recurring">Repeat</label>
            <select id="exp-recurring" name="recurring">
              ${RECURRING_CADENCES.map((r) => `<option value="${r.id}">${r.label}</option>`).join('')}
            </select>
          </div>

          <div class="field field-wide">
            <label for="exp-notes">Notes <span class="hint-inline">(optional)</span></label>
            <input id="exp-notes" name="notes" type="text" maxlength="300" placeholder="Merchant, receipt #, or context">
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary">Add Expense</button>
          <button type="reset" class="btn btn-ghost">Reset</button>
        </div>
      </form>
    </div>
  `;

  const form = container.querySelector('#expense-form');
  const fields = ['title', 'amount', 'date', 'category'];

  function showFieldErrors(errors) {
    for (const name of fields) {
      const input = form.elements[name];
      const errEl = form.querySelector(`#exp-${name}-err`);
      const msg = errors[name] || '';
      if (errEl) errEl.textContent = msg;
      if (input) {
        if (msg) {
          input.setAttribute('aria-invalid', 'true');
        } else {
          input.removeAttribute('aria-invalid');
        }
      }
    }
  }

  function readFormValues() {
    const fd = new FormData(form);
    return {
      title: fd.get('title'),
      amount: fd.get('amount'),
      date: fd.get('date'),
      category: fd.get('category'),
      paymentMethod: fd.get('paymentMethod'),
      tags: fd.get('tags'),
      recurring: fd.get('recurring'),
      notes: fd.get('notes'),
    };
  }

  for (const name of fields) {
    const input = form.elements[name];
    input?.addEventListener('blur', () => {
      const { errors } = validateExpenseInput(readFormValues());
      const errEl = form.querySelector(`#exp-${name}-err`);
      if (errors[name]) {
        if (errEl) errEl.textContent = errors[name];
        input.setAttribute('aria-invalid', 'true');
      }
    });
    input?.addEventListener('input', () => {
      const errEl = form.querySelector(`#exp-${name}-err`);
      if (errEl) errEl.textContent = '';
      input.removeAttribute('aria-invalid');
    });
  }

  form.addEventListener('click', (e) => {
    const presetBtn = e.target.closest('button[data-preset-amount]');
    if (!presetBtn) return;
    const addVal = Number(presetBtn.dataset.presetAmount);
    const current = Number(form.elements.amount.value) || 0;
    form.elements.amount.value = (current + addVal).toFixed(2);
    form.elements.amount.dispatchEvent(new Event('input', { bubbles: true }));
  });

  form.addEventListener('reset', () => {
    requestAnimationFrame(() => {
      showFieldErrors({});
      form.elements.date.value = getTodayISO();
    });
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const values = readFormValues();
    const result = validateExpenseInput(values);
    showFieldErrors(result.errors);
    if (!result.valid) {
      const firstInvalid = fields.find((name) => result.errors[name]);
      if (firstInvalid) form.elements[firstInvalid]?.focus();
      return;
    }
    onSubmit(values);
    form.reset();
    form.elements.title?.focus();
  });
}
