const express = require('express');
const router  = express.Router();
const {
    issueBook,      // renamed from issuedBook — action-verb convention
    returnBook,
    getIssuedBooks,
    getIssueById,
} = require('../controllers/issueController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/issue-book',      authorize('admin', 'librarian'), issueBook);
router.post('/return-book',     authorize('admin', 'librarian'), returnBook);
router.get('/issued-books',     authorize('admin', 'librarian'), getIssuedBooks);
router.get('/issued-books/:id', authorize('admin', 'librarian'), getIssueById);

module.exports = router;
