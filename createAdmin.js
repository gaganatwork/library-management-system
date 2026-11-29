const mongoose = require('mongoose');
const dotenv   = require('dotenv');
const User     = require('./models/User');

dotenv.config();

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Change these values before running
        const adminData = {
            name:     'Admin',
            email:    'admin@library.com',
            password: 'admin123',
            role:     'admin',
        };

        const existing = await User.findOne({ email: adminData.email });
        if (existing) {
            console.log('Admin already exists with this email.');
            process.exit(0);
        }

        const admin = await User.create(adminData);
        console.log(`Admin created successfully!`);
        console.log(`  Name  : ${admin.name}`);
        console.log(`  Email : ${admin.email}`);
        console.log(`  Role  : ${admin.role}`);

    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
};

createAdmin();
