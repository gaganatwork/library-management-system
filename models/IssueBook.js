const mongoose = require('mongoose');

const issueBookSchema = new mongoose.Schema(
  {
    bookId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Book',
      required: [true, 'Book is required'],
    },
    memberId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Member',
      required: [true, 'Member is required'],
    },
    issueDate: {
      type:    Date,
      default: Date.now,
    },
    dueDate: {
      type:     Date,
      required: [true, 'Due date is required'],
    },
    returnDate: {
      type:    Date,
      default: null,
    },
    fine: {
      type:    Number,
      default: 0,
      min:     0,
    },
    status: {
      type:    String,
      enum:    ['issued', 'returned'],
      default: 'issued',
    },
    issuedBy: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'issuedBy is required'],
    },
  },
  { timestamps: true }
);

// ── Partial unique index ─────────────────────────────────────────────────
// Enforces at the DATABASE level that a member can hold only one unreturned
// copy of a given book. Only applies where status = 'issued', so historical
// returned records are unlimited. A concurrent duplicate issue create fails
// with a 11000 duplicate-key error, which issueController handles by
// rolling back the availableCopies decrement.
issueBookSchema.index(
  { bookId: 1, memberId: 1 },
  { unique: true, partialFilterExpression: { status: 'issued' } }
);

// Query-performance indexes
issueBookSchema.index({ status: 1 });
issueBookSchema.index({ memberId: 1, status: 1 });

module.exports = mongoose.model('IssueBook', issueBookSchema);
