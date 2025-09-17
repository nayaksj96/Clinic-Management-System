// frontend/src/pages/DoctorProfilePage.jsx
import React, { useState, useEffect } from 'react';
import api from '../services/api';
import useAuth from '../hooks/useAuth'; // To get the logged-in user's ID
import DoctorForm from '../components/DoctorForm'; // Reusing the form for editing
import Modal from '../components/Modal'; // Assuming you have a Modal component
import './ProfilePage.css'; // Shared CSS for profile pages

const DoctorProfilePage = () => {
  const { user } = useAuth(); // Get current user from auth context
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const fetchDoctorProfile = async () => {
    if (!user || !user._id) {
      setError('User not logged in or ID not available.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      // Fetch doctor profile linked to the current user's ID
      // Assuming your backend has an endpoint like /api/doctors?userId=<currentUserId>
      const response = await api.get(`/doctors?userId=${user._id}`);
      if (response.data && response.data.length > 0) {
        setDoctorProfile(response.data[0]); // Take the first profile found for this user
      } else {
        setDoctorProfile(null); // No profile found
        setError('No doctor profile found for your user account.');
      }
      setError('');
    } catch (err) {
      console.error('Error fetching doctor profile:', err);
      setError('Failed to fetch doctor profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorProfile();
  }, [user]); // Re-fetch if user changes (e.g., after login/logout, though usually not on this page)

  const handleEditSuccess = () => {
    setIsEditModalOpen(false); // Close modal
    fetchDoctorProfile(); // Refresh profile data
  };

  if (loading) {
    return (
      <div className="profile-page-container">
        <h2 className="profile-heading">Doctor Profile</h2>
        <p>Loading profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-page-container">
        <h2 className="profile-heading">Doctor Profile</h2>
        <p className="error-message">{error}</p>
        {!doctorProfile && user?.role === 'doctor' && ( // Option to create if no profile exists for doctor
          <button onClick={() => setIsEditModalOpen(true)} className="create-profile-button">Create My Doctor Profile</button>
        )}
      </div>
    );
  }

  if (!doctorProfile) {
    return (
      <div className="profile-page-container">
        <h2 className="profile-heading">Doctor Profile</h2>
        <p className="no-profile-message">No doctor profile available. Please create one.</p>
        <button onClick={() => setIsEditModalOpen(true)} className="create-profile-button">Create My Doctor Profile</button>
      </div>
    );
  }

  return (
    <div className="profile-page-container">
      <h2 className="profile-heading">Doctor Profile</h2>

      <div className="profile-details-card">
        <div className="profile-detail-group">
          <strong>Name:</strong> <span>{doctorProfile.name}</span>
        </div>
        <div className="profile-detail-group">
          <strong>Specialization:</strong> <span>{doctorProfile.specialization}</span>
        </div>
        <div className="profile-detail-group">
          <strong>Qualifications:</strong> <span>{doctorProfile.qualifications}</span>
        </div>
        <div className="profile-detail-group">
          <strong>Experience:</strong> <span>{doctorProfile.experience} years</span>
        </div>
        <div className="profile-detail-group">
          <strong>License No.:</strong> <span>{doctorProfile.licenseNumber}</span>
        </div>
        <div className="profile-detail-group">
          <strong>Email:</strong> <span>{doctorProfile.contact?.email}</span>
        </div>
        <div className="profile-detail-group">
          <strong>Phone:</strong> <span>{doctorProfile.contact?.phone}</span>
        </div>
        <div className="profile-detail-group">
          <strong>Address:</strong> <span>{`${doctorProfile.contact?.address || ''}, ${doctorProfile.contact?.city || ''}, ${doctorProfile.contact?.state || ''} ${doctorProfile.contact?.zipCode || ''}, ${doctorProfile.contact?.country || ''}`}</span>
        </div>
        <div className="profile-detail-group full-width">
          <strong>Availability:</strong>
          <ul>
            {doctorProfile.availability && doctorProfile.availability.length > 0 ? (
              doctorProfile.availability.map((slot, index) => (
                <li key={index}>{slot.dayOfWeek}: {slot.startTime} - {slot.endTime}</li>
              ))
            ) : (
              <li>No availability set.</li>
            )}
          </ul>
        </div>
        {doctorProfile.user?._id && (
          <div className="profile-detail-group">
            <strong>Linked User ID:</strong> <span>{doctorProfile.user._id}</span>
          </div>
        )}
      </div>

      <div className="profile-actions">
        <button onClick={() => setIsEditModalOpen(true)} className="edit-profile-button">
          Edit Profile
        </button>
      </div>

      {isEditModalOpen && (
        <Modal onClose={() => setIsEditModalOpen(false)}>
          <DoctorForm
            doctor={doctorProfile} // Pass existing data for editing
            onClose={() => setIsEditModalOpen(false)}
            onSubmitSuccess={handleEditSuccess}
          />
        </Modal>
      )}
    </div>
  );
};

export default DoctorProfilePage;