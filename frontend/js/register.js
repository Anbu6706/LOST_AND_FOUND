import { initNavbar } from './auth.js';
import { apiRequest, saveAuth, isLoggedIn, showAlert, hideAlert } from './api.js';

initNavbar();

if (isLoggedIn()) {
  window.location.href = '/dashboard.html';
}

const registerForm = document.getElementById('registerForm');
const registerAlert = document.getElementById('registerAlert');

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideAlert(registerAlert);

  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const confirmPassword = document.getElementById('confirmPassword').value;

  if (name.length < 2) {
    showAlert(registerAlert, 'Name must be at least 2 characters.', 'error');
    return;
  }

  if (password.length < 6) {
    showAlert(registerAlert, 'Password must be at least 6 characters long.', 'error');
    return;
  }

  if (password !== confirmPassword) {
    showAlert(registerAlert, 'Passwords do not match.', 'error');
    return;
  }

  try {
    const result = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, confirmPassword })
    });

    saveAuth(result.token, result.user);
    showAlert(registerAlert, 'Registration successful! Redirecting to dashboard...', 'success');

    setTimeout(() => {
      window.location.href = '/dashboard.html';
    }, 700);
  } catch (error) {
    showAlert(registerAlert, error.message, 'error');
  }
});
