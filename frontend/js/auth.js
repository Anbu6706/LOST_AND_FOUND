import { getCurrentUser, isLoggedIn, clearAuth } from './api.js';

/**
 * Initialize responsive navigation bar and toggle auth/admin links.
 */
export function initNavbar() {
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  const loggedIn = isLoggedIn();
  const user = getCurrentUser();

  document.querySelectorAll('.auth-only').forEach((el) => {
    el.classList.toggle('hidden', !loggedIn);
  });

  document.querySelectorAll('.guest-only').forEach((el) => {
    el.classList.toggle('hidden', loggedIn);
  });

  document.querySelectorAll('.admin-only').forEach((el) => {
    const isAdmin = loggedIn && user?.role === 'admin';
    el.classList.toggle('hidden', !isAdmin);
  });

  const navUserName = document.getElementById('navUserName');
  if (navUserName && user) {
    navUserName.textContent = user.name;
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearAuth();
      window.location.href = '/login.html';
    });
  }
}
