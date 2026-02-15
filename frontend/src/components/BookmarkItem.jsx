export default function BookmarkItem({ bookmark, onEdit, onDelete, onTagClick, darkMode }) {
    const { id, url, title, description, tags, createdAt } = bookmark;
    const dateStr = new Date(createdAt).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric',
    });

    const card = darkMode
        ? 'group bg-gray-800/80 rounded-xl shadow-sm border border-gray-700 p-4 hover:shadow-lg hover:border-indigo-800 transition-all duration-300'
        : 'group bg-white rounded-xl shadow-sm border border-slate-100 p-4 hover:shadow-lg hover:border-indigo-100 transition-all duration-300';

    return (
        <div className={card}>
            {/* Title & URL */}
            <div className="mb-2">
                <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`text-base font-semibold transition line-clamp-1 ${darkMode ? 'text-indigo-400 hover:text-indigo-300' : 'text-indigo-700 hover:text-indigo-900'}`}
                >
                    {title}
                </a>
                <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`block text-xs truncate mt-0.5 transition ${darkMode ? 'text-gray-500 hover:text-gray-400' : 'text-slate-400 hover:text-slate-600'}`}
                >
                    {url}
                </a>
            </div>

            {/* Description */}
            {description && (
                <p className={`text-sm mb-3 line-clamp-2 ${darkMode ? 'text-gray-400' : 'text-slate-600'}`}>{description}</p>
            )}

            {/* Tags */}
            {tags && tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-3">
                    {tags.map((tag) => (
                        <button
                            key={tag}
                            onClick={() => onTagClick(tag)}
                            className={`px-2.5 py-0.5 rounded-full text-xs font-medium transition cursor-pointer ${darkMode ? 'bg-indigo-900/40 text-indigo-300 hover:bg-indigo-900/60' : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                                }`}
                        >
                            {tag}
                        </button>
                    ))}
                </div>
            )}

            {/* Footer */}
            <div className={`flex items-center justify-between pt-2 border-t ${darkMode ? 'border-gray-700' : 'border-slate-50'}`}>
                <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-slate-400'}`}>{dateStr}</span>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={() => onEdit(bookmark)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${darkMode ? 'text-indigo-300 bg-indigo-900/30 hover:bg-indigo-900/50' : 'text-indigo-600 bg-indigo-50 hover:bg-indigo-100'
                            }`}
                    >
                        Edit
                    </button>
                    <button
                        onClick={() => onDelete(id, title)}
                        className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${darkMode ? 'text-red-300 bg-red-900/30 hover:bg-red-900/50' : 'text-red-600 bg-red-50 hover:bg-red-100'
                            }`}
                    >
                        Delete
                    </button>
                </div>
            </div>
        </div>
    );
}
