const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  productId: {
    type: String,
    required: [true, 'Product ID is required'],
    unique: true
  },
  productName: {
    type: String,
    required: true
  },
  sku: {
    type: String,
    required: true,
    unique: true
  },
  availableQuantity: {
    type: Number,
    default: 0,
    min: [0, 'Available quantity cannot be negative']
  },
  refurbishedQuantity: {
    type: Number,
    default: 0,
    min: [0, 'Refurbished quantity cannot be negative']
  },
  quarantinedQuantity: {
    type: Number,
    default: 0,
    min: [0, 'Quarantined quantity cannot be negative']
  },
  unitCost: {
    type: Number,
    default: 0
  },
  lastRestocked: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

inventorySchema.index({ productId: 1 });
inventorySchema.index({ sku: 1 });

module.exports = mongoose.model('Inventory', inventorySchema);