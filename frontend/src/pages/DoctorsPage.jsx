// frontend/src/pages/DoctorsPage.jsx
import React, { useState, useEffect } from 'react';
import api from '../services/api';
import DoctorForm from '../components/DoctorForm';
import Modal from '../components/Modal';
import DoctorsTable from '../components/DoctorsTable'; // Import the new table component
import './DoctorsPage.css';

const DoctorsPage = ({ userRole, isProfileView, userId }) => { // userId needed for doctor's own profile
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);

  useEffect(() => {
    fetchDoctors();
  }, [isProfileView, userId]); // Re-fetch if view changes or user changes

  const fetchDoctors = async () => {
    setLoading(true);
    setError(null);
    try {
      let response;
      if (isProfileView && userRole === 'doctor') {
        // Fetch only the logged-in doctor's profile
        // Backend /api/doctors route should handle this filter if doctor.user._id matches req.user.id
        response = await api.get(`/doctors?userId=${userId}`); // Send userId to backend for filtering
        setDoctors(Array.isArray(response.data) ? response.data : (response.data ? [response.data] : []));
      } else {
        // Fetch all doctors for admin or general view
        response = await api.get('/doctors');
        setDoctors(response.data);
      }
    } catch (err) {
      console.error('Failed to fetch doctors:', err);
      setError(err.response?.data?.message || 'Failed to load doctors. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddDoctorClick = () => {
    setEditingDoctor(null);
    setIsModalOpen(true);
  };

  const handleEditDoctorClick = (doctor) => {
    setEditingDoctor(doctor);
    setIsModalOpen(true);
  };

  const handleDeleteDoctor = async (id) => {
    if (window.confirm('Are you sure you want to delete this doctor?')) {
      try {
        await api.delete(`/doctors/${id}`);
        fetchDoctors();
      } catch (err) {
        console.error('Failed to delete doctor:', err);
        setError(err.response?.data?.message || 'Failed to delete doctor. Please try again.');
      }
    }
  };

  const handleDoctorFormSubmit = () => {
    fetchDoctors();
    setIsModalOpen(false);
  };

  if (loading) return <div className="loading-message">Loading doctors...</div>;
  if (error) return <div className="error-message">Error: {error}</div>;

  // Doctor's own profile view
  if (isProfileView && userRole === 'doctor') {
    const doctorProfile = doctors[0]; // Assuming only one profile is returned

    return (
      <div className="doctors-page-container">
        <h1 className="doctors-heading">My Doctor Profile</h1>
        {doctorProfile ? (
          <div className="doctor-profile-summary dashboard-section"> {/* Reusing dashboard-section */}
            <h2 className="dashboard-section-title">Details</h2>
            <p><strong>Name:</strong> {doctorProfile.name}</p>
            <p><strong>Specialization:</strong> {doctorProfile.specialization}</p>
            <p><strong>Qualifications:</strong> {doctorProfile.qualifications || 'N/A'}</p>
            <p><strong>Experience:</strong> {doctorProfile.experience !== undefined ? `${doctorProfile.experience} years` : 'N/A'}</p>
            <p><strong>Email:</strong> {doctorProfile.contact?.email || 'N/A'}</p>
            <p><strong>Phone:</strong> {doctorProfile.contact?.phone || 'N/A'}</p>
            <p><strong>Address:</strong> {doctorProfile.contact?.address || 'N/A'}, {doctorProfile.contact?.city || 'N/A'}, {doctorProfile.contact?.state || 'N/A'} {doctorProfile.contact?.zipCode || 'N/A'}, {doctorProfile.contact?.country || 'N/A'}</p>
            <p><strong>License Number:</strong> {doctorProfile.licenseNumber || 'N/A'}</p>
            <p><strong>Availability:</strong></p>
            <ul>
              {doctorProfile.availability && doctorProfile.availability.length > 0 ? (
                doctorProfile.availability.map((slot, index) => (
                  <li key={index}>{slot.dayOfWeek}: {slot.startTime} - {slot.endTime}</li>
                ))
              ) : (
                <li>No availability set.</li>
              )}
            </ul>
            <button onClick={() => handleEditDoctorClick(doctorProfile)} className="add-doctor-button" style={{marginTop: '20px'}}>
                Edit My Profile
            </button>
          </div>
        ) : (
          <p className="no-doctors-message">Your doctor profile could not be loaded or doesn't exist. Please ask an admin to create it.</p>
        )}
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
          <DoctorForm
            doctor={editingDoctor}
            onClose={() => setIsModalOpen(false)}
            onSubmitSuccess={handleDoctorFormSubmit}
          />
        </Modal>
      </div>
    );
  }

  // Admin view (or general view if doctor/patient can see all doctors)
  return (
    <div className="doctors-page-container">
      <h1 className="doctors-heading">Doctor Management</h1>

      {userRole === 'admin' && (
        <div className="add-doctor-button-container">
          <button onClick={handleAddDoctorClick} className="add-doctor-button">
            Add New Doctor
          </button>
        </div>
      )}

      <DoctorsTable
        doctors={doctors}
        userRole={userRole}
        onEdit={handleEditDoctorClick}
        onDelete={handleDeleteDoctor}
        currentUserId={userId} // Pass current user ID for own profile check
      />

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <DoctorForm
          doctor={editingDoctor}
          onClose={() => setIsModalOpen(false)}
          onSubmitSuccess={handleDoctorFormSubmit}
        />
      </Modal>
    </div>
  );
};

export default DoctorsPage;