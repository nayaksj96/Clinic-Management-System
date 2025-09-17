// frontend/src/pages/DashboardPage.jsx
import React, { useEffect, useState } from 'react';
import api from '../services/api';
import './DashboardPage.css'; // Your dashboard specific CSS

// Import form components for embedding
import PatientForm from '../components/PatientForm';
import DoctorForm from '../components/DoctorForm';
import AppointmentForm from '../components/AppointmentForm';
import MedicalRecordForm from '../components/MedicalRecordForm';
import Modal from '../components/Modal'; // Generic Modal component

// Import table components for embedding
import PatientsTable from '../components/PatientsTable';
import DoctorsTable from '../components/DoctorsTable';
// Will need AppointmentTable and MedicalRecordsTable as well
import AppointmentsTable from '../components/AppointmentsTable';
import MedicalRecordsTable from '../components/MedicalRecordsTable';


// Helper components for Dashboard sections to reduce DashboardPage complexity
// These will manage their own state for showing/hiding forms/tables
const DashboardSection = ({ title, children, showAddItemButton, onAddItemClick, showAllItemLink, linkPath, hasData }) => (
    <div className="dashboard-section">
        <h2 className="dashboard-section-title">{title}</h2>
        <div className="dashboard-section-actions">
            {showAddItemButton && (
                <button className="add-item-btn" onClick={onAddItemClick}>Add {title.replace('Total ', '')}</button>
            )}
            {showAllItemLink && (
                 // Only show 'Show All' if there's actual data to show (optional, but good UX)
                <button className="show-all-btn" onClick={showAllItemLink}>Show All</button>
            )}
        </div>
        <div className="dashboard-section-content">
            {children}
        </div>
    </div>
);

const DashboardPage = ({ userRole, userId }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // States for embedded forms/tables
  const [isPatientModalOpen, setIsPatientModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [showPatientsTable, setShowPatientsTable] = useState(false);

  const [isDoctorModalOpen, setIsDoctorModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [showDoctorsTable, setShowDoctorsTable] = useState(false);

  const [isAppointmentModalOpen, setIsAppointmentModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [showAppointmentsTable, setShowAppointmentsTable] = useState(false);

  const [isMedicalRecordModalOpen, setIsMedicalRecordModalOpen] = useState(false);
  const [editingMedicalRecord, setEditingMedicalRecord] = useState(null);
  const [showMedicalRecordsTable, setShowMedicalRecordsTable] = useState(false);


  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get('/dashboard/summary');
        setDashboardData(response.data);
      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
        setError(err.response?.data?.message || 'Failed to load dashboard data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    if (userRole && userId) {
        fetchDashboardData();
    } else {
        setLoading(false);
        setError('User not authenticated or profile not found.');
    }
  }, [userRole, userId]);

  // General handler for form submissions (to re-fetch dashboard data)
  const handleFormSubmitSuccess = () => {
    // We only re-fetch dashboard summary for admin (counts)
    // For doctor/patient, the dashboard sections will manage their own specific data.
    if (userRole === 'admin') {
      const fetchDashboardDataAdmin = async () => {
        try {
          const response = await api.get('/dashboard/summary');
          setDashboardData(response.data);
        } catch (err) {
          console.error('Failed to re-fetch dashboard data after form submit:', err);
        }
      };
      fetchDashboardDataAdmin();
    }
    // For doctor/patient, forms are for specific records, not general counts,
    // so just closing the modal is enough unless the dashboard should update *that specific list*.
  };

  // --- Handlers for opening/closing modals ---
  const openPatientModal = (patient = null) => { setEditingPatient(patient); setIsPatientModalOpen(true); setShowPatientsTable(false); };
  const closePatientModal = () => { setIsPatientModalOpen(false); setEditingPatient(null); };

  const openDoctorModal = (doctor = null) => { setEditingDoctor(doctor); setIsDoctorModalOpen(true); setShowDoctorsTable(false); };
  const closeDoctorModal = () => { setIsDoctorModalOpen(false); setEditingDoctor(null); };

  const openAppointmentModal = (appointment = null) => { setEditingAppointment(appointment); setIsAppointmentModalOpen(true); setShowAppointmentsTable(false); };
  const closeAppointmentModal = () => { setIsAppointmentModalOpen(false); setEditingAppointment(null); };

  const openMedicalRecordModal = (record = null) => { setEditingMedicalRecord(record); setIsMedicalRecordModalOpen(true); setShowMedicalRecordsTable(false); };
  const closeMedicalRecordModal = () => { setIsMedicalRecordModalOpen(false); setEditingMedicalRecord(null); };


  // --- Handlers for showing/hiding embedded tables ---
  const togglePatientsTable = () => setShowPatientsTable(prev => !prev);
  const toggleDoctorsTable = () => setShowDoctorsTable(prev => !prev);
  const toggleAppointmentsTable = () => setShowAppointmentsTable(prev => !prev);
  const toggleMedicalRecordsTable = () => setShowMedicalRecordsTable(prev => !prev);


  if (loading) return <div className="loading-message">Loading dashboard...</div>;
  if (error) return <div className="error-message">Error: {error}</div>;
  if (!dashboardData) return <div className="no-data-message">No dashboard data available.</div>;


  return (
    <div className="dashboard-page-container">
      <h1 className="dashboard-heading">Welcome, {userRole.toUpperCase()}!</h1>

      {/* Admin Dashboard */}
      {userRole === 'admin' && (
        <>
          <div className="dashboard-card-container">
            <div className="dashboard-card">
              <h3>Total Patients</h3>
              <p className="dashboard-card-value">{dashboardData.totalPatients}</p>
              <div className="card-actions">
                <button onClick={() => openPatientModal()} className="card-add-btn">Add Patient</button>
                <button onClick={togglePatientsTable} className="card-show-btn">Show Patients</button>
              </div>
            </div>
            <div className="dashboard-card">
              <h3>Total Doctors</h3>
              <p className="dashboard-card-value">{dashboardData.totalDoctors}</p>
              <div className="card-actions">
                <button onClick={() => openDoctorModal()} className="card-add-btn">Add Doctor</button>
                <button onClick={toggleDoctorsTable} className="card-show-btn">Show Doctors</button>
              </div>
            </div>
            <div className="dashboard-card">
              <h3>Total Appointments</h3>
              <p className="dashboard-card-value">{dashboardData.totalAppointments}</p>
              <div className="card-actions">
                <button onClick={() => openAppointmentModal()} className="card-add-btn">Add Appointment</button>
                <button onClick={toggleAppointmentsTable} className="card-show-btn">Show Appointments</button>
              </div>
            </div>
            <div className="dashboard-card">
              <h3>Total Medical Records</h3>
              <p className="dashboard-card-value">{dashboardData.totalMedicalRecords}</p>
              <div className="card-actions">
                <button onClick={() => openMedicalRecordModal()} className="card-add-btn">Add Record</button>
                <button onClick={toggleMedicalRecordsTable} className="card-show-btn">Show Records</button>
              </div>
            </div>
          </div>

          {/* Embedded Tables for Admin */}
          {showPatientsTable && (
            <DashboardSection title="All Patients">
              {/* You might need to refetch patients specifically for this embedded table if dashboardData doesn't contain all patient details */}
              <PatientsTable
                patients={dashboardData.allPatients || []} // Assuming dashboardData might have `allPatients` array
                userRole={userRole}
                onEdit={openPatientModal}
                onDelete={async (id) => { /* Implement delete logic here and refresh table */ console.log('Delete Patient from dashboard:', id); }}
              />
            </DashboardSection>
          )}
          {showDoctorsTable && (
            <DashboardSection title="All Doctors">
              <DoctorsTable
                doctors={dashboardData.allDoctors || []} // Assuming dashboardData might have `allDoctors` array
                userRole={userRole}
                onEdit={openDoctorModal}
                onDelete={async (id) => { /* Implement delete logic here and refresh table */ console.log('Delete Doctor from dashboard:', id); }}
                currentUserId={userId}
              />
            </DashboardSection>
          )}
          {showAppointmentsTable && (
            <DashboardSection title="All Appointments">
              <AppointmentsTable
                appointments={dashboardData.allAppointments || []}
                userRole={userRole}
                onEdit={openAppointmentModal}
                onDelete={async (id) => { /* Implement delete logic here and refresh table */ }}
              />
            </DashboardSection>
          )}
          {showMedicalRecordsTable && (
            <DashboardSection title="All Medical Records">
              <MedicalRecordsTable
                records={dashboardData.allMedicalRecords || []}
                userRole={userRole}
                onEdit={openMedicalRecordModal}
                onDelete={async (id) => { /* Implement delete logic here and refresh table */ }}
              />
            </DashboardSection>
          )}
        </>
      )}

      {/* Doctor Dashboard */}
      {userRole === 'doctor' && (
        <>
          <div className="dashboard-profile-summary dashboard-section">
            <h2 className="dashboard-section-title">My Profile Summary</h2>
            <p><strong>Name:</strong> {dashboardData.myProfile?.name}</p>
            <p><strong>Specialization:</strong> {dashboardData.myProfile?.specialization}</p>
            {/* Add more doctor profile details */}
            <button onClick={() => openDoctorModal(dashboardData.myProfile)} className="card-edit-profile-btn">Edit My Profile</button>
          </div>

          <DashboardSection title="My Patients">
            <div className="dashboard-section-actions">
                <button onClick={() => openPatientModal()} className="add-item-btn">Add Patient</button>
                <button onClick={togglePatientsTable} className="show-all-btn">Show Patients</button>
            </div>
            {showPatientsTable && (
                <PatientsTable
                    patients={dashboardData.myPatients || []} // Assuming dashboardData.myPatients is filtered
                    userRole={userRole}
                    onEdit={openPatientModal}
                    // Doctor doesn't delete patients from dashboard, but can edit
                    onDelete={() => console.log("Doctors cannot delete patients from dashboard")}
                />
            )}
          </DashboardSection>

          <DashboardSection title="My Upcoming Appointments">
            <div className="dashboard-section-actions">
                <button onClick={() => openAppointmentModal()} className="add-item-btn">Add Appointment</button>
                <button onClick={toggleAppointmentsTable} className="show-all-btn">Show Appointments</button>
            </div>
            {showAppointmentsTable && (
                <AppointmentsTable
                    appointments={dashboardData.upcomingAppointments || []} // Assuming this is filtered
                    userRole={userRole}
                    onEdit={openAppointmentModal}
                    onDelete={async (id) => { /* Doctor can cancel/delete own appointments */ }}
                />
            )}
          </DashboardSection>
        </>
      )}

      {/* Patient Dashboard */}
      {userRole === 'patient' && (
        <>
          <div className="dashboard-profile-summary dashboard-section">
            <h2 className="dashboard-section-title">My Profile Summary</h2>
            <p><strong>Name:</strong> {dashboardData.myProfile?.name}</p>
            <p><strong>DOB:</strong> {new Date(dashboardData.myProfile?.dateOfBirth).toLocaleDateString()}</p>
            {/* Add more patient profile details */}
            <button onClick={() => openPatientModal(dashboardData.myProfile)} className="card-edit-profile-btn">Edit My Profile</button>
          </div>

          <DashboardSection title="My Upcoming Appointments">
            <div className="dashboard-section-actions">
                <button onClick={() => openAppointmentModal({ patient: dashboardData.myProfile?._id })} className="add-item-btn">Request Appointment</button>
                <button onClick={toggleAppointmentsTable} className="show-all-btn">Show Appointments</button>
            </div>
            {showAppointmentsTable && (
                <AppointmentsTable
                    appointments={dashboardData.upcomingAppointments || []}
                    userRole={userRole}
                    // Patient can't edit, maybe just view details.
                    onEdit={() => console.log("Patient can't edit appointments here")}
                    onDelete={async (id) => { /* Patient can cancel own appointments */ }}
                />
            )}
          </DashboardSection>

          <DashboardSection title="My Medical Records">
            <div className="dashboard-section-actions">
                <button onClick={toggleMedicalRecordsTable} className="show-all-btn">Show Records</button>
            </div>
            {showMedicalRecordsTable && (
                <MedicalRecordsTable
                    records={dashboardData.myMedicalRecords || []}
                    userRole={userRole}
                    onEdit={() => console.log("Patient can't edit medical records here")}
                    onDelete={() => console.log("Patient can't delete medical records")}
                />
            )}
          </DashboardSection>
        </>
      )}

      {/* Modals for forms (positioned at the bottom of the component) */}
      <Modal isOpen={isPatientModalOpen} onClose={closePatientModal}>
        <PatientForm
          patient={editingPatient}
          onClose={closePatientModal}
          onSubmitSuccess={() => { handleFormSubmitSuccess(); closePatientModal(); }}
        />
      </Modal>

      <Modal isOpen={isDoctorModalOpen} onClose={closeDoctorModal}>
        <DoctorForm
          doctor={editingDoctor}
          onClose={closeDoctorModal}
          onSubmitSuccess={() => { handleFormSubmitSuccess(); closeDoctorModal(); }}
        />
      </Modal>

      <Modal isOpen={isAppointmentModalOpen} onClose={closeAppointmentModal}>
        <AppointmentForm
          appointment={editingAppointment}
          onClose={closeAppointmentModal}
          onSubmitSuccess={() => { handleFormSubmitSuccess(); closeAppointmentModal(); }}
          // Pass current userId for patient/doctor creating appt if needed
          currentUserId={userId}
          userRole={userRole}
        />
      </Modal>

      <Modal isOpen={isMedicalRecordModalOpen} onClose={closeMedicalRecordModal}>
        <MedicalRecordForm
          medicalRecord={editingMedicalRecord}
          onClose={closeMedicalRecordModal}
          onSubmitSuccess={() => { handleFormSubmitSuccess(); closeMedicalRecordModal(); }}
          currentUserId={userId}
          userRole={userRole}
        />
      </Modal>
    </div>
  );
};

export default DashboardPage;