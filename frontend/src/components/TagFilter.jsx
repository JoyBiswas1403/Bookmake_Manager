export default function TagFilter({ tags, activeTag, onTagClick, onClear }) {
    if (!tags || tags.length === 0) return null;

    return (
        <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tags:</span>
            {tags.map((tag) => (
                <button
                    key={tag}
                    onClick={() => onTagClick(tag)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 cursor-pointer ${activeTag === tag
                            ? 'bg-indigo-600 text-white shadow-md scale-105'
                            : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                        }`}
                >
                    {tag}
                </button>
            ))}
            {activeTag && (
                <button
                    onClick={onClear}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-600 hover:bg-red-100 transition cursor-pointer"
                >
                    ✕ Clear
                </button>
            )}
        </div>
    );
}
