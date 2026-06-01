const express = require('express');
const router = express.Router();
const {
  createTracking,
  getTrackingByReturn,
  updateTrackingStatus,
  getAllTracking,
} = require('../controllers/trackingController');
const { protect, isAdminOrWarehouse } = require('../middleware/authMiddleware');

router.post('/', protect, isAdminOrWarehouse, createTracking);
router.get('/', protect, isAdminOrWarehouse, getAllTracking);
router.get('/:returnId', protect, getTrackingByReturn);
router.patch('/:id/update', protect, isAdminOrWarehouse, updateTrackingStatus);

module.exports = router;