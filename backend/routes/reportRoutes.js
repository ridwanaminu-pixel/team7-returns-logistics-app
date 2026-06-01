const express = require('express');
const router = express.Router();
const { getSummaryReport, getReturnsOverTime, getProcessingTimeReport } = require('../controllers/reportController');
const { protect, isAdmin } = require('../middleware/authMiddleware');

router.get('/summary', protect, isAdmin, getSummaryReport);
router.get('/returns-over-time', protect, isAdmin, getReturnsOverTime);
router.get('/processing-time', protect, isAdmin, getProcessingTimeReport);

module.exports = router;