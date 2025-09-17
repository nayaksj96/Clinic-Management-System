const express = require('express');
const {
  getAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} = require('../controllers/appointmentController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/')
  .get(protect, authorizeRoles('admin', 'doctor', 'patient'), getAppointments)
  .post(protect, authorizeRoles('admin', 'patient'), createAppointment); // Admin can create, Patient can create their own

router.route('/:id')
  .get(protect, authorizeRoles('admin', 'doctor', 'patient'), getAppointmentById)
  .put(protect, authorizeRoles('admin', 'doctor'), updateAppointment) // Admin can update any, Doctor can update their patients' appointments
  .delete(protect, authorizeRoles('admin'), deleteAppointment);

module.exports = router;