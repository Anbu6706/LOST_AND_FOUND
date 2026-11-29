import { initNavbar } from './auth.js';
import { apiRequest, isLoggedIn, getCurrentUser, showAlert, hideAlert, escapeHtml } from './api.js';

initNavbar();

const reportForm = document.getElementById('reportForm');
const reportType = reportForm.dataset.reportType; // "Lost" or "Found"
const authNotice = document.getElementById('authNotice');
const duplicateHint = document.getElementById('duplicateHint');
const formAlert = document.getElementById('formAlert');
const submitBtn = document.getElementById('submitReportBtn');

const dateInput = document.getElementById('date');
const contactInput = document.getElementById('contactInfo');
const imageInput = document.getElementById('image');
const imagePreviewBox = document.getElementById('imagePreviewBox');
const imagePreview = document.getElementById('imagePreview');

// Set default date to today and restrict future dates
const todayStr = new Date().toISOString().split('T')[0];
dateInput.value = todayStr;
dateInput.max = todayStr;

if (!isLoggedIn()) {
  authNotice.classList.remove('hidden');
  submitBtn.disabled = true;
} else {
  const user = getCurrentUser();
  if (user?.email && !contactInput.value) {
    contactInput.value = user.email;
  }
}

// Live image preview + size validation
imageInput.addEventListener('change', () => {
  const file = imageInput.files[0];
  if (!file) {
    imagePreviewBox.classList.add('hidden');
    return;
  }

  if (file.size > 3 * 1024 * 1024) {
    showAlert(formAlert, 'Selected image must be 3 MB or smaller.', 'error');
    imageInput.value = '';
    imagePreviewBox.classList.add('hidden');
    return;
  }

  hideAlert(formAlert);
  const reader = new FileReader();
  reader.onload = (e) => {
    imagePreview.src = e.target.result;
    imagePreviewBox.classList.remove('hidden');
  };
  reader.readAsDataURL(file);
});

reportForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideAlert(formAlert);
  duplicateHint.classList.add('hidden');

  if (!isLoggedIn()) {
    showAlert(formAlert, 'Please log in before submitting a report.', 'error');
    return;
  }

  const formData = new FormData();
  formData.append('itemName', document.getElementById('itemName').value.trim());
  formData.append('category', document.getElementById('category').value);
  formData.append('date', dateInput.value);
  formData.append('location', document.getElementById('location').value);
  formData.append('description', document.getElementById('description').value.trim());
  formData.append('contactInfo', contactInput.value.trim());
  formData.append('type', reportType);

  if (imageInput.files[0]) {
    formData.append('image', imageInput.files[0]);
  }

  submitBtn.disabled = true;
  submitBtn.textContent = 'Submitting...';

  try {
    const result = await apiRequest('/items', {
      method: 'POST',
      body: formData
    });

    showAlert(
      formAlert,
      `${result.message} Redirecting to item details...`,
      'success'
    );

    if (result.possibleMatches && result.possibleMatches.length > 0) {
      const names = result.possibleMatches.map((m) => `${escapeHtml(m.itemName)} (${escapeHtml(m.location)})`).join(', ');
      duplicateHint.innerHTML = `<strong>Possible Campus Match Found:</strong> ${names}. Check Browse Items!`;
      duplicateHint.classList.remove('hidden');
    }

    reportForm.reset();
    imagePreviewBox.classList.add('hidden');

    setTimeout(() => {
      window.location.href = `/item-details.html?id=${encodeURIComponent(result.data._id)}`;
    }, 1400);
  } catch (error) {
    showAlert(formAlert, error.message, 'error');
    submitBtn.disabled = false;
    submitBtn.textContent = `Submit ${reportType} Item Report`;
  }
});
