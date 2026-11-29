const fs = require('fs');
const path = require('path');
const Item = require('../models/Item');
const Claim = require('../models/Claim');

/**
 * Escape special regex characters in user search strings.
 */
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Helper to delete a local uploaded image file when replacing or deleting an item.
 */
const removeLocalImage = (imagePath) => {
  if (!imagePath || !imagePath.startsWith('/uploads/')) return;
  const fullPath = path.join(__dirname, '..', '..', imagePath.replace(/^\//, ''));
  if (fs.existsSync(fullPath)) {
    fs.unlink(fullPath, (err) => {
      if (err) console.warn(`Could not remove file ${fullPath}:`, err.message);
    });
  }
};

/**
 * @desc    Create a new Lost or Found item report
 * @route   POST /api/items
 * @access  Private
 */
const createItem = async (req, res, next) => {
  try {
    const { itemName, category, description, type, location, date, contactInfo } = req.body;

    if (!itemName || !category || !description || !type || !location || !date || !contactInfo) {
      return res.status(400).json({
        success: false,
        message: 'All required fields (itemName, category, description, type, location, date, contactInfo) must be provided.'
      });
    }

    if (!['Lost', 'Found'].includes(type)) {
      return res.status(400).json({
        success: false,
        message: 'Report type must be either "Lost" or "Found".'
      });
    }

    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid date.'
      });
    }

    const imagePath = req.file
      ? `/uploads/${req.file.filename}`
      : '/images/placeholder-item.svg';

    const item = await Item.create({
      itemName: itemName.trim(),
      category,
      description: description.trim(),
      type,
      location: location.trim(),
      date: parsedDate,
      image: imagePath,
      contactInfo: contactInfo.trim(),
      status: type,
      reportedBy: req.user._id
    });

    // Check for possible matching items of the opposite type (helpful duplicate/match alert)
    const oppositeType = type === 'Lost' ? 'Found' : 'Lost';
    const firstWord = itemName.trim().split(/\s+/)[0];
    const possibleMatches = firstWord
      ? await Item.find({
          type: oppositeType,
          status: oppositeType,
          category,
          itemName: { $regex: escapeRegex(firstWord), $options: 'i' }
        })
          .select('itemName location date status')
          .limit(3)
      : [];

    res.status(201).json({
      success: true,
      message: `${type} item reported successfully.`,
      data: item,
      possibleMatches
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all items with search, filter, and date sorting
 * @route   GET /api/items
 * @access  Public
 */
const getAllItems = async (req, res, next) => {
  try {
    const { search, category, location, type, status, sort, limit } = req.query;

    const query = {};

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [{ itemName: regex }, { description: regex }];
    }

    if (category && category.trim()) {
      query.category = category.trim();
    }

    if (location && location.trim()) {
      query.location = location.trim();
    }

    if (type && ['Lost', 'Found'].includes(type)) {
      query.type = type;
    }

    if (status && ['Lost', 'Found', 'Recovered'].includes(status)) {
      query.status = status;
    }

    // Custom feature: Sort by date (Newest First or Oldest First)
    const sortOption = sort === 'oldest' ? { date: 1, createdAt: 1 } : { date: -1, createdAt: -1 };

    let mongooseQuery = Item.find(query)
      .populate('reportedBy', 'name email')
      .sort(sortOption);

    const parsedLimit = parseInt(limit, 10);
    if (!Number.isNaN(parsedLimit) && parsedLimit > 0) {
      mongooseQuery = mongooseQuery.limit(parsedLimit);
    }

    const items = await mongooseQuery;

    res.status(200).json({
      success: true,
      count: items.length,
      data: items
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single item details by ID
 * @route   GET /api/items/:id
 * @access  Public
 */
const getItemById = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id).populate('reportedBy', 'name email');

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item report not found.'
      });
    }

    res.status(200).json({
      success: true,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get items reported by the currently logged-in user
 * @route   GET /api/items/user/my-items
 * @access  Private
 */
const getMyItems = async (req, res, next) => {
  try {
    const items = await Item.find({ reportedBy: req.user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      data: items
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing item report (Owner or Admin only)
 * @route   PUT /api/items/:id
 * @access  Private
 */
const updateItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item report not found.'
      });
    }

    const isOwner = item.reportedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to edit this item report.'
      });
    }

    const { itemName, category, description, location, date, contactInfo, status } = req.body;

    if (itemName !== undefined) item.itemName = itemName.trim();
    if (category !== undefined) item.category = category;
    if (description !== undefined) item.description = description.trim();
    if (location !== undefined) item.location = location.trim();
    if (contactInfo !== undefined) item.contactInfo = contactInfo.trim();

    if (date !== undefined) {
      const parsedDate = new Date(date);
      if (Number.isNaN(parsedDate.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Invalid date format.'
        });
      }
      item.date = parsedDate;
    }

    if (status !== undefined) {
      if (!['Lost', 'Found', 'Recovered'].includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Status must be Lost, Found, or Recovered.'
        });
      }
      item.status = status;
    }

    if (req.file) {
      removeLocalImage(item.image);
      item.image = `/uploads/${req.file.filename}`;
    }

    const updatedItem = await item.save();

    res.status(200).json({
      success: true,
      message: 'Item report updated successfully.',
      data: updatedItem
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an item's status (Lost, Found, or Recovered)
 * @route   PATCH /api/items/:id/status
 * @access  Private (Owner or Admin)
 */
const updateItemStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status || !['Lost', 'Found', 'Recovered'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be one of: Lost, Found, Recovered.'
      });
    }

    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item report not found.'
      });
    }

    const isOwner = item.reportedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update the status of this item.'
      });
    }

    item.status = status;
    await item.save();

    res.status(200).json({
      success: true,
      message: `Item status updated to ${status}.`,
      data: item
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an item report and its associated claims
 * @route   DELETE /api/items/:id
 * @access  Private (Owner or Admin)
 */
const deleteItem = async (req, res, next) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item report not found.'
      });
    }

    const isOwner = item.reportedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this item report.'
      });
    }

    removeLocalImage(item.image);
    await Claim.deleteMany({ item: item._id });
    await item.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Item report deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createItem,
  getAllItems,
  getItemById,
  getMyItems,
  updateItem,
  updateItemStatus,
  deleteItem
};
