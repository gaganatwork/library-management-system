const express = require('express');
const router  = express.Router();
const {
    getAllCategories,
    getCategory,
    createCategory,
    updateCategory,
    deleteCategory,
} = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Access: PUBLIC
router.get('/',    getAllCategories);
router.get('/:id', getCategory);

// Access: PRIVATE — admin only
router.post('/',      protect, authorize('admin'), createCategory);
router.put('/:id',    protect, authorize('admin'), updateCategory);
router.delete('/:id', protect, authorize('admin'), deleteCategory);

module.exports = router;
