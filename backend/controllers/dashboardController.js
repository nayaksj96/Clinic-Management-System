// backend/controllers/dashboardController.js
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const MedicalRecord = require('../models/MedicalRecord');
const User = require('../models/User');

// @desc    Get dashboard summary data based on user role
// @route   GET /api/dashboard/summary
// @access  Private (Admin, Doctor, Patient)
exports.getDashboardSummary = async (req, res) => {
  try {
    const userRole = req.user.role;
    const userId = req.user._id;

    let dashboardData = {};

    switch (userRole) {
      case 'admin':
        // Admin: Get overall counts and ALL data for embedding tables
        dashboardData.totalPatients = await Patient.countDocuments();
        dashboardData.totalDoctors = await Doctor.countDocuments();
        dashboardData.totalAppointments = await Appointment.countDocuments();
        dashboardData.totalMedicalRecords = await MedicalRecord.countDocuments();

        // Fetch all data for embedded tables - populate necessary fields
        dashboardData.allPatients = await Patient.find({})
                                                .populate('user', 'username email'); // Link to user if needed
        dashboardData.allDoctors = await Doctor.find({})
                                                .populate('user', 'username email');
        dashboardData.allAppointments = await Appointment.find({})
                                                        .populate('patient', 'name')
                                                        .populate('doctor', 'name specialization');
        dashboardData.allMedicalRecords = await MedicalRecord.find({})
                                                            .populate('patient', 'name')
                                                            .populate('doctor', 'name specialization');
        break;

      case 'doctor':
        const doctorProfile = await Doctor.findOne({ user: userId });
        if (!doctorProfile) {
          return res.status(404).json({ message: 'Doctor profile not found for this user.' });
        }
        dashboardData.myProfile = doctorProfile; // Send doctor's own profile

        // Doctor's Patients (e.g., patients they have appointments with or treated)
        // This is a complex query, for simplicity, let's just get patients that have records by this doctor
        const patientIdsWithRecordsByDoctor = await MedicalRecord.distinct('patient', { doctor: doctorProfile._id });
        dashboardData.myPatients = await Patient.find({ _id: { $in: patientIdsWithRecordsByDoctor } });

        // Doctor's Upcoming Appointments
        dashboardData.upcomingAppointments = await Appointment.find({
          doctor: doctorProfile._id,
          date: { $gte: new Date() },
          status: { $in: ['Scheduled', 'Rescheduled'] }
        })
          .populate('patient', 'name contact.phone')
          .sort({ date: 1, time: 1 });

        // Doctor's Medical Records (created by them)
        dashboardData.myMedicalRecords = await MedicalRecord.find({ doctor: doctorProfile._id })
          .populate('patient', 'name')
          .sort({ dateOfVisit: -1 });

        break;

      case 'patient':
        const patientProfile = await Patient.findOne({ user: userId });
        if (!patientProfile) {
          return res.status(404).json({ message: 'Patient profile not found for this user. Please complete your patient profile.' });
        }
        dashboardData.myProfile = patientProfile; // Send patient's own profile

        // Patient's Upcoming Appointments
        dashboardData.upcomingAppointments = await Appointment.find({
          patient: patientProfile._id,
          date: { $gte: new Date() },
          status: { $in: ['Scheduled', 'Rescheduled'] }
        })
          .populate('doctor', 'name specialization')
          .sort({ date: 1, time: 1 });

        // Patient's Medical Records
        dashboardData.myMedicalRecords = await MedicalRecord.find({ patient: patientProfile._id })
          .populate('doctor', 'name specialization')
          .sort({ dateOfVisit: -1 });

        break;

      default:
        return res.status(403).json({ message: 'Unauthorized role for dashboard access.' });
    }

    res.json(dashboardData);

  } catch (error) {
    console.error('Error in getDashboardSummary:', error);
    res.status(500).json({ message: 'Server error fetching dashboard data.' });
  }
};