const express = require('express');
const {
  getMedicalRecords,
  getMedicalRecordById,
  createMedicalRecord,
  updateMedicalRecord,
  deleteMedicalRecord,
} = require('../controllers/medicalRecordController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/')
  .get(protect, authorizeRoles('admin', 'doctor', 'patient'), getMedicalRecords)
  .post(protect, authorizeRoles('admin', 'doctor'), createMedicalRecord);

router.route('/:id')
  .get(protect, authorizeRoles('admin', 'doctor', 'patient'), getMedicalRecordById)
  .put(protect, authorizeRoles('admin', 'doctor'), updateMedicalRecord)
  .delete(protect, authorizeRoles('admin'), deleteMedicalRecord);

module.exports = router;