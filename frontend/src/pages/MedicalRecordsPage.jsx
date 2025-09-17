import React, { useState, useEffect } from 'react';
import api from '../services/api';
import MedicalRecordForm from '../components/MedicalRecordForm'; // Will create this
import Modal from '../components/Modal';

const MedicalRecordsPage = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const userRole = localStorage.getItem('userRole');

  useEffect(() => {
    fetchMedicalRecords();
  }, []);

  const fetchMedicalRecords = async () => {
    try {
      setLoading(true);
      const response = await api.get('/medicalrecords');
      setRecords(response.data);
    } catch (err) {
      console.error('Failed to fetch medical records:', err);
      setError('Failed to load medical records. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddRecordClick = () => {
    setEditingRecord(null);
    setIsModalOpen(true);
  };

  const handleEditRecordClick = (record) => {
    setEditingRecord(record);
    setIsModalOpen(true);
  };

  const handleDeleteRecord = async (id) => {
    if (window.confirm('Are you sure you want to delete this medical record?')) {
      try {
        await api.delete(`/medicalrecords/${id}`);
        fetchMedicalRecords();
      } catch (err) {
        console.error('Failed to delete medical record:', err);
        setError('Failed to delete medical record. Please try again.');
      }
    }
  };

  const handleRecordFormSubmit = () => {
    fetchMedicalRecords();
    setIsModalOpen(false);
  };

  if (loading) return <div>Loading medical records...</div>;
  if (error) return <div style={{ color: 'red' }}>{error}</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>Medical Records</h1>
      {(userRole === 'admin' || userRole === 'doctor') && (
        <button onClick={handleAddRecordClick} style={{ marginBottom: '20px', padding: '10px 15px', backgroundColor: 'green', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
          Add New Medical Record
        </button>
      )}

      {records.length === 0 ? (
        <p>No medical records found.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead style={{color: 'black'}}>
            <tr style={{ background: '#f2f2f2' }}>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Patient</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Doctor</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Date of Visit</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Diagnosis</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Prescription</th>
              {(userRole === 'admin' || userRole === 'doctor') && <th style={{ border: '1px solid #ddd', padding: '8px' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record._id}>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{record.patient?.name}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{record.doctor?.name} ({record.doctor?.specialization})</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{new Date(record.dateOfVisit).toLocaleDateString()}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{record.diagnosis}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{record.prescription}</td>
                {(userRole === 'admin' || userRole === 'doctor') && (
                  <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                    <button onClick={() => handleEditRecordClick(record)} style={{ marginRight: '10px', padding: '5px 10px', backgroundColor: 'blue', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Edit</button>
                    {userRole === 'admin' && (
                      <button onClick={() => handleDeleteRecord(record._id)} style={{ padding: '5px 10px', backgroundColor: 'red', color: 'black', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Delete</button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <MedicalRecordForm
          record={editingRecord}
          onClose={() => setIsModalOpen(false)}
          onSubmitSuccess={handleRecordFormSubmit}
          userRole={userRole}
        />
      </Modal>
    </div>
  );
};

export default MedicalRecordsPage;