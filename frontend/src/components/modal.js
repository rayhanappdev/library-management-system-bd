/**
 * Accessible modal dialog. `openModal({ title, bodyHtml, onSubmit })`
 * renders a form modal; onSubmit receives the form element and may
 * throw an error with a message to display inside the modal.
 * Resolves true when submitted successfully, false when cancelled.
 */
import { escapeHtml } from '../utils/format.js';

export function openModal({ title, bodyHtml, submitLabel = 'Save', danger = false, onSubmit }) {
  return new Promise((resolve) => {
    const root = document.getElementById('modal-root');
    root.innerHTML = `
      <div class="modal-backdrop" data-close>
        <div class="modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
          <div class="modal-header">
            <h3>${escapeHtml(title)}</h3>
            <button type="button" class="btn btn-ghost btn-sm" data-close aria-label="Close">✕</button>
          </div>
          <form id="modal-form" novalidate>
            <div class="form-error" hidden></div>
            ${bodyHtml}
            <div class="modal-footer">
              <button type="button" class="btn btn-ghost" data-close>Cancel</button>
              <button type="submit" class="btn ${danger ? 'btn-danger' : 'btn-primary'}">${escapeHtml(submitLabel)}</button>
            </div>
          </form>
        </div>
      </div>`;

    const backdrop = root.firstElementChild;
    const form = root.querySelector('#modal-form');
    const errorBox = root.querySelector('.form-error');
    const firstInput = form.querySelector('input, select, textarea');
    if (firstInput) firstInput.focus();

    const close = (result) => {
      root.innerHTML = '';
      document.removeEventListener('keydown', onKey);
      resolve(result);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') close(false);
    };
    document.addEventListener('keydown', onKey);
    backdrop.addEventListener('click', (event) => {
      if (event.target.hasAttribute('data-close')) close(false);
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const submitButton = form.querySelector('[type="submit"]');
      submitButton.disabled = true;
      errorBox.hidden = true;
      try {
        await onSubmit(form);
        close(true);
      } catch (error) {
        errorBox.textContent = error.message || 'Something went wrong';
        errorBox.hidden = false;
        submitButton.disabled = false;
      }
    });
  });
}

/** Simple yes/no confirmation built on openModal. */
export function confirmModal({ title, message, confirmLabel = 'Confirm' }) {
  return openModal({
    title,
    bodyHtml: `<p>${escapeHtml(message)}</p>`,
    submitLabel: confirmLabel,
    danger: true,
    onSubmit: async () => {},
  });
}
