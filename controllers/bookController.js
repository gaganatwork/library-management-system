const Book      = require('../models/Book');
const IssueBook = require('../models/IssueBook');

// Access: PRIVATE — admin and librarian only
exports.getAllBooks = async (req, res, next) => {
    try {
        const { search, category } = req.query;
        const query = {};

        if (search) {
            // Escape special regex characters to prevent MongoServerError on inputs like "(" or ".+"
            const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            query.$or = [
                { title:  { $regex: escaped, $options: 'i' } },
                { author: { $regex: escaped, $options: 'i' } },
                { isbn:   { $regex: escaped, $options: 'i' } },
            ];
        }
        if (category) query.category = category;

        const books = await Book.find(query).populate('category', 'name').sort({ createdAt: -1 });

        res.status(200).json({
            success:       true,
            count:         books.length,
            totalQuantity: books.reduce((sum, b) => sum + (b.quantity || 0), 0),
            books,
        });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin and librarian only
exports.getBook = async (req, res, next) => {
    try {
        const book = await Book.findById(req.params.id).populate('category', 'name');
        if (!book) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }
        res.status(200).json({ success: true, book });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin and librarian only
exports.createBook = async (req, res, next) => {
    try {
        if (req.fileValidationError) {
            return res.status(400).json({ success: false, message: req.fileValidationError });
        }

        const { title, isbn, author, publisher, category, quantity } = req.body;
        const qty = parseInt(quantity, 10);

        if (isNaN(qty) || qty < 0) {
            return res.status(400).json({ success: false, message: 'Quantity must be a non-negative number' });
        }

        const coverImage = req.file ? `uploads/${req.file.filename}` : '';

        const book = await Book.create({
            title, isbn, author, publisher, category,
            quantity:        qty,
            availableCopies: qty,
            coverImage,
        });

        const populated = await Book.findById(book._id).populate('category', 'name');
        res.status(201).json({ success: true, message: 'Book created successfully', book: populated });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin and librarian only
exports.updateBook = async (req, res, next) => {
    try {
        if (req.fileValidationError) {
            return res.status(400).json({ success: false, message: req.fileValidationError });
        }

        let book = await Book.findById(req.params.id);
        if (!book) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        const { title, isbn, author, publisher, category, quantity } = req.body;
        const updateData = {};

        if (title     !== undefined) updateData.title     = title;
        if (isbn      !== undefined) updateData.isbn      = isbn;
        if (author    !== undefined) updateData.author    = author;
        if (publisher !== undefined) updateData.publisher = publisher;
        if (category  !== undefined) updateData.category  = category;

        if (quantity !== undefined) {
            const newQty = parseInt(quantity, 10);
            if (isNaN(newQty) || newQty < 0) {
                return res.status(400).json({ success: false, message: 'Quantity must be a non-negative number' });
            }
            updateData.quantity        = newQty;
            updateData.availableCopies = Math.max(0, book.availableCopies + (newQty - book.quantity));
        }

        if (req.file) updateData.coverImage = `uploads/${req.file.filename}`;

        book = await Book.findByIdAndUpdate(req.params.id, updateData, {
            new: true, runValidators: true,
        }).populate('category', 'name');

        res.status(200).json({ success: true, message: 'Book updated successfully', book });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin only
exports.deleteBook = async (req, res, next) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        const openIssues = await IssueBook.countDocuments({ bookId: req.params.id, status: 'issued' });
        if (openIssues > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete — ${openIssues} copy/copies of this book are currently issued and not yet returned.`,
            });
        }

        await book.deleteOne();
        res.status(200).json({ success: true, message: 'Book deleted successfully' });
    } catch (error) {
        next(error);
    }
};
