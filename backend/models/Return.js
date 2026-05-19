const mongoose = require('mongoose');

const returnSchema = new mongoose.Schema({
  returnId: {
    type: String,
    required: true,
    unique: true
  },
  orderId: {
    type: String,
    required: [true, 'Order ID is required']
  },
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  reason: {
    type: String,
    required: [true, 'Return reason is required'],
    enum: ['Defective', 'Wrong Item', 'Not as Described', 'Damaged in Shipping', 'No Longer Needed', 'Other']
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved', 'Rejected', 'In Transit', 'Received', 'Refunded'],
    default: 'Pending',
    required: true
  },
  rejectionReason: {
    type: String,
    default: null
  },
  refundAmount: {
    type: Number,
    default: 0
  },
  dateInitiated: {
    type: Date,
    default: Date.now
  },
  dateApproved: {
    type: Date,
    default: null
  },
  dateRefunded: {
    type: Date,
    default: null
  }
}, { timestamps: true });

// Auto-generate returnId before saving
returnSchema.pre('save', function(next) {
  if (!this.returnId) {
    this.returnId = 'RET-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
  }
  next();
});

// Indexes for performance (per SRS NFR-Scalability)
returnSchema.index({ customerId: 1, status: 1 });
returnSchema.index({ returnId: 1 });

module.exports = mongoose.model('Return', returnSchema);