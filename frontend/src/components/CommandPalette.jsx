import { useState, useEffect, useRef, useMemo } from 'react';
import { Search, ArrowRight, Bookmark, Hash, X } from 'lucide-react';

/**
 * Command Palette — Cmd+K floating search overlay.
 * Filters bookmarks in real-time, navigable by keyboard.
 */
export default function CommandPalette({ isOpen, onClose, bookmarks, onTagClick, onEdit }) {
    const [query, setQuery] = useState('');
    const inputRef = useRef(null);
    const [selectedIndex, setSelectedIndex] = useState(0);

    // Auto-focus input when opened
    useEffect(() => {
        if (isOpen) {
            setQuery('');
            setSelectedIndex(0);
            setTimeout(() => inputRef.current?.focus(), 50);
        }
    }, [isOpen]);

    // Filter results
    const results = useMemo(() => {
        if (!query.trim()) return bookmarks.slice(0, 8);
        const q = query.toLowerCase();
        return bookmarks.filter(bm =>
            bm.title.toLowerCase().includes(q) ||
            bm.url.toLowerCase().includes(q) ||
            bm.tags?.some(t => t.includes(q))
        ).slice(0, 8);
    }, [query, bookmarks]);

    // Keyboard navigation
    useEffect(() => {
        if (!isOpen) return;
        function handleKeyDown(e) {
            if (e.key === 'Escape') {
                e.preventDefault();
                onClose();
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex(prev => Math.min(prev + 1, results.length - 1));
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex(prev => Math.max(prev - 1, 0));
            } else if (e.key === 'Enter' && results[selectedIndex]) {
                e.preventDefault();
                window.open(results[selectedIndex].url, '_blank');
            }
        }
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, results, selectedIndex, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-backdrop-in"
                onClick={onClose}
            />

            {/* Palette */}
            <div className="relative w-full max-w-xl mx-4 animate-spring-in">
                <div className="glass-strong rounded-2xl shadow-2xl overflow-hidden">
                    {/* Search input */}
                    <div className="flex items-center gap-3 px-5 py-4 border-b border-white/[0.06]">
                        <Search size={18} className="text-[#52525B] flex-shrink-0" />
                        <input
                            ref={inputRef}
                            type="text"
                            placeholder="Search bookmarks, tags..."
                            value={query}
                            onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
                            className="flex-1 bg-transparent text-[#E4E4E7] text-base placeholder-[#52525B] outline-none"
                        />
                        <kbd className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/[0.06] text-[10px] text-[#52525B] font-mono">
                            ESC
                        </kbd>
                    </div>

                    {/* Results */}
                    <div className="max-h-[50vh] overflow-y-auto py-2">
                        {results.length === 0 ? (
                            <div className="px-5 py-8 text-center text-[#52525B] text-sm">
                                No bookmarks found for "{query}"
                            </div>
                        ) : (
                            results.map((bm, i) => (
                                <button
                                    key={bm.id}
                                    onClick={() => window.open(bm.url, '_blank')}
                                    onMouseEnter={() => setSelectedIndex(i)}
                                    className={`w-full flex items-center gap-3 px-5 py-3 text-left transition-colors cursor-pointer ${i === selectedIndex ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'
                                        }`}
                                >
                                    <Bookmark size={14} className={`flex-shrink-0 ${i === selectedIndex ? 'text-indigo-400' : 'text-[#52525B]'}`} />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-[#E4E4E7] truncate">{bm.title}</p>
                                        <p className="url-mono text-[#52525B] truncate text-[11px]">{bm.url}</p>
                                    </div>
                                    {bm.tags?.length > 0 && (
                                        <div className="hidden sm:flex gap-1">
                                            {bm.tags.slice(0, 2).map(t => (
                                                <span key={t} className="text-[9px] px-1.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400">
                                                    {t}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                    {i === selectedIndex && <ArrowRight size={14} className="text-indigo-400 flex-shrink-0" />}
                                </button>
                            ))
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex items-center gap-4 px-5 py-2.5 border-t border-white/[0.06] text-[10px] text-[#52525B]">
                        <span className="flex items-center gap-1">
                            <kbd className="px-1 py-0.5 rounded bg-white/[0.06] font-mono">↑↓</kbd> Navigate
                        </span>
                        <span className="flex items-center gap-1">
                            <kbd className="px-1 py-0.5 rounded bg-white/[0.06] font-mono">↵</kbd> Open
                        </span>
                        <span className="flex items-center gap-1">
                            <kbd className="px-1 py-0.5 rounded bg-white/[0.06] font-mono">esc</kbd> Close
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
}
