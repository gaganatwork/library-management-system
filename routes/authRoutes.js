const express = require('express');
const { login, getMe }  = require('../controllers/authController');
const { protect }       = require('../middleware/authMiddleware');
const router = express.Router();

// Public register endpoint removed — staff accounts are created by admins
// through the admin-only Staff management panel (/api/users routes).
router.post('/login', login);
router.get('/me',     protect, getMe);

module.exports = router;
