import { useMemo } from 'react';
import SpotlightCard from './SpotlightCard';
import { Inbox, Loader2 } from 'lucide-react';

/**
 * BookmarkList — Groups bookmarks by time (Today, Yesterday, This Week, Older),
 * renders SpotlightCards with stagger animation.
 */
export default function BookmarkList({ bookmarks, loading, onEdit, onDelete, onTagClick }) {
    // Group bookmarks by time bucket
    const grouped = useMemo(() => {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const yesterday = new Date(today); yesterday.setDate(yesterday.getDate() - 1);
        const weekAgo = new Date(today); weekAgo.setDate(weekAgo.getDate() - 7);

        const groups = {
            today: [],
            yesterday: [],
            thisWeek: [],
            older: [],
        };

        bookmarks.forEach(bm => {
            const d = new Date(bm.createdAt);
            if (d >= today) groups.today.push(bm);
            else if (d >= yesterday) groups.yesterday.push(bm);
            else if (d >= weekAgo) groups.thisWeek.push(bm);
            else groups.older.push(bm);
        });

        return [
            { label: 'Today', items: groups.today },
            { label: 'Yesterday', items: groups.yesterday },
            { label: 'This Week', items: groups.thisWeek },
            { label: 'Older', items: groups.older },
        ].filter(g => g.items.length > 0);
    }, [bookmarks]);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 size={24} className="text-[#52525B] animate-spin" />
            </div>
        );
    }

    if (!bookmarks.length) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.06] flex items-center justify-center mb-4">
                    <Inbox size={28} className="text-[#52525B]" />
                </div>
                <p className="text-sm text-[#A1A1AA] mb-1">No bookmarks yet</p>
                <p className="text-xs text-[#52525B]">Click "Add New" to save your first link</p>
            </div>
        );
    }

    let globalIndex = 0;

    return (
        <div className="space-y-8">
            {grouped.map((group) => (
                <div key={group.label}>
                    {/* Time bucket label */}
                    <div className="flex items-center gap-3 mb-3">
                        <p className="text-label">{group.label}</p>
                        <div className="flex-1 h-px bg-white/[0.04]" />
                        <span className="text-[10px] text-[#52525B] tabular-nums">{group.items.length}</span>
                    </div>

                    {/* Cards grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {group.items.map((bm) => {
                            const idx = globalIndex++;
                            return (
                                <SpotlightCard
                                    key={bm.id}
                                    bookmark={bm}
                                    onEdit={onEdit}
                                    onDelete={onDelete}
                                    onTagClick={onTagClick}
                                    style={{ animationDelay: `${idx * 50}ms` }}
                                />
                            );
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
}
