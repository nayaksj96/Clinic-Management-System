const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
  user: { // Link to the User model
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  specialization: {
    type: String,
    required: true,
    trim: true,
  },
  contact: {
    phone: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
    },
  },
  licenseNumber: {
    type: String,
    unique: true,
    sparse: true,
  },
  availability: [ // Array of available slots
    {
      dayOfWeek: {
        type: String,
        enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        required: true,
      },
      startTime: { // e.g., "09:00"
        type: String,
        required: true,
      },
      endTime: {   // e.g., "17:00"
        type: String,
        required: true,
      },
      // You could add a `breakTime` or `slotDuration` here too
    }
  ],
}, { timestamps: true });

const Doctor = mongoose.model('Doctor', doctorSchema);
module.exports = Doctor;