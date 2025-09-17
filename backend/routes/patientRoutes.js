const express = require('express');
const {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
  getPatientProfileByUserId,
} = require('../controllers/patientController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/')
  .get(protect, authorizeRoles('admin', 'doctor'), getPatients) // Only admin/doctor can view
  .post(protect, authorizeRoles('admin'), createPatient); // Only admin can create

router.get('/profile', protect, authorizeRoles('patient'), getPatientProfileByUserId);

router.route('/:id')
  .get(protect, authorizeRoles('admin', 'doctor', 'patient'), getPatientById) // Patient can view their own, admin/doctor all
  .put(protect, authorizeRoles('admin'), updatePatient)
  .delete(protect, authorizeRoles('admin'), deletePatient);

module.exports = router;