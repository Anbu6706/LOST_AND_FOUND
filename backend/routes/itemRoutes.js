const express = require('express');
const router = express.Router();
const upload = require('../config/upload');
const { protect } = require('../middleware/authMiddleware');
const {
  createItem,
  getAllItems,
  getItemById,
  getMyItems,
  updateItem,
  updateItemStatus,
  deleteItem
} = require('../controllers/itemController');

// Private user route MUST come before /:id
router.get('/user/my-items', protect, getMyItems);

// Public item listing and detail routes
router.get('/', getAllItems);
router.get('/:id', getItemById);

// Protected item CRUD routes
router.post('/', protect, upload.single('image'), createItem);
router.put('/:id', protect, upload.single('image'), updateItem);
router.patch('/:id/status', protect, updateItemStatus);
router.delete('/:id', protect, deleteItem);

module.exports = router;
