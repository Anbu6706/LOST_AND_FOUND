const User = require('../models/User');
const Item = require('../models/Item');
const Claim = require('../models/Claim');

/**
 * @desc    Get summary statistics for the Admin Dashboard
 * @route   GET /api/admin/stats
 * @access  Private (Admin only)
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalItems,
      lostItems,
      foundItems,
      recoveredItems,
      totalClaims,
      pendingClaims,
      approvedClaims,
      categoryAggregation
    ] = await Promise.all([
      User.countDocuments(),
      Item.countDocuments(),
      Item.countDocuments({ status: 'Lost' }),
      Item.countDocuments({ status: 'Found' }),
      Item.countDocuments({ status: 'Recovered' }),
      Claim.countDocuments(),
      Claim.countDocuments({ status: 'Pending' }),
      Claim.countDocuments({ status: 'Approved' }),
      Item.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ])
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalItems,
        lostItems,
        foundItems,
        recoveredItems,
        totalClaims,
        pendingClaims,
        approvedClaims,
        categoryBreakdown: categoryAggregation.map((entry) => ({
          category: entry._id,
          count: entry.count
        }))
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all items for admin moderation
 * @route   GET /api/admin/items
 * @access  Private (Admin only)
 */
const getAllItemsAdmin = async (req, res, next) => {
  try {
    const items = await Item.find()
      .populate('reportedBy', 'name email role')
      .sort({ createdAt: -1 });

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
 * @desc    Get all claims for admin moderation
 * @route   GET /api/admin/claims
 * @access  Private (Admin only)
 */
const getAllClaimsAdmin = async (req, res, next) => {
  try {
    const claims = await Claim.find()
      .populate('item', 'itemName type status location')
      .populate('claimant', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: claims.length,
      data: claims
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAllItemsAdmin,
  getAllClaimsAdmin
};
