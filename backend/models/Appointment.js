const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true,
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true,
  },
  date: {
    type: Date, // Stores year, month, day
    required: true,
  },
  time: { // Store as a string "HH:MM" or use a Date object with a fixed time
    type: String,
    required: true,
  },
  reason: {
    type: String,
    required: true,
    trim: true,
  },
  status: {
    type: String,
    enum: ['Scheduled', 'Completed', 'Cancelled', 'Rescheduled'],
    default: 'Scheduled',
  },
  notes: {
    type: String,
    trim: true,
  },
  // You might want to add a unique constraint for (doctor, date, time) to prevent double booking
}, { timestamps: true });

// Optional: Add a compound unique index to prevent double booking for a doctor at a specific time
appointmentSchema.index({ doctor: 1, date: 1, time: 1 }, { unique: true });


const Appointment = mongoose.model('Appointment', appointmentSchema);
module.exports = Appointment;