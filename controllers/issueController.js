const IssueBook = require('../models/IssueBook');
const Book      = require('../models/Book');
const Member    = require('../models/Member');
const { calculateFine, isOverdue } = require('../utils/fineCalculator');

// Access: PRIVATE — admin and librarian only
exports.issuedBook = async (req, res, next) => {
    try {
        const { bookId, memberId, dueDate } = req.body;

        if (!bookId || !memberId || !dueDate) {
            return res.status(400).json({
                success: false,
                message: 'Please provide bookId, member Id, and dueDate',
            });
        }

        const book = await Book.findById(bookId);
        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found',
            });
        }

        const member = await Member.findById(memberId);
        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Member not found',
            });
        }

        if (!member.isActive) {
            return res.status(400).json({
                success: false,
                message: 'Member is inactive',
            });
        }

        if (book.availableCopies <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Book is not available for issue',
            });
        }

        const issueBook = await IssueBook.create({
            bookId,
            memberId,
            issueDate: new Date(),
            dueDate,
            issuedBy:  req.user.id,
            status:    'issued',
        });

        book.availableCopies -= 1;
        await book.save();

        const populatedIssue = await IssueBook.findById(issueBook._id)
            .populate('bookId',   'title isbn author')
            .populate('memberId', 'name email rollNo')
            .populate('issuedBy', 'name email');

        res.status(201).json({
            success: true,
            message: 'Book issued successfully',
            issue:   populatedIssue,
        });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin and librarian only
exports.returnBook = async (req, res, next) => {
    try {
        const { issueId } = req.body;

        if (!issueId) {
            return res.status(400).json({
                success: false,
                message: 'Please provide issueId',
            });
        }

        const issue = await IssueBook.findById(issueId);
        if (!issue) {
            return res.status(404).json({
                success: false,
                message: 'Issue record not found',
            });
        }

        if (issue.status === 'returned') {
            return res.status(400).json({
                success: false,
                message: 'Book already returned',
            });
        }

        const returnDate = new Date();
        const fine       = calculateFine(issue.dueDate, returnDate);

        issue.returnDate = returnDate;
        issue.fine       = fine;
        issue.status     = 'returned';
        await issue.save();

        const book = await Book.findById(issue.bookId);
        if (book) {
            book.availableCopies += 1;
            await book.save();
        }

        const populatedIssue = await IssueBook.findById(issue._id)
            .populate('bookId',   'title isbn author')
            .populate('memberId', 'name email rollNo')
            .populate('issuedBy', 'name email');

        res.status(200).json({
            success: true,
            message: 'Book returned successfully',
            fine:    fine > 0 ? `Fine: $${fine}` : 'No fine',
            issue:   populatedIssue,
        });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin and librarian only
exports.getIssuedBooks = async (req, res, next) => {
    try {
        const { status, memberId } = req.query;

        let query = {};
        if (status)   query.status   = status;
        if (memberId) query.memberId = memberId;

        const issues = await IssueBook.find(query)
            .populate('bookId',   'title isbn author')
            .populate('memberId', 'name email rollNo')
            .populate('issuedBy', 'name email')
            .sort({ issueDate: -1 });

        const issuesWithOverdueStatus = issues.map((issue) => {
            const issueObj     = issue.toObject();
            issueObj.isOverdue = issue.status === 'issued' && isOverdue(issue.dueDate);
            return issueObj;
        });

        res.status(200).json({
            success: true,
            count:   issues.length,
            issues:  issuesWithOverdueStatus,
        });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin and librarian only
exports.getIssueById = async (req, res, next) => {
    try {
        const issue = await IssueBook.findById(req.params.id)
            .populate('bookId',   'title isbn author')
            .populate('memberId', 'name email rollNo')
            .populate('issuedBy', 'name email');

        if (!issue) {
            return res.status(404).json({
                success: false,
                message: 'Issued record not found',
            });
        }

        res.status(200).json({
            success: true,
            issue,
        });
    } catch (error) {
        next(error);
    }
};
