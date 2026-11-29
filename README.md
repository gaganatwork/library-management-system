# LibraryOS — Library Management System

A full-stack web application for managing a college or school library. Staff can manage books, members, issue/return transactions, overdue tracking, and fine collection through a modern web interface.

Backend: REST API built with Node.js + Express. Frontend: React SPA built with Vite + Tailwind CSS v4.

---

## Features

- **JWT authentication** with role-based access control (`admin`, `librarian`)
- **Staff management** — admin can create, list, and delete librarian accounts
- **Dashboard** — live stats: total books, issued, available, overdue count, and fine collected
- **Book management** — add, edit, delete books with cover image upload (max 5 MB)
- **Member management** — register and manage library members with active/inactive toggle
- **Issue & return system** — issue books with due dates, return with automatic fine calculation
- **Overdue tracking** — lists all late returns with days overdue and member contact info
- **Fine calculator** — configurable grace period and fine rate via environment variables
- **Category management** — organize books by category (admin only for write operations)
- **Responsive UI** — glassmorphism dark theme with Tailwind CSS

---

## Tech Stack

**Backend**
- Node.js, Express.js v5
- MongoDB + Mongoose v9
- JWT (jsonwebtoken), bcryptjs
- Multer v2 (image uploads)
- dotenv, cors, nodemon

**Frontend**
- React 19, React Router DOM v7
- Vite v8, Tailwind CSS v4
- Axios, Framer Motion
- Lucide React, React Hot Toast

---

## Project Structure

```
├── config/             # MongoDB connection
├── controllers/        # Route handlers (auth, users, books, members, categories, issues, dashboard)
├── middleware/         # JWT auth, role check, error handler, file upload
├── models/             # Mongoose schemas (User, Book, Category, Member, IssueBook)
├── routes/             # Express routers
├── uploads/            # Uploaded book cover images (served as static)
├── utils/              # Fine calculator utility
├── main.js             # Express app entry point
├── createAdmin.js      # One-time script to seed the first admin account
├── .env                # Environment variables (not committed)
└── frontend/
    └── src/
        ├── components/ # Layout, ProtectedRoute
        ├── context/    # Auth context (user, login, logout via localStorage)
        ├── pages/      # Dashboard, Books, Members, Issues, Overdue, Categories, Login
        └── services/   # Axios instance + all API functions
```

---

## Getting Started

### Prerequisites
- Node.js v18+
- MongoDB running locally on port 27017

### 1. Install dependencies

```bash
# Backend (from project root)
npm install

# Frontend
cd frontend
npm install
```

### 2. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=1000
MONGO_URI=mongodb://localhost:27017/library_management
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
GRACE_PERIOD_DAYS=7
FINE_PER_DAY=1
```

### 3. Create the first admin account

```bash
node createAdmin.js
```

Edit `createAdmin.js` to change the default email/password before running.

### 4. Start the servers

```bash
# Backend — Terminal 1 (runs on port 1000)
npm start

# Frontend — Terminal 2 (runs on port 5173)
cd frontend
npm run dev
```

### 5. Open in browser
```
http://localhost:5173
```

---

## API Endpoints

### Auth — `/api/auth`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/login` | Public | Login, returns JWT + user object |
| GET | `/api/auth/me` | Private | Returns current logged-in user |

### Staff — `/api/users`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/users` | Admin only | Create a librarian account |
| GET | `/api/users` | Admin only | List all staff accounts |
| DELETE | `/api/users/:id` | Admin only | Delete a staff account |

### Books — `/api/books`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/books` | Admin, Librarian | Get all books (search + category filter) |
| GET | `/api/books/:id` | Admin, Librarian | Get single book |
| POST | `/api/books` | Admin, Librarian | Add a book (multipart/form-data for cover image) |
| PUT | `/api/books/:id` | Admin, Librarian | Update a book |
| DELETE | `/api/books/:id` | Admin only | Delete a book |

### Members — `/api/members`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/members` | Admin, Librarian | Get all members (search by name/email/rollNo) |
| GET | `/api/members/:id` | Admin, Librarian | Get single member |
| POST | `/api/members` | Admin, Librarian | Create a member |
| PUT | `/api/members/:id` | Admin, Librarian | Update a member |
| DELETE | `/api/members/:id` | Admin only | Delete a member |

### Categories — `/api/categories`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/categories` | Public | Get all categories |
| GET | `/api/categories/:id` | Public | Get single category |
| POST | `/api/categories` | Admin only | Create a category |
| PUT | `/api/categories/:id` | Admin only | Update a category |
| DELETE | `/api/categories/:id` | Admin only | Delete a category |

### Issue & Return — `/api/issue`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/issue/issue-book` | Admin, Librarian | Issue a book (bookId, memberId, dueDate) |
| POST | `/api/issue/return-book` | Admin, Librarian | Return a book, calculates fine |
| GET | `/api/issue/issued-books` | Admin, Librarian | Get all transactions (?status=&memberId=) |
| GET | `/api/issue/issued-books/:id` | Admin, Librarian | Get single transaction |

### Dashboard — `/api/dashboard`
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/dashboard` | Admin, Librarian | Full stats object |
| GET | `/api/dashboard/recent-issues` | Admin, Librarian | Last 10 transactions |
| GET | `/api/dashboard/overdue` | Admin, Librarian | All overdue books with daysOverdue |

---

## User Roles

| Role | Permissions |
|------|-------------|
| **admin** | Full access — all CRUD, staff management, delete operations, category writes |
| **librarian** | Books (no delete), members (no delete), issue/return, dashboard |

Admin accounts are created via `createAdmin.js` or seeded directly in the database. Librarian accounts are created by an admin through `POST /api/users`.

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `MONGO_URI` | MongoDB connection string | — |
| `JWT_SECRET` | Secret key for JWT signing | — |
| `JWT_EXPIRES_IN` | JWT expiry duration | `7d` |
| `GRACE_PERIOD_DAYS` | Days before fine applies after due date | `7` |
| `FINE_PER_DAY` | Fine amount per overdue day (USD) | `1` |

---

## License

MIT
