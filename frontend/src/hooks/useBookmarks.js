import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { getBookmarks, createBookmark, updateBookmark, deleteBookmark } from '../services/api';

/**
 * Custom hook encapsulating all bookmark CRUD operations,
 * filtering, search, editing state, undo-delete, and duplicate URL detection.
 *
 * @param {Function} addToast - Toast notification callback
 * @param {string} debouncedQuery - Debounced search query
 * @returns Bookmark state and handlers
 */
export default function useBookmarks(addToast, debouncedQuery) {
    const [bookmarks, setBookmarks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTag, setActiveTag] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [editingBookmark, setEditingBookmark] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const undoTimerRef = useRef(null);
    const pendingDeleteRef = useRef(null);

    // Fetch all bookmarks
    const fetchAll = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getBookmarks();
            setBookmarks(data);
        } catch {
            addToast('Failed to load bookmarks. Is the backend running?', 'error', 6000);
        } finally {
            setLoading(false);
        }
    }, [addToast]);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    // Unique tags
    const allTags = useMemo(() => {
        const set = new Set();
        bookmarks.forEach(bm => (bm.tags || []).forEach(t => set.add(t)));
        return [...set].sort();
    }, [bookmarks]);

    // Filtered bookmarks (search + tag)
    const filtered = useMemo(() => {
        let result = bookmarks;
        if (activeTag) {
            result = result.filter(bm => bm.tags?.includes(activeTag));
        }
        if (debouncedQuery.trim()) {
            const q = debouncedQuery.toLowerCase();
            result = result.filter(bm =>
                bm.title.toLowerCase().includes(q) || bm.url.toLowerCase().includes(q)
            );
        }
        return result;
    }, [bookmarks, activeTag, debouncedQuery]);

    // Check for duplicate URL
    const isDuplicateUrl = useCallback((url, excludeId = null) => {
        const normalized = url.trim().toLowerCase().replace(/\/+$/, '');
        return bookmarks.some(bm => {
            if (excludeId && bm.id === excludeId) return false;
            return bm.url.trim().toLowerCase().replace(/\/+$/, '') === normalized;
        });
    }, [bookmarks]);

    // Create
    const handleCreate = useCallback(async (data) => {
        const created = await createBookmark(data);
        setBookmarks(prev => [created, ...prev]);
        addToast(`"${created.title}" added successfully!`, 'success');
    }, [addToast]);

    // Update
    const handleUpdate = useCallback(async (data) => {
        const updated = await updateBookmark(editingBookmark.id, data);
        setBookmarks(prev => prev.map(bm => bm.id === updated.id ? updated : bm));
        setEditingBookmark(null);
        addToast(`"${updated.title}" updated.`, 'success');
    }, [editingBookmark, addToast]);

    // Edit
    const handleEdit = useCallback((bookmark) => {
        setEditingBookmark(bookmark);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    // Delete request (opens confirm dialog)
    const handleDeleteRequest = useCallback((id, title) => {
        setDeleteTarget({ id, title });
    }, []);

    // Delete confirm with undo support (5-second grace period)
    const handleDeleteConfirm = useCallback(async () => {
        if (!deleteTarget) return;
        const { id, title } = deleteTarget;

        // Optimistically remove from UI
        const deleted = bookmarks.find(bm => bm.id === id);
        setBookmarks(prev => prev.filter(bm => bm.id !== id));
        setDeleteTarget(null);

        // Store for undo
        pendingDeleteRef.current = { id, bookmark: deleted };

        // Create undo toast
        const toastId = addToast(`"${title}" deleted.`, 'warning', 5500);

        // Schedule actual server deletion after 5 seconds
        undoTimerRef.current = setTimeout(async () => {
            try {
                await deleteBookmark(id);
                pendingDeleteRef.current = null;
            } catch {
                // If server delete fails, restore the bookmark
                if (deleted) {
                    setBookmarks(prev => [deleted, ...prev]);
                    addToast('Failed to delete — bookmark restored.', 'error');
                }
            }
        }, 5000);

        return toastId;
    }, [deleteTarget, bookmarks, addToast]);

    // Undo delete
    const handleUndoDelete = useCallback(() => {
        if (undoTimerRef.current) {
            clearTimeout(undoTimerRef.current);
            undoTimerRef.current = null;
        }
        if (pendingDeleteRef.current) {
            const { bookmark } = pendingDeleteRef.current;
            setBookmarks(prev => [bookmark, ...prev]);
            pendingDeleteRef.current = null;
            addToast(`"${bookmark.title}" restored!`, 'info');
        }
    }, [addToast]);

    // Tag click
    const handleTagClick = useCallback((tag) => {
        setActiveTag(prev => prev === tag ? '' : tag);
    }, []);

    // Cancel edit
    const cancelEdit = useCallback(() => {
        setEditingBookmark(null);
    }, []);

    return {
        bookmarks, loading, activeTag, searchQuery, editingBookmark, deleteTarget,
        allTags, filtered,
        setSearchQuery, setActiveTag, setDeleteTarget,
        fetchAll, handleCreate, handleUpdate, handleEdit,
        handleDeleteRequest, handleDeleteConfirm, handleUndoDelete,
        handleTagClick, cancelEdit, isDuplicateUrl,
    };
}
