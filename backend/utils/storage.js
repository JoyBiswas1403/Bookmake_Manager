const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'bookmarks.json');

/**
 * Read all bookmarks from the JSON file.
 * @returns {Array} Array of bookmark objects
 */
function readBookmarks() {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf-8');
        return JSON.parse(data);
    } catch (err) {
        // If file doesn't exist or is corrupted, return empty array
        return [];
    }
}

/**
 * Write bookmarks array to JSON file.
 * @param {Array} bookmarks
 */
function writeBookmarks(bookmarks) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(bookmarks, null, 2), 'utf-8');
}

module.exports = { readBookmarks, writeBookmarks };
