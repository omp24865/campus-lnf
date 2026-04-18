/**
 * controllers/itemController.js
 * Handles CRUD for items + auto-match suggestion feature.
 */

const Item = require('../models/Item');
const path = require('path');
const fs = require('fs');

// ─── @desc    Create a new item (lost or found)
// ─── @route   POST /api/items
// ─── @access  Private
const createItem = async (req, res) => {
  try {
    const { title, description, category, location, date } = req.body;

    // Validate required fields
    if (!title || !description || !category || !location || !date) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Build image path if a file was uploaded
    const imagePath = req.file ? `/uploads/${req.file.filename}` : null;

    const item = await Item.create({
      title,
      description,
      category,
      location,
      date: new Date(date),
      image: imagePath,
      userId: req.user._id,
    });

    // Populate user info for the response
    await item.populate('userId', 'name email');

    res.status(201).json({ message: 'Item posted successfully', item });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── @desc    Get all items with optional filters & search
// ─── @route   GET /api/items?category=lost&location=library&search=wallet
// ─── @access  Public
const getItems = async (req, res) => {
  try {
    const { category, location, search } = req.query;
    const filter = {};

    // Category filter
    if (category && ['lost', 'found'].includes(category)) {
      filter.category = category;
    }

    // Location filter (case-insensitive partial match)
    if (location) {
      filter.location = { $regex: location, $options: 'i' };
    }

    // Keyword search across title and description
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const items = await Item.find(filter)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({ count: items.length, items });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── @desc    Get single item by ID
// ─── @route   GET /api/items/:id
// ─── @access  Public
const getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate('userId', 'name email');

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    res.status(200).json({ item });
  } catch (error) {
    // Handle invalid MongoDB ObjectId
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid item ID' });
    }
    res.status(500).json({ message: error.message });
  }
};

// ─── @desc    Delete an item (only by owner)
// ─── @route   DELETE /api/items/:id
// ─── @access  Private
const deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    // Ownership check
    if (item.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this item' });
    }

    // Remove associated image file if it exists
    if (item.image) {
      const filePath = path.join(__dirname, '..', item.image);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await item.deleteOne();
    res.status(200).json({ message: 'Item deleted successfully' });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid item ID' });
    }
    res.status(500).json({ message: error.message });
  }
};

// ─── @desc    Update item status (open → claimed)
// ─── @route   PUT /api/items/:id/status
// ─── @access  Private
const updateItemStatus = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }

    // Only owner can update status
    if (item.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this item' });
    }

    const { status } = req.body;
    if (!['open', 'claimed'].includes(status)) {
      return res.status(400).json({ message: 'Status must be "open" or "claimed"' });
    }

    item.status = status;
    await item.save();
    await item.populate('userId', 'name email');

    res.status(200).json({ message: `Item marked as ${status}`, item });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid item ID' });
    }
    res.status(500).json({ message: error.message });
  }
};

// ─── @desc    Auto-match: find opposite-category items by keyword
// ─── @route   GET /api/items/match/:keyword?category=lost
// ─── @access  Public
// ─── Logic:
//     If the posted item is "lost" → search "found" items matching the keyword
//     If the posted item is "found" → search "lost" items matching the keyword
const getMatchedItems = async (req, res) => {
  try {
    const { keyword } = req.params;
    const { category, location } = req.query;

    if (!keyword) {
      return res.status(400).json({ message: 'Keyword is required' });
    }

    // Opposite category
    const oppositeCategory = category === 'lost' ? 'found' : 'lost';

    // Build match filter
    const filter = {
      category: oppositeCategory,
      status: 'open',
      $or: [
        { title: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
      ],
    };

    // Optional: boost results from same location
    const matches = await Item.find(filter)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    // Sort: items from same/similar location come first
    if (location) {
      matches.sort((a, b) => {
        const aMatch = a.location.toLowerCase().includes(location.toLowerCase()) ? -1 : 1;
        const bMatch = b.location.toLowerCase().includes(location.toLowerCase()) ? -1 : 1;
        return aMatch - bMatch;
      });
    }

    res.status(200).json({
      keyword,
      oppositeCategory,
      count: matches.length,
      matches,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── @desc    Get items posted by the logged-in user
// ─── @route   GET /api/items/my
// ─── @access  Private
const getMyItems = async (req, res) => {
  try {
    const items = await Item.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ count: items.length, items });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── @desc    Get aggregate stats (for hero banner)
// ─── @route   GET /api/items/stats
// ─── @access  Public
const getStats = async (_req, res) => {
  try {
    const [total, lost, found, claimed] = await Promise.all([
      Item.countDocuments({}),
      Item.countDocuments({ category: 'lost', status: 'open' }),
      Item.countDocuments({ category: 'found', status: 'open' }),
      Item.countDocuments({ status: 'claimed' }),
    ]);
    res.status(200).json({ total, lost, found, claimed });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createItem,
  getItems,
  getItemById,
  deleteItem,
  updateItemStatus,
  getMatchedItems,
  getMyItems,
  getStats,
};
