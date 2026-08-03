const Book = require('../models/Book');

// Access: PRIVATE — admin and librarian only
exports.getAllBooks = async (req, res, next) => {
    try {
        const { search, category } = req.query;

        let query = {};
        if (search) {
            query.$or = [
                { title:  { $regex: search, $options: 'i' } },
                { author: { $regex: search, $options: 'i' } },
                { isbn:   { $regex: search, $options: 'i' } },
            ];
        }
        if (category) {
            query.category = category;
        }

        const books = await Book.find(query)
            .populate('category', 'name')
            .sort({ createdAt: -1 });

        const count         = books.length;
        const totalQuantity = books.reduce((sum, book) => sum + (book.quantity || 0), 0);

        res.status(200).json({
            success: true,
            count,
            totalQuantity,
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
            return res.status(404).json({
                success: false,
                message: 'Book not found',
            });
        }

        res.status(200).json({
            success: true,
            book,
        });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin and librarian only
exports.createBook = async (req, res, next) => {
    try {
        // Multer 2: reject if file type was invalid
        if (req.fileValidationError) {
            return res.status(400).json({ success: false, message: req.fileValidationError });
        }

        const { title, isbn, author, publisher, category, quantity } = req.body;

        let coverImage = '';
        if (req.file) {
            // Normalize to forward slashes so URLs work on Windows
            coverImage = req.file.path.replace(/\\/g, '/');
        }

        const book = await Book.create({
            title,
            isbn,
            author,
            publisher,
            category,
            quantity,
            availableCopies: quantity,
            coverImage,
        });

        const populatedBook = await Book.findById(book._id).populate('category', 'name');

        res.status(201).json({
            success: true,
            message: 'Book created successfully',
            book:    populatedBook,
        });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin and librarian only
exports.updateBook = async (req, res, next) => {
    try {
        // Multer 2: reject if file type was invalid
        if (req.fileValidationError) {
            return res.status(400).json({ success: false, message: req.fileValidationError });
        }

        let book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found',
            });
        }

        const { title, isbn, author, publisher, category, quantity } = req.body;
        const updateData = {};

        if (title     !== undefined) updateData.title     = title;
        if (isbn      !== undefined) updateData.isbn      = isbn;
        if (author    !== undefined) updateData.author    = author;
        if (publisher !== undefined) updateData.publisher = publisher;
        if (category  !== undefined) updateData.category  = category;

        if (quantity !== undefined) {
            updateData.quantity        = quantity;
            const diff                 = quantity - book.quantity;
            updateData.availableCopies = Math.max(0, book.availableCopies + diff);
        }

        if (req.file) {
            updateData.coverImage = req.file.path.replace(/\\/g, '/');
        }

        book = await Book.findByIdAndUpdate(req.params.id, updateData, {
            new:           true,
            runValidators: true,
        }).populate('category', 'name');

        res.status(200).json({
            success: true,
            message: 'Book updated successfully',
            book,
        });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin only
exports.deleteBook = async (req, res, next) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found',
            });
        }

        await book.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Book deleted successfully',
        });
    } catch (error) {
        next(error);
    }
};
