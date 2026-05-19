const mongoose = require('mongoose');

const shipmentTrackingSchema = new mongoose.Schema({
  trackingId: {
    type: String,
    required: true,
    unique: true
  },
  returnId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Return',
    required: true
  },
  carrier: {
    type: String,
    required: [true, 'Carrier name is required'],
    default: 'Standard Shipping'
  },
  currentLocation: {
    type: String,
    default: 'Awaiting Pickup'
  },
  status: {
    type: String,
    enum: ['Label Created', 'Picked Up', 'In Transit', 'Out for Delivery', 'Arrived at Local Facility', 'Delivered'],
    default: 'Label Created'
  },
  transitLogs: [{
    location: String,
    status: String,
    timestamp: {
      type: Date,
      default: Date.now
    },
    notes: String
  }],
  estimatedDelivery: {
    type: Date,
    default: null
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Auto-generate trackingId before saving
shipmentTrackingSchema.pre('save', function(next) {
  if (!this.trackingId) {
    this.trackingId = 'TRK-' + Date.now() + '-' + Math.floor(Math.random() * 10000);
  }
  this.lastUpdated = Date.now();
  next();
});

shipmentTrackingSchema.index({ trackingId: 1 });
shipmentTrackingSchema.index({ returnId: 1 });

module.exports = mongoose.model('ShipmentTracking', shipmentTrackingSchema);