import { useState, useEffect } from 'react';
import { X, Link2, Type, FileText, Tags, Loader2, ExternalLink } from 'lucide-react';
import { fetchMetadata } from '../services/api';

const EMPTY = { url: '', title: '', description: '', tagsInput: '' };

/**
 * BookmarkForm — Glassmorphic modal form for adding/editing bookmarks.
 * Includes duplicate URL detection, tag sanitization, auto-fetch title.
 */
export default function BookmarkForm({ isOpen, onClose, onSubmit, editingBookmark, isDuplicateUrl, addToast }) {
    const [form, setForm] = useState(EMPTY);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [fetching, setFetching] = useState(false);
    const [duplicateWarning, setDuplicateWarning] = useState(false);

    useEffect(() => {
        if (editingBookmark) {
            setForm({
                url: editingBookmark.url || '',
                title: editingBookmark.title || '',
                description: editingBookmark.description || '',
                tagsInput: (editingBookmark.tags || []).join(', '),
            });
        } else {
            setForm(EMPTY);
        }
        setErrors({});
        setDuplicateWarning(false);
    }, [editingBookmark, isOpen]);

    // Close on Escape
    useEffect(() => {
        if (!isOpen) return;
        function handleKey(e) { if (e.key === 'Escape') onClose(); }
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [isOpen, onClose]);

    function checkDuplicate() {
        if (form.url.trim() && isDuplicateUrl) {
            const excludeId = editingBookmark?.id || null;
            setDuplicateWarning(isDuplicateUrl(form.url, excludeId));
        }
    }

    function validate() {
        const e = {};
        if (!form.url.trim()) e.url = 'URL is required.';
        else { try { new URL(form.url); } catch { e.url = 'Please enter a valid URL.'; } }
        if (!form.title.trim()) e.title = 'Title is required.';
        else if (form.title.length > 200) e.title = 'Max 200 characters.';
        if (form.description.length > 500) e.description = 'Max 500 characters.';
        const tags = form.tagsInput.split(',').map(t => t.trim()).filter(Boolean);
        if (tags.length > 5) e.tagsInput = 'Max 5 tags.';
        return e;
    }

    async function handleFetchTitle() {
        if (!form.url.trim()) { setErrors({ url: 'Enter a URL first.' }); return; }
        try { new URL(form.url); } catch { setErrors({ url: 'Invalid URL.' }); return; }
        setFetching(true);
        try {
            const data = await fetchMetadata(form.url);
            if (data.title) {
                setForm(prev => ({ ...prev, title: data.title }));
                addToast?.('Title fetched!', 'success', 2000);
            }
        } catch (err) {
            addToast?.('Could not fetch title.', 'error');
        } finally { setFetching(false); }
    }

    async function handleSubmit(e) {
        e.preventDefault();
        const v = validate();
        setErrors(v);
        if (Object.keys(v).length > 0) return;
        setSubmitting(true);
        try {
            const rawTags = form.tagsInput.split(',').map(t => t.trim().toLowerCase().replace(/[^a-z0-9\-_ ]/g, '')).filter(Boolean);
            const tags = [...new Set(rawTags)];
            await onSubmit({
                url: form.url.trim(),
                title: form.title.trim(),
                description: form.description.trim(),
                tags,
            });
            if (!editingBookmark) setForm(EMPTY);
            setErrors({});
            setDuplicateWarning(false);
            onClose();
        } catch (err) {
            setErrors({ submit: err.response?.data?.error || 'Something went wrong.' });
        } finally { setSubmitting(false); }
    }

    if (!isOpen) return null;

    const isEdit = !!editingBookmark;
    const inputClass = `w-full px-3 py-2.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-sm text-[#E4E4E7] placeholder-[#52525B] transition
    focus:outline-none focus:ring-1 focus:ring-indigo-500/50 focus:border-indigo-500/30`;
    const errClass = 'border-red-500/30 bg-red-500/5';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-backdrop-in" onClick={onClose} />

            {/* Modal */}
            <div className="relative w-full max-w-lg animate-spring-in">
                <div className="glass-strong rounded-2xl shadow-2xl overflow-hidden">
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
                        <h2 className="text-headline text-base text-[#E4E4E7]">
                            {isEdit ? 'Edit Bookmark' : 'New Bookmark'}
                        </h2>
                        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/[0.06] text-[#52525B] hover:text-[#A1A1AA] transition cursor-pointer">
                            <X size={18} />
                        </button>
                    </div>

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                        {errors.submit && (
                            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">{errors.submit}</div>
                        )}

                        {/* URL */}
                        <div>
                            <label className="text-label mb-1.5 flex items-center gap-1.5">
                                <Link2 size={11} /> URL
                            </label>
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="https://example.com"
                                    value={form.url}
                                    onChange={(e) => { setForm({ ...form, url: e.target.value }); setDuplicateWarning(false); }}
                                    onBlur={checkDuplicate}
                                    className={`flex-1 ${inputClass} ${errors.url ? errClass : ''} ${duplicateWarning && !errors.url ? 'border-amber-500/30 bg-amber-500/5' : ''}`}
                                />
                                <button
                                    type="button"
                                    onClick={handleFetchTitle}
                                    disabled={fetching}
                                    className="px-3 rounded-lg text-xs font-medium bg-white/[0.04] border border-white/[0.08] text-[#A1A1AA] hover:text-[#E4E4E7] hover:bg-white/[0.06] transition disabled:opacity-40 cursor-pointer whitespace-nowrap btn-press"
                                >
                                    {fetching ? <Loader2 size={14} className="animate-spin" /> : <><ExternalLink size={12} className="inline mr-1" />Fetch</>}
                                </button>
                            </div>
                            {errors.url && <p className="text-[11px] text-red-400 mt-1">{errors.url}</p>}
                            {duplicateWarning && !errors.url && (
                                <p className="text-[11px] text-amber-400 mt-1">⚠ This URL is already bookmarked.</p>
                            )}
                        </div>

                        {/* Title */}
                        <div>
                            <label className="text-label mb-1.5 flex items-center gap-1.5">
                                <Type size={11} /> Title
                            </label>
                            <input
                                type="text"
                                placeholder="Page title"
                                value={form.title}
                                maxLength={200}
                                onChange={(e) => setForm({ ...form, title: e.target.value })}
                                className={`${inputClass} ${errors.title ? errClass : ''}`}
                            />
                            <div className="flex justify-between mt-1">
                                {errors.title && <p className="text-[11px] text-red-400">{errors.title}</p>}
                                <p className="text-[10px] text-[#52525B] ml-auto tabular-nums">{form.title.length}/200</p>
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <label className="text-label mb-1.5 flex items-center gap-1.5">
                                <FileText size={11} /> Description
                            </label>
                            <textarea
                                rows={3}
                                placeholder="Optional description..."
                                value={form.description}
                                maxLength={500}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                                className={`${inputClass} resize-none ${errors.description ? errClass : ''}`}
                            />
                            <p className="text-[10px] text-[#52525B] mt-1 text-right tabular-nums">{form.description.length}/500</p>
                        </div>

                        {/* Tags */}
                        <div>
                            <label className="text-label mb-1.5 flex items-center gap-1.5">
                                <Tags size={11} /> Tags
                            </label>
                            <input
                                type="text"
                                placeholder="react, frontend, docs (comma separated, max 5)"
                                value={form.tagsInput}
                                onChange={(e) => setForm({ ...form, tagsInput: e.target.value })}
                                className={`${inputClass} ${errors.tagsInput ? errClass : ''}`}
                            />
                            {errors.tagsInput && <p className="text-[11px] text-red-400 mt-1">{errors.tagsInput}</p>}
                        </div>

                        {/* Actions */}
                        <div className="flex gap-3 pt-2">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="flex-1 py-2.5 rounded-lg text-sm font-medium text-white
                  bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500
                  transition-all shadow-lg shadow-indigo-500/20 disabled:opacity-50 cursor-pointer btn-press"
                            >
                                {submitting ? 'Saving...' : isEdit ? 'Update Bookmark' : 'Add Bookmark'}
                            </button>
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-5 py-2.5 rounded-lg text-sm font-medium text-[#A1A1AA] bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.06] transition cursor-pointer btn-press"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
