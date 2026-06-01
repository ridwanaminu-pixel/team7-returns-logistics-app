const ShipmentTracking = require('../models/ShipmentTracking');
const Return = require('../models/Return');
const Notification = require('../models/Notification');

// @route   POST /api/tracking
// @access  Private (admin/warehouse)
const createTracking = async (req, res) => {
  try {
    const { returnId, carrier, estimatedDelivery, currentLocation } = req.body;

    if (!returnId || !carrier) {
      return res.status(400).json({ 
        success: false, 
        message: 'returnId and carrier are required.' 
      });
    }

    const returnRequest = await Return.findById(returnId);
    if (!returnRequest) {
      return res.status(404).json({ success: false, message: 'Return not found.' });
    }

    const tracking = await ShipmentTracking.create({
      returnId,
      carrier,
      currentLocation: currentLocation || 'Awaiting Pickup',
      estimatedDelivery: estimatedDelivery || null,
      status: 'Label Created',
      trackingId: 'TRK-' + Date.now() + '-' + Math.floor(Math.random() * 10000),
      transitLogs: [{
        status: 'Label Created',
        location: currentLocation || 'Origin',
        timestamp: new Date(),
        notes: 'Shipment label created',
      }],
    });

    // Update return status to In Transit
    returnRequest.status = 'In Transit';
    await returnRequest.save();

    await Notification.create({
      recipientId: returnRequest.customerId,
      title: 'Shipment Tracking Created',
      message: `Your return shipment is now being tracked. Carrier: ${carrier}, Tracking ID: ${tracking.trackingId}`,
      type: 'shipment_update',
      relatedReturnId: returnRequest._id,
    });

    res.status(201).json({
      success: true,
      message: 'Tracking created successfully.',
      data: tracking,
    });
  } catch (error) {
    console.error('createTracking error:', error);
    res.status(500).json({ success: false, message: 'Server error creating tracking.', error: error.message });
  }
};

// @route   GET /api/tracking/:returnId
// @access  Private
const getTrackingByReturn = async (req, res) => {
  try {
    const tracking = await ShipmentTracking.findOne({ returnId: req.params.returnId })
      .populate('returnId');

    if (!tracking) {
      return res.status(404).json({ success: false, message: 'Tracking not found for this return.' });
    }

    res.status(200).json({ success: true, data: tracking });
  } catch (error) {
    console.error('getTrackingByReturn error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching tracking.', error: error.message });
  }
};

// @route   PATCH /api/tracking/:id/update
// @access  Private (admin/warehouse)
const updateTrackingStatus = async (req, res) => {
  try {
    const { status, location, notes } = req.body;

    const validStatuses = ['Label Created', 'Picked Up', 'In Transit', 'Out for Delivery', 'Arrived at Local Facility', 'Delivered'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ 
        success: false, 
        message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` 
      });
    }

    const tracking = await ShipmentTracking.findById(req.params.id);
    if (!tracking) {
      return res.status(404).json({ success: false, message: 'Tracking record not found.' });
    }

    // Add to transit logs
    tracking.transitLogs.push({
      status,
      location: location || 'Unknown',
      timestamp: new Date(),
      notes: notes || '',
    });

    tracking.status = status;
    tracking.currentLocation = location || tracking.currentLocation;
    await tracking.save();

    // Notify customer
    const returnRequest = await Return.findById(tracking.returnId);
    if (returnRequest) {
      await Notification.create({
        recipientId: returnRequest.customerId,
        title: 'Shipment Update',
        message: `Your shipment status: '${status}'. Location: ${location || 'Unknown'}`,
        type: 'shipment_update',
        relatedReturnId: returnRequest._id,
      });
    }

    res.status(200).json({
      success: true,
      message: 'Tracking updated successfully.',
      data: tracking,
    });
  } catch (error) {
    console.error('updateTrackingStatus error:', error);
    res.status(500).json({ success: false, message: 'Server error updating tracking.', error: error.message });
  }
};

// @route   GET /api/tracking
// @access  Private (admin/warehouse)
const getAllTracking = async (req, res) => {
  try {
    const tracking = await ShipmentTracking.find()
      .populate('returnId')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tracking.length,
      data: tracking,
    });
  } catch (error) {
    console.error('getAllTracking error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching tracking.', error: error.message });
  }
};

module.exports = { createTracking, getTrackingByReturn, updateTrackingStatus, getAllTracking };