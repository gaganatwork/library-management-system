const Member    = require('../models/Member');
const IssueBook = require('../models/IssueBook');

// Explicit allow-list of fields that may be set/updated by a client.
// Prevents injection of Mongoose operators or overwriting of immutable fields (_id, __v, createdAt).
const ALLOWED_FIELDS = ['name', 'email', 'phone', 'course', 'rollNo', 'isActive'];

function pickAllowed(body) {
    const result = {};
    ALLOWED_FIELDS.forEach((f) => {
        if (body[f] !== undefined) result[f] = body[f];
    });
    return result;
}

// Access: PRIVATE — admin and librarian only
exports.getAllMembers = async (req, res, next) => {
    try {
        const { search } = req.query;
        const query = {};

        if (search) {
            // Escape special regex characters to prevent MongoServerError on inputs like "(" or ".+"
            const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            query.$or = [
                { name:   { $regex: escaped, $options: 'i' } },
                { email:  { $regex: escaped, $options: 'i' } },
                { rollNo: { $regex: escaped, $options: 'i' } },
            ];
        }

        const members = await Member.find(query).sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: members.length, members });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin and librarian only
exports.getMember = async (req, res, next) => {
    try {
        const member = await Member.findById(req.params.id);
        if (!member) {
            return res.status(404).json({ success: false, message: 'Member not found' });
        }
        res.status(200).json({ success: true, member });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin and librarian only
exports.createMember = async (req, res, next) => {
    try {
        const { name, email, phone, course, rollNo, isActive } = req.body;

        const member = await Member.create({
            name,
            email,
            phone,
            course,
            rollNo,
            isActive: isActive !== undefined ? Boolean(isActive) : true,
        });

        res.status(201).json({ success: true, message: 'Member created successfully', member });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin and librarian only
exports.updateMember = async (req, res, next) => {
    try {
        // Use allow-list to prevent raw req.body from overwriting immutable fields
        const safeUpdate = pickAllowed(req.body);

        const member = await Member.findByIdAndUpdate(
            req.params.id,
            safeUpdate,
            { new: true, runValidators: true }
        );

        if (!member) {
            return res.status(404).json({ success: false, message: 'Member not found' });
        }

        res.status(200).json({ success: true, message: 'Member updated successfully', member });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin only
exports.deleteMember = async (req, res, next) => {
    try {
        const member = await Member.findById(req.params.id);
        if (!member) {
            return res.status(404).json({ success: false, message: 'Member not found' });
        }

        const openIssues = await IssueBook.countDocuments({ memberId: req.params.id, status: 'issued' });
        if (openIssues > 0) {
            return res.status(400).json({
                success: false,
                message: `Cannot delete — this member has ${openIssues} book(s) currently issued and not yet returned.`,
            });
        }

        await member.deleteOne();
        res.status(200).json({ success: true, message: 'Member deleted successfully' });
    } catch (error) {
        next(error);
    }
};
