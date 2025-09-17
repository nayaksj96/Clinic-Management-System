// frontend/src/components/MedicalRecordsTable.jsx
import React from 'react';
// Reuses styles from MedicalRecordsPage.css (which you'll make responsive later)
import '../pages/MedicalRecordsPage.css';

const MedicalRecordsTable = ({ records, userRole, onEdit, onDelete }) => {
  if (!records || records.length === 0) {
    return <p className="no-medical-records-message">No medical records found.</p>;
  }

  return (
    <div className="medical-records-table-wrapper">
      <table className="medical-records-table">
        <thead>
          <tr>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Date of Visit</th>
            <th>Diagnosis</th>
            <th>Prescription</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={record._id}>
              <td>{record.patient?.name || 'N/A'}</td>
              <td>{record.doctor?.name || 'N/A'}</td>
              <td>{new Date(record.dateOfVisit).toLocaleDateString()}</td>
              <td>{record.diagnosis}</td>
              <td>{record.prescription || 'N/A'}</td>
              <td className="table-actions">
                {/* Admin/Doctor can edit */}
                {(userRole === 'admin' || userRole === 'doctor') && (
                  <button onClick={() => onEdit(record)} className="edit-btn">Edit</button>
                )}
                {/* Admin can delete */}
                {userRole === 'admin' && (
                  <button onClick={() => onDelete(record._id)} className="delete-btn">Delete</button>
                )}
                {/* Patient can only view, no edit/delete */}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default MedicalRecordsTable;