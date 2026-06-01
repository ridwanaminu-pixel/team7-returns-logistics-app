const Return = require('../models/Return');
const Inventory = require('../models/Inventory');
const User = require('../models/User');
const ShipmentTracking = require('../models/ShipmentTracking');

// @route   GET /api/reports/summary
// @access  Private (admin only)
const getSummaryReport = async (req, res) => {
  try {
    const totalReturns = await Return.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'customer' });

    // Returns by status
    const returnsByStatus = await Return.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Returns by reason
    const returnsByReason = await Return.aggregate([
      { $group: { _id: '$reason', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // Total refund amount
    const refundData = await Return.aggregate([
      { $match: { status: 'Refunded' } },
      { $group: { _id: null, totalRefunded: { $sum: '$refundAmount' } } }
    ]);
    const totalRefunded = refundData[0]?.totalRefunded || 0;

    // Inventory summary
    const inventoryStats = await Inventory.aggregate([
      {
        $group: {
          _id: null,
          totalAvailable: { $sum: '$availableQuantity' },
          totalRefurbished: { $sum: '$refurbishedQuantity' },
          totalQuarantined: { $sum: '$quarantinedQuantity' },
          totalValue: { $sum: { $multiply: ['$availableQuantity', '$unitCost'] } }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalReturns,
        totalUsers,
        totalRefunded,
        returnsByStatus,
        returnsByReason,
        inventory: inventoryStats[0] || {
          totalAvailable: 0,
          totalRefurbished: 0,
          totalQuarantined: 0,
          totalValue: 0,
        },
      },
    });
  } catch (error) {
    console.error('getSummaryReport error:', error);
    res.status(500).json({ success: false, message: 'Server error generating report.', error: error.message });
  }
};

// @route   GET /api/reports/returns-over-time
// @access  Private (admin only)
const getReturnsOverTime = async (req, res) => {
  try {
    const { period } = req.query; // 'daily', 'monthly'

    const groupBy = period === 'daily'
      ? { year: { $year: '$dateInitiated' }, month: { $month: '$dateInitiated' }, day: { $dayOfMonth: '$dateInitiated' } }
      : { year: { $year: '$dateInitiated' }, month: { $month: '$dateInitiated' } };

    const returnsOverTime = await Return.aggregate([
      { $group: { _id: groupBy, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    res.status(200).json({ success: true, data: returnsOverTime });
  } catch (error) {
    console.error('getReturnsOverTime error:', error);
    res.status(500).json({ success: false, message: 'Server error generating report.', error: error.message });
  }
};

// @route   GET /api/reports/processing-time
// @access  Private (admin only)
const getProcessingTimeReport = async (req, res) => {
  try {
    const processed = await Return.find({
      status: 'Refunded',
      dateInitiated: { $exists: true },
      dateRefunded: { $exists: true },
    }).select('returnId dateInitiated dateRefunded refundAmount');

    const withDuration = processed.map(r => ({
      returnId: r.returnId,
      dateInitiated: r.dateInitiated,
      dateRefunded: r.dateRefunded,
      refundAmount: r.refundAmount,
      daysToProcess: Math.ceil(
        (new Date(r.dateRefunded) - new Date(r.dateInitiated)) / (1000 * 60 * 60 * 24)
      ),
    }));

    const avgDays = withDuration.length
      ? (withDuration.reduce((sum, r) => sum + r.daysToProcess, 0) / withDuration.length).toFixed(1)
      : 0;

    res.status(200).json({
      success: true,
      data: {
        averageProcessingDays: avgDays,
        totalProcessed: withDuration.length,
        records: withDuration,
      },
    });
  } catch (error) {
    console.error('getProcessingTimeReport error:', error);
    res.status(500).json({ success: false, message: 'Server error generating report.', error: error.message });
  }
};

module.exports = { getSummaryReport, getReturnsOverTime, getProcessingTimeReport };