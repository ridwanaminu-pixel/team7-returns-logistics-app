const express = require('express');
const router = express.Router();
const { getInventory, getInventoryById, createInventoryItem, updateInventoryItem, processDisposition, deleteInventoryItem } = require('../controllers/inventoryController');
const { protect, isAdmin, isAdminOrWarehouse } = require('../middleware/authMiddleware');

router.get('/', protect, isAdminOrWarehouse, getInventory);
router.get('/:id', protect, isAdminOrWarehouse, getInventoryById);
router.post('/', protect, isAdminOrWarehouse, createInventoryItem);
router.patch('/:id', protect, isAdminOrWarehouse, updateInventoryItem);
router.patch('/:id/disposition', protect, isAdminOrWarehouse, processDisposition);
router.delete('/:id', protect, isAdmin, deleteInventoryItem);

module.exports = router;