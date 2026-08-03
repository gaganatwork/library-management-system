const Book      = require('../models/Book');
const Member    = require('../models/Member');
const IssueBook = require('../models/IssueBook');
const { isOverdue } = require('../utils/fineCalculator');

// Access: PRIVATE — admin and librarian only
exports.getDashboardStats = async (req, res, next) => {
    try {
        const [books, totalMembers, issues] = await Promise.all([
            Book.find(),
            Member.countDocuments({ isActive: true }),
            IssueBook.find(),
        ]);

        const totalBooksCount     = books.reduce((acc, b) => acc + (b.quantity        || 0), 0);
        const availableBooksCount = books.reduce((acc, b) => acc + (b.availableCopies || 0), 0);

        const issuedBooks    = issues.filter((i) => i.status === 'issued');
        const returnedBooks  = issues.filter((i) => i.status === 'returned');
        const pendingReturns = issuedBooks.filter((i) => isOverdue(i.dueDate));
        const fineCollected  = returnedBooks.reduce((acc, i) => acc + (i.fine || 0), 0);

        const availablePercentage = totalBooksCount > 0
            ? ((availableBooksCount / totalBooksCount) * 100).toFixed(2) : 0;
        const issuedPercentage = totalBooksCount > 0
            ? ((issuedBooks.length / totalBooksCount) * 100).toFixed(2) : 0;
        const overduePercentage = issuedBooks.length > 0
            ? ((pendingReturns.length / issuedBooks.length) * 100).toFixed(2) : 0;

        res.status(200).json({
            success: true,
            stats: {
                totalBooks:          totalBooksCount,
                availableBooksCount,
                availablePercentage: `${availablePercentage}%`,
                issuedBooks:         issuedBooks.length,
                issuedPercentage:    `${issuedPercentage}%`,
                returnedBooks:       returnedBooks.length,
                totalMembers,
                pendingReturns:      pendingReturns.length,
                overduePercentage:   `${overduePercentage}%`,
                fineCollected:       `$${fineCollected.toFixed(2)}`,
            },
        });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin and librarian only
exports.getRecentIssues = async (req, res, next) => {
    try {
        const recentIssues = await IssueBook.find()
            .populate('bookId',   'title isbn coverImage')
            .populate('memberId', 'name rollNo')
            .sort({ issueDate: -1 })
            .limit(10);

        res.status(200).json({
            success: true,
            recentIssues,
        });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin and librarian only
exports.getOverdueBooks = async (req, res, next) => {
    try {
        const allIssued = await IssueBook.find({ status: 'issued' })
            .populate('bookId',   'title isbn author')
            .populate('memberId', 'name email phone rollNo');

        const overdueBooks = allIssued
            .filter((i) => isOverdue(i.dueDate))
            .map((i) => {
                const obj       = i.toObject();
                const today     = new Date();
                const dueDate   = new Date(i.dueDate);
                obj.daysOverdue = Math.ceil((today - dueDate) / (1000 * 60 * 60 * 24));
                return obj;
            });

        res.status(200).json({
            success:      true,
            count:        overdueBooks.length,
            overdueBooks,
        });
    } catch (error) {
        next(error);
    }
};
