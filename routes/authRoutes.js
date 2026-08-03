const express = require('express');
const { register, login } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

// Access: PUBLIC
router.post('/register', register);

// Access: PUBLIC
router.post('/login', login);

// Access: PRIVATE — admin and librarian only
router.get('/me', protect, (req, res) => {
    res.status(200).json({
        success: true,
        user:    req.user,
    });
});

module.exports = router;
