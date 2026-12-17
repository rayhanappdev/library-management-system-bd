/** Toast notifications (bottom-right, auto-dismiss). */
import { escapeHtml } from '../utils/format.js';

export function toast(message, type = 'success') {
  const root = document.getElementById('toast-root');
  const element = document.createElement('div');
  element.className = `toast ${type}`;
  element.innerHTML = escapeHtml(message);
  root.appendChild(element);
  setTimeout(() => element.remove(), 3800);
}

export const toastError = (error) =>
  toast(error?.message || 'Something went wrong', 'error');
