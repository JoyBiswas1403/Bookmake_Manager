import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Plus,
  Search,
  Trash2,
  Edit3,
  ArrowUpRight,
  Command,
  Grid,
  List as ListIcon,
  Tag,
  Hash,
  MoreHorizontal,
  Copy,
  Layout,
  Calendar,
  Zap,
  CheckCircle2,
  X,
  Globe,
  Monitor,
  Sparkles,
  Shield,
  Layers,
  Loader2,
  Undo2,
  ExternalLink,
  Link2,
} from 'lucide-react';
import { getBookmarks, createBookmark, updateBookmark, deleteBookmark, fetchMetadata } from './services/api';

// ───────────────────────────────────────────
// UTILS
// ───────────────────────────────────────────

const formatDateGroup = (dateString) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now - date);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  if (diffDays <= 1) return "Today";
  if (diffDays <= 2) return "Yesterday";
  if (diffDays <= 7) return "This Week";
  return "Older";
};

const sanitizeTags = (tagsStr) => {
  const raw = tagsStr.split(',').map(t => t.trim().replace(/[^a-zA-Z0-9\-_ ]/g, '')).filter(Boolean);
  return [...new Set(raw)];
};

// ───────────────────────────────────────────
// SHARED COMPONENTS
// ───────────────────────────────────────────

const Spotlight = ({ children, className = "", color = "rgba(255,255,255,0.15)" }) => {
  const divRef = useRef(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e) => {
    if (!divRef.current) return;
    const rect = divRef.current.getBoundingClientRect();
    setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      ref={divRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={`relative overflow-hidden ${className}`}
    >
      <div
        className="pointer-events-none absolute -inset-px opacity-0 transition duration-300 z-10"
        style={{
          opacity,
          background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, ${color}, transparent 40%)`,
        }}
      />
      {children}
    </div>
  );
};

const ContextMenu = ({ isOpen, position, onClose, actions }) => {
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) onClose();
    };
    if (isOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      ref={menuRef}
      className="fixed z-[100] w-56 bg-[#111]/90 backdrop-blur-xl border border-zinc-800/80 rounded-xl shadow-2xl p-1.5 animate-spring-up origin-top-left ring-1 ring-white/10"
      style={{ top: position.y, left: position.x }}
    >
      {actions.map((action, idx) => (
        <button
          key={idx}
          onClick={() => { action.onClick(); onClose(); }}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-200 group cursor-pointer
            ${action.danger
              ? 'text-red-400 hover:bg-red-500/10 hover:text-red-300'
              : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
            }`}
        >
          {action.icon && <action.icon size={15} className="opacity-70 group-hover:opacity-100" />}
          {action.label}
          {action.shortcut && <span className="ml-auto text-[10px] opacity-50">{action.shortcut}</span>}
        </button>
      ))}
    </div>
  );
};

// ───────────────────────────────────────────
// SUB-COMPONENTS
// ───────────────────────────────────────────

const NavButton = ({ icon: Icon, label, active, onClick, count, delay = 0 }) => (
  <button
    onClick={onClick}
    style={{ animationDelay: `${delay * 50}ms` }}
    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-200 group relative overflow-hidden cursor-pointer
      ${active ? 'bg-zinc-900 text-zinc-100 shadow-inner' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900/40'}
      animate-fade-in-left`}
  >
    <Icon size={14} className={`transition-colors duration-300 ${active ? 'text-zinc-100' : 'text-zinc-600 group-hover:text-zinc-500'}`} />
    <span className="relative z-10">{label}</span>
    {count !== undefined && <span className="ml-auto text-[10px] text-zinc-600">{count}</span>}
    {active && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-3 bg-white rounded-r-full shadow-[0_0_8px_rgba(255,255,255,0.8)]" />}
  </button>
);

const ViewToggle = ({ icon: Icon, active, onClick }) => (
  <button
    onClick={onClick}
    className={`p-1.5 rounded-md transition-all duration-300 cursor-pointer ${active ? 'bg-zinc-800 text-zinc-200 shadow-sm scale-100' : 'text-zinc-600 hover:text-zinc-400 scale-90 hover:scale-100'}`}
  >
    <Icon size={14} />
  </button>
);

const CommandItem = ({ icon: Icon, label, shortcut, onClick }) => (
  <button
    onClick={onClick}
    className="w-full flex items-center justify-between px-3 py-3 rounded-lg text-left text-sm text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-all duration-200 group active:scale-[0.98] cursor-pointer"
  >
    <div className="flex items-center gap-3">
      <div className="p-1.5 rounded-md bg-zinc-900 border border-zinc-800 group-hover:border-zinc-700 transition-colors">
        <Icon size={14} className="text-zinc-500 group-hover:text-zinc-300" />
      </div>
      <span>{label}</span>
    </div>
    {shortcut && <kbd className="text-[10px] font-mono text-zinc-600 border border-zinc-800 px-1.5 py-0.5 rounded bg-zinc-900 group-hover:border-zinc-700">{shortcut}</kbd>}
  </button>
);

const InputGroup = ({ label, icon: Icon, children }) => (
  <div className="space-y-2">
    <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
      <Icon size={12} className="opacity-70" /> {label}
    </label>
    <div className="bg-[#0A0A0A] border border-zinc-800 rounded-xl px-4 py-3 focus-within:ring-1 focus-within:ring-zinc-600 focus-within:border-zinc-600 transition-all shadow-sm">
      {children}
    </div>
  </div>
);

const GridCard = ({ data, onContextMenu, onEdit, index }) => {
  let domain = data.url;
  try { domain = new URL(data.url).hostname.replace('www.', ''); } catch { }
  return (
    <div
      className="animate-enter-stagger"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <Spotlight
        color="rgba(255, 255, 255, 0.08)"
        className="group h-40 bg-[#0A0A0A] border border-zinc-800/80 rounded-2xl p-5 hover:border-zinc-700 hover:shadow-2xl transition-all duration-500 cursor-pointer flex flex-col justify-between hover:-translate-y-1"
      >
        <div
          onClick={() => window.open(data.url, '_blank')}
          onContextMenu={onContextMenu}
          className="absolute inset-0 z-0"
        />
        <div className="flex justify-between items-start relative z-10 pointer-events-none">
          <div className="w-10 h-10 rounded-xl bg-[#151515] border border-zinc-800 flex items-center justify-center shadow-inner group-hover:scale-105 transition-transform duration-500 group-hover:border-zinc-700 group-hover:shadow-lg">
            <img src={`https://www.google.com/s2/favicons?domain=${domain}&sz=64`} alt="" className="w-5 h-5 opacity-60 group-hover:opacity-100 transition-all duration-500 grayscale group-hover:grayscale-0" onError={(e) => e.target.style.display = 'none'} />
          </div>
          <button onClick={(e) => { e.stopPropagation(); onEdit(); }} className="pointer-events-auto p-2 rounded-lg hover:bg-zinc-800 text-zinc-600 hover:text-white opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 active:scale-90 cursor-pointer">
            <MoreHorizontal size={16} />
          </button>
        </div>
        <div className="relative z-10 pointer-events-none">
          <h3 className="text-[15px] font-semibold text-zinc-300 group-hover:text-white truncate pr-4 transition-colors duration-300 tracking-tight">{data.title}</h3>
          <p className="text-[11px] text-zinc-600 font-mono truncate transition-colors duration-300 group-hover:text-zinc-500 mb-3">{domain}</p>
          <div className="flex items-center gap-2 opacity-60 group-hover:opacity-100 transition-opacity duration-300">
            {(data.tags || []).slice(0, 2).map(tag => (
              <span key={tag} className="text-[10px] text-zinc-500 bg-zinc-900/80 px-2 py-0.5 rounded-full border border-zinc-800/50 backdrop-blur-sm">{tag}</span>
            ))}
          </div>
        </div>
      </Spotlight>
    </div>
  );
};

const ListRow = ({ data, isLast, onContextMenu, onEdit, index }) => {
  let domain = data.url;
  try { domain = new URL(data.url).hostname.replace('www.', ''); } catch { }
  return (
    <div
      onContextMenu={onContextMenu}
      onClick={() => window.open(data.url, '_blank')}
      className={`group flex items-center gap-4 px-4 py-3.5 hover:bg-zinc-800/20 transition-all duration-200 cursor-pointer ${!isLast ? 'border-b border-zinc-800/50' : ''} animate-enter-stagger`}
      style={{ animationDelay: `${index * 40}ms` }}
    >
      <div className="w-9 h-9 rounded-lg bg-[#111] border border-zinc-800 flex items-center justify-center shrink-0 group-hover:border-zinc-700 group-hover:scale-105 transition-all duration-300">
        <img src={`https://www.google.com/s2/favicons?domain=${domain}&sz=32`} alt="" className="w-4 h-4 opacity-50 grayscale group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-300" onError={(e) => e.target.style.display = 'none'} />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-[13px] font-medium text-zinc-300 group-hover:text-white truncate transition-colors">{data.title}</h3>
        <p className="text-[11px] text-zinc-600 font-mono truncate group-hover:text-zinc-500 transition-colors">{domain}</p>
      </div>
      {/* Description shown in list view */}
      {data.description && (
        <p className="hidden lg:block text-[11px] text-zinc-600 truncate max-w-[200px]">{data.description}</p>
      )}
      <div className="hidden md:flex items-center gap-2 w-48 opacity-70 group-hover:opacity-100 transition-opacity">
        {(data.tags || []).map(tag => (
          <span key={tag} className="text-[10px] text-zinc-500 bg-zinc-900/50 px-1.5 py-0.5 rounded border border-zinc-800/50">{tag}</span>
        ))}
      </div>
      <button onClick={(e) => { e.stopPropagation(); onEdit(); }} className="opacity-0 group-hover:opacity-100 p-2 text-zinc-500 hover:text-white hover:bg-zinc-700/50 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer">
        <Edit3 size={14} />
      </button>
    </div>
  );
};

// ───────────────────────────────────────────
// LANDING PAGE
// ───────────────────────────────────────────

const FloatingCard = ({ delay, x, y, rotate }) => (
  <div
    className="absolute w-48 h-32 bg-zinc-900/40 border border-zinc-700/50 rounded-xl backdrop-blur-md animate-float-slow"
    style={{
      animationDelay: `${delay}s`,
      top: y, left: x,
      transform: `rotate(${rotate}deg)`,
    }}
  >
    <div className="p-3 border-b border-zinc-700/30 flex gap-2">
      <div className="w-2 h-2 rounded-full bg-red-500/50" />
      <div className="w-2 h-2 rounded-full bg-yellow-500/50" />
      <div className="w-2 h-2 rounded-full bg-green-500/50" />
    </div>
    <div className="p-3 space-y-2">
      <div className="w-3/4 h-2 bg-zinc-700/50 rounded" />
      <div className="w-1/2 h-2 bg-zinc-700/30 rounded" />
    </div>
  </div>
);

const LandingPage = ({ onLaunch }) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    setMousePos({
      x: (e.clientX / window.innerWidth - 0.5) * 20,
      y: (e.clientY / window.innerHeight - 0.5) * 20,
    });
  };

  // Enter key to launch
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Enter') onLaunch(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onLaunch]);

  return (
    <div
      className="min-h-screen bg-[#020202] text-white overflow-hidden relative selection:bg-indigo-500/30"
      onMouseMove={handleMouseMove}
    >
      {/* Dynamic Background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/20 via-[#050505] to-[#020202]" />

        {/* Moving Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#000_70%,transparent_110%)] animate-grid-move opacity-30" />

        {/* Floating Stars */}
        <div className="absolute top-20 left-1/4 w-1 h-1 bg-white rounded-full animate-twinkle shadow-[0_0_10px_white]" />
        <div className="absolute top-40 right-1/3 w-1 h-1 bg-white rounded-full animate-twinkle shadow-[0_0_10px_white]" style={{ animationDelay: '1s' }} />
        <div className="absolute bottom-32 left-10 w-1.5 h-1.5 bg-indigo-400 rounded-full animate-pulse shadow-[0_0_15px_indigo]" />
      </div>

      {/* Nav */}
      <nav className="relative z-50 flex items-center justify-between max-w-7xl mx-auto px-6 py-6">
        <div className="flex items-center gap-3 font-bold text-xl tracking-tighter">
          <div className="relative w-8 h-8">
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-500 to-purple-500 rounded-lg blur opacity-50" />
            <div className="relative w-8 h-8 bg-zinc-900 rounded-lg border border-zinc-800 flex items-center justify-center">
              <div className="w-3 h-3 bg-white rounded-sm rotate-45" />
            </div>
          </div>
          <span className="bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-500">Figmenta</span>
        </div>

        <button
          onClick={onLaunch}
          className="group relative px-6 py-2 bg-zinc-900 border border-zinc-800 rounded-full text-sm font-medium hover:border-zinc-600 transition-all overflow-hidden cursor-pointer"
        >
          <span className="relative z-10">Launch App</span>
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/20 to-purple-600/20 opacity-0 group-hover:opacity-100 transition-opacity" />
        </button>
      </nav>

      {/* Hero */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-12 md:pt-20 pb-32 flex flex-col items-center text-center">


        {/* Main Title */}
        <h1 className="text-6xl md:text-8xl lg:text-9xl font-bold tracking-tighter mb-8 leading-[0.9] animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <span className="bg-clip-text text-transparent bg-gradient-to-b from-white via-white to-zinc-600 animate-text-shimmer bg-[length:200%_auto]">
            Curate<br />Everything.
          </span>
        </h1>

        <p className="max-w-xl text-lg text-zinc-400 mb-12 leading-relaxed animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          The operating system for your bookmarks. <br />
          Zero latency. Keyboard first. Local encrypted.
        </p>

        {/* 3D Visual Container */}
        <div className="relative w-full max-w-5xl h-[400px] md:h-[600px] perspective-1000 animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
          <div
            className="relative w-full h-full bg-[#0A0A0A] border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden transition-transform duration-100 ease-out will-change-transform"
            style={{
              transform: `rotateX(${mousePos.y * 0.5}deg) rotateY(${mousePos.x * 0.5}deg)`,
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
            }}
          >
            {/* Fake UI Header */}
            <div className="h-10 border-b border-zinc-800 bg-zinc-900/50 flex items-center px-4 gap-2">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
                <div className="w-2.5 h-2.5 rounded-full bg-zinc-700" />
              </div>
              <div className="flex-1 flex justify-center">
                <div className="w-40 h-5 bg-zinc-800 rounded-md" />
              </div>
            </div>

            {/* Fake UI Body */}
            <div className="flex h-full">
              <div className="w-48 border-r border-zinc-800 p-4 space-y-3 hidden md:block">
                <div className="w-full h-4 bg-zinc-800 rounded opacity-50" />
                <div className="w-3/4 h-4 bg-zinc-800 rounded opacity-30" />
                <div className="w-5/6 h-4 bg-zinc-800 rounded opacity-30" />
              </div>
              <div className="flex-1 p-6 grid grid-cols-2 md:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="h-32 rounded-xl bg-zinc-900/30 border border-zinc-800/50 p-4 flex flex-col justify-between">
                    <div className="w-8 h-8 rounded bg-zinc-800" />
                    <div className="space-y-2">
                      <div className="w-3/4 h-3 bg-zinc-800 rounded" />
                      <div className="w-1/2 h-2 bg-zinc-800/50 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="absolute inset-0 bg-gradient-to-tr from-white/5 to-transparent pointer-events-none" />
          </div>

          <FloatingCard delay={0} x="5%" y="20%" rotate={-5} />
          <FloatingCard delay={1.5} x="80%" y="10%" rotate={5} />
          <FloatingCard delay={2.5} x="70%" y="60%" rotate={-3} />
        </div>
      </main>


    </div>
  );
};

// ───────────────────────────────────────────
// DASHBOARD (Main App with Real API)
// ───────────────────────────────────────────

const Dashboard = ({ onSignOut }) => {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [toasts, setToasts] = useState([]);

  // Interaction states
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState(null);
  const [editingBookmark, setEditingBookmark] = useState(null);
  const [fetchingTitle, setFetchingTitle] = useState(false);

  // Form
  const [formData, setFormData] = useState({ url: '', title: '', description: '', tags: '' });
  const searchInputRef = useRef(null);
  const undoTimerRef = useRef(null);
  const pendingDeleteRef = useRef(null);

  // ── Fetch bookmarks from API ──
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getBookmarks();
      setBookmarks(data);
    } catch (err) {
      addToast('Failed to load bookmarks. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── Derived state ──

  const allTags = useMemo(() => {
    const tags = new Set();
    bookmarks.forEach(b => (b.tags || []).forEach(t => tags.add(t)));
    return Array.from(tags).sort();
  }, [bookmarks]);

  const filteredBookmarks = useMemo(() => {
    return bookmarks.filter(b => {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch = b.title.toLowerCase().includes(searchLower) ||
        b.url.toLowerCase().includes(searchLower) ||
        (b.tags || []).some(t => t.toLowerCase().includes(searchLower));
      const matchesTag = selectedTag ? (b.tags || []).includes(selectedTag) : true;
      return matchesSearch && matchesTag;
    });
  }, [bookmarks, searchQuery, selectedTag]);

  const groupedBookmarks = useMemo(() => {
    const groups = {};
    filteredBookmarks.forEach(b => {
      const group = formatDateGroup(b.createdAt);
      if (!groups[group]) groups[group] = [];
      groups[group].push(b);
    });
    const order = ["Today", "Yesterday", "This Week", "Older"];
    return order.map(key => ({ title: key, items: groups[key] || [] })).filter(g => g.items.length > 0);
  }, [filteredBookmarks]);

  // ── Actions ──

  const addToast = (msg) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  };

  const handleContextMenu = (e, bookmark) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, bookmark });
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    addToast('Copied to clipboard');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    let finalTitle = formData.title;
    if (!finalTitle && formData.url) {
      try { finalTitle = new URL(formData.url).hostname; } catch { finalTitle = "Untitled"; }
    }

    const tags = sanitizeTags(formData.tags);

    const bookmarkData = {
      url: formData.url,
      title: finalTitle,
      description: formData.description,
      tags,
    };

    try {
      if (editingBookmark) {
        const updated = await updateBookmark(editingBookmark.id, bookmarkData);
        setBookmarks(prev => prev.map(b => b.id === updated.id ? updated : b));
        addToast('Bookmark updated');
      } else {
        const created = await createBookmark(bookmarkData);
        setBookmarks(prev => [created, ...prev]);
        addToast('Bookmark added');
      }
      closeModal();
    } catch (err) {
      addToast('Failed to save bookmark');
    }
  };

  const handleDelete = async (id) => {
    const bookmark = bookmarks.find(b => b.id === id);

    // Optimistically remove
    setBookmarks(prev => prev.filter(b => b.id !== id));
    addToast(`"${bookmark?.title}" deleted`);

    // Store for potential undo
    pendingDeleteRef.current = { id, bookmark };

    // Schedule actual server deletion after 5s (undo window)
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    undoTimerRef.current = setTimeout(async () => {
      try {
        await deleteBookmark(id);
        pendingDeleteRef.current = null;
      } catch {
        // Restore on failure
        if (bookmark) {
          setBookmarks(prev => [bookmark, ...prev]);
          addToast('Delete failed — restored');
        }
      }
    }, 5000);
  };

  const handleFetchTitle = async () => {
    if (!formData.url.trim()) return;
    setFetchingTitle(true);
    try {
      const data = await fetchMetadata(formData.url);
      if (data.title) {
        setFormData(prev => ({ ...prev, title: data.title }));
        addToast('Title fetched!');
      }
    } catch {
      addToast('Could not fetch title');
    } finally {
      setFetchingTitle(false);
    }
  };

  // Duplicate URL check
  const isDuplicateUrl = (url) => {
    const normalized = url.trim().toLowerCase().replace(/\/+$/, '');
    return bookmarks.some(bm => {
      if (editingBookmark && bm.id === editingBookmark.id) return false;
      return bm.url.trim().toLowerCase().replace(/\/+$/, '') === normalized;
    });
  };

  // ── Modals ──

  const openModal = (bookmark = null) => {
    setEditingBookmark(bookmark);
    if (bookmark) {
      setFormData({
        url: bookmark.url,
        title: bookmark.title,
        description: bookmark.description || '',
        tags: (bookmark.tags || []).join(', ')
      });
    } else {
      setFormData({ url: '', title: '', description: '', tags: '' });
    }
    setIsModalOpen(true);
    setIsCommandPaletteOpen(false);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingBookmark(null);
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
        e.preventDefault();
        openModal();
      }
      if (e.key === 'Escape') {
        setIsCommandPaletteOpen(false);
        setIsModalOpen(false);
        setContextMenu(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Focus trap
  useEffect(() => {
    if (isCommandPaletteOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current.focus(), 50);
    }
  }, [isCommandPaletteOpen]);

  return (
    <div className="flex h-screen bg-[#080808] text-zinc-400 font-sans selection:bg-zinc-700/30 selection:text-white overflow-hidden antialiased animate-fade-in">

      {/* Noise Texture */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-[0.03]"
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}>
      </div>

      {/* ── Sidebar ── */}
      <aside className="w-[260px] border-r border-zinc-900 bg-[#080808]/50 backdrop-blur-sm flex flex-col pt-5 pb-4 px-3 shrink-0 z-10 relative hidden md:flex">
        <div className="flex items-center justify-between mb-8 px-2 group cursor-pointer" onClick={onSignOut} title="Go back to Landing">
          <div className="flex items-center gap-3">
            <div className="w-6 h-6 bg-gradient-to-tr from-white to-zinc-400 rounded-lg flex items-center justify-center shadow-lg shadow-white/5 group-hover:shadow-white/10 transition-shadow">
              <div className="w-2 h-2 bg-black rounded-full" />
            </div>
            <span className="text-[14px] font-bold text-zinc-200 tracking-tight group-hover:text-white transition-colors">Figmenta</span>
          </div>
          <div className="text-[10px] text-zinc-600 border border-zinc-800 rounded px-1.5 py-0.5">Free</div>
        </div>

        <div className="space-y-1 mb-6">
          <div className="px-2 mb-2 text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Workspace</div>
          <NavButton icon={Layout} label="All Bookmarks" active={selectedTag === null} onClick={() => setSelectedTag(null)} count={bookmarks.length} />
          <NavButton icon={Zap} label="Favorites" />
        </div>

        <div className="space-y-1 flex-grow overflow-y-auto custom-scrollbar pr-1">
          <div className="px-2 mb-2 mt-4 text-[10px] font-bold text-zinc-600 uppercase tracking-widest flex items-center justify-between group">
            <span>Collections</span>
            <button className="text-zinc-600 hover:text-white p-0.5 rounded transition-colors opacity-0 group-hover:opacity-100 cursor-pointer"><Plus size={10} /></button>
          </div>
          {allTags.map((tag, idx) => (
            <NavButton
              key={tag}
              icon={Hash}
              label={tag}
              active={selectedTag === tag}
              onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
              delay={idx}
              count={bookmarks.filter(b => (b.tags || []).includes(tag)).length}
            />
          ))}
        </div>

        <div className="pt-3 mt-2 border-t border-zinc-900 px-1">
          <button className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-zinc-900/50 transition-colors group cursor-pointer">
            <div className="w-8 h-8 bg-zinc-800 rounded-full flex items-center justify-center text-[10px] text-white font-medium border border-zinc-700 relative overflow-hidden">
              BM
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="flex flex-col items-start">
              <span className="text-[12px] font-medium text-zinc-300 group-hover:text-white">Bookmark User</span>
              <span className="text-[10px] text-zinc-600">Pro Plan</span>
            </div>
          </button>
        </div>
      </aside>

      {/* ── Main Content ── */}
      <main className="flex-grow flex flex-col min-w-0 bg-[#080808] relative z-0">
        {/* Header */}
        <header className="h-16 border-b border-zinc-900 flex items-center justify-between px-6 shrink-0 bg-[#080808]/80 backdrop-blur-xl z-20 sticky top-0 transition-all">
          <div className="flex items-center gap-3 text-zinc-500 animate-fade-in-left">
            <span className="text-sm font-semibold text-zinc-200">{selectedTag ? `# ${selectedTag}` : 'All Bookmarks'}</span>
            <span className="text-zinc-700 text-lg font-light">/</span>
            <span className="text-xs bg-zinc-900 px-2 py-0.5 rounded-full border border-zinc-800 text-zinc-500">{filteredBookmarks.length}</span>
          </div>

          <div className="flex items-center gap-3 animate-fade-in-right">
            <button
              onClick={() => setIsCommandPaletteOpen(true)}
              className="group flex items-center gap-2 px-3 py-1.5 bg-zinc-900/50 border border-zinc-800 rounded-lg text-[12px] text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 hover:bg-zinc-900 transition-all active:scale-95 cursor-pointer"
            >
              <Search size={12} className="group-hover:text-white transition-colors" />
              <span>Search...</span>
              <span className="ml-2 text-[10px] text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700/50 group-hover:border-zinc-600 transition-colors">⌘K</span>
            </button>

            <div className="h-4 w-[1px] bg-zinc-800 mx-1" />

            <div className="flex bg-zinc-900 rounded-lg p-0.5 border border-zinc-800">
              <ViewToggle icon={Grid} active={viewMode === 'grid'} onClick={() => setViewMode('grid')} />
              <ViewToggle icon={ListIcon} active={viewMode === 'list'} onClick={() => setViewMode('list')} />
            </div>

            <button
              onClick={() => openModal()}
              className="relative overflow-hidden ml-2 bg-white text-black hover:bg-zinc-200 text-[12px] font-bold px-4 py-2 rounded-lg transition-all shadow-[0_0_15px_rgba(255,255,255,0.05)] hover:shadow-[0_0_20px_rgba(255,255,255,0.15)] active:scale-95 group cursor-pointer"
            >
              <span className="relative z-10 flex items-center gap-2">
                <Plus size={14} strokeWidth={3} />
                Add New
              </span>
              <div className="absolute inset-0 -translate-x-full group-hover:animate-shimmer bg-gradient-to-r from-transparent via-white/40 to-transparent z-0" />
            </button>
          </div>
        </header>

        {/* ── Content Area ── */}
        <div className="flex-grow overflow-y-auto p-6 scroll-smooth">
          {loading ? (
            <div className="h-[60vh] flex items-center justify-center">
              <Loader2 size={32} className="text-zinc-600 animate-spin" />
            </div>
          ) : filteredBookmarks.length === 0 ? (
            <div className="h-[60vh] flex flex-col items-center justify-center text-zinc-600 animate-fade-in-up">
              <div className="w-20 h-20 rounded-full bg-zinc-900/50 flex items-center justify-center mb-6 border border-zinc-800 shadow-inner">
                <Command size={32} className="opacity-20" />
              </div>
              <p className="text-sm font-medium text-zinc-400">No bookmarks found.</p>
              <button onClick={() => { setSearchQuery(''); setSelectedTag(null); }} className="mt-4 text-xs text-white bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded-md transition-colors cursor-pointer">Clear filters</button>
            </div>
          ) : (
            <div className="space-y-12 pb-20">
              {groupedBookmarks.map((group, groupIdx) => (
                <div key={group.title} className="animate-fade-in" style={{ animationDelay: `${groupIdx * 100}ms` }}>
                  <div className="flex items-center gap-3 mb-5 pl-1 opacity-60">
                    <Calendar size={12} className="text-zinc-400" />
                    <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest">{group.title}</h4>
                    <div className="h-[1px] flex-grow bg-zinc-900" />
                  </div>

                  {viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                      {group.items.map((b, i) => (
                        <GridCard
                          key={b.id}
                          data={b}
                          index={i}
                          onContextMenu={(e) => handleContextMenu(e, b)}
                          onEdit={() => openModal(b)}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col border border-zinc-800/50 rounded-xl bg-zinc-900/10 overflow-hidden">
                      {group.items.map((b, i) => (
                        <ListRow
                          key={b.id}
                          data={b}
                          index={i}
                          isLast={i === group.items.length - 1}
                          onContextMenu={(e) => handleContextMenu(e, b)}
                          onEdit={() => openModal(b)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* ── Command Palette ── */}
      {isCommandPaletteOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-2xl bg-[#0F0F0F] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden animate-spring-up flex flex-col max-h-[60vh] ring-1 ring-white/5 mx-4">
            <div className="flex items-center px-4 py-4 border-b border-zinc-800 bg-zinc-900/20">
              <Search className="text-zinc-500 mr-3" size={20} />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Type a command or search..."
                className="w-full bg-transparent text-lg text-white placeholder-zinc-600 focus:outline-none"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <div className="flex gap-2">
                <span className="text-[10px] text-zinc-500 border border-zinc-800 px-1.5 py-0.5 rounded">Esc</span>
              </div>
            </div>

            <div className="overflow-y-auto p-2 custom-scrollbar">
              <div className="px-2 py-1.5 text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Suggested</div>
              <CommandItem icon={Plus} label="Create New Bookmark" shortcut="⌘B" onClick={() => openModal()} />
              <CommandItem icon={Layout} label="Show All Bookmarks" onClick={() => { setSelectedTag(null); setIsCommandPaletteOpen(false); }} />

              {allTags.length > 0 && (
                <>
                  <div className="px-2 py-1.5 mt-2 text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Tags</div>
                  {allTags.map(tag => (
                    <CommandItem
                      key={tag}
                      icon={Hash}
                      label={tag}
                      onClick={() => { setSelectedTag(tag); setIsCommandPaletteOpen(false); }}
                    />
                  ))}
                </>
              )}

              {/* Filtered bookmark results */}
              {searchQuery.trim() && filteredBookmarks.length > 0 && (
                <>
                  <div className="px-2 py-1.5 mt-2 text-[10px] font-bold text-zinc-600 uppercase tracking-widest">Results</div>
                  {filteredBookmarks.slice(0, 5).map(bm => (
                    <CommandItem
                      key={bm.id}
                      icon={ArrowUpRight}
                      label={bm.title}
                      onClick={() => { window.open(bm.url, '_blank'); setIsCommandPaletteOpen(false); }}
                    />
                  ))}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Edit/Add Modal ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-md animate-fade-in p-4">
          <div className="w-full max-w-lg bg-[#111] border border-zinc-800 rounded-2xl shadow-2xl p-8 animate-spring-up ring-1 ring-white/10 relative overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent blur-sm" />
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold text-white tracking-tight">{editingBookmark ? 'Edit Bookmark' : 'New Bookmark'}</h2>
              <button onClick={closeModal} className="p-1 rounded-full hover:bg-zinc-800 transition-colors cursor-pointer"><X size={20} className="text-zinc-500 hover:text-white" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-6">
              <InputGroup label="Destination URL" icon={Globe}>
                <div className="flex items-center gap-2">
                  <input required autoFocus type="url" placeholder="https://example.com" value={formData.url} onChange={e => setFormData({ ...formData, url: e.target.value })} className="w-full bg-transparent outline-none text-sm text-white placeholder-zinc-600 font-mono" />
                  <button
                    type="button"
                    onClick={handleFetchTitle}
                    disabled={fetchingTitle}
                    className="text-[10px] px-2 py-1 rounded bg-zinc-800 border border-zinc-700 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-all cursor-pointer whitespace-nowrap disabled:opacity-40"
                  >
                    {fetchingTitle ? <Loader2 size={12} className="animate-spin" /> : '🔗 Fetch'}
                  </button>
                </div>
                {formData.url && isDuplicateUrl(formData.url) && (
                  <p className="text-[10px] text-amber-400 mt-1">⚠ This URL is already bookmarked.</p>
                )}
              </InputGroup>
              <div className="grid grid-cols-2 gap-4">
                <InputGroup label="Title" icon={Layout}>
                  <input type="text" placeholder="Site Name" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="w-full bg-transparent outline-none text-sm text-white placeholder-zinc-600" />
                </InputGroup>
                <InputGroup label="Tags" icon={Tag}>
                  <input type="text" placeholder="dev, design..." value={formData.tags} onChange={e => setFormData({ ...formData, tags: e.target.value })} className="w-full bg-transparent outline-none text-sm text-white placeholder-zinc-600" />
                </InputGroup>
              </div>
              <InputGroup label="Description" icon={Monitor}>
                <input type="text" placeholder="Add a note (optional)..." value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full bg-transparent outline-none text-sm text-white placeholder-zinc-600" />
              </InputGroup>
              <div className="flex justify-end gap-3 pt-4 border-t border-zinc-900">
                <button type="button" onClick={closeModal} className="px-5 py-2.5 text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-lg transition-colors cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 text-xs font-bold bg-white text-black rounded-lg hover:bg-zinc-200 transition-all active:scale-95 shadow-lg shadow-white/10 cursor-pointer">Save Bookmark</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Context Menu ── */}
      <ContextMenu
        isOpen={!!contextMenu}
        position={contextMenu || { x: 0, y: 0 }}
        onClose={() => setContextMenu(null)}
        actions={[
          { label: 'Edit Bookmark', icon: Edit3, onClick: () => openModal(contextMenu?.bookmark) },
          { label: 'Copy URL', icon: Copy, onClick: () => copyToClipboard(contextMenu?.bookmark.url), shortcut: '⌘C' },
          { label: 'Open in New Tab', icon: ArrowUpRight, onClick: () => window.open(contextMenu?.bookmark.url, '_blank') },
          { label: 'Delete', icon: Trash2, danger: true, onClick: () => handleDelete(contextMenu?.bookmark.id), shortcut: '⌫' }
        ]}
      />

      {/* ── Toasts ── */}
      <div className="fixed bottom-8 right-8 z-[70] flex flex-col gap-3 pointer-events-none">
        {toasts.map(t => (
          <div key={t.id} className="bg-[#111] text-zinc-100 border border-zinc-800 px-5 py-3 rounded-xl shadow-2xl flex items-center gap-4 animate-spring-left pointer-events-auto">
            <div className="bg-emerald-500/10 p-1 rounded-full"><CheckCircle2 size={16} className="text-emerald-500" /></div>
            <span className="text-sm font-medium">{t.msg}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ───────────────────────────────────────────
// APP ENTRY POINT
// ───────────────────────────────────────────

export default function App() {
  const [currentView, setCurrentView] = useState(() => {
    try { return sessionStorage.getItem('bm-launched') === '1' ? 'app' : 'landing'; } catch { return 'landing'; }
  });
  const [transitioning, setTransitioning] = useState(false);

  const handleLaunch = () => {
    setTransitioning(true);
    try { sessionStorage.setItem('bm-launched', '1'); } catch { }
    setTimeout(() => {
      setCurrentView('app');
      setTransitioning(false);
    }, 500);
  };

  const handleSignOut = () => {
    setTransitioning(true);
    try { sessionStorage.removeItem('bm-launched'); } catch { }
    setTimeout(() => {
      setCurrentView('landing');
      setTransitioning(false);
    }, 500);
  };

  return (
    <div className={`transition-opacity duration-500 ${transitioning ? 'opacity-0' : 'opacity-100'}`}>
      {currentView === 'landing' ? (
        <LandingPage onLaunch={handleLaunch} />
      ) : (
        <Dashboard onSignOut={handleSignOut} />
      )}
    </div>
  );
}
