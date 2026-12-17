/** Login page — seeded librarian account (documented in the README). */
import { api, session } from '../services/api.js';
import { formValues, qs } from '../utils/dom.js';
import { toast } from '../components/toast.js';

export function renderLoginPage() {
  document.getElementById('app').innerHTML = `
    <div class="login-wrap">
      <div class="card login-card">
        <div class="brand">
          <div class="brand-mark" aria-hidden="true">📚</div>
          <div>
            <h1>Library Management</h1>
            <small>বাংলাদেশ · Bangladesh</small>
          </div>
        </div>
        <p class="cell-sub" style="text-align:center">
          Sign in to manage books, members, issues and fines.
        </p>
        <form class="login-form" id="login-form">
          <div class="form-error" hidden></div>
          <div class="field">
            <label for="username">Username</label>
            <input class="input" id="username" name="username" autocomplete="username"
                   placeholder="admin" required />
          </div>
          <div class="field">
            <label for="password">Password</label>
            <input class="input" id="password" name="password" type="password"
                   autocomplete="current-password" placeholder="••••••••" required />
          </div>
          <button class="btn btn-primary" type="submit">Sign in</button>
        </form>
        <div class="demo-hint">
          Demo login — username <code>admin</code> · password <code>admin123</code>
        </div>
      </div>
    </div>`;

  const form = qs('#login-form');
  const errorBox = qs('.form-error', form);
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = qs('[type="submit"]', form);
    button.disabled = true;
    errorBox.hidden = true;
    try {
      const { username, password } = formValues(form);
      const { token, user } = await api.login(username.trim(), password);
      session.save(token, user);
      toast(`Welcome back, ${user.name}!`);
      location.hash = '#/dashboard';
    } catch (error) {
      errorBox.textContent = error.message;
      errorBox.hidden = false;
      button.disabled = false;
    }
  });
}
