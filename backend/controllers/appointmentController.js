const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');

// Helper to check if a doctor is available at a given date/time
const isDoctorAvailable = async (doctorId, date, time) => {
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) return false;

    // Convert requested date to a day of the week string (e.g., "Monday")
    const requestedDay = new Date(date).toLocaleString('en-us', { weekday: 'long' });

    // Check if the doctor has availability for that day
    const dayAvailability = doctor.availability.find(
        (slot) => slot.dayOfWeek === requestedDay
    );

    if (!dayAvailability) return false;

    // Convert time strings to comparable format (e.g., minutes from midnight)
    const timeToMinutes = (t) => {
        const [hours, minutes] = t.split(':').map(Number);
        return hours * 60 + minutes;
    };

    const requestedTimeMinutes = timeToMinutes(time);
    const startMinutes = timeToMinutes(dayAvailability.startTime);
    const endMinutes = timeToMinutes(dayAvailability.endTime);

    // Check if requested time falls within the doctor's available slot
    if (requestedTimeMinutes < startMinutes || requestedTimeMinutes >= endMinutes) {
        return false;
    }

    // Check for existing appointments at the exact same time for this doctor
    const existingAppointment = await Appointment.findOne({
        doctor: doctorId,
        date: date,
        time: time,
        status: { $in: ['Scheduled', 'Rescheduled'] } // Consider only active appointments
    });

    if (existingAppointment) {
        return false; // Doctor is already booked at this time
    }

    return true;
};


// @desc    Get all appointments
// @route   GET /api/appointments
// @access  Private (Admin, Doctor, Patient - for their own)
const getAppointments = async (req, res) => {
  try {
    let query = {};

    // Filter appointments based on user role
    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor) {
        return res.status(404).json({ message: 'Doctor profile not found for this user.' });
      }
      query = { doctor: doctor._id };
    } else if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient) {
        return res.status(404).json({ message: 'Patient profile not found for this user.' });
      }
      query = { patient: patient._id };
    }
    // Admin gets all appointments

    const appointments = await Appointment.find(query)
      .populate('patient', 'name contact.phone')
      .populate('doctor', 'name specialization');
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get appointment by ID
// @route   GET /api/appointments/:id
// @access  Private (Admin, Doctor - for their patients, Patient - for their own)
const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patient', 'name contact.phone')
      .populate('doctor', 'name specialization');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // Authorization check
    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor || appointment.doctor._id.toString() !== doctor._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to view this appointment.' });
      }
    } else if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ user: req.user._id });
      if (!patient || appointment.patient._id.toString() !== patient._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to view this appointment.' });
      }
    }

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new appointment
// @route   POST /api/appointments
// @access  Private (Admin, Patient - for themselves)
const createAppointment = async (req, res) => {
  const { patientId, doctorId, date, time, reason } = req.body;

  try {
    // Basic validation
    if (!patientId || !doctorId || !date || !time || !reason) {
      return res.status(400).json({ message: 'Please fill all required fields.' });
    }

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found.' });
    }
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found.' });
    }

    // Patient can only book for themselves
    if (req.user.role === 'patient' && patient.user && patient.user._id.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Patients can only book appointments for themselves.' });
    }

    // Check doctor availability
    const isAvailable = await isDoctorAvailable(doctorId, date, time);
    if (!isAvailable) {
        return res.status(400).json({ message: 'Doctor is not available at the requested time or is already booked.' });
    }

    const appointment = await Appointment.create({
      patient: patientId,
      doctor: doctorId,
      date: new Date(date), // Ensure date is stored as Date object
      time,
      reason,
      status: 'Scheduled',
    });

    res.status(201).json(appointment);
  } catch (error) {
    // Handle unique index error for double booking
    if (error.code === 11000) {
        return res.status(409).json({ message: 'Doctor is already booked at this exact date and time.' });
    }
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update an appointment
// @route   PUT /api/appointments/:id
// @access  Private (Admin, Doctor)
const updateAppointment = async (req, res) => {
  const { patientId, doctorId, date, time, reason, status, notes } = req.body;

  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    // Doctor can only update appointments for their patients
    if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ user: req.user._id });
      if (!doctor || appointment.doctor._id.toString() !== doctor._id.toString()) {
        return res.status(403).json({ message: 'Not authorized to update this appointment.' });
      }
    }

    // If date or time changes, re-check doctor availability
    if ((date && new Date(date).toISOString() !== appointment.date.toISOString()) || (time && time !== appointment.time)) {
        const newDoctorId = doctorId || appointment.doctor; // Use new doctor if provided, else old
        const isAvailable = await isDoctorAvailable(newDoctorId, date || appointment.date, time || appointment.time);
        if (!isAvailable) {
            return res.status(400).json({ message: 'Doctor is not available at the new requested time or is already booked.' });
        }
    }

    appointment.patient = patientId || appointment.patient;
    appointment.doctor = doctorId || appointment.doctor;
    appointment.date = date ? new Date(date) : appointment.date;
    appointment.time = time || appointment.time;
    appointment.reason = reason || appointment.reason;
    appointment.status = status || appointment.status;
    appointment.notes = notes || appointment.notes;

    const updatedAppointment = await appointment.save();
    res.json(updatedAppointment);
  } catch (error) {
    if (error.code === 11000) {
        return res.status(409).json({ message: 'Doctor is already booked at this exact date and time for the updated appointment.' });
    }
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete an appointment
// @route   DELETE /api/appointments/:id
// @access  Private (Admin)
const deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found.' });
    }

    await Appointment.deleteOne({ _id: req.params.id });
    res.json({ message: 'Appointment removed.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  deleteAppointment,
};