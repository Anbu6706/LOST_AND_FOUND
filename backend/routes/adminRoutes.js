const express = require('express');
const router = express.Router();
const { protect, requireAdmin } = require('../middleware/authMiddleware');
const {
  getDashboardStats,
  getAllItemsAdmin,
  getAllClaimsAdmin
} = require('../controllers/adminController');
const { updateItemStatus, deleteItem } = require('../controllers/itemController');
const { updateClaimStatus } = require('../controllers/claimController');

// Protect all admin routes with JWT + admin role check
router.use(protect, requireAdmin);

router.get('/stats', getDashboardStats);
router.get('/items', getAllItemsAdmin);
router.get('/claims', getAllClaimsAdmin);
router.patch('/items/:id/status', updateItemStatus);
router.delete('/items/:id', deleteItem);
router.patch('/claims/:id/status', updateClaimStatus);

module.exports = router;
