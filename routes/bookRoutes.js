const express = require('express');
const router  = express.Router();
const {
    getAllBooks,
    getBook,
    createBook,
    updateBook,
    deleteBook,
} = require('../controllers/bookController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');

// Wrap multer so its errors flow through the global error handler
const uploadSingle = (req, res, next) => {
    upload.single('coverImage')(req, res, (err) => {
        if (err) return next(err);   // passes MulterError to errorHandler
        next();
    });
};

router.use(protect);

router.get('/',    getAllBooks);
router.get('/:id', getBook);

// Always run uploadSingle on POST — previously it was conditional on Content-Type,
// which silently skipped Multer for JSON requests and left req.file undefined.
router.post('/',   authorize('admin', 'librarian'), uploadSingle, createBook);
router.put('/:id', authorize('admin', 'librarian'), uploadSingle, updateBook);

router.delete('/:id', authorize('admin'), deleteBook);

module.exports = router;
