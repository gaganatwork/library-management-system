# LibraryOS — Library Management System

## Project Overview

LibraryOS is a full-stack web application for managing a college or school library. It allows library staff (admin and librarians) to manage books, members, issue/return transactions, overdue tracking, and fine collection — all through a modern, professional web interface.

The backend is a REST API built with Node.js and Express, connected to MongoDB via Mongoose. The frontend is a React SPA built with Vite and styled with Tailwind CSS v4.

---

## Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js | Runtime environment |
| Express.js v5 | Web framework / REST API |
| MongoDB | Database (local, port 27017) |
| Mongoose v9 | ODM (Object Data Modeling) |
| JWT (jsonwebtoken) | Authentication & authorization |
| bcryptjs | Password hashing (12 salt rounds) |
| Multer | File upload (book cover images, max 5 MB) |
| dotenv | Environment variable management |
| nodemon | Auto-restart during development |

> **Note:** `nodemailer` is listed in package.json but is **not used** anywhere in the current codebase. It is a leftover dependency.

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 | UI framework |
| React DOM | DOM rendering |
| Vite v8 | Build tool & dev server |
| Tailwind CSS v4 | Styling (via @tailwindcss/vite plugin) |
| Axios | HTTP client (API calls) |
| React Router DOM v7 | Client-side routing |
| React Hot Toast | Notifications |
| Lucide React | Icons |
| Framer Motion | Animation library (installed, available for use) |

> **Note:** `react` and `react-dom` are installed in `node_modules` but are **missing from `frontend/package.json` dependencies**. They should be added explicitly: `"react": "^18.x.x"` and `"react-dom": "^18.x.x"`.

---

## Project Structure

```
New folder/                        ← Backend root
│
├── config/
│   └── db.js                      — MongoDB connection (mongoose.connect)
│
├── controllers/
│   ├── authController.js          — register, login (JWT issued on both)
│   ├── bookController.js          — Book CRUD, cover image handling
│   ├── categoryController.js      — Category CRUD
│   ├── memberController.js        — Member CRUD
│   ├── issueController.js         — Issue & return book logic + fine calc
│   └── dashboardController.js     — Stats, recent 10 issues, overdue list
│
├── middleware/
│   ├── authMiddleware.js          — protect (JWT verify) + authorize (role check)
│   ├── errorHandler.js            — Global error handler (CastError, 11000, ValidationError, JWT errors)
│   └── upload.js                  — Multer config: diskStorage → uploads/, 5 MB limit, images only
│
├── models/
│   ├── User.js                    — Staff schema: name, email, password (bcrypt pre-save hook), role
│   ├── Book.js                    — Book schema: title, isbn (unique), author, publisher, category, quantity, availableCopies, coverImage
│   ├── Category.js                — Category schema: name (unique), description
│   ├── Member.js                  — Member schema: name, email (unique), phone, course, rollNo (unique), isActive
│   └── IssueBook.js               — Transaction schema: bookId, memberId, issuedBy, issueDate, dueDate, returnDate, fine, status
│
├── routes/
│   ├── authRoutes.js              — /api/auth/*
│   ├── bookRoutes.js              — /api/books/*
│   ├── categoryRoutes.js          — /api/categories/*
│   ├── memberRoutes.js            — /api/members/*
│   ├── issueRoutes.js             — /api/issue/*
│   └── dashboardRoutes.js         — /api/dashboard/*
│
├── utils/
│   └── fineCalculator.js          — calculateFine(), isOverdue(), getDaysOverdue()
│
├── uploads/                       — Stored book cover images (served as static at /uploads)
│
├── main.js                        — Express app entry point (PORT from .env, default 3000)
├── package.json                   — Backend dependencies
└── .env                           — Environment variables (PORT=1000, MONGO_URI, JWT_SECRET, etc.)

frontend/                          ← Frontend root (Vite + React)
│
├── src/
│   ├── components/
│   │   ├── Layout.jsx             — Sidebar (collapsible) + topbar shell, uses Outlet
│   │   └── ProtectedRoute.jsx     — Redirects to /login if no user in context
│   │
│   ├── context/
│   │   └── AuthContext.jsx        — Global auth state (user, login, logout) via localStorage
│   │
│   ├── pages/
│   │   ├── Login.jsx              — Animated login page (particles, book shelf, floating orbs)
│   │   ├── Dashboard.jsx          — 8 stat cards + recent 10 transactions table
│   │   ├── Books.jsx              — Book management (CRUD + cover image upload)
│   │   ├── Members.jsx            — Member management (CRUD + active toggle)
│   │   ├── Categories.jsx         — Category management (CRUD, color-coded cards)
│   │   ├── Issues.jsx             — Issue & return books (filter by status/member)
│   │   └── Overdue.jsx            — Overdue books with member contact info + days overdue
│   │
│   ├── services/
│   │   └── api.js                 — Axios instance (/api base) + interceptors + all API functions
│   │
│   ├── App.jsx                    — Route definitions (BrowserRouter, protected layout shell)
│   ├── main.jsx                   — React entry point (ReactDOM.createRoot)
│   └── index.css                  — Global styles, custom utility classes (glass, card-hover, badge-*)
│
├── index.html                     — HTML shell
├── vite.config.js                 — Vite config: React plugin, Tailwind plugin, proxy → localhost:1000
└── package.json                   — Frontend dependencies
```

---

## Features

### Authentication
- Staff login with email and password
- JWT token issued on login and register, stored in `localStorage`
- Token auto-attached to every API request via Axios request interceptor
- Automatic redirect to `/login` on 401 response via Axios response interceptor
- Role-based access control: `admin` and `librarian` roles active; `student` role exists in User model enum but has no dedicated portal or routes

### Books Management
- Add books with title, ISBN, author, publisher, category, quantity, and optional cover image
- Cover image uploaded via `multipart/form-data`, stored in `/uploads`, served as static files
- Edit book details — quantity changes automatically adjust `availableCopies` by the delta
- Delete books (admin only)
- Search by title, author, or ISBN (case-insensitive regex)
- Filter by category ID
- `availableCopies` tracked in real time: decremented on issue, incremented on return

### Members Management
- Register library members with name, email, phone, roll number, course
- Activate or deactivate members (`isActive` flag) — inactive members cannot borrow books
- Search members by name, email, or roll number
- Edit and delete member records
- Delete restricted to admin only

### Categories Management
- Create, edit, delete book categories (name + description)
- GET endpoints are public (no auth required)
- All write operations restricted to admin only
- Used to populate category filter on Books page

### Issue & Return System
- Issue a book: validates available copies > 0 and member `isActive`
- Records `issuedBy` (the logged-in staff member) automatically
- Return a book: sets `returnDate`, calculates fine, updates status to `returned`
- `availableCopies` updated atomically on issue and return
- Filter transactions by `status` (issued / returned) and by `memberId`
- `isOverdue` flag added to each issue record in `getIssuedBooks` response

### Fine Calculator (`utils/fineCalculator.js`)
- `calculateFine(dueDate, returnDate)` — returns fine amount in dollars
  - Grace period: `GRACE_PERIOD_DAYS` from `.env` (default: 7 days)
  - Fine rate: `FINE_PER_DAY` from `.env` (default: $1/day)
  - Fine = `(daysLate - gracePeriod) × finePerDay`, minimum 0
- `isOverdue(dueDate)` — returns `true` if current date is past `dueDate`
- `getDaysOverdue(dueDate)` — returns days past grace period (0 if within grace)

### Dashboard
- `GET /api/dashboard` — stats object:
  - `totalBooks` (sum of all quantities)
  - `availableBooksCount` (sum of all `availableCopies`)
  - `availablePercentage`, `issuedPercentage`, `overduePercentage`
  - `issuedBooks` count, `returnedBooks` count
  - `totalMembers` (active only)
  - `pendingReturns` (issued books past due date)
  - `fineCollected` (sum of fines on returned books)
- `GET /api/dashboard/recent-issues` — last 10 transactions (populated book + member)
- `GET /api/dashboard/overdue` — all issued books past `dueDate` with `daysOverdue` computed

### Overdue Tracking
- Lists all currently issued books past their `dueDate`
- Computes `daysOverdue` at query time (not stored)
- Shows member contact details (name, email, phone, rollNo)

---

## API Endpoints

### Auth — `/api/auth`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/auth/register | Public | Register new staff account, returns JWT |
| POST | /api/auth/login | Public | Login, returns JWT + user object |
| GET | /api/auth/me | Private (protect) | Returns current logged-in user (from JWT) |

### Books — `/api/books`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | /api/books | Admin, Librarian | Get all books (search + category filter) |
| GET | /api/books/:id | Admin, Librarian | Get single book |
| POST | /api/books | Admin, Librarian | Create new book (multipart or JSON) |
| PUT | /api/books/:id | Admin, Librarian | Update book (multipart for image change) |
| DELETE | /api/books/:id | Admin only | Delete book |

### Members — `/api/members`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | /api/members | Admin, Librarian | Get all members (search by name/email/rollNo) |
| GET | /api/members/:id | Admin, Librarian | Get single member |
| POST | /api/members | Admin, Librarian | Create new member |
| PUT | /api/members/:id | Admin, Librarian | Update member |
| DELETE | /api/members/:id | Admin only | Delete member |

### Categories — `/api/categories`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | /api/categories | Public | Get all categories (sorted by name) |
| GET | /api/categories/:id | Public | Get single category |
| POST | /api/categories | Admin only | Create category |
| PUT | /api/categories/:id | Admin only | Update category |
| DELETE | /api/categories/:id | Admin only | Delete category |

### Issue & Return — `/api/issue`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | /api/issue/issue-book | Admin, Librarian | Issue a book (bookId, memberId, dueDate) |
| POST | /api/issue/return-book | Admin, Librarian | Return a book (issueId), calculates fine |
| GET | /api/issue/issued-books | Admin, Librarian | Get all transactions (?status=&memberId=) |
| GET | /api/issue/issued-books/:id | Admin, Librarian | Get single transaction |

### Dashboard — `/api/dashboard`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | /api/dashboard | Admin, Librarian | Full stats object |
| GET | /api/dashboard/recent-issues | Admin, Librarian | Last 10 transactions |
| GET | /api/dashboard/overdue | Admin, Librarian | All overdue books with daysOverdue |

---

## User Roles

| Role | Permissions |
|------|-------------|
| **admin** | Full access — all CRUD including delete, category management |
| **librarian** | Books, members, issue/return — cannot delete or manage categories |
| **student** | Defined in User model enum only — no routes, no portal currently |

---

## Database Models

### User
| Field | Type | Notes |
|-------|------|-------|
| name | String | Required, trimmed |
| email | String | Unique, required, lowercased |
| password | String | Min 6 chars, `select: false`, bcrypt hashed via pre-save hook (12 rounds) |
| role | String | enum: `admin`, `librarian`, `student` — default: `librarian` |

### Book
| Field | Type | Notes |
|-------|------|-------|
| title | String | Required, trimmed |
| isbn | String | Unique, required, trimmed |
| author | String | Required, trimmed |
| publisher | String | Optional, default `''` |
| category | ObjectId | Ref: Category, required |
| quantity | Number | Required, min 0 — total physical copies |
| availableCopies | Number | Min 0 — auto-set to quantity on create if undefined |
| coverImage | String | File path, default `''` |

### Category
| Field | Type | Notes |
|-------|------|-------|
| name | String | Unique, required, trimmed |
| description | String | Optional, default `''` |

### Member
| Field | Type | Notes |
|-------|------|-------|
| name | String | Required, trimmed |
| email | String | Unique, required, lowercased |
| phone | String | Optional, default `''` |
| course | String | Optional, default `''` |
| rollNo | String | Unique, required, trimmed |
| isActive | Boolean | Default `true` — `false` blocks book issuing |

### IssueBook
| Field | Type | Notes |
|-------|------|-------|
| bookId | ObjectId | Ref: Book, required |
| memberId | ObjectId | Ref: Member, required |
| issuedBy | ObjectId | Ref: User (staff who issued) |
| issueDate | Date | Default: `Date.now` |
| dueDate | Date | Required, set by staff |
| returnDate | Date | Default: `null`, set on return |
| fine | Number | Default 0, min 0 — calculated at return time |
| status | String | enum: `issued`, `returned`, `overdue` — default `issued` (note: `overdue` status is defined in schema but **not set programmatically** — overdue detection is done in-memory via `isOverdue()`) |

---

## Environment Variables (`.env`)

```
PORT=1000
MONGO_URI=mongodb://localhost:27017/library_management
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
GRACE_PERIOD_DAYS=7
FINE_PER_DAY=1
```

> Backend listens on **port 1000**. Frontend Vite dev server proxies `/api` and `/uploads` to `http://localhost:1000`.

---

## Setup & Installation

### Prerequisites
- Node.js v18 or higher
- MongoDB running locally on port 27017

### Steps

```bash
# 1. Install backend dependencies
cd "New folder"
npm install

# 2. Install frontend dependencies
cd "New folder/frontend"
npm install

# 3. Start the backend (Terminal 1) — runs on port 1000
cd "New folder"
npm start
# or: node main.js

# 4. Start the frontend dev server (Terminal 2) — runs on port 5173
cd "New folder/frontend"
npx vite

# 5. Open in browser
http://localhost:5173
```

> **Database seeding:** The `seed.js` file has been removed from this project. To populate the database, use the `/api/auth/register` endpoint to create your first admin user, then add categories, books, and members through the UI.

---

## Default Login

There are no pre-seeded credentials. Register your first admin via:

```
POST /api/auth/register
{
  "name": "Your Name",
  "email": "admin@example.com",
  "password": "yourpassword",
  "role": "admin"
}
```

---

## UI Pages

| Page | Route | Description |
|------|-------|-------------|
| Login | /login | Animated login with floating particles, gradient orbs, and book shelf |
| Dashboard | / | 8 live stat cards + recent 10 transactions table |
| Books | /books | Book list with covers, search, category filter, full CRUD |
| Members | /members | Member list with search, active/inactive toggle, full CRUD |
| Categories | /categories | Color-coded category cards with CRUD |
| Issue / Return | /issues | Issue books to members, return books, filter by status |
| Overdue | /overdue | Overdue books list with member contact info and days overdue |

---

## Security Notes

- Passwords hashed with bcrypt (12 rounds) via Mongoose pre-save hook
- JWT tokens expire after `JWT_EXPIRES_IN` (default 7 days)
- Token validated on every protected request via `protect` middleware
- Role-based middleware (`authorize`) prevents unauthorized access at route level
- Book update uses explicit field whitelisting to prevent overwriting sensitive fields
- Mongoose schema validators handle input validation
- Duplicate key detection for ISBN, email, and roll numbers (error code 11000)
- Password field has `select: false` — not returned in queries by default

---

## Known Issues & Limitations

- `react` and `react-dom` are missing from `frontend/package.json` dependencies (present in `node_modules` but should be listed explicitly)
- `nodemailer` is in backend `package.json` but not used — can be removed
- `student` role exists in User schema enum and is shown on the Login page UI, but there are no student-specific routes or portal
- `overdue` status exists in IssueBook schema enum but is never set by the application — overdue detection is purely in-memory via `isOverdue()`
- No pagination on book/member lists (suitable for small libraries)
- Cover images stored locally in `/uploads` — should use cloud storage (S3/Cloudinary) in production
- No email notifications for due dates or overdue books (nodemailer present but unused)
- No soft delete — all deletions are permanent
- MongoDB connection uses no authentication — add credentials for production
- No borrow request/approval flow — librarian issues books directly
- No student self-service portal

---

*Built with Node.js, Express.js v5, MongoDB, Mongoose, React, Vite, and Tailwind CSS v4*
