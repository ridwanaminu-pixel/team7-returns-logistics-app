const mongoose = require('mongoose');

const returnItemSchema = new mongoose.Schema({
  returnId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Return',
    required: true
  },
  productId: {
    type: String,
    required: [true, 'Product ID is required']
  },
  productName: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1']
  },
  condition: {
    type: String,
    enum: ['New', 'Refurbished', 'Damaged', 'Pending Inspection'],
    default: 'Pending Inspection'
  },
  notes: {
    type: String,
    default: ''
  },
  inspectedAt: {
    type: Date,
    default: null
  },
  inspectedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  }
}, { timestamps: true });

returnItemSchema.index({ returnId: 1 });

module.exports = mongoose.model('ReturnItem', returnItemSchema);