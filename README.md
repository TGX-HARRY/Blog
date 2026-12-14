# InkSpace — Editorial Blogging Platform & Author Studio

## Overview
InkSpace is a modern, feature‑rich blogging platform and author studio built with **React 18**, **Vite**, **Tailwind CSS**, and **React Router v6**. It provides a clean dark‑mode UI, a powerful dashboard for managing posts, comments, and author settings, and a public‑facing site for readers.

![InkSpace Screenshot](https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80)

---

## Quick Start & Installation

### Prerequisites
- Node.js (v18+ recommended)
- npm (or pnpm/yarn)

### Setup
```bash
# Clone the repository
git clone https://github.com/TGX-HARRY/Blog.git
cd Blog/Frontend

# Install dependencies
npm install

# Run the development server
npm run dev
```
The app will be available at `http://localhost:5173`.

### Build for Production
```bash
npm run build
# The static files are generated in the `dist/` directory.
```

---

## Project Structure
```
frontend/
├─ src/
│  ├─ components/          # Reusable UI components
│  │  ├─ layout/            # Navbar, Footer, etc.
│  │  └─ common/            # DemoRoleBanner and other shared parts
│  ├─ layouts/            # Public, Dashboard, Admin layouts
│  ├─ pages/              # Route‑level pages
│  └─ index.css           # Tailwind utilities
├─ public/                # Static assets
└─ vite.config.js         # Vite configuration
```

---

## Features
- Dark‑mode UI with glass‑morphism accents
- Role‑based layouts (Public, Dashboard, Admin)
- Real‑time search modal
- Flexible navigation with React Router v6
- Easy theming via Tailwind CSS

---

## Contributing
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/awesome-feature`)
3. Make your changes and ensure the dev server runs without errors
4. Submit a Pull Request

---

## License
This project is licensed under the MIT License. See the `LICENSE` file for details.


An editorial blogging platform and content management system built with **React 18**, **Vite**, **Tailwind CSS**, and **React Router v6**. Designed for technical depth, readability, and modern content creation.

![InkSpace Platform](https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80)

---

## 1. Quick Start & Installation

### Prerequisites
- Node.js (v18+ recommended)
- npm or pnpm

### Installation Steps
```bash
# Clone or navigate to the project directory
cd "BEE Project"

# Install dependencies
npm install

# Start development dev server with hot reload
npm run dev

# Run production build
npm run build
```

The application runs locally by default at `http://localhost:5173`.

---

## 2. Demo Accounts & Role Switching

This application runs as a **frontend-only SPA** with full client-side persistence in `localStorage`. You can switch between demo roles at any time using the **top demo banner**:

| Role | Demo User | Email | Capabilities |
| :--- | :--- | :--- | :--- |
| **Reader** | Jordan Miller | `reader@inkspace.dev` | Read essays, like, bookmark, and post comments |
| **Author** | Marcus Chen | `marcus@inkspace.dev` | Full Markdown editor, write stories, draft auto-save, manage personal comments |
| **Admin** | Elena Rostova | `admin@inkspace.dev` | Platform-wide post moderation, user directory & role governance, platform settings |

> [!NOTE]
> All credentials and role changes are stored in client-side `localStorage`. Click **"Reset Seeds"** in the top banner or footer at any time to restore the initial database state.

---

## 3. Key Features

### Editorial Reading Experience
- **Typography & Layout**: High-contrast, warm off-white editorial aesthetic with Newsreader serif headings and JetBrains Mono code blocks.
- **Markdown & Syntax Highlighting**: Full Markdown parsing via `react-markdown` with `rehype-highlight` syntax coloring and a 1-click **Copy Code** button.
- **Sanitized HTML**: Content sanitized with `DOMPurify` to guard against XSS vulnerabilities.
- **Reading Progress Indicator**: Top fixed progress bar calculating reading depth dynamically.
- **Dynamic Table of Contents**: Automatically parsed from `##` and `###` headings with smooth scrolling and active-section highlighting.
- **Interactive Discussion**: Threaded nested replies, comment editing, deletion with confirmation dialogs, and moderation badges.
- **Social & Bookmarking**: Live like counter, bookmark storage, and Web Share API with clipboard fallback.

### Author Studio (`/dashboard`)
- **Analytics Dashboard**: Weekly reader engagement area charts powered by `Recharts`, post count metrics, and recent comments.
- **Markdown Editor**: Responsive writing studio supporting **Write**, **Split**, and **Live Preview** modes.
- **Rich Formatting Toolbar**: Quick actions for Bold, Italic, H2, H3, Blockquotes, Lists, Inline Code, and Code Blocks.
- **Local Image Preview**: Simulated cover upload via browser Object URLs and curated stock presets.
- **Word Count & Reading Time**: Live calculation updating as you type.
- **Auto-Save Drafts**: Automatic background draft snapshot saving to `localStorage` with a visible timestamp badge.
- **Scheduling**: Post scheduling with date and time picker.

### Admin Control Panel (`/admin`)
- **Global Overview**: Monthly article publishing telemetry, member signups, and pending moderation queue counts.
- **Post Directory**: Search, filter by author, category, or status; publish/unpublish stories; toggle **Featured** status for homepage showcase.
- **User Directory**: Search members, promote/demote roles (`reader` ↔ `author` ↔ `admin`), activate/deactivate accounts, with built-in protection against self-demotion.
- **Global Comment Moderation**: Approve, hide, or delete community comments across all posts.
- **Data Portability**: 1-click JSON snapshot backup download and factory seed reset.

---

## 4. Project Structure

```
src/
├── assets/                  # Static assets and icons
├── components/
│   ├── common/              # Badge, ConfirmationModal, EmptyState, Pagination, Skeletons, DemoRoleBanner
│   ├── layout/              # Navbar, Footer, SearchModal
│   ├── blog/                # ArticleCard, MarkdownRenderer, TableOfContents, CommentSection, NewsletterBox
│   └── ...
├── contexts/
│   ├── AuthContext.jsx      # Role switching, login, register, session persistence
│   └── BlogContext.jsx      # Posts, comments, users, categories, tags, and settings state
├── data/
│   ├── seedUsers.js         # Realistic seed users (reader, authors, admin)
│   ├── seedPosts.js         # 14+ comprehensive technical Markdown essays
│   └── seedComments.js      # Nested comments and moderation queue seeds
├── hooks/
│   ├── useDocumentTitle.js  # Dynamic SEO page titles and meta descriptions
│   ├── useReadingProgress.js# Scroll progress percentage
│   └── useDebounce.js       # Search input debouncing
├── layouts/
│   ├── PublicLayout.jsx     # Header, navbar, content outlet, and footer
│   ├── DashboardLayout.jsx  # Author studio sidebar and top bar
│   └── AdminLayout.jsx      # Admin console sidebar and top bar
├── pages/
│   ├── public/              # HomePage, ExplorePage, CategoryPage, TagPage, PostDetailPage, AuthorProfilePage
│   ├── auth/                # LoginPage, RegisterPage, ForgotPasswordPage
│   ├── dashboard/           # DashboardOverview, MyPostsPage, PostEditorPage, CommentManagerPage, AuthorSettingsPage
│   ├── admin/               # AdminOverview, AdminPostsPage, AdminUsersPage, AdminCommentsPage, AdminSettingsPage
│   └── NotFound.jsx         # Custom 404 page
├── routes/
│   ├── AppRoutes.jsx        # Route definitions
│   └── ProtectedRoute.jsx   # Role permission guard with 1-click demo switcher fallback
├── services/
│   ├── storageService.js    # LocalStorage versioned access and seed initialization
│   ├── postService.js       # CRUD and filter operations for articles
│   ├── userService.js       # User management and role governance
│   ├── commentService.js    # Comment CRUD and moderation statuses
│   └── apiClient.js         # Axios instance prepared for future backend integration
├── utils/
│   ├── slugify.js           # URL slug generator
│   ├── readingTime.js       # Reading time & word count calculator
│   ├── markdown.js          # TOC extraction and DOMPurify sanitizer
│   ├── validation.js        # Form validation and password strength
│   └── date.js              # Relative and publication date formatting
├── App.jsx                  # Root component with Toast container
├── main.jsx                 # Entry point
└── index.css                # Typography, prose-editorial styles, and syntax highlighting
```

---

## 5. Backend API

The Express API is mounted under `/api` and uses MongoDB. Configure
`backend/.env.development` or `backend/.env.production` from
[`backend/.env.example`](./backend/.env.example); use a unique random
`JWT_SECRET` of at least 32 bytes and never commit real credentials.

The frontend's demo/local-storage services are not yet fully connected to the
backend. Set its API base URL to the deployed API's `/api` path and update
service methods to consume the API response envelope. Browser clients using
the HttpOnly `accessToken` cookie need credentialed requests and an exact
allowlisted origin; non-browser clients may use `Authorization: Bearer <token>`.
Demo tokens are not accepted by the API.

The backend's request/response cycle, security behavior, newer workflows, and
complete endpoint list are documented in
[`backend/API_WORKFLOW.md`](./backend/API_WORKFLOW.md). See
[`backend/AUTH_ENDPOINTS.md`](./backend/AUTH_ENDPOINTS.md) for Google sign-in,
logout, verification, and password recovery, and
[`backend/COMMENT_WORKFLOW.md`](./backend/COMMENT_WORKFLOW.md) for the comment
API and its frontend handoff.

## 6. Deploy frontend and backend together on Vercel

The repository root includes a Vercel Services configuration. It builds the
Vite frontend and Express backend as separate services inside one Vercel
project, then exposes them on the same domain:

- `/api/*` routes to the Express backend.
- Every other route routes to the Vite frontend.

In the Vercel project, set these environment variables for the backend:

| Variable | Value |
| :--- | :--- |
| `MONGODB_URI` | Your MongoDB connection string |
| `JWT_SECRET` | A random secret of at least 32 bytes |
| `CORS_ORIGIN` | The deployed HTTPS frontend origin, for example `https://my-blog.vercel.app` |
| `FRONTEND_URL` | The same deployed HTTPS frontend origin |
| `AUTH_COOKIE_SECURE` | `true` |
| `AUTH_COOKIE_SAME_SITE` | `lax` |

Configure the remaining backend variables from `backend/.env.example` as
needed. Deploy from the repository root so `vercel.json` is detected:

```bash
npx vercel@latest deploy
```

The frontend's production build uses `/api`, so browser requests stay on the
same Vercel domain. The backend's `CORS_ORIGIN` must exactly match that domain.

---

## 7. License
MIT License. Created for technical writers, architects, and product craftspeople.
