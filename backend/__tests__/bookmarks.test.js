const request = require('supertest');
const fs = require('fs');
const path = require('path');
const app = require('../server');

const DATA_FILE = path.join(__dirname, '..', 'data', 'bookmarks.json');
let originalData;

// Save and restore original data to avoid test pollution
beforeAll(() => {
    originalData = fs.readFileSync(DATA_FILE, 'utf-8');
});

afterAll(() => {
    fs.writeFileSync(DATA_FILE, originalData, 'utf-8');
});

describe('GET /bookmarks', () => {
    test('should return all bookmarks with status 200', async () => {
        const res = await request(app).get('/bookmarks');
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBeGreaterThanOrEqual(1);
    });

    test('each bookmark should have required fields', async () => {
        const res = await request(app).get('/bookmarks');
        const bm = res.body[0];
        expect(bm).toHaveProperty('id');
        expect(bm).toHaveProperty('url');
        expect(bm).toHaveProperty('title');
        expect(bm).toHaveProperty('tags');
        expect(bm).toHaveProperty('createdAt');
    });

    test('should filter bookmarks by tag', async () => {
        const res = await request(app).get('/bookmarks?tag=javascript');
        expect(res.status).toBe(200);
        res.body.forEach(bm => {
            expect(bm.tags.map(t => t.toLowerCase())).toContain('javascript');
        });
    });

    test('should return empty array for non-existent tag', async () => {
        const res = await request(app).get('/bookmarks?tag=nonexistenttag12345');
        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
    });
});

describe('POST /bookmarks', () => {
    test('should create a bookmark with valid data (201)', async () => {
        const newBookmark = {
            url: 'https://jestjs.io',
            title: 'Jest Testing Framework',
            description: 'Delightful JavaScript testing.',
            tags: ['testing', 'javascript'],
        };

        const res = await request(app)
            .post('/bookmarks')
            .send(newBookmark);

        expect(res.status).toBe(201);
        expect(res.body).toHaveProperty('id');
        expect(res.body).toHaveProperty('createdAt');
        expect(res.body.url).toBe(newBookmark.url);
        expect(res.body.title).toBe(newBookmark.title);
        expect(res.body.tags).toEqual(['testing', 'javascript']);
    });

    test('should reject missing URL (400)', async () => {
        const res = await request(app)
            .post('/bookmarks')
            .send({ title: 'No URL' });

        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty('error');
    });

    test('should reject missing title (400)', async () => {
        const res = await request(app)
            .post('/bookmarks')
            .send({ url: 'https://example.com' });

        expect(res.status).toBe(400);
        expect(res.body).toHaveProperty('error');
    });

    test('should reject invalid URL format (400)', async () => {
        const res = await request(app)
            .post('/bookmarks')
            .send({ url: 'not-a-url', title: 'Bad URL' });

        expect(res.status).toBe(400);
        expect(res.body.error).toContain('URL');
    });

    test('should reject title exceeding 200 characters (400)', async () => {
        const res = await request(app)
            .post('/bookmarks')
            .send({ url: 'https://example.com', title: 'A'.repeat(201) });

        expect(res.status).toBe(400);
        expect(res.body.error).toContain('200');
    });

    test('should reject more than 5 tags (400)', async () => {
        const res = await request(app)
            .post('/bookmarks')
            .send({
                url: 'https://example.com',
                title: 'Too Many Tags',
                tags: ['a', 'b', 'c', 'd', 'e', 'f'],
            });

        expect(res.status).toBe(400);
        expect(res.body.error).toContain('5');
    });

    test('should auto-lowercase tags', async () => {
        const res = await request(app)
            .post('/bookmarks')
            .send({
                url: 'https://example.com/case',
                title: 'Case Test',
                tags: ['React', 'FRONTEND'],
            });

        expect(res.status).toBe(201);
        expect(res.body.tags).toEqual(['react', 'frontend']);
    });
});
