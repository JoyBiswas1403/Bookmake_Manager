import axios from 'axios';

const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
});

/** Get all bookmarks, optionally filtered by tag. */
export const getBookmarks = async (tag) => {
    const params = tag ? { tag } : {};
    const { data } = await API.get('/bookmarks', { params });
    return data;
};

/** Create a new bookmark. */
export const createBookmark = async (bookmark) => {
    const { data } = await API.post('/bookmarks', bookmark);
    return data;
};

/** Update an existing bookmark by ID. */
export const updateBookmark = async (id, bookmark) => {
    const { data } = await API.put(`/bookmarks/${id}`, bookmark);
    return data;
};

/** Delete a bookmark by ID. */
export const deleteBookmark = async (id) => {
    const { data } = await API.delete(`/bookmarks/${id}`);
    return data;
};

/** Fetch page metadata (title) from a URL. */
export const fetchMetadata = async (url) => {
    const { data } = await API.post('/fetch-metadata', { url });
    return data;
};
