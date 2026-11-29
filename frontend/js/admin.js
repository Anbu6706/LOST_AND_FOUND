import { initNavbar } from './auth.js';
import {
  apiRequest,
  isLoggedIn,
  getCurrentUser,
  escapeHtml,
  formatDate,
  getStatusBadgeClass,
  showAlert,
  hideAlert
} from './api.js';

initNavbar();

const currentUser = getCurrentUser();
if (!isLoggedIn() || currentUser?.role !== 'admin') {
  window.location.href = isLoggedIn() ? '/dashboard.html' : '/login.html';
}

const adminAlert = document.getElementById('adminAlert');
const categoryChart = document.getElementById('categoryChart');
const adminItemsContainer = document.getElementById('adminItemsContainer');
const adminClaimsContainer = document.getElementById('adminClaimsContainer');

async function loadStats() {
  try {
    const result = await apiRequest('/admin/stats');
    const stats = result.data;

    document.getElementById('statUsers').textContent = stats.totalUsers;
    document.getElementById('statTotalItems').textContent = stats.totalItems;
    document.getElementById('statLostItems').textContent = stats.lostItems;
    document.getElementById('statFoundItems').textContent = stats.foundItems;
    document.getElementById('statRecoveredItems').textContent = stats.recoveredItems;
    document.getElementById('statPendingClaims').textContent = stats.pendingClaims;

    const categories = stats.categoryBreakdown || [];
    if (categories.length === 0) {
      categoryChart.innerHTML = '<p class="item-meta">No item records to summarize yet.</p>';
      return;
    }

    const maxCount = Math.max(...categories.map((c) => c.count), 1);
    categoryChart.innerHTML = categories
      .map((entry) => {
        const widthPct = Math.round((entry.count / maxCount) * 100);
        return `
          <div class="chart-row">
            <span>${escapeHtml(entry.category)}</span>
            <div class="chart-bar-bg">
              <div class="chart-bar-fill" style="width: ${widthPct}%;"></div>
            </div>
            <strong>${entry.count}</strong>
          </div>
        `;
      })
      .join('');
  } catch (error) {
    showAlert(adminAlert, `Failed to load statistics: ${error.message}`, 'error');
  }
}

async function loadAllItems() {
  try {
    const result = await apiRequest('/admin/items');
    const items = result.data || [];

    if (items.length === 0) {
      adminItemsContainer.innerHTML = '<div class="empty-state">No item listings found.</div>';
      return;
    }

    adminItemsContainer.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Reporter</th>
            <th>Category</th>
            <th>Location</th>
            <th>Date</th>
            <th>Status</th>
            <th>Admin Actions</th>
          </tr>
        </thead>
        <tbody>
          ${items
            .map((item) => {
              const badgeClass = getStatusBadgeClass(item.status);
              return `
                <tr>
                  <td><a href="/item-details.html?id=${encodeURIComponent(item._id)}"><strong>${escapeHtml(item.itemName)}</strong></a></td>
                  <td>${escapeHtml(item.reportedBy?.name || 'Unknown')}<br><small>${escapeHtml(item.reportedBy?.email || '')}</small></td>
                  <td>${escapeHtml(item.category)}</td>
                  <td>${escapeHtml(item.location)}</td>
                  <td>${escapeHtml(formatDate(item.date))}</td>
                  <td><span class="badge ${badgeClass}">${escapeHtml(item.status)}</span></td>
                  <td>
                    <div class="action-group">
                      <select class="admin-status-select" data-id="${escapeHtml(item._id)}" style="width: auto; padding: 4px 8px;">
                        <option value="Lost" ${item.status === 'Lost' ? 'selected' : ''}>Lost</option>
                        <option value="Found" ${item.status === 'Found' ? 'selected' : ''}>Found</option>
                        <option value="Recovered" ${item.status === 'Recovered' ? 'selected' : ''}>Recovered</option>
                      </select>
                      <button type="button" class="btn btn-danger btn-sm admin-delete-item" data-id="${escapeHtml(item._id)}">Delete</button>
                    </div>
                  </td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    `;

    adminItemsContainer.querySelectorAll('.admin-status-select').forEach((select) => {
      select.addEventListener('change', () => updateItemStatusAdmin(select.dataset.id, select.value));
    });
    adminItemsContainer.querySelectorAll('.admin-delete-item').forEach((btn) => {
      btn.addEventListener('click', () => deleteItemAdmin(btn.dataset.id));
    });
  } catch (error) {
    showAlert(adminAlert, `Failed to load items: ${error.message}`, 'error');
  }
}

async function loadAllClaims() {
  try {
    const result = await apiRequest('/admin/claims');
    const claims = result.data || [];

    if (claims.length === 0) {
      adminClaimsContainer.innerHTML = '<div class="empty-state">No claims have been submitted yet.</div>';
      return;
    }

    adminClaimsContainer.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Claimant</th>
            <th>Proof Details</th>
            <th>Status</th>
            <th>Admin Actions</th>
          </tr>
        </thead>
        <tbody>
          ${claims
            .map((claim) => {
              const badgeClass = getStatusBadgeClass(claim.status);
              const actionHtml =
                claim.status === 'Pending'
                  ? `
                    <div class="action-group">
                      <button type="button" class="btn btn-success btn-sm admin-approve-claim" data-id="${escapeHtml(claim._id)}">Approve</button>
                      <button type="button" class="btn btn-danger btn-sm admin-reject-claim" data-id="${escapeHtml(claim._id)}">Reject</button>
                    </div>
                  `
                  : '<span class="item-meta">Reviewed</span>';
              return `
                <tr>
                  <td>${escapeHtml(claim.item?.itemName || 'Deleted Item')}</td>
                  <td>${escapeHtml(claim.claimant?.name || 'Student')}<br><small>${escapeHtml(claim.claimant?.email || '')}</small></td>
                  <td>${escapeHtml(claim.proofDetails)}</td>
                  <td><span class="badge ${badgeClass}">${escapeHtml(claim.status)}</span></td>
                  <td>${actionHtml}</td>
                </tr>
              `;
            })
            .join('')}
        </tbody>
      </table>
    `;

    adminClaimsContainer.querySelectorAll('.admin-approve-claim').forEach((btn) => {
      btn.addEventListener('click', () => reviewClaimAdmin(btn.dataset.id, 'Approved'));
    });
    adminClaimsContainer.querySelectorAll('.admin-reject-claim').forEach((btn) => {
      btn.addEventListener('click', () => reviewClaimAdmin(btn.dataset.id, 'Rejected'));
    });
  } catch (error) {
    showAlert(adminAlert, `Failed to load claims: ${error.message}`, 'error');
  }
}

async function updateItemStatusAdmin(itemId, status) {
  hideAlert(adminAlert);
  try {
    const result = await apiRequest(`/admin/items/${encodeURIComponent(itemId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    showAlert(adminAlert, result.message, 'success');
    await Promise.all([loadStats(), loadAllItems()]);
  } catch (error) {
    showAlert(adminAlert, error.message, 'error');
  }
}

async function deleteItemAdmin(itemId) {
  if (!window.confirm('Delete this listing permanently?')) return;
  hideAlert(adminAlert);

  try {
    const result = await apiRequest(`/admin/items/${encodeURIComponent(itemId)}`, {
      method: 'DELETE'
    });
    showAlert(adminAlert, result.message, 'success');
    await Promise.all([loadStats(), loadAllItems(), loadAllClaims()]);
  } catch (error) {
    showAlert(adminAlert, error.message, 'error');
  }
}

async function reviewClaimAdmin(claimId, status) {
  hideAlert(adminAlert);
  try {
    const result = await apiRequest(`/admin/claims/${encodeURIComponent(claimId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    showAlert(adminAlert, result.message, 'success');
    await Promise.all([loadStats(), loadAllItems(), loadAllClaims()]);
  } catch (error) {
    showAlert(adminAlert, error.message, 'error');
  }
}

Promise.all([loadStats(), loadAllItems(), loadAllClaims()]);
