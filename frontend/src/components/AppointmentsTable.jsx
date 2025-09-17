// frontend/src/components/AppointmentsTable.jsx
import React from 'react';
// Reuses styles from AppointmentsPage.css (which you'll make responsive later)
// For now, it assumes some basic table styles exist or are global.
import '../pages/AppointmentsPage.css';

const AppointmentsTable = ({ appointments, userRole, onEdit, onDelete }) => {
  if (!appointments || appointments.length === 0) {
    return <p className="no-appointments-message">No appointments found.</p>;
  }

  return (
    <div className="appointments-table-wrapper">
      <table className="appointments-table">
        <thead>
          <tr>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Date</th>
            <th>Time</th>
            <th>Reason</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map((appt) => (
            <tr key={appt._id}>
              <td>{appt.patient?.name || 'N/A'}</td>
              <td>{appt.doctor?.name || 'N/A'} ({appt.doctor?.specialization || 'N/A'})</td>
              <td>{new Date(appt.date).toLocaleDateString()}</td>
              <td>{appt.time}</td>
              <td>{appt.reason}</td>
              <td>{appt.status}</td>
              <td className="table-actions">
                {/* Admin/Doctor can edit, Patient can only cancel if needed */}
                {(userRole === 'admin' || userRole === 'doctor') && (
                  <button onClick={() => onEdit(appt)} className="edit-btn">Edit</button>
                )}
                {/* Admin can delete, Patient might cancel their own */}
                {userRole === 'admin' && (
                  <button onClick={() => onDelete(appt._id)} className="delete-btn">Delete</button>
                )}
                {userRole === 'patient' && appt.status === 'Scheduled' && (
                  <button onClick={() => onDelete(appt._id)} className="cancel-btn">Cancel</button> // Assuming onDelete can act as cancel
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AppointmentsTable;