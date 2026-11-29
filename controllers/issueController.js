const IssueBook = require('../models/IssueBook');
const Book      = require('../models/Book');
const Member    = require('../models/Member');
const { calculateFine, isOverdue } = require('../utils/fineCalculator');

// Access: PRIVATE — admin and librarian only
exports.issueBook = async (req, res, next) => {
    try {
        const { bookId, memberId, dueDate } = req.body;

        if (!bookId || !memberId || !dueDate) {
            return res.status(400).json({
                success: false,
                message: 'Please provide bookId, memberId, and dueDate',
            });
        }

        if (new Date(dueDate) <= new Date()) {
            return res.status(400).json({
                success: false,
                message: 'Due date must be in the future',
            });
        }

        const book = await Book.findById(bookId);
        if (!book) {
            return res.status(404).json({ success: false, message: 'Book not found' });
        }

        const member = await Member.findById(memberId);
        if (!member) {
            return res.status(404).json({ success: false, message: 'Member not found' });
        }

        if (!member.isActive) {
            return res.status(400).json({ success: false, message: 'Member is inactive' });
        }

        // Atomically decrement availableCopies.
        // The $gt: 0 guard prevents going below zero under concurrent requests.
        const updatedBook = await Book.findOneAndUpdate(
            { _id: bookId, availableCopies: { $gt: 0 } },
            { $inc: { availableCopies: -1 } },
            { new: true }
        );

        if (!updatedBook) {
            return res.status(400).json({ success: false, message: 'No available copies of this book' });
        }

        let issueRecord;
        try {
            issueRecord = await IssueBook.create({
                bookId,
                memberId,
                issueDate: new Date(),
                dueDate,
                issuedBy:  req.user.id,
                status:    'issued',
            });
        } catch (createError) {
            // Roll back the decrement so the book doesn't permanently lose a copy.
            // If the error is a duplicate-key (11000), the partial unique index blocked
            // a concurrent duplicate issue — give the user a clear message.
            await Book.findByIdAndUpdate(bookId, { $inc: { availableCopies: 1 } });

            if (createError.code === 11000) {
                return res.status(400).json({
                    success: false,
                    message: 'This member already has an unreturned copy of this book',
                });
            }
            throw createError;
        }

        const populatedIssue = await IssueBook.findById(issueRecord._id)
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
            return res.status(400).json({ success: false, message: 'Please provide issueId' });
        }

        // Atomically mark the issue as returned — the status:'issued' match condition
        // prevents two concurrent return requests from both succeeding, which would
        // double-increment availableCopies.
        const issue = await IssueBook.findOneAndUpdate(
            { _id: issueId, status: 'issued' },
            { $set: { status: 'returned', returnDate: new Date() } },
            { new: true }
        );

        if (!issue) {
            // Either the issue doesn't exist or it was already returned
            const exists = await IssueBook.exists({ _id: issueId });
            return res.status(exists ? 400 : 404).json({
                success: false,
                message: exists ? 'Book already returned' : 'Issue record not found',
            });
        }

        // Calculate fine, then atomically commit status + returnDate + fine in one update.
        // This avoids a separate write race and ensures the returned document is consistent.
        const fine = calculateFine(issue.dueDate, issue.returnDate);

        const finalIssue = await IssueBook.findByIdAndUpdate(
            issue._id,
            { $set: { fine } },
            { new: true }
        )
            .populate('bookId',   'title isbn author')
            .populate('memberId', 'name email rollNo')
            .populate('issuedBy', 'name email');

        // Atomically increment availableCopies now that the return is committed
        await Book.findByIdAndUpdate(issue.bookId, { $inc: { availableCopies: 1 } });

        res.status(200).json({
            success: true,
            message: 'Book returned successfully',
            fine:    fine > 0 ? `Fine: $${fine}` : 'No fine',
            issue:   finalIssue,
        });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin and librarian only
exports.getIssuedBooks = async (req, res, next) => {
    try {
        const { status, memberId } = req.query;

        const query = {};
        if (status)   query.status   = status;
        if (memberId) query.memberId = memberId;

        const issues = await IssueBook.find(query)
            .populate('bookId',   'title isbn author')
            .populate('memberId', 'name email rollNo')
            .populate('issuedBy', 'name email')
            .sort({ issueDate: -1 });

        const issuesWithOverdueFlag = issues.map((issue) => {
            const obj     = issue.toObject();
            obj.isOverdue = issue.status === 'issued' && isOverdue(issue.dueDate);
            return obj;
        });

        res.status(200).json({ success: true, count: issues.length, issues: issuesWithOverdueFlag });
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
            return res.status(404).json({ success: false, message: 'Issue record not found' });
        }

        res.status(200).json({ success: true, issue });
    } catch (error) {
        next(error);
    }
};
