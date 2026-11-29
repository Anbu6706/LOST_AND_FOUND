import { initNavbar } from './auth.js';
import { apiRequest, createItemCardHTML, showAlert, hideAlert } from './api.js';

initNavbar();

const filterForm = document.getElementById('filterForm');
const searchInput = document.getElementById('searchInput');
const categoryFilter = document.getElementById('categoryFilter');
const locationFilter = document.getElementById('locationFilter');
const statusFilter = document.getElementById('statusFilter');
const sortFilter = document.getElementById('sortFilter');
const resetFiltersBtn = document.getElementById('resetFiltersBtn');
const browseAlert = document.getElementById('browseAlert');

const lostSection = document.getElementById('lostSection');
const foundSection = document.getElementById('foundSection');
const recoveredSection = document.getElementById('recoveredSection');

const lostItemsGrid = document.getElementById('lostItemsGrid');
const foundItemsGrid = document.getElementById('foundItemsGrid');
const recoveredItemsGrid = document.getElementById('recoveredItemsGrid');

const lostCount = document.getElementById('lostCount');
const foundCount = document.getElementById('foundCount');
const recoveredCount = document.getElementById('recoveredCount');

// Apply URL query parameters on initial page load
function syncFiltersFromUrl() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('search')) searchInput.value = params.get('search');
  if (params.get('category')) categoryFilter.value = params.get('category');
  if (params.get('location')) locationFilter.value = params.get('location');
  if (params.get('type')) statusFilter.value = params.get('type');
  if (params.get('status')) statusFilter.value = params.get('status');
  if (params.get('sort')) sortFilter.value = params.get('sort');
}

function renderGrid(gridEl, countEl, items, emptyText) {
  countEl.textContent = String(items.length);
  if (items.length === 0) {
    gridEl.innerHTML = `<div class="empty-state">${emptyText}</div>`;
    return;
  }
  gridEl.innerHTML = items.map(createItemCardHTML).join('');
}

async function fetchAndRenderItems() {
  hideAlert(browseAlert);

  const params = new URLSearchParams();
  if (searchInput.value.trim()) params.set('search', searchInput.value.trim());
  if (categoryFilter.value) params.set('category', categoryFilter.value);
  if (locationFilter.value) params.set('location', locationFilter.value);
  if (statusFilter.value) params.set('status', statusFilter.value);
  if (sortFilter.value) params.set('sort', sortFilter.value);

  try {
    const result = await apiRequest(`/items?${params.toString()}`);
    const items = result.data || [];

    const selectedStatus = statusFilter.value;
    const lostItems = items.filter((item) => item.status === 'Lost');
    const foundItems = items.filter((item) => item.status === 'Found');
    const recoveredItems = items.filter((item) => item.status === 'Recovered');

    // Show relevant sections cleanly
    if (!selectedStatus) {
      lostSection.classList.remove('hidden');
      foundSection.classList.remove('hidden');
      recoveredSection.classList.toggle('hidden', recoveredItems.length === 0);
    } else {
      lostSection.classList.toggle('hidden', selectedStatus !== 'Lost');
      foundSection.classList.toggle('hidden', selectedStatus !== 'Found');
      recoveredSection.classList.toggle('hidden', selectedStatus !== 'Recovered');
    }

    renderGrid(lostItemsGrid, lostCount, lostItems, 'No lost items match your filters.');
    renderGrid(foundItemsGrid, foundCount, foundItems, 'No found items match your filters.');
    renderGrid(recoveredItemsGrid, recoveredCount, recoveredItems, 'No recovered items match your filters.');
  } catch (error) {
    showAlert(browseAlert, `Failed to load items: ${error.message}`, 'error');
  }
}

filterForm.addEventListener('submit', (e) => {
  e.preventDefault();
  fetchAndRenderItems();
});

[categoryFilter, locationFilter, statusFilter, sortFilter].forEach((control) => {
  control.addEventListener('change', fetchAndRenderItems);
});

resetFiltersBtn.addEventListener('click', () => {
  filterForm.reset();
  window.history.replaceState({}, '', '/browse.html');
  fetchAndRenderItems();
});

syncFiltersFromUrl();
fetchAndRenderItems();
