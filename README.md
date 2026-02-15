# 📑 Bookmark Manager

A full-stack web application for managing, searching, and organizing web bookmarks with a REST API backend and a modern React frontend.

![Node.js](https://img.shields.io/badge/Node.js-Express-green)
![React](https://img.shields.io/badge/React-Vite-blue)
![Tailwind](https://img.shields.io/badge/TailwindCSS-v4-06B6D4)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **CRUD Operations** | Create, read, update, and delete bookmarks |
| **Tag System** | Organize bookmarks with up to 5 tags each |
| **Real-time Search** | Instantly filter bookmarks by title or URL |
| **Tag Filtering** | Click any tag to filter; active tag highlighted |
| **Validation** | Client-side + server-side validation (URL format, field lengths) |
| **Confirmation Dialog** | Delete confirmation modal prevents accidental removal |
| **Toast Notifications** | Slide-in success/error/warning toasts (replaced banners) |
| **Responsive Design** | Clean card grid that adapts from mobile to desktop |
| **Persistent Storage** | Bookmarks stored in a JSON file on the backend |
| 🌙 **Dark Mode** | Toggle dark/light theme, persisted to localStorage |
| 🔗 **Auto-fetch Title** | Fetch page title from URL with one click |
| ⌨️ **Keyboard Shortcuts** | `Ctrl+K` to search, `Esc` to close modals |
| ⏱️ **Debounced Search** | 300ms debounce via custom `useDebounce` hook |
| ⚠️ **Duplicate URL Warning** | Warns if URL already bookmarked (on blur) |
| ↩️ **Undo Delete** | 5-second grace period with undo toast |
| 🏷️ **Tag Sanitization** | Strips special chars, deduplicates, auto-lowercases |
| 🧪 **Unit Tests** | 11 tests for GET & POST endpoints (Jest + Supertest) |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Node.js, Express.js 5, CORS, UUID, Cheerio |
| **Frontend** | React 19, Vite 7, Axios |
| **Styling** | Tailwind CSS 4, Inter font (Google Fonts) |
| **Storage** | JSON file (`data/bookmarks.json`) |
| **Testing** | Jest 30, Supertest |
| **Language** | JavaScript (ES modules on frontend, CommonJS on backend) |

---

## 📁 Folder Structure

```
bookmark-manager/
├── backend/
│   ├── __tests__/
│   │   └── bookmarks.test.js     # Unit tests (Jest + Supertest)
│   ├── controllers/
│   │   └── bookmarkController.js # Business logic (tag sanitization, CRUD)
│   ├── data/
│   │   └── bookmarks.json        # Persistent storage (5 seed bookmarks)
│   ├── routes/
│   │   ├── bookmarks.js          # Thin route definitions → controller
│   │   └── fetchMetadata.js      # Auto-fetch page title endpoint
│   ├── utils/
│   │   ├── storage.js            # JSON read/write utilities
│   │   └── validate.js           # Bookmark validation logic
│   ├── server.js                 # Express entry point (port 3001)
│   ├── jest.config.js            # Jest test configuration
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── BookmarkForm.jsx  # Add / Edit form + duplicate URL warning
│   │   │   ├── BookmarkItem.jsx  # Bookmark card with URL truncation
│   │   │   ├── BookmarkList.jsx  # Responsive grid layout
│   │   │   ├── ConfirmDialog.jsx # Delete confirmation modal
│   │   │   ├── Header.jsx        # Dark mode toggle
│   │   │   ├── SearchBar.jsx     # Debounced search (Ctrl+K shortcut)
│   │   │   ├── TagFilter.jsx     # Tag pill filter
│   │   │   └── ToastContainer.jsx # Slide-in toast notifications
│   │   ├── hooks/
│   │   │   ├── useBookmarks.js   # CRUD + undo-delete + duplicate detection
│   │   │   ├── useDebounce.js    # 300ms debounce hook
│   │   │   └── useToast.js       # Toast notification state
│   │   ├── services/
│   │   │   └── api.js            # Axios API service (.env-driven)
│   │   ├── App.jsx               # Shell: keyboard shortcuts, dark mode
│   │   ├── main.jsx              # React entry point
│   │   └── index.css             # Tailwind + animations
│   ├── .env                      # API URL env variable
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── start.bat                     # Windows one-click start
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v18 or higher
- **npm** v9 or higher

### Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd bookmark-manager

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install
```

### Running the Application

**Option A — One-click start (Windows):**
```bash
cd bookmark-manager
start.bat
```

**Option B — Manual start (two terminals):**

```bash
# Terminal 1 — Backend
cd backend
npm run dev        # Starts on http://localhost:3001

# Terminal 2 — Frontend
cd frontend
npm run dev        # Starts on http://localhost:5173
```

Then open **http://localhost:5173** in your browser.

### Running Tests

```bash
cd backend
npm test           # Runs 11 unit tests
```

---

## 📡 API Documentation

Base URL: `http://localhost:3001`

### Endpoints

| Method | Endpoint | Description | Success | Error |
|--------|----------|-------------|---------|-------|
| `GET` | `/bookmarks` | List all bookmarks | 200 | — |
| `GET` | `/bookmarks?tag=react` | Filter by tag | 200 | — |
| `POST` | `/bookmarks` | Create bookmark | 201 | 400 |
| `PUT` | `/bookmarks/:id` | Update bookmark | 200 | 400 / 404 |
| `DELETE` | `/bookmarks/:id` | Delete bookmark | 200 | 404 |
| `POST` | `/fetch-metadata` | Auto-fetch page title | 200 | 400 / 422 / 500 |

### Validation Rules

| Field | Rule |
|-------|------|
| `url` | **Required** — must be valid URL (e.g. `https://...`) |
| `title` | **Required** — max 200 characters |
| `description` | Optional — max 500 characters |
| `tags` | Optional array — max 5 tags, auto-lowercased |

### Example — Create Bookmark

```bash
curl -X POST http://localhost:3001/bookmarks \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://example.com",
    "title": "Example Site",
    "description": "An example bookmark",
    "tags": ["example", "test"]
  }'
```

---

## 🎨 Design Choices

- **JSON file storage** — chosen for simplicity and zero-config persistence; ideal for a small-scale personal bookmark tool. Easily swappable to a database later.
- **Express 5** — latest version with improved error handling and modern features.
- **Tailwind CSS 4** — utility-first styling via the Vite plugin for zero-config setup, fast build times.
- **Client + Server validation** — client-side for instant UX feedback; server-side as the authoritative source of truth.
- **Responsive 2-column grid** — balances information density with readability across devices.
- **Hover-reveal actions** — edit/delete buttons appear on hover to keep the interface clean.

---

## 🤖 AI Tools Used

- **Antigravity (Gemini)** — used for planning, code generation, scaffolding, debugging, and documentation.

---

## ⏱️ Time Spent

| Phase | Time |
|-------|------|
| Setup & Scaffolding | ~5 min |
| Backend Development | ~15 min |
| Frontend Development | ~20 min |
| Integration & Polish | ~10 min |
| Bonus Features | ~15 min |
| Documentation | ~10 min |
| **Total** | **~75 min** |

---

## 📝 License

MIT
