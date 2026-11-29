const multer = require('multer');
const path   = require('path');
const fs     = require('fs');

// Absolute path to the uploads folder — matches the static route in main.js
// and works regardless of which directory the server is started from.
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

// Ensure the folder exists on startup (safe if it already exists)
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Map validated mime types to safe extensions.
// Extension is derived server-side — never from the client's filename.
const MIME_TO_EXT = {
    'image/jpeg': '.jpg',
    'image/jpg':  '.jpg',
    'image/png':  '.png',
    'image/gif':  '.gif',
    'image/webp': '.webp',
};

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, UPLOADS_DIR);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = MIME_TO_EXT[file.mimetype] || '.jpg';
        cb(null, 'cover-' + uniqueSuffix + ext);
    },
});

const allowedMimeTypes = Object.keys(MIME_TO_EXT);

const fileFilter = (req, file, cb) => {
    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        req.fileValidationError = 'Only image files (jpeg, jpg, png, gif, webp) are allowed';
        cb(null, false);
    }
};

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
    fileFilter,
});

module.exports = upload;
