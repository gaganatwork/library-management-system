const Book      = require('../models/Book');
const Member    = require('../models/Member');
const IssueBook = require('../models/IssueBook');
const { isOverdue, getDaysOverdue } = require('../utils/fineCalculator');

// Access: PRIVATE — admin and librarian only
exports.getDashboardStats = async (req, res, next) => {
    try {
        // Three lightweight aggregation queries — nothing is loaded into Node memory.
        const [bookAgg, issueCounts, returnedAgg, totalMembers] = await Promise.all([
            // Sum of quantity and availableCopies across all books
            Book.aggregate([
                { $group: {
                    _id:             null,
                    totalQuantity:   { $sum: '$quantity' },
                    availableCopies: { $sum: '$availableCopies' },
                }},
            ]),

            // Per-status counts (no document content pushed into memory)
            IssueBook.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ]),

            // Fine total for returned books
            IssueBook.aggregate([
                { $match:  { status: 'returned' } },
                { $group:  { _id: null, fineSum: { $sum: '$fine' } } },
            ]),

            Member.countDocuments({ isActive: true }),
        ]);

        const bookTotals      = bookAgg[0] || { totalQuantity: 0, availableCopies: 0 };
        const totalBooksCount = bookTotals.totalQuantity  || 0;
        const availableBooksCount = bookTotals.availableCopies || 0;
        const fineCollected   = returnedAgg[0]?.fineSum || 0;

        // Parse grouped issue counts
        let issuedCount   = 0;
        let returnedCount = 0;
        issueCounts.forEach((g) => {
            if (g._id === 'issued')   issuedCount   = g.count;
            if (g._id === 'returned') returnedCount = g.count;
        });

        // Count overdue by fetching only the dueDate field of issued records —
        // minimal payload, no full documents loaded.
        const issuedDueDates = await IssueBook
            .find({ status: 'issued' }, { dueDate: 1, _id: 0 })
            .lean();
        const pendingReturns = issuedDueDates.filter((i) => isOverdue(i.dueDate)).length;

        const pct = (n, d) => (d > 0 ? ((n / d) * 100).toFixed(2) : 0);

        res.status(200).json({
            success: true,
            stats: {
                totalBooks:          totalBooksCount,
                availableBooksCount,
                availablePercentage: `${pct(availableBooksCount, totalBooksCount)}%`,
                issuedBooks:         issuedCount,
                issuedPercentage:    `${pct(issuedCount, totalBooksCount)}%`,
                returnedBooks:       returnedCount,
                totalMembers,
                pendingReturns,
                overduePercentage:   `${pct(pendingReturns, issuedCount)}%`,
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
        const rawIssues = await IssueBook.find()
            .populate('bookId',   'title isbn coverImage')
            .populate('memberId', 'name rollNo')
            .sort({ issueDate: -1 })
            .limit(10);

        // Attach isOverdue flag so the Dashboard badge renders correctly
        const recentIssues = rawIssues.map((issue) => {
            const obj     = issue.toObject();
            obj.isOverdue = issue.status === 'issued' && isOverdue(issue.dueDate);
            return obj;
        });

        res.status(200).json({ success: true, recentIssues });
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
                obj.daysOverdue = getDaysOverdue(i.dueDate);
                return obj;
            });

        res.status(200).json({ success: true, count: overdueBooks.length, overdueBooks });
    } catch (error) {
        next(error);
    }
};
