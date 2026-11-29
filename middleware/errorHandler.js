const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message    = err.message    || 'Server Error';

    if (process.env.NODE_ENV !== 'production') {
        console.error('Error:', err);
    }

    if (err.name === 'CastError') {
        message    = 'Resource not found';
        statusCode = 404;
    }

    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        message    = `Duplicate value for ${field}. Please use another value.`;
        statusCode = 400;
    }

    if (err.name === 'ValidationError') {
        message    = Object.values(err.errors).map((v) => v.message).join(', ');
        statusCode = 400;
    }

    if (err.name === 'JsonWebTokenError') {
        message    = 'Invalid token';
        statusCode = 401;
    }

    if (err.name === 'TokenExpiredError') {
        message    = 'Token expired';
        statusCode = 401;
    }

    // Multer file-size / type errors
    if (err.code === 'LIMIT_FILE_SIZE') {
        message    = 'File is too large. Maximum size is 5 MB.';
        statusCode = 400;
    }

    res.status(statusCode).json({ success: false, message });
};

module.exports = errorHandler;
