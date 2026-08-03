const express = require('express');
const router  = express.Router();
const {
    issuedBook,
    returnBook,
    getIssuedBooks,
    getIssueById,
} = require('../controllers/issueController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

// Access: PRIVATE — admin and librarian only
router.post('/issue-book',      authorize('admin', 'librarian'), issuedBook);
router.post('/return-book',     authorize('admin', 'librarian'), returnBook);
router.get('/issued-books',     authorize('admin', 'librarian'), getIssuedBooks);
router.get('/issued-books/:id', authorize('admin', 'librarian'), getIssueById);

module.exports = router;
