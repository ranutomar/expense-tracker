import { escapeHtml } from '../format.js';

export function createToastManager(doc, { regionId = 'toast-region', announcerId = 'sr-announcer' } = {}) {
  const region = doc.getElementById(regionId);
  const announcer = doc.getElementById(announcerId);

  function announce(message, hasAction) {
    const text = hasAction ? `${message}. Actions available.` : message;
    if (typeof doc.ariaNotify === 'function') {
      doc.ariaNotify(text);
    } else if (announcer) {
      announcer.textContent = '';
      announcer.textContent = text;
    }
  }

  function show(message, { actionLabel, onAction, timeoutMs = 5000 } = {}) {
    if (!region) return null;
    const toast = doc.createElement('div');
    toast.className = 'toast-item';
    toast.setAttribute('popover', 'manual');

    const actionHtml = actionLabel
      ? `<button type="button" class="btn btn-sm btn-ghost toast-action">${escapeHtml(actionLabel)}</button>`
      : '';

    toast.innerHTML = `
      <span class="toast-message">${escapeHtml(message)}</span>
      <div class="toast-controls">
        ${actionHtml}
        <button type="button" class="btn btn-sm btn-ghost toast-close" aria-label="Dismiss notification">✕</button>
      </div>
    `;

    region.appendChild(toast);
    try {
      if (typeof toast.showPopover === 'function') toast.showPopover();
    } catch {
      // Fallback if popover API is unavailable
    }

    announce(message, Boolean(actionLabel));

    let timer = null;
    function dismiss() {
      if (timer) clearTimeout(timer);
      try {
        if (typeof toast.hidePopover === 'function') toast.hidePopover();
      } catch {
        // Ignore
      }
      toast.remove();
    }

    if (timeoutMs > 0) {
      timer = setTimeout(() => {
        if (!toast.contains(doc.activeElement)) dismiss();
      }, timeoutMs);
    }

    toast.addEventListener('focusout', () => {
      if (timeoutMs > 0 && !toast.contains(doc.activeElement)) {
        timer = setTimeout(dismiss, 1500);
      }
    });

    toast.querySelector('.toast-close')?.addEventListener('click', dismiss);
    toast.querySelector('.toast-action')?.addEventListener('click', () => {
      if (onAction) onAction();
      dismiss();
    });

    return { dismiss };
  }

  return { show };
}
