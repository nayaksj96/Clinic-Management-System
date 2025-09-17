import React, { useState, useEffect } from 'react';
import api from '../services/api';
import AppointmentForm from '../components/AppointmentForm'; // Will create this component
import Modal from '../components/Modal';

const AppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const userRole = localStorage.getItem('userRole');

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await api.get('/appointments');
      setAppointments(response.data);
    } catch (err) {
      console.error('Failed to fetch appointments:', err);
      setError('Failed to load appointments. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddAppointmentClick = () => {
    setEditingAppointment(null);
    setIsModalOpen(true);
  };

  const handleEditAppointmentClick = (appointment) => {
    setEditingAppointment(appointment);
    setIsModalOpen(true);
  };

  const handleDeleteAppointment = async (id) => {
    if (window.confirm('Are you sure you want to delete this appointment?')) {
      try {
        await api.delete(`/appointments/${id}`);
        fetchAppointments();
      } catch (err) {
        console.error('Failed to delete appointment:', err);
        setError('Failed to delete appointment. Please try again.');
      }
    }
  };

  const handleAppointmentFormSubmit = () => {
    fetchAppointments();
    setIsModalOpen(false);
  };

  if (loading) return <div>Loading appointments...</div>;
  if (error) return <div style={{ color: 'red' }}>{error}</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>Appointments Management</h1>
      {(userRole === 'admin' || userRole === 'patient') && ( // Admin or patient can book
        <button onClick={handleAddAppointmentClick} style={{ marginBottom: '20px', padding: '10px 15px', backgroundColor: 'green', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
          Schedule New Appointment
        </button>
      )}

      {appointments.length === 0 ? (
        <p>No appointments found.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f2f2f2', color: 'black' }}>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Patient</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Doctor</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Date</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Time</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Reason</th>
              <th style={{ border: '1px solid #ddd', padding: '8px' }}>Status</th>
              {(userRole === 'admin' || userRole === 'doctor') && <th style={{ border: '1px solid #ddd', padding: '8px' }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {appointments.map((appointment) => (
              <tr key={appointment._id}>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{appointment.patient?.name}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{appointment.doctor?.name} ({appointment.doctor?.specialization})</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{new Date(appointment.date).toLocaleDateString()}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{appointment.time}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{appointment.reason}</td>
                <td style={{ border: '1px solid #ddd', padding: '8px' }}>{appointment.status}</td>
                {(userRole === 'admin' || userRole === 'doctor') && (
                  <td style={{ border: '1px solid #ddd', padding: '8px' }}>
                    <button onClick={() => handleEditAppointmentClick(appointment)} style={{ marginRight: '10px', padding: '5px 10px', backgroundColor: 'blue', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Edit</button>
                    {userRole === 'admin' && ( // Only admin can delete
                      <button onClick={() => handleDeleteAppointment(appointment._id)} style={{ padding: '5px 10px', backgroundColor: 'red', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Delete</button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <AppointmentForm
          appointment={editingAppointment}
          onClose={() => setIsModalOpen(false)}
          onSubmitSuccess={handleAppointmentFormSubmit}
          userRole={userRole}
        />
      </Modal>
    </div>
  );
};

export default AppointmentsPage;