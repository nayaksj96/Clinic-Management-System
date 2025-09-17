const Patient = require('../models/Patient');
const User = require('../models/User'); // Assuming you might create a user for a patient

// @desc    Get all patients
// @route   GET /api/patients
// @access  Private (Admin, Doctor)
const getPatients = async (req, res) => {
  try {
    const patients = await Patient.find({}).populate('user', 'username email'); // Optionally populate user info
    res.json(patients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get patient by ID
// @route   GET /api/patients/:id
// @access  Private (Admin, Doctor, Patient - for their own record)
const getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id).populate('user', 'username email');

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Authorization check for patient viewing their own record
    if (req.user.role === 'patient' && patient.user && patient.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this patient record' });
    }

    res.json(patient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new patient
// @route   POST /api/patients
// @access  Private (Admin)
const createPatient = async (req, res) => {
  const { name, dateOfBirth, gender, contact, address, medicalHistory, allergies, currentMedications, bloodGroup, userId } = req.body;

  try {
    // Optional: Link to an existing user or create a new user for the patient
    let patientUser = null;
    if (userId) {
      patientUser = await User.findById(userId);
      if (!patientUser) {
        return res.status(400).json({ message: 'User ID provided does not exist' });
      }
    } else {
      // You might have a process to automatically create a 'patient' role user here
      // For simplicity, we'll assume userId is provided or it's an unlinked patient profile
    }

    const patient = await Patient.create({
      user: userId || undefined, // Link if userId is provided
      name,
      dateOfBirth,
      gender,
      contact,
      address,
      medicalHistory: medicalHistory || [],
      allergies: allergies || [],
      currentMedications: currentMedications || [],
      bloodGroup,
    });

    res.status(201).json(patient);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a patient
// @route   PUT /api/patients/:id
// @access  Private (Admin)
const updatePatient = async (req, res) => {
  const { name, dateOfBirth, gender, contact, address, medicalHistory, allergies, currentMedications, bloodGroup } = req.body;

  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    patient.name = name || patient.name;
    patient.dateOfBirth = dateOfBirth || patient.dateOfBirth;
    patient.gender = gender || patient.gender;
    patient.contact = contact || patient.contact;
    patient.address = address || patient.address;
    patient.medicalHistory = medicalHistory || patient.medicalHistory;
    patient.allergies = allergies || patient.allergies;
    patient.currentMedications = currentMedications || patient.currentMedications;
    patient.bloodGroup = bloodGroup || patient.bloodGroup;

    const updatedPatient = await patient.save();
    res.json(updatedPatient);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a patient
// @route   DELETE /api/patients/:id
// @access  Private (Admin)
const deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Optional: Also delete the associated User if it exists and only linked to this patient
    if (patient.user) {
      await User.deleteOne({ _id: patient.user });
    }

    await Patient.deleteOne({ _id: req.params.id }); // Use deleteOne for Mongoose 6+
    res.json({ message: 'Patient removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getPatientProfileByUserId = async (req, res) => {
  try {
    // The user ID comes from the authenticated token payload
    const userId = req.user.id; // This is the _id of the User document

    if (!userId) {
      return res.status(400).json({ message: 'User ID not found in token.' });
    }

    // Find the patient profile linked to this user ID
    // Assuming Patient model has a 'user' field referencing the User's _id
    const patient = await Patient.findOne({ user: userId }).populate('user', 'username email role'); // Populate user details if needed

    if (!patient) {
      return res.status(404).json({ message: 'Patient profile not found for this user.' });
    }

    res.status(200).json(patient);
  } catch (error) {
    console.error('Error fetching patient profile by user ID:', error);
    res.status(500).json({ message: 'Server error while fetching patient profile.', error: error.message });
  }
};

module.exports = {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
  deletePatient,
  getPatientProfileByUserId,
};