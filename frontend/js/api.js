export const API_BASE = '/api';

const TOKEN_KEY = 'clf_token';
const USER_KEY = 'clf_user';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getCurrentUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveAuth(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function isLoggedIn() {
  return Boolean(getToken() && getCurrentUser());
}

/**
 * Wrapper around Fetch API for JSON and FormData requests.
 */
export async function apiRequest(endpoint, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getToken();

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Only set JSON Content-Type when body is not FormData
  if (options.body && !(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  let data = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    const err = new Error(data?.message || `Request failed with status ${response.status}`);
    err.status = response.status;
    throw err;
  }

  return data;
}

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatDate(dateString) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

export function toInputDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
}

export function getStatusBadgeClass(status) {
  const normalized = (status || '').toLowerCase();
  if (normalized === 'lost') return 'badge-lost';
  if (normalized === 'found') return 'badge-found';
  if (normalized === 'recovered') return 'badge-recovered';
  if (normalized === 'pending') return 'badge-pending';
  if (normalized === 'approved') return 'badge-approved';
  if (normalized === 'rejected') return 'badge-rejected';
  return 'badge-found';
}

export function showAlert(element, message, type = 'error') {
  if (!element) return;
  element.textContent = message;
  element.className = `alert alert-${type}`;
}

export function hideAlert(element) {
  if (!element) return;
  element.className = 'alert hidden';
  element.textContent = '';
}

export function createItemCardHTML(item) {
  const imgSrc = item.image || '/images/placeholder-item.svg';
  const badgeClass = getStatusBadgeClass(item.status);
  return `
    <article class="item-card">
      <img
        src="${escapeHtml(imgSrc)}"
        alt="${escapeHtml(item.itemName)}"
        class="item-card-img"
        onerror="this.src='/images/placeholder-item.svg'"
      >
      <div class="item-card-body">
        <div class="item-card-top">
          <h3 class="item-card-title">${escapeHtml(item.itemName)}</h3>
          <span class="badge ${badgeClass}">${escapeHtml(item.status)}</span>
        </div>
        <p class="item-meta"><strong>Category:</strong> ${escapeHtml(item.category)}</p>
        <p class="item-meta"><strong>Location:</strong> ${escapeHtml(item.location)}</p>
        <p class="item-meta"><strong>Date:</strong> ${escapeHtml(formatDate(item.date))}</p>
        <div class="item-card-footer">
          <a href="/item-details.html?id=${encodeURIComponent(item._id)}" class="btn btn-secondary btn-sm">
            View Details
          </a>
        </div>
      </div>
    </article>
  `;
}
