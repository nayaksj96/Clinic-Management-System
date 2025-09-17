// backend/routes/dashboardRoutes.js
const express = require('express');
const { getDashboardSummary } = require('../controllers/dashboardController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// Route to get a summary of dashboard data
// Accessible by Admin, Doctor, and Patient roles (they will see different data based on their role logic in controller)
router.get('/summary', protect, authorizeRoles('admin', 'doctor', 'patient'), getDashboardSummary);

module.exports = router;