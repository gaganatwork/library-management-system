const express = require('express');
const router  = express.Router();
const {
    getAllMembers,
    getMember,
    createMember,
    updateMember,
    deleteMember,
} = require('../controllers/memberController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

// Access: PRIVATE — admin and librarian only
router.get('/',    authorize('admin', 'librarian'), getAllMembers);
router.get('/:id', authorize('admin', 'librarian'), getMember);
router.post('/',   authorize('admin', 'librarian'), createMember);
router.put('/:id', authorize('admin', 'librarian'), updateMember);

// Access: PRIVATE — admin only
router.delete('/:id', authorize('admin'), deleteMember);

module.exports = router;
