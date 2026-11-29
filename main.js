const express = require('express');
const dotenv  = require('dotenv');
const path    = require('path');
const cors    = require('cors');

dotenv.config();

// ── Guard required env vars before anything else starts ───────────────────
const REQUIRED_ENV = ['MONGO_URI', 'JWT_SECRET'];
const missing = REQUIRED_ENV.filter((k) => !process.env[k]);
if (missing.length) {
    console.error(`Missing required environment variables: ${missing.join(', ')}`);
    process.exit(1);
}

const connectDB     = require('./config/db');
const errorHandler  = require('./middleware/errorHandler');

connectDB();

const app = express();

// CORS — dev origins only; extend via env for production
const allowedOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(',')
    : ['http://localhost:5173'];

app.use(cors({ origin: allowedOrigins, credentials: true }));

app.use(express.json());

// Serve uploaded book cover images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth',       require('./routes/authRoutes'));
app.use('/api/users',      require('./routes/userRoutes'));
app.use('/api/books',      require('./routes/bookRoutes'));
app.use('/api/members',    require('./routes/memberRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/issue',      require('./routes/issueRoutes'));
app.use('/api/dashboard',  require('./routes/dashboardRoutes'));

// Health check
app.get('/', (req, res) => {
    res.json({ success: true, message: 'LibraryOS API is running' });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Global error handler — must be last
app.use(errorHandler);

const PORT = process.env.PORT || 3000;

// Only start the server when this file is run directly (not when require()'d by tests)
if (require.main === module) {
    app.listen(PORT, () => {
        if (process.env.NODE_ENV !== 'production') {
            console.log(`Server running on port ${PORT}`);
        }
    });
}

module.exports = app;
