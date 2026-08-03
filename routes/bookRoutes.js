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

const uploadSingle = (req, res, next) => {
    upload.single('coverImage')(req, res, (err) => {
        if (err) return res.status(400).json({ success: false, message: err.message });
        next();
    });
};

router.use(protect);

// Access: PRIVATE — admin and librarian only
router.get('/',    getAllBooks);
router.get('/:id', getBook);

// Access: PRIVATE — admin and librarian only
router.post('/', authorize('admin', 'librarian'), (req, res, next) => {
    if (req.headers['content-type']?.includes('multipart/form-data')) {
        uploadSingle(req, res, next);
    } else {
        next();
    }
}, createBook);

// Access: PRIVATE — admin and librarian only
router.put('/:id', authorize('admin', 'librarian'), uploadSingle, updateBook);

// Access: PRIVATE — admin only
router.delete('/:id', authorize('admin'), deleteBook);

module.exports = router;
