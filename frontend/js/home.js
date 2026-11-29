import { initNavbar } from './auth.js';
import { apiRequest, createItemCardHTML, escapeHtml } from './api.js';

initNavbar();

const homeSearchForm = document.getElementById('homeSearchForm');
const homeSearchInput = document.getElementById('homeSearchInput');
const recentLostGrid = document.getElementById('recentLostGrid');
const recentFoundGrid = document.getElementById('recentFoundGrid');

if (homeSearchForm) {
  homeSearchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const keyword = homeSearchInput.value.trim();
    const targetUrl = keyword
      ? `/browse.html?search=${encodeURIComponent(keyword)}`
      : '/browse.html';
    window.location.href = targetUrl;
  });
}

async function loadRecentItems(status, container, emptyMessage) {
  try {
    const result = await apiRequest(`/items?status=${encodeURIComponent(status)}&limit=4&sort=newest`);
    const items = result.data || [];

    if (items.length === 0) {
      container.innerHTML = `<div class="empty-state">${escapeHtml(emptyMessage)}</div>`;
      return;
    }

    container.innerHTML = items.map(createItemCardHTML).join('');
  } catch (error) {
    container.innerHTML = `<div class="alert alert-error">Could not load items: ${escapeHtml(error.message)}</div>`;
  }
}

loadRecentItems('Lost', recentLostGrid, 'No active lost item reports yet.');
loadRecentItems('Found', recentFoundGrid, 'No active found item reports yet.');
