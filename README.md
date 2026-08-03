# Library Management System

A full-stack web application for managing a library — books, members, issue/return tracking, overdue fines, and a real-time dashboard. Built with a modern React frontend and a RESTful Node.js/Express backend.

---

## Features

- **JWT-based authentication** with role-based access control (`admin`, `librarian`)
- **Dashboard** with live stats — total books, issued, available, overdue, and fine collected
- **Book Management** — add, edit, delete books with cover image upload
- **Member Management** — register and manage library members
- **Issue & Return System** — issue books to members with due dates, return with automatic fine calculation
- **Overdue Tracking** — dedicated overdue page listing all late returns with days overdue
- **Fine Calculator** — grace period support, configurable fine per day via environment variables
- **Category Management** — organize books by category
- **Responsive UI** — glassmorphism dark theme built with Tailwind CSS

---

## Tech Stack

**Frontend**
- React 19
- React Router DOM v7
- Axios
- Tailwind CSS v4
- Framer Motion
- Lucide React
- React Hot Toast
- Vite

**Backend**
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT (jsonwebtoken)
- Bcryptjs
- Multer v2 (image uploads)
- CORS
- Dotenv

---

## Project Structure

```
├── config/          # Database connection
├── controllers/     # Route handlers (auth, books, members, issues, dashboard)
├── middleware/      # Auth middleware, error handler, file upload
├── models/          # Mongoose schemas (User, Book, Member, IssueBook, Category)
├── routes/          # Express routers
├── uploads/         # Uploaded book cover images
├── utils/           # Fine calculator utility
├── main.js          # Express app entry point
├── .env             # Environment variables (not committed)
└── frontend/
    └── src/
        ├── components/   # Layout, ProtectedRoute
        ├── context/      # Auth context
        ├── pages/        # Dashboard, Books, Members, Issues, Overdue, Categories, Login
        └── services/     # Axios API service
```

---

## Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### 1. Clone the repository
```bash
git clone https://github.com/gaganatwork/library-management-system.git
cd library-management-system
```

### 2. Set up environment variables
Create a `.env` file in the root folder:
```env
PORT=1000
MONGO_URI=mongodb://localhost:27017/library_management
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
GRACE_PERIOD_DAYS=7
FINE_PER_DAY=1
```

### 3. Install dependencies

**Backend**
```bash
npm install
```

**Frontend**
```bash
cd frontend
npm install
```

### 4. Run the application

**Backend** (from root folder)
```bash
node main.js
```

**Frontend** (from frontend folder)
```bash
npm run dev
```

### 5. Open in browser
```
http://localhost:5173
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Register user |
| GET | `/api/books` | Get all books |
| POST | `/api/books` | Add a book |
| PUT | `/api/books/:id` | Update a book |
| DELETE | `/api/books/:id` | Delete a book |
| GET | `/api/members` | Get all members |
| POST | `/api/members` | Add a member |
| POST | `/api/issue/issue-book` | Issue a book |
| POST | `/api/issue/return-book` | Return a book |
| GET | `/api/issue/issued-books` | Get all issue records |
| GET | `/api/dashboard` | Dashboard stats |
| GET | `/api/dashboard/overdue` | Overdue books |
| GET | `/api/dashboard/recent-issues` | Recent transactions |

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3000` |
| `MONGO_URI` | MongoDB connection string | — |
| `JWT_SECRET` | Secret key for JWT signing | — |
| `JWT_EXPIRES_IN` | JWT expiry duration | `7d` |
| `GRACE_PERIOD_DAYS` | Days before fine kicks in | `7` |
| `FINE_PER_DAY` | Fine amount per overdue day | `1` |

---

## License

This project is open source and available under the [MIT License](LICENSE).
