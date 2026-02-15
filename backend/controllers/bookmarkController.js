const { readBookmarks, writeBookmarks } = require('../utils/storage');
const { validateBookmark } = require('../utils/validate');
const { v4: uuidv4 } = require('uuid');

/**
 * Get all bookmarks, optionally filtered by tag.
 */
function getAllBookmarks(req, res) {
    try {
        let bookmarks = readBookmarks();
        const { tag } = req.query;

        if (tag) {
            bookmarks = bookmarks.filter(bm =>
                bm.tags?.some(t => t.toLowerCase() === tag.toLowerCase())
            );
        }

        res.json(bookmarks);
    } catch (err) {
        res.status(500).json({ error: 'Failed to read bookmarks.' });
    }
}

/**
 * Create a new bookmark.
 * Returns 201 on success, 400 on validation error.
 */
function createBookmark(req, res) {
    try {
        const { valid, errors } = validateBookmark(req.body, false);
        if (!valid) return res.status(400).json({ error: errors.join(' ') });

        const bookmarks = readBookmarks();
        const { url, title, description = '', tags = [] } = req.body;

        // Sanitize tags: lowercase, trim, strip special chars, remove duplicates, remove empties
        const sanitizedTags = [...new Set(
            tags
                .map(t => t.trim().toLowerCase().replace(/[^a-z0-9\-_ ]/g, ''))
                .filter(Boolean)
        )];

        const newBookmark = {
            id: uuidv4(),
            url: url.trim(),
            title: title.trim(),
            description: description.trim(),
            tags: sanitizedTags,
            createdAt: new Date().toISOString(),
        };

        bookmarks.unshift(newBookmark);
        writeBookmarks(bookmarks);
        res.status(201).json(newBookmark);
    } catch (err) {
        res.status(500).json({ error: 'Failed to create bookmark.' });
    }
}

/**
 * Update an existing bookmark by ID.
 * Returns 200 on success, 400 on validation error, 404 if not found.
 */
function updateBookmarkById(req, res) {
    try {
        const { valid, errors } = validateBookmark(req.body, true);
        if (!valid) return res.status(400).json({ error: errors.join(' ') });

        const bookmarks = readBookmarks();
        const index = bookmarks.findIndex(bm => bm.id === req.params.id);
        if (index === -1) return res.status(404).json({ error: 'Bookmark not found.' });

        const updates = {};
        if (req.body.url !== undefined) updates.url = req.body.url.trim();
        if (req.body.title !== undefined) updates.title = req.body.title.trim();
        if (req.body.description !== undefined) updates.description = req.body.description.trim();
        if (req.body.tags !== undefined) {
            updates.tags = [...new Set(
                req.body.tags
                    .map(t => t.trim().toLowerCase().replace(/[^a-z0-9\-_ ]/g, ''))
                    .filter(Boolean)
            )];
        }

        bookmarks[index] = { ...bookmarks[index], ...updates };
        writeBookmarks(bookmarks);
        res.json(bookmarks[index]);
    } catch (err) {
        res.status(500).json({ error: 'Failed to update bookmark.' });
    }
}

/**
 * Delete a bookmark by ID.
 * Returns 200 on success, 404 if not found.
 */
function deleteBookmarkById(req, res) {
    try {
        const bookmarks = readBookmarks();
        const index = bookmarks.findIndex(bm => bm.id === req.params.id);
        if (index === -1) return res.status(404).json({ error: 'Bookmark not found.' });

        const [deleted] = bookmarks.splice(index, 1);
        writeBookmarks(bookmarks);
        res.json({ message: 'Bookmark deleted.', bookmark: deleted });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete bookmark.' });
    }
}

module.exports = {
    getAllBookmarks,
    createBookmark,
    updateBookmarkById,
    deleteBookmarkById,
};
