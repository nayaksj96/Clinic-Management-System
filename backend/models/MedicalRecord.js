const mongoose = require('mongoose');

const medicalRecordSchema = new mongoose.Schema({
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
  dateOfVisit: {
    type: Date,
    default: Date.now,
  },
  diagnosis: {
    type: String,
    required: true,
    trim: true,
  },
  prescription: {
    type: String,
    trim: true,
  },
  treatment: {
    type: String,
    trim: true,
  },
  notes: {
    type: String,
    trim: true,
  },
  attachments: [ // Array of URLs or file paths if you implement file uploads
    {
      fileName: String,
      fileUrl: String,
    }
  ]
}, { timestamps: true });

const MedicalRecord = mongoose.model('MedicalRecord', medicalRecordSchema);
module.exports = MedicalRecord;