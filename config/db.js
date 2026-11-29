const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 5000, // fail fast if MongoDB is unreachable
        });

        // Only log in development — avoids leaking host info in production logs
        if (process.env.NODE_ENV !== 'production') {
            console.log(`MongoDB Connected: ${conn.connection.host}`);
        }
    } catch (error) {
        console.error('MongoDB Connection error:', error);
        process.exit(1);
    }
};

module.exports = connectDB;
