const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema({
  item: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Item',
    required: [true, 'Item reference is required.']
  },
  claimant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Claimant user reference is required.']
  },
  message: {
    type: String,
    required: [true, 'Claim message is required.'],
    trim: true,
    maxlength: [400, 'Message cannot exceed 400 characters.']
  },
  proofDetails: {
    type: String,
    required: [true, 'Proof / verification details are required.'],
    trim: true,
    maxlength: [250, 'Proof details cannot exceed 250 characters.']
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected'],
    default: 'Pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Claim', claimSchema);
