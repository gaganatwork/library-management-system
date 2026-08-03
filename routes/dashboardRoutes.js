const express = require('express');
const router  = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
    getDashboardStats,
    getRecentIssues,
    getOverdueBooks,
} = require('../controllers/dashboardController');

router.use(protect);
router.use(authorize('admin', 'librarian'));

// Access: PRIVATE — admin and librarian only
router.get('/',              getDashboardStats);
router.get('/recent-issues', getRecentIssues);
router.get('/overdue',       getOverdueBooks);

module.exports = router;
