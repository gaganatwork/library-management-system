const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: function(req, file, cb){
        cb(null, 'uploads/');
    },
    filename: function(req, file, cb){
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    },
});

const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const allowedExtensions = /\.(jpeg|jpg|png|gif|webp)$/i;

const fileFilter = (req, file, cb) => {
    const validMime = allowedMimeTypes.includes(file.mimetype);
    const validExt  = allowedExtensions.test(path.extname(file.originalname));

    if (validMime && validExt) {
        cb(null, true);
    } else {
        // Multer 2: pass false to reject; attach error for the controller to check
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
