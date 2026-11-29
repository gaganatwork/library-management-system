// Read env vars once at module load — not on every call
const GRACE_PERIOD_DAYS = parseInt(process.env.GRACE_PERIOD_DAYS) || 7;
const FINE_PER_DAY      = parseFloat(process.env.FINE_PER_DAY)    || 1;

/**
 * Calculate the fine owed when a book is returned.
 * Returns 0 if the book is returned within the grace period.
 */
const calculateFine = (dueDate, returnDate = new Date()) => {
    const due      = new Date(dueDate);
    const returned = new Date(returnDate);

    const dayDiff = Math.ceil((returned - due) / (1000 * 60 * 60 * 24));

    if (dayDiff <= 0 || dayDiff <= GRACE_PERIOD_DAYS) {
        return 0;
    }

    return Math.max(0, (dayDiff - GRACE_PERIOD_DAYS) * FINE_PER_DAY);
};

/**
 * Returns true only when the book is past the grace period
 * (i.e. a fine would actually apply).
 */
const isOverdue = (dueDate, currentDate = new Date()) => {
    const due     = new Date(dueDate);
    const current = new Date(currentDate);
    const dayDiff = Math.ceil((current - due) / (1000 * 60 * 60 * 24));
    return dayDiff > GRACE_PERIOD_DAYS;
};

/**
 * Returns the number of days past the grace period (0 if still within it).
 */
const getDaysOverdue = (dueDate, currentDate = new Date()) => {
    const due     = new Date(dueDate);
    const current = new Date(currentDate);
    const daysDiff = Math.ceil((current - due) / (1000 * 60 * 60 * 24));

    if (daysDiff <= GRACE_PERIOD_DAYS) {
        return 0;
    }
    return daysDiff - GRACE_PERIOD_DAYS;
};

module.exports = { calculateFine, isOverdue, getDaysOverdue };
