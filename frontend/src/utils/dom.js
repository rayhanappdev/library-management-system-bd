/** Tiny DOM helpers shared by pages and components. */

/** querySelector shortcut scoped to a root element. */
export const qs = (selector, root = document) => root.querySelector(selector);
export const qsa = (selector, root = document) => [...root.querySelectorAll(selector)];

/** Loading placeholder shown while a page fetches its data. */
export function loadingHtml(message = 'Loading…') {
  return `<div class="state-box" role="status"><div class="spinner"></div><p>${message}</p></div>`;
}

/** Empty-state placeholder with an optional call to action. */
export function emptyHtml(title, message, actionHtml = '') {
  return `
    <div class="state-box">
      <div class="state-icon" aria-hidden="true">📭</div>
      <h3>${title}</h3>
      <p>${message}</p>
      ${actionHtml}
    </div>`;
}

/** Error placeholder with a retry button wired by the caller. */
export function errorHtml(message) {
  return `
    <div class="state-box state-error" role="alert">
      <div class="state-icon" aria-hidden="true">⚠️</div>
      <h3>Something went wrong</h3>
      <p>${message}</p>
      <button class="btn btn-primary" data-action="retry">Try again</button>
    </div>`;
}

/** Read a form into a plain object (numbers stay strings; API validates). */
export function formValues(form) {
  return Object.fromEntries(new FormData(form).entries());
}
