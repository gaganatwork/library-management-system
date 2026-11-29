const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema(
    {
        name: {
            type:     String,
            required: [true, 'Member name is required'],
            trim:     true,
        },
        email: {
            type:     String,
            required: [true, 'Email is required'],
            unique:   true,
            lowercase: true,
            trim:     true,
            match:    [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
        },
        phone: {
            type:    String,
            trim:    true,
            default: '',
        },
        course: {
            type:    String,
            trim:    true,
            default: '',
        },
        rollNo: {
            type:     String,
            unique:   true,
            trim:     true,
            required: [true, 'Roll number is required'],
        },
        isActive: {
            type:    Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Member', memberSchema);
