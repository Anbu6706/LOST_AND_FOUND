const Claim = require('../models/Claim');
const Item = require('../models/Item');

/**
 * @desc    Submit a claim / recovery request on an item
 * @route   POST /api/claims
 * @access  Private
 */
const createClaim = async (req, res, next) => {
  try {
    const { itemId, message, proofDetails } = req.body;

    if (!itemId || !message || !proofDetails) {
      return res.status(400).json({
        success: false,
        message: 'Please provide itemId, message, and proofDetails.'
      });
    }

    const item = await Item.findById(itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'The item you are trying to claim was not found.'
      });
    }

    if (item.reportedBy.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot submit a claim on your own item report.'
      });
    }

    if (item.status === 'Recovered') {
      return res.status(400).json({
        success: false,
        message: 'This item has already been marked as Recovered.'
      });
    }

    const existingPendingClaim = await Claim.findOne({
      item: itemId,
      claimant: req.user._id,
      status: 'Pending'
    });

    if (existingPendingClaim) {
      return res.status(409).json({
        success: false,
        message: 'You already have a pending claim for this item.'
      });
    }

    const claim = await Claim.create({
      item: itemId,
      claimant: req.user._id,
      message: message.trim(),
      proofDetails: proofDetails.trim(),
      status: 'Pending'
    });

    const populatedClaim = await Claim.findById(claim._id)
      .populate('item', 'itemName type status location')
      .populate('claimant', 'name email');

    res.status(201).json({
      success: true,
      message: 'Claim submitted successfully. The reporter will review your details.',
      data: populatedClaim
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all claims submitted by the logged-in user
 * @route   GET /api/claims/my-claims
 * @access  Private
 */
const getMyClaims = async (req, res, next) => {
  try {
    const claims = await Claim.find({ claimant: req.user._id })
      .populate('item', 'itemName type status location date')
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

/**
 * @desc    Get incoming claims for items reported by the logged-in user
 * @route   GET /api/claims/incoming
 * @access  Private
 */
const getIncomingClaims = async (req, res, next) => {
  try {
    const myItems = await Item.find({ reportedBy: req.user._id }).select('_id');
    const myItemIds = myItems.map((item) => item._id);

    const claims = await Claim.find({ item: { $in: myItemIds } })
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

/**
 * @desc    Get claims for a specific item (owner/admin sees all; others see only their own)
 * @route   GET /api/claims/item/:itemId
 * @access  Public / Optional Auth
 */
const getClaimsForItem = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(200).json({
        success: true,
        count: 0,
        data: []
      });
    }

    const item = await Item.findById(req.params.itemId);
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found.'
      });
    }

    const isOwner = item.reportedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    const filter = isOwner || isAdmin
      ? { item: item._id }
      : { item: item._id, claimant: req.user._id };

    const claims = await Claim.find(filter)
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

/**
 * @desc    Approve or reject a claim (Item owner or Admin only)
 * @route   PATCH /api/claims/:id/status
 * @access  Private
 */
const updateClaimStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!status || !['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Claim status must be either "Approved" or "Rejected".'
      });
    }

    const claim = await Claim.findById(req.params.id).populate('item');
    if (!claim) {
      return res.status(404).json({
        success: false,
        message: 'Claim not found.'
      });
    }

    if (!claim.item) {
      return res.status(404).json({
        success: false,
        message: 'Associated item no longer exists.'
      });
    }

    const isOwner = claim.item.reportedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to review this claim.'
      });
    }

    claim.status = status;
    await claim.save();

    // Automatically mark the item as Recovered when a claim is approved
    if (status === 'Approved') {
      await Item.findByIdAndUpdate(claim.item._id, { status: 'Recovered' });
    }

    res.status(200).json({
      success: true,
      message: `Claim ${status.toLowerCase()} successfully.`,
      data: claim
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createClaim,
  getMyClaims,
  getIncomingClaims,
  getClaimsForItem,
  updateClaimStatus
};
