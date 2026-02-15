export default function SearchBar({ query, onSearch, darkMode, inputRef }) {
    return (
        <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${darkMode ? 'text-gray-500' : 'text-slate-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
            </div>
            <input
                id="search-bar"
                ref={inputRef}
                type="text"
                placeholder="Search bookmarks... (Ctrl+K)"
                value={query}
                onChange={(e) => onSearch(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition text-sm ${darkMode
                        ? 'bg-gray-800 border-gray-700 text-gray-100 placeholder-gray-500'
                        : 'bg-white border-slate-200 text-slate-900 placeholder-slate-400'
                    }`}
            />
            {query && (
                <button
                    onClick={() => onSearch('')}
                    className={`absolute inset-y-0 right-0 pr-3 flex items-center transition cursor-pointer ${darkMode ? 'text-gray-500 hover:text-gray-300' : 'text-slate-400 hover:text-slate-600'}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            )}
        </div>
    );
}
