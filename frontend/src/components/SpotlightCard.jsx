import { useRef, useState, useCallback } from 'react';
import { ExternalLink, Pencil, Trash2, GripVertical } from 'lucide-react';

/**
 * SpotlightCard — Dark card that reveals edges/surface when cursor is near.
 * Radial gradient follows the mouse, card lifts on hover.
 */
export default function SpotlightCard({ bookmark, onEdit, onDelete, onTagClick, style }) {
    const cardRef = useRef(null);
    const [spotlight, setSpotlight] = useState({ x: 0, y: 0, active: false });

    const handleMouseMove = useCallback((e) => {
        const rect = cardRef.current?.getBoundingClientRect();
        if (!rect) return;
        setSpotlight({
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
            active: true,
        });
    }, []);

    const handleMouseLeave = useCallback(() => {
        setSpotlight(prev => ({ ...prev, active: false }));
    }, []);

    const displayUrl = (url) => {
        try {
            const u = new URL(url);
            return u.hostname.replace('www.', '');
        } catch { return url; }
    };

    const faviconUrl = `https://www.google.com/s2/favicons?domain=${bookmark.url}&sz=32`;

    return (
        <div
            ref={cardRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="group relative rounded-xl overflow-hidden transition-all duration-300"
            style={{
                background: '#0A0A0A',
                border: `1px solid ${spotlight.active ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.06)'}`,
                transform: spotlight.active ? 'translateY(-4px)' : 'translateY(0)',
                boxShadow: spotlight.active ? '0 12px 40px rgba(0,0,0,0.4)' : '0 2px 8px rgba(0,0,0,0.2)',
                ...style,
            }}
        >
            {/* Spotlight radial gradient overlay */}
            {spotlight.active && (
                <div
                    className="absolute inset-0 pointer-events-none z-0 transition-opacity duration-200"
                    style={{
                        background: `radial-gradient(300px circle at ${spotlight.x}px ${spotlight.y}px, rgba(255,255,255,0.04), transparent 60%)`,
                    }}
                />
            )}

            {/* Content */}
            <div className="relative z-10 p-4">
                {/* Header row */}
                <div className="flex items-start gap-3 mb-3">
                    <img
                        src={faviconUrl}
                        alt=""
                        className="w-5 h-5 mt-0.5 rounded-sm opacity-60 group-hover:opacity-100 transition-opacity"
                        onError={(e) => { e.target.style.display = 'none'; }}
                    />
                    <div className="flex-1 min-w-0">
                        <a
                            href={bookmark.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-medium text-[#E4E4E7] hover:text-indigo-400 transition-colors truncate block"
                        >
                            {bookmark.title}
                        </a>
                        <p className="url-mono text-[#52525B] truncate mt-0.5 flex items-center gap-1.5">
                            <ExternalLink size={10} className="flex-shrink-0" />
                            {displayUrl(bookmark.url)}
                        </p>
                    </div>

                    {/* Actions — visible on hover */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                            onClick={() => onEdit(bookmark)}
                            className="p-1.5 rounded-lg hover:bg-white/[0.06] text-[#52525B] hover:text-[#A1A1AA] transition cursor-pointer"
                            title="Edit"
                        >
                            <Pencil size={14} />
                        </button>
                        <button
                            onClick={() => onDelete(bookmark.id, bookmark.title)}
                            className="p-1.5 rounded-lg hover:bg-red-500/10 text-[#52525B] hover:text-red-400 transition cursor-pointer"
                            title="Delete"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                </div>

                {/* Description */}
                {bookmark.description && (
                    <p className="text-xs text-[#A1A1AA] leading-relaxed mb-3 line-clamp-2 pl-8">
                        {bookmark.description}
                    </p>
                )}

                {/* Tags */}
                {bookmark.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pl-8">
                        {bookmark.tags.map(tag => (
                            <button
                                key={tag}
                                onClick={() => onTagClick(tag)}
                                className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 transition cursor-pointer"
                            >
                                {tag}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
