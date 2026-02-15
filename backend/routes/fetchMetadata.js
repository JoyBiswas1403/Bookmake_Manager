const express = require('express');
const { load } = require('cheerio');

const router = express.Router();

/**
 * POST /fetch-metadata
 * Body: { url: "https://..." }
 * Returns: { title: "Page title" }
 *
 * Fetches the HTML of the given URL and extracts the <title> tag.
 */
router.post('/', async (req, res) => {
    const { url } = req.body;

    if (!url) {
        return res.status(400).json({ error: 'URL is required.' });
    }

    try {
        new URL(url);
    } catch {
        return res.status(400).json({ error: 'Invalid URL format.' });
    }

    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'BookmarkManager/1.0',
                'Accept': 'text/html',
            },
            signal: AbortSignal.timeout(5000),
        });

        if (!response.ok) {
            return res.status(422).json({ error: `Could not fetch URL (HTTP ${response.status}).` });
        }

        const html = await response.text();
        const $ = load(html);
        const title = $('title').first().text().trim();

        if (!title) {
            return res.status(422).json({ error: 'No title found on the page.' });
        }

        res.json({ title });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch page metadata. The URL may be unreachable.' });
    }
});

module.exports = router;
