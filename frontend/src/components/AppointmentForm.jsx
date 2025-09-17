import React, { useState, useEffect } from 'react';
import api from '../services/api';

const AppointmentForm = ({ appointment, onClose, onSubmitSuccess, userRole }) => {
  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    date: '',
    time: '',
    reason: '',
    status: 'Scheduled',
    notes: '',
  });
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPatientsAndDoctors();
    if (appointment) {
      const apptDate = appointment.date ? new Date(appointment.date).toISOString().split('T')[0] : '';
      setFormData({
        patientId: appointment.patient?._id || '',
        doctorId: appointment.doctor?._id || '',
        date: apptDate,
        time: appointment.time || '',
        reason: appointment.reason || '',
        status: appointment.status || 'Scheduled',
        notes: appointment.notes || '',
      });
    } else {
        // If new appointment and user is patient, pre-select their patientId
        if (userRole === 'patient') {
            const fetchPatientId = async () => {
                try {
                    // Assuming /api/patients/me endpoint exists for patient to get their own profile
                    // Or, in a real app, you might have linked patientId to user ID on login
                    const response = await api.get('/patients?userId=' + localStorage.getItem('userId')); // A simple way, might need better
                    if (response.data.length > 0) {
                        setFormData(prev => ({ ...prev, patientId: response.data[0]._id }));
                    }
                } catch (err) {
                    console.error('Failed to get patient ID for current user:', err);
                }
            };
            fetchPatientId();
        }
    }
  }, [appointment, userRole]);

  const fetchPatientsAndDoctors = async () => {
    try {
      const [patientsRes, doctorsRes] = await Promise.all([
        api.get('/patients'),
        api.get('/doctors'),
      ]);
      setPatients(patientsRes.data);
      setDoctors(doctorsRes.data);
    } catch (err) {
      console.error('Failed to fetch patients or doctors:', err);
      setFormError('Could not load necessary data for the form.');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFormError('');

    try {
      if (appointment) {
        await api.put(`/appointments/${appointment._id}`, formData);
      } else {
        await api.post('/appointments', formData);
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

  const isPatientFieldDisabled = userRole === 'patient' && !appointment; // Disable patient field for new appointments if user is patient

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', backgroundColor: 'aquamarine' }}>
      <h3 style={{color: 'black'}}>{appointment ? 'Edit Appointment' : 'Schedule New Appointment'}</h3>
      {formError && <p style={{ color: 'red', gridColumn: 'span 2' }}>{formError}</p>}

      <div style={{textAlign: 'center', paddingTop: '20px'}}>
        <label style={{color: 'black'}}>Patient:</label>
        <select name="patientId" value={formData.patientId} onChange={handleChange} required disabled={isPatientFieldDisabled}>
          <option value="" style={{color: 'black'}}>Select Patient</option>
          {patients.map((p) => (
            <option key={p._id} value={p._id} style={{color: 'black'}}>{p.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label style={{color: 'black'}}>Doctor:</label>
        <select name="doctorId" value={formData.doctorId} onChange={handleChange} required>
          <option value="" style={{color: 'black'}}>Select Doctor</option>
          {doctors.map((d) => (
            <option key={d._id} value={d._id} style={{color: 'black'}}>{d.name} ({d.specialization})</option>
          ))}
        </select>
      </div>
      <div>
        <label style={{color: 'black'}}>Date:</label>
        <input type="date" name="date" value={formData.date} onChange={handleChange} required />
      </div>
      <div>
        <label style={{color: 'black'}}>Time:</label>
        <input type="time" name="time" value={formData.time} onChange={handleChange} required />
      </div>
      <div style={{ gridColumn: 'span 2' }}>
        <label style={{color: 'black'}}>Reason for Appointment:</label>
        <textarea name="reason" value={formData.reason} onChange={handleChange} required rows="3"></textarea>
      </div>

      {(userRole === 'admin' || userRole === 'doctor') && appointment && ( // Admin/Doctor can change status and notes
        <>
          <div>
            <label style={{color: 'black'}}>Status:</label>
            <select name="status" value={formData.status} onChange={handleChange} required>
              <option value="Scheduled" style={{color: 'black'}}>Scheduled</option>
              <option value="Completed" style={{color: 'black'}}>Completed</option>
              <option value="Cancelled" style={{color: 'black'}}>Cancelled</option>
              <option value="Rescheduled" style={{color: 'black'}}>Rescheduled</option>
            </select>
          </div>
          <div style={{ gridColumn: 'span 2' }}>
            <label style={{color: 'black'}}>Notes (Optional):</label>
            <textarea name="notes" value={formData.notes} onChange={handleChange} rows="2"></textarea>
          </div>
        </>
      )}


      <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
        <button type="button" onClick={onClose} disabled={loading} style={{ padding: '8px 15px', backgroundColor: '#ccc', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
        <button type="submit" disabled={loading} style={{ padding: '8px 15px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          {loading ? 'Saving...' : (appointment ? 'Update Appointment' : 'Schedule Appointment')}
        </button>
      </div>
    </form>
  );
};

export default AppointmentForm;