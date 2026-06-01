const Return = require('../models/Return');
const ReturnItem = require('../models/ReturnItem');
const Notification = require('../models/Notification');

const VALID_TRANSITIONS = {
  Pending:      ['Approved', 'Rejected'],
  Approved:     ['In Transit'],
  'In Transit': ['Received'],
  Received:     ['Refunded'],
  Refunded:     [],
  Rejected:     [],
};

// @route   POST /api/returns
// @access  Private (customer)
const createReturn = async (req, res) => {
  try {
    const { orderId, reason, items } = req.body;

    if (!orderId || !reason || !items || items.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'orderId, reason, and at least one item are required.' 
      });
    }

    const validReasons = ['Defective', 'Wrong Item', 'Not as Described', 'Damaged in Shipping', 'No Longer Needed', 'Other'];
    if (!validReasons.includes(reason)) {
      return res.status(400).json({ 
        success: false, 
        message: `Invalid reason. Must be one of: ${validReasons.join(', ')}` 
      });
    }

    const newReturn = await Return.create({
      customerId: req.user.id,
      orderId,
      reason,
      status: 'Pending',
      returnId: 'RET-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    });

    const returnItems = await ReturnItem.insertMany(
      items.map(item => ({
        returnId: newReturn._id,
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        condition: item.condition || 'Unknown',
      }))
    );

    await Notification.create({
      recipientId: req.user.id,
      title: 'Return Request Submitted',
      message: `Your return request ${newReturn.returnId} has been submitted and is pending review.`,
      type: 'return_status',
      relatedReturnId: newReturn._id,
    });

    res.status(201).json({
      success: true,
      message: 'Return request created successfully.',
      data: { ...newReturn.toObject(), items: returnItems },
    });
  } catch (error) {
    console.error('createReturn error:', error);
    res.status(500).json({ success: false, message: 'Server error creating return.', error: error.message });
  }
};

// @route   GET /api/returns
// @access  Private
const getReturns = async (req, res) => {
  try {
    const filter = req.user.role === 'customer' ? { customerId: req.user.id } : {};

    const returns = await Return.find(filter)
      .populate('customerId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: returns.length,
      data: returns,
    });
  } catch (error) {
    console.error('getReturns error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching returns.', error: error.message });
  }
};

// @route   GET /api/returns/:id
// @access  Private
const getReturnById = async (req, res) => {
  try {
    const returnRequest = await Return.findById(req.params.id)
      .populate('customerId', 'name email');

    if (!returnRequest) {
      return res.status(404).json({ success: false, message: 'Return not found.' });
    }

    if (req.user.role === 'customer' && 
        returnRequest.customerId._id.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Access denied.' });
    }

    const items = await ReturnItem.find({ returnId: returnRequest._id });

    res.status(200).json({
      success: true,
      data: { ...returnRequest.toObject(), items },
    });
  } catch (error) {
    console.error('getReturnById error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching return.', error: error.message });
  }
};

// @route   PATCH /api/returns/:id/status
// @access  Private (admin/warehouse)
const updateReturnStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const returnRequest = await Return.findById(req.params.id);
    if (!returnRequest) {
      return res.status(404).json({ success: false, message: 'Return not found.' });
    }

    const allowedNext = VALID_TRANSITIONS[returnRequest.status];
    if (!allowedNext.includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: `Invalid transition. '${returnRequest.status}' can only move to: [${allowedNext.join(', ')}]` 
      });
    }

    // Set date fields based on status
    if (status === 'Approved') returnRequest.dateApproved = new Date();
    if (status === 'Refunded') returnRequest.dateRefunded = new Date();

    returnRequest.status = status;
    await returnRequest.save();

    await Notification.create({
      recipientId: returnRequest.customerId,
      title: 'Return Status Updated',
      message: `Your return request ${returnRequest.returnId} has been updated to '${status}'.`,
      type: 'return_status',
      relatedReturnId: returnRequest._id,
    });

    res.status(200).json({
      success: true,
      message: `Return status updated to '${status}'.`,
      data: returnRequest,
    });
  } catch (error) {
    console.error('updateReturnStatus error:', error);
    res.status(500).json({ success: false, message: 'Server error updating status.', error: error.message });
  }
};

// @route   DELETE /api/returns/:id
// @access  Private (admin only)
const deleteReturn = async (req, res) => {
  try {
    const returnRequest = await Return.findById(req.params.id);
    if (!returnRequest) {
      return res.status(404).json({ success: false, message: 'Return not found.' });
    }

    if (!['Pending', 'Rejected'].includes(returnRequest.status)) {
      return res.status(400).json({ 
        success: false, 
        message: 'Only Pending or Rejected returns can be deleted.' 
      });
    }

    await ReturnItem.deleteMany({ returnId: returnRequest._id });
    await returnRequest.deleteOne();

    res.status(200).json({ success: true, message: 'Return deleted successfully.' });
  } catch (error) {
    console.error('deleteReturn error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting return.', error: error.message });
  }
};

module.exports = { 
  createReturn, 
  getReturns, 
  getReturnById, 
  updateReturnStatus, 
  deleteReturn 
};