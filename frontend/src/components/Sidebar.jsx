import { useMemo } from 'react';
import { Bookmark, Hash, Clock, Tag, LayoutDashboard, X } from 'lucide-react';

/**
 * Sidebar — Translucent sidebar with tag groups, counts, and active indicators.
 * Mobile: renders as a drawer overlay.
 */
export default function Sidebar({ tags, activeTag, onTagClick, onClear, bookmarkCount, isMobileOpen, onCloseMobile }) {
    const tagGroups = useMemo(() => {
        return tags.map(t => ({ name: t.name || t, count: t.count || 0 }));
    }, [tags]);

    const sidebarContent = (
        <div className="flex flex-col h-full">
            {/* Logo section */}
            <div className="px-5 pt-6 pb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                        <Bookmark size={16} className="text-white" />
                    </div>
                    <span className="text-headline text-base text-[#E4E4E7]">BookmarkOS</span>
                </div>
                {/* Mobile close button */}
                {isMobileOpen && (
                    <button onClick={onCloseMobile} className="md:hidden text-[#52525B] hover:text-[#A1A1AA] transition cursor-pointer">
                        <X size={20} />
                    </button>
                )}
            </div>

            {/* Nav section */}
            <div className="px-3 mb-4">
                <button
                    onClick={onClear}
                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all cursor-pointer
            ${!activeTag
                            ? 'bg-white/[0.06] text-[#E4E4E7] border-l-2 border-indigo-500'
                            : 'text-[#A1A1AA] hover:bg-white/[0.03] hover:text-[#E4E4E7] border-l-2 border-transparent'
                        }`}
                >
                    <LayoutDashboard size={16} />
                    <span>All Bookmarks</span>
                    <span className="ml-auto text-xs text-[#52525B] tabular-nums">{bookmarkCount}</span>
                </button>
            </div>

            {/* Divider */}
            <div className="mx-5 h-px bg-white/[0.06] mb-4" />

            {/* Tags section */}
            <div className="px-3 flex-1 overflow-y-auto">
                <p className="text-label px-3 mb-2 flex items-center gap-2">
                    <Tag size={11} />
                    Tags
                </p>

                <div className="space-y-0.5">
                    {tagGroups.map((tag) => (
                        <button
                            key={tag.name}
                            onClick={() => onTagClick(tag.name)}
                            className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all cursor-pointer
                ${activeTag === tag.name
                                    ? 'bg-white/[0.06] text-[#E4E4E7] border-l-2 border-indigo-500'
                                    : 'text-[#A1A1AA] hover:bg-white/[0.03] hover:text-[#E4E4E7] border-l-2 border-transparent'
                                }`}
                        >
                            <Hash size={14} className="text-[#52525B]" />
                            <span className="truncate">{tag.name}</span>
                            <span className="ml-auto text-xs text-[#52525B] tabular-nums">{tag.count}</span>
                        </button>
                    ))}
                    {tagGroups.length === 0 && (
                        <p className="text-xs text-[#52525B] px-3 py-4">No tags yet</p>
                    )}
                </div>
            </div>

            {/* Footer hint */}
            <div className="px-5 py-4 border-t border-white/[0.06]">
                <p className="text-[10px] text-[#52525B] flex items-center gap-1.5">
                    <Clock size={10} />
                    <span>
                        <kbd className="px-1 py-0.5 rounded bg-white/10 font-mono text-[9px]">⌘K</kbd> Quick search
                    </span>
                </p>
            </div>
        </div>
    );

    return (
        <>
            {/* Desktop sidebar */}
            <aside className="hidden md:flex md:flex-col md:w-60 md:fixed md:inset-y-0 md:left-0 z-30 glass-strong">
                {sidebarContent}
            </aside>

            {/* Mobile drawer overlay */}
            {isMobileOpen && (
                <div className="md:hidden fixed inset-0 z-40">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-backdrop-in"
                        onClick={onCloseMobile}
                    />
                    {/* Drawer */}
                    <aside className="relative w-64 h-full bg-[#0A0A0A] border-r border-white/[0.08] animate-slide-in-left">
                        {sidebarContent}
                    </aside>
                </div>
            )}
        </>
    );
}
