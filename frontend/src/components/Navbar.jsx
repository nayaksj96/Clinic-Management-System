// frontend/src/components/Navbar.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css'; // Import the CSS file

const Navbar = ({ userRole, logout }) => {
  const [username, setUsername] = useState('User');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUsername = localStorage.getItem('username'); // Assuming username stored on login
    if (storedUsername) {
      setUsername(storedUsername);
    } else {
      setUsername(`Logged in as ${userRole}`); // Fallback
    }
  }, [userRole]);

  const handleLogout = () => {
    logout(); // Call the logout function from useAuth context
    navigate('/login'); // Navigate to login page after logout
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleNavLinkClick = () => {
    if (isMobileMenuOpen) {
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <nav className="navbar-container">
      <Link to="/dashboard" className="navbar-brand" onClick={handleNavLinkClick}>
        ClinicCMS
      </Link>
      <button onClick={handleLogout} className="navbar-logout-btn">
          Logout
      </button>

      <button className="hamburger-menu" onClick={toggleMobileMenu} aria-label="Toggle navigation">
        ☰
      </button>

      {/* Conditional class 'open' based on state */}
      <div className={`navbar-links ${isMobileMenuOpen ? 'open' : ''}`}>
        {/* Admin Links */}
        {userRole === 'admin' && (
          <>
            <Link to="/dashboard" className="navbar-link" onClick={handleNavLinkClick}>Dashboard</Link>
            {/* New Link for Recent Users */}
            <Link to="/users" className="navbar-link" onClick={handleNavLinkClick}>All Users</Link>
          </>
        )}

        {/* Doctor Links */}
        {userRole === 'doctor' && (
          <>
            <Link to="/dashboard" className="navbar-link" onClick={handleNavLinkClick}>Dashboard</Link>
            <Link to="/doctors/profile" className="navbar-link" onClick={handleNavLinkClick}>My Profile</Link>
            <Link to="/appointments" className="navbar-link" onClick={handleNavLinkClick}>Appointments</Link>
            <Link to="/patients" className="navbar-link" onClick={handleNavLinkClick}>Patients</Link>
            <Link to="/medicalrecords" className="navbar-link" onClick={handleNavLinkClick}>Medical Records</Link>
          </>
        )}

        {/* Patient Links */}
        {userRole === 'patient' && (
          <>
            <Link to="/dashboard" className="navbar-link" onClick={handleNavLinkClick}>Dashboard</Link>
            <Link to="/patients/profile" className="navbar-link" onClick={handleNavLinkClick}>My Profile</Link>
            <Link to="/appointments" className="navbar-link" onClick={handleNavLinkClick}>Appointments</Link>
            <Link to="/medicalrecords" className="navbar-link" onClick={handleNavLinkClick}>Medical Records</Link>
          </>
        )}
        
        {/* User Info and Logout Button - always shown inside the mobile menu on small screens */}
        {/* For desktop, these will be rendered directly by CSS flex properties */}
        <div className="navbar-user-info-mobile"> {/* Mobile-specific container */}
            {/* <span className="navbar-username-text">Hello, {username}</span>
            <span className="navbar-username-text">Role: {userRole}</span> */}
            <button onClick={handleLogout} className="navbar-logout-btn">
                Logout
            </button>
        </div>

      </div>
       {/* Desktop-specific Logout Button (outside of navbar-links for flex control) */}
      {/* This element will be hidden by .navbar-user-info-mobile on mobile and shown on desktop */}
      {/* <span className="navbar-username-text-desktop">Hello, {username} ({userRole})</span> */}
      {/* <button onClick={handleLogout} className="navbar-logout-btn">
          Logout
      </button> */}
    </nav>
  );
};

export default Navbar;