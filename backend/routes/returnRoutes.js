const express = require('express');
const router = express.Router();
const {
  createReturn,
  getReturns,
  getReturnById,
  updateReturnStatus,
  deleteReturn,
} = require('../controllers/returnController');
const { protect, isAdmin, isAdminOrWarehouse } = require('../middleware/authMiddleware');

router.post('/', protect, createReturn);
router.get('/', protect, getReturns);
router.get('/:id', protect, getReturnById);
router.patch('/:id/status', protect, isAdminOrWarehouse, updateReturnStatus);
router.delete('/:id', protect, isAdmin, deleteReturn);

module.exports = router;