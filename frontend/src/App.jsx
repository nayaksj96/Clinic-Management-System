// frontend/src/App.jsx
import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import PatientsPage from './pages/PatientsPage';
import DoctorsPage from './pages/DoctorsPage';
import AppointmentsPage from './pages/AppointmentsPage';
import MedicalRecordsPage from './pages/MedicalRecordsPage';
import NotFoundPage from './pages/NotFoundPage';
import HomePage from './pages/HomePage'; // Ensure HomePage is imported
import ProtectedRoute from './components/ProtectedRoute';
import UsersPage from './pages/UsersPage';
import DoctorProfilePage from './pages/DoctorProfilePage';
import PatientProfilePage from './pages/PatientProfilePage';
import Navbar from './components/Navbar'; // Corrected import path, assuming Navbar is in components
import useAuth from './hooks/useAuth';

// Simple NotFoundPage component (if you haven't already defined it elsewhere)

function App() {
  const { isAuthenticated, userRole, userId, login, logout } = useAuth(); // Get login function from useAuth
  const noNavbarPaths = ['/', '/login', '/register'];

  const shouldShowNavbar = isAuthenticated && !noNavbarPaths.includes(location.pathname);

  return (
    <>
      {/* The global Navbar only shows if a user is authenticated */}
      {shouldShowNavbar && <Navbar userRole={userRole} logout={logout} />}

      <div className="main-content-container"> {/* Your global content wrapper */}
        <Routes>
          {/* Home Page - Now receives the login function */}
          <Route path="/" element={<HomePage />} />

          <Route path="/login" element={<LoginPage setAuth={login} />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin', 'doctor', 'patient']}>
                <DashboardPage userRole={userRole} userId={userId} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patients"
            element={
              <ProtectedRoute allowedRoles={['admin', 'doctor', 'patient']}>
                <PatientsPage userRole={userRole} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patients/:id/records"
            element={
              <ProtectedRoute allowedRoles={['admin', 'doctor', 'patient']}>
                <MedicalRecordsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctors"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <DoctorsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/doctors/profile"
            element={
              <ProtectedRoute allowedRoles={['doctor']}>
                <DoctorsPage isProfileView={true} userId={userId} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/appointments"
            element={
              <ProtectedRoute allowedRoles={['admin', 'doctor', 'patient']}>
                <AppointmentsPage userRole={userRole} userId={userId} />
              </ProtectedRoute>
            }
          />
          <Route
            path="/medicalrecords"
            element={
              <ProtectedRoute allowedRoles={['admin', 'doctor', 'patient']}>
                <MedicalRecordsPage userRole={userRole} />
              </ProtectedRoute>
            }
          />
          <Route path="/users" element={
            <ProtectedRoute allowedRoles={['admin']}>
            <UsersPage />
          </ProtectedRoute>
            } />
          {/* <Route path="/users/profile" element={
            <ProtectedRoute allowedRoles={['admin', 'doctor', 'patient']}>
              <UserProfilePage />
            </ProtectedRoute>
          } /> */}
          <Route path="/doctors/profile" element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <DoctorProfilePage />
            </ProtectedRoute>
          } />
          <Route path="/patients/profile" element={
            <ProtectedRoute allowedRoles={['patient']}>
              <PatientProfilePage />
            </ProtectedRoute>
          } />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
    </>
  );
}

export default App;