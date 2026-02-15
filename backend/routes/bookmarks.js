const express = require('express');
const {
    getAllBookmarks,
    createBookmark,
    updateBookmarkById,
    deleteBookmarkById,
} = require('../controllers/bookmarkController');

const router = express.Router();

// GET /bookmarks         — list all (optional ?tag= filter)
router.get('/', getAllBookmarks);

// POST /bookmarks        — create a new bookmark
router.post('/', createBookmark);

// PUT /bookmarks/:id     — update an existing bookmark
router.put('/:id', updateBookmarkById);

// DELETE /bookmarks/:id  — delete a bookmark
router.delete('/:id', deleteBookmarkById);

module.exports = router;
