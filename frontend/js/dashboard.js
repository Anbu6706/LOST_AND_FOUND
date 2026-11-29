import { initNavbar } from './auth.js';
import {
  apiRequest,
  isLoggedIn,
  escapeHtml,
  formatDate,
  toInputDate,
  getStatusBadgeClass,
  showAlert,
  hideAlert
} from './api.js';

initNavbar();

if (!isLoggedIn()) {
  window.location.href = '/login.html';
}

const dashboardAlert = document.getElementById('dashboardAlert');
const myItemsContainer = document.getElementById('myItemsContainer');
const incomingClaimsContainer = document.getElementById('incomingClaimsContainer');
const myClaimsContainer = document.getElementById('myClaimsContainer');

const editModal = document.getElementById('editModal');
const editItemForm = document.getElementById('editItemForm');
const closeEditModalBtn = document.getElementById('closeEditModal');
const cancelEditBtn = document.getElementById('cancelEditBtn');

let myItemsCache = [];

function openEditModal(itemId) {
  const item = myItemsCache.find((i) => i._id === itemId);
  if (!item) return;

  document.getElementById('editItemId').value = item._id;
  document.getElementById('editItemName').value = item.itemName;
  document.getElementById('editCategory').value = item.category;
  document.getElementById('editDate').value = toInputDate(item.date);
  document.getElementById('editLocation').value = item.location;
  document.getElementById('editDescription').value = item.description;
  document.getElementById('editContactInfo').value = item.contactInfo;
  document.getElementById('editImage').value = '';

  editModal.classList.remove('hidden');
}

function closeEditModal() {
  editModal.classList.add('hidden');
}

closeEditModalBtn.addEventListener('click', closeEditModal);
cancelEditBtn.addEventListener('click', closeEditModal);
editModal.addEventListener('click', (e) => {
  if (e.target === editModal) closeEditModal();
});

async function loadMyItems() {
  try {
    const result = await apiRequest('/items/user/my-items');
    myItemsCache = result.data || [];

    if (myItemsCache.length === 0) {
      myItemsContainer.innerHTML = '<div class="empty-state">You have not reported any lost or found items yet.</div>';
      return;
    }

    myItemsContainer.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Item Name</th>
            <th>Type</th>
            <th>Category</th>
            <th>Location</th>
            <th>Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          ${myItemsCache
            .map((item) => {
              const badgeClass = getStatusBadgeClass(item.status);
              const recoverBtn =
                item.status !== 'Recovered'
                  ? `<button type="button" class="btn btn-success btn-sm recover-btn" data-id="${escapeHtml(item._id)}">Mark Recovered</button>`
                  : '';
              return `
                <tr>
                  <td><a href="/item-details.html?id=${encodeURIComponent(item._id)}"><strong>${escapeHtml(item.itemName)}</strong></a></td>
                  <td>${escapeHtml(item.type)}</td>
                  <td>${escapeHtml(item.category)}</td>
                  <td>${escapeHtml(item.location)}</td>
                  <td>${escapeHtml(formatDate(item.date))}</td>
                  <td><span class="badge ${badgeClass}">${escapeHtml(item.status)}</span></td>
                  <td>
                    <div class="action-group">
                      <button type="button" class="btn btn-secondary btn-sm edit-btn" data-id="${escapeHtml(item._id)}">Edit</button>
                      ${recoverBtn}
                      <button type="button" class="btn btn-danger btn-sm delete-btn" data-id="${escapeHtml(item._id)}">Delete</button>
                    </div>
                  </td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    `;

    myItemsContainer.querySelectorAll('.edit-btn').forEach((btn) => {
      btn.addEventListener('click', () => openEditModal(btn.dataset.id));
    });
    myItemsContainer.querySelectorAll('.recover-btn').forEach((btn) => {
      btn.addEventListener('click', () => markAsRecovered(btn.dataset.id));
    });
    myItemsContainer.querySelectorAll('.delete-btn').forEach((btn) => {
      btn.addEventListener('click', () => deleteItem(btn.dataset.id));
    });
  } catch (error) {
    showAlert(dashboardAlert, `Failed to load your items: ${error.message}`, 'error');
  }
}

async function loadIncomingClaims() {
  try {
    const result = await apiRequest('/claims/incoming');
    const claims = result.data || [];

    if (claims.length === 0) {
      incomingClaimsContainer.innerHTML = '<div class="empty-state">No incoming claims on your reported items yet.</div>';
      return;
    }

    incomingClaimsContainer.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Claimant</th>
            <th>Message &amp; Proof</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          ${claims
            .map((claim) => {
              const badgeClass = getStatusBadgeClass(claim.status);
              const actionBtns =
                claim.status === 'Pending'
                  ? `
                    <div class="action-group">
                      <button type="button" class="btn btn-success btn-sm approve-btn" data-id="${escapeHtml(claim._id)}">Approve</button>
                      <button type="button" class="btn btn-danger btn-sm reject-btn" data-id="${escapeHtml(claim._id)}">Reject</button>
                    </div>
                  `
                  : '<span class="item-meta">Reviewed</span>';
              return `
                <tr>
                  <td>${escapeHtml(claim.item?.itemName || 'Removed Item')}</td>
                  <td>${escapeHtml(claim.claimant?.name || 'Student')}<br><small>${escapeHtml(claim.claimant?.email || '')}</small></td>
                  <td>
                    <div>${escapeHtml(claim.message)}</div>
                    <small class="item-meta"><strong>Proof:</strong> ${escapeHtml(claim.proofDetails)}</small>
                  </td>
                  <td><span class="badge ${badgeClass}">${escapeHtml(claim.status)}</span></td>
                  <td>${actionBtns}</td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    `;

    incomingClaimsContainer.querySelectorAll('.approve-btn').forEach((btn) => {
      btn.addEventListener('click', () => reviewClaim(btn.dataset.id, 'Approved'));
    });
    incomingClaimsContainer.querySelectorAll('.reject-btn').forEach((btn) => {
      btn.addEventListener('click', () => reviewClaim(btn.dataset.id, 'Rejected'));
    });
  } catch (error) {
    showAlert(dashboardAlert, `Failed to load incoming claims: ${error.message}`, 'error');
  }
}

async function loadMyClaims() {
  try {
    const result = await apiRequest('/claims/my-claims');
    const claims = result.data || [];

    if (claims.length === 0) {
      myClaimsContainer.innerHTML = '<div class="empty-state">You have not submitted any claims yet.</div>';
      return;
    }

    myClaimsContainer.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Location</th>
            <th>Your Proof</th>
            <th>Submitted On</th>
            <th>Claim Status</th>
          </tr>
        </thead>
        <tbody>
          ${claims
            .map((claim) => {
              const badgeClass = getStatusBadgeClass(claim.status);
              const itemLink = claim.item
                ? `<a href="/item-details.html?id=${encodeURIComponent(claim.item._id)}"><strong>${escapeHtml(claim.item.itemName)}</strong></a>`
                : 'Removed Item';
              return `
                <tr>
                  <td>${itemLink}</td>
                  <td>${escapeHtml(claim.item?.location || 'N/A')}</td>
                  <td>${escapeHtml(claim.proofDetails)}</td>
                  <td>${escapeHtml(formatDate(claim.createdAt))}</td>
                  <td><span class="badge ${badgeClass}">${escapeHtml(claim.status)}</span></td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    `;
  } catch (error) {
    showAlert(dashboardAlert, `Failed to load your claims: ${error.message}`, 'error');
  }
}

async function markAsRecovered(itemId) {
  hideAlert(dashboardAlert);
  try {
    const result = await apiRequest(`/items/${encodeURIComponent(itemId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'Recovered' })
    });
    showAlert(dashboardAlert, result.message, 'success');
    await loadMyItems();
  } catch (error) {
    showAlert(dashboardAlert, error.message, 'error');
  }
}

async function deleteItem(itemId) {
  if (!window.confirm('Are you sure you want to delete this item report?')) return;
  hideAlert(dashboardAlert);

  try {
    const result = await apiRequest(`/items/${encodeURIComponent(itemId)}`, {
      method: 'DELETE'
    });
    showAlert(dashboardAlert, result.message, 'success');
    await Promise.all([loadMyItems(), loadIncomingClaims()]);
  } catch (error) {
    showAlert(dashboardAlert, error.message, 'error');
  }
}

async function reviewClaim(claimId, status) {
  hideAlert(dashboardAlert);
  try {
    const result = await apiRequest(`/claims/${encodeURIComponent(claimId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    showAlert(dashboardAlert, result.message, 'success');
    await Promise.all([loadIncomingClaims(), loadMyItems()]);
  } catch (error) {
    showAlert(dashboardAlert, error.message, 'error');
  }
}

editItemForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideAlert(dashboardAlert);

  const itemId = document.getElementById('editItemId').value;
  const formData = new FormData();
  formData.append('itemName', document.getElementById('editItemName').value.trim());
  formData.append('category', document.getElementById('editCategory').value);
  formData.append('date', document.getElementById('editDate').value);
  formData.append('location', document.getElementById('editLocation').value);
  formData.append('description', document.getElementById('editDescription').value.trim());
  formData.append('contactInfo', document.getElementById('editContactInfo').value.trim());

  const fileInput = document.getElementById('editImage');
  if (fileInput.files[0]) {
    formData.append('image', fileInput.files[0]);
  }

  try {
    const result = await apiRequest(`/items/${encodeURIComponent(itemId)}`, {
      method: 'PUT',
      body: formData
    });
    closeEditModal();
    showAlert(dashboardAlert, result.message, 'success');
    await loadMyItems();
  } catch (error) {
    showAlert(dashboardAlert, error.message, 'error');
  }
});

Promise.all([loadMyItems(), loadIncomingClaims(), loadMyClaims()]);
