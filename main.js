const express = require('express');
const dotenv = require('dotenv');
const path = require('path');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// CORS — allow the Vite dev server (port 5173) and same-origin requests
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:1000'],
  credentials: true,
}));

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Serve uploaded files as static assets
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth',       require('./routes/authRoutes'));
app.use('/api/books',      require('./routes/bookRoutes'));
app.use('/api/members',    require('./routes/memberRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/issue',      require('./routes/issueRoutes'));
app.use('/api/dashboard',  require('./routes/dashboardRoutes'));

// Health check
app.get('/', (req, res) => {
 res.send('Library Management System API is running');});

// 404 handler - must be after all routes
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global error handler - must be last
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
