import React, { useState, useEffect } from 'react';
import api from '../services/api';

const MedicalRecordForm = ({ record, onClose, onSubmitSuccess, userRole }) => {
  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    dateOfVisit: '',
    diagnosis: '',
    prescription: '',
    treatment: '',
    notes: '',
    attachments: [], // Array of {fileName: '', fileUrl: ''} - simplified for now
  });
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPatientsAndDoctors();
    if (record) {
      const visitDate = record.dateOfVisit ? new Date(record.dateOfVisit).toISOString().split('T')[0] : '';
      setFormData({
        patientId: record.patient?._id || '',
        doctorId: record.doctor?._id || '',
        dateOfVisit: visitDate,
        diagnosis: record.diagnosis || '',
        prescription: record.prescription || '',
        treatment: record.treatment || '',
        notes: record.notes || '',
        attachments: record.attachments || [],
      });
    } else {
        // If creating a new record and user is doctor, pre-select their doctorId
        if (userRole === 'doctor') {
            const fetchDoctorId = async () => {
                try {
                    const response = await api.get('/doctors?userId=' + localStorage.getItem('userId'));
                    if (response.data.length > 0) {
                        setFormData(prev => ({ ...prev, doctorId: response.data[0]._id }));
                    }
                } catch (err) {
                    console.error('Failed to get doctor ID for current user:', err);
                }
            };
            fetchDoctorId();
        }
    }
  }, [record, userRole]);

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

  // Simplified attachment handling for now (just text input)
  const handleAttachmentChange = (index, field, value) => {
    const updatedAttachments = [...formData.attachments];
    updatedAttachments[index] = { ...updatedAttachments[index], [field]: value };
    setFormData((prev) => ({ ...prev, attachments: updatedAttachments }));
  };

  const addAttachment = () => {
    setFormData((prev) => ({
      ...prev,
      attachments: [...prev.attachments, { fileName: '', fileUrl: '' }],
    }));
  };

  const removeAttachment = (index) => {
    setFormData((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFormError('');

    try {
      if (record) {
        await api.put(`/medicalrecords/${record._id}`, formData);
      } else {
        await api.post('/medicalrecords', formData);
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

  const isDoctorFieldDisabled = userRole === 'doctor' && !record; // Disable doctor field for new records if user is doctor

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px',backgroundColor: 'aquamarine', color: 'black' }}>
      <h3>{record ? 'Edit Medical Record' : 'Add New Medical Record'}</h3>
      {formError && <p style={{ color: 'red', gridColumn: 'span 2' }}>{formError}</p>}

      <div style={{textAlign: 'center', paddingTop: '20px'}}>
        <label style={{color: 'black'}}>Patient:</label>
        <select name="patientId" value={formData.patientId} onChange={handleChange} required>
          <option value="">Select Patient</option>
          {patients.map((p) => (
            <option key={p._id} value={p._id}>{p.name}</option>
          ))}
        </select>
      </div>
      <div>
        <label style={{color: 'black'}}>Doctor:</label>
        <select name="doctorId" value={formData.doctorId} onChange={handleChange} required disabled={isDoctorFieldDisabled}>
          <option value="" style={{color: 'black'}}>Select Doctor</option>
          {doctors.map((d) => (
            <option key={d._id} value={d._id}>{d.name} ({d.specialization})</option>
          ))}
        </select>
      </div>
      <div>
        <label style={{color: 'black'}}>Date of Visit:</label>
        <input type="date" name="dateOfVisit" value={formData.dateOfVisit} onChange={handleChange} required />
      </div>
      <div style={{ gridColumn: 'span 2' }}>
        <label style={{color: 'black'}}>Diagnosis:</label>
        <textarea name="diagnosis" value={formData.diagnosis} onChange={handleChange} required rows="3"></textarea>
      </div>
      <div style={{ gridColumn: 'span 2' }}>
        <label style={{color: 'black'}}>Prescription:</label>
        <textarea name="prescription" value={formData.prescription} onChange={handleChange} rows="3"></textarea>
      </div>
      <div style={{ gridColumn: 'span 2' }}>
        <label style={{color: 'black'}}>Treatment:</label>
        <textarea name="treatment" value={formData.treatment} onChange={handleChange} rows="3"></textarea>
      </div>
      <div style={{ gridColumn: 'span 2' }}>
        <label style={{color: 'black'}}>Notes:</label>
        <textarea name="notes" value={formData.notes} onChange={handleChange} rows="3"></textarea>
      </div>

      <div style={{ gridColumn: 'span 2', marginTop: '10px', border: '1px solid #eee', padding: '10px', borderRadius: '5px' }}>
        <h4 style={{color: 'black'}}>Attachments (URLs/File Paths - Simplified)</h4>
        {formData.attachments.map((attach, index) => (
          <div key={index} style={{ display: 'flex', gap: '10px', marginBottom: '10px', alignItems: 'center' }}>
            <input
              type="text"
              placeholder="File Name"
              value={attach.fileName}
              onChange={(e) => handleAttachmentChange(index, 'fileName', e.target.value)}
            />
            <input
              type="text"
              placeholder="File URL"
              value={attach.fileUrl}
              onChange={(e) => handleAttachmentChange(index, 'fileUrl', e.target.value)}
            />
            <button type="button" onClick={() => removeAttachment(index)} style={{ background: 'red', color: 'white', border: 'none', borderRadius: '3px', padding: '5px 8px', cursor: 'pointer' }}>Remove</button>
          </div>
        ))}
        <button type="button" onClick={addAttachment} style={{ background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', padding: '8px 12px', cursor: 'pointer' }}>Add Attachment</button>
      </div>

      <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '20px' }}>
        <button type="button" onClick={onClose} disabled={loading} style={{ padding: '8px 15px', backgroundColor: '#ccc', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Cancel</button>
        <button type="submit" disabled={loading} style={{ padding: '8px 15px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          {loading ? 'Saving...' : (record ? 'Update Record' : 'Add Record')}
        </button>
      </div>
    </form>
  );
};

export default MedicalRecordForm;