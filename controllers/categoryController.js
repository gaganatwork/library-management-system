const Category = require('../models/Category');
const Book     = require('../models/Book');

// Access: PUBLIC
exports.getAllCategories = async (req, res, next) => {
    try {
        const categories = await Category.find().sort({ name: 1 });
        res.status(200).json({ success: true, count: categories.length, categories });
    } catch (error) {
        next(error);
    }
};

// Access: PUBLIC
exports.getCategory = async (req, res, next) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }
        res.status(200).json({ success: true, category });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin only
exports.createCategory = async (req, res, next) => {
    try {
        const { name, description } = req.body;
        const category = await Category.create({ name, description });
        res.status(201).json({ success: true, message: 'Category created successfully', category });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin only
exports.updateCategory = async (req, res, next) => {
    try {
        const { name, description } = req.body;

        const category = await Category.findByIdAndUpdate(
            req.params.id,
            { name, description },   // explicit allow-list, not raw req.body
            { new: true, runValidators: true }
        );

        if (!category) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }

        res.status(200).json({ success: true, message: 'Category updated successfully', category });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin only
exports.deleteCategory = async (req, res, next) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ success: false, message: 'Category not found' });
        }

        // Block deletion if any books still reference this category
        const bookCount = await Book.countDocuments({ category: req.params.id });
        if (bookCount > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete — ${bookCount} book(s) are assigned to this category. Reassign them first.`,
            });
        }

        await category.deleteOne();
        res.status(200).json({ success: true, message: 'Category deleted successfully' });
    } catch (error) {
        next(error);
    }
};
