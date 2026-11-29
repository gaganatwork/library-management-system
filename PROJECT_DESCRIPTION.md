# LibraryOS — Project Description

## Overview

LibraryOS is a full-stack library management system for colleges and schools. It lets library staff manage books, members, issue/return transactions, overdue tracking, and fine collection through a web interface.

The backend is a REST API built with Node.js + Express v5, connected to MongoDB via Mongoose. The frontend is a React 19 SPA built with Vite and styled with Tailwind CSS v4.

---

## Tech Stack

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | v18+ | Runtime |
| Express.js | v5.2 | Web framework / REST API |
| MongoDB | local (27017) | Database |
| Mongoose | v9.8 | ODM |
| jsonwebtoken | v9 | JWT auth |
| bcryptjs | v3 | Password hashing (12 salt rounds) |
| Multer | v2.2 | File uploads (book cover images, max 5 MB) |
| dotenv | v17 | Environment variable management |
| nodemon | v3 | Dev auto-restart |
| cors | v2.8 | Cross-origin request handling |

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 19 | UI framework |
| React Router DOM | v7 | Client-side routing |
| Vite | v8 | Build tool + dev server |
| Tailwind CSS | v4 | Styling (via @tailwindcss/vite plugin) |
| Axios | — | HTTP client + interceptors |
| Framer Motion | — | Animations |
| Lucide React | — | Icons |
| React Hot Toast | — | Toast notifications |

---

## Project Structure

```
(project root)/                     ← Backend root
│
├── config/
│   └── db.js                       — Mongoose connection with 5s timeout
│
├── controllers/
│   ├── authController.js           — login (JWT), getMe
│   ├── userController.js           — createStaff, getAllStaff, deleteStaff (admin only)
│   ├── bookController.js           — Book CRUD, cover image handling, regex-safe search
│   ├── categoryController.js       — Category CRUD; GET is public, writes are admin-only
│   ├── memberController.js         — Member CRUD, allow-list field update, active toggle
│   ├── issueController.js          — Issue/return book logic, atomic copy tracking, fine calc
│   └── dashboardController.js      — Aggregated stats, recent 10 issues, overdue list
│
├── middleware/
│   ├── authMiddleware.js           — protect (JWT verify) + authorize (role check)
│   ├── errorHandler.js             — Global handler: CastError, 11000, ValidationError, JWT errors
│   └── upload.js                   — Multer diskStorage → uploads/, 5 MB limit, images only
│
├── models/
│   ├── User.js                     — name, email, password (bcrypt pre-save), role (admin|librarian)
│   ├── Book.js                     — title, isbn (unique), author, publisher, category, quantity, availableCopies, coverImage
│   ├── Category.js                 — name (unique), description
│   ├── Member.js                   — name, email (unique), phone, course, rollNo (unique), isActive
│   └── IssueBook.js                — bookId, memberId, issuedBy, issueDate, dueDate, returnDate, fine, status
│
├── routes/
│   ├── authRoutes.js               — /api/auth/login, /api/auth/me
│   ├── userRoutes.js               — /api/users (admin only — staff management)
│   ├── bookRoutes.js               — /api/books
│   ├── categoryRoutes.js           — /api/categories
│   ├── memberRoutes.js             — /api/members
│   ├── issueRoutes.js              — /api/issue
│   └── dashboardRoutes.js          — /api/dashboard
│
├── utils/
│   └── fineCalculator.js           — calculateFine(), isOverdue(), getDaysOverdue()
│
├── uploads/                        — Stored book cover images (served as static at /uploads)
├── main.js                         — Express app entry point (port from .env, default 3000)
├── createAdmin.js                  — One-time script to seed the first admin account
├── package.json                    — Backend dependencies
└── .env                            — Environment variables

frontend/                           ← Vite + React SPA
│
├── src/
│   ├── components/
│   │   ├── Layout.jsx              — Collapsible sidebar + topbar shell, Outlet wrapper
│   │   └── ProtectedRoute.jsx      — Redirects to /login if no user in auth context
│   │
│   ├── context/
│   │   └── AuthContext.jsx         — Global auth state (user, login, logout) via localStorage
│   │
│   ├── pages/
│   │   ├── Login.jsx               — Animated login (particles, book shelf, floating orbs)
│   │   ├── Dashboard.jsx           — 8 stat cards + recent 10 transactions table
│   │   ├── Books.jsx               — Book CRUD + cover image upload
│   │   ├── Members.jsx             — Member CRUD + active/inactive toggle
│   │   ├── Categories.jsx          — Category CRUD, color-coded cards
│   │   ├── Issues.jsx              — Issue & return books, filter by status/member
│   │   └── Overdue.jsx             — Overdue list with member contact info + days overdue
│   │
│   ├── services/
│   │   └── api.js                  — Axios instance + request/response interceptors + all API functions
│   │
│   ├── App.jsx                     — Route definitions (BrowserRouter + protected layout)
│   ├── main.jsx                    — ReactDOM.createRoot entry point
│   └── index.css                   — Global styles, glass/card-hover/badge-* utility classes
│
├── index.html
├── vite.config.js                  — React plugin, Tailwind plugin, proxy → localhost:1000
└── package.json
```

---

## API Endpoints

### Auth — `/api/auth`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/login` | Public | Login, returns JWT + user object |
| GET | `/api/auth/me` | Private | Returns current logged-in user from JWT |

### Staff — `/api/users`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/users` | Admin only | Create a librarian account |
| GET | `/api/users` | Admin only | List all staff accounts |
| DELETE | `/api/users/:id` | Admin only | Delete a staff account (cannot self-delete) |

### Books — `/api/books`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/books` | Admin, Librarian | All books — supports `?search=` and `?category=` |
| GET | `/api/books/:id` | Admin, Librarian | Single book |
| POST | `/api/books` | Admin, Librarian | Create book (multipart/form-data for cover image) |
| PUT | `/api/books/:id` | Admin, Librarian | Update book; quantity delta auto-adjusts availableCopies |
| DELETE | `/api/books/:id` | Admin only | Delete book (blocked if copies are currently issued) |

### Members — `/api/members`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/members` | Admin, Librarian | All members — supports `?search=` |
| GET | `/api/members/:id` | Admin, Librarian | Single member |
| POST | `/api/members` | Admin, Librarian | Create member |
| PUT | `/api/members/:id` | Admin, Librarian | Update member (allow-listed fields only) |
| DELETE | `/api/members/:id` | Admin only | Delete member (blocked if books are currently issued) |

### Categories — `/api/categories`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/categories` | Public | All categories, sorted by name |
| GET | `/api/categories/:id` | Public | Single category |
| POST | `/api/categories` | Admin only | Create category |
| PUT | `/api/categories/:id` | Admin only | Update category |
| DELETE | `/api/categories/:id` | Admin only | Delete (blocked if books are assigned to it) |

### Issue & Return — `/api/issue`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/issue/issue-book` | Admin, Librarian | Issue a book (bookId, memberId, dueDate) |
| POST | `/api/issue/return-book` | Admin, Librarian | Return a book, calculates fine |
| GET | `/api/issue/issued-books` | Admin, Librarian | All transactions — supports `?status=` and `?memberId=` |
| GET | `/api/issue/issued-books/:id` | Admin, Librarian | Single transaction |

### Dashboard — `/api/dashboard`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/dashboard` | Admin, Librarian | Full stats object |
| GET | `/api/dashboard/recent-issues` | Admin, Librarian | Last 10 transactions (populated) |
| GET | `/api/dashboard/overdue` | Admin, Librarian | All overdue books with daysOverdue |

---

## User Roles

| Role | Permissions |
|------|-------------|
| **admin** | Full access — all CRUD, staff management, all delete operations, category writes |
| **librarian** | Books (no delete), members (no delete), issue/return, dashboard |

Admin accounts are created via `createAdmin.js` (run once). Librarian accounts are created by an admin via `POST /api/users`.

There is no public registration endpoint — all accounts are created by an admin.

---

## Database Models

### User
| Field | Type | Notes |
|-------|------|-------|
| name | String | Required, trimmed |
| email | String | Required, unique, lowercased |
| password | String | Min 6 chars, `select: false`, bcrypt hashed (12 rounds) via pre-save hook |
| role | String | enum: `admin`, `librarian` — default: `librarian` |

### Book
| Field | Type | Notes |
|-------|------|-------|
| title | String | Required, trimmed |
| isbn | String | Required, unique, trimmed |
| author | String | Required, trimmed |
| publisher | String | Optional, default `''` |
| category | ObjectId | Ref: Category, required |
| quantity | Number | Required, min 0 — total physical copies |
| availableCopies | Number | Min 0 — decremented on issue, incremented on return |
| coverImage | String | File path, default `''` |

### Category
| Field | Type | Notes |
|-------|------|-------|
| name | String | Required, unique, trimmed |
| description | String | Optional, default `''` |

### Member
| Field | Type | Notes |
|-------|------|-------|
| name | String | Required, trimmed |
| email | String | Required, unique, lowercased |
| phone | String | Optional |
| course | String | Optional |
| rollNo | String | Required, unique, trimmed |
| isActive | Boolean | Default `true` — `false` blocks book issuing |

### IssueBook
| Field | Type | Notes |
|-------|------|-------|
| bookId | ObjectId | Ref: Book, required |
| memberId | ObjectId | Ref: Member, required |
| issuedBy | ObjectId | Ref: User (staff who issued) |
| issueDate | Date | Default: `Date.now` |
| dueDate | Date | Required, must be future date |
| returnDate | Date | Null until returned |
| fine | Number | Default 0, calculated at return time |
| status | String | enum: `issued`, `returned` — default `issued` |

---

## Fine Calculator (`utils/fineCalculator.js`)

Values are read from `.env` once at module load.

- `calculateFine(dueDate, returnDate)` — returns fine amount
  - Fine = `(daysLate - GRACE_PERIOD_DAYS) × FINE_PER_DAY`, minimum 0
- `isOverdue(dueDate)` — returns `true` if past grace period
- `getDaysOverdue(dueDate)` — returns days past grace period (0 if within it)

Overdue detection is in-memory at query time — the `status` field is never set to `overdue` in the database.

---

## Dashboard Stats (`GET /api/dashboard`)

Computed via MongoDB aggregation (no full documents loaded into Node memory):

| Stat | Description |
|------|-------------|
| `totalBooks` | Sum of all book quantities |
| `availableBooksCount` | Sum of all availableCopies |
| `availablePercentage` | availableCopies / totalBooks × 100 |
| `issuedBooks` | Count of issued transactions |
| `issuedPercentage` | issuedBooks / totalBooks × 100 |
| `returnedBooks` | Count of returned transactions |
| `totalMembers` | Count of active members only |
| `pendingReturns` | Issued books past grace period (overdue) |
| `overduePercentage` | pendingReturns / issuedBooks × 100 |
| `fineCollected` | Sum of fines on returned books |

---

## Key Implementation Details

- **Atomic copy tracking** — `availableCopies` updated with `$inc` + `$gt: 0` guard to prevent going below zero under concurrent requests. Rollback on `IssueBook.create` failure.
- **Concurrent return protection** — `findOneAndUpdate` with `status: 'issued'` condition prevents double-return and double-increment.
- **Regex-safe search** — special characters in search input are escaped before building a MongoDB `$regex` query.
- **Field allow-listing** — member updates use an explicit allow-list (`pickAllowed`) to block Mongoose operator injection.
- **Delete guards** — books cannot be deleted while copies are issued; members cannot be deleted while books are issued; categories cannot be deleted while books are assigned.
- **Cover image upload** — Multer diskStorage writes to `/uploads/`, served as static files at `/uploads`. Always runs on POST/PUT book routes (not conditional on Content-Type).

---

## Security

- Passwords hashed with bcrypt (12 rounds) via Mongoose pre-save hook
- JWT expires after `JWT_EXPIRES_IN` (default 7 days)
- Token validated on every protected request via `protect` middleware
- Role-based access enforced at route level via `authorize` middleware
- `password` field has `select: false` — never returned in queries
- Duplicate key detection for ISBN, email, roll numbers (error code 11000)
- Mongoose schema validators handle input validation server-side

---

## Environment Variables

```env
PORT=1000
MONGO_URI=mongodb://localhost:27017/library_management
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
GRACE_PERIOD_DAYS=7
FINE_PER_DAY=1
```

Backend listens on port `1000`. Frontend Vite dev server proxies `/api` and `/uploads` to `http://localhost:1000`.

---

## Known Limitations

- No pagination on book/member lists (suitable for small libraries)
- Cover images stored locally in `/uploads` — use S3/Cloudinary in production
- No email notifications for due dates or overdue books
- All deletions are permanent (no soft delete)
- MongoDB connection has no authentication — add credentials for production
- No student self-service portal

---

*Node.js · Express v5 · MongoDB · Mongoose v9 · React 19 · Vite v8 · Tailwind CSS v4*
