const express = require('express');
const { createStaff, getAllStaff, deleteStaff } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// All routes below require login + admin role
router.use(protect, authorize('admin'));

router.route('/')
    .get(getAllStaff)    // GET  /api/users  — list all staff
    .post(createStaff); // POST /api/users  — create staff

router.delete('/:id', deleteStaff); // DELETE /api/users/:id

module.exports = router;
