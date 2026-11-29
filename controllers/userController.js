const User = require('../models/User');

// Access: PRIVATE — admin only
// POST /api/users
exports.createStaff = async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Name, email and password are required',
            });
        }

        const existing = await User.findOne({ email });
        if (existing) {
            return res.status(400).json({
                success: false,
                message: 'A user with this email already exists',
            });
        }

        // Only allow 'librarian' role from this endpoint (admin is DB-only)
        const user = await User.create({
            name,
            email,
            password,
            role: role === 'admin' ? 'librarian' : (role || 'librarian'),
        });

        res.status(201).json({
            success: true,
            message: 'Staff account created successfully',
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
        });
    } catch (err) {
        next(err);
    }
};

// Access: PRIVATE — admin only
// GET /api/users
exports.getAllStaff = async (req, res, next) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.status(200).json({ success: true, count: users.length, users });
    } catch (err) {
        next(err);
    }
};

// Access: PRIVATE — admin only
// DELETE /api/users/:id
exports.deleteStaff = async (req, res, next) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({ success: false, message: 'You cannot delete your own account' });
        }
        await user.deleteOne();
        res.status(200).json({ success: true, message: 'Staff account deleted' });
    } catch (err) {
        next(err);
    }
};
