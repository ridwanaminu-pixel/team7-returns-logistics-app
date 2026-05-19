const express = require('express');
const router = express.Router();

// FR4: Inventory Management

// GET /api/inventory - Get all inventory data
router.get('/', (req, res) => {
  res.json({ message: 'Get inventory endpoint - controller pending' });
});

// PUT /api/inventory/:id - Update inventory quantities (warehouse disposition)
router.put('/:id', (req, res) => {
  res.json({ message: 'Update inventory endpoint - controller pending' });
});

module.exports = router;