const Member = require('../models/Member');

// Access: PRIVATE — admin and librarian only
exports.getAllMembers = async (req, res, next) => {
    try {
        const { search } = req.query;

        let query = {};
        if (search) {
            query.$or = [
                { name:   { $regex: search, $options: 'i' } },
                { email:  { $regex: search, $options: 'i' } },
                { rollNo: { $regex: search, $options: 'i' } },
            ];
        }

        const members = await Member.find(query).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count:   members.length,
            members,
        });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin and librarian only
exports.getMember = async (req, res, next) => {
    try {
        const member = await Member.findById(req.params.id);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Member not found',
            });
        }

        res.status(200).json({
            success: true,
            member,
        });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin and librarian only
exports.createMember = async (req, res, next) => {
    try {
        const { name, email, phone, course, rollNo } = req.body;

        const member = await Member.create({ name, email, phone, course, rollNo });

        res.status(201).json({
            success: true,
            message: 'Member created successfully',
            member,
        });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin and librarian only
exports.updateMember = async (req, res, next) => {
    try {
        const member = await Member.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Member not found',
            });
        }

        res.status(200).json({
            success: true,
            message: 'Member updated successfully',
            member,
        });
    } catch (error) {
        next(error);
    }
};

// Access: PRIVATE — admin only
exports.deleteMember = async (req, res, next) => {
    try {
        const member = await Member.findById(req.params.id);

        if (!member) {
            return res.status(404).json({
                success: false,
                message: 'Member not found',
            });
        }

        await member.deleteOne();

        res.status(200).json({
            success: true,
            message: 'Member deleted successfully',
        });
    } catch (error) {
        next(error);
    }
};
