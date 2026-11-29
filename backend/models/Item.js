const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  itemName: {
    type: String,
    required: [true, 'Item name is required.'],
    trim: true,
    maxlength: [100, 'Item name cannot exceed 100 characters.']
  },
  category: {
    type: String,
    required: [true, 'Item category is required.'],
    enum: [
      'Electronics',
      'ID Card & Wallet',
      'Books & Stationery',
      'Keys',
      'Bags & Accessories',
      'Other'
    ]
  },
  description: {
    type: String,
    required: [true, 'Description is required.'],
    trim: true,
    maxlength: [600, 'Description cannot exceed 600 characters.']
  },
  type: {
    type: String,
    required: [true, 'Report type (Lost or Found) is required.'],
    enum: ['Lost', 'Found']
  },
  location: {
    type: String,
    required: [true, 'Campus location is required.'],
    trim: true,
    maxlength: [120, 'Location cannot exceed 120 characters.']
  },
  date: {
    type: Date,
    required: [true, 'Date lost or found is required.']
  },
  image: {
    type: String,
    default: '/images/placeholder-item.svg'
  },
  contactInfo: {
    type: String,
    required: [true, 'Contact information is required.'],
    trim: true,
    maxlength: [120, 'Contact info cannot exceed 120 characters.']
  },
  status: {
    type: String,
    enum: ['Lost', 'Found', 'Recovered'],
    default: function () {
      return this.type || 'Lost';
    }
  },
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Item', itemSchema);
