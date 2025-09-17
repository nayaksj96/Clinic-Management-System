// frontend/src/pages/PatientsPage.jsx
import React, { useState, useEffect } from 'react';
import api from '../services/api';
import PatientForm from '../components/PatientForm';
import Modal from '../components/Modal';
import PatientsTable from '../components/PatientsTable'; // Import the new table component
import './PatientsPage.css';

const PatientsPage = () => {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const userRole = localStorage.getItem('userRole'); // Get userRole

  useEffect(() => {
    fetchPatients();
  }, [userRole]); // Dependency on userRole for role-based data fetching (if applicable)

  const fetchPatients = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get('/patients');
      // Patient role will receive a single object, convert to array for table consistency
      setPatients(Array.isArray(response.data) ? response.data : (response.data ? [response.data] : []));
    } catch (err) {
      console.error('Failed to fetch patients:', err);
      setError(err.response?.data?.message || 'Failed to load patients. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddPatientClick = () => {
    setEditingPatient(null);
    setIsModalOpen(true);
  };

  const handleEditPatientClick = (patient) => {
    setEditingPatient(patient);
    setIsModalOpen(true);
  };

  const handleDeletePatient = async (id) => {
    if (window.confirm('Are you sure you want to delete this patient?')) {
      try {
        await api.delete(`/patients/${id}`);
        fetchPatients();
      } catch (err) {
        console.error('Failed to delete patient:', err);
        setError(err.response?.data?.message || 'Failed to delete patient. Please try again.');
      }
    }
  };

  const handlePatientFormSubmit = () => {
    fetchPatients();
    setIsModalOpen(false);
  };

  if (loading) return <div className="loading-message">Loading patients...</div>;
  if (error) return <div className="error-message">Error: {error}</div>;

  // Render specific view for patient role - this now includes a simple profile summary
  if (userRole === 'patient') {
    const patientProfile = patients[0]; // Assuming patient role only gets their own single profile

    return (
      <div className="patients-page-container">
        <h1 className="patients-heading">My Patient Profile</h1>
        {patientProfile ? (
          <div className="patient-profile-summary dashboard-section"> {/* Reusing dashboard-section styling */}
            <h2 className="dashboard-section-title">Details</h2>
            <p><strong>Name:</strong> {patientProfile.name}</p>
            <p><strong>Email:</strong> {patientProfile.contact?.email || 'N/A'}</p>
            <p><strong>Phone:</strong> {patientProfile.contact?.phone || 'N/A'}</p>
            <p><strong>Address:</strong> {patientProfile.address?.street || 'N/A'}, {patientProfile.address?.city || 'N/A'}, {patientProfile.address?.state || 'N/A'} {patientProfile.address?.zipCode || 'N/A'}, {patientProfile.address?.country || 'N/A'}</p>
            <p><strong>Date of Birth:</strong> {new Date(patientProfile.dateOfBirth).toLocaleDateString()}</p>
            <p><strong>Gender:</strong> {patientProfile.gender}</p>
            <p><strong>Blood Group:</strong> {patientProfile.bloodGroup || 'N/A'}</p>
            <p><strong>Allergies:</strong> {patientProfile.allergies && patientProfile.allergies.length > 0 ? patientProfile.allergies.join(', ') : 'None'}</p>
            <p><strong>Current Medications:</strong> {patientProfile.currentMedications && patientProfile.currentMedications.length > 0 ? patientProfile.currentMedications.join(', ') : 'None'}</p>

            <div className="patient-profile-actions" style={{marginTop: '20px'}}>
                <button onClick={() => handleEditPatientClick(patientProfile)} className="add-patient-button">
                    Edit My Profile
                </button>
                <Link to={`/patients/${patientProfile._id}/records`} className="add-patient-button" style={{marginLeft: '10px', backgroundColor: '#007bff'}}>
                    View My Medical Records
                </Link>
            </div>
          </div>
        ) : (
          <p className="no-patients-message">Your patient profile could not be loaded or doesn't exist yet.</p>
        )}

        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
            <PatientForm
                patient={editingPatient}
                onClose={() => setIsModalOpen(false)}
                onSubmitSuccess={handlePatientFormSubmit}
            />
        </Modal>
      </div>
    );
  }


  // Render full management view for admin and doctor roles
  return (
    <div className="patients-page-container">
      <h1 className="patients-heading">Patient Management</h1>

      <div className="add-patient-button-container">
        {(userRole === 'admin' || userRole === 'doctor') && (
          <button onClick={handleAddPatientClick} className="add-patient-button">
            Add New Patient
          </button>
        )}
      </div>

      <PatientsTable
        patients={patients}
        userRole={userRole}
        onEdit={handleEditPatientClick}
        onDelete={handleDeletePatient}
      />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <PatientForm
          patient={editingPatient}
          onClose={() => setIsModalOpen(false)}
          onSubmitSuccess={handlePatientFormSubmit}
        />
      </Modal>
    </div>
  );
};

export default PatientsPage;