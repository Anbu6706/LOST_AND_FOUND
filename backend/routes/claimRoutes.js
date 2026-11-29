const express = require('express');
const router = express.Router();
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const {
  createClaim,
  getMyClaims,
  getIncomingClaims,
  getClaimsForItem,
  updateClaimStatus
} = require('../controllers/claimController');

router.get('/my-claims', protect, getMyClaims);
router.get('/incoming', protect, getIncomingClaims);
router.get('/item/:itemId', optionalAuth, getClaimsForItem);

router.post('/', protect, createClaim);
router.patch('/:id/status', protect, updateClaimStatus);

module.exports = router;
