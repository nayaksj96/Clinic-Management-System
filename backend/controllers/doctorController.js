const Doctor = require('../models/Doctor');
const User = require('../models/User');

// @desc    Get all doctors
// @route   GET /api/doctors
// @access  Private (Admin, Doctor, Patient)
const getDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({}).populate('user', 'username email');
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get doctor by ID
// @route   GET /api/doctors/:id
// @access  Private (Admin, Doctor, Patient)
const getDoctorById = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('user', 'username email');
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    res.json(doctor);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new doctor
// @route   POST /api/doctors
// @access  Private (Admin)
const createDoctor = async (req, res) => {
  const { name, specialization, contact, licenseNumber, availability, userId } = req.body;

  try {
    const existingDoctorUser = await User.findById(userId);
    if (!existingDoctorUser || existingDoctorUser.role !== 'doctor') {
      return res.status(400).json({ message: 'User ID provided is invalid or not a doctor role' });
    }

    const doctorExists = await Doctor.findOne({ user: userId });
    if (doctorExists) {
      return res.status(400).json({ message: 'A doctor profile already exists for this user' });
    }

    const doctor = await Doctor.create({
      user: userId,
      name,
      specialization,
      contact,
      licenseNumber,
      availability: availability || [],
    });

    res.status(201).json(doctor);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update a doctor
// @route   PUT /api/doctors/:id
// @access  Private (Admin, Doctor - for their own profile)
const updateDoctor = async (req, res) => {
  const { name, specialization, contact, licenseNumber, availability } = req.body;

  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Allow doctor to update their own profile
    if (req.user.role === 'doctor' && doctor.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this doctor profile' });
    }

    doctor.name = name || doctor.name;
    doctor.specialization = specialization || doctor.specialization;
    doctor.contact = contact || doctor.contact;
    doctor.licenseNumber = licenseNumber || doctor.licenseNumber;
    doctor.availability = availability || doctor.availability; // Be careful with direct replacement of arrays

    const updatedDoctor = await doctor.save();
    res.json(updatedDoctor);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a doctor
// @route   DELETE /api/doctors/:id
// @access  Private (Admin)
const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Also delete the associated User if it exists and only linked to this doctor
    if (doctor.user) {
      await User.deleteOne({ _id: doctor.user });
    }

    await Doctor.deleteOne({ _id: req.params.id });
    res.json({ message: 'Doctor removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
};