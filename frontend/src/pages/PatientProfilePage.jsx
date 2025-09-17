// frontend/src/pages/PatientProfilePage.jsx
import React, { useState, useEffect } from 'react';
import api from '../services/api';
import useAuth from '../hooks/useAuth'; // To get the logged-in user's ID
import PatientForm from '../components/PatientForm'; // Reusing the form for editing
import Modal from '../components/Modal'; // Assuming you have a Modal component
import './ProfilePage.css'; // Shared CSS for profile pages

const PatientProfilePage = () => {
  const { userId, userRole, isAuthenticated } = useAuth(); 
  const [patientProfile, setPatientProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const fetchPatientProfile = async () => {
    if (!isAuthenticated || !userId) {
      setError('User not logged in or ID not available.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      // Fetch patient profile linked to the current user's ID
      // Assuming your backend has an endpoint like /api/patients?userId=<currentUserId>
      const response = await api.get(`/patients/profile`);
      setPatientProfile(response.data); 
      setError(''); // Clear any previous errors
    } catch (err) {
      console.error('Error fetching patient profile:', err);
      // Check for 404 specifically if no profile is found, to show appropriate message
      if (err.response && err.response.status === 404) {
          setError('No patient profile found for your user account. Please create one.');
          setPatientProfile(null); // Explicitly set to null if not found
      } else {
          setError(err.response?.data?.message || 'Failed to fetch patient profile. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Only fetch if user is authenticated and userId is available
    // Also, ensure we don't try to fetch before useAuth has loaded its state
    if (isAuthenticated && userId) {
        fetchPatientProfile();
    } else if (!isAuthenticated && !userId && !loading) { // If not authenticated after initial load
        setError('User not logged in or ID not available.');
        setLoading(false);
    }
  }, [userId, isAuthenticated]);// Re-fetch if user changes

  const handleEditSuccess = () => {
    setIsEditModalOpen(false); // Close modal
    fetchPatientProfile(); // Refresh profile data
  };

  if (loading) {
    return (
      <div className="profile-page-container">
        <h2 className="profile-heading">Patient Profile</h2>
        <p>Loading profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-page-container">
        <h2 className="profile-heading">Patient Profile</h2>
        <p className="error-message">{error}</p>
        {!patientProfile && userRole === 'patient' && ( // Option to create if no profile exists for patient
          <button onClick={() => setIsEditModalOpen(true)} className="create-profile-button">Create My Patient Profile</button>
        )}
      </div>
    );
  }

  if (!patientProfile) {
    return (
      <div className="profile-page-container">
        <h2 className="profile-heading">Patient Profile</h2>
        <p className="no-profile-message">No patient profile available. Please create one.</p>
        <button onClick={() => setIsEditModalOpen(true)} className="create-profile-button">Create My Patient Profile</button>
      </div>
    );
  }

  return (
    <div className="profile-page-container">
      <h2 className="profile-heading">Patient Profile</h2>

      <div className="profile-details-card">
        <div className="profile-detail-group">
          <strong>Name:</strong> <span>{patientProfile.name}</span>
        </div>
        <div className="profile-detail-group">
          <strong>Date of Birth:</strong> <span>{patientProfile.dateOfBirth ? new Date(patientProfile.dateOfBirth).toLocaleDateString() : 'N/A'}</span>
        </div>
        <div className="profile-detail-group">
          <strong>Gender:</strong> <span>{patientProfile.gender}</span>
        </div>
        <div className="profile-detail-group">
          <strong>Blood Group:</strong> <span>{patientProfile.bloodGroup || 'N/A'}</span>
        </div>
        <div className="profile-detail-group">
          <strong>Email:</strong> <span>{patientProfile.contact?.email}</span>
        </div>
        <div className="profile-detail-group">
          <strong>Phone:</strong> <span>{patientProfile.contact?.phone}</span>
        </div>
        <div className="profile-detail-group">
          <strong>Address:</strong> <span>{`${patientProfile.address?.street || ''}, ${patientProfile.address?.city || ''}, ${patientProfile.address?.state || ''} ${patientProfile.address?.zipCode || ''}, ${patientProfile.address?.country || ''}`}</span>
        </div>
        <div className="profile-detail-group full-width">
          <strong>Allergies:</strong> <span>{patientProfile.allergies && patientProfile.allergies.length > 0 ? patientProfile.allergies.join(', ') : 'None'}</span>
        </div>
        <div className="profile-detail-group full-width">
          <strong>Current Medications:</strong> <span>{patientProfile.currentMedications && patientProfile.currentMedications.length > 0 ? patientProfile.currentMedications.join(', ') : 'None'}</span>
        </div>
        {patientProfile.user?._id && (
          <div className="profile-detail-group">
            <strong>Linked User ID:</strong> <span>{patientProfile.user._id}</span>
          </div>
        )}
      </div>

      {/* <div className="profile-actions">
        <button onClick={() => setIsEditModalOpen(true)} className="edit-profile-button">
          Edit Profile
        </button>
      </div> */}

      {/* {isEditModalOpen && (
        <Modal onClose={() => setIsEditModalOpen(false)}>
          <PatientForm
            patient={patientProfile} // Pass existing data for editing
            onClose={() => setIsEditModalOpen(false)}
            onSubmitSuccess={handleEditSuccess}
          />
        </Modal>
      )} */}
    </div>
  );
};

export default PatientProfilePage;