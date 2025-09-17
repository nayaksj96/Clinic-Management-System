// frontend/src/components/PatientsTable.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import '../pages/PatientsPage.css'; // Reuses styles from PatientsPage.css

const PatientsTable = ({ patients, userRole, onEdit, onDelete }) => {
  if (!patients || patients.length === 0) {
    return <p className="no-patients-message">No patients found.</p>;
  }

  return (
    <div className="patients-table-wrapper">
      <table className="patients-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>DOB</th>
            <th>Gender</th>
            <th>Phone</th>
            <th>Email</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {patients.map((patient) => (
            <tr key={patient._id}>
              <td>{patient.name}</td>
              <td>{new Date(patient.dateOfBirth).toLocaleDateString()}</td>
              <td>{patient.gender}</td>
              <td>{patient.contact?.phone || 'N/A'}</td>
              <td>{patient.contact?.email || 'N/A'}</td>
              <td className="table-actions">
                {/* Edit button (Admin & Doctor) */}
                {(userRole === 'admin' || userRole === 'doctor') && (
                  <button onClick={() => onEdit(patient)} className="edit-btn">Edit</button>
                )}
                {/* View Medical Records button (Admin, Doctor, Patient) */}
                <Link to={`/patients/${patient._id}/records`} className="view-records-btn">Records</Link>
                {/* Delete button (Admin only) */}
                {userRole === 'admin' && (
                  <button onClick={() => onDelete(patient._id)} className="delete-btn">Delete</button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PatientsTable;