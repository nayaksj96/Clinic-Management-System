import React, { useState, useEffect } from 'react';
import api from '../services/api';

const DoctorForm = ({ doctor, onClose, onSubmitSuccess }) => {
  const [formData, setFormData] = useState({
    name: '',
    specialization: '',
    contact: { phone: '', email: '' },
    licenseNumber: '',
    availability: [], // Array of { dayOfWeek: 'Monday', startTime: '09:00', endTime: '17:00' }
    userId: '', // Required for linking to a user with 'doctor' role
  });
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (doctor) {
      setFormData({
        name: doctor.name || '',
        specialization: doctor.specialization || '',
        contact: doctor.contact || { phone: '', email: '' },
        licenseNumber: doctor.licenseNumber || '',
        availability: doctor.availability || [],
        userId: doctor.user?._id || '',
      });
    } else {
      setFormData({
        name: '',
        specialization: '',
        contact: { phone: '', email: '' },
        licenseNumber: '',
        availability: [],
        userId: '',
      });
    }
  }, [doctor]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData((prev) => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleAvailabilityChange = (index, field, value) => {
    const updatedAvailability = [...formData.availability];
    updatedAvailability[index] = {
      ...updatedAvailability[index],
      [field]: value,
    };
    setFormData((prev) => ({ ...prev, availability: updatedAvailability }));
  };

  const addAvailabilitySlot = () => {
    setFormData((prev) => ({
      ...prev,
      availability: [...prev.availability, { dayOfWeek: 'Monday', startTime: '09:00', endTime: '17:00' }],
    }));
  };

  const removeAvailabilitySlot = (index) => {
    setFormData((prev) => ({
      ...prev,
      availability: prev.availability.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFormError('');

    try {
      if (doctor) {
        await api.put(`/doctors/${doctor._id}`, formData);
      } else {
        await api.post('/doctors', formData);
      }
      onSubmitSuccess();
      onClose();
    } catch (err) {
      console.error('Form submission error:', err);
      setFormError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ backgroundColor: 'aquamarine', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
      <h3 style={{color: 'black'}}>{doctor ? 'Edit Doctor' : 'Add New Doctor'}</h3>
      {formError && <p style={{ color: 'red', gridColumn: 'span 2' }}>{formError}</p>}

      <div style={{textAlign: 'center', paddingTop: '20px'}}>
        <label style={{color: 'black'}}>Name:</label>
        <input type="text" name="name" value={formData.name} onChange={handleChange} required />
      </div>
      <div>
        <label style={{color: 'black'}}>Specialization:</label>
        <input type="text" name="specialization" value={formData.specialization} onChange={handleChange} required />
      </div>
      <div>
        <label style={{color: 'black'}}>Phone:</label>
        <input type="tel" name="contact.phone" value={formData.contact.phone} onChange={handleChange} required />
      </div>
      <div>
        <label style={{color: 'black'}}>Email:</label>
        <input type="email" name="contact.email" value={formData.contact.email} onChange={handleChange} required />
      </div>
      <div>
        <label style={{color: 'black'}}>License Number:</label>
        <input type="text" name="licenseNumber" value={formData.licenseNumber} onChange={handleChange} />
      </div>
      <div style={{ gridColumn: 'span 2' }}>
        <label style={{color: 'black'}}>Link to User (User ID with 'doctor' role):</label>
        <input type="text" name="userId" value={formData.userId} onChange={handleChange} required disabled={!!doctor} />
        <small style={{color: 'black'}}>This links the doctor profile to an existing user account. Cannot be changed after creation.</small>
      </div>

      <div style={{ gridColumn: 'span 2', marginTop: '10px', border: '1px solid #eee', padding: '10px', borderRadius: '5px' }}>
        <h4 style={{color: 'black'}}>Availability</h4>
        {formData.availability.map((slot, index) => (
          <div key={index} style={{ display: 'flex', gap: '10px', marginBottom: '10px', alignItems: 'center' }}>
            <select
              value={slot.dayOfWeek}
              onChange={(e) => handleAvailabilityChange(index, 'dayOfWeek', e.target.value)}
              required
            >
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
                <option key={day} value={day}>{day}</option>
              ))}
            </select>
            <input
              type="time"
              value={slot.startTime}
              onChange={(e) => handleAvailabilityChange(index, 'startTime', e.target.value)}
              required
            />
            <span>-</span>
            <input
              type="time"
              value={slot.endTime}
              onChange={(e) => handleAvailabilityChange(index, 'endTime', e.target.value)}
              required
            />
            <button type="button" onClick={() => removeAvailabilitySlot(index)} style={{ background: 'red', color: 'white', border: 'none', borderRadius: '3px', padding: '5px 8px', cursor: 'pointer' }}>Remove</button>
          </div>
        ))}
        <button type="button" onClick={addAvailabilitySlot} style={{ background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', padding: '8px 12px', cursor: 'pointer' }}>Add Availability</button>
      </div>

      <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
        <button type="button" onClick={onClose} disabled={loading} style={{ padding: '8px 15px', backgroundColor: '#ccc', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
        <button type="submit" disabled={loading} style={{ padding: '8px 15px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          {loading ? 'Saving...' : (doctor ? 'Update Doctor' : 'Add Doctor')}
        </button>
      </div>
    </form>
  );
};

export default DoctorForm;