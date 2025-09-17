// backend/routes/userRoutes.js
const express = require('express');
const User = require('../models/User'); // Import User model
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin only)
router.get('/', protect, authorizeRoles('admin'), async (req, res) => {
    try {
        const users = await User.find({}).select('-password'); // Fetch all users, exclude password
        res.json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ message: 'Server error fetching users' });
    }
});

module.exports = router;