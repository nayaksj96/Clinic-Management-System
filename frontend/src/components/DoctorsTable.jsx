// frontend/src/components/DoctorsTable.jsx
import React from 'react';
import '../pages/DoctorsPage.css'; // Reuses styles from DoctorsPage.css

const DoctorsTable = ({ doctors, userRole, onEdit, onDelete, currentUserId }) => {
  if (!doctors || doctors.length === 0) {
    return <p className="no-doctors-message">No doctors found.</p>;
  }

  return (
    <div className="doctors-table-wrapper">
      <table className="doctors-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Specialization</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Availability</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {doctors.map((doctor) => (
            <tr key={doctor._id}>
              <td>{doctor.name}</td>
              <td>{doctor.specialization}</td>
              <td>{doctor.contact?.phone || 'N/A'}</td>
              <td>{doctor.contact?.email || 'N/A'}</td>
              <td>
                {doctor.availability && doctor.availability.length > 0 ? (
                    doctor.availability.map((slot, index) => (
                    <div key={index}>{slot.dayOfWeek}: {slot.startTime}-{slot.endTime}</div>
                  ))
                ) : (
                    <span>N/A</span>
                )}
              </td>
              <td className="table-actions">
                {/* Edit button: Admin can edit any, Doctor can edit their own profile (linked via user._id) */}
                {(userRole === 'admin' || (userRole === 'doctor' && doctor.user?._id === currentUserId)) && (
                  <button onClick={() => onEdit(doctor)} className="edit-btn">Edit</button>
                )}
                {/* Delete button: Admin only */}
                {userRole === 'admin' && (
                  <button onClick={() => onDelete(doctor._id)} className="delete-btn">Delete</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DoctorsTable;