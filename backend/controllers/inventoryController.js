const Inventory = require('../models/Inventory');
const ReturnItem = require('../models/ReturnItem');

// @route   GET /api/inventory
// @access  Private (admin/warehouse)
const getInventory = async (req, res) => {
  try {
    const { productId, sku } = req.query;
    const filter = {};
    if (productId) filter.productId = productId;
    if (sku) filter.sku = sku;

    const inventory = await Inventory.find(filter).sort({ lastRestocked: -1 });

    res.status(200).json({
      success: true,
      count: inventory.length,
      data: inventory,
    });
  } catch (error) {
    console.error('getInventory error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching inventory.', error: error.message });
  }
};

// @route   GET /api/inventory/:id
// @access  Private (admin/warehouse)
const getInventoryById = async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Inventory item not found.' });
    }
    res.status(200).json({ success: true, data: item });
  } catch (error) {
    console.error('getInventoryById error:', error);
    res.status(500).json({ success: false, message: 'Server error fetching inventory item.', error: error.message });
  }
};

// @route   POST /api/inventory
// @access  Private (admin/warehouse)
const createInventoryItem = async (req, res) => {
  try {
    const { productId, productName, sku, availableQuantity, refurbishedQuantity, quarantinedQuantity, unitCost } = req.body;

    if (!productId || !productName || !sku) {
      return res.status(400).json({ 
        success: false, 
        message: 'productId, productName, and sku are required.' 
      });
    }

    const existing = await Inventory.findOne({ $or: [{ productId }, { sku }] });
    if (existing) {
      return res.status(409).json({ 
        success: false, 
        message: 'An inventory item with this productId or sku already exists.' 
      });
    }

    const item = await Inventory.create({
      productId,
      productName,
      sku,
      availableQuantity: availableQuantity || 0,
      refurbishedQuantity: refurbishedQuantity || 0,
      quarantinedQuantity: quarantinedQuantity || 0,
      unitCost: unitCost || 0,
      lastRestocked: new Date(),
    });

    res.status(201).json({
      success: true,
      message: 'Inventory item created successfully.',
      data: item,
    });
  } catch (error) {
    console.error('createInventoryItem error:', error);
    res.status(500).json({ success: false, message: 'Server error creating inventory item.', error: error.message });
  }
};

// @route   PATCH /api/inventory/:id
// @access  Private (admin/warehouse)
const updateInventoryItem = async (req, res) => {
  try {
    const { availableQuantity, refurbishedQuantity, quarantinedQuantity, unitCost, productName } = req.body;

    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Inventory item not found.' });
    }

    if (productName !== undefined) item.productName = productName;
    if (availableQuantity !== undefined) item.availableQuantity = availableQuantity;
    if (refurbishedQuantity !== undefined) item.refurbishedQuantity = refurbishedQuantity;
    if (quarantinedQuantity !== undefined) item.quarantinedQuantity = quarantinedQuantity;
    if (unitCost !== undefined) item.unitCost = unitCost;
    item.lastRestocked = new Date();

    await item.save();

    res.status(200).json({
      success: true,
      message: 'Inventory item updated successfully.',
      data: item,
    });
  } catch (error) {
    console.error('updateInventoryItem error:', error);
    res.status(500).json({ success: false, message: 'Server error updating inventory item.', error: error.message });
  }
};

// @route   PATCH /api/inventory/:id/disposition
// @access  Private (admin/warehouse)
// Processes a returned item — moves quantity between buckets based on condition
const processDisposition = async (req, res) => {
  try {
    const { returnItemId, disposition } = req.body;

    const validDispositions = ['New', 'Refurbished', 'Damaged'];
    if (!validDispositions.includes(disposition)) {
      return res.status(400).json({ 
        success: false, 
        message: `Invalid disposition. Must be one of: ${validDispositions.join(', ')}` 
      });
    }

    const returnItem = await ReturnItem.findById(returnItemId);
    if (!returnItem) {
      return res.status(404).json({ success: false, message: 'Return item not found.' });
    }

    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Inventory item not found.' });
    }

    // Move quantity to correct bucket based on disposition
    const qty = returnItem.quantity;
    if (disposition === 'New' || disposition === 'Refurbished') {
      if (disposition === 'New') item.availableQuantity += qty;
      if (disposition === 'Refurbished') item.refurbishedQuantity += qty;
      item.quarantinedQuantity = Math.max(0, item.quarantinedQuantity - qty);
    } else {
      // Damaged — stays in quarantine
      item.quarantinedQuantity += qty;
    }

    // Update the return item condition
    returnItem.condition = disposition;
    returnItem.inspectedAt = new Date();
    await returnItem.save();
    await item.save();

    res.status(200).json({
      success: true,
      message: `Item disposition set to '${disposition}'. Inventory updated.`,
      data: item,
    });
  } catch (error) {
    console.error('processDisposition error:', error);
    res.status(500).json({ success: false, message: 'Server error processing disposition.', error: error.message });
  }
};

// @route   DELETE /api/inventory/:id
// @access  Private (admin only)
const deleteInventoryItem = async (req, res) => {
  try {
    const item = await Inventory.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Inventory item not found.' });
    }
    await item.deleteOne();
    res.status(200).json({ success: true, message: 'Inventory item deleted successfully.' });
  } catch (error) {
    console.error('deleteInventoryItem error:', error);
    res.status(500).json({ success: false, message: 'Server error deleting inventory item.', error: error.message });
  }
};

module.exports = { getInventory, getInventoryById, createInventoryItem, updateInventoryItem, processDisposition, deleteInventoryItem };