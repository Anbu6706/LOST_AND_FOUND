import { initNavbar } from './auth.js';
import { apiRequest, saveAuth, isLoggedIn, getCurrentUser, showAlert, hideAlert } from './api.js';

initNavbar();

if (isLoggedIn()) {
  const user = getCurrentUser();
  window.location.href = user?.role === 'admin' ? '/admin.html' : '/dashboard.html';
}

const loginForm = document.getElementById('loginForm');
const loginAlert = document.getElementById('loginAlert');

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideAlert(loginAlert);

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  if (!email || !password) {
    showAlert(loginAlert, 'Please enter both email and password.', 'error');
    return;
  }

  try {
    const result = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });

    saveAuth(result.token, result.user);
    showAlert(loginAlert, 'Login successful! Redirecting...', 'success');

    setTimeout(() => {
      window.location.href = result.user.role === 'admin' ? '/admin.html' : '/dashboard.html';
    }, 600);
  } catch (error) {
    showAlert(loginAlert, error.message, 'error');
  }
});
