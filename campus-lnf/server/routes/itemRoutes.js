/**
 * routes/itemRoutes.js — Item CRUD + matching endpoints
 * NOTE: /match/:keyword and /my must be defined BEFORE /:id to avoid route conflicts.
 */

const express = require('express');
const router = express.Router();
const {
  createItem,
  getItems,
  getItemById,
  deleteItem,
  updateItemStatus,
  getMatchedItems,
  getMyItems,
  getStats,
} = require('../controllers/itemController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// ── Specific routes (before /:id) ─────────────────────────────────────────────
router.get('/stats', getStats);
router.get('/my', protect, getMyItems);
router.get('/match/:keyword', getMatchedItems);

// ── General item routes ────────────────────────────────────────────────────────
router.get('/', getItems);
router.post('/', protect, upload.single('image'), createItem);

// ── Item by ID ─────────────────────────────────────────────────────────────────
router.get('/:id', getItemById);
router.delete('/:id', protect, deleteItem);
router.put('/:id/status', protect, updateItemStatus);

module.exports = router;
