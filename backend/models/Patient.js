const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  user: { // Link to the User model if a patient has a user account
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    unique: true, // A user should only be linked to one patient profile
    sparse: true // Allows multiple documents to have null for this field
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  dateOfBirth: {
    type: Date,
    required: true,
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: true,
  },
  contact: {
    phone: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      unique: true,
      sparse: true, // Allows multiple documents to have null or missing email
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
    },
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
  },
  medicalHistory: [
    {
      diagnosis: String,
      date: Date,
      notes: String,
      doctor: { // Reference to the Doctor who added this history entry
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Doctor'
      }
    }
  ],
  allergies: [String],
  currentMedications: [String],
  bloodGroup: String,
}, { timestamps: true });

const Patient = mongoose.model('Patient', patientSchema);
module.exports = Patient;