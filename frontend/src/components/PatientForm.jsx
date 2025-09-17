// frontend/src/components/PatientForm.jsx
import React, { useState, useEffect } from 'react';
import api from '../services/api';
// No specific CSS import here, as it reuses classes from PatientsPage.css

const PatientForm = ({ patient, onClose, onSubmitSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    dateOfBirth: '',
    gender: 'Male',
    contact: { phone: '', email: '' },
    address: { street: '', city: '', state: '', zipCode: '', country: '' },
    allergies: [],
    currentMedications: [],
    bloodGroup: '',
    userId: '', // For linking to an existing user (if applicable)
  });
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (patient) {
      // Format date for input type="date"
      const dob = patient.dateOfBirth ? new Date(patient.dateOfBirth).toISOString().split('T')[0] : '';
      setFormData({
        name: patient.name || '',
        dateOfBirth: dob,
        gender: patient.gender || 'Male',
        contact: patient.contact || { phone: '', email: '' },
        address: patient.address || { street: '', city: '', state: '', zipCode: '', country: '' },
        allergies: patient.allergies || [],
        currentMedications: patient.currentMedications || [],
        bloodGroup: patient.bloodGroup || '',
        userId: patient.user?._id || '', // Pre-fill if linked
      });
    } else {
      // Reset form for new patient
      setFormData({
        name: '',
        dateOfBirth: '',
        gender: 'Male',
        contact: { phone: '', email: '' },
        address: { street: '', city: '', state: '', zipCode: '', country: '' },
        allergies: [],
        currentMedications: [],
        bloodGroup: '',
        userId: '',
      });
    }
    setFormError(''); // Clear errors on patient change
  }, [patient]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData((prev) => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value },
      }));
    } else if (['allergies', 'currentMedications'].includes(name)) {
      // For comma-separated list inputs
      setFormData((prev) => ({
        ...prev,
        [name]: value.split(',').map(item => item.trim()).filter(item => item), // Split by comma, trim, filter empty
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFormError('');

    try {
      if (patient) {
        await api.put(`/patients/${patient._id}`, formData);
      } else {
        await api.post('/patients', formData);
      }
      onSubmitSuccess(); // This should typically refresh the list in PatientsPage
      // onClose(); // This is often handled by onSubmitSuccess or in the parent component after onSubmitSuccess
    } catch (err) {
      console.error('Form submission error:', err.response?.data?.message || err.message);
      setFormError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="patient-modal-form"> {/* Apply class name */}
      <h2>{patient ? 'Edit Patient' : 'Add New Patient'}</h2>
      {formError && <p className="error-message">{formError}</p>} {/* Apply class name */}

      {/* Basic Info */}
      <div className="form-group"> {/* Apply class name */}
        <label htmlFor="name">Name:</label>
        <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required />
      </div>
      <div className="form-group"> {/* Apply class name */}
        <label htmlFor="dateOfBirth">Date of Birth:</label>
        <input type="date" id="dateOfBirth" name="dateOfBirth" value={formData.dateOfBirth} onChange={handleChange} required />
      </div>
      <div className="form-group"> {/* Apply class name */}
        <label htmlFor="gender">Gender:</label>
        <select id="gender" name="gender" value={formData.gender} onChange={handleChange} required>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
      </div>

      {/* Contact Info */}
      <div className="form-group"> {/* Apply class name */}
        <label htmlFor="phone">Phone:</label>
        <input type="tel" id="phone" name="contact.phone" value={formData.contact.phone} onChange={handleChange} required />
      </div>
      <div className="form-group"> {/* Apply class name */}
        <label htmlFor="email">Email:</label>
        <input type="email" id="email" name="contact.email" value={formData.contact.email} onChange={handleChange} />
      </div>

      {/* Address */}
      <div className="form-group"> {/* Apply class name */}
        <label htmlFor="street">Street:</label>
        <input type="text" id="street" name="address.street" value={formData.address.street} onChange={handleChange} />
      </div>
      <div className="form-group"> {/* Apply class name */}
        <label htmlFor="city">City:</label>
        <input type="text" id="city" name="address.city" value={formData.address.city} onChange={handleChange} />
      </div>
      <div className="form-group"> {/* Apply class name */}
        <label htmlFor="state">State:</label>
        <input type="text" id="state" name="address.state" value={formData.address.state} onChange={handleChange} />
      </div>
      <div className="form-group"> {/* Apply class name */}
        <label htmlFor="zipCode">Zip Code:</label>
        <input type="text" id="zipCode" name="address.zipCode" value={formData.address.zipCode} onChange={handleChange} />
      </div>
      <div className="form-group"> {/* Apply class name */}
        <label htmlFor="country">Country:</label>
        <input type="text" id="country" name="address.country" value={formData.address.country} onChange={handleChange} />
      </div>

      {/* Medical Info */}
      <div className="form-group"> {/* Apply class name */}
        <label htmlFor="bloodGroup">Blood Group:</label>
        <input type="text" id="bloodGroup" name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} />
      </div>
      <div className="form-group full-width"> {/* Apply class name, potentially new for full-width input */}
        <label htmlFor="allergies">Allergies (comma-separated):</label>
        <input type="text" id="allergies" name="allergies" value={formData.allergies.join(', ')} onChange={handleChange} placeholder="e.g., Peanuts, Penicillin" />
      </div>
      <div className="form-group full-width"> {/* Apply class name, potentially new for full-width input */}
        <label htmlFor="currentMedications">Current Medications (comma-separated):</label>
        <input type="text" id="currentMedications" name="currentMedications" value={formData.currentMedications.join(', ')} onChange={handleChange} placeholder="e.g., Metformin, Insulin" />
      </div>

      {/* Optional: Link to User */}
      <div className="form-group full-width"> {/* Apply class name, potentially new for full-width input */}
        <label htmlFor="userId">Link to Existing User (Optional User ID):</label>
        <input type="text" id="userId" name="userId" value={formData.userId} onChange={handleChange} placeholder="MongoDB User ID" />
        <small>Only link if a 'patient' role user already exists for this profile.</small>
      </div>

      <div className="patient-modal-actions"> {/* Apply class name */}
        <button type="button" onClick={onClose} disabled={loading} className="cancel-btn">Cancel</button>
        <button type="submit" disabled={loading} className="save-btn">
          {loading ? 'Saving...' : (patient ? 'Update Patient' : 'Add Patient')}
        </button>
      </div>
    </form>
  );
};

export default PatientForm;