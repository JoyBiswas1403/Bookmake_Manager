const express = require('express');
const cors = require('cors');
const bookmarkRoutes = require('./routes/bookmarks');
const fetchMetadataRoutes = require('./routes/fetchMetadata');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

// Routes
app.use('/bookmarks', bookmarkRoutes);
app.use('/fetch-metadata', fetchMetadataRoutes);

// Health check
app.get('/', (req, res) => {
    res.json({ status: 'ok', message: 'Bookmark Manager API is running.' });
});

// Start server (only when run directly, not when imported for tests)
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`✓ Backend server running at http://localhost:${PORT}`);
    });
}

module.exports = app;
