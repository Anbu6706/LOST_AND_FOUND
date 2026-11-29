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

const detailsAlert = document.getElementById('detailsAlert');
const itemDetailsContainer = document.getElementById('itemDetailsContainer');
const claimSection = document.getElementById('claimSection');
const claimAlert = document.getElementById('claimAlert');
const claimLoginNotice = document.getElementById('claimLoginNotice');
const claimForm = document.getElementById('claimForm');
const itemClaimsListSection = document.getElementById('itemClaimsListSection');
const itemClaimsList = document.getElementById('itemClaimsList');

const params = new URLSearchParams(window.location.search);
const itemId = params.get('id');
const currentUser = getCurrentUser();

let currentItem = null;

function renderItemDetails(item) {
  const imgSrc = item.image || '/images/placeholder-item.svg';
  const badgeClass = getStatusBadgeClass(item.status);
  const reporterName = item.reportedBy?.name || 'Campus Student';

  itemDetailsContainer.innerHTML = `
    <div class="details-layout">
      <div>
        <img
          src="${escapeHtml(imgSrc)}"
          alt="${escapeHtml(item.itemName)}"
          class="details-image"
          onerror="this.src='/images/placeholder-item.svg'"
        >
      </div>
      <div>
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;">
          <h1 class="page-title" style="margin-bottom: 0;">${escapeHtml(item.itemName)}</h1>
          <span class="badge ${badgeClass}">${escapeHtml(item.status)}</span>
        </div>

        <table class="details-table">
          <tr>
            <th>Report Type</th>
            <td>${escapeHtml(item.type)}</td>
          </tr>
          <tr>
            <th>Category</th>
            <td>${escapeHtml(item.category)}</td>
          </tr>
          <tr>
            <th>Location</th>
            <td>${escapeHtml(item.location)}</td>
          </tr>
          <tr>
            <th>Date ${item.type === 'Lost' ? 'Lost' : 'Found'}</th>
            <td>${escapeHtml(formatDate(item.date))}</td>
          </tr>
          <tr>
            <th>Reported By</th>
            <td>${escapeHtml(reporterName)}</td>
          </tr>
          <tr>
            <th>Contact Info</th>
            <td>${escapeHtml(item.contactInfo)}</td>
          </tr>
          <tr>
            <th>Description</th>
            <td>${escapeHtml(item.description)}</td>
          </tr>
        </table>
      </div>
    </div>
  `;
}

function setupClaimForm(item) {
  const isOwner = currentUser && item.reportedBy && item.reportedBy._id === currentUser._id;

  if (item.status === 'Recovered' || isOwner) {
    claimSection.classList.add('hidden');
    return;
  }

  claimSection.classList.remove('hidden');

  if (!isLoggedIn()) {
    claimLoginNotice.classList.remove('hidden');
    claimForm.classList.add('hidden');
  } else {
    claimLoginNotice.classList.add('hidden');
    claimForm.classList.remove('hidden');
  }
}

async function loadItemClaims() {
  if (!isLoggedIn() || !currentItem) {
    itemClaimsListSection.classList.add('hidden');
    return;
  }

  try {
    const res = await apiRequest(`/claims/item/${encodeURIComponent(currentItem._id)}`);
    const claims = res.data || [];

    if (claims.length === 0) {
      itemClaimsListSection.classList.add('hidden');
      return;
    }

    const isOwnerOrAdmin =
      currentUser &&
      (currentUser.role === 'admin' || currentItem.reportedBy?._id === currentUser._id);

    itemClaimsListSection.classList.remove('hidden');
    itemClaimsList.innerHTML = claims
      .map((claim) => {
        const badgeClass = getStatusBadgeClass(claim.status);
        const actionsHtml =
          isOwnerOrAdmin && claim.status === 'Pending'
            ? `
              <div class="action-group" style="margin-top: 10px;">
                <button type="button" class="btn btn-success btn-sm approve-claim-btn" data-id="${escapeHtml(claim._id)}">Approve &amp; Mark Recovered</button>
                <button type="button" class="btn btn-danger btn-sm reject-claim-btn" data-id="${escapeHtml(claim._id)}">Reject</button>
              </div>
            `
            : '';

        return `
          <div class="panel" style="margin-top: 12px; padding: 14px;">
            <div style="display: flex; justify-content: space-between; gap: 10px; align-items: center;">
              <strong>${escapeHtml(claim.claimant?.name || 'Student')} (${escapeHtml(claim.claimant?.email || '')})</strong>
              <span class="badge ${badgeClass}">${escapeHtml(claim.status)}</span>
            </div>
            <p class="item-meta" style="margin-top: 6px;"><strong>Message:</strong> ${escapeHtml(claim.message)}</p>
            <p class="item-meta"><strong>Proof Details:</strong> ${escapeHtml(claim.proofDetails)}</p>
            <p class="item-meta"><strong>Submitted:</strong> ${escapeHtml(formatDate(claim.createdAt))}</p>
            ${actionsHtml}
          </div>
        `;
      })
      .join('');

    itemClaimsList.querySelectorAll('.approve-claim-btn').forEach((btn) => {
      btn.addEventListener('click', () => handleClaimDecision(btn.dataset.id, 'Approved'));
    });
    itemClaimsList.querySelectorAll('.reject-claim-btn').forEach((btn) => {
      btn.addEventListener('click', () => handleClaimDecision(btn.dataset.id, 'Rejected'));
    });
  } catch (error) {
    itemClaimsListSection.classList.add('hidden');
  }
}

async function handleClaimDecision(claimId, status) {
  try {
    await apiRequest(`/claims/${encodeURIComponent(claimId)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    await loadItemPage();
  } catch (error) {
    showAlert(detailsAlert, error.message, 'error');
  }
}

async function loadItemPage() {
  if (!itemId) {
    showAlert(detailsAlert, 'No item ID was specified in the URL.', 'error');
    itemDetailsContainer.innerHTML = '';
    return;
  }

  try {
    const result = await apiRequest(`/items/${encodeURIComponent(itemId)}`);
    currentItem = result.data;
    renderItemDetails(currentItem);
    setupClaimForm(currentItem);
    await loadItemClaims();
  } catch (error) {
    showAlert(detailsAlert, error.message, 'error');
    itemDetailsContainer.innerHTML = '';
  }
}

if (claimForm) {
  claimForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideAlert(claimAlert);

    const message = document.getElementById('claimMessage').value.trim();
    const proofDetails = document.getElementById('proofDetails').value.trim();

    try {
      const result = await apiRequest('/claims', {
        method: 'POST',
        body: JSON.stringify({ itemId, message, proofDetails })
      });

      showAlert(claimAlert, result.message, 'success');
      claimForm.reset();
      await loadItemClaims();
    } catch (error) {
      showAlert(claimAlert, error.message, 'error');
    }
  });
}

loadItemPage();
