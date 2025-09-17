const MedicalRecord = require('../models/MedicalRecord');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');

// @desc    Get all medical records (admin only, or filtered by patient/doctor)
// @route   GET /api/medicalrecords
// @access  Private (Admin, Doctor, Patient - for their own)
const getMedicalRecords = async (req, res) => {
  try {
    let query = {};

    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor) return res.status(404).json({ message: 'Doctor profile not found.' });
      query = { doctor: doctor._id };
    } else if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) return res.status(404).json({ message: 'Patient profile not found.' });
      query = { patient: patient._id };
    }
    // Admin gets all

    const records = await MedicalRecord.find(query)
      .populate('patient', 'name dateOfBirth')
      .populate('doctor', 'name specialization');
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get a single medical record by ID
// @route   GET /api/medicalrecords/:id
// @access  Private (Admin, Doctor - for their patients, Patient - for their own)
const getMedicalRecordById = async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id)
      .populate('patient', 'name dateOfBirth')
      .populate('doctor', 'name specialization');

    if (!record) {
      return res.status(404).json({ message: 'Medical record not found.' });
    }

    // Authorization check
    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor || record.doctor._id.toString() !== doctor._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to view this medical record.' });
      }
    } else if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient || record.patient._id.toString() !== patient._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to view this medical record.' });
      }
    }

    res.json(record);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new medical record
// @route   POST /api/medicalrecords
// @access  Private (Doctor, Admin)
const createMedicalRecord = async (req, res) => {
  const { patientId, doctorId, diagnosis, prescription, treatment, notes, attachments } = req.body;

  try {
    // Only doctor or admin can create medical records
    if (req.user.role !== 'admin' && req.user.role !== 'doctor') {
      return res.status(403).json({ message: 'Not authorized to create medical records.' });
    }

    // If a doctor is creating, ensure they are the ones linked to the record
    if (req.user.role === 'doctor') {
      const doctorProfile = await Doctor.findOne({ user: req.user._id });
      if (!doctorProfile || doctorProfile._id.toString() !== doctorId) {
        return res.status(403).json({ message: 'Doctors can only create records for themselves.' });
      }
    }

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found.' });
    }
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' });
    }


    const record = await MedicalRecord.create({
      patient: patientId,
      doctor: doctorId,
      diagnosis,
      prescription,
      treatment,
      notes,
      attachments: attachments || [],
    });

    res.status(201).json(record);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a medical record
// @route   PUT /api/medicalrecords/:id
// @access  Private (Doctor, Admin)
const updateMedicalRecord = async (req, res) => {
  const { diagnosis, prescription, treatment, notes, attachments } = req.body;

  try {
    const record = await MedicalRecord.findById(req.params.id);

    if (!record) {
      return res.status(404).json({ message: 'Medical record not found.' });
    }

    // Authorization: Only doctor or admin can update, and doctor must be the one who created it
    if (req.user.role === 'doctor') {
      const doctorProfile = await Doctor.findOne({ user: req.user._id });
      if (!doctorProfile || record.doctor._id.toString() !== doctorProfile._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to update this medical record.' });
      }
    } else if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update medical records.' });
    }

    record.diagnosis = diagnosis || record.diagnosis;
    record.prescription = prescription || record.prescription;
    record.treatment = treatment || record.treatment;
    record.notes = notes || record.notes;
    record.attachments = attachments || record.attachments; // Be careful with direct array replacement

    const updatedRecord = await record.save();
    res.json(updatedRecord);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a medical record
// @route   DELETE /api/medicalrecords/:id
// @access  Private (Admin)
const deleteMedicalRecord = async (req, res) => {
  try {
    const record = await MedicalRecord.findById(req.params.id);

    if (!record) {
      return res.status(404).json({ message: 'Medical record not found.' });
    }

    await MedicalRecord.deleteOne({ _id: req.params.id });
    res.json({ message: 'Medical record removed.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMedicalRecords,
  getMedicalRecordById,
  createMedicalRecord,
  updateMedicalRecord,
  deleteMedicalRecord,
};