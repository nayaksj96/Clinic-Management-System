const express = require('express');
const {
  getDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
} = require('../controllers/doctorController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/')
  .get(protect, authorizeRoles('admin', 'doctor', 'patient'), getDoctors) // All logged-in users can see list of doctors
  .post(protect, authorizeRoles('admin'), createDoctor); // Only admin can create

router.route('/:id')
  .get(protect, authorizeRoles('admin', 'doctor', 'patient'), getDoctorById)
  .put(protect, authorizeRoles('admin', 'doctor'), updateDoctor) // Admin can update any, Doctor can update their own
  .delete(protect, authorizeRoles('admin'), deleteDoctor);

module.exports = router;